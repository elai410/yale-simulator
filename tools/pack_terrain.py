# The two ground grids: one height for every corner of the drawn ground over the city (4 m, src/heights.js TERRAIN_STEP), and 16 m out to
# the ridges and the harbour.   python tools/pack_terrain.py
# Ponds, rivers and the harbour: the scan gives their surface as ground; it is sunk here so the water drawn at that level covers it.
import json, numpy as np, os, shapely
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
# Timothy Dwight's court (landmarks/td-court.js): the scan of the bare land has nothing inside this closed court, so its lawns take their height from the
# scan of surfaces, and the way in under the gate rises to them from the street
COURT.update({-2.95: [(288, 12), (288, 16), (292, 4), (292, 8), (292, 12), (292, 16), (296, -8), (296, -4), (296, 0), (296, 4), (296, 8), (296, 12), (296, 16), (300, -16), (300, -12), (300, -8), (300, -4), (300, 0), (300, 4), (300, 8), (300, 12), (300, 16), (300, 20), (304, -24), (304, -20), (304, -16), (304, -12), (304, -8), (304, -4), (304, 0), (304, 4), (304, 8), (304, 12), (304, 16), (304, 20), (304, 24), (308, -28), (308, -24), (308, -20), (308, -16), (308, -12), (308, -8), (308, -4), (308, 0), (308, 4), (308, 8), (308, 12), (308, 16), (308, 20), (308, 24), (312, -24), (312, -20), (312, -16), (312, -12), (312, -8), (312, -4), (312, 0), (312, 4), (312, 8), (312, 12), (312, 16), (312, 20), (312, 24), (316, -24), (316, -20), (316, -16), (316, -12), (316, -8), (316, -4), (316, 0), (316, 4), (316, 8), (316, 12), (316, 16), (316, 20), (320, -20), (320, -16), (320, -12), (320, -8), (320, -4), (320, 0), (320, 4), (320, 8), (320, 12), (320, 16), (320, 20), (324, -20), (324, -16), (324, -12), (324, -8), (324, -4), (324, 0), (324, 4), (324, 8), (324, 12), (324, 16), (324, 20), (324, 24), (328, -16), (328, -12), (328, -8), (328, -4), (328, 0), (328, 4), (328, 8), (328, 12), (328, 16), (328, 20), (328, 24), (332, -16), (332, -12), (332, -8), (332, -4), (332, 0), (332, 4), (332, 8), (332, 12), (332, 16), (332, 20), (332, 24), (332, 28), (336, -12), (336, -8), (336, -4), (336, 0), (336, 4), (336, 8), (336, 12), (336, 16), (336, 20), (336, 24), (336, 28), (340, -12), (340, -8), (340, -4), (340, 0), (340, 4), (340, 8), (340, 12), (340, 16), (340, 20), (344, -8), (344, -4), (344, 0), (344, 4), (344, 8), (344, 12), (348, -8), (348, -4), (348, 0), (348, 4), (348, 8), (352, -4), (352, 0)],
              -2.53: [(268, 44), (272, 36), (272, 40), (272, 44), (276, 28), (276, 32), (276, 36), (276, 40), (276, 44), (276, 48), (280, 20), (280, 24), (280, 28), (280, 32), (280, 36), (280, 40), (280, 44), (280, 48), (284, 16), (284, 20), (284, 24), (284, 28), (284, 32), (284, 36), (284, 40), (284, 44), (284, 48), (284, 52), (288, 20), (288, 24), (288, 28), (288, 32), (288, 36), (288, 40), (288, 44), (288, 48), (288, 52), (292, 20), (292, 24), (292, 28), (292, 32), (292, 36), (292, 40), (292, 44), (292, 48), (292, 52), (292, 56), (296, 24), (296, 28), (296, 32), (296, 36), (296, 40), (296, 44), (296, 48), (296, 52), (296, 56), (300, 24), (300, 28), (300, 32), (300, 36), (300, 40), (300, 44), (300, 48), (304, 28), (304, 32), (304, 36), (304, 40), (308, 28), (308, 32)],
              -2.86: [(296, 20)],
              -3.31: [(280, 8)],
              -3.32: [(284, 0)],
              -3.24: [(284, 4)],
              -3.16: [(284, 8)],
              -3.07: [(284, 12)],
              -3.17: [(288, 0)],
              -3.09: [(288, 4)],
              -3.01: [(288, 8)],
              -3.02: [(292, 0)]})
