# Buildings, names and streets for the browser.   python tools/pack_city.py
#   data/pack/city.tpk.gz    the measured building shapes (tools/build_city.py), heights relative to the game's zero
#   data/pack/world.json.gz  what each building is (as: a strip along another one, by its number in this list), streets with lanes, crosswalks, lawns, courts, woods, map origin
import glob, json, math, pickle, re, time
from collections import Counter, defaultdict
import numpy as np
import shapely
import osm
from campus import CORE, KX, KZ, LAT0, LON0, RAW
from packio import ZERO, ground, tpk, write
from roadwidth import CAR, WIDTH, cross_section, width as road_width

XY, YU = 50, 50  # units per metre: plan, height
LOST = [0, 0, 0] # boxes on roofs: seen, left out, trimmed
HOUSE = {'house', 'detached', 'residential', 'semidetached_house', 'terrace', 'bungalow', 'duplex'}
UTILITY = {'garage', 'garages', 'parking', 'carport', 'service', 'industrial', 'warehouse', 'shed', 'hut', 'storage_tank', 'greenhouse'}
SHOP = {'retail', 'commercial', 'office', 'hotel', 'supermarket', 'apartments', 'dormitory_private', 'mixed_use'}
CIVIC = {'church', 'chapel', 'cathedral', 'synagogue', 'mosque', 'religious', 'civic', 'government', 'public', 'courthouse', 'library', 'museum', 'theatre', 'school', 'train_station', 'fire_station'}
# kinds: 0 Yale, 1 house, 2 hospital and medical, 3 garage or plant, 4 shops, offices and flats, 5 church or civic


def kind(t, area, slope, h, yale):
    b, am = t.get('building', 'yes'), t.get('amenity', '')
    if b == 'hospital' or am in ('hospital', 'clinic') or 'Hospital' in t.get('name', '') or 'Smilow' in t.get('name', ''): return 2
    if b in UTILITY or am == 'parking': return 3
    if b in CIVIC or am in ('place_of_worship', 'courthouse', 'townhall', 'library', 'school'): return 0 if yale else 5
    if yale and not (area < 260 and slope > .5 and h < 11): return 0
    if b in HOUSE: return 1
    if b in SHOP or t.get('shop') or t.get('office'): return 4
    if area < 420 and slope > .45 and h < 14: return 1
    return 3 if area < 60 and h < 5 else 4


def dm(v): return int(round(v * 10))
def flat(p): return [c for x, z in p for c in (dm(x), dm(z))]
def rings(g, tol=.5): return [[flat(list(r.coords)[:-1]) for r in (p.exterior, *p.interiors)] for p in shapely.get_parts(g.simplify(tol)) if p.geom_type == 'Polygon' and p.area > 4]


HANDS = {i for f in glob.glob('src/landmarks/*.js') for i in re.findall(r'\b[wrm]\d{3,}(?:-\d+)?\b', open(f, encoding='utf8').read())}  # buildings with parts made by hand: those were fitted to the boxes as measured
GRID = 12; _s, _t = np.meshgrid(*[(np.arange(GRID) + .5) / GRID * 2 - 1] * 2)


def seated(x, z, ax, az, l, w, y0, shp, cells, K):  # the part of a box that a roof carries: what stands out past the wall, or over a lower roof, goes (None: nothing left worth drawing)
    X, Z = x + ax * l * _s - az * w * _t, z + az * l * _s + ax * w * _t; on = np.zeros(X.shape, bool)
    for i in np.flatnonzero(shapely.distance(shp, shapely.Point(x, z)) < math.hypot(l, w)):
        rs, nn, _ = cells[i]; a = K[rs[0]][0]; h = a[1] - (nn[0] * (X - a[0]) + nn[2] * (Z - a[2])) / nn[1]; on |= (h > y0 - .8) & shapely.contains_xy(shp[i], X, Z)
    if on.mean() > .97: return x, z, l, w
    S = np.zeros((GRID + 1, GRID + 1)); S[1:, 1:] = on.cumsum(0).cumsum(1); a, b = np.triu_indices(GRID + 1, 1)  # every rectangle of the grid: rows a..b, columns c..d
    n = S[b][:, b] - S[a][:, b] - S[b][:, a] + S[a][:, a]; full = np.outer(b - a, b - a); full = np.where(n >= .97 * full, full, 0); r, c = np.unravel_index(int(full.argmax()), full.shape)
    if full[r, c] < .3 * GRID * GRID: return None
    s0, s1, t0, t1 = [v / GRID * 2 - 1 for v in (a[c], b[c], a[r], b[r])]; s, t, l1, w1 = (s0 + s1) / 2, (t0 + t1) / 2, l * (s1 - s0) / 2, w * (t1 - t0) / 2
    return (x + ax * l * s - az * w * t, z + az * l * s + ax * w * t, l1, w1) if min(l1, w1) > .22 else None


