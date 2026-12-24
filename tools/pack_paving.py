# Everything you walk and drive on, as true outlines.   python tools/pack_paving.py   -> data/pack/paving.tpk.gz
# The state's mapped impervious surfaces (streets, drives, car parks, sidewalks, plazas) become two clean, disjoint
# surfaces, asphalt and walk, their outlines made of straight lines and arcs (straighten.py), cut into 128 m cells so the
# ground painter only draws what its window shows, plus the kerb lines along streets and car parks, broken at driveways and
# crosswalks. The map is worked in blocks of cells, in parallel; the outlines in one piece, so they run on from block to block.
import glob, json, pickle, re, time
from multiprocessing import Pool
import numpy as np
import shapely
from shapely import union_all
from shapely.ops import substring
import osm, straighten
from campus import CORE, RAW
from packio import raster, tpk, write
from roadwidth import CAR, width as road_width

T = 128; U = 32; PAD = .4; BLOCK = 6; NC = 24  # cell size (m), units per metre, overlap of neighbouring cells (m), cells per block side, cells per map side
UNDER = 1.6  # how far paving runs on under a wall (m)
X0, Z0 = CORE['x0'] - 36, CORE['z0'] - 36     # 24 cells: 3072 m
WALKW = {'footway': 2.0, 'path': 1.8, 'pedestrian': 4.0, 'cycleway': 3.0, 'steps': 2.2}
M = dict(join_style='mitre', mitre_limit=2)
CAMPUS = shapely.box(-700, -1200, 700, 560)
SURVEY = MAPPED = ROADS = WALKS = BUILT = DEEP = None
MENDED = [  # what the survey could not see or has wrong, put right by hand (x, z): this goes over whatever it has there
    ('road', [(-229, 245.9), (-222, 249), (-226.8, 258.1), (-233.6, 254.6)]),        # High Street under the Art Gallery's bridge, and its two pavements
    ('walk', [(-232.3, 244.6), (-229, 245.9), (-233.6, 254.6), (-236.6, 252.9)]), ('walk', [(-222, 249), (-219.3, 250.6), (-223.9, 259.3), (-226.8, 258.1)]),
    ('walk', [(-51.9, 230.1), (-45.5, 232.6), (-49, 239.7), (-55.5, 237.4)]),        # Phelps Gate, from the arch to the kerb of College Street: counted as a drive
    ('walk', [(176.6, 445.2), (162.9, 468.8), (168, 471.6), (181.6, 448.1)]),             # Church Street, up to the front of the bank
    ('walk', [(-307.7, 258.6), (-319.2, 252.3), (-331.4, 274.8), (-319.9, 281.1)]),        # the sunken court beside the Center for British Art: counted as part of the car park behind it
]


def polys(g): return [p for p in shapely.get_parts(g if g.is_valid else shapely.make_valid(g)) if p.geom_type == 'Polygon' and p.area > .5]
def flat(gs): return [p for g in gs for p in polys(g)]
def holes(g, small): return [q for p in shapely.get_parts(g) if p.geom_type == 'Polygon' for r in p.interiors if (q := shapely.Polygon(r)).area < small]


def shape(f):  # one entry of the survey; 'm': several outlines with their holes in one list (most of the street network is one)
    rs = [np.asarray(r, float) for r in f['r'] if len(r) > 3]
    if not rs: return None
    if not f.get('m'): return shapely.make_valid(shapely.Polygon(rs[0], rs[1:]).simplify(.06, preserve_topology=False))  # (a corner every 30 cm along curves)
    turn = lambda r: (r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]).sum() > 0; join = lambda k: union_all([shapely.make_valid(shapely.Polygon(r)) for r in rs if turn(r) == k])
    return shapely.make_valid(join(True).difference(join(False)).simplify(.06, preserve_topology=False))


