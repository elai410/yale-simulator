# Street furniture from OpenStreetMap: every mapped bench, picnic table, stop sign, signal, lamp, bollard, bin, hydrant,
# bus stop, blue-light phone, drinking fountain, info board and outdoor sculpture, placed and turned; and the mapped trees.
#   python tools/pack_furniture.py   (reads data/raw/osm-props.json, tools/fetch_props.py, and the streets in osm-main.json)
# Output: data/raw/furniture.json, for tools/place.mjs, which finds the spot where each really fits  {"types": [...], "items": [[type, x_dm, z_dm, rot_mrad, size], ...],
#   "trees": [[x_dm, z_dm, kind], ...] mapped trees the laser scan missed, "kinds": [[tree number in trees.tpk, kind], ...] species of those it saw}
#   rot = yaw in milliradians that turns the prop's +z face toward what it faces, size = per-type extra (rack length in slots, shelter).
import collections, json, math
import numpy as np
from scipy.spatial import cKDTree
import osm
from campus import CORE, RAW, proj
from roadwidth import CAR, WIDTH, width as road_width  # same cross-sections as the lane markings

raw = json.load(open(f'{RAW}/osm-props.json', encoding='utf-8')); fur = raw['elements'] if isinstance(raw, dict) else raw
nodes = dict(osm.NODES); nodes.update({e['id']: proj(e['lat'], e['lon']) for e in fur if e['type'] == 'node' and 'lat' in e})
inside = lambda x, z, m=250: CORE['x0'] - m < x < CORE['x0'] + CORE['size'] + m and CORE['z0'] - m < z < CORE['z0'] + CORE['size'] + m
roads = [w for w in osm.WAYS.values() if w.get('tags', {}).get('highway') in WIDTH]
on_way = collections.defaultdict(list)  # node id -> [(way, index)]
for w in roads:
    for i, n in enumerate(w['nodes']): on_way[n].append((w, i))

