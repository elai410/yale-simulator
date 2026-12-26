# The ground under your feet, made even.   python tools/clean_ground.py   -> data/raw/ground.npy, which tools/pack_terrain.py takes
# The game draws the land on a 4 m grid. Picked straight from the laser scan, each height of it is whatever the scan had at that one spot: a
# hedge, a step, the rim of a light well; and one such height bends a whole walk. Here all heights of the grid are fitted to the scan's every
# metre at once (least squares), and held even along walks and streets. Lawns follow loosely.
# What is uneven on purpose stays: steps and mapped walls, banks, bridges, and every wall found in the half-metre scan (retaining walls, moats,
# sunken courts). Nothing is pulled level across a wall, and a corner of the grid beside one takes the height of its own side. Next to a
# landmark the ground moves by 25 cm at most (but for the sake of a walk), and it never comes through a step that is drawn, or lets the foot of a wall show.
# A square of the grid that straddles a wall slopes from its top to its foot. Where a walk runs along that wall the slope would take the walk down
# with it, so in the end the walks have their say: they stay level, and the slope moves over to the lawn, the bed or the moat (true_walks).
# Order: pack_paving.py and the city's packs, this one (a minute or two), pack_terrain.py, node tools/place.mjs. Again after a landmark or the paving changed.
import json, os, pickle, subprocess, sys, time
import numpy as np, shapely
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import cg
from scipy.spatial import cKDTree
import osm
from campus import CORE, RAW
from packio import DTM, FILLED, ZERO, close

X0, Z0, M, D, N = CORE['x0'], CORE['z0'], CORE['size'], 4, CORE['size'] // 4 + 1  # M x M cells of a metre; the drawn grid has N x N corners, D metres apart
FX, FZ, FD = -560, -1140, .5                                                      # the half-metre scan of the campus
AREA = (-540, -1120, 660, 500)                                                    # what is evened out: x0, z0, x1, z1
KEEP = [(-336, 248, -304, 296)]                                                   # left exactly as it is: the sunken court beside the Center for British Art (pack_terrain.py sets its heights)
t0 = time.time(); say = lambda *a: print(f'{time.time() - t0:5.1f} s ', *a, flush=True)


def scan(name, *args):  # one of the state's grids of bare ground, metres over the game's y = 0
    f = f'{RAW}/{name}.npy'
    if not os.path.exists(f): from fetch_terrain import grid; np.save(f, grid('Statewide2023', *args, step=1200)[0])
    F = np.load(f).astype(np.float64); x, z, _, _, d = args
    for ring in FILLED: close(F, ring, x, z, d)
    return F - ZERO


def cells(geoms, grow=0):  # which part of every square metre the areas cover
    im = Image.new('L', (2 * M, 2 * M), 0); d = ImageDraw.Draw(im); at = lambda r, ox=0, oz=0: [((x - X0) * 2 - ox, (z - Z0) * 2 - oz) for x, z in r.coords]
    for p in shapely.get_parts([g.buffer(grow) if grow else g for g in geoms]):
        if p.geom_type != 'Polygon' or p.is_empty: continue
        if not p.interiors: d.polygon(at(p.exterior), fill=1); continue
        a, b, c, e = p.bounds; o = int((a - X0) * 2) - 1, int((b - Z0) * 2) - 1; one = Image.new('L', (int((c - a) * 2) + 4, int((e - b) * 2) + 4), 0); q = ImageDraw.Draw(one); q.polygon(at(p.exterior, *o), fill=1)
        for h in p.interiors: q.polygon(at(h, *o), fill=0)
        im.paste(1, o, one.point(lambda v: v * 255))
    return np.asarray(im).reshape(M, 2, M, 2).mean((1, 3))


def points(C): q = np.pad(C.astype(float), 1); return (q[:-1, :-1] + q[1:, :-1] + q[:-1, 1:] + q[1:, 1:]) / 4      # cells -> the scan's points between them
def squares(C): return C.reshape(N - 1, D, N - 1, D).any((1, 3))                                                    # cells -> squares of the drawn grid
def corners(Q): q = np.pad(Q, 1); return q[:-1, :-1] | q[1:, :-1] | q[:-1, 1:] | q[1:, 1:]                          # -> the corners of those squares


