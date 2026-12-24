# Street furniture from OpenStreetMap (Overpass): benches, lamps, signals, stop signs, bus stops, bins, hydrants...   python tools/fetch_props.py
import json, requests
Q = '''[out:json][timeout:60][bbox:41.2990,-72.9470,41.3285,-72.9085];(node[highway~"^(stop|give_way|traffic_signals|street_lamp|bus_stop)$"];
node[amenity~"^(bench|waste_basket|drinking_water|post_box|fountain|clock|vending_machine|bicycle_rental)$"];way[amenity=bench];node[emergency~"^(fire_hydrant|phone)$"];
node[barrier~"^(bollard|gate)$"];node[tourism~"^(information|artwork)$"];node[historic];node[leisure=picnic_table];node[amenity=bicycle_parking];way[amenity=bicycle_parking];node[man_made=flagpole];node[railway~"^(station|halt)$"];);out body;>;out skel;'''
import time
for k in range(9):  # a busy public server: wait longer each time rather than press it
    try:
        r = requests.post('https://overpass-api.de/api/interpreter', data={'data': Q}, headers={'User-Agent': 'campus-map-build/1.0'}, timeout=80)
        j = r.json() if r.ok else None
        if j and 'remark' not in j: break
        print(r.status_code, 'busy, waiting', 15 * 2 ** k, 's', flush=True)
    except (requests.RequestException, ValueError) as e: print(str(e)[:120], flush=True)
    time.sleep(15 * 2 ** min(k, 4))
else: raise SystemExit('Overpass did not answer')
json.dump(j, open('data/raw/osm-props.json', 'w', encoding='utf-8'))
import collections
print(len(j['elements']), 'elements', len(r.content) // 1024, 'KB', collections.Counter(next((f'{k}={v}' for k, v in e['tags'].items() if k in ('highway', 'amenity', 'emergency', 'barrier', 'tourism', 'leisure', 'historic', 'man_made')), '?') for e in j['elements'] if 'tags' in e).most_common(30))
