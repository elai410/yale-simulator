# Clean, light building models from the state's measured 3D buildings.   python tools/build_city.py [x0 z0 x1 z1]
#
# The source (data/raw/buildings3d.npz) is a triangle soup: true roof shapes, but hundreds of scraps per building. Each
# building becomes what an artist would have drawn from it:
#   cells     the roof as a few flat faces that share their corners exactly (walls follow from the edges, in city.js)
#   features  dormers, chimneys, roof boxes: small things standing on a roof, as a rectangle with a height and a ridge
# How: triangles -> flat patches -> patches merged while one plane still fits them (hierarchical, by fitting error) ->
# small raised patches lifted out as features, the roof closed under them -> outlines simplified together, so
# neighbours keep sharing their edges -> corner heights settled where planes meet.
#   data/raw/city.pkl   [{f, corners (x, y, z), cells [(rings of corner ids, normal, map building id)], feats, outline, base, area}]
#                       world metres, heights above sea level (NAVD88)
import re, os, pickle, sys, time
from multiprocessing import Pool
import numpy as np
import shapely
from shapely import union_all
sys.path.insert(0, os.path.dirname(__file__))
from campus import RAW

FLAT = np.cos(np.radians(1.5))
TOL = 0.22       # m: patches merge while the smaller one lies within this of the common plane
SMALL = 9.0      # m2: smaller patches are candidates for features, or are absorbed
SIMPLIFY = 0.6   # m: outline tolerance (corners smaller than its square go)
SCAN = None      # the height scan, opened by each process that needs it


def parts(g): return [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > 1e-3]
def multi(g): return shapely.MultiPolygon(parts(g))


def group(n, d, da, dd):  # greedy grouping of (unit normal, offset) rows
    lab = -np.ones(len(n), int); reps = []
    for i in np.lexsort((np.round(d, 2), np.round(n[:, 0], 2))):
        for k, (rn, rd) in enumerate(reps):
            if abs(rd - d[i]) < dd and rn @ n[i] > da: lab[i] = k; break
        else: reps.append((n[i], d[i])); lab[i] = len(reps) - 1
    return lab


def moments(P):  # (n, 3, 3) x, y, z -> integrals over the plan area of (x, z, 1, y)(x, z, 1, y)^T
    e1, e2 = P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]; A = np.abs(e1[:, 0] * e2[:, 2] - e1[:, 2] * e2[:, 0]) / 2
    V = np.stack([P[:, :, 0], P[:, :, 2], np.ones(P.shape[:2]), P[:, :, 1]], 2); s = V.sum(1)
    return (np.einsum('nki,nkj->nij', V, V) + np.einsum('ni,nj->nij', s, s)) * (A / 12)[:, None, None]


def fit(M):  # best plane y = a x + b z + c for each moment matrix, and its squared error integral
    S = M[:, :3, :3] + np.eye(3) * (1e-6 * M[:, 2:3, 2:3] + 1e-9); t = M[:, :3, 3]
    p = np.linalg.solve(S, t[:, :, None])[:, :, 0]; Z = np.concatenate([p, -np.ones((len(p), 1))], 1)
    return p, np.maximum(np.einsum('ni,nij,nj->n', Z, M, Z), 0)


def adjacency(polys):  # pairs of polygons sharing a boundary, and how much of it
    t = shapely.STRtree(polys); i, j = t.query(polys, predicate='intersects'); k = i < j; i, j = i[k], j[k]
    if not len(i): return i, j, np.zeros(0)
    L = shapely.length(shapely.intersection(shapely.boundary(polys[i]), shapely.boundary(polys[j]), grid_size=.01)); k = L > .08
    return i[k], j[k], L[k]


def cluster(M, i, j, tol):  # merge neighbours, best first, in rounds of mutual best partners
    n = len(M); lab = np.arange(n)
    for _ in range(60):
        a, b = lab[i], lab[j]; k = a != b; a, b = np.minimum(a, b)[k], np.maximum(a, b)[k]
        if not len(a): break
        q = np.unique(a * n + b); a, b = q // n, q % n
        used = np.unique(np.r_[a, b]); E = np.zeros(n); E[used] = fit(M[used])[1]
        _, Em = fit(M[a] + M[b]); area = np.minimum(M[a, 2, 2], M[b, 2, 2])
        c = np.sqrt(np.maximum(Em - E[a] - E[b], 0) / np.maximum(area, 1e-6)); k = c < tol; a, b, c = a[k], b[k], c[k]
        if not len(a): break
        best = np.full(n, 1e9); np.minimum.at(best, a, c); np.minimum.at(best, b, c); done = np.zeros(n, bool); to = np.arange(n)
        for x in np.argsort(c, kind='stable'):
            p, r = a[x], b[x]
            if done[p] or done[r]: continue
            if c[x] > min(best[p], best[r]) + .03: continue
            to[r] = p; done[p] = done[r] = True; M[p] += M[r]
        lab = to[lab]
    return lab


