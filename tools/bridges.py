# Bridges and railway tracks of the walkable map -> src/bridges-data.js.   python tools/bridges.py [--plot out.png]
# The ground model is bare earth, so a street that crosses the railway cut or the canal trail would dive into it. Which streets
# are bridges comes from OpenStreetMap; the height, width and length of each deck are read off the laser scan.
import json, os, sys
import numpy as np, shapely
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, RAW, proj
from packio import DTM, ZERO
from pack_paving import polys, shape
from roadwidth import cross_section

DSM = np.load(f'{RAW}/dsm_core.npy').astype(np.float64); X0, Z0, S = CORE['x0'], CORE['z0'], CORE['size']
ROAD = {'motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'tertiary', 'residential', 'unclassified', 'service'}; FOOT = {'footway', 'cycleway', 'path', 'pedestrian'}


def at(G, x, z):
    d = S / (G.shape[0] - 1); gx = np.clip((np.asarray(x, float) - X0) / d, 0, G.shape[1] - 1.001); gz = np.clip((np.asarray(z, float) - Z0) / d, 0, G.shape[0] - 1.001); i, j = gx.astype(int), gz.astype(int); fx, fz = gx - i, gz - j
    return (G[j, i] * (1 - fx) + G[j, i + 1] * fx) * (1 - fz) + (G[j + 1, i] * (1 - fx) + G[j + 1, i + 1] * fx) * fz


def drawn(x, z):  # the land as the game draws it: two triangles over each 4 m square (src/terrain.js), above sea level
    G = DTM[::2, ::2]; gx = np.clip((np.asarray(x, float) - X0) / 4, 0, G.shape[1] - 1.001); gz = np.clip((np.asarray(z, float) - Z0) / 4, 0, G.shape[0] - 1.001); i, j = gx.astype(int), gz.astype(int); fx, fz = gx - i, gz - j; a, b, c, d = G[j, i], G[j, i + 1], G[j + 1, i], G[j + 1, i + 1]
    ad = np.where(fx >= fz, a + (b - a) * fx + (d - b) * fz, a + (d - c) * fx + (c - a) * fz); bc = np.where(fx + fz <= 1, a + (b - a) * fx + (c - a) * fz, d + (c - d) * (1 - fx) + (b - d) * (1 - fz)); return np.where(np.abs(a - d) < np.abs(b - c) - .05, ad, bc)


with open(f'{RAW}/osm-main.json', encoding='utf-8') as f: E = json.load(f)
E = E['elements'] if isinstance(E, dict) else E; N = {e['id']: proj(e['lat'], e['lon']) for e in E if e['type'] == 'node'}
inside = lambda p, m=6: X0 + m < p[0] < X0 + S - m and Z0 + m < p[1] < Z0 + S - m
line = lambda e: shapely.LineString([N[i] for i in e['nodes'] if i in N])
foot = lambda L, p: shapely.get_coordinates(shapely.line_interpolate_point(L, shapely.line_locate_point(L, shapely.Point(p))))[0]  # the point of a line nearest to p
ways = [e for e in E if e['type'] == 'way' and 'tags' in e]
spans = [e for e in ways if e['tags'].get('bridge') not in (None, 'no') and e['tags'].get('highway') in ROAD | FOOT and line(e).length > 5 and inside(line(e).centroid.coords[0], 15)]


def join(group):  # ways of one kind that run on from each other -> single lines
    left = [(list(line(e).coords), e) for e in group]; out = []; key = lambda e: (e['tags'].get('highway'), e['tags'].get('name'))
    while left:
        P, e = left.pop(0); ids = [e['id']]; more = True
        while more:
            more = False
            for k, (Q, f) in enumerate(left):
                if key(f) != key(e): continue
                gap = 12 if e['tags'].get('name') else .5; near = lambda a, b: np.hypot(a[0] - b[0], a[1] - b[1]) < gap  # (two spans of a street with a pier's width of plain street between them)
                j = P + Q if near(P[-1], Q[0]) else Q + P if near(P[0], Q[-1]) else P + Q[::-1] if near(P[-1], Q[-1]) else Q[::-1] + P if near(P[0], Q[0]) else None
                if j is None: continue
                u, v = np.subtract(P[-1], P[0]), np.subtract(Q[-1], Q[0])
                if abs(u @ v) < .93 * np.hypot(*u) * np.hypot(*v): continue
                P = [p for i, p in enumerate(j) if i == 0 or np.hypot(p[0] - j[i - 1][0], p[1] - j[i - 1][1]) > .3]; ids.append(f['id']); left.pop(k); more = True; break
        kind = e['tags']['highway']; fast = kind.startswith(('motorway', 'trunk')); out.append({'p': np.array(P), 'way': e, 'ids': ids, 'name': e['tags'].get('name', kind), 'kind': 1 if fast else 0 if kind in ROAD else 2})
    return out


def stations(p, step=1.0):  # evenly along a line: points and left-hand normals
    g = shapely.LineString(p); s = np.arange(0, g.length + step / 2, step); s[-1] = min(s[-1], g.length); q = shapely.get_coordinates(shapely.line_interpolate_point(g, s)); t = np.gradient(q, axis=0); t /= np.maximum(np.hypot(*t.T), 1e-9)[:, None]
    return s, q, np.stack([t[:, 1], -t[:, 0]], 1)


def level(q, n, half):  # the deck's own height: low among the points across it, so that cars and lamps do not count
    o = np.linspace(-half, half, 9); h = np.stack([at(DSM, q[:, 0] + n[:, 0] * k, q[:, 1] + n[:, 1] * k) for k in o]); return np.percentile(h, 30, axis=0)


STATION = {60000093, 737140457}  # the covered footbridge of State Street Station: built by hand (src/landmarks/bridges.js)
spans = [e for e in spans if e['id'] not in STATION]; B = sorted(join(spans), key=lambda b: -int(b['way']['tags'].get('layer', 1)))  # the upper decks first
ends = {}
for e in spans:
    if e['tags']['highway'] in ROAD:
        for i in e['nodes']: ends.setdefault(i, set()).add(e['id'])
onto = lambda b, p: any(np.hypot(N[i][0] - p[0], N[i][1] - p[1]) < .3 and ids - set(b['ids']) for i, ids in ends.items())  # does this end lie on another bridge?
for b in B:  # each deck's line, height and end points
    p, foot_ = b['p'], b['kind'] == 2; half = 1.0 if foot_ else 2.5; ext = 25
    p = np.concatenate([[p[0] + (p[0] - p[1]) / np.hypot(*(p[0] - p[1])) * ext], p, [p[-1] + (p[-1] - p[-2]) / np.hypot(*(p[-1] - p[-2])) * ext]])  # on along the street until it is back on the ground
    s, q, n = stations(p); y = level(q, n, half); g = at(DTM, q[:, 0], q[:, 1]); a = int(np.argmax(s >= ext)); e = int(np.flatnonzero(s <= s[-1] - ext)[-1])
    ia, ie = max(0, a - 5), min(len(s) - 1, e + 5); flat = np.interp(s, [s[ia], s[ie]], [g[ia], g[ie]]); gap = float((flat - g)[a:e + 1].max())  # straight from bank to bank, and how deep it is under that
    under = np.zeros(len(s), bool)  # where a higher deck hides this one from the scan
    for c in B:
        if c is not b and 'fit' in c and int(c['way']['tags'].get('layer', 1)) > int(b['way']['tags'].get('layer', 1)): under |= shapely.distance(shapely.LineString(c['q'][c['a']:c['e'] + 1]), shapely.points(q)) < 13
    see = np.arange(a, e + 1)[~under[a:e + 1]]; share = 0  # a deck is smooth: most of what the scan saw lies on one gentle curve (treetops do not)
    if len(see) > 5:
        w = np.ones(len(see)); t = (s[see] - s[see].mean()) / 30
        for _ in range(10): r = y[see] - np.polyval(np.polyfit(t, y[see], min(3, 1 + len(see) // 15), w=w), t); w = 1 / (1 + (r / .1) ** 2)
        share = (np.abs(r) < .25).mean()
    trust = share > .6 or b['kind'] == 1
    if b['kind'] != 1 and gap > (2.5 if foot_ else 1) and not trust: y = flat; a, e, b['how'] = ia, ie, 'bank to bank'  # treetops or a roof over it: the scan cannot see the deck
    elif foot_ and not trust: b['skip'] = 'no clear deck in the scan (a passage between buildings?)'; continue
    else:
        up = y - g; b['how'] = 'scan'
        if (up[a:e + 1] > 1.2).sum() < 3: b['skip'] = f'only {up[a:e + 1].max():.1f} m up'; continue  # the ground model has it already
        if not foot_:
            A, Z = onto(b, b['p'][0]), onto(b, b['p'][-1])  # (an end on another bridge stays where it is)
            while not A and a > 0 and up[max(0, a - 2):a + 1].max() > .3: a -= 1
            while not Z and e < len(s) - 1 and up[e:e + 3].max() > .3: e += 1
            a, e = max(0, a - 2 * (not A)), min(len(s) - 1, e + 2 * (not Z))
        else: a, e = max(0, a - 2), min(len(s) - 1, e + 2)
    b.update(s=s, q=q, n=n, y=y, g=g, a=a, e=e, on=(onto(b, b['p'][0]), onto(b, b['p'][-1])) if not foot_ else (False, False))
    i = np.arange(a, e + 1); L = s[e] - s[a]; t = (s[i] - s[a]) / max(1, L); deg = 1 if foot_ else 2 if L < 45 else 3 if L < 110 else 6 if L < 250 else 9; seen = ~under[i]  # a smooth line through the measured heights
    if seen.sum() < 8: b['skip'] = 'hidden under a higher deck'; continue
    w = seen.astype(float)
    for _ in range(8): c = np.polynomial.polynomial.polyfit(t, y[i], deg, w=w); r = y[i] - np.polynomial.polynomial.polyval(t, c); w = seen / (1 + (r / .12) ** 2)
    b['fit'] = np.polynomial.polynomial.polyval(t, c); b['off'] = float(np.percentile(np.abs(r[seen]), 70))
    if b['off'] > .8: b['skip'] = f"no single deck fits the scan ({b['off']:.1f} m off)"
for b in B:
    if 'skip' in b: print('left out', b['ids'][:3], b['name'], b['p'].mean(0).round(), b['skip'])
B = [b for b in B if 'skip' not in b]; mid = lambda b: b['q'][(b['a'] + b['e']) // 2]; run = lambda b: shapely.LineString(b['q'][b['a']:b['e'] + 1])


def side(b, p):  # which side of deck b a point lies on, and how far from its line
    o = foot(run(b), p); k = np.argmin(np.hypot(*(b['q'] - o).T)); d = np.asarray(p) - o; return ('wl' if d @ b['n'][k] > 0 else 'wr'), float(np.hypot(*d))


# pavements belong to their street's deck
walks = {}
for b in [b for b in B if b['kind'] == 2]:
    for k, c in enumerate(B):
        if c['kind'] != 0: continue
        u, v = b['p'][-1] - b['p'][0], c['p'][-1] - c['p'][0]; sg, d = side(c, b['p'].mean(0))
        if d > 17: continue
        along_ = abs(u @ v) > .85 * np.hypot(*u) * np.hypot(*v)
        if along_: c.setdefault('walk', {})[sg] = max(c.get('walk', {}).get(sg, 0), d + 1.6)
        if along_ or 'own' not in b: b['own'] = c
for b in B:
    if b['kind'] == 2 and not b.get('own'): print('left out', b['ids'][:3], 'a passage between buildings', mid(b).round())  # (part of the measured buildings)
aside = [b for b in B if b['kind'] == 2 and b.get('own')]; B = [b for b in B if b['kind'] != 2]
for b in B:  # how far each deck reaches to its sides: measured where it is well clear of the ground, within what its lanes and pavements allow
    i0, i1 = b['a'], b['e']; h = b['fit']; up = h - b['g'][i0:i1 + 1]; clear = i0 + np.flatnonzero(up > min(1.8, up.max() * .6)); lanes = int(b['way']['tags'].get('lanes', 2 if b['kind'] != 1 else 1)); plan = 1.6 if b['kind'] == 2 else lanes * 1.83 + (2 if b['kind'] else 2.6)
    for sg, name in ((1, 'wl'), (-1, 'wr')):
        w = []
        for i in clear[::max(1, len(clear) // 40)]:
            gap, last = 0, 1.0
            for k in range(1, 60):
                p = b['q'][i] + b['n'][i] * k * .5 * sg; gap = gap + 1 if at(DSM, *p) < h[i - i0] - 1 else 0; last = last if gap else k * .5
                if gap > 2: break
            w.append(last)
        m = float(np.median(w)); want = b.get('walk', {}).get(name, plan); b[name + 'm'] = m; b[name] = float(np.clip(m, want - .8, want + (3 if b['kind'] else 2.2)))
for b in B:  # two roadways side by side on one structure share the space between them
    for c in B:
        if c is b or b['kind'] != 1 or c['kind'] != 1: continue
        u, v = b['p'][-1] - b['p'][0], c['p'][-1] - c['p'][0]
        if abs(u @ v) < .95 * np.hypot(*u) * np.hypot(*v): continue
        d = shapely.distance(run(c), shapely.points(b['q'][b['a']:b['e'] + 1])); m = int(np.argmin(d))
        if not 1 < d[m] < 26: continue
        sg, _ = side(b, foot(run(c), b['q'][b['a'] + m])); half = float(np.median(d[d < d[m] + 3])) / 2 + .1
        if b[sg + 'm'] > half - 1 or b[sg] > half: b[sg] = half
# The deck's true outline, from the state's paving survey: its "bridge" surfaces and the pavements beside them, measured across the
# line at every metre (two streets may meet on one deck, so the reach changes along the way). Where the survey has none, the scan's.
SV = [(f['c'], shape(f)) for f in json.load(open(f'{RAW}/paving.json', encoding='utf-8')) if f['c'] in ('bridge', 'sidewalk')]; SV = [(c, g) for c, g in SV if g is not None]
SPAN = shapely.union_all([g for c, g in SV if c == 'bridge']); PATHS = shapely.union_all([g for c, g in SV if c == 'sidewalk']); WHOLE = SPAN.union(PATHS.intersection(SPAN.buffer(4.6))).buffer(.4, join_style='mitre').buffer(-.3, join_style='mitre'); shapely.prepare(WHOLE); shapely.prepare(PATHS)
def outline(b):
    i = np.arange(b['a'], b['e'] + 1); q, n = b['q'][i], b['n'][i]; u = np.arange(0, 40, .25); high = b['fit'] - b['g'][i] > 1.5; b['foot'] = [0, 0]
    for sg, key, w in ((1, 'L', b['wl']), (-1, 'R', b['wr'])):
        X = q[:, 0, None] + n[:, 0, None] * u * sg; Z = q[:, 1, None] + n[:, 1, None] * u * sg; on = shapely.contains_xy(WHOLE, X, Z); far = np.where(on.all(1), 40, on.argmin(1) * .25); known = np.flatnonzero(on[:, 2] & (far > 1.5) & (far < min(39, (2.6 if b['kind'] else 1.5) * w)) & (far > .3 * w) & high & (np.abs(np.gradient(far)) < 1.3))  # (where it is really a bridge, and the outline runs along it: not its ends, nor the mouth of a street that joins it up here)
        if len(known) < 4: b[key] = np.full(len(i), w); b['foot'][key == 'R'] = 1; continue  # (not an edge at all: another street joins it there)
        for c in B:  # a roadway beside this one on the same structure: half of what lies between them
            if c is b or c['kind'] != b['kind']: continue
            v, t = c['p'][-1] - c['p'][0], b['p'][-1] - b['p'][0]
            if abs(v @ t) < .9 * np.hypot(*v) * np.hypot(*t): continue
            for k in known:
                o = foot(run(c), q[k]); d = float((o - q[k]) @ n[k]) * sg
                if 1 < d < 2 * far[k] and np.hypot(*(o - q[k])) < d + 1.5: far[k] = min(far[k], d / 2 + .05)
        r = np.interp(np.arange(len(i)), known, far[known]); r = np.array([np.median(r[max(0, k - 2):k + 3]) for k in range(len(r))]); b[key] = np.full(len(i), min(np.median(far[known]), w + 3)) if b['kind'] else r
        side_ = q[known] + n[known] * (far[known, None] - 1) * sg; b['foot'][key == 'R'] = float(shapely.contains_xy(PATHS, side_[:, 0], side_[:, 1]).mean())


for b in B: outline(b)
for b in B:  # The land beside a cut is drawn a little into it, so a deck goes on over its bank until the ground is level with it from edge to edge.
    lo, hi = b['a'], b['e']; far = {}
    for k0, step, here, L, R in ((lo, -1, b['fit'][0], b['L'][0], b['R'][0]), (hi, 1, b['fit'][-1], b['L'][-1], b['R'][-1])):
        if b['on'][step > 0]: continue  # (this end lies on another deck)
        k, ok, new = k0, 0, []; o = np.arange(-R, L + .1, 1.0); drop = here - b['g'][k0]
        while 0 < k < len(b['s']) - 1 and len(new) < 18:
            k += step; t = min(1, abs(k - k0) / 6); y = b['g'][k] + drop * (1 - t) ** 2; P = b['q'][k] + b['n'][k] * o[:, None]; ok = ok + 1 if (y - drawn(P[:, 0], P[:, 1])).max() < .3 else 0; new.append(y)
            if ok > 3: break
        far[step] = (k, new)
    for step, (k, new) in far.items():
        if step < 0: b['fit'] = np.r_[new[::-1], b['fit']]; b['a'] = k
        else: b['fit'] = np.r_[b['fit'], new]; b['e'] = k
        for w in 'LR': b[w] = np.pad(b[w], (len(new), 0) if step < 0 else (0, len(new)), mode='edge')
    b['more'] = [lo - b['a'], b['e'] - hi]
for b in aside:  # a pavement on a bridge of its own, with open air between it and the street's
    c = b['own']; sg, d = side(c, b['p'].mean(0))
    if d < np.median(c['L' if sg == 'wl' else 'R']) + .4: continue
    b['wl'] = b['wr'] = 1.5; outline(b); c['foot'][sg == 'wr'] = 1; B.append(b)
out, info = [], []
for b in B:
    i = np.arange(b['a'], b['e'] + 1); P = np.column_stack([b['q'][i], (b['fit'] - ZERO) * 3, b['L'] * .6, b['R'] * .6]); keep = {0, len(i) - 1}  # (heights count threefold: a hump shows)
    def cut(a, c):
        if c - a < 2: return
        t = np.linspace(0, 1, c - a + 1)[1:-1, None]; d = np.linalg.norm(P[a + 1:c] - (P[a] + (P[c] - P[a]) * t), axis=1); m = int(np.argmax(d)); L = np.linalg.norm(P[c, :2] - P[a, :2])
        if d[m] > .25 or L > 40: m = m if d[m] > .25 else (c - a) // 2 - 1; keep.add(a + 1 + m); cut(a, a + 1 + m); cut(a + 1 + m, c)
    cut(0, len(i) - 1); j = sorted(keep); k = i[j]; y = b['fit'][j] - ZERO
    out.append([b['kind']] + [round(float(v) * 10) for x, h, l, r in zip(b['q'][k], y, b['L'][j], b['R'][j]) for v in (x[0], h, x[1], l, r)])
    edge = lambda w: b['q'][i] + b['n'][i] * np.asarray(w)[:, None]; w0 = cross_section({**b['way']['tags'], 'highway': b['way']['tags']['highway'].replace('motorway', 'primary').replace('trunk', 'primary')})['w'] / 2  # the pavements the survey leaves out: cut from the deck, the carriageway keeping what its lanes need
    walks_ = [np.concatenate([edge(b['L']), edge(-b['R'])[::-1]]).round(2).tolist()] if b['kind'] == 2 else [] if b['kind'] else [np.concatenate([edge(b[key] * sg), edge((b[key] - np.clip(b[key] - w0 - .3, 1.8, 3.2)) * sg)[::-1]]).round(2).tolist() for (sg, key), have in zip(((1, 'L'), (-1, 'R')), b['foot']) if have < .5 and np.median(b[key]) > w0 + 1.2]
    info.append({'kind': b['kind'], 'ids': b['ids'], 'outline': np.concatenate([edge(b['L']), edge(-b['R'])[::-1]]).round(2).tolist(), 'walks': walks_})
    print(f"{b['name'][:22]:22} {str(mid(b).round().astype(int)):13} long {b['s'][b['e']] - b['s'][b['a']]:4.0f}  left {b['L'].min():4.1f}-{b['L'].max():4.1f} (scan {b['wl']:.1f})  right {b['R'].min():4.1f}-{b['R'].max():4.1f} ({b['wr']:.1f})  deck {b['fit'].min() - ZERO:5.1f} .. {b['fit'].max() - ZERO:5.1f}  clear {np.max(b['fit'] - b['g'][i]):4.1f}  off {b['off']:.2f}  on over the bank {b.get('more', '')}  points {len(k):2}  {b['how']}{'  + ' + str(len(walks_)) + ' pavements' if walks_ else ''}")
# railway tracks and platforms
rails = [shapely.simplify(line(e), .08) for e in ways if e['tags'].get('railway') == 'rail' and line(e).length > 4]; rails = [r for r in rails if any(inside(p, -20) for p in r.coords)]
plats = [line(e) for e in ways if e['tags'].get('railway') == 'platform']
flat = lambda g: [round(v * 10) for p in g.coords for v in p]
rails = [g for r in rails for g in shapely.get_parts(shapely.intersection(r, shapely.box(X0, Z0, X0 + S, Z0 + S))) if g.length > 3]
# Piers: a row of columns every 20 m or so where the deck is well up, none of them on a track or in a street below.
below = [(line(e), int(e['tags'].get('lanes', 2)) * 1.8 + 1.2) for e in ways if e['tags'].get('highway') in ROAD and e['tags'].get('bridge') in (None, 'no') and line(e).length > 2] + [(r, 2.6) for r in rails]
tree = shapely.STRtree([g for g, _ in below]); piers = []
free = lambda x, z: all(below[j][0].distance(shapely.Point(x, z)) > below[j][1] for j in tree.query(shapely.Point(x, z).buffer(14)))
deckOf = [(b, shapely.make_valid(shapely.Polygon(np.concatenate([b['q'][b['a']:b['e'] + 1] + b['n'][b['a']:b['e'] + 1] * b['L'][:, None], (b['q'][b['a']:b['e'] + 1] - b['n'][b['a']:b['e'] + 1] * b['R'][:, None])[::-1]])))) for b in B if b['kind'] == 0]
for b in B:
    i = np.arange(b['a'], b['e'] + 1); up = b['fit'] - b['g'][i]; high = np.flatnonzero(up > 3.6)
    if len(high) < 12: continue
    rows, n = [], max(1, round((high[-1] - high[0]) / 22)); step = (high[-1] - high[0]) / (n + 1); wl, wr = np.median(b['L']), np.median(b['R']); width = wl + wr - 2.4; m = max(2, round(width / 6.5) + 1); across = np.linspace(-wr + 1.2, wl - 1.2, m)
    for r in range(n):
        best = None
        for off in sorted(range(-int(step * .45), int(step * .45) + 1), key=abs):
            k = int(np.clip(high[0] + step * (r + 1) + off, 0, len(i) - 1))
            if up[k] < 3.4: continue
            c = [b['q'][i[k]] + b['n'][i[k]] * o for o in across]
            if b['kind'] == 0 and any(d is not b and g.distance(shapely.LineString(c)) < 1 for d, g in deckOf): continue  # (under another street's deck: that has piers of its own)
            ok = [q for q in c if free(*q)]
            if best is None or len(ok) > len(best[1]): best = (k, ok, c)
            if len(ok) == m: break
        if best and len(best[1]) >= 2: rows.append([round((b['fit'][best[0]] - ZERO) * 10)] + [round(v * 10) for q in best[1] for v in q])
    piers += rows
# Gantries of the overhead wires: narrow bars high over the tracks in the scan (a tree's crown is much longer along the track).
decks = shapely.union_all([shapely.make_valid(shapely.Polygon(d['outline'])).buffer(.6, join_style='mitre') for d in info]); HAND = [(506, 557), (490, 583), (471, 619)]  # (those at State Street Station are modelled by hand: src/landmarks/stations.js)
rtree = shapely.STRtree(rails); gantries = []
for r in sorted(rails, key=lambda r: -r.length):
    if r.length < 30: continue
    s, q, n = stations(np.array(r.coords)); share, ends_, top = np.zeros(len(s)), [None] * len(s), np.zeros(len(s))
    for i in range(len(s)):
        o = [0.0]; cut = shapely.LineString([q[i] - n[i] * 17, q[i] + n[i] * 17])
        for j in rtree.query(cut):
            x = rails[j].intersection(cut)
            if not x.is_empty: o += [float((c - q[i]) @ n[i]) for c in shapely.get_coordinates(x)]
        lo, hi = min(o) - 1.5, max(o) + 1.5; u = np.arange(lo, hi + .1, .5); P = q[i] + n[i] * u[:, None]; h = at(DSM, P[:, 0], P[:, 1]) - at(DTM, P[:, 0], P[:, 1]); up = h > 4.5; share[i] = up.mean(); ends_[i] = (q[i] + n[i] * (lo - 1.8), q[i] + n[i] * (hi + 1.8)); top[i] = np.median(at(DSM, P[up, 0], P[up, 1])) if up.any() else 0
    for i in range(3, len(s) - 3):
        w = share[max(0, i - 6):i + 7]
        if share[i] < .5 or share[i] < w.max() or (w > .35).sum() > 5: continue
        c = (ends_[i][0] + ends_[i][1]) / 2
        if decks.distance(shapely.Point(c)) < 4 or any(np.hypot(c[0] - x, c[1] - z) < 14 for x, z in HAND) or any(np.hypot((g[0] + g[2]) / 20 - c[0], (g[1] + g[3]) / 20 - c[1]) < 18 for g in gantries): continue
        gantries.append([round(float(v) * 10) for e in ends_[i] for v in e] + [round(float(top[i] - ZERO) * 10)])
# The bed of broken stone the tracks lie in, left out under the decks (what is painted there shows on the deck).
bed = shapely.union_all([r.buffer(2.7, join_style='mitre') for r in rails]).buffer(4.5, join_style='mitre').buffer(-4.5, join_style='mitre').difference(decks).simplify(.3); beds = []
for g in getattr(bed, 'geoms', [bed]):
    if g.area < 30: continue
    todo = [g]
    while todo:
        g = todo.pop(); big = [h for h in g.interiors if shapely.Polygon(h).area > 250]
        if big:  # a wide gap between two lines: the bed is cut in two there
            x, z = shapely.Polygon(big[0]).centroid.coords[0]; x0, z0, x1, z1 = g.bounds
            for half in (shapely.box(x0, z0, x1, z), shapely.box(x0, z, x1, z1)): todo += [q for q in getattr(g.intersection(half), 'geoms', [g.intersection(half)]) if q.geom_type == 'Polygon' and q.area > 5]
        else: beds.append([round(v * 10) for c in g.exterior.coords[:-1] for v in c])
print(len(piers), 'rows of piers;', len(gantries), 'gantries, beam at', sorted({g[4] / 10 for g in gantries})[:: max(1, len(gantries) // 8)], ';', len(beds), 'track beds,', sum(map(len, beds)) // 2, 'points')
fill, rims = [], []  # triangles, x, y, z three times; the outlines they fill, x, y, z ...
strips = shapely.union_all([shapely.make_valid(shapely.Polygon(d['outline'])) for d in info if d['kind'] == 0]); street = [b for b in B if b['kind'] == 0]
for g in polys(shapely.union_all([p for p in polys(SPAN) if sum(p.intersects(run(b)) for b in street) > 1]).difference(strips.buffer(-.4))):
    if g.area < 6 or sum(shapely.make_valid(shapely.Polygon(d['outline'])).distance(g) < .1 and shapely.make_valid(shapely.Polygon(d['outline'])).buffer(.5).intersection(g).area > .6 for d in info if d['kind'] == 0) < 2: continue  # (it has to lie between two decks)
    near_ = sorted(street, key=lambda b: run(b).distance(g))[:2]
    def lift(x, z): w = [1 / max(.2, run(b).distance(shapely.Point(x, z))) ** 2 for b in near_]; h = [b['fit'][int(np.argmin(np.hypot(*(b['q'][b['a']:b['e'] + 1] - [x, z]).T)))] for b in near_]; return float(np.dot(w, h) / sum(w)) - ZERO
    g = g.simplify(.3); rims.append([round(v * 10) for x, z in shapely.geometry.polygon.orient(g).exterior.coords[:-1] for v in (x, lift(x, z), z)])
    for t in shapely.get_parts(shapely.constrained_delaunay_triangles(g)): c = shapely.get_coordinates(t)[:3]; fill.append([round(v * 10) for x, z in c for v in (x, lift(x, z), z)])
print(len(out), 'decks;', len(rails), 'tracks', round(sum(r.length for r in rails)), 'm', len(plats), 'platforms')
with open('src/bridges-data.js', 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Written by tools/bridges.py: do not edit. Decimetres.\n// Decks: kind (0 street, 1 highway), then x, y, z and the reach to the left and right of the line ...\nexport const BRIDGES = [\n' + ',\n'.join('  ' + json.dumps(b, separators=(',', ':')) for b in out) + ',\n];\n// Railway tracks: x, z ... along the middle of each, and the platforms beside them.\nexport const TRACKS = [\n' + ',\n'.join('  ' + json.dumps(flat(r), separators=(',', ':')) for r in rails) + ',\n];\n// Rows of columns: y of the deck over them, then x, z of each. Gantries over the tracks: x, z of both feet, y of the beam.\nexport const PIERS = ' + json.dumps(piers, separators=(',', ':')) + ';\nexport const GANTRIES = ' + json.dumps(gantries, separators=(',', ':')) + ';\n// What lies between two decks that meet: triangles, and their outline.\nexport const FILL = ' + json.dumps(fill, separators=(',', ':')) + ';\nexport const RIMS = ' + json.dumps(rims, separators=(',', ':')) + ';\nexport const BEDS = ' + json.dumps(beds, separators=(',', ':')) + ';\nexport const PLATFORMS = ' + json.dumps([flat(p) for p in plats], separators=(',', ':')) + ';\n')
print(os.path.getsize('src/bridges-data.js'), 'bytes', '|', len(fill), 'triangles between decks')
# Beside a street's deck, where the land lies well below it: the survey's street reaches a little beyond the deck there, and would be painted on the cutting.
beside = []
for b in street:
    i = np.arange(b['a'], b['e'] + 1); q, n = b['q'][i], b['n'][i]
    for w, sg in ((b['L'], 1), (b['R'], -1)):
        P = [q + n * (w + o)[:, None] * sg for o in (.3, 1.5, 7)]; low = b['fit'] - drawn(P[1][:, 0], P[1][:, 1]) > .7
        for k in np.flatnonzero(low[:-1] & low[1:]): beside.append(shapely.make_valid(shapely.Polygon([P[0][k], P[0][k + 1], P[2][k + 1], P[2][k]])))
beside = polys(shapely.union_all(beside).difference(strips.buffer(.28)).buffer(.05))
json.dump({'decks': info, 'beside': [np.round(g.exterior.coords, 2).tolist() for g in beside if g.area > .5], 'beds': [np.reshape(b, (-1, 2)).astype(float).__truediv__(10).tolist() for b in beds]}, open(f'{RAW}/bridges.json', 'w'))  # for pack_paving.py, pack_trees.py and pack_city.py
if '--plot' in sys.argv:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    big = DSM[::2, ::2][:DTM.shape[0], :DTM.shape[1]] - DTM; fig, axs = plt.subplots(2, 3, figsize=(24, 16)); views = [(500, 600, 230), (294, -253, 60), (350, 940, 170), (1050, 250, 420), (-90, 890, 90), (1150, 950, 300)]
    for ax, (cx, cz, r) in zip(axs.flat, views):
        ax.imshow(big, extent=(X0, X0 + S, Z0 + S, Z0), vmin=-1, vmax=9, cmap='gray_r'); ax.set_xlim(cx - r, cx + r); ax.set_ylim(cz + r, cz - r)
        for b in B: q, n = b['q'][b['a']:b['e'] + 1], b['n'][b['a']:b['e'] + 1]; c = ('tab:orange', 'tab:blue', 'tab:green')[b['kind']]; ax.plot(*(q + n * b['L'][:, None]).T, c=c); ax.plot(*(q - n * b['R'][:, None]).T, c=c); ax.plot(*q.T, c=c, ls=':')
        for r_ in rails: ax.plot(*np.array(r_.coords).T, c='r', lw=.7)
        for p in plats: ax.plot(*np.array(p.coords).T, c='m')
        for g in gantries: ax.plot([g[0] / 10, g[2] / 10], [g[1] / 10, g[3] / 10], c='lime', lw=2)
        for r_ in piers: ax.plot(np.array(r_[1::2]) / 10, np.array(r_[2::2]) / 10, 'yo', ms=5)
    plt.tight_layout(); plt.savefig(sys.argv[sys.argv.index('--plot') + 1], dpi=60)