def load():
    global SURVEY, MAPPED, ROADS, WALKS, BESIDE, DECKS, BUILT, DEEP
    own = {i for f in glob.glob('src/landmarks/*.js') for m in re.findall(r'(?:gone|replaces) = \[([^\]]*)\]', open(f, encoding='utf-8').read()) for i in re.findall(r"'(\w+)'", m)}  # (built by hand, or gone)
    BUILT = shapely.STRtree([g for b in pickle.load(open(f'{RAW}/city.pkl', 'rb')) if not own & {c[2] for c in b['cells']} for p in b['outline'] for g in polys(p)]); DEEP = shapely.STRtree(np.array(flat(p.buffer(-.2, **M) for p in BUILT.geometries), object))
    kind, geo = [], []
    for f in json.load(open(f'{RAW}/paving.json', encoding='utf-8')):
        g = shape(f)
        if g is not None: kind.append(f['c']); geo.append(g)
    SURVEY = np.array(kind), np.array(geo, object)
    span = json.load(open(f'{RAW}/bridges.json')); WALKS = [shapely.Polygon(w).buffer(0) for d in span['decks'] for w in d['walks']]  # pavements on bridges, which the survey counts as road (tools/bridges.py)
    DECKS = [shapely.Polygon(d['outline']).buffer(0) for d in span['decks'] if d['kind'] < 2]                                     # a bridge is road from edge to edge, but for its pavements
    BESIDE = [shapely.Polygon(b).buffer(0) for b in span['beside']]  # the cutting right beside a bridge: what the survey has there is the bridge's own edge
    MAPPED, ROADS = [], []  # (kind, line or area, half width); (street, half width)
    for w in osm.WAYS.values():
        t = w.get('tags', {}); hw = t.get('highway')
        if hw in CAR and hw != 'service' and t.get('tunnel') in (None, 'no') and not t.get('bridge') and len(osm.line(w)) > 1: ROADS.append((shapely.LineString(osm.line(w)), road_width(t) / 2))
        if hw not in WALKW or t.get('indoor') == 'yes' or t.get('tunnel') == 'yes' or int(t.get('layer', '0') or 0) < 0: continue
        p = osm.line(w)
        if len(p) < 2: continue
        if t.get('footway') == 'crossing' or t.get('cycleway') == 'crossing': MAPPED.append(('cross', shapely.LineString(p), 1.9))
        elif t.get('area') == 'yes': g = osm.polygon(w); g is not None and MAPPED.append(('area', g, 0))
        else: MAPPED.append(('walk', shapely.LineString(p), WALKW[hw] / 2))