MENDED = [(x, z, y) for y, spots in COURT.items() for x, z in spots] + [  # and corners that stand wrong in the scan: x, z, metres over the ground at the origin
    (-92, 448, 0), (-88, 448, -.6), (-84, 448, -1.3),                                # the way in from Chapel Street behind the theater: a yard beside it, held by a wall
    (-172, 128, 1.6), (-172, 132, 1.6), (-176, 140, 1.6), (-180, 144, 1.6),          # High Street beside Harkness Tower: corners down in the areaway, which took the sidewalk with them
    (140, -540, -1.2), (140, -536, -1.2), (144, -536, -1.2), (152, -536, -1.2), (156, -536, -1.2), (136, -536, -1.2), (136, -532, -1.2), (136, -528, -1.2),  # Prospect Walk before Murray College: walled light wells the game has not
    (16, -168, 1), (32, -160, 1.4),                                                  # behind the garden wall beside Beinecke Plaza: the higher garden there, which made two mounds of the level bed before it
]
MENDED += [tuple(c) for c in json.load(open(f'{os.path.dirname(os.path.abspath(__file__))}/trail_corners.json'))]  # the canal trail's cutting and its underpass below Prospect Street: src/trail-decks.js carries the streets over it
MENDED += [tuple(c) for c in json.load(open(f'{os.path.dirname(os.path.abspath(__file__))}/science_hill_corners.json'))]  # the Living Village's court, and the land beside the new laboratory, garage and safety building, graded after the scan of 2023
MENDED += [(576, -1056, 7.71), (608, -1024, 6.22), (460, -976, 18.88), (456, -972, 20.09), (452, -960, 20.36), (-40, -924, 2.76), (324, -912, 16.17), (424, -844, 13.25), (268, -796, 7.57), (300, -792, 8.94), (396, -768, 11.79), (336, -732, 6.78), (624, -688, 0.52), (428, -624, 5), (268, -612, 0.6), (540, -612, 1.11), (-252, -604, 2.43), (-248, -604, 2.02), (316, -600, 1.13), (204, -588, -0.36), (352, -584, 3.2), (400, -544, 3.5), (184, -524, -0.99), (272, -504, 0.95), (204, -296, -2.17), (264, -292, -5.13), (576, -252, -3.43), (232, -236, -5.39), (232, -228, -3.17), (204, -144, -4.73), (408, -120, 0.75), (440, -108, -3.17), (444, -108, -3.5), (440, -104, -3.23), (444, -104, -3.66), (444, -100, -3.84), (432, -92, -2.52), (436, -92, -5.42), (432, -88, -7.32), (512, -84, -4.1), (220, -80, -3.36), (408, -72, -3.14), (516, -64, -4.85), (520, -60, -5.58), (528, -60, -4.15), (520, -56, -5.9), (528, -56, -4.66), (532, -56, -4.25), (536, -56, -4.08), (508, -52, -4.82), (536, -52, -4.55), (472, -40, -6.45), (488, -20, -5.4), (112, -12, -1.17), (112, -8, -1.04), (212, 24, -2.01), (-260, 108, 1.75), (244, 196, -4.35), (244, 200, -4.43), (576, 200, -4.3), (576, 204, -4.44), (568, 252, -5.12), (568, 256, -5.12), (200, -440, -1.13)]  # corners beside walls and steps that jumped when the ground was fitted anew in December 2026, though nothing had changed there: they keep the height they had (the last one: level with the walk before the gate of the Class of 1964)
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
