# The country around the city, out to West Rock, East Rock and the harbour (campus.py OUTER), as OpenStreetMap has it: shore and
# water, woods and parks, streets, rails, quarries, tanks and towers. Buildings come from the state's scan (fetch_buildings3d.py).
#   python tools/fetch_outer.py        -> data/raw/osm-outer.json
import json, sys, os, time, requests
sys.path.insert(0, os.path.dirname(__file__))
from campus import OUTER, RAW, unproj
n, w = unproj(OUTER['x0'], OUTER['z0']); s, e = unproj(OUTER['x0'] + (OUTER['nx'] - 1) * OUTER['d'], OUTER['z0'] + (OUTER['nz'] - 1) * OUTER['d'])
Q = f'''[out:json][timeout:120][bbox:{s:.5f},{w:.5f},{n:.5f},{e:.5f}];(way[natural~"^(coastline|water|wood|wetland|beach|cliff|bare_rock|scrub|grassland|sand)$"];relation[natural~"^(water|wood|wetland|beach)$"];
way[waterway~"^(river|riverbank|dock|canal|stream)$"];relation[waterway=riverbank];way[landuse~"^(forest|industrial|commercial|retail|railway|cemetery|grass|meadow|recreation_ground|reservoir|quarry|farmland|village_green|brownfield|construction)$"];relation[landuse~"^(forest|industrial|cemetery|recreation_ground|grass)$"];
way[leisure~"^(park|nature_reserve|golf_course|pitch|playground|garden|marina|stadium|track)$"];relation[leisure~"^(park|nature_reserve|golf_course)$"];way[boundary=protected_area];relation[boundary=protected_area];
way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"];way[railway~"^(rail|yard)$"];
way[man_made~"^(pier|breakwater|storage_tank|bridge|tower|chimney|silo|water_tower|works|wastewater_plant)$"];node[man_made~"^(storage_tank|tower|chimney|water_tower|lighthouse|mast|crane|obelisk)$"];node[natural=peak];node[historic=monument];way[historic=monument];
way[aeroway];way[amenity=parking];way[landuse=landfill];);out body;>;out skel qt;'''
for k in range(8):  # a busy public server: wait longer each time rather than press it
    try:
        r = requests.post('https://overpass-api.de/api/interpreter', data={'data': Q}, headers={'User-Agent': 'campus-map-build/1.0'}, timeout=170)
        j = r.json() if r.ok else None
        if j and 'remark' not in j: break
        print(r.status_code, 'busy, waiting', 15 * 2 ** min(k, 3), 's', (j or {}).get('remark', '')[:100], flush=True)
    except (requests.RequestException, ValueError) as ex: print(str(ex)[:120], flush=True)
    time.sleep(15 * 2 ** min(k, 3))
else: raise SystemExit('Overpass did not answer')
with open(f'{RAW}/osm-outer.json', 'w', encoding='utf-8') as f: json.dump(j, f)
print(len(j['elements']), 'elements', len(r.content) // 1024, 'KB')