def feature(P, area, base):  # small raised patches -> [kind, x, z, cos, sin, half length, half width, y0, y1, ridge]; axis = along the ridge
    pts = P.reshape(-1, 3); xz = pts[:, [0, 2]]; slope = np.hypot(base[0], base[1]); n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); n *= np.where(n[:, 1:2] < 0, -1, 1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
    if slope > .18: ax = np.array(base[:2]) / slope
    else:
        r = shapely.minimum_rotated_rectangle(shapely.multipoints(xz)); c = np.array(r.exterior.coords) if r.geom_type == 'Polygon' else np.array([[0, 0], [1, 0], [1, 1]]); e = c[1:3] - c[:2]; ax = e[np.argmax(np.hypot(*e.T))]; ax = ax / (np.hypot(*ax) or 1)
    pr = np.array([-ax[1], ax[0]]); u, v = xz @ ax, xz @ pr; u0, u1, v0, v1 = u.min(), u.max(), v.min(), v.max()
    hl, hw = (u1 - u0) / 2, (v1 - v0) / 2; c = ax * (u0 + u1) / 2 + pr * (v0 + v1) / 2; top = P[:, :, 1].max()
    side = n[:, [0, 2]] @ pr; along = n[:, [0, 2]] @ ax; w = np.maximum(area, 1e-6)
    gable = w[side > .3].sum() > .22 * w.sum() and w[side < -.3].sum() > .22 * w.sum()          # two slopes, either side of the ridge
    if not gable and slope <= .18 and w[along > .3].sum() > .22 * w.sum() and w[along < -.3].sum() > .22 * w.sum(): ax, pr, hl, hw, gable = pr, -ax, hw, hl, True
    mean = (P[:, :, 1].mean(1) * w).sum() / w.sum(); ys = base[0] * xz[:, 0] + base[1] * xz[:, 1] + base[2]
    if gable:
        k = np.abs(n[:, [0, 2]] @ pr) > .3; pitch = np.average(np.abs(n[k][:, [0, 2]] @ pr) / np.maximum(n[k, 1], .2), weights=w[k]); return [1, *c, *ax, hl, hw, float(ys.min()), float(max(top - pitch * hw, ys.min() + .3)), float(top)]
    return [0, *c, *ax, hl, hw, float(ys.min()), float(mean if len(P) > 1 else top), 0.]


def split(ks, nbr, N, pl, shape, area):  # a group of small patches -> the separate things in it: each pair of slopes meeting at a ridge is a dormer
    ks = list(ks); left = set(ks); out = []
    pairs = []
    for a in ks:
        for b, l in nbr.get(a, {}).items():
            if b in left and a < b and l > .4:
                ha, hb = np.hypot(N[a][0], N[a][2]), np.hypot(N[b][0], N[b][2])
                if ha > .25 and hb > .25 and (N[a][0] * N[b][0] + N[a][2] * N[b][2]) / (ha * hb) < -.94:
                    ca, cb = shapely.centroid(shape[a]), shapely.centroid(shape[b]); d = np.array([cb.x - ca.x, cb.y - ca.y])
                    if d @ N[b][[0, 2]] > 0: pairs.append((l, a, b))         # each slope faces away from the other: a ridge, not a valley
    for l, a, b in sorted(pairs, reverse=True):
        if a in left and b in left: left -= {a, b}; out.append([a, b])
    for k in sorted(left, key=lambda k: -area[k]):                             # hipped fronts and scraps join the dormer they touch
        if k not in left: continue
        t = [(l, g) for g in out for o, l in nbr.get(k, {}).items() if o in g and len(g) < 5]
        if t and area[k] < 2.5: left.discard(k); max(t, key=lambda q: q[0])[1].append(k)
    while left:                                                               # the rest: patches at about the same height go together
        k = max(left, key=lambda q: area[q]); left.discard(k); g = [k]; stack = [k]
        while stack:
            a = stack.pop(); ca = shapely.centroid(shape[a])
            for b in [b for b in nbr.get(a, {}) if b in left]:
                cb = shapely.centroid(shape[b]); dh = abs((pl[a][0] - pl[b][0]) * (ca.x + cb.x) / 2 + (pl[a][1] - pl[b][1]) * (ca.y + cb.y) / 2 + pl[a][2] - pl[b][2])
                if dh < .8: left.discard(b); g.append(b); stack.append(b)
        out.append(g)
    return out


def divide(faces, plane, osm):  # attached buildings: a roof that runs across several mapped buildings is cut along their outlines
    F, Q, W = [], [], []
    for g, pl in zip(faces, plane):
        got = [(i, p, shapely.intersection(g, p).area) for i, p in osm if g.intersects(p)]
        big = sorted([q for q in got if q[2] > max(14, .1 * g.area)], key=lambda q: q[1].area)     # smaller buildings first: a tower inside a college
        if len(big) < 2:
            b = max(got, key=lambda q: q[2], default=None); F.append(g); Q.append(pl); W.append(b[0] if b and b[2] > .25 * g.area else None); continue
        rest, piece = g, []
        for i, p, _ in big:
            q = rest.intersection(p, grid_size=.01); rest = rest.difference(p, grid_size=.01); piece.append([i, q])
        for r in parts(rest):                                                                      # the strips where outline and model disagree
            k = max(range(len(piece)), key=lambda k: shapely.length(shapely.intersection(shapely.boundary(piece[k][1]), shapely.boundary(r), grid_size=.01)) - .001 * shapely.distance(piece[k][1], r))
            piece[k][1] = union_all([piece[k][1], r], grid_size=.01)
        for i, q in piece:
            for r in parts(q): F.append(r); Q.append(pl); W.append(i)
    return F, Q, W


# Courtyards that the source has roofed over: open on the map, and the height scan does not find that roof there.
def courts(faces, plane, osm, O):
    global SCAN
    if SCAN is None: SCAN = np.load(f'{RAW}/dsm_core.npy', mmap_mode='r')
    from campus import CORE
    out = []
    for _, p in osm:
        for h in [shapely.Polygon(r) for q in parts(p) for r in q.interiors]:
            if h.area < 60: continue
            x0, z0, x1, z1 = h.bounds; X, Z = np.meshgrid(np.arange(x0 + .5, x1), np.arange(z0 + .5, z1)); m = shapely.contains_xy(h.buffer(-.8), X, Z); X, Z = X[m], Z[m]
            j, i = np.round(Z + O[2] - CORE['z0']).astype(int), np.round(X + O[0] - CORE['x0']).astype(int); ok = (j >= 0) & (i >= 0) & (j < SCAN.shape[0]) & (i < SCAN.shape[1]); X, Z, j, i = X[ok], Z[ok], j[ok], i[ok]
            if len(X) < 20: continue
            y = np.full(len(X), np.nan)
            for g, pl in zip(faces, plane):
                q = shapely.contains_xy(g, X, Z); y[q] = np.clip(X[q] * pl[0] + Z[q] * pl[1] + pl[2], pl[3], pl[4])
            if np.isfinite(y).mean() > .9 and (np.abs(SCAN[j, i] - y) < .8).mean() < .5: out.append(h)
    return out


def building(job):
    fid, T, osm = job; P = T[:, :, [0, 2, 1]].round(2)
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); L = np.linalg.norm(n, axis=1); ok = L > 2e-3; P, n, L = P[ok], n[ok], L[ok]
    if len(P) < 4: return None
    n = n / L[:, None]; lo = P[:, :, 1].min(); floor = P[:, :, 1].max(1) < lo + .03
    if floor.any(): n *= -(np.sign((n[floor, 1] * L[floor]).sum()) or 1)  # outward: the floor faces down
    else: Q = P - P.mean((0, 1)); n *= np.sign(np.einsum('ij,ij->', Q[:, 0], np.cross(Q[:, 1], Q[:, 2]))) or 1  # no level floor (it stands on a slope): outward by the sign of its volume
    top = (n[:, 1] > .03) & ~floor; P, n = P[top], n[top]
    if not len(P): return None
    O = np.array([P[:, :, 0].mean(), 0, P[:, :, 2].mean()]); P = P - O  # local frame: small numbers, sound sums
    plan = shapely.make_valid(shapely.polygons(P[:, :, [0, 2]])); good = shapely.area(plan) > 1e-3; P, n, plan = P[good], n[good], plan[good]
    if not len(P): return None
    # flat patches
    lab = group(n, (n * P[:, 0]).sum(1), FLAT, .08); patch, tri_of = [], np.zeros(len(P), int)
    for k in range(lab.max() + 1):
        q = np.flatnonzero(lab == k); u = parts(union_all(plan[q], grid_size=.01)) or [plan[q[0]]]
        if len(u) == 1: tri_of[q] = len(patch)
        else: tri_of[q] = len(patch) + shapely.STRtree(u).nearest(shapely.point_on_surface(plan[q]))
        patch += u
    patch = np.array(patch, object); A3 = moments(P); M = np.zeros((len(patch), 4, 4)); np.add.at(M, tri_of, A3)
    keep = M[:, 2, 2] > 1e-6
    i, j, _ = adjacency(patch); k = keep[i] & keep[j]; i, j = i[k], j[k]
    lab = cluster(M.copy(), i, j, TOL)[tri_of]                          # cluster of every triangle
    ids, lab = np.unique(lab, return_inverse=True); m = len(ids); CM = np.zeros((m, 4, 4)); np.add.at(CM, lab, A3); area = CM[:, 2, 2].copy(); total = area.sum()
    main = area >= min(SMALL, .12 * total)
    if not main.any(): main[area.argmax()] = True
    pl, _ = fit(CM); shape = np.array([shapely.MultiPolygon(parts(union_all(plan[lab == k], grid_size=.01))) for k in range(m)], object)
    # small patches: connected groups; each hands its ground to the big neighbour whose plane passes best under (or through) it
    feats = []; i, j, Ls = adjacency(shape); own = np.where(main, np.arange(m), -1)
    if not main.all():
        g = np.arange(m)
        def root(x):
            while g[x] != x: g[x] = g[g[x]]; x = g[x]
            return x
        for a, b in zip(i, j):
            if not main[a] and not main[b]: g[root(a)] = root(b)
        comp = {}
        for k in np.flatnonzero(~main): comp.setdefault(root(k), []).append(k)
        near = {}
        for a, b, l in zip(i, j, Ls):
            if main[a] != main[b]: s, t = (b, a) if main[a] else (a, b); near.setdefault(root(s), {}); near[root(s)][t] = near[root(s)].get(t, 0) + l
        CN = np.array([-pl[:, 0], np.ones(m), -pl[:, 1]]).T; CN /= np.linalg.norm(CN, axis=1)[:, None]
        nbr = {}
        for a, b, l in zip(i, j, Ls): nbr.setdefault(a, {})[b] = l; nbr.setdefault(b, {})[a] = l
        for r, ks in comp.items():
            nb = near.get(r)
            if not nb: nb = {int(np.flatnonzero(main)[np.argmin([shapely.distance(shape[t], shape[ks[0]]) for t in np.flatnonzero(main)])]): 1.}
            for grp in split(ks, nbr, CN, pl, shape, area):
                q = np.isin(lab, grp); Pq = P[q]; Aq = A3[q][:, 2, 2]; c = Pq.mean(1); sz = Aq.sum(); near_g = {}
                for k in grp:
                    for t, l in nbr.get(k, {}).items():
                        if main[t]: near_g[t] = near_g.get(t, 0) + l
                best, bs = None, 1e9
                for t, l in (near_g or nb).items():  # a neighbour above most of the patch is a wall beside it, not the roof under it
                    h = c[:, 1] - (c[:, [0, 2]] @ pl[t, :2] + pl[t, 2]); sc = np.average(np.where(h < -.4, -4 * h, np.maximum(h, 0)), weights=Aq) - .15 * min(l, 6)
                    if sc < bs: best, bs = t, sc
                h = Pq[:, :, 1] - (Pq[:, :, 0] * pl[best, 0] + Pq[:, :, 2] * pl[best, 1] + pl[best, 2]); mean = np.average(h.mean(1), weights=Aq)
                f = feature(Pq, Aq, pl[best]); full = sz / max(4 * f[5] * f[6], 1e-6)
                # a sunken patch of some size (a porch, a light well), or a raised one too big or ragged for a box, is a piece of building
                if (mean < -1.2 and sz > 3) or (sz > 5 and (mean > .7 and (sz > 22 or full < .5))): own[grp] = min(grp); continue
                own[grp] = best
                if h.max() > .7 and sz > .5 and mean > .25 and full > .3: feats.append(f)
    # the roof's faces: every cluster's ground, by owner
    faces, plane = [], []
    for o in np.unique(own):
        q = own[lab] == o; g = union_all(plan[q], grid_size=.01); src = pl[o] if main[o] else fit(CM[np.flatnonzero(own == o)].sum(0)[None])[0][0]
        y = P[lab == o if main[o] else q][:, :, 1]; src = np.r_[src, y.min() - .15, y.max() + .15]                    # a plane, and how low and high the measured roof goes on it
        for p in parts(g):
            if p.area < .6: continue
            faces.append(shapely.Polygon(p.exterior, [h for h in p.interiors if shapely.Polygon(h).area > .8])); plane.append(src)
    if not faces: return None
    osm = [(i, shapely.transform(p, lambda a: a - O[[0, 2]])) for i, p in osm]; faces, plane, who = divide(faces, plane, osm)
    if yards := courts(faces, plane, osm, O):
        yards = union_all(yards); cut = [(q, pl, w) for g, pl, w in zip(faces, plane, who) for q in parts(g.difference(yards, grid_size=.01)) if q.area > .6]
        if not cut: return None
        faces, plane, who = map(list, zip(*cut)); feats = [f for f in feats if not yards.contains(shapely.Point(f[1], f[2]))]
    F = np.array(faces, object)
    try:
        if len(F) > 1: F = shapely.coverage_clean(F, gap_width=.35, snapping_distance=.02)
        S = shapely.coverage_simplify(F, SIMPLIFY)
        if not shapely.is_valid(S).all() or shapely.is_empty(S).any(): S = shapely.coverage_simplify(F, SIMPLIFY * .4)
        F = S
    except shapely.errors.GEOSException: pass
    # corners: at each point the faces' own heights, settled to one where they nearly agree (a ridge, a hip, a valley)
    at = {}
    for k, g in enumerate(F):
        for p in parts(g):
            for r in [p.exterior, *p.interiors]:
                for x, z in np.asarray(r.coords)[:-1].round(2): at.setdefault((x, z), {})[k] = min(max(x * plane[k][0] + z * plane[k][1] + plane[k][2], plane[k][3]), plane[k][4])
    corner, idx = [], {}
    for (x, z), hs in at.items():
        o = sorted(hs, key=hs.get); run = [o[0]]
        for a in o[1:] + [None]:
            if a is not None and hs[a] - hs[run[0]] < .45: run.append(a); continue
            y = float(np.mean([hs[b] for b in run]))
            for b in run: idx[(x, z, b)] = len(corner)
            corner.append((x + O[0], y, z + O[2])); run = [a]
    cells = []
    for k, g in enumerate(F):
        for p in parts(g):
            rings = [[idx[(x, z, k)] for x, z in np.asarray(r.coords)[:-1].round(2)] for r in [shapely.orient_polygons(p).exterior, *shapely.orient_polygons(p).interiors]]
            rings = [r for r in rings if len(r) >= 3]
            if rings: nn = np.array([-plane[k][0], 1, -plane[k][1]]); cells.append((rings, nn / np.linalg.norm(nn), who[k]))
    outline = [shapely.transform(p, lambda a: a + O[[0, 2]]) for p in parts(union_all(F, grid_size=.01))]
    for f in feats: f[1] += O[0]; f[2] += O[2]
    return dict(f=fid, corners=np.array(corner), cells=cells, feats=feats, outline=outline, base=float(lo), area=float(total))


