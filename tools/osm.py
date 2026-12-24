# The OpenStreetMap extract, read once: nodes in world metres, ways, and building polygons.   (data: ODbL, OpenStreetMap contributors)
import json, os, sys
import shapely
sys.path.insert(0, os.path.dirname(__file__))
from campus import RAW, proj

with open(f'{RAW}/osm-main.json', encoding='utf-8') as f: ELEMENTS = json.load(f)['elements']
NODES = {e['id']: proj(e['lat'], e['lon']) for e in ELEMENTS if e['type'] == 'node' and 'lat' in e}
WAYS = {e['id']: e for e in ELEMENTS if e['type'] == 'way'}


def line(e): return [NODES[i] for i in e['nodes'] if i in NODES]


def join(wids):  # multipolygon member ways stitched into closed rings of node ids
    segs = [list(WAYS[w]['nodes']) for w in wids if w in WAYS]; out = []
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
        if cur[0] == cur[-1]: out.append(cur)
    return out


def polygon(e):  # way or multipolygon relation -> valid shapely geometry in world metres (None if it isn't an area)
    ring = lambda ids: [NODES[i] for i in ids if i in NODES]
    if e['type'] == 'way':
        r = ring(e['nodes']); return shapely.make_valid(shapely.Polygon(r)) if len(r) > 3 and e['nodes'][0] == e['nodes'][-1] else None
    outer = [ring(r) for r in join([m['ref'] for m in e.get('members', []) if m['type'] == 'way' and m.get('role') != 'inner'])]
    inner = [ring(r) for r in join([m['ref'] for m in e.get('members', []) if m['type'] == 'way' and m.get('role') == 'inner'])]
    o = [shapely.make_valid(shapely.Polygon(r)) for r in outer if len(r) > 3]
    if not o: return None
    g = shapely.union_all(o); h = [shapely.make_valid(shapely.Polygon(r)) for r in inner if len(r) > 3]
    return g.difference(shapely.union_all(h)) if h else g


def areas(test):  # [(element, polygon)] of everything test(tags) accepts
    out = []
    for e in ELEMENTS:
        if e['type'] == 'node' or not test(e.get('tags', {})): continue
        g = polygon(e)
        if g is not None and not g.is_empty and g.area > 1: out.append((e, g))
    return out


def buildings():  # [(id like w123 / r123, tags, polygon)]
    skip = ('roof', 'construction', 'no', 'bridge')
    return [(f"{e['type'][0]}{e['id']}", e['tags'], g) for e, g in areas(lambda t: 'building' in t and t['building'] not in skip and t.get('location') != 'underground') if g.area > 8]