# segment grid for "nearest path/road"
segs = collections.defaultdict(list)
for w in roads:
    p = [nodes[n] for n in w['nodes'] if n in nodes]; hw = w['tags']['highway']
    for a, b in zip(p, p[1:]):
        for gx in range(int(min(a[0], b[0]) // 20), int(max(a[0], b[0]) // 20) + 1):
            for gz in range(int(min(a[1], b[1]) // 20), int(max(a[1], b[1]) // 20) + 1):
                segs[(gx, gz)].append((a, b, road_width(w['tags']), hw in CAR))

def nearest(x, z, car=None, r=25):
    best = None
    for gx in range(int((x - r) // 20), int((x + r) // 20) + 1):
        for gz in range(int((z - r) // 20), int((z + r) // 20) + 1):
            for a, b, w, isCar in segs.get((gx, gz), ()):
                if car is not None and isCar != car: continue
                dx, dz = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dz * dz or 1e-9
                t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)); px, pz = a[0] + dx * t, a[1] + dz * t
                d = math.hypot(x - px, z - pz) - w / 2
                if d < r and (best is None or d < best[0]): best = (d, px, pz, dx, dz, w)
    return best

face = lambda x, z, tx, tz: math.atan2(tx - x, tz - z)  # yaw that turns +z toward (tx, tz)
def h01(i):  # stable 0..1 from an OSM id
    i = (i * 2654435761) & 0xffffffff; i ^= i >> 15; return (i * 2246822519 & 0xffffffff) / 4294967296

items = []; types = []
def add(kind, x, z, rot, size=0):
    if kind not in types: types.append(kind)
    items.append([types.index(kind), round(x * 10), round(z * 10), round(rot * 1000), size])

def approach(nid, t):
    """Travel direction of the traffic a stop/give-way sign at node nid controls, and the road width."""
    for w, i in on_way.get(nid, ()):
        if w['tags']['highway'] not in CAR: continue
        ids = w['nodes']; p = [nodes.get(n) for n in ids]
        fwd = t.get('direction')
        if fwd not in ('forward', 'backward'):  # untagged: traffic heads toward the nearer end (the junction)
            fwd = 'forward' if len(ids) - 1 - i < i else 'backward'
        j = i - 1 if fwd == 'forward' else i + 1
        if 0 <= j < len(ids) and p[j] and p[i]:
            dx, dz = p[i][0] - p[j][0], p[i][1] - p[j][1]; L = math.hypot(dx, dz) or 1
            return dx / L, dz / L, road_width(w['tags'])
    return None

seen = set()
for e in fur:
    t = e.get('tags') or {}
    if not t or e['id'] in seen: continue
    seen.add(e['id'])
    if e['type'] == 'node':
        if e['id'] not in nodes: continue
        x, z = nodes[e['id']]
        if not inside(x, z) or t.get('indoor') == 'yes': continue
    elif e['type'] == 'way' and t.get('amenity') == 'bench':  # benches drawn as a line: middle, facing off the line
        p = [nodes[n] for n in e['nodes'] if n in nodes]
        if len(p) < 2: continue
        x, z = (p[0][0] + p[-1][0]) / 2, (p[0][1] + p[-1][1]) / 2
        dx, dz = p[-1][0] - p[0][0], p[-1][1] - p[0][1]; nb = nearest(x, z, None, 12)
        nx, nz = -dz, dx  # a normal of the bench line; flip it to face the nearest path
        if nb and (nb[1] - x) * nx + (nb[2] - z) * nz < 0: nx, nz = -nx, -nz
        rot = math.atan2(nx, nz)
        n = max(1, round(math.hypot(dx, dz) / 1.9))
        for k in range(n):
            u = (k + 0.5) / n; add('bench', p[0][0] + dx * u, p[0][1] + dz * u, rot)
        continue
    else: continue
    hw, am = t.get('highway'), t.get('amenity')
    if hw in ('stop', 'give_way') or t.get('traffic_sign') in ('stop', 'US:R1-1'):
        a = approach(e['id'], t)
        if a is None:  # sign mapped beside the road: face the nearest car road
            nb = nearest(x, z, True, 15)
            if nb is None: continue
            add('stop' if hw != 'give_way' else 'yield', x, z, face(x, z, nb[1], nb[2])); continue
        dx, dz, w = a; o = w / 2 + 0.9  # kerbside, on the right of the approaching traffic, facing it
        add('stop' if hw != 'give_way' else 'yield', x - dz * o, z + dx * o, math.atan2(-dx, -dz))
    elif hw == 'traffic_signals':
        a = approach(e['id'], {'direction': 'forward'})
        if a is None: continue
        dx, dz, w = a; o = w / 2 + 1.2
        for s in (1, -1): add('signal', x - dz * o * s, z + dx * o * s, math.atan2(-dx * s, -dz * s))
    elif hw == 'street_lamp': add('lamp', x, z, 0)
    elif hw == 'bus_stop':
        nb = nearest(x, z, True, 20); rot = face(x, z, nb[1], nb[2]) if nb else 0
        add('busstop', x, z, rot, 1 if t.get('shelter') == 'yes' else 0)
    elif am == 'bench':
        nb = nearest(x, z, None, 10); rot = face(x, z, nb[1], nb[2]) if nb else h01(e['id']) * 6.283
        if 'direction' in t:
            try: rot = math.radians(float(t['direction'])) * -1 + math.pi  # compass bearing the sitter faces
            except ValueError: pass
        add('bench', x, z, rot)
    elif t.get('leisure') == 'picnic_table':
        nb = nearest(x, z, None, 15); rot = math.atan2(-nb[4], nb[3]) if nb else h01(e['id']) * 6.283  # long side along the path
        add('picnic', x, z, rot)
    elif am == 'bicycle_parking':
        nb = nearest(x, z, None, 15); rot = math.atan2(-nb[4], nb[3]) if nb else h01(e['id']) * 6.283  # rack runs along the path
        try: cap = int(t.get('capacity', 10))
        except ValueError: cap = 10
        add('hoops', x, z, rot, max(2, min(40, cap)))
    elif am == 'waste_basket' or am == 'recycling': add('bin', x, z, h01(e['id']) * 6.283)
    elif t.get('barrier') == 'bollard': add('bollard', x, z, 0)
    elif t.get('emergency') == 'fire_hydrant': add('hydrant', x, z, h01(e['id']) * 6.283)
    elif t.get('emergency') == 'phone': add('bluephone', x, z, h01(e['id']) * 6.283)
    elif am == 'drinking_water': add('drinking', x, z, h01(e['id']) * 6.283)
    elif am == 'post_box': add('postbox', x, z, h01(e['id']) * 6.283)
    elif t.get('tourism') == 'information' and t.get('information') in (None, 'board', 'map'):
        nb = nearest(x, z, None, 10); add('infoboard', x, z, face(x, z, nb[1], nb[2]) if nb else 0)
    elif t.get('tourism') == 'artwork' and t.get('artwork_type') in ('sculpture', 'statue', None):
        add('sculpture', x, z, h01(e['id']) * 6.283)

# Individually mapped trees: species where someone recorded it. Matched to the scan's trees within 4 m; the rest are planted at a usual size.
GENUS = {'quercus': 2, 'acer': 3, 'ulmus': 4, 'zelkova': 4, 'platanus': 5, 'prunus': 6, 'malus': 6, 'pyrus': 6, 'cornus': 6, 'magnolia': 6, 'tilia': 7, 'ginkgo': 8, 'gleditsia': 9, 'pinus': 1, 'picea': 1, 'tsuga': 1, 'abies': 1, 'cedrus': 1, 'juniperus': 1, 'thuja': 1, 'fagus': 2, 'liquidambar': 3, 'liriodendron': 5}
scan = np.load(f'{RAW}/trees.npy'); near = cKDTree(scan[:, :2]); trees, kinds, taken = [], [], set()
for e in osm.ELEMENTS:
    t = e.get('tags', {})
    if e['type'] != 'node' or t.get('natural') != 'tree': continue
    x, z = nodes[e['id']]
    if not inside(x, z, 0): continue
    name = (t.get('genus') or t.get('species') or t.get('taxon') or t.get('species:en') or '').lower(); kind = next((k for g, k in GENUS.items() if g in name), 1 if t.get('leaf_type') == 'needleleaved' else 0)
    d, i = near.query([x, z])
    if d < 4 and i not in taken: taken.add(int(i)); kind and kinds.append([int(i), kind])
    elif d >= 3: trees.append([round(x * 10), round(z * 10), kind])

with open(f'{RAW}/furniture.json', 'w') as f: json.dump({'types': types, 'items': items, 'trees': trees, 'kinds': kinds}, f, separators=(',', ':'))
c = collections.Counter(types[i[0]] for i in items)
print(f'{len(trees)} mapped trees the scan missed, {len(kinds)} species; {len(items)} props:', ', '.join(f'{k} {v}' for k, v in c.most_common()))