def block(at):
    bi, bj = at; x0, z0 = X0 + bi * T, Z0 + bj * T; S = BLOCK * T; near = shapely.box(x0 - 6, z0 - 6, x0 + S + 6, z0 + S + 6); kind, geo = SURVEY
    hit = shapely.intersects(geo, near); get = lambda *k: [shapely.intersection(g, near) for g in geo[hit & np.isin(kind, k)]]; join = lambda gs, r: union_all(flat(gs), grid_size=.02).buffer(r, **M)
    street = join(get('road', 'bridge'), .08); lots = join(get('parking', 'paved_sport_ground'), .08); drive = join(get('driveway'), .08)
    N = S + 12; seen = raster([g for g in (street, lots, drive) if not g.is_empty], N, x0 - 6, z0 - 6); new = []                # streets built since the survey
    for g, hw in ROADS:
        if not g.intersects(near): continue
        s = np.linspace(0, g.length, max(2, int(g.length) + 1)); i, j = (shapely.get_coordinates(shapely.line_interpolate_point(g, s)) - [x0 - 6, z0 - 6]).astype(int).T; bare = (i >= 0) & (j >= 0) & (i < N) & (j < N); bare[bare] = ~seen[j[bare], i[bare]]; e = np.flatnonzero(np.diff(np.r_[0, bare.astype(int), 0]))
        new += [substring(g, max(0, s[a] - 2), min(g.length, s[b - 1] + 2)).buffer(hw, cap_style='flat') for a, b in zip(e[::2], e[1::2]) if s[b - 1] - s[a] > 10]
    new += [d.intersection(near) for d in DECKS if d.intersects(near)]
    if new: street = union_all([street, *new], grid_size=.02)
    walks = [w for w in WALKS if w.intersects(near)]
    if walks: walks = union_all(walks).intersection(near); street = street.difference(walks.buffer(.08, **M)); lots, drive = lots.difference(walks), drive.difference(walks)
    mended = {k: union_all([g for q, r in MENDED if q == k and (g := shapely.Polygon(r)).intersects(near)] or [shapely.Polygon()]) for k in ('road', 'walk')}
    street, lots, drive = (g.difference(mended['walk']) for g in (union_all([street, mended['road']], grid_size=.02), lots, drive))
    asphalt = union_all([street, lots, drive], grid_size=.02).buffer(-.08, **M); asphalt = union_all([asphalt, *holes(asphalt, 2.5)], grid_size=.02)
    paved = union_all([join(get('sidewalk', 'pavement'), .3), mended['walk'].buffer(.1, **M)], grid_size=.02)  # (.3: reaches under the walls, no strip of lawn along a facade)
    if walks: paved = union_all([paved, walks], grid_size=.02)
    known = raster([asphalt, paved], N, x0 - 6, z0 - 6); extra, cross = [], []
    for what, g, hw in MAPPED:                                                        # mapped walks the survey has no surface for (new, or gravel under trees)
        if not g.intersects(near): continue
        if what == 'cross': cross.append(g.buffer(hw, cap_style='flat')); continue
        if what == 'area': extra.append(g.intersection(near)); continue
        s = np.linspace(0, g.length, max(2, int(g.length) + 1)); i, j = (shapely.get_coordinates(shapely.line_interpolate_point(g, s)) - [x0 - 6, z0 - 6]).astype(int).T; ok = (i >= 0) & (j >= 0) & (i < N) & (j < N)
        bare = ok & ~known[np.clip(j, 0, N - 1), np.clip(i, 0, N - 1)]
        if bare.sum() <= max(4, .35 * ok.sum()): continue
        e = np.flatnonzero(np.diff(np.r_[0, bare.astype(int), 0]))
        extra += [substring(g, max(0, s[a] - 1), min(g.length, s[b - 1] + 1)).buffer(hw, quad_segs=3) for a, b in zip(e[::2], e[1::2]) if s[b - 1] - s[a] > 2]
    paved = union_all(flat([paved, *extra]), grid_size=.02).difference(asphalt, grid_size=.02).buffer(-.12, **M).buffer(.12, **M).difference(asphalt, grid_size=.02)  # drops hair-thin leftovers
    solid = union_all([asphalt, paved], grid_size=.02); solid = union_all([solid.buffer(.45, **M).buffer(-.45, **M), *holes(solid, 2)], grid_size=.02)  # too small to be a lawn: a crack between walk and street, the thin tip of a wedge of grass, a hole of a metre or so
    paved = union_all(flat([paved, solid.difference(asphalt, grid_size=.02)]), grid_size=.02).difference(asphalt, grid_size=.02)
    low = [b for b in BESIDE if b.intersects(near)]
    if low: low = union_all(low); asphalt, paved = (union_all(flat([g]), grid_size=.02).difference(low, grid_size=.02) for g in (asphalt, paved))
    built = BUILT.geometries.take(BUILT.query(near)); inner = (x0 - .05, z0 - .05, x0 + S + .05, z0 + S + .05)
    if len(built):  # on under the walls: an outline that moves a little never opens a strip along a facade (a strip under half a metre is none). Drives only on campus
        built = union_all(built); whole = lambda *g: union_all(flat(g)); deep = built.buffer(-.3, **M); paved = whole(paved)
        def under(g, *more): touch = whole(built.intersection(g.buffer(.5, **M))); return whole(whole(g, touch, deep.intersection(touch.buffer(UNDER, **M)), *more).buffer(.25, **M).buffer(-.25, **M))
        if near.intersects(CAMPUS): asphalt = whole(under(whole(asphalt)).difference(paved, grid_size=.02))
        paved = under(paved, asphalt).difference(whole(asphalt), grid_size=.02)
    solid = union_all(flat([asphalt, paved]), grid_size=.02).buffer(.05, **M).buffer(-.05, **M)
    kerbed = union_all([street, lots]).buffer(.7, **M).difference(union_all([drive.buffer(.25, **M).difference(street.buffer(.1, **M)), *cross]))  # kerbs: the asphalt's outline where it is street or car park, not where a drive or a crosswalk meets it
    if low: kerbed = kerbed.difference(low.buffer(.5, **M))
    return at, *(union_all(flat([shapely.clip_by_rect(g, *inner)])) for g in (asphalt, solid)), union_all(flat([shapely.clip_by_rect(kerbed, x0, z0, x0 + S, z0 + S)]))