# Whose each roof face of a model is. What no mapped outline covers is mostly the edge of a building beside it, drawn a little larger by one of the two surveys: such a strip is a part of
# that building, not a house of its own. -> a name for every face, {name of a strip: the mapped building it runs along}.   E: every side of a face -> the face, P: the points (1 / XY m)
def whose(name, cells, K, P, E):
    who = [w or name for *_, w in cells]; left = {i for i, w in enumerate(who) if w == name}; up = {i: i for i in left}
    if not left or len(left) == len(cells): return who, {}
    def root(i):
        while up[i] != i: i = up[i]
        return i
    for (p, q), i in E.items():
        if i in left and E.get((q, p)) in left: up[root(i)] = root(E[q, p])
    if name in HANDS: up = dict.fromkeys(left, min(left))  # (a landmark speaks of all its pieces at once)
    size, rim = Counter(), defaultdict(Counter)
    for i, (rs, *_) in enumerate(cells): r = K[rs[0]]; size[root(i) if i in left else who[i]] += abs(np.sum(r[:, 0] * np.roll(r[:, 2], -1) - np.roll(r[:, 0], -1) * r[:, 2])) / 2
    for (p, q), i in E.items():
        if i in left and E.get((q, p)) not in left: j = E.get((q, p)); rim[root(i)][None if j is None else who[j]] += math.hypot(*(P[p] - P[q])) / XY
    groups = defaultdict(list)
    for r, sides in rim.items():
        round_ = sum(sides.values()); sides.pop(None, None); to = max(sides, key=sides.get, default=None); wide = 2 * size[r] / round_
        groups[to if to and (wide < 2 or wide < 4.5 and sides[to] > .3 * round_ and size[r] < .5 * size[to]) else None].append(r)
    along = {}
    for n, (to, rs) in enumerate(sorted(groups.items(), key=lambda g: -sum(size[r] for r in g[1]))):
        for i in left:
            if root(i) in rs: who[i] = f'{name}-{n + 1}' if n else name
        if to: along[f'{name}-{n + 1}' if n else name] = to
    return who, along


