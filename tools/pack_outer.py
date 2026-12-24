# The country around the city in one small pack: what the ground is, the streets, every building as a box or two with its measured
# height, and where trees stand. src/world-edge.js draws it.     python tools/pack_outer.py     (needs the fetch_outer*.py downloads)
#   data/pack/outer.tpk.gz
#     ring  i16 metres, rings end to end      ringN u16 points a ring, ringC u8 class: 0 lots and yards of industry, 1 park, 2 marsh, 3 sand, 4 rock, 5 water
#     ringY i16 dm: the water's level at each point of the class 5 rings, in order
#     line  i16 metres, lines end to end      lineN u8 points a line, lineC u8 class: 0 street, 1 avenue, 2 highway, 3 rail
#     deck  i16: x, z (m), height (dm)        deckN u8 points a bridge, deckW u8 width (m)
#     box   X, Z i16 (1/2 m), W, D sizes (1/2 m), A (180/128 deg), H eaves (1/2 m), K u8 kind + 4 if flat: 0 house, 1 block of flats or shops, 2 works and sheds, 3 school or office
#     tank  i16: x, z (m), radius, height (dm)      stack i16: x, z (m), height (dm): chimneys
#     tree  u8 per 16 m cell of the outer ground grid: 0 none, else 1 + cover (0..2) + 3 * height (0..3) + 12 * dx (0..3) + 48 * dz (0..3)
import json, os, sys, time
import numpy as np, shapely
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, OUTER, RAW, proj
from packio import tpk, write

T0 = time.time(); X0, Z0, NX, D = OUTER['x0'], OUTER['z0'], OUTER['nx'], OUTER['d']; SIZE = (NX - 1) * D
core = shapely.box(CORE['x0'], CORE['z0'], CORE['x0'] + CORE['size'], CORE['z0'] + CORE['size']); frame = shapely.box(X0, Z0, X0 + SIZE, Z0 + SIZE)
with open(f'{RAW}/osm-outer.json', encoding='utf-8') as f: E = json.load(f)['elements']
N = {e['id']: proj(e['lat'], e['lon']) for e in E if e['type'] == 'node'}; W = {e['id']: e for e in E if e['type'] == 'way'}
pts = lambda e: [N[i] for i in e['nodes'] if i in N]
tag = lambda e, k: e.get('tags', {}).get(k)


def join(wids):  # member ways stitched into rings of node ids
    segs = [list(W[w]['nodes']) for w in wids if w in W]; out = []
    while segs:
        cur = segs.pop(0)
        while cur[0] != cur[-1]:
            for k, s in enumerate(segs):
                if s[0] == cur[-1]: cur += s[1:]
                elif s[-1] == cur[-1]: cur += s[::-1][1:]
                elif s[-1] == cur[0]: cur = s + cur[1:]
                elif s[0] == cur[0]: cur = s[::-1] + cur[1:]
                else: continue
                segs.pop(k); break
            else: break
        out.append(cur)
    return out


def area(e):
    if e['type'] == 'way': r = pts(e); return shapely.make_valid(shapely.Polygon(r)) if len(r) > 3 and e['nodes'][0] == e['nodes'][-1] else None
    side = lambda inner: [shapely.make_valid(shapely.Polygon([N[i] for i in r if i in N])) for r in join([m['ref'] for m in e.get('members', []) if m['type'] == 'way' and (m.get('role') == 'inner') == inner]) if r[0] == r[-1] and len(r) > 3]
    o, h = side(False), side(True)
    return shapely.union_all(o).difference(shapely.union_all(h)) if o else None


def all_of(test):
    g = [area(e) for e in E if e['type'] != 'node' and 'tags' in e and test(e['tags'])]; g = [q for q in g if q is not None and not q.is_empty]
    return shapely.intersection(shapely.union_all(g), frame) if g else shapely.Polygon()


