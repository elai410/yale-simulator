# The two ground grids: one height for every corner of the drawn ground over the city (4 m, src/heights.js TERRAIN_STEP), and 16 m out to
# the ridges and the harbour.   python tools/pack_terrain.py
# Ponds, rivers and the harbour: the scan gives their surface as ground; it is sunk here so the water drawn at that level covers it.
import numpy as np, os, shapely
from packio import CORE, DTM, OUTER, RAW, ZERO, grid, write
if os.path.exists(f'{RAW}/ground.npy'): DTM[::2, ::2] = np.load(f'{RAW}/ground.npy')  # the campus made even (tools/clean_ground.py)
O = np.load(f'{RAW}/dtm_outer.npy').astype(np.float64); wetO = np.zeros(O.shape, bool)
if os.path.exists(f'{RAW}/water.wkb'):  # (tools/pack_outer.py writes it)
    with open(f'{RAW}/water.wkb', 'rb') as f: W = shapely.from_wkb(f.read())
    for F, g, inset, deep in ((DTM, CORE, 1.5, 2.5), (O, OUTER, 0, 4)):
        w = W.buffer(-inset); shapely.prepare(w); X, Z = np.meshgrid(g['x0'] + np.arange(F.shape[1]) * g['d'], g['z0'] + np.arange(F.shape[0]) * g['d']); wet = shapely.contains_xy(w, X, Z); F[wet] -= deep; print('under water', wet.sum(), 'of', wet.size)
    wetO = wet
D4 = DTM[::4 // CORE['d'], ::4 // CORE['d']].copy()
# The sunken court beside the Center for British Art, 4.6 m deep and only 12 m wide: squares of 4 m make slopes of its walls, and those stuck out of the pavement
# as folds. So the ground is level with its floor right up to them, lower than the steps under its stair, and never deeper than the street under the houses round it.
# (src/landmarks/british-art.js builds walls, stair and pavement over it.) (x, z): metres over the ground at the origin
COURT = {-3.3: [(-332, 272), (-332, 276), (-328, 264), (-328, 268), (-328, 272), (-328, 276), (-324, 264), (-324, 268), (-324, 272), (-324, 276), (-324, 280), (-320, 264), (-320, 268), (-320, 272), (-320, 276), (-320, 280), (-320, 284), (-316, 264), (-316, 268), (-316, 272), (-316, 276), (-312, 264), (-312, 268)],
         -2.6: [(-324, 260)], -1.7: [(-320, 260)], -.7: [(-316, 260)], .3: [(-320, 288), (-316, 288), (-320, 292)], .34: [(-336, 276)], 1.15: [(-312, 260)], 1.25: [(-316, 256)]}
MENDED = [(x, z, y) for y, spots in COURT.items() for x, z in spots] + [  # and corners that stand wrong in the scan: x, z, metres over the ground at the origin
    (-92, 448, 0), (-88, 448, -.6), (-84, 448, -1.3),                                # the way in from Chapel Street behind the theater: a yard beside it, held by a wall
    (-172, 128, 1.6), (-172, 132, 1.6), (-176, 140, 1.6), (-180, 144, 1.6),          # High Street beside Harkness Tower: corners down in the areaway, which took the sidewalk with them
    (140, -540, -1.2), (140, -536, -1.2), (144, -536, -1.2), (152, -536, -1.2), (156, -536, -1.2), (136, -536, -1.2), (136, -532, -1.2), (136, -528, -1.2),  # Prospect Walk before Murray College: walled light wells the game has not
    (208, -356, .35),                                                                # Prospect Street over the end of the canal trail: one corner down in the cutting
    (16, -168, 1), (32, -160, 1.4),                                                  # behind the garden wall beside Beinecke Plaza: the higher garden there, which made two mounds of the level bed before it
]
for x, z, y in MENDED: D4[(z - CORE['z0']) // 4, (x - CORE['x0']) // 4] = ZERO + y
write('dtm.tpk.gz', grid(D4, {'x0': CORE['x0'], 'z0': CORE['z0'], 'd': 4, 'nx': D4.shape[1], 'nz': D4.shape[0]}))


# The outer grid is drawn as few triangles as show it (src/ground-mesh.js): each is half of its parent, and splits where any point under it
# would be missed by more than a tolerance. Which points split is worked out here, one bit each.
def splits(H, tol):
    n = H.shape[0]; e = np.zeros((n + 2, n + 2)); E = e[1:-1, 1:-1]; s = 1  # (a border of zeros: neighbours past the edge)
    up = lambda j, i, dj, di: e[np.clip(j + dj, -1, n) + 1, np.clip(i + di, -1, n) + 1]
    while s < n - 1:
        odd, even = np.arange(s, n, 2 * s), np.arange(0, n, 2 * s); h = s // 2
        for J, I, dj, di in ((even, odd, 0, s), (odd, even, s, 0)):  # midpoints of level sides
            j, i = np.meshgrid(J, I, indexing='ij'); m = np.abs((H[j - dj, i - di] + H[j + dj, i + di]) / 2 - H[j, i]) / tol[j, i]
            if h: m = np.maximum.reduce([m, up(j, i, -h, -h), up(j, i, -h, h), up(j, i, h, -h), up(j, i, h, h)])
            E[j, i] = m
        j, i = np.meshgrid(odd, odd, indexing='ij'); p, q = (i - s) // (2 * s) % 2, (j - s) // (2 * s) % 2; fall = (p == q) | (2 * s == n - 1)  # midpoints of diagonals: these run from the parent square's middle to its corners
        m = np.where(fall, H[j - s, i - s] + H[j + s, i + s], H[j - s, i + s] + H[j + s, i - s]) / 2; m = np.abs(m - H[j, i]) / tol[j, i]
        E[j, i] = np.maximum.reduce([m, up(j, i, -s, 0), up(j, i, s, 0), up(j, i, 0, -s), up(j, i, 0, s)]); s *= 2
    return E > 1


X, Z = np.meshgrid(OUTER['x0'] + np.arange(OUTER['nx']) * OUTER['d'], OUTER['z0'] + np.arange(OUTER['nz']) * OUTER['d'])
core = (X >= CORE['x0'] + 12) & (Z >= CORE['z0'] + 12) & (X <= CORE['x0'] + CORE['size'] - 12) & (Z <= CORE['z0'] + CORE['size'] - 12)  # sunk 3 m under the city's own tiles (src/ground-mesh.js)
from scipy import ndimage as ndi
far = np.maximum(0, np.hypot(X, Z + 300) - 1700); tol = 1.0 + .0011 * far; tol[ndi.binary_dilation(wetO, iterations=1)] = 3.5
tol[(X > CORE['x0'] + 64) & (Z > CORE['z0'] + 64) & (X < CORE['x0'] + CORE['size'] - 64) & (Z < CORE['z0'] + CORE['size'] - 64)] = 1e9  # never seen: the city's own tiles lie over it
S = splits(O - 3 * core, tol); print('split points', S.sum())
under = np.where((X > CORE['x0'] + 40) & (Z > CORE['z0'] + 40) & (X < CORE['x0'] + CORE['size'] - 40) & (Z < CORE['z0'] + CORE['size'] - 40))  # nobody asks there: level rows pack to nothing
j, i = under[0], under[1]; O[j, i] = O[j, i.min() - 1]
write('dtm_outer.tpk.gz', grid(O, {k: OUTER[k] for k in ('x0', 'z0', 'd', 'nx', 'nz')}, [('split', np.packbits(S.reshape(-1)), 'u8')], cm=5))
