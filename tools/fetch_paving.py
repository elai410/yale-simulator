# Real hard surfaces (sidewalks, driveways, car parks, plazas, courts, pools) from Connecticut's 2023 impervious-surface
# layer (CC0), for the map area only.   python tools/fetch_paving.py
#   data/raw/paving.json   [{c: category, r: [ring, ...]}] rings in world metres, outer ring first
import json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import requests
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, RAW, proj, unproj

URL = 'https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query'
S = requests.Session(); S.headers['User-Agent'] = 'campus-map-build/1.0'
n, w = unproj(CORE['x0'], CORE['z0']); s, e = unproj(CORE['x0'] + CORE['size'], CORE['z0'] + CORE['size'])
BASE = {'where': "CateTitle<>'building'", 'geometry': f'{w},{s},{e},{n}', 'geometryType': 'esriGeometryEnvelope', 'inSR': 4326, 'spatialRel': 'esriSpatialRelIntersects', 'f': 'json'}


def ask(**q):
    for k in range(5):
        try:
            j = S.get(URL, params={**BASE, **q}, timeout=60).json()
            if 'error' not in j: return j
        except (requests.RequestException, ValueError): pass
        time.sleep(1.5 * (k + 1))
    raise SystemExit(f'paving query failed: {q}')


def area(r): return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2


ids = sorted(ask(returnIdsOnly='true')['objectIds']); step = 400
page = lambda i: ask(where=f'OBJECTID>={ids[i]} AND OBJECTID<={ids[min(i + step, len(ids)) - 1]} AND CateTitle<>\'building\'', outFields='CateTitle', outSR=4326, geometryPrecision=7)['features']
out = []
with ThreadPoolExecutor(5) as ex:
    for feats in ex.map(page, range(0, len(ids), step)):
        for f in feats:
            rings = [[proj(p[1], p[0]) for p in r[:-1]] for r in f.get('geometry', {}).get('rings', [])]
            rings = [[[round(a, 2), round(b, 2)] for a, b in r] for r in rings if len(r) >= 3]
            if not rings: continue
            # esri polygons: outer rings run clockwise on the map, holes the other way; split multi-part shapes
            outer = [r for r in rings if area(r) > 0]; holes = [r for r in rings if area(r) <= 0]
            if len(outer) == 1: out.append({'c': f['attributes']['CateTitle'], 'r': outer + holes})
            else: out += [{'c': f['attributes']['CateTitle'], 'r': [r]} for r in outer] if not holes else [{'c': f['attributes']['CateTitle'], 'r': rings, 'm': 1}]
json.dump(out, open(f'{RAW}/paving.json', 'w'), separators=(',', ':'))
count = {}
for f in out: count[f['c']] = count.get(f['c'], 0) + 1
print(len(ids), 'features ->', len(out), 'shapes', count, 'multi with holes:', sum('m' in f for f in out))