# ---- the shore: coastline ways keep the land on their left; stitched, then closed along the frame's south side
coast = shapely.line_merge(shapely.union_all([shapely.LineString(pts(e)) for e in E if e['type'] == 'way' and tag(e, 'natural') == 'coastline'])); coast = max(getattr(coast, 'geoms', [coast]), key=lambda l: l.length)
C = np.array(coast.coords); south = Z0 + SIZE + 400
sea = shapely.make_valid(shapely.Polygon([*C, (C[-1][0], south), (C[0][0], south)])); sea = sea.intersection(frame)
water = all_of(lambda t: t.get('natural') == 'water' or t.get('waterway') in ('riverbank', 'dock')); water = shapely.union_all([water, sea])
water = water.buffer(1.5).buffer(-1.5).simplify(2); print(f'sea {sea.area/1e6:.2f} km2, all water {water.area/1e6:.2f} km2', flush=True)
LAND = [
    (0, all_of(lambda t: t.get('landuse') in ('industrial', 'railway', 'construction', 'brownfield', 'landfill', 'commercial', 'retail') or t.get('amenity') == 'parking' or t.get('man_made') in ('pier', 'works', 'wastewater_plant'))),
    (1, all_of(lambda t: t.get('leisure') in ('park', 'golf_course', 'recreation_ground', 'nature_reserve', 'pitch', 'stadium', 'track') or t.get('landuse') in ('cemetery', 'grass', 'recreation_ground', 'meadow', 'farmland'))),
    (2, all_of(lambda t: t.get('natural') == 'wetland')), (3, all_of(lambda t: t.get('natural') in ('sand', 'beach'))), (4, all_of(lambda t: t.get('natural') == 'bare_rock')), (5, water)]
ring, ringN, ringC, ringY = [], [], [], []
DSM, DTM = np.load(f'{RAW}/dsm_outer4.npy'), np.load(f'{RAW}/dtm_outer4.npy'); DTM = np.where(np.isfinite(DTM), DTM, 0); ZERO = float(np.load(f'{RAW}/dtm_core.npy')[int(-CORE['z0'] / CORE['d']), int(-CORE['x0'] / CORE['d'])])
LOW = ndi.minimum_filter(DTM, 5)  # beside the bank the lowest ground within 8 m is the water
at = lambda A, x, z: A[np.clip(np.round((np.asarray(z) - Z0) / 4).astype(int), 0, A.shape[0] - 1), np.clip(np.round((np.asarray(x) - X0) / 4).astype(int), 0, A.shape[1] - 1)]
hidden = core.buffer(-40)
for c, g in LAND:
    if c < 5: g = g.difference(hidden).simplify(2.5)
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'Polygon' or q.area < (60 if c in (3, 4) else 300): continue
        q = shapely.orient_polygons(q) if hasattr(shapely, 'orient_polygons') else shapely.geometry.polygon.orient(q)
        for k, r in enumerate([q.exterior, *q.interiors]):  # a hole follows its outline: class + 8
            p = np.round(np.array(r.coords)[:-1]).astype(int); p = p[np.any(p != np.roll(p, 1, 0), 1)]
            if len(p) < 3 or (k and shapely.Polygon(r).area < 400): continue
            ring.append(p); ringN.append(len(p)); ringC.append(c + 8 * (k > 0))
            if c == 5: ringY.append(np.round((at(LOW, p[:, 0], p[:, 1]) - ZERO) * 10).astype(int))
print(len(ringN), 'rings', sum(ringN), 'points', f'{time.time()-T0:.0f} s', flush=True)

