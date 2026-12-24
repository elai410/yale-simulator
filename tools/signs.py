# Signs and murals, from drawings to flat shapes.   python tools/signs.py   -> src/landmarks/sign-shapes.js, which src/landmarks/signs.js draws
# A drawing is an SVG file in tools/signs/, made by hand after photographs of the real thing: paths, circles, boxes and lines with a fill or a
# stroke, in groups with a transform. On its <svg>: a viewBox; data-w, how wide the real one is (m); data-plain, the words to show while its
# owner has not agreed (none: nothing); data-fine, the smallest thing worth drawing (m). An element with data-hole is cut out of everything, as
# a window is out of a painted wall. What lies on top is cut out of what lies under it: in the game all of it is one plane, and would flicker.
# Whose sign it is and whether they agreed stands in tools/places.json (signs: { id: the file's name, owner, cleared }).
import glob, gzip, json, math, os, re, sys, xml.etree.ElementTree as ET
import numpy as np
import shapely
from fontTools.pens.recordingPen import RecordingPen
from fontTools.svgLib.path.parser import parse_path

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../src/landmarks/sign-shapes.js'); NUM = re.compile(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?'); nums = lambda s: [float(v) for v in NUM.findall(s or '')]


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
        else: raise SystemExit(f'transform {name}: not known here')
        M = M @ A
    return M


def lines(d, fine):  # a path as runs of points [(points, closed)], its curves in straight pieces that stray `fine` at most
    pen = RecordingPen(); parse_path(d, pen); out, run = [], []

    def bend(P):  # a Bezier curve through control points P
        P = np.array(P, float); n = len(P) - 1; far = np.abs(np.diff(P, 2, axis=0)).max() if n > 1 else 0; m = max(1, min(32, math.ceil(math.sqrt(far * n * (n - 1) / 8 / fine)))); t = np.arange(1, m + 1)[:, None] / m
        run.extend(sum(math.comb(n, k) * (1 - t) ** (n - k) * t ** k * P[k] for k in range(n + 1)))
    for op, a in pen.value:
        if op == 'moveTo': run = [np.array(a[0], float)]
        elif op == 'lineTo': run.append(np.array(a[0], float))
        elif op in ('curveTo', 'qCurveTo'): bend([run[-1], *a])
        elif op in ('closePath', 'endPath'):
            if len(run) > 1: out.append((np.array(run), op == 'closePath'))
            run = [run[0]]  # (what goes on without a new start begins there)
    return out


def outline(e, fine):  # any element as such runs
    g = lambda k, d=0.: float(nums(e.get(k, str(d)))[0]); t = e.tag.split('}')[-1]
    if t == 'path': return lines(e.get('d'), fine)
    if t in ('circle', 'ellipse'): rx, ry = (g('r'), g('r')) if t == 'circle' else (g('rx'), g('ry')); n = max(8, math.ceil(math.pi / math.acos(max(-1, 1 - fine / max(rx, ry, fine))))); a = np.arange(n) / n * 2 * math.pi; return [(np.c_[g('cx') + rx * np.cos(a), g('cy') + ry * np.sin(a)], True)]
    if t == 'rect': x, y, w, h = g('x'), g('y'), g('width'), g('height'); return [(np.array([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), True)]
    if t == 'line': return [(np.array([[g('x1'), g('y1')], [g('x2'), g('y2')]]), False)]
    if t in ('polygon', 'polyline'): return [(np.array(nums(e.get('points'))).reshape(-1, 2), t == 'polygon')]
    return None


def layers(e, fine, M=np.eye(3), look=None):  # -> [(colour or None for a hole, area)] from the bottom up
    look = {**(look or {'fill': '#000000', 'stroke': 'none', 'stroke-width': '1', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter'}), **{k: v for k, v in e.attrib.items() if k.startswith(('fill', 'stroke'))}}; M = M @ matrix(e.get('transform')); out = []
    size = math.sqrt(abs(np.linalg.det(M[:2, :2]))); runs = outline(e, fine / size)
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


def flat(path):  # one drawing -> { w, h, plain, parts: [[colour, [[outline, hole...]...]]...] } in millimetres, x from the middle, y up from the foot
    e = ET.parse(path).getroot(); x0, y0, vw, vh = nums(e.get('viewBox')); w = float(e.get('data-w')); k = w / vw; fine = float(e.get('data-fine', .006)); m = np.array([[k, 0, -(x0 + vw / 2) * k], [0, -k, (y0 + vh) * k], [0, 0, 1]])
    L = [(c, shapely.make_valid(g)) for c, g in layers(e, fine, m)]; covered = shapely.union_all([g for c, g in L if c is None], grid_size=.001); seen = {}
    for c, g in reversed(L):
        if c is not None: seen.setdefault(c, []).append(g.difference(covered, grid_size=.001)); covered = covered.union(g, grid_size=.001)
    cols, areas = [], []
    for c, G in seen.items():
        for p in shapely.get_parts(shapely.union_all(G, grid_size=.001)):
            if p.geom_type == 'Polygon' and p.area > fine * fine * 2: cols.append(c); areas.append(p)
    areas = shapely.coverage_simplify(shapely.coverage_clean(np.array(areas, object)), fine * .7); parts = {}; tris = 0  # neighbours keep one line between them
    for c, g in zip(cols, areas):
        for p in shapely.get_parts(g):
            if p.geom_type != 'Polygon' or p.is_empty or p.area < fine * fine: continue
            R = [np.rint(shapely.get_coordinates(r)[:-1] * 1000).astype(int) for r in (p.exterior, *p.interiors)]; tris += sum(len(r) for r in R) + 2 * len(p.interiors) - 2; parts.setdefault(c, []).append([r.ravel().tolist() for r in R])
    return dict(w=w, h=round(vh * k, 4), plain=e.get('data-plain', ''), parts=[[c, v] for c, v in parts.items()]), tris


if __name__ == '__main__':
    with open(os.path.join(HERE, 'places.json'), encoding='utf-8') as f: owned = {s['id']: s for p in json.load(f)['places'].values() for s in p.get('signs', []) if s.get('id')}
    out = {}
    for path in sorted(glob.glob(os.path.join(HERE, 'signs', '*.svg'))):
        name = os.path.basename(path)[:-4]
        if name not in owned: raise SystemExit(f'{name}.svg: no sign with this id in tools/places.json, so nobody knows whose it is')
        S, tris = flat(path); out[name] = {**S, 'cleared': owned[name]['cleared']}; n = len(gzip.compress(json.dumps(S, separators=(',', ':')).encode()))
        print(f"{name}: {S['w']} x {S['h']} m, {len(S['parts'])} colours, {tris} triangles, {n / 1024:.1f} KB{'' if owned[name]['cleared'] else ', not cleared yet (' + owned[name]['owner'] + ')'}")
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// Made by tools/signs.py out of the drawings in tools/signs/: not to be edited here. In millimetres, x from the middle, y up from the foot.\nexport const SHAPES = {\n' + ''.join(f"  {json.dumps(k)}: {json.dumps(v, separators=(',', ':'), ensure_ascii=False)},\n" for k, v in out.items()) + '};\n')