def city(BLD):
    C = pickle.load(open(f'{RAW}/city.pkl', 'rb')); obs = {i: (t, g) for i, t, g in osm.buildings()}
    campus = [g for _, g in osm.areas(lambda t: t.get('amenity') == 'university' or 'Yale' in t.get('operator', '') and 'building' not in t)]
    near = shapely.STRtree(campus); index, strips = {}, {}; cx0, cz0 = CORE['x0'], CORE['z0']
    C.sort(key=lambda b: (lambda q: (q[0] // 250, (q[1] // 250) * (1 - 2 * (int(q[0] // 250) & 1)), q[0] // 40, q[1]))(b['corners'][:, [0, 2]].mean(0)))   # neighbours together: smaller steps, and the browser fills one chunk after another
    M = {k: [] for k in 'mp mc px pz ph cy own rn rl ri fo fk fx fz fa fl fw f0 f1 fr'.split()}; prev = np.zeros(2, int); pf = np.zeros(2, int); po = 0; pfo = 0
    for m, b in enumerate(C):
        K, cells = b['corners'], b['cells']
        if not cells: continue
        # points (x, z), each with its heights; corners renumbered point by point
        P, inv = np.unique(np.round(K[:, [0, 2]] * XY).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); order = np.lexsort((K[:, 1], inv)); H = np.round((K[:, 1] - ZERO) * YU).astype(int)
        E = {(inv[r[i - 1]], inv[r[i]]): n for n, (rs, *_) in enumerate(cells) for r in rs for i in range(len(r))}
        # one building entry for each (mapped building, or what of this model is not mapped)
        own = []; names, along = whose(f'm{b["f"]}', cells, K, P, E); strips.update(along)
        for (rs, nn, _), key in zip(cells, names):
            if key not in index: index[key] = len(BLD); BLD.append({'id': key, 'a': 0, 's': 0, 'top': -9, 'pts': [], 'ev': []})
            e = BLD[index[key]]; own.append(index[key]); r = K[rs[0]]; ar = abs(np.sum(r[:, 0] * np.roll(r[:, 2], -1) - np.roll(r[:, 0], -1) * r[:, 2])) / 2
            e['a'] += ar; e['s'] += ar * (abs(nn[1]) < .96); e['top'] = max(e['top'], float(np.median(r[:, 1]))); e['pts'].append(r[:, [0, 2]])
        for (rs, *_), o in zip(cells, own):  # outside walls: how high they stand, by length
            for r in rs:
                for i in range(len(r)):
                    if (inv[r[i]], inv[r[i - 1]]) not in E: a, c = K[r[i - 1]], K[r[i]]; BLD[o]['ev'].append((min(a[1], c[1]), float(np.hypot(*(c - a)[[0, 2]]))))
        # start near the last model, then walk to the nearest unused point: small steps, small file
        used = np.zeros(len(P), bool); seq = []; at = np.argmin(np.abs(P - prev).sum(1))
        for _ in range(len(P)): used[at] = True; seq.append(at); d = np.abs(P - P[at]).sum(1).astype(float); d[used] = np.inf; at = int(np.argmin(d))
        num = np.zeros(len(K), int); n = 0; by = {}
        for c in order: by.setdefault(inv[c], []).append(c)
        last = 0
        for p in seq:
            hs = {}
            for c in by[p]:
                if H[c] not in hs: hs[H[c]] = n; n += 1; M['cy'].append(H[c] - last); last = H[c]
                num[c] = hs[H[c]]
            M['ph'].append(len(hs)); M['px'].append(P[p][0] - prev[0]); M['pz'].append(P[p][1] - prev[1]); prev = P[p]
        M['mp'].append(len(P)); M['mc'].append(len(cells)); hi = 0
        for (rs, nn, who), o in zip(cells, own):
            M['own'].append(o - po); po = o; good = []
            for r in rs:
                q = [num[c] for c in r]; q = [c for i, c in enumerate(q) if c != q[i - 1]]
                if len(q) >= 3: good.append(q)
            M['rn'].append(len(good))
            for q in good:
                M['rl'].append(len(q))
                for c in q: M['ri'].append(c)
        shp = shapely.make_valid(np.array([shapely.Polygon(K[rs[0]][:, [0, 2]], [K[r][:, [0, 2]] for r in rs[1:]]) for rs, *_ in cells])) if b['feats'] else None
        for f in b['feats']:
            k, x, z, ax, az, l, w, y0, y1, r = f; q = np.round(np.array([x, z]) * 20).astype(int)
            d = shapely.distance(shp, shapely.Point(x, z)); i = int(np.argmin(d)); o = own[i]; rs, nn, _ = cells[i]; at = K[rs[0]]  # the roof it stands on, and how high that is under it
            under = min(at[0, 1] - (nn[0] * (x - at[0, 0]) + nn[2] * (z - at[0, 2])) / nn[1], at[:, 1].max()); low = under - math.hypot(nn[0] * l, nn[2] * l) / nn[1] - .1; LOST[0] += 1  # (low: the same at its lower end)
            if d[i] > max(l, w) * .5 or max(y1, r) < low + .2 or y0 > under + .6 and (min(l, w) < .8 or y0 > under + 4.5): LOST[1] += 1; continue  # beside the roof, inside it, or left hanging in the air by a part that is gone
            y0 = min(y0, under); seat = (x, z, l, w) if BLD[o]['id'] in HANDS else seated(x, z, ax, az, l, w, y0, shp, cells, K)
            if seat is None: LOST[1] += 1; continue
            if seat[2:] != (l, w): x, z, l, w = seat; q = np.round(np.array([x, z]) * 20).astype(int); LOST[2] += 1
            M['fo'].append(o - pfo); pfo = o; M['fk'].append(int(k)); M['fx'].append(q[0] - pf[0]); M['fz'].append(q[1] - pf[1]); pf = q; M['fa'].append(int(round(math.atan2(az, ax) / math.pi * 128)) % 128)
            M['fl'].append(min(255, round(l * 20))); M['fw'].append(min(255, round(w * 20))); M['f0'].append(round((y0 - ZERO) * 20)); M['f1'].append(round((y1 - y0) * 20)); M['fr'].append(round((max(r, y1) - y1) * 20))
    for e in BLD:
        t, g = obs.get(e['id'], ({}, None)); q = np.concatenate(e.pop('pts')); a = e.pop('a'); s = e.pop('s') / max(a, 1e-6); ev = sorted(e.pop('ev')) or [(e['top'], 1)]; cum = np.cumsum([l for _, l in ev]); eave = ev[int(np.searchsorted(cum, cum[-1] * .5))][0]; top = e.pop('top'); lv = ground(q[:, 0], q[:, 1]); base = float(np.percentile(lv, 75))
        c = shapely.Point(*q.mean(0)); yale = 'Yale' in t.get('operator', '') + t.get('name', '') + t.get('owner', '') or t.get('building') in ('university', 'college', 'dormitory') or (t.get('building') not in SHOP | HOUSE and len(near.query(c, predicate='within')) > 0)
        e.update(k=kind(t, a, s, top - base, bool(yale)), n=t.get('name', ''), g=dm(base - ZERO) / 10, h=dm(top - base) / 10, e=dm(eave - base) / 10)
        lv = re.match(r'\d+', t.get('building:levels', ''));
        if lv and int(lv[0]): e['l'] = int(lv[0])
        if s > .45: e['p'] = 1  # pitched roof
        if 'school' in (t.get('building'), t.get('amenity')) or re.search(r'School|Academy', t.get('name', '')): e['c'] = 1  # a school
    for s, to in strips.items():
        e, b = BLD[index[s]], BLD[index[to]]; e['as'] = index[to]; up = e['g'] - b['g']
        if abs(up) < 1.5: e.update(g=b['g'], h=round(e['h'] + up, 1), e=round(e['e'] + up, 1))  # (the floors run on round the corner)
    ty = dict(mp='u16', mc='u16', px='i32', pz='i32', ph='u8', cy='i16', own='i16', rn='u8', rl='u16', ri='u16', fo='i16', fk='u8', fx='i32', fz='i32', fa='u8', fl='u8', fw='u8', f0='i16', f1='i16', fr='u8')
    # corner numbers count up almost in order: store each as its distance from the highest number seen so far
    ri, out, at = M['ri'], [], 0; rl = iter(M['rl']); rn = iter(M['rn'])
    for nc in M['mc']:
        hi = 0
        for _ in range(nc):
            for _ in range(next(rn)):
                for _ in range(next(rl)): v = ri[at]; at += 1; out.append(v - hi); hi = max(hi, v + 1)
    M['ri'] = out; ty['ri'] = 'i16'
    write('city.tpk.gz', tpk({'xy': XY, 'yu': YU, 'fu': 20}, [(k, M[k], ty[k]) for k in M]))
    print(f"{len(M['mp'])} models, {len(BLD)} buildings ({len(strips)} are strips along another), {len(M['px'])} points, {len(M['cy'])} corners, {len(M['own'])} roof faces, {len(M['fk'])} dormers and chimneys ({LOST[1]} of {LOST[0]} left out, {LOST[2]} trimmed); kinds", dict(zip(*np.unique([e['k'] for e in BLD], return_counts=True))))


def legs(p, ladder):  # a crosswalk mapped round a corner is one over either street: cut where it turns by more than 40 degrees; both stop short of that corner, so that their lines meet there and do not cross
    P = [np.array(q, float) for q in p]; k = [0]; back = 1.5 if ladder else 1.0
    for i in range(1, len(P) - 1):
        a, b = P[i] - P[k[-1]], P[i + 1] - P[i]
        if a @ b < .77 * np.hypot(*a) * np.hypot(*b): k.append(i)
    k.append(len(P) - 1)
    for i, j in zip(k, k[1:]):
        l = np.hypot(*(P[j] - P[i])); u = (P[j] - P[i]) / max(l, 1e-6) * back; a, b = P[i] + u * (i > 0), P[j] - u * (j < len(P) - 1)
        if l > 3 + back * ((i > 0) + (j < len(P) - 1)): yield flat([a, b]) + [ladder]


def streets():
    roads, lanes, cross, gates, meet = [], [], [], [], defaultdict(list); decks = {i for d in json.load(open(f'{RAW}/bridges.json'))['decks'] for i in d['ids']}
    for w in osm.WAYS.values():
        t = w.get('tags', {}); hw = t.get('highway', ''); p = osm.line(w)
        if len(p) < 2 or t.get('indoor') == 'yes' or t.get('tunnel') == 'yes': continue
        hw = {'trunk': 'primary', 'motorway': 'primary', 'motorway_link': 'primary_link', 'trunk_link': 'primary_link', 'secondary_link': 'primary_link'}.get(hw, hw)
        if t.get('footway') == 'crossing' and t.get('crossing') not in ('unmarked', 'no') and t.get('crossing:markings') != 'no':
            L = shapely.LineString(p)
            if 3 < L.length < 40: cross += legs(p, 1 if t.get('crossing:markings') in ('zebra', 'ladder', 'zebra:double', 'ladder:skewed') or t.get('crossing') == 'zebra' else 0)
        if (t.get('tunnel') == 'building_passage' or t.get('covered') in ('yes', 'arcade')) and hw in WIDTH: gates.append([4.2 if hw in CAR else 2.6] + ([-774, 208, -838, 326, -861, 336, -889, 324, -906, 328, -927, 364] if flat(p) == [-774, 208, -865, 378] else flat(p)))  # Berkeley's west passage: the map ends it at a wall with windows, the gate is 6 m further west (photographs of August 2024)
        if hw not in WIDTH or t.get('area') == 'yes': continue
        q = list(shapely.LineString(p).simplify(.35).coords); wd = road_width({**t, 'highway': hw})
        cls = 3 if hw == 'pedestrian' else 1 if hw in CAR else 2 if hw in ('path', 'track', 'bridleway') or t.get('surface') in ('fine_gravel', 'gravel', 'dirt', 'ground', 'compacted') else 4 if hw == 'steps' else 0
        up = 1 if t.get('bridge') or int(t.get('layer', '0') or 0) > 0 else 0
        roads.append([wd, cls] + flat(q))
        if cls == 1 and hw != 'service' and (not up or w['id'] in decks):
            x = cross_section({**t, 'highway': hw}); lanes.append([len(roads) - 1, x['back'], x['fwd'], *((19, 0) if w['id'] == 306461344 else x['bike']), *x['park']])  # High Street's bike lane runs against the cars: a double yellow 1.9 m left of the middle (aerial photograph of March 2023)
            for i, n in enumerate(p): a, b = p[max(i - 1, 0)], p[min(i + 1, len(p) - 1)]; meet[n].append((len(roads) - 1, wd / 2, math.atan2(b[1] - a[1], b[0] - a[0])))
    crossings = [[i, *flat([n]), round(max(o / abs(s) for j, o, v in l if (s := math.sin(v - u)) and abs(s) > .5) * 10)] for n, l in meet.items() for i, _, u in l if any(abs(math.sin(v - u)) > .5 for *_, v in l)]
    return roads, lanes, cross, gates, crossings  # crossings: where another street runs across [street, x, z, how far that one reaches along it to either side], decimetres


def land():
    A = {k: [] for k in ('grass', 'wood', 'water', 'pitch', 'stadium', 'garden')}; box = shapely.box(CORE['x0'] - 400, CORE['z0'] - 400, CORE['x0'] + CORE['size'] + 400, CORE['z0'] + CORE['size'] + 400)
    def cls(t):
        return ('water' if t.get('natural') == 'water' else 'wood' if t.get('natural') in ('wood', 'scrub') or t.get('landuse') == 'forest' else 'pitch' if t.get('leisure') in ('pitch', 'track') else
                'garden' if t.get('leisure') == 'garden' or t.get('landuse') == 'flowerbed' else 'grass' if t.get('landuse') in ('grass', 'meadow', 'village_green', 'cemetery') or t.get('leisure') == 'park' else None)
    for e, g in osm.areas(lambda t: 'building' not in t and cls(t) is not None):
        if not g.intersects(box): continue
        for r in rings(g): A[cls(e['tags'])].append({'n': e['tags'].get('name', ''), 'r': r, **({'t': e['tags'].get('sport', '')} if cls(e['tags']) == 'pitch' else {})})
    return A


def plazas():  # the paved squares, and the walks mapped with their true shapes, for the painted map (minimap.js)
    box = shapely.box(CORE['x0'], CORE['z0'], CORE['x0'] + CORE['size'], CORE['z0'] + CORE['size'])
    return [{'r': r} for _, g in osm.areas(lambda t: t.get('highway') in ('pedestrian', 'footway') and (t.get('area') == 'yes' or t.get('type') == 'multipolygon')) if g.intersects(box) for r in rings(g)]


def main():
    t0 = time.time(); BLD = []; city(BLD); roads, lanes, cross, gates, crossings = streets(); A = land()
    W = {'v': 1, 'origin': [LAT0, LON0, round(KX, 4), round(KZ, 4)], 'zero': ZERO, 'buildings': BLD, 'roads': roads, 'lanes': lanes, 'gates': gates, 'areas': A, 'paved': plazas()}
    write('world.json.gz', json.dumps(W, separators=(',', ':'), ensure_ascii=False).encode())
    with open(f'{RAW}/crossings.json', 'w') as f: json.dump({'walks': cross, 'streets': crossings}, f)  # (tools/place.mjs)
    print(f"{len(roads)} ways ({len(lanes)} with lanes), {len(cross)} crosswalks, {len(gates)} gateways,", ', '.join(f'{k} {len(v)}' for k, v in A.items()), f'; {time.time() - t0:.0f} s')


if __name__ == '__main__': main()
