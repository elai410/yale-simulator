# Building outlines in the wider city, from the same Connecticut 2023 survey as the pavements (CC0), a little simplified on the server.
#   python tools/fetch_outer_buildings.py [half_width_m]    -> data/raw/buildings-outer.json   [[x, z, x, z, ...], ...] world metres
import json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import requests
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, RAW, proj, unproj

URL = 'https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/Impervious_Surface_Land_Connecticut_2023/FeatureServer/1/query'
S = requests.Session(); S.headers['User-Agent'] = 'campus-map-build/1.0'
A = int(sys.argv[1]) if len(sys.argv) > 1 else 3600; STEP = 600
CX0, CZ0, CX1, CZ1 = CORE['x0'], CORE['z0'], CORE['x0'] + CORE['size'], CORE['z0'] + CORE['size']


def tile(t):  # a square of the map at a time: the service answers small boxes at once
    x, z = t; n, w = unproj(x, z); s, e = unproj(x + STEP, z + STEP); out, off = [], 0
    while True:
        q = {'where': "CateTitle='building'", 'geometry': f'{w},{s},{e},{n}', 'geometryType': 'esriGeometryEnvelope', 'inSR': 4326, 'spatialRel': 'esriSpatialRelIntersects', 'f': 'json',
             'outFields': 'OBJECTID', 'outSR': 4326, 'geometryPrecision': 6, 'maxAllowableOffset': 0.000004, 'resultOffset': off}
        for k in range(5):
            try:
                j = S.get(URL, params=q, timeout=40).json()
                if 'error' not in j: break
            except (requests.RequestException, ValueError): pass
            time.sleep(1.5 * (k + 1))
        else: raise SystemExit(f'tile failed: {t}')
        out += j['features']; off += len(j['features'])
        if not j.get('exceededTransferLimit'): return out


t0 = time.time(); seen, out = set(), []
tiles = [(x, z) for x in range(-A, A, STEP) for z in range(-A, A, STEP) if not (x >= CX0 and z >= CZ0 and x + STEP <= CX1 and z + STEP <= CZ1)]
with ThreadPoolExecutor(6) as ex:
    for feats in ex.map(tile, tiles):
        for f in feats:
            i = f['attributes']['OBJECTID']; r = max(f.get('geometry', {}).get('rings', []), key=len, default=[])
            if i in seen or len(r) < 4: continue
            seen.add(i); p = [proj(q[1], q[0]) for q in r[:-1]]; x, z = sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)
            if CX0 <= x <= CX1 and CZ0 <= z <= CZ1: continue  # modelled in full already
            out.append([round(v, 1) for q in p for v in q])
with open(f'{RAW}/buildings-outer.json', 'w') as f: json.dump(out, f, separators=(',', ':'))
print(len(tiles), 'tiles,', len(out), 'outlines outside the map,', os.path.getsize(f'{RAW}/buildings-outer.json') // 1024, 'KB,', round(time.time() - t0), 's')