# Mapped buildings without a measured model: flat roofs at the height the surface scan saw, or, if they are newer than the scan, at
# their mapped height or number of storeys.
def unmeasured(out, obs):
    from campus import CORE
    dsm, dtm = np.load(f'{RAW}/dsm_core.npy'), np.load(f'{RAW}/dtm_core.npy'); new = []
    roofs = np.array([g for r in out for g in r['outline']], object); tree = shapely.STRtree(roofs); sample = lambda A, x, z: A[np.clip(((z - CORE['z0']) / CORE['size'] * (A.shape[0] - 1)).round().astype(int), 0, A.shape[0] - 1), np.clip(((x - CORE['x0']) / CORE['size'] * (A.shape[1] - 1)).round().astype(int), 0, A.shape[1] - 1)]
    for id, t, p in obs:
        if p is None or p.area < 20 or t.get('building') in ('stadium', 'roof', 'no', 'grandstand') or not (CORE['x0'] < p.centroid.x < CORE['x0'] + CORE['size'] and CORE['z0'] < p.centroid.y < CORE['z0'] + CORE['size']): continue
        hit = tree.query(p, 'intersects'); left = p.difference(shapely.union_all(roofs[hit])) if len(hit) else p
        if left.area < .45 * p.area: continue
        left = left.buffer(-.6).buffer(.55)
        for q in parts(left.simplify(.3)):
            if q.area < 20: continue
            x0, z0, x1, z1 = q.bounds; X, Z = np.meshgrid(np.arange(x0 + .5, x1), np.arange(z0 + .5, z1)); m = shapely.contains_xy(q.buffer(-.7), X, Z)
            if not m.any(): m = shapely.contains_xy(q, X, Z)
            if not m.any(): continue
            g = float(np.median(sample(dtm, X[m], Z[m]))); h = float(np.nanmedian(sample(dsm, X[m], Z[m]))) - g; num = lambda k: float(re.match(r'[\d.]+', t[k])[0]) if re.match(r'[\d.]+', t.get(k, '')) else 0
            if h < 2.5: h = num('height') or num('building:levels') * 3.4 + .8 * (num('building:levels') > 0) or (3 if q.area < 90 else 7 if q.area < 260 else 11 if q.area < 900 else 15)
            rings = [np.asarray(r.coords)[:-1].round(2) for r in (shapely.orient_polygons(q).exterior, *shapely.orient_polygons(q).interiors)]; ids, n = [], 0
            for r in rings: ids.append(list(range(n, n + len(r)))); n += len(r)
            xz = np.concatenate(rings); new.append(dict(f=900000 + len(new), corners=np.c_[xz[:, 0], np.full(len(xz), g + h), xz[:, 1]], cells=[(ids, np.array([0., 1, 0]), id)], feats=[], outline=[q], base=g, area=float(q.area)))
    return new