# ---- walls: where the half-metre scan falls away at once
def find_walls(F, inside):  # -> lines of [x, z], the high side on the left
    nz, nx = F.shape; j, i = FZ - Z0, FX - X0; I = np.repeat(np.repeat(inside[j:j + nz // 2 + 1, i:i + nx // 2 + 1], 2, 0), 2, 1)[:nz, :nx]; clear = ndi.distance_transform_edt(~I) * FD  # metres to the nearest building
    at = lambda x, z, G=F: ndi.map_coordinates(G, [(np.asarray(z) - FZ) / FD, (np.asarray(x) - FX) / FD], order=1, mode='nearest')
    gz, gx = np.gradient(ndi.gaussian_filter(F, .7), FD); g = np.hypot(gx, gz); X, Z = np.meshgrid(FX + np.arange(nx) * FD, FZ + np.arange(nz) * FD); ux, uz = gx / np.maximum(g, 1e-9), gz / np.maximum(g, 1e-9)
    a, b = at(X + ux * FD, Z + uz * FD, g), at(X - ux * FD, Z - uz * FD, g); j, i = np.nonzero((g >= a) & (g > b) & (g > .55))  # the steepest point across the edge ...
    ax, az = ux[j, i], uz[j, i]; m = np.clip(.5 * (a[j, i] - b[j, i]) / np.maximum(2 * g[j, i] - a[j, i] - b[j, i], 1e-9), -.5, .5) * FD; x, z = X[j, i] + ax * m, Z[j, i] + az * m               # ... between the scan's points
    hi, lo = at(x + ax * .8, z + az * .8), at(x - ax * .8, z - az * .8); top, foot = np.maximum(hi, at(x + ax * 1.6, z + az * 1.6)), np.minimum(lo, at(x - ax * 1.6, z - az * 1.6))
    ok = (hi - lo > .5) & (hi - lo > .62 * (top - foot)) & (clear[j, i] > .9); x, z, st = x[ok], z[ok], g[j, i][ok]; tx, tz = -az[ok], ax[ok]                                                  # half a metre or more, most of it within 1.6 m: a wall, not a bank
    T = cKDTree(np.c_[x, z]); used = np.zeros(len(x), bool); lines = []

    def grow(k, s):  # strung together, point by point along the edge
        out = []
        while True:
            px, pz, dx, dz, best = x[k], z[k], tx[k] * s, tz[k] * s, None
            for q in T.query_ball_point((px, pz), 1.6):
                if used[q] or q == k: continue
                ex, ez = x[q] - px, z[q] - pz; al, ac = ex * dx + ez * dz, abs(ex * dz - ez * dx)
                if al >= .2 and ac <= .75 * al + .1 and tx[q] * tx[k] + tz[q] * tz[k] >= .5 and (best is None or al + 2.2 * ac < best[0]): best = al + 2.2 * ac, q
            if best is None: return out
            k = best[1]; used[k] = True; out.append(k)
            for q in T.query_ball_point((x[k], z[k]), .55):
                if tx[q] * tx[k] + tz[q] * tz[k] > .3: used[q] = True
    for k in np.argsort(-st):
        if used[k]: continue
        used[k] = True; f = grow(k, 1); c = grow(k, -1)[::-1] + [k] + f
        if len(c) > 3: lines.append(np.c_[x[c], z[c]])
    n = lambda v: v / max(np.hypot(*v), 1e-9); again = True
    while again:  # two that go on in one line, up to 3 m apart, are one
        again = False; E, B = np.array([c[-1] for c in lines]), np.array([c[0] for c in lines]); gap = np.hypot(*(E[:, None] - B[None]).transpose(2, 0, 1)); np.fill_diagonal(gap, 9)
        for p in np.argsort(gap, axis=None)[:4000]:
            a, b = divmod(p, len(lines)); d = gap[a, b]
            if d > 3: break
            P, Q = lines[a], lines[b]; u, v, w = n(P[-1] - P[max(0, len(P) - 5)]), n(Q[min(len(Q) - 1, 4)] - Q[0]), n(B[b] - E[a])
            if u @ v > .6 and (d < .9 or (u @ w > .8 and w @ v > .8)): lines[a] = np.r_[P, Q]; lines.pop(b); again = True; break
    L = [np.round(P, 2) for c in lines if np.hypot(*np.diff(c, axis=0).T).sum() >= 4 and len(P := straight(c)) > 1]; say(f'{len(L)} walls, {sum(np.hypot(*np.diff(P, axis=0).T).sum() for P in L):.0f} m'); return L


def straight(c, tol=.4):  # a wall in straight pieces, each laid through its own points, its corners where the pieces meet
    k, todo, runs = [0, len(c) - 1], [(0, len(c) - 1)], []
    while todo:
        a, b = todo.pop()
        if b - a < 2: continue
        d = c[b] - c[a]; e = np.abs((c[a + 1:b] - c[a]) @ np.array([-d[1], d[0]]) / (np.hypot(*d) or 1e-9)); m = int(np.argmax(e)) + a + 1
        if e[m - a - 1] > tol: k.append(m); todo += [(a, m), (m, b)]
    k = sorted(set(k))
    for a, b in zip(k, k[1:]):
        q = c[a:b + 1]; o = q.mean(0); w = np.linalg.svd(q - o)[2][0] if len(q) > 2 else (q[-1] - q[0]) / (np.hypot(*(q[-1] - q[0])) or 1); runs.append((o, w if w @ (q[-1] - q[0]) > 0 else -w, q))
    o, w, q = runs[0]; P = [o + w * ((q[0] - o) @ w)]
    for (o, w, q), (o2, w2, _) in zip(runs, runs[1:]):
        s = w[0] * w2[1] - w[1] * w2[0]; m = q[-1]
        if abs(s) > .2 and np.hypot(*((p := o + w * (((o2 - o)[0] * w2[1] - (o2 - o)[1] * w2[0]) / s)) - m)) < 1.2: m = p
        P.append(m)
    o, w, q = runs[-1]; P = np.array([*P, o + w * ((q[-1] - o) @ w)]); return P[np.r_[True, np.hypot(*np.diff(P, axis=0).T) > .35]]



# ---- walks beside a wall or a moat
def street_level(F, walk, road, r=9):  # for every metre of a walk the level of the street beside it: a plane through the street's metres round about (nan: no street near)
    m, base = road.astype(float), np.median(F[road]); y = np.where(road, F - base, 0); one, ramp = np.ones(2 * r + 1), np.arange(-r, r + 1.); C = lambda A, kz, kx: ndi.correlate1d(ndi.correlate1d(A, kz, 0, mode='constant'), kx, 1, mode='constant')
    n = C(m, one, one); ok = (n > 12) & walk; n, x, z, xx, zz, xz, t, tx, tz = (a[ok] for a in (n, C(m, one, ramp), C(m, ramp, one), C(m, one, ramp ** 2), C(m, ramp ** 2, one), C(m, ramp, ramp), C(y, one, one), C(y, one, ramp), C(y, ramp, one)))
    L = np.full(F.shape, np.nan); L[ok] = np.linalg.solve(np.stack([n, x, z, x, xx + 40, xz, z, xz, zz + 40], -1).reshape(-1, 3, 3), np.stack([t, tx, tz], -1)[..., None])[:, 0, 0] + base; return L


def true_walks(H, y, wt, can, hi, lo):  # y: how high every metre is, wt: what it counts. Corner by corner, the height that leaves the pavings in its four squares truest
    H, q = H.copy(), np.arange(D); qj, qi = q.repeat(D), np.tile(q, D); v, u = qj / D, qi / D; under, near = v > u, u + v < 1; four = ((-1, -1), (-1, 0), (0, -1), (0, 0)); first, size = H.copy(), y.shape

    def high(a, b, c, d):  # the metres of a square from its corners, split as the game splits it (src/heights.js)
        return np.where(np.abs(a - d) < np.abs(b - c) - .05, np.where(under, a * (1 - v) + c * (v - u) + d * u, a * (1 - u) + b * (u - v) + d * v), np.where(near, a * (1 - u - v) + b * u + c * v, d * (u + v - 1) + c * (1 - u) + b * (1 - v)))
    def off(j, i, h):  # what those pavings lie off if the corners (j, i) had the heights h: [corner, choice, metre]
        out = []
        for dj, di in four: C = [np.broadcast_to(H[j + dj + a, i + di + b][:, None], h.shape) for a in (0, 1) for b in (0, 1)]; C[-dj * 2 - di] = h; out.append(high(*(c[..., None] for c in C)) - y[(j + dj)[:, None] * D + qj, (i + di)[:, None] * D + qi][:, None])
        return np.concatenate(out, 2)
    def alone(j, i, h):  # how far a corner would stand out from two neighbours in line that are alike: the edge along a wall keeps to one row
        return sum(np.clip(np.abs(h - (p + q) / 2) - .3, 0, 1.5) * (np.abs(p - q) < .5) for dj, di in ((0, 1), (1, 0), (1, 1), (1, -1)) for p, q in [(H[j + dj, i + di][:, None], H[j - dj, i - di][:, None])])
    can = can.copy(); can[[0, -1]] = False; can[:, [0, -1]] = False
    for _ in range(6):
        n = 0
        for k in range(4):  # (corners that share no square, all at once)
            j, i = np.nonzero(can & (np.add.outer(np.arange(N) % 2 * 2, np.arange(N) % 2) == k)); w = np.concatenate([wt[(j + dj)[:, None] * D + qj, (i + di)[:, None] * D + qi] for dj, di in four], 1)
            bad = ((np.abs(off(j, i, H[j, i][:, None])[:, 0]) > .2) & (w > .4)).sum(1) >= 3; j, i, w = j[bad], i[bad], w[bad]  # three metres of paving or more that lie off by 20 cm
            if not len(j): continue
            at = [(np.clip(j * D + a, 0, size[0] - 1), np.clip(i * D + b, 0, size[1] - 1)) for a in range(-4, 5) for b in range(-4, 5)]; S = np.sort(np.stack([np.where(wt[a] > .4, y[a], np.nan) for a in at], 1), 1); m = np.isfinite(S).sum(1); r = np.arange(len(j))
            h = np.stack([H[j, i], *(S[r, np.maximum(0, np.rint(f * (m - 1)).astype(int))] for f in np.linspace(0, 1, 21))], 1); h = np.clip(h, np.minimum(lo, H)[j, i][:, None], np.maximum(hi, H)[j, i][:, None])  # it may take any height the pavings round about have
            cost = (np.minimum(np.abs(off(j, i, h)), 1.2) * w[:, None]).sum(2) + .15 * np.abs(h - h[:, :1]) + 4 * alone(j, i, h); b = cost.argmin(1); ok = (cost[r, b] < .8 * cost[:, 0]) & (cost[:, 0] - cost[r, b] > 1.5); H[j[ok], i[ok]] = h[r, b][ok]; n += ok.sum()
        if not n: break
    say(f'{(H != first).sum()} corners moved for the walks beside them'); return H


def main():
    F1, F5 = scan('dtm_core1', X0, Z0, M + 1, M + 1, 1), scan('dtm_campus05', FX, FZ, 2481, 3321, FD); H0 = DTM[::2, ::2] - ZERO  # H0: the grid as the scan has it
    os.makedirs(f'{RAW}/low', exist_ok=True); H0.astype(np.float32).tofile(f'{RAW}/low/ground.f32'); subprocess.run(['node', 'tools/low_parts.mjs'], check=True)
    low = lambda n, t: np.fromfile(f'{RAW}/low/{n}', t).reshape(M, M); mark, inside, top, cover, foot = low('mark.u8', np.uint8) > 0, low('inside.u8', np.uint8) > 0, low('top.f32', np.float32), low('cover.f32', np.float32), low('foot.f32', np.float32); say('what stands near the ground')
    with open(f'{RAW}/paved.pkl', 'rb') as f: paved = [(c, shapely.from_wkb(b)) for v in pickle.load(f).values() for c, b in v]
    walk, road = (points(np.minimum(1, cells([g for c, g in paved if c == k]))) for k in (0, 1)); tag = lambda w: w.get('tags', {})
    meant = lambda t: t.get('highway') == 'steps' or t.get('barrier') in ('wall', 'retaining_wall', 'city_wall') or t.get('man_made') == 'embankment' or t.get('natural') == 'cliff'
    steps = cells([shapely.LineString(osm.line(w)) for w in osm.WAYS.values() if meant(tag(w)) and len(osm.line(w)) > 1], 4) > 0
    with open(f'{RAW}/bridges.json') as f: B = json.load(f)
    decks = cells([shapely.Polygon(d['outline']).buffer(0) for d in B['decks']] + [shapely.Polygon(b).buffer(0) for b in B['beside']], 10) > 0; say('walks, streets, steps and bridges')

    # what of the scan is no ground to walk on: narrow pits and ridges (light wells, hedges, free-standing walls), all but those at mapped steps
    st, ins = points(steps) > 0, points(inside) > .01; disc = np.hypot(*np.mgrid[-2:3, -2:3]) < 2.5; pit = (ndi.grey_closing(F1, footprint=disc) - F1 > .35) & (road < .5); ridge = F1 - ndi.grey_opening(F1, footprint=np.ones((3, 3))) > .35
    odd = ndi.binary_dilation(pit | ridge, iterations=1) & ~st; steep = ndi.maximum_filter(F1, 3) - ndi.minimum_filter(F1, 3) > 1.2; by_house = ndi.distance_transform_edt(~ins) < 1.2

    # which corners of the grid may move, and how far
    gx, gz = np.meshgrid(X0 + np.arange(N) * float(D), Z0 + np.arange(N) * float(D)); region = (gx > AREA[0]) & (gx < AREA[2]) & (gz > AREA[1]) & (gz < AREA[3]) & (np.hypot(gx, gz + 300) < 1345)
    lock = corners(squares(decks))
    for a, b, c, d in KEEP: lock |= (gx >= a) & (gx <= c) & (gz >= b) & (gz <= d)
    free = region & ~lock; soft = np.where(corners(squares(ndi.binary_dilation(mark, iterations=3))), .25, np.inf)  # (within 3 m of a landmark's parts)
    t = (np.arange(M) + .5) / D; k, u = t.astype(int), t % 1; R0 = H0[:, k] * (1 - u) + H0[:, k + 1] * u; G0 = R0[k] * (1 - u)[:, None] + R0[k + 1] * u[:, None]                                # the grid's height in the middle of every cell
    room = np.where(np.isfinite(top) & (top > G0 - .02), np.maximum(0, top - G0 - .02), np.inf); bury = np.where(np.isfinite(foot) & (foot < G0), np.maximum(0, G0 - foot - .03), np.inf)       # up to a drawn step; down to the foot of a wall
    least = lambda C: (lambda q: np.minimum.reduce([q[:-1, :-1], q[1:, :-1], q[:-1, 1:], q[1:, 1:]]))(np.pad(C.reshape(N - 1, D, N - 1, D).min((1, 3)), 1, constant_values=np.inf)); near = lambda f: f(F1, 9)[::D, ::D]
    hi, lo = np.minimum(H0 + np.minimum(least(room), soft), near(ndi.maximum_filter) + .1), np.maximum(H0 - np.minimum(least(bury), soft), near(ndi.minimum_filter) - .1)                          # and nowhere higher or lower than the scan has it within 4 m

    # the walls: which squares and which sides of squares they cut, and for every corner beside one the height of its own side
    val = lambda x, z, G, x0=X0, z0=Z0, d=1: G[np.clip(np.rint((np.asarray(z) - z0) / d).astype(int), 0, G.shape[0] - 1), np.clip(np.rint((np.asarray(x) - x0) / d).astype(int), 0, G.shape[1] - 1)]
    W = []
    for L in find_walls(F5, inside):
        for p, q in zip(L, L[1:]):
            l = np.hypot(*(q - p))
            if l < .3: continue
            d = (q - p) / l; m = p + d * np.arange(.25, l, .5)[:, None]; r = np.array([-d[1], d[0]]); most = lambda C, off: np.mean([val(*(m + r * o).T, C) for o in off]) > .5  # (r: to the low side)
            if not most(odd & pit, (.8, 1.4)) and not most(odd & ridge, (-.5, -1.)): W.append((*p, *q))                                                    # (the rim of a narrow pit, or a free-standing wall, holds no ground up)
    W = np.array(W); cut = np.zeros((N - 1, N - 1), bool); cutx, cutz = np.zeros((N, N - 1), bool), np.zeros((N - 1, N), bool)                           # cutx[j, i]: the side from corner (j, i) to (j, i + 1)
    for a0, b0, a1, b1 in (W - [X0, Z0, X0, Z0]) / D:
        T = [0., 1.]
        for k in range(int(np.ceil(min(a0, a1))), int(np.floor(max(a0, a1))) + 1):
            if a1 != a0: t = (k - a0) / (a1 - a0); T.append(t); cutz[int(b0 + (b1 - b0) * t), k] = True
        for k in range(int(np.ceil(min(b0, b1))), int(np.floor(max(b0, b1))) + 1):
            if b1 != b0: t = (k - b0) / (b1 - b0); T.append(t); cutx[k, int(a0 + (a1 - a0) * t)] = True
        T = sorted(t for t in T if 0 <= t <= 1)
        for t, u in zip(T, T[1:]):
            if (u - t) * np.hypot(a1 - a0, b1 - b0) > .1: m = (t + u) / 2; cut[int(b0 + (b1 - b0) * m), int(a0 + (a1 - a0) * m)] = True
    tree = shapely.STRtree([shapely.LineString([(a, b), (c, d)]) for a, b, c, d in W]); di, dj = np.meshgrid(np.arange(-5, 6) * .5, np.arange(-5, 6) * .5); ring = np.hypot(di, dj) < 2.3; di, dj = di[ring], dj[ring]; own = []  # own: (row, column, height, weight)
    side = lambda ax, az, bx, bz, cx, cz: (bx - ax) * (cz - az) - (bz - az) * (cx - ax)
    for j, i in zip(*np.nonzero(corners(cut) & free)):
        x, z = X0 + i * float(D), Z0 + j * float(D); ids = tree.query(shapely.Point(x, z).buffer(5))
        if not len(ids): continue
        A, V = W[ids][:, :2], W[ids][:, 2:] - W[ids][:, :2]; l2 = (V ** 2).sum(1); B = A + V

        def away(px, pz): t = np.clip(((px[:, None] - A[:, 0]) * V[:, 0] + (pz[:, None] - A[:, 1]) * V[:, 1]) / l2, 0, 1); return np.hypot(px[:, None] - A[:, 0] - t * V[:, 0], pz[:, None] - A[:, 1] - t * V[:, 1])
        def behind(ax, az, px, pz):  # is there a wall between (ax, az) and each point?
            px, pz = px[:, None], pz[:, None]; return ((side(ax, az, px, pz, A[:, 0], A[:, 1]) * side(ax, az, px, pz, B[:, 0], B[:, 1]) < 0) & (side(A[:, 0], A[:, 1], B[:, 0], B[:, 1], ax, az) * side(A[:, 0], A[:, 1], B[:, 0], B[:, 1], px, pz) < 0)).any(1)
        d = away(np.array([x]), np.array([z]))[0]; k = int(d.argmin()); ax, az = x, z
        if d[k] < .8:  # on the wall itself: it goes with the side that has a walk, else with the one it stands on
            n = np.array([-V[k, 1], V[k, 0]]) / np.sqrt(l2[k]); here = np.sign((x - A[k, 0]) * n[0] + (z - A[k, 1]) * n[1]); s = here or 1.; w = [np.mean([val(x + n[0] * e * o - .5, z + n[1] * e * o - .5, walk) for o in (1.2, 1.8, 2.4)]) for e in (s, -s)]
            if w[1] > w[0] + .4: s = -s
            o = s * (.9 - (d[k] if s == here else -d[k])); ax, az = x + n[0] * o, z + n[1] * o
        px, pz = ax + di, az + dj; g = (away(px, pz).min(1) > .75) & ~behind(ax, az, px, pz) & ~val(px, pz, odd) & ~val(px, pz, ins)
        if g.sum() < 4: continue
        h = val(px[g], pz[g], F5, FX, FZ, FD); m = np.median(h); q = np.abs(h - m) < .35
        if q.sum() < 4: continue
        C = np.c_[np.ones(q.sum()), px[g][q] - x, pz[g][q] - z]; y = np.linalg.solve(C.T @ C + np.diag([0, 3., 3.]), C.T @ h[q])[0]; own.append((j, i, float(np.clip(y, m - .3, m + .3)), min(1, q.sum() / 20)))
    blur = lambda C: ndi.gaussian_filter(C, 1.2); fine = ~(odd | ins); share = blur(fine.astype(float)); even = blur(np.where(fine, F1, 0)) / np.maximum(share, 1e-6); bank = ((ndi.maximum_filter(F1, 5) - ndi.minimum_filter(F1, 5) > 1.4) & fine & (share > .6))[::D, ::D] & free  # banks (1.4 m or more over 4 m) keep the scan's height
    beside = len(own); bank[tuple(np.array([(j, i) for j, i, *_ in own]).T)] = False; own += [(j, i, even[::D, ::D][j, i], 1.) for j, i in zip(*np.nonzero(bank))]; oj, oi, oy, ow = map(np.array, zip(*own)); on = oj * N + oi; say(f'{beside} corners beside walls, {len(own) - beside} on banks')

    # every metre of the scan in the squares that may move, and what it counts: walks most, then streets, lawns least; nothing in a pit, in a house or on a wall
    J, I = np.nonzero(free[:-1, :-1] | free[1:, :-1] | free[:-1, 1:] | free[1:, 1:]); q = np.arange(D); sj, si = (J[:, None] * D + q.repeat(D)).ravel(), (I[:, None] * D + np.tile(q, D)).ravel(); y = F1[sj, si]; j, i = sj // D, si // D; v, u = (sj % D) / D, (si % D) / D
    w = np.where(walk[sj, si] > .5, 3., np.where(road[sj, si] > .5, 1.6, .5)) * np.where(by_house[sj, si], .3, 1) * np.where(steep[sj, si] & ~st[sj, si], .5, 1) * ~(ins[sj, si] | odd[sj, si] | cut[j, i]); a, b, c, d = j * N + i, j * N + i + 1, (j + 1) * N + i, (j + 1) * N + i + 1

    def shares(H):  # the three corners round every sample and what each adds to its height: a square is split as the game splits it (src/heights.js)
        h = H.ravel(); ad = np.abs(h[a] - h[d]) < np.abs(h[b] - h[c]) - .05; under, near = v > u, u + v < 1
        return np.stack((np.where(ad | near, a, d), np.where(ad, np.where(under, c, b), np.where(near, b, c)), np.where(ad, d, np.where(near, c, b))), 1), \
            np.stack((np.where(ad, np.where(under, 1 - v, 1 - u), np.where(near, 1 - u - v, u + v - 1)), np.where(ad, np.where(under, v - u, u - v), np.where(near, u, 1 - u)), np.where(ad, np.where(under, u, v), np.where(near, v, 1 - v))), 1)

    # how even it is held at every corner, along x and along z: never across a wall, hardly at steps and on banks
    part = lambda C, n: ndi.uniform_filter(C, n)[::D, ::D]; hold = .5 + 45 * np.minimum(1, 3 * part(walk, 7)) + 20 * np.minimum(1, 2 * part(road, 7)); hold *= np.where(corners(squares(steps)), .05, 1) * np.where(bank, .04, 1); hold = np.where(part(ins.astype(float), 9) > .97, .5, hold)
    q = np.zeros((N, N), bool); q[1:-1, 1:-1] = region[1:-1, 1:-1]; J, I = np.nonzero(q); m = J * N + I; three = np.concatenate([np.stack([m - 1, m, m + 1], 1), np.stack([m - N, m, m + N], 1)])
    pull = np.concatenate([np.where(cutx[J, I - 1] | cutx[J, I], 0, hold[J, I]), np.where(cutz[J - 1, I] | cutz[J, I], 0, hold[J, I])])

    def solve(H, ws, wt, movable):  # least squares over the corners that may move; the others keep H's heights
        fr = np.flatnonzero(movable.ravel()); at = np.full(N * N, -1); at[fr] = np.arange(fr.size); n = fr.size; h = H.ravel(); K, S = shares(H); use = ws > 1e-6; g = at[on] >= 0
        A, r = diags(.02 + np.bincount(at[on][g], 14 * ow[g], n)), np.bincount(at[on][g], 14 * ow[g] * oy[g], n) + .02 * H0.ravel()[fr]
        for K_, S_, Y, w_ in ((K[use], S[use], y[use], ws[use]), (three, np.tile([.5, -1., .5], (len(three), 1)), np.zeros(len(three)), wt)):
            to = at[K_]; g = to.ravel() >= 0; C = coo_matrix((S_.ravel()[g], (np.arange(len(K_)).repeat(3)[g], to.ravel()[g])), shape=(len(K_), n)).tocsr(); Q = C.multiply(w_[:, None]).tocsr(); A = A + C.T @ Q; r = r + Q.T @ (Y - np.where(to < 0, S_ * h[K_], 0).sum(1))
        x, bad = cg(A.tocsr(), r, x0=h[fr], rtol=1e-6, maxiter=600, M=diags(1 / A.diagonal())); assert not bad; O = H.copy().ravel(); O[fr] = x; return O.reshape(N, N)
    off = lambda H: (lambda K, S: (S * H.ravel()[K]).sum(1) - y)(*shares(H)); bend = lambda H: H.ravel()[three] @ [-.5, 1, -.5]
    trust = lambda H: (w * np.minimum(1, .15 / np.maximum(np.abs(off(H)), 1e-9)), pull / (1 + (bend(H) / .45) ** 2) ** 2)  # what lies far off is not believed (a car, a hedge), and a bend of half a metre is there on purpose
    H = solve(H0, w, pull * .02, free)
    for _ in range(6): H = solve(H, *trust(H), free)
    held, still = H0.copy(), free.copy()
    for _ in range(8):  # those that came past their limits stay there, and the rest is fitted again round them
        over = still & ((H > hi + .002) | (H < lo - .002))
        if not over.any(): break
        held[over] = np.clip(H, lo, hi)[over]; still &= ~over; G = np.where(still, H, held); H = solve(G, *trust(G), still)
    say('fitted')

    # the last word is the walks'. Where part of a sidewalk hangs over a moat in the scan (it is mapped to the wall's outer edge), the street's level counts;
    # what lies under a landmark's steps, slabs and decks counts for nothing, and the land stays below them
    way, poor = walk > .5, ins | odd | steep; level = street_level(F1, way, (road > .5) & ~poor); there = np.isfinite(level) & ~ins; aside = np.where(there, np.abs(F1 - level), 0); about = lambda C: ndi.uniform_filter(C.astype(float), 9)
    hangs = there & (aside > .45) & (about(there & (aside < .3)) > .3 * np.maximum(about(there), 1e-6)); count = np.where(way, 3., np.where(road > .5, 1.6, .15)) * np.where(by_house, .3, 1) * np.where(steep & ~st & ~hangs, .5, 1) * ~(ins | (odd & way & ~hangs))
    true = np.where(hangs, level, F1); count = count * (points(cover < true[:-1, :-1] + 1.5) < .5); below = np.where(cover > G0 - .02, np.maximum(0, cover - G0 - .02), np.inf)
    H = true_walks(H, true, count, free, np.minimum(H0 + least(below), near(ndi.maximum_filter) + .1), lo)
    np.save(f'{RAW}/ground.npy', H + ZERO)

    # what came of it: how far a corner on a walk lies off the line between its neighbours
    crossed = lambda C, axis: (lambda q: q[:-1] | q[1:] if axis == 0 else q[:, :-1] | q[:, 1:])(np.pad(C, ((1, 1), (0, 0)) if axis == 0 else ((0, 0), (1, 1)))); on_walk = (walk[::D, ::D] > .4) & region & ~corners(~squares(~inside))
    for n, G in (('before', H0), ('after', H)):
        k = np.zeros((N, N)); k[1:-1] = np.abs(G[1:-1] - (G[:-2] + G[2:]) / 2) * ~crossed(cutz, 0)[1:-1]; k[:, 1:-1] = np.maximum(k[:, 1:-1], np.abs(G[:, 1:-1] - (G[:, :-2] + G[:, 2:]) / 2) * ~crossed(cutx, 1)[:, 1:-1]); spots = ndi.label(on_walk & (k > .2), np.ones((3, 3)))[1]; k = k[on_walk]; e = np.abs(off(G))[(walk[sj, si] > .5) & (w > .5)]
        print(f'{n:7}{k.size} corners on campus walks: {(k > .1).mean():.1%} bend by more than 10 cm, {(k > .2).sum()} by more than 20 cm in {spots} spots; off the scan by {np.median(e) * 100:.1f} cm (median), {np.percentile(e, 99) * 100:.0f} cm (99%)')
    m = np.abs(H - H0)[region]; print(f'corners moved: median {np.median(m) * 100:.0f} cm, 95% {np.percentile(m, 95) * 100:.0f} cm, 99% {np.percentile(m, 99) * 100:.0f} cm')


if __name__ == '__main__': main()
