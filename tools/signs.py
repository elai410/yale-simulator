# Signs and murals, from drawings to flat shapes.   python tools/signs.py   -> src/landmarks/sign-shapes.js, which src/landmarks/signs.js draws
# A drawing is an SVG file in tools/signs/, made after photographs of the real thing: paths, circles, boxes, lines and lettering with a fill or a
# stroke, in groups with a transform. On its <svg>: a viewBox; data-w, how wide the real one is (m); data-plain, the words to show while its
# owner has not agreed (none: nothing); data-fine, the smallest thing worth drawing (m). An element with data-hole is cut out of everything, as
# a window is out of a painted wall. What lies on top is cut out of what lies under it: in the game all of it is one plane, and would flicker.
# (data-flat: nothing in it lies on top of anything else, so this is left out.)
# <text x y font-family="georgiab.ttf" font-size letter-spacing text-anchor> is drawn as outlines; a typeface is a file of Windows or matplotlib.
# A great mural has two drawings: a light one here, which is all you can make out from afar, and tools/signs/near/<the same id>.svg, the full one.
# That becomes data/murals/<id>.tpk.gz, which the game fetches when you walk up to the wall (src/murals.js).
# Whose sign it is and whether they agreed stands in tools/places.json (signs: { id: the file's name, owner, cleared }).
# Drawings that have not changed are taken from data/raw/signs-cache.json; several people may run this at once.
import functools, glob, gzip, hashlib, importlib.util, json, math, os, re, sys, time, xml.etree.ElementTree as ET
import numpy as np
import shapely
from fontTools.pens.basePen import decomposeQuadraticSegment
from fontTools.pens.recordingPen import DecomposingRecordingPen, RecordingPen
from fontTools.svgLib.path.parser import parse_path
from fontTools.ttLib import TTFont
from tpk import gz, tpk

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../src/landmarks/sign-shapes.js'); KEPT = os.path.join(HERE, '../data/raw/signs-cache.json'); FULL = os.path.join(HERE, '../data/murals')
NUM = re.compile(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?'); nums = lambda s: [float(v) for v in NUM.findall(s or '')]
B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'


def matrix(s):
    M = np.eye(3)
    for name, args in re.findall(r'(\w+)\s*\(([^)]*)\)', s or ''):
        v = nums(args); A = np.eye(3)
        if name == 'translate': A[:2, 2] = v[0], v[1] if len(v) > 1 else 0
        elif name == 'scale': A[0, 0], A[1, 1] = v[0], v[-1]
        elif name == 'matrix': A[:2] = np.array(v).reshape(3, 2).T
        elif name == 'rotate':
            c, n = math.cos(math.radians(v[0])), math.sin(math.radians(v[0])); A[:2, :2] = [[c, -n], [n, c]]
            if len(v) > 1: p = np.array(v[1:]); A[:2, 2] = p - A[:2, :2] @ p
        else: raise ValueError(f'transform {name}: not known here')
        M = M @ A
    return M


def lines(ops, fine, put=lambda p: p):  # what a pen recorded, as runs of points [(points, closed)], curves in straight pieces that stray `fine` at most
    out, run = [], []

    def bend(P):  # a Bezier curve through control points P
        P = np.array(P, float); n = len(P) - 1; far = np.abs(np.diff(P, 2, axis=0)).max() if n > 1 else 0; m = max(1, min(32, math.ceil(math.sqrt(far * n * (n - 1) / 8 / fine)))); t = np.arange(1, m + 1)[:, None] / m
        run.extend(sum(math.comb(n, k) * (1 - t) ** (n - k) * t ** k * P[k] for k in range(n + 1)))
    for op, a in ops:
        a = [np.array(put(p), float) for p in a if p is not None]
        if op == 'moveTo': run = [a[0]]
        elif op == 'lineTo': run.append(a[0])
        elif op == 'curveTo': bend([run[-1], *a])
        elif op == 'qCurveTo':
            for c, p in decomposeQuadraticSegment([tuple(p) for p in a]): bend([run[-1], c, p])
        elif op in ('closePath', 'endPath'):
            if len(run) > 1: out.append((np.array(run), op == 'closePath'))
            run = [run[0]]  # (what goes on without a new start begins there)
    return out


@functools.lru_cache(None)
def face(name):
    for d in (os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts'), os.path.join(os.path.dirname(importlib.util.find_spec('matplotlib').origin), 'mpl-data/fonts/ttf')):
        if name and os.path.exists(os.path.join(d, name)): return TTFont(os.path.join(d, name), fontNumber=0)
    raise ValueError(f'no typeface file called {name}')


def outline(e, fine, look):  # any element as such runs
    g = lambda k, d=0.: float(nums(e.get(k, str(d)))[0]); t = e.tag.split('}')[-1]
    if t == 'path': pen = RecordingPen(); parse_path(e.get('d'), pen); return lines(pen.value, fine)
    if t in ('circle', 'ellipse'): rx, ry = (g('r'), g('r')) if t == 'circle' else (g('rx'), g('ry')); n = max(8, math.ceil(math.pi / math.acos(max(-1, 1 - fine / max(rx, ry, fine))))); a = np.arange(n) / n * 2 * math.pi; return [(np.c_[g('cx') + rx * np.cos(a), g('cy') + ry * np.sin(a)], True)]
    if t == 'rect': x, y, w, h = g('x'), g('y'), g('width'), g('height'); return [(np.array([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), True)]
    if t == 'line': return [(np.array([[g('x1'), g('y1')], [g('x2'), g('y2')]]), False)]
    if t in ('polygon', 'polyline'): return [(np.array(nums(e.get('points'))).reshape(-1, 2), t == 'polygon')]
    if t == 'text':
        F = face(look.get('font-family')); G, C, A = F.getGlyphSet(), F.getBestCmap(), F['hmtx']; s = nums(look.get('font-size', '16'))[0] / F['head'].unitsPerEm; gap = nums(look.get('letter-spacing', '0'))[0]; words = [C.get(ord(c), '.notdef') for c in ''.join(e.itertext()).strip()]
        x, y, out = g('x') - (sum(A[w][0] * s + gap for w in words) - gap) * {'middle': .5, 'end': 1}.get(look.get('text-anchor'), 0), g('y'), []
        for w in words: pen = DecomposingRecordingPen(G); G[w].draw(pen); out += lines(pen.value, fine, lambda p: (x + p[0] * s, y - p[1] * s)); x += A[w][0] * s + gap
        return out
    return None


def layers(e, fine, M=np.eye(3), look=None):  # -> [(colour or None for a hole, area)] from the bottom up
    look = {**(look or {'fill': '#000000', 'stroke': 'none', 'stroke-width': '1', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter'}), **{k: v for k, v in e.attrib.items() if k.startswith(('fill', 'stroke', 'font', 'letter', 'text'))}}; M = M @ matrix(e.get('transform')); out = []
    size = math.sqrt(abs(np.linalg.det(M[:2, :2]))); runs = outline(e, fine / size, look)
    if runs:
        runs = [(p @ M[:2, :2].T + M[:2, 2], c) for p, c in runs]; hole = e.get('data-hole') is not None
        if look['fill'] != 'none' or hole:
            a = shapely.Polygon()
            for p, _ in runs:
                if len(p) > 2: a = a.symmetric_difference(shapely.make_valid(shapely.Polygon(p)))  # (even-odd: a ring in a ring is a hole)
            out.append((None if hole else look['fill'].lower(), a))
        if look['stroke'] != 'none' and not hole:
            w = nums(look['stroke-width'])[0] * size / 2; pen = dict(cap_style={'butt': 'flat'}.get(look['stroke-linecap'], look['stroke-linecap']), join_style={'miter': 'mitre'}.get(look['stroke-linejoin'], look['stroke-linejoin']), quad_segs=max(2, math.ceil(math.pi / 4 / math.acos(max(0, 1 - min(1, fine / w))))))
            out.append((look['stroke'].lower(), shapely.union_all([(shapely.LinearRing(p) if c and len(p) > 2 else shapely.LineString(p)).buffer(w, **pen) for p, c in runs])))
    for q in e: out += layers(q, fine, M, look)
    return out


def text(v):  # whole numbers as letters: five bits each, the smallest first, +32 when more follow; the lowest bit of a number is its sign
    out = []
    for n in v:
        n = -2 * n - 1 if n < 0 else 2 * n
        while n > 31: out.append(B64[n & 31 | 32]); n >>= 5
        out.append(B64[n])
    return ''.join(out)


def areas_of(path):  # one drawing -> its <svg>, width and height (m), g, {colour: [the rings of a shape...]}: points in whole steps of g mm, x from the middle, y up from the foot
    e = ET.parse(path).getroot(); x0, y0, vw, vh = nums(e.get('viewBox')); w = float(e.get('data-w')); k = w / vw; fine = float(e.get('data-fine', .006)); m = np.array([[k, 0, -(x0 + vw / 2) * k], [0, -k, (y0 + vh) * k], [0, 0, 1]]); grid = max(1, round(fine * 400))
    L = [(c, shapely.make_valid(a)) for c, a in layers(e, fine, m)]; L = [(c, a) for c, a in L if not a.is_empty]; A = np.array([a for _, a in L], object); near = shapely.STRtree(A); cols, areas = [], []; seen = {}; plain = e.get('data-flat') is not None
    for i, (c, a) in enumerate(L):
        if c is None: continue
        if plain: cols += [c] * shapely.get_num_geometries(a); areas += shapely.get_parts(a).tolist(); continue
        top = [j for j in near.query(a) if j != i and (j > i or L[j][0] is None)]; seen.setdefault(c, []).append(a.difference(shapely.union_all(A[top], grid_size=.001), grid_size=.001) if top else a)
    for c, G in seen.items():
        for p in shapely.get_parts(shapely.union_all(G, grid_size=.001)):
            for p in (p,) if p.geom_type == 'Polygon' else shapely.get_parts(p):
                if p.geom_type == 'Polygon' and p.area > fine * fine * 2: cols.append(c); areas.append(p)
    areas = shapely.coverage_simplify(shapely.coverage_clean(np.array(areas, object)), fine * .7); parts = {}  # neighbours keep one line between them
    for c, a in zip(cols, areas):
        for p in shapely.get_parts(shapely.set_precision(shapely.transform(a, lambda q: q * 1000 / grid), 1.)):  # whole steps, and put in order again where a thin part closes up
            if p.geom_type == 'Polygon' and p.area > (fine * 1000 / grid) ** 2: parts.setdefault(c, []).append([np.rint(shapely.get_coordinates(r)[:-1]).astype(int) for r in (p.exterior, *p.interiors)])
    return e, w, round(vh * k, 4), grid, parts


def flat(path):  # -> { w, h, plain, g, parts: [[colour, shapes]...] }: a shape is its number of rings, and each ring its number of points and the steps between them; and how many triangles that makes
    e, w, h, grid, parts = areas_of(path)
    def told(shapes):
        at, v = np.zeros(2, int), []
        for R in shapes:
            v.append(len(R))
            for r in R: v.append(len(r)); v += np.diff(np.vstack([at, r]), axis=0).ravel().tolist(); at = r[-1]
        return text(v)
    return dict(w=w, h=h, plain=e.get('data-plain', ''), g=grid, parts=[[c, told(v)] for c, v in parts.items()]), sum(sum(len(r) for r in R) + 2 * len(R) - 4 for v in parts.values() for R in v)


# A mural in full -> { g, colours }, its pack, how many triangles. The pack: how many shapes each colour has (polys); of each shape its corners and triangles (nv, nt);
# the steps from corner to corner (dx, dy); and of each triangle the corners (a: on from the triangle before it, b, c: on from the corner before, round and round).
def full(path):
    e, w, h, grid, parts = areas_of(path); polys, nv, nt, xy, tri = [], [], [], [], []
    for v in parts.values():
        P = [q for R in v for q in shapely.get_parts(shapely.make_valid(shapely.Polygon(R[0], R[1:]))) if q.geom_type == 'Polygon']; polys.append(len(P))
        for q, t in zip(P, shapely.constrained_delaunay_triangles(np.array(P, object))):
            at = np.unique(shapely.get_coordinates(q).astype(int), axis=0); ring = [tuple(p) for r in (q.exterior, *q.interiors) for p in shapely.get_coordinates(r)[:-1].astype(int).tolist()]; ring = list(dict.fromkeys(ring)); no = {p: i for i, p in enumerate(ring)}; assert len(at) == len(ring)
            T = []
            for c in shapely.get_coordinates(t).astype(int).reshape(-1, 4, 2)[:, :3].tolist():
                i = [no[tuple(p)] for p in c]; (x0, y0), (x1, y1), (x2, y2) = c
                turn = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
                if not turn: continue
                if turn < 0: i.reverse()  # (seen from the front they run against the clock)
                k = i.index(min(i)); T.append((i[k], i[(k + 1) % 3], i[(k + 2) % 3]))
            T.sort(); nv.append(len(ring)); nt.append(len(T)); xy += ring; T = np.array(T, int).reshape(-1, 3); tri.append(np.c_[np.diff(T[:, 0], prepend=0), (T[:, 1] - T[:, 0]) % len(ring), (T[:, 2] - T[:, 1]) % len(ring)])
    step, tri = np.diff(np.array(xy), axis=0, prepend=0), np.vstack(tri)
    return dict(g=grid, colours=list(parts)), gz(tpk({}, [('polys', polys, 'u16'), ('nv', nv, 'u16'), ('nt', nt, 'u16'), ('dx', step[:, 0], 'i16'), ('dy', step[:, 1], 'i16'), *((n, tri[:, i], 'u16') for i, n in enumerate('abc'))])), len(tri)


def once(lock=os.path.join(HERE, '../data/raw/signs.lock')):  # one at a time: whoever comes second waits
    os.makedirs(os.path.dirname(lock), exist_ok=True); began, said = time.time(), False
    while True:
        try: os.close(os.open(lock, os.O_CREAT | os.O_EXCL)); return lambda: os.remove(lock)
        except (FileExistsError, PermissionError):
            try:
                if time.time() - os.path.getmtime(lock) > 300: os.remove(lock)
            except OSError: pass
            if not said and time.time() - began > 3: said = True; print('waiting for another run of signs.py to end (after five minutes it counts as dead: data/raw/signs.lock)', flush=True)
            time.sleep(.3)


if __name__ == '__main__':
    if not glob.glob(os.path.join(HERE, 'signs', '*.svg')): sys.exit('no drawings in tools/signs/ (the public repository leaves out those that are not cleared): sign-shapes.js stays as it is')
    done = once(); bad = 0; os.makedirs(FULL, exist_ok=True)
    try:
        with open(os.path.join(HERE, 'places.json'), encoding='utf-8') as f: owned = {s['id']: s for p in json.load(f)['places'].values() for s in p.get('signs', []) if s.get('id')}
        with open(__file__, 'rb') as f: me = f.read()
        try:
            with open(KEPT, encoding='utf-8') as f: kept = json.load(f)
        except (OSError, ValueError): kept = {}
        out, keep, packs = {}, {}, {}
        for path in sorted(glob.glob(os.path.join(HERE, 'signs', '*.svg'))):
            name = os.path.basename(path)[:-4]
            with open(path, 'rb') as f: key = hashlib.sha1(me + f.read()).hexdigest()
            old = kept.get(name); new = not old or old['key'] != key
            try:
                if name not in owned: raise ValueError('no sign with this id in tools/places.json, so nobody knows whose it is')
                if new: S, tris = flat(path); old = dict(key=key, S=S, tris=tris)
            except Exception as x: bad += 1; print(f'{name}: {type(x).__name__}: {x}' + (' (its last good version stays)' if old else ''))
            if not old: continue
            S, tris = old['S'], old['tris']; keep[name] = old; out[name] = {**S, 'cleared': owned.get(name, {}).get('cleared', False)}; n = len(gzip.compress(json.dumps(S, separators=(',', ':')).encode()))
            if new: print(f"{name}: {S['w']} x {S['h']} m, {len(S['parts'])} colours, {tris} triangles, {n / 1024:.1f} KB{'' if out[name]['cleared'] else ', not cleared yet (' + owned.get(name, {}).get('owner', '?') + ')'}")
        for path in sorted(glob.glob(os.path.join(HERE, 'signs/near', '*.svg'))):
            name = os.path.basename(path)[:-4]; pack = os.path.join(FULL, name + '.tpk.gz')
            with open(path, 'rb') as f: key = hashlib.sha1(me + f.read()).hexdigest()
            old = kept.get('near/' + name); new = not old or old['key'] != key or not os.path.exists(pack)
            try:
                if name not in out: raise ValueError('it needs a light drawing of the same name in tools/signs/ too')
                if new:
                    S, b, tris = full(path); old = dict(key=key, S={'v': hashlib.sha256(b).hexdigest()[:10], **S})
                    packs[pack] = b; print(f"near/{name}: {len(S['colours'])} colours, {tris} triangles, {len(b) / 1024:.1f} KB of its own")
            except Exception as x: bad += 1; print(f'near/{name}: {type(x).__name__}: {x}' + (' (its last good version stays)' if old else ''))
            if old and name in out: keep['near/' + name] = old; out[name] = {**out[name], 'near': old['S']}
        lost = [n for n in (os.path.relpath(p, os.path.join(HERE, 'signs'))[:-4].replace(os.sep, '/') for d in ('*.svg', 'near/*.svg') for p in sorted(glob.glob(os.path.join(HERE, 'signs', d)))) if n not in keep]
        if lost: sys.exit('nothing written, for of these there is no good version at all: ' + ', '.join(lost))
        for path, b in packs.items():
            with open(path + '.new', 'wb') as f: f.write(b)
            os.replace(path + '.new', path)
        for f in os.listdir(FULL):
            if f.endswith('.tpk.gz') and 'near/' + f[:-7] not in keep: os.remove(os.path.join(FULL, f))
        for path, t in ((KEPT, json.dumps(keep)), (OUT, '// Made by tools/signs.py out of the drawings in tools/signs/: not to be edited here. (What the letters mean: flat() there, sign() in signs.js.)\nexport const SHAPES = {\n' + ''.join(f"  {json.dumps(k)}: {json.dumps(v, separators=(',', ':'), ensure_ascii=False)},\n" for k, v in out.items()) + '};\n')):
            with open(path + '.new', 'w', encoding='utf-8', newline='\n') as f: f.write(t)
            os.replace(path + '.new', path)
    finally: done()
    sys.exit(1 if bad else 0)
