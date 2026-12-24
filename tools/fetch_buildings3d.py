# Measured 3D building shapes (Connecticut 2023 LiDAR, CC0) for the map area only, from the state's public scene layer.
#   python tools/fetch_buildings3d.py [margin_m]
# Walks the layer's node tree, downloads just the leaves that touch the map and writes one triangle soup:
#   data/raw/buildings3d.npz   tri (n,3,3) float64 x, z, height NAVD88 m   feat (n) building number   ids: layer object id
import gzip, os, struct, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, RAW, proj, unproj
from math import radians, tan, log, pi

URL = 'https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0'
S = requests.Session(); S.headers['User-Agent'] = 'campus-map-build/1.0'
A = 6378137.0
merc = lambda lat, lon: (A * radians(lon), A * log(tan(pi / 4 + radians(lat) / 2)))


def get(path, tries=5):
    for k in range(tries):
        try:
            r = S.get(f'{URL}/{path}', timeout=60)
            if r.ok: return r
            if r.status_code == 404: return None
        except requests.RequestException: pass
        time.sleep(1.5 * (k + 1))
    raise SystemExit('failed: ' + path)


def rot(q):  # quaternion (x, y, z, w) -> matrix
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def main():
    m = float(sys.argv[1]) if len(sys.argv) > 1 else 150
    x0, z0, x1, z1 = CORE['x0'] - m, CORE['z0'] - m, CORE['x0'] + CORE['size'] + m, CORE['z0'] + CORE['size'] + m
    n, w = unproj(x0, z0); s, e = unproj(x1, z1); (X0, Y0), (X1, Y1) = merc(s, w), merc(n, e)
    pages, t0 = {}, time.time()

    def node(i):
        p = i // 64
        if p not in pages: pages[p] = {q['index']: q for q in get(f'nodepages/{p}').json()['nodes']}
        return pages[p][i]

    def hits(q):
        c, h = np.array(q['obb']['center']), np.array(q['obb']['halfSize']); r = np.abs(rot(q['obb']['quaternion'])) @ h
        return c[0] - r[0] <= X1 and c[0] + r[0] >= X0 and c[1] - r[1] <= Y1 and c[1] + r[1] >= Y0

    todo, leaves = [0], []
    while todo:
        q = node(todo.pop())
        if not hits(q): continue
        if q.get('children'): todo += q['children']
        elif 'mesh' in q: leaves.append(q)
    print(f'{len(leaves)} leaves, {len(pages)} pages, {sum(q["mesh"]["geometry"]["featureCount"] for q in leaves)} features, {time.time()-t0:.0f} s', flush=True)

    def load(q):
        r = get(f'nodes/{q["mesh"]["geometry"]["resource"]}/geometries/0'); b = r.content; size = len(b)
        if b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
        nv, nf = struct.unpack_from('<II', b, 0); o = 8
        P = np.frombuffer(b, '<f4', nv * 3, o).reshape(-1, 3).astype(np.float64); o += nv * 12 + nv * 12 + nv * 8 + nv * 4
        ids = np.frombuffer(b, '<u8', nf, o); o += nf * 8
        fr = np.frombuffer(b, '<u4', nf * 2, o).reshape(-1, 2)
        P += np.array(q['obb']['center'])
        lon = np.degrees(P[:, 0] / A); lat = np.degrees(2 * np.arctan(np.exp(P[:, 1] / A)) - pi / 2)
        x, z = proj(lat, lon); T = np.stack([x, z, P[:, 2]], 1).reshape(-1, 3, 3)
        f = np.zeros(len(T), np.int64)
        for k, (a, c) in enumerate(fr): f[a:c + 1] = k
        return T, ids[f], size

    tri, feat, size = [], [], 0
    with ThreadPoolExecutor(6) as ex:
        for T, f, s_ in ex.map(load, leaves): tri.append(T); feat.append(f); size += s_
    tri, feat = np.concatenate(tri), np.concatenate(feat)
    ids, feat = np.unique(feat, return_inverse=True)
    lo = np.full((len(ids), 2), 1e9); hi = -lo
    for k in range(3): np.minimum.at(lo, feat, tri[:, k, :2]); np.maximum.at(hi, feat, tri[:, k, :2])
    keep = (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= z0) & (lo[:, 1] <= z1)
    sel = keep[feat]; tri, feat = tri[sel], feat[sel]; used, feat = np.unique(feat, return_inverse=True)
    np.savez_compressed(f'{RAW}/buildings3d.npz', tri=tri, feat=feat.astype(np.int32), ids=ids[used])
    print(f'{len(used)} buildings, {len(tri)} triangles, heights {tri[..., 2].min():.1f}..{tri[..., 2].max():.1f} m, {size/1e6:.1f} MB, {time.time()-t0:.0f} s')


main()
