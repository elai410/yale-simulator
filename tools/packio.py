# Pack files for the browser (src/loader.js reads them).   .tpk: 'TPK1' | u32 header length | JSON {meta, arrays} | typed arrays,
# 8-aligned, optionally stored as byte planes (which gzip likes). Everything is gzip; `--best` squeezes harder with zopfli.
import gzip, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from campus import CORE, OUTER, RAW

OUT = 'data/pack'; BEST = '--best' in sys.argv
TYPES = {'i8': np.int8, 'u8': np.uint8, 'i16': np.int16, 'u16': np.uint16, 'i32': np.int32, 'u32': np.uint32, 'f32': np.float32}


def gz(raw):
    if not BEST: return gzip.compress(raw, 9, mtime=0)
    import zopfli.gzip
    return zopfli.gzip.compress(raw, numiterations=12)


def write(name, raw):
    os.makedirs(OUT, exist_ok=True); b = gz(raw)
    with open(f'{OUT}/{name}', 'wb') as f: f.write(b)
    man = {n: {'bytes': os.path.getsize(f'{OUT}/{n}')} for n in sorted(os.listdir(OUT)) if n.endswith('.gz')}
    with open(f'{OUT}/manifest.json', 'w') as f: json.dump({'files': man}, f)
    print(f'{name}: {len(raw) / 1024:.0f} KB -> {len(b) / 1024:.0f} KB', flush=True)


def tpk(meta, arrays):  # arrays: (name, values, type)
    head, blobs, off = [], [], 0
    for name, a, t in arrays:
        a = np.asarray(a); lo, hi = (np.iinfo(TYPES[t]).min, np.iinfo(TYPES[t]).max) if t != 'f32' else (-np.inf, np.inf)
        assert not a.size or (a.min() >= lo and a.max() <= hi), f'{name} does not fit {t}: {a.min()}..{a.max()}'
        a = np.ascontiguousarray(a.astype(TYPES[t])); b = a.tobytes(); sh = a.itemsize > 1
        if sh: b = np.frombuffer(b, np.uint8).reshape(-1, a.itemsize).T.tobytes()
        head.append({'name': name, 'type': t, 'n': int(a.size), 'off': off, 'shuffle': sh}); pad = (-len(b)) % 8; blobs.append(b + b'\0' * pad); off += len(b) + pad
    h = json.dumps({'meta': meta, 'arrays': head}, separators=(',', ':')).encode(); h += b' ' * ((-(8 + len(h))) % 8)
    return b'TPK1' + np.uint32(len(h)).tobytes() + h + b''.join(blobs)


# bare ground, metres above sea level; the game's y = 0 is the ground at the world origin
DTM = np.load(f'{RAW}/dtm_core.npy').astype(np.float64)
FILLED = [  # holes the scan has and the game should not (x, z): closed as level as the land around them allows
    [(380, -753), (391, -753), (399, -748), (399, -738), (396, -731), (392, -724), (389, -716), (387, -708), (378, -705), (370, -709), (368, -716), (370, -723), (372, -728), (376, -734), (378, -741), (378, -748)],  # between Sloane and Kline Tower: a building pit in 2023
    [(414.6, -813.2), (433.8, -807.8), (429.2, -792.6), (409.2, -797.6)],                  # north of Kline Tower: a light well behind a wall, which landmarks/laboratories.js draws
]


def close(F, ring, x0, z0, d):  # what lies inside the ring, drawn like a skin from edge to edge (each height the mean of its four neighbours)
    import shapely
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    X, Z = np.meshgrid(x0 + np.arange(F.shape[1]) * d, z0 + np.arange(F.shape[0]) * d); a, b, c, e = shapely.Polygon(ring).bounds; near = (X >= a) & (X <= c) & (Z >= b) & (Z <= e); J, I = np.nonzero(near)
    M = shapely.contains_xy(shapely.Polygon(ring), X[J, I], Z[J, I]); J, I = J[M], I[M]; at = np.full(F.shape, -1); at[J, I] = np.arange(J.size); r, q, v, rhs = [], [], [], np.zeros(J.size)
    for k, (j, i) in enumerate(zip(J, I)):
        r.append(k); q.append(k); v.append(4.0)
        for m, n in ((j - 1, i), (j + 1, i), (j, i - 1), (j, i + 1)):
            if at[m, n] < 0: rhs[k] += F[m, n]
            else: r.append(k); q.append(at[m, n]); v.append(-1.0)
    F[J, I] = spsolve(coo_matrix((v, (r, q)), shape=(J.size, J.size)).tocsc(), rhs)


for _ring in FILLED: close(DTM, _ring, CORE['x0'], CORE['z0'], CORE['d'])


def ground(x, z):
    gx = np.clip((np.asarray(x, float) - CORE['x0']) / CORE['d'], 0, DTM.shape[1] - 1.001); gz_ = np.clip((np.asarray(z, float) - CORE['z0']) / CORE['d'], 0, DTM.shape[0] - 1.001)
    i, j = gx.astype(int), gz_.astype(int); fx, fz = gx - i, gz_ - j
    return (DTM[j, i] * (1 - fx) + DTM[j, i + 1] * fx) * (1 - fz) + (DTM[j + 1, i] * (1 - fx) + DTM[j + 1, i + 1] * fx) * fz


ZERO = round(float(ground(0, 0)), 2)


def grid(F, meta, extra=(), cm=1):  # in steps of so many cm, MED (LOCO-I) predictor, int8 residuals with int32 escapes
    Q = np.round(F.astype(np.float64) * 100 / cm).astype(np.int64); a = np.zeros_like(Q); a[:, 1:] = Q[:, :-1]; b = np.zeros_like(Q); b[1:] = Q[:-1]; c = np.zeros_like(Q); c[1:, 1:] = Q[:-1, :-1]
    p = np.where(c >= np.maximum(a, b), np.minimum(a, b), np.where(c <= np.minimum(a, b), np.maximum(a, b), a + b - c)); p[0, 1:] = Q[0, :-1]; p[1:, 0] = Q[:-1, 0]; p[0, 0] = 0
    R = (Q - p).ravel(); small = np.abs(R) <= 127
    return tpk({**meta, 'cm': cm, 'origin_ground': ZERO}, [('r', np.where(small, R, -128), 'i8'), ('esc', R[~small], 'i32'), *extra])


def raster(geoms, n, x0, z0):  # polygons -> n x n mask, one cell a metre
    import shapely
    from PIL import Image, ImageDraw
    im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); at = lambda r: [(x - x0 + .5, z - z0 + .5) for x, z in r.coords]
    for g in geoms:
        for p in shapely.get_parts(g):
            if p.geom_type != 'Polygon': continue
            holes = [h for h in p.interiors if shapely.Polygon(h).area > 30]
            if not holes: d.polygon(at(p.exterior), fill=1, outline=1); continue
            a, b, c, e = p.bounds; X, Z = int(a - x0) - 1, int(b - z0) - 1; one = Image.new('L', (int(c - a) + 4, int(e - b) + 4), 0); o = ImageDraw.Draw(one)  # on a sheet of its own: a courtyard must not wipe out what another shape covers
            on = lambda r: [(x - X, z - Z) for x, z in at(r)]; o.polygon(on(p.exterior), fill=255, outline=255)
            for h in holes: o.polygon(on(h), fill=0)
            im.paste(1, (X, Z), one)
    return np.asarray(im) > 0
