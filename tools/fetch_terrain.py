# Ground and surface heights from Connecticut's 2023 LiDAR, straight onto the map's own grid.
#   python tools/fetch_terrain.py
# The state's image server resamples to any lat/lon box, and world x/z are linear in lat/lon, so asking for a box whose
# pixel centres are the grid nodes gives heights exactly where they are needed (no reprojection step here).
#   data/raw/dtm_core.npy   bare earth, 2 m        data/raw/dtm_outer.npy  bare earth, 16 m
#   data/raw/dsm_core.npy   highest return, 1 m    (all float32 metres NAVD88, rows run north to south)
import io, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, OUTER, RAW, unproj

Image.MAX_IMAGE_PIXELS = None
BASE = 'https://cteco.uconn.edu/ctraster/rest/services/elevation/'
FT = 0.3048006096012192  # US survey foot


def block(service, x0, z0, nx, nz, d, interp='RSP_BilinearInterpolation'):
    """Heights at (x0 + i*d, z0 + j*d), i < nx, j < nz."""
    n, w = unproj(x0 - d / 2, z0 - d / 2); s, e = unproj(x0 + (nx - .5) * d, z0 + (nz - .5) * d)
    q = {'bbox': f'{w},{s},{e},{n}', 'bboxSR': 4326, 'imageSR': 4326, 'size': f'{nx},{nz}', 'format': 'tiff', 'pixelType': 'F32',
         'interpolation': interp, 'compression': 'LZ77', 'f': 'image',
         'adjustAspectRatio': 'false'}  # or the server stretches the box until a degree of latitude and one of longitude match
    for k in range(5):
        try:
            r = requests.get(BASE + service + '/ImageServer/exportImage', params=q, timeout=120, headers={'User-Agent': 'campus-map-build/1.0'})
            a = np.array(Image.open(io.BytesIO(r.content)), dtype=np.float32)
            if a.shape == (nz, nx): return a, len(r.content)
            err = a.shape
        except Exception as ex: err = repr(ex)[:200]
        time.sleep(2 * (k + 1))
    raise SystemExit(f'{service} {x0},{z0}: {err}')


def grid(service, x0, z0, nx, nz, d, step=1000):
    out = np.full((nz, nx), np.nan, np.float32)
    jobs = [(i, j, min(step, nx - i), min(step, nz - j)) for j in range(0, nz, step) for i in range(0, nx, step)]
    size = 0
    with ThreadPoolExecutor(4) as ex:
        for (i, j, w, h), (a, n) in zip(jobs, ex.map(lambda t: block(service, x0 + t[0] * d, z0 + t[1] * d, t[2], t[3], d), jobs)):
            out[j:j + h, i:i + w] = a; size += n
    out[(out < -300) | (out > 5000)] = np.nan
    return out * FT, size


if __name__ == '__main__':
    os.makedirs(RAW, exist_ok=True)
    c, o, n = CORE, OUTER, CORE['size'] // CORE['d'] + 1
    for name, args in {'dtm_core': ('Statewide2023', c['x0'], c['z0'], n, n, c['d']),
                       'dtm_outer': ('Statewide2023', o['x0'], o['z0'], o['nx'], o['nz'], o['d']),
                       'dsm_core': ('MaxSurfaceHeight_2023', c['x0'], c['z0'], c['size'] + 1, c['size'] + 1, 1)}.items():
        t = time.time(); a, size = grid(*args); np.save(f'{RAW}/{name}.npy', a)
        print(f'{name}: {a.shape} {np.nanmin(a):.1f}..{np.nanmax(a):.1f} m, {np.isnan(a).mean():.2%} empty, {size/1e6:.1f} MB in {time.time()-t:.0f} s', flush=True)
