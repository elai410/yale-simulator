# The core from the air in summer, with near infrared: leaves are bright in it, poles, wires and pavements are not.
#   python tools/fetch_green.py   -> data/raw/summer.npy  [row, column, (red, green, blue, infrared)], 0.6 m a cell from the core's north-west corner
# USDA's National Agriculture Imagery Program of 5 July 2023, free to use, from the USGS National Map. About 100 MB.
import io, math, time, urllib.parse, urllib.request
from multiprocessing.pool import ThreadPool
import numpy as np
from PIL import Image
from campus import CORE, LAT0, LON0, KX, KZ, RAW

URL = 'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage?'; D = .6; N = 5000; T = 1250  # cell (m), cells a side, cells a side in one request


def merc(x, z): lon, lat = LON0 + x / KX, LAT0 - z / KZ; return 6378137 * math.radians(lon), 6378137 * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


def tile(at):
    i, j = at; x, z = CORE['x0'] + i * T * D, CORE['z0'] + j * T * D; (a, b), (c, d) = merc(x, z + T * D), merc(x + T * D, z)
    q = dict(bbox=f'{a:.3f},{b:.3f},{c:.3f},{d:.3f}', bboxSR=3857, imageSR=3857, size=f'{T},{round(T * (d - b) / (c - a))}', format='tiff', pixelType='U8', bandIds='0,1,2,3', mosaicRule='{"mosaicMethod":"esriMosaicNorthwest","where":"Year=2023"}', interpolation='RSP_BilinearInterpolation', f='image')  # (sides in proportion, or the server stretches it)
    for k in range(6):
        try: A = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(URL + urllib.parse.urlencode(q), headers={'User-Agent': 'campus-map-build/1.0'}), timeout=120).read()))); break
        except OSError as x:  # (busy, or an answer that is no picture)
            if k == 5: raise
            print(f'{i}, {j}: {x}, once more', flush=True); time.sleep(3 * 2 ** k)
    return at, A[np.clip(np.round((np.arange(T) + .5) * A.shape[0] / T - .5).astype(int), 0, A.shape[0] - 1)]


if __name__ == '__main__':
    out = np.zeros((N, N, 4), np.uint8)
    for (i, j), A in ThreadPool(4).imap_unordered(tile, [(i, j) for i in range(N // T) for j in range(N // T)]): out[j * T:j * T + T, i * T:i * T + T] = A; print(i, j, A.reshape(-1, 4).mean(0).round(), flush=True)
    np.save(f'{RAW}/summer.npy', out)
