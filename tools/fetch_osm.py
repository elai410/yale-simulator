# The map itself from OpenStreetMap (Overpass): buildings, streets, paths, land use, water, walls and fences, places of note.
#   python tools/fetch_osm.py        -> data/raw/osm-main.json   (about 15 MB; tools/osm.py reads it)
# One question to a busy public server: only for a new map extract, never in a loop.
import json, os, sys, time, requests
sys.path.insert(0, os.path.dirname(__file__))
from campus import RAW
Q = '''[out:json][timeout:50][bbox:41.2990,-72.9470,41.3285,-72.9085];(nwr[building];nwr["building:part"];way[highway];relation[highway];
nwr[landuse];nwr[leisure];nwr[natural];nwr[amenity~"parking|university|college|fountain|place_of_worship"];nwr[man_made];nwr[historic];nwr[tourism];
way[railway];way[barrier];way[waterway];);out body;>;out skel qt;'''
for k in range(6):  # a busy public server: wait longer each time rather than press it
    try:
        r = requests.post('https://overpass-api.de/api/interpreter', data={'data': Q}, headers={'User-Agent': 'campus-map-build/1.0'}, timeout=80)
        j = r.json() if r.ok else None
        if j and 'remark' not in j: break  # (a remark: it ran out of time and sent only a part)
        print(r.status_code, 'busy, waiting', 15 * 2 ** k, 's', flush=True)
    except (requests.RequestException, ValueError) as e: print(str(e)[:120], flush=True)
    time.sleep(15 * 2 ** min(k, 4))
else: raise SystemExit('Overpass did not answer')
os.makedirs(RAW, exist_ok=True)
with open(f'{RAW}/osm-main.json', 'w', encoding='utf-8') as f: json.dump(j, f)
print(len(j['elements']), 'elements', len(r.content) // 1024, 'KB')