def tidy(rings):  # clean outlines; and what lies under a building nobody sees, so a few lines do
    out = []
    for c in straighten.cleaned(rings):
        at = np.full(len(c), -1); i, b = DEEP.query(shapely.points(c), predicate='intersects'); at[i] = b; cut = np.flatnonzero(np.diff(at)) + 1; keep = []
        for r, b in zip(np.split(c, cut), np.split(at, cut)): keep.append(shapely.get_coordinates(shapely.LineString(r).simplify(UNDER - .4)) if b[0] >= 0 and len(r) > 2 else r)
        c = np.concatenate(keep); out.append(c if len(c) > 3 else np.concatenate([c, c[:1]]))
    return out


def straight(g, pool):  # every outline of an area made of lines and arcs
    P = polys(g); rings = [shapely.get_coordinates(r) for p in P for r in (p.exterior, *p.interiors)]; order = np.argsort([-len(r) for r in rings]); C = [None] * len(rings); n = len(order) // 40 + 1; parts = [[i] for i in order[:12]] + [p for k in range(n) if len(p := order[12 + k::n])]
    for ids, got in zip(parts, pool.imap(tidy, [[rings[i] for i in p] for p in parts])):
        for i, r in zip(ids, got): C[i] = r
    out, k = [], 0
    for p in P:
        n = 1 + len(p.interiors); a, *h = (shapely.make_valid(shapely.Polygon(r)) for r in C[k:k + n]); k += n; out.append(a.difference(union_all(flat(h)), grid_size=.02) if h else a)
    return union_all(flat(out), grid_size=.02)


def finish(job):  # one block again, from the clean outlines: the two surfaces, cut into cells, and the kerbs
    (bi, bj), asphalt, solid, kerbed = job; x0, z0 = X0 + bi * T, Z0 + bj * T; S = BLOCK * T; cells, kerbs, km = {}, {}, 0
    paved = union_all(flat([solid.difference(asphalt, grid_size=.02)])).buffer(-.35, **M).buffer(.35, **M)  # (what is thinner than 70 cm is where both outlines were meant to be one: the far side of a strip of grass along a street)
    paved = union_all(flat([asphalt, paved]), grid_size=.02).buffer(.3, **M).buffer(-.3, **M).difference(asphalt, grid_size=.02)          # and what is left of such a strip where it runs out is none
    A = [p for p in flat([asphalt]) if p.area > 6]; W = [p for p in flat([paved]) if p.area > 3]
    if not A and not W: return cells, kerbs, (0, 0, 0)
    C = shapely.coverage_simplify(shapely.coverage_clean(np.array(A + W, object), gap_width=.15), .2 if CAMPUS.intersects(shapely.box(x0, z0, x0 + S, z0 + S)) else .35); A, W = flat(C[:len(A)]), flat(C[len(A):]); inner = shapely.box(x0, z0, x0 + S, z0 + S)
    rects = [(i, j, X0 + i * T, Z0 + j * T) for i in range(bi, bi + BLOCK) for j in range(bj, bj + BLOCK)]
    for cls, G in ((1, A), (0, W)):
        for p in G:
            a, b, c, d = p.bounds
            for i, j, x, z in rects:
                if a < x + T + PAD and c > x - PAD and b < z + T + PAD and d > z - PAD:
                    for q in polys(shapely.clip_by_rect(p, x - PAD, z - PAD, x + T + PAD, z + T + PAD)): cells.setdefault((i, j), []).append((cls, q))
    asp = union_all(A) if A else shapely.Polygon(); shapely.prepare(asp); edge = shapely.boundary(asp).intersection(kerbed).intersection(inner); lines = [L for L in shapely.get_parts(edge) if L.geom_type == 'LineString' and L.length > 1e-6]
    for L in shapely.get_parts(shapely.line_merge(shapely.MultiLineString(lines))) if lines else []:
        if L.length < .8: continue
        m = L.interpolate(L.length / 2); e = L.interpolate(L.length / 2 + .05); dx, dz = e.x - m.x, e.y - m.y; l = np.hypot(dx, dz) or 1; km += L.length / 1000
        if not asp.contains(shapely.Point(m.x - dz / l * .25, m.y + dx / l * .25)): L = shapely.reverse(L)       # the road on the +90 degree side
        for i, j, x, z in rects:
            for q in shapely.get_parts(shapely.clip_by_rect(L, x, z, x + T, z + T)):
                if q.geom_type == 'LineString' and q.length > .4: kerbs.setdefault((i, j), []).append(shapely.get_coordinates(q))
    area = lambda G: sum(p.intersection(inner).area for p in G) / 1e4
    return cells, kerbs, (area(A), area(W), km)