# ---- streets and rails outside the map; bridges as decks at the height the scan saw them
KIND = {'motorway': 2, 'trunk': 2, 'primary': 1, 'secondary': 1, 'tertiary': 1}; WIDE = {'motorway': 14, 'trunk': 13, 'primary': 13, 'secondary': 11, 'tertiary': 10}
line, lineN, lineC, deck, deckN, deckW = [], [], [], [], [], []
for e in E:
    if e['type'] != 'way': continue
    hw, rail = tag(e, 'highway'), tag(e, 'railway') == 'rail'
    if not hw and not rail or tag(e, 'tunnel') == 'yes' or len(pts(e)) < 2 or hw == 'footway': continue
    base = (hw or '').replace('_link', ''); g = shapely.LineString(pts(e)).intersection(frame).difference(core)
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type != 'LineString' or q.length < 4: continue
        if tag(e, 'bridge') and (base in WIDE or rail) and q.length > 18:  # a deck, at the lower of nearby surface heights (cars and lamp posts are higher)
            n = max(2, int(q.length // 24) + 1); s = [q.interpolate(t, normalized=True) for t in np.linspace(0, 1, n)]; x, z = np.array([p.x for p in s]), np.array([p.y for p in s])
            h = np.median([at(DSM, x + a, z + b) for a in (-4, 0, 4) for b in (-4, 0, 4)], 0); h[0], h[-1] = at(DTM, x[0], z[0]), at(DTM, x[-1], z[-1]); h = np.maximum(ndi.median_filter(h, 3, mode='nearest'), at(DTM, x, z) + .3)
            deck.append(np.round(np.stack([x, z, (h - ZERO) * 10], 1)).astype(int)); deckN.append(n); deckW.append(5 if rail else WIDE[base] if not hw.endswith('_link') else 8)
        p = np.round(np.array(q.simplify(1.5).coords)).astype(int)
        for a in range(0, len(p) - 1, 250): line.append(p[a:a + 251]); lineN.append(len(line[-1])); lineC.append(3 if rail else KIND.get(base, 0))
print(len(lineN), 'lines', sum(lineN), 'points;', len(deckN), 'decks', sum(deckN), 'points', f'{time.time()-T0:.0f} s', flush=True)

# ---- buildings: the smallest box round each outline; where that fits badly, a few boxes that together do
with open(f'{RAW}/buildings-outer.json') as f: B = json.load(f)
tanks = [area(e) for e in E if e['type'] == 'way' and tag(e, 'man_made') == 'storage_tank']; tanks = [g for g in tanks if g is not None and not core.contains(g)]; tankTree = shapely.STRtree(tanks)
B = [b for b in B if len(b) >= 8]; polys = shapely.polygons(shapely.linearrings(np.concatenate([np.array(b + b[:2]).reshape(-1, 2) for b in B]), indices=np.repeat(np.arange(len(B)), [len(b) // 2 + 1 for b in B]))); polys = np.array([max((q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon'), key=lambda q: q.area, default=None) for g in shapely.make_valid(polys)], object)
polys = polys[np.array([g is not None and g.area > 34 for g in polys])]
near = tankTree.query(shapely.centroid(polys), predicate='intersects')[0]; keep = np.ones(len(polys), bool); keep[near] = False; polys = polys[keep]


def biggest(M):  # the largest all-true rectangle in a grid: (area, j0, j1, i0, i1)
    h = np.zeros(M.shape[1] + 1, int); best = (0,)
    for j in range(M.shape[0]):
        h[:-1] = np.where(M[j], h[:-1] + 1, 0); st = []
        for i in range(len(h)):
            s = i
            while st and st[-1][1] >= h[i]:
                s, v = st.pop(); a = v * (i - s)
                if a > best[0]: best = (a, j - v + 1, j + 1, s, i)
            st.append((s, h[i]))
    return best


pieces = []
for g, r in zip(polys, shapely.oriented_envelope(polys)):
    c = np.array(r.exterior.coords)[:4]; u, v = c[1] - c[0], c[2] - c[1]; lu, lv = np.hypot(*u), np.hypot(*v)
    if min(lu, lv) < 3: continue
    u, v = u / lu, v / lv; fill = g.area / (lu * lv); ang = np.arctan2(u[1], u[0])
    if fill > 0.8: m = c.mean(0) if fill > 0.9 else np.array(g.centroid.coords[0]) * .5 + c.mean(0) * .5; k = 1 if fill > .9 else np.sqrt(fill / .95); pieces.append((*m, lu * k, lv * k, ang, g.area)); continue
    d = max(1.0, max(lu, lv) / 44); ni, nj = max(2, int(round(lu / d))), max(2, int(round(lv / d))); I, J = np.meshgrid((np.arange(ni) + .5) / ni * lu, (np.arange(nj) + .5) / nj * lv)
    M = shapely.contains_xy(g, c[0][0] + u[0] * I + v[0] * J, c[0][1] + u[1] * I + v[1] * J); left = total = M.sum()
    for _ in range(5):
        b = biggest(M)
        if not b[0] or b[0] * d * d < 24: break
        _, j0, j1, i0, i1 = b; M[j0:j1, i0:i1] = False; left -= b[0]; w, dd = (i1 - i0) / ni * lu, (j1 - j0) / nj * lv; m = c[0] + u * ((i0 + i1) / 2 / ni * lu) + v * ((j0 + j1) / 2 / nj * lv)
        if min(w, dd) > 2.5: pieces.append((*m, w, dd, ang, g.area))
        if left < total * .1: break
P = np.array(pieces); x, z, w, d, a, ga = P.T; print(len(polys), 'buildings ->', len(P), 'boxes', f'{time.time()-T0:.0f} s', flush=True)
# heights: the scan's top surface over each box, less the ground beside it. Trees reach over many small roofs, so low readings count most there.
S = [(i, j) for i in np.linspace(-.38, .38, 5) for j in np.linspace(-.38, .38, 5)]; ca, sa = np.cos(a), np.sin(a)
H = np.stack([at(DSM, x + i * w * ca - j * d * sa, z + i * w * sa + j * d * ca) for i, j in S]) - at(DTM, x, z); p20, p50, p85 = np.percentile(H, [20, 50, 85], 0)
small = ga < 320; flat = ((p85 - p20) < 0.9) & (np.minimum(w, d) > 6) | (np.minimum(w, d) > 22) | (ga > 900); span = np.minimum(w, d)
rise = np.where(flat, 0, np.clip(span * np.where(ga < 90, .3, .36), 1.0, 4.2)); mid = np.where(small, np.clip(np.where(p50 > 12.5, np.minimum(p20, 9), p50), 2.6, 12.5), np.clip(np.where(p85 > p50 + 8, p50, (p50 + p85) / 2), 3, 60))
eave = np.clip(mid - rise * .5, np.where(ga < 70, 2.4, 3.2), None)
kind = np.where(ga < 320, 0, np.where((ga > 1500) & (eave < 10), 2, np.where(eave > 9, 1, np.where(ga > 700, 3, 1))))
ok = (np.maximum(w, d) < 126); print('kinds', np.bincount(kind.astype(int)), 'flat', flat.mean().round(2), 'eaves', np.percentile(eave, [5, 50, 95, 99.5]).round(1), 'too big', (~ok).sum())
big = np.where(~ok)[0]; ext = []
for i in big:  # halves until a box fits the byte
    n = int(np.ceil(max(w[i], d[i]) / 120)); al = w[i] >= d[i]
    for k in range(n): o = ((k + .5) / n - .5) * max(w[i], d[i]); ext.append((x[i] + o * (ca[i] if al else -sa[i]), z[i] + o * (sa[i] if al else ca[i]), w[i] / (n if al else 1), d[i] / (1 if al else n), a[i], eave[i], rise[i], kind[i]))
Q = np.concatenate([np.stack([x, z, w, d, a, eave, rise, kind], 1)[ok], np.array(ext).reshape(-1, 8)]); Q = Q[np.hypot(Q[:, 0], Q[:, 1] + 300) < 3500]; # further ones are lost in the haze from anywhere you can stand
Q = Q = Q[np.argsort((Q[:, 1] // 256) * 1000 + Q[:, 0] // 256, kind='stable')]
# the ridge runs along the longer side: make that the box's x
sw = Q[:, 3] > Q[:, 2]; Q[sw, 2], Q[sw, 3] = Q[sw, 3].copy(), Q[sw, 2].copy(); Q[sw, 4] += np.pi / 2
u8 = lambda v: np.clip(np.round(v), 0, 255).astype(np.uint8)
box = [('boxX', np.round(Q[:, 0] * 2), 'i16'), ('boxZ', np.round(Q[:, 1] * 2), 'i16'), ('boxW', u8(Q[:, 2] * 2), 'u8'), ('boxD', u8(Q[:, 3] * 2), 'u8'), ('boxA', np.round((Q[:, 4] % np.pi) / np.pi * 128) % 128, 'u8'), ('boxH', u8(Q[:, 5] * 2), 'u8'), ('boxK', u8(Q[:, 7] + 4 * (Q[:, 6] == 0)), 'u8')]
print(len(Q), 'boxes kept')
stack = []
for e in E:
    if e['type'] == 'node' and tag(e, 'man_made') == 'chimney':
        x, z = N[e['id']]
        if core.buffer(5).contains(shapely.Point(x, z)) or not frame.contains(shapely.Point(x, z)): continue
        h = float(max(at(DSM, x + i, z + j) for i in (-4, 0, 4) for j in (-4, 0, 4)) - at(DTM, x, z)); stack += [round(x), round(z), round(np.clip(h, 12, 140) * 10)]; print('chimney', stack[-3:])
tank = np.array([[g.centroid.x, g.centroid.y, np.sqrt(g.area / np.pi) * 10, np.clip(np.percentile([at(DSM, g.centroid.x + i, g.centroid.y + j) for i in (-4, 0, 4) for j in (-4, 0, 4)], 60) - at(DTM, g.centroid.x, g.centroid.y), 5, 20) * 10] for g in tanks if g.area > 60]); print(len(tank), 'tanks')

# ---- trees: what stands over 3 m and is no roof, bridge or mast, summed up per 16 m cell of the ground grid
n4 = DSM.shape[0]; im = Image.new('1', (n4, n4)); dr = ImageDraw.Draw(im); px = lambda g: [((p[0] - X0) / 4, (p[1] - Z0) / 4) for p in np.array(g.exterior.coords)]
for g in shapely.buffer(polys, 2): dr.polygon(px(g), fill=1)
for g in tanks: dr.polygon(px(g.buffer(3)), fill=1)
for g in getattr(water, 'geoms', [water]): dr.polygon(px(g), fill=1)
for e in E:
    if e['type'] == 'way' and (tag(e, 'bridge') or tag(e, 'highway') in ('motorway', 'motorway_link', 'trunk')) and len(pts(e)) > 1: dr.line([((p[0] - X0) / 4, (p[1] - Z0) / 4) for p in pts(e)], fill=1, width=5)
no = np.array(im); chm = np.where(no, 0, DSM - DTM); tree = (chm > 3) & (chm < 45); tree = ndi.binary_opening(tree, np.ones((2, 2))) # wires and poles are one sample wide
G = np.zeros((NX - 1, NX - 1), np.uint8); t4 = tree[:-1, :-1].reshape(NX - 1, 4, NX - 1, 4).transpose(0, 2, 1, 3); h4 = np.where(tree, chm, 0)[:-1, :-1].reshape(NX - 1, 4, NX - 1, 4).transpose(0, 2, 1, 3)
cnt = t4.sum((2, 3)); o = np.arange(4); mz = (t4 * o[None, None, :, None]).sum((2, 3)) / np.maximum(cnt, 1); mx = (t4 * o[None, None, None, :]).sum((2, 3)) / np.maximum(cnt, 1); mh = h4.sum((2, 3)) / np.maximum(cnt, 1)
cover = np.where(cnt >= 13, 2, np.where(cnt >= 7, 1, 0)); hq = np.clip((mh - 4) // 5, 0, 3); q4 = lambda m: np.clip(np.round(m), 0, 3)
G = np.where(cnt >= 4, 1 + cover + 3 * hq + 12 * q4(mx) + 48 * q4(mz), 0).astype(np.uint8)
ci = np.arange(NX - 1) * D + D / 2; inside = lambda c0: (ci > c0) & (ci < c0 + CORE['size']); cx, cz = inside(CORE['x0'] - X0), inside(CORE['z0'] - Z0); G[np.ix_(cz, cx)] = 0; I, J = np.meshgrid(ci + X0, ci + Z0); G[np.hypot(I, J + 300) > 4150] = 0
print('tree cells', (G > 0).sum(), 'of', G.size, 'cover', np.bincount(cover[G > 0]), 'height', np.bincount(hq[G > 0].astype(int)), f'{time.time()-T0:.0f} s')
flat = lambda L: np.concatenate(L).reshape(-1) if L else np.zeros(0)
write('outer.tpk.gz', tpk({'x0': X0, 'z0': Z0, 'size': SIZE, 'd': D, 'n': NX - 1}, [('ring', flat(ring), 'i16'), ('ringN', ringN, 'u16'), ('ringC', ringC, 'u8'), ('ringY', np.concatenate(ringY), 'i16'), ('line', flat(line), 'i16'), ('lineN', lineN, 'u8'), ('lineC', lineC, 'u8'),
    ('deck', flat(deck), 'i16'), ('deckN', deckN, 'u8'), ('deckW', deckW, 'u8'), *box, ('tank', np.round(tank).reshape(-1), 'i16'), ('stack', stack, 'i16'), ('tree', G.reshape(-1), 'u8')]))
# for tools/pack_terrain.py: where the ground has to go under water
with open(f'{RAW}/water.wkb', 'wb') as f: f.write(shapely.to_wkb(water))
print(f'{time.time()-T0:.0f} s')
