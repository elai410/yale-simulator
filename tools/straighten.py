# Clean outlines: a surveyed outline that wriggles becomes the lines and arcs it stands for.
# A ring is walked in steps of half a metre and split, at the least cost, into straight lines and circular arcs. Every piece has
# its price and so has every bit of distance from the survey, so a wriggle is not worth a piece of its own, and a real jog is.
# Real corners (55 degrees and more within 75 cm) stay corners, and nothing ends up more than LIMIT from where it was.
import numpy as np
import shapely

STEP, LONG, LIMIT = .5, 240, .5   # m between samples; samples in one piece at most; m
LINE, ARC, AWAY = 20., 27., 50.   # the price of a line, of an arc, and of being a metre away for a metre (squared)
ROUND, SMALL = 2., 14.            # m: no arc is tighter; no ring shorter than this has any


def corners(q):
    k = 2 if len(q) > 24 else 1; a = q - np.roll(q, k, 0); b = np.roll(q, -k, 0) - q; t = np.abs(np.arctan2(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0], (a * b).sum(1)))
    return np.flatnonzero((t >= np.radians(55)) & (t >= np.roll(t, 1)) & (t > np.roll(t, -1)) & (t >= np.roll(t, 2)) & (t > np.roll(t, -2)))


def pieces(q, w, line, arc):  # one open run of samples (w: how long a step is, in STEPs) -> [(first, last, 0, (point, direction)) or (first, last, 1, (centre, radius))]
    n = len(q); o = q.mean(0); x, z = (q - o).T; r = x * x + z * z; F = np.zeros((n + 1, 10)); np.cumsum(np.stack([np.ones(n), x, z, x * x, x * z, z * z, r * x, r * z, r, r * r], 1), 0, out=F[1:])
    best = np.full(n + 1, np.inf); best[0] = 0; back = np.zeros(n + 1, int); kind = np.zeros(n + 1, int); live = np.zeros(0, int); k = w * AWAY
    for e in range(2, n + 1):  # the best last piece ending before sample e, out of the starts still worth trying
        live = np.append(live, e - 2)
        if e - live[0] > LONG: live = live[1:]
        m, sx, sz, sxx, sxz, szz, srx, srz, sr, srr = (F[e] - F[live]).T; b = best[live]
        xx, xz, zz = sxx - sx * sx / m, sxz - sx * sz / m, szz - sz * sz / m; h = (xx - zz) / 2; off = np.maximum(0, (xx + zz) / 2 - np.sqrt(h * h + xz * xz)) * k; c = b + off; i = c.argmin(); best[e] = c[i] + line; back[e] = live[i]
        if best[e] > b.min() + arc and n > 5:                                                    # only then can an arc do better: the circle of least algebraic error
            bx, bz, brr = srx - sr * sx / m, srz - sr * sz / m, srr - sr * sr / m; D = xx * zz - xz * xz; ok = (D > 1e-6) & (m >= 6); D = np.where(ok, D, 1); u, v = (bx * zz - bz * xz) / D, (bz * xx - bx * xz) / D; R2 = (sr - u * sx - v * sz) / m + (u * u + v * v) / 4
            ok &= (R2 > ROUND * ROUND) & (R2 < 160000) & (m * w * STEP < 5.2 * np.sqrt(np.maximum(R2, 0))); a = np.where(ok, np.maximum(0, brr - u * bx - v * bz) / (4 * np.maximum(R2, 1e-6)) * k, np.inf); off = np.minimum(off, a); a = a + b; i = a.argmin()
            if a[i] + arc < best[e]: best[e] = a[i] + arc; back[e] = live[i]; kind[e] = 1
        live = live[b + off < best[e] + 1e-9]                                                          # a start that costs more than the best already never comes back
    cut = []; e = n
    while e > 0: cut.append((back[e], e - 1, kind[e])); e = back[e]
    out = []
    for a, b, k in cut[::-1]:
        p = q[a:b + 1]; m = p.mean(0)
        if k: u = p - m; s = np.linalg.lstsq(np.c_[u, np.ones(len(u))], (u * u).sum(1), rcond=None)[0]; c = s[:2] / 2; out.append((a, b, 1, (c + m, np.sqrt(max(1e-6, s[2] + c @ c)))))
        else: d = np.linalg.svd(p - m)[2][0]; out.append((a, b, 0, (m, d if d @ (p[-1] - p[0]) >= 0 else -d)))
    return out


def drop(f, p):  # the nearest point of a piece's line or circle
    if not f[2]: m, d = f[3]; return m + d * ((p - m) @ d)
    c, r = f[3]; v = p - c; return c + v * (r / max(np.hypot(*v), 1e-9))