def main():
    import osm
    t0 = time.time(); obs = osm.buildings(); tree = shapely.STRtree([o[2] for o in obs]); d = np.load(f'{RAW}/buildings3d.npz'); T, f = d['tri'], d['feat']; o = np.argsort(f, kind='stable'); T, f = T[o], f[o]; cut = np.r_[0, np.flatnonzero(np.diff(f)) + 1, len(f)]
    box = [float(a) for a in sys.argv[1:5]] if len(sys.argv) > 4 else None; jobs = []
    for a, b in zip(cut[:-1], cut[1:]):
        c = T[a:b, :, :2].mean((0, 1))
        if box and not (box[0] < c[0] < box[2] and box[1] < c[1] < box[3]): continue
        q = T[a:b, :, :2]; near = tree.query(shapely.box(*q.min((0, 1)), *q.max((0, 1)))); jobs.append((int(f[a]), T[a:b].astype(float), [(obs[k][0], obs[k][2]) for k in near]))
    jobs.sort(key=lambda q: -len(q[1])); out, bad = [], 0
    with Pool(12) as p:
        for r in p.imap_unordered(building, jobs, chunksize=4):
            if r: out.append(r)
            else: bad += 1
    out.sort(key=lambda r: r['f'])
    if not box: extra = unmeasured(out, obs); print(f"{len(extra)} mapped buildings without a measured model, {sum(e['area'] for e in extra):.0f} m2"); out += extra
    pickle.dump(out, open(f'{RAW}/city{"-part" if box else ""}.pkl', 'wb'))
    nc = sum(len(r['cells']) for r in out); nv = sum(len(c) for r in out for q, *_ in r['cells'] for c in q); fe = [x for r in out for x in r['feats']]
    print(f"{len(out)} buildings ({bad} empty), {nc} roof faces, {nv} face corners, {sum(len(r['corners']) for r in out)} points, {len(fe)} features ({sum(x[0] == 1 for x in fe)} gabled); source {sum(len(j[1]) for j in jobs)} triangles; {time.time() - t0:.0f} s")


if __name__ == '__main__': main()