def main():
    t0 = time.time()
    with Pool(8, load) as pool:
        say = lambda *a: print(f'{time.time() - t0:4.0f} s:', *a, flush=True); blocks = [(i, j) for i in range(0, NC, BLOCK) for j in range(0, NC, BLOCK)]; got = {g[0]: g[1:] for g in pool.imap_unordered(block, blocks)}; say('surfaces')
        asphalt, solid = (union_all(flat(g[k] for g in got.values()), grid_size=.02) for k in (0, 1)); n0 = shapely.get_num_coordinates(asphalt) + shapely.get_num_coordinates(solid); asphalt = straight(union_all([p for p in polys(asphalt) if p.area > 15]), pool); solid = straight(solid, pool); say('outlines')
        A, S = np.array(polys(asphalt), object), np.array(polys(solid), object); near = lambda G, i, j: union_all(flat([shapely.clip_by_rect(G, X0 + i * T - 6, Z0 + j * T - 6, X0 + (i + BLOCK) * T + 6, Z0 + (j + BLOCK) * T + 6)][0]))
        cells, kerbs, tot = {}, {}, np.zeros(3)
        for c, k, s in pool.imap_unordered(finish, [(b, near(A, *b), near(S, *b), got[b][2]) for b in blocks]): cells |= c; kerbs |= k; tot += s
        say('cells')
    keys = sorted(set(cells) | set(kerbs)); ck, cn, kn, pc, pr, rl, kl, dx, dz = [], [], [], [], [], [], [], [], []
    def pts(r, i, j, closed):
        q = np.round((np.asarray(r)[:-1 if closed else None] - [X0 + i * T, Z0 + j * T]) * U).astype(int); q = q[np.r_[True, np.abs(np.diff(q, axis=0)).sum(1) > 0]]
        D = np.diff(q, axis=0, prepend=[[0, 0]]); dx.extend(D[:, 0]); dz.extend(D[:, 1]); return len(q)
    for (i, j) in keys:
        ck += [i, j]; cn.append(len(cells.get((i, j), []))); kn.append(len(kerbs.get((i, j), [])))
        for cls, p in cells.get((i, j), []):
            pc.append(cls); pr.append(1 + len(p.interiors))
            for r in (p.exterior, *p.interiors): rl.append(pts(r.coords, i, j, True))
        for r in kerbs.get((i, j), []): kl.append(pts(r, i, j, False))
    write('paving.tpk.gz', tpk({'x0': X0, 'z0': Z0, 't': T, 'u': U}, [('ck', ck, 'u8'), ('cn', cn, 'u16'), ('kn', kn, 'u16'), ('pc', pc, 'u8'), ('pr', pr, 'u16'), ('rl', rl, 'u16'), ('kl', kl, 'u16'), ('dx', dx, 'i16'), ('dz', dz, 'i16')]))
    pickle.dump({k: [(c, shapely.to_wkb(p)) for c, p in v] for k, v in cells.items()}, open(f'{RAW}/paved.pkl', 'wb'))
    print(f'{len(keys)} cells, {len(pc)} polygons, {len(kl)} kerb runs, {n0} -> {len(dx)} corners; asphalt {tot[0]:.0f} ha, walks {tot[1]:.0f} ha, kerb {tot[2]:.0f} km; {time.time() - t0:.0f} s')


if __name__ == '__main__': main()