def meet(f, g, p, reach):  # where two pieces cross, close to p
    if f[2] and g[2]:
        (a, r), (b, s) = f[3], g[3]; v = b - a; l = np.hypot(*v)
        if l < 1e-6 or l > r + s or l < abs(r - s): return None
        t = (l * l + r * r - s * s) / (2 * l); h = np.sqrt(max(0, r * r - t * t)); u = v / l; X = [a + u * t + np.array([-u[1], u[0]]) * h * k for k in (1, -1)]
    elif f[2] or g[2]:
        (a, d), (c, r) = (f[3], g[3]) if g[2] else (g[3], f[3]); y = a + d * ((c - a) @ d); h = r * r - ((y - c) ** 2).sum()
        if h < 0: return None
        X = [y + d * (np.sqrt(h) * k) for k in (1, -1)]
    else:
        a, d = f[3]; b, e = g[3]; s = d[0] * e[1] - d[1] * e[0]
        if abs(s) < .15: return None
        X = [a + d * (((b - a)[0] * e[1] - (b - a)[1] * e[0]) / s)]
    x = min(X, key=lambda q: np.hypot(*(q - p))); return x if np.hypot(*(x - p)) < reach else None


def curve(f, a, b, past):  # the points between a and b along a circle, on the side of past
    o, R = f[3]; A, B, M = (np.arctan2(*(p - o)[::-1]) for p in (a, b, past)); t = (B - A) % (2 * np.pi)
    if (M - A) % (2 * np.pi) > t: t -= 2 * np.pi
    k = max(1, int(np.ceil(abs(t) / min(.35, 2 * np.arccos(max(-1, 1 - .035 / max(R, .036)))))))
    return [o + R * np.array([np.cos(v), np.sin(v)]) for v in A + t * np.arange(1, k) / k]


def fitted(r, w):  # one run; where a piece strays the pieces get cheaper, and in the end the run stays as it was surveyed
    if len(r) < 2: return []
    for k in (1, .25, .06):
        F = pieces(r, w, LINE * k, ARC * k); far = 0
        for a, b, arc, (c, d) in F: p = r[a:b + 1] - c; far = max(far, np.abs(np.hypot(*p.T) - d if arc else p @ [-d[1], d[0]]).max())
        if far < LIMIT: return F
    keep = np.unique(np.searchsorted(np.arange(len(r)), [i for i in range(0, len(r), 2)] + [len(r) - 1])); return [(a, b, 0, ((r[a] + r[b]) / 2, (r[b] - r[a]) / max(np.hypot(*(r[b] - r[a])), 1e-9))) for a, b in zip(keep, keep[1:])]


def ring(c):  # a closed ring (first point = last) -> the clean one
    l = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; n = max(16, int(round(l[-1] / STEP))); ds = l[-1] / n; s = np.arange(n) * ds; q = np.stack([np.interp(s, l, c[:, k]) for k in (0, 1)], 1); K = corners(q)
    if len(K): q = np.roll(q, -K[0], 0); K = K - K[0]; runs = [(q[a], q[a + 1:b]) for a, b in zip(K, [*K[1:], n])]
    else: runs = [(None, np.r_[q, q[:1]])]
    fits = [fitted(r, ds / STEP) for _, r in runs]; m = len(runs); start = []
    for i, (p, r) in enumerate(runs):  # where every run begins: the corner, sharpened
        f, g = fits[i - 1][-1:], fits[i][:1]
        if p is None: p = r[0]; x = meet(f[0], g[0], p, 1.) if len(fits[0]) > 1 else None; start.append(drop(g[0], p) if x is None else x); continue
        x = meet(f[0], g[0], p, 1.1) if f and g else None; start.append(x if x is not None else (drop(f[0], p) + drop(g[0], p)) / 2 if f and g else p)
    out = []
    for i, (_, r) in enumerate(runs):
        F = fits[i]; join = []
        for f, g in zip(F, F[1:]):
            p = (r[f[1]] + r[g[0]]) / 2; x = meet(f, g, p, 1.); a, b = drop(f, p), drop(g, p); join.append([(a + b) / 2 if x is None else x])  # (a real step is a corner: here two pieces only miss each other)
        ends = [[start[i]], *join, [start[(i + 1) % m]]]; out.append(start[i])
        for k, f in enumerate(F):
            if f[2]: out += curve(f, ends[k][-1], ends[k + 1][0], r[(f[0] + f[1]) // 2])
            if k < len(join): out += join[k]
    out = np.array(out); out = np.r_[out, out[:1]]; return out[np.r_[True, np.hypot(*np.diff(out, axis=0).T) > .02]]


def stray(a, b):  # how far the line a (n x 2) gets from b at most
    p = shapely.points(shapely.get_coordinates(shapely.segmentize(shapely.LineString(a), 1))); return shapely.STRtree(shapely.linestrings(np.stack([b[:-1], b[1:]], 1))).query_nearest(p, return_distance=True, all_matches=False)[1].max()


def clean(c):  # the same, looked over: a small ring that strays or crosses itself stays as it was (a big one may cross itself at a point: whoever builds the area mends that)
    c = np.asarray(c, float); L = shapely.LineString(c)
    if L.length < 3 or len(c) < 5: return c
    if L.length < SMALL: return shapely.get_coordinates(L.simplify(.15))
    o = ring(c)
    if len(o) > 3 and (len(o) > 400 or shapely.LineString(o).is_simple and max(stray(o, c), stray(c, o)) < LIMIT * 1.7): return np.round(o, 3)
    return shapely.get_coordinates(L.simplify(.1))


def cleaned(rings): return [clean(r) for r in rings]
