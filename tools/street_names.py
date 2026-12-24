# The STREETS constant of src/areas.js: every named street, walk and trail inside the walls, as name=x,z,x,z,...;more|...
# Prints it; --write puts it into src/areas.js. Run it again after a new map extract (data/raw/osm-main.json, tools/osm.py).
# The longer street comes first (motorways last): where two cross, areas.js answers with the earlier one.
import collections, re, sys
import shapely
from shapely.ops import linemerge
import osm

MIDDLE, REACH, TOL = (0, -300), 1400, 4    # the circle one can walk in, and 50 m more (src/start.js); a line may stray this far from the map's
SKIP = re.compile(r'Cycle ?track|Bike Path|Bypass|Tunnel|John Connector|Farmington Canal', re.I)  # lanes beside a street with a name of its own; the canal is one of PLACES
SAY = {'Reverend Dr Martin Luther King Jr Boulevard': 'MLK Jr. Boulevard', 'Martin Luther King Jr. Boulevard': 'MLK Jr. Boulevard', 'Depalma Court': 'DePalma Court'}


def name(t):  # what people call it
    n = t.get('name') or re.sub(r'^I (\d+)$', r'Interstate \1', t.get('ref', '') if t.get('highway') == 'motorway' else '')
    return SAY.get(n, re.sub(r'\bJr\b\.?', 'Jr.', re.sub(r'^(Saint|St) ', 'St. ', n)))


cemetery = shapely.union_all([g for _, g in osm.areas(lambda t: t.get('landuse') == 'cemetery')])  # its avenues are the cemetery's
walls, lines, fast = shapely.Point(MIDDLE).buffer(REACH), collections.defaultdict(list), set()
for w in osm.WAYS.values():
    t = w.get('tags', {}); n = name(t)
    if not t.get('highway') or not n or SKIP.search(n) or t.get('area') == 'yes' or t.get('tunnel') or t.get('indoor'): continue
    p = osm.line(w)
    if len(p) > 1 and not (g := shapely.LineString(p)).within(cemetery): lines[n].append(g.intersection(walls))
    if t['highway'] == 'motorway': fast.add(n)

rows = []
for n, L in lines.items():
    g = shapely.union_all(L)
    if g.length < 30: continue
    parts = [q.simplify(TOL).coords for q in shapely.get_parts(linemerge(g) if g.geom_type == 'MultiLineString' else g)]
    text = [','.join(f'{round(v)}' for xz in q for v in xz) for q in sorted(parts, key=lambda q: (-len(q), tuple(q)))]
    rows.append((n in fast, -g.length, n, n.replace("'", "\\'") + '=' + ';'.join(text)))
out = "const STREETS = '" + '|'.join(r[3] for r in sorted(rows)) + "';"

if '--write' in sys.argv:
    with open('src/areas.js', encoding='utf-8', newline='') as f: s = f.read()
    s, k = re.subn(r'^const STREETS = .*$', lambda _: out, s, flags=re.M); assert k == 1
    with open('src/areas.js', 'w', encoding='utf-8', newline='') as f: f.write(s)
    print(f'src/areas.js: {len(rows)} streets, {len(out) / 1024:.1f} KB')
else: print(out)
