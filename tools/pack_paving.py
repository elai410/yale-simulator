# Everything you walk and drive on, as true outlines.   python tools/pack_paving.py [processes]   -> data/pack/paving.tpk.gz
# The state's mapped impervious surfaces (streets, drives, car parks, sidewalks, plazas) become two clean, disjoint
# surfaces, asphalt and walk, their outlines made of straight lines and arcs (straighten.py), cut into 128 m cells so the
# ground painter only draws what its window shows, plus the kerb lines along streets and car parks, broken at driveways and
# crosswalks. The map is worked in blocks of cells, in parallel; the outlines in one piece, so they run on from block to block.
import glob, hashlib, json, os, pickle, re, sys, time
from multiprocessing import Pool
import numpy as np
import shapely
from shapely import union_all
from shapely.ops import substring
import osm, straighten
from campus import CORE, RAW
from packio import raster, tpk, write
from roadwidth import CAR, width as road_width

T = 128; U = 32; PAD = .4; BLOCK = 6; NC = 24  # cell size (m), units per metre, overlap of neighbouring cells (m), cells per block side, cells per map side
UNDER = 1.6  # how far paving runs on under a wall (m)
X0, Z0 = CORE['x0'] - 36, CORE['z0'] - 36     # 24 cells: 3072 m
WALKW = {'footway': 2.0, 'path': 1.8, 'pedestrian': 4.0, 'cycleway': 3.0, 'steps': 2.2}
M = dict(join_style='mitre', mitre_limit=2)
CAMPUS = shapely.box(-700, -1200, 700, 560)
SURVEY = MAPPED = ROADS = WALKS = BUILT = DEEP = None
MENDED = [  # what the survey could not see or has wrong, put right by hand (x, z): this goes over whatever it has there
    ('road', [(-229, 245.9), (-222, 249), (-226.8, 258.1), (-233.6, 254.6)]),        # High Street under the Art Gallery's bridge, and its two pavements
    ('walk', [(-232.3, 244.6), (-229, 245.9), (-233.6, 254.6), (-236.6, 252.9)]), ('walk', [(-222, 249), (-219.3, 250.6), (-223.9, 259.3), (-226.8, 258.1)]),
    ('walk', [(-51.9, 230.1), (-45.5, 232.6), (-49, 239.7), (-55.5, 237.4)]),        # Phelps Gate, from the arch to the kerb of College Street: counted as a drive
    ('walk', [(176.6, 445.2), (162.9, 468.8), (168, 471.6), (181.6, 448.1)]),             # Church Street, up to the front of the bank
    ('walk', [(-307.7, 258.6), (-319.2, 252.3), (-331.4, 274.8), (-319.9, 281.1)]),        # the sunken court beside the Center for British Art: counted as part of the car park behind it
    ('drive', [(-264.4, 447.2), (-262.1, 443), (-255.9, 446.5), (-258.1, 450.6)]),       # Louis' Lunch: its drive goes on behind the shop, and none of it has a kerb
    ('walk', [(-252.3, 451), (-248.9, 452.6), (-250, 454.7), (-253.4, 453.2)]), ('drive', [(-250.9, 451.4), (-245.2, 442.3), (-243.9, 443.1), (-248.2, 450.6), (-247.4, 451.8), (-238.6, 456.6), (-240.4, 460), (-249.9, 454.8), (-248.8, 452.6)]),
    ('drive', [(-357.5, 371.6), (-350.6, 375.3), (-350.9, 375.9), (-357.8, 372.2)]),       # La Casa: no kerb where the car park meets the pad behind the house
    ('walk', [(-390.2, 393.9), (-330.2, 426), (-335.1, 435.3), (-343.2, 431), (-340.4, 425.6), (-392.3, 397.9)]),  # 18 High Street stands where a car park was: its pavements,
    ('walk', [(-398.5, 389.3), (-390.8, 394.2), (-395, 395.5), (-403, 410), (-407, 406)]),                         # and the light lane beside it
    ('walk', [(-338.5, 392.5), (-338, 394), (-335.6, 395.2), (-328.2, 382.8), (-330, 381.2), (-334, 386.5), (-336, 388)]),  # the Native American Cultural Center: the kerb runs further out,
    ('walk', [(-329.2, 381.2), (-328.2, 381.9), (-328, 384.6), (-329.6, 384)]),                                             # and there is no gap to the house next door
    ('walk', [(3.0, -162.2), (36.3, -143.5), (41.4, -147.4), (43.6, -152.0), (39.1, -154.6), (39.3, -152.3), (41.3, -151.0), (40.1, -148.8), (39.0, -148.4), (8.3, -165.6), (5.6, -166.8)]),  # the way from High Street to Beinecke Plaza: stone from side to side,
    ('lawn', [(9.3, -173.0), (38.5, -156.6), (37.4, -154.7), (39.1, -154.6), (39.3, -152.3), (41.3, -151.0), (40.1, -148.8), (39.0, -148.4), (8.3, -165.6), (5.8, -166.7)]),  # and beside it a bed, a garden wall and a hedge: the survey calls them a walk
    ('lawn', [(-0.4, -163.8), (3.7, -161.6), (-26.4, -107.8), (-30.5, -110.1)]),            # the bed along Rose Walk runs up to the plaza's wall
    ('lawn', [(-27.3, -110.5), (-30.4, -110.1), (-30.6, -108.5), (-30.2, -106.8), (-29.3, -105.2), (-28.1, -103.8), (-26.7, -102.9), (-25, -102.5), (-22.5, -103), (-22.7, -104.4), (-27.3, -106.9)]),  # and round its corner to the steps
    # 'foot': the survey counts every wide surface as road, but these are for walking and have no kerb: the asphalt in here becomes a walk. Cut exactly where a street passes
    ('foot', [(8.9, -205.1), (11.2, -204.6), (21, -202.4), (23.1, -202), (23.1, -198.2), (-101.1, 33.9), (-105.9, 31.2), (-111, 28.8), (-114.7, 26.6)]),  # Rose Walk, once High Street
    ('foot', [(-32.1, -111), (-39.9, -97), (-141.2, -153.3), (-139.4, -157), (-137, -162.2), (-134.9, -167)]),  # Alexander Walk, once Wall Street: to York Street,
    ('foot', [(-32.2, -111), (104, -37.4), (102.3, -34.3), (96.9, -22.3), (96, -20), (92.5, -24.5), (-39.8, -97)]), ('foot', [(24, -66), (27.5, -82), (45, -82), (38, -66)]),  # to College Street, and up to the plaza
    ('foot', [(38.7, -63.9), (27.3, -70.1), (-44.7, 62.9), (-33.3, 69.1)]),                # flagstones along Cross Campus, from Elm Street
    ('foot', [(66.6, -536.8), (71.4, -529.8), (79, -529), (100, -522), (140, -521), (150, -527.5), (222.4, -524.5), (224.3, -540), (146, -556), (143, -568), (117, -568), (115, -546), (100, -541)]),  # Prospect Walk between Franklin and Murray
    ('foot', [(-313, -158), (-306, -151.5), (-262, -182), (-246, -183), (-245, -207), (-259, -209), (-264, -199), (-276, -187.5), (-298, -176), (-311, -166)]), ('foot', [(-210, -142), (-206, -131.5), (-180, -116), (-172.5, -126), (-205, -146)]),  # between Morse and Stiles, from Broadway to York Street
    ('foot', [(170.9, 16.2), (177.2, 19.7), (174.6, 23), (158.2, 50), (152.2, 52.4), (158.4, 41), (160.2, 36.4)]), ('foot', [(-50.6, 397.8), (-46.4, 400), (-69.4, 446.2), (-76, 442)]),  # two passages between houses
    ('foot', [(30.5, -607.5), (34, -600.4), (48.5, -605.3), (62.4, -611), (65.8, -617.2), (60, -616)]),  # from the canal trail to Murray College
    ('foot', [(431.5, -84.1), (454.9, -57.4), (460, -50.6), (465, -43.6), (474.4, -29), (479, -34.7), (473.5, -44), (471, -48), (468.8, -51.7), (434.1, -93.4)]),  # the canal trail's cutting between its two tunnels, at Whitney Avenue: its floor is concrete
    ('foot', [(249, -820), (249, -814), (262, -813), (273, -806), (275, -802.5), (283.2, -804), (284.3, -809.6), (286.8, -823.2), (288.8, -833.6), (283, -832.5), (276, -827), (262, -820.5)]),  # up to Osborn Memorial Laboratories
    ('drive', [(-332.03, 386.61), (-332.83, 386.35), (-333.47, 386.51), (-333.89, 386.94), (-337.15, 392.72), (-337.25, 393.45), (-337.04, 393.92), (-318.83, 404.2), (-319.41, 405.24), (-340.49, 393.34), (-333.26, 380.54), (-329.86, 382.46)]),  # the asphalt reaches the Native American Cultural Center's own curb
    ('drive', [(-238.4, 434.4), (-234.2, 436.5), (-236.9, 442.5), (-241.7, 439.4)]),  # the kiosk in the car park behind Louis' Lunch: the survey leaves a hole in the asphalt for it
    ('lawn', [(-444.2, 109.2), (-440.9, 110.4), (-440.2, 113.3), (-442.7, 112.2), (-443.9, 111.4)]),  # beds along the north side of the Afro-American House's garden, either side of the walk to the door there
    ('lawn', [(-439.8, 110.6), (-438.1, 114.4), (-435.8, 115.4), (-435.3, 113.6), (-434.9, 112.6)]),
    ('lawn', [(-443.6, 113.7), (-423.4, 122.6), (-423.6, 123.2), (-435.3, 118.7), (-445.2, 113.9)]),  # and the walk between them and its lawn, as wide as it is
    # 'flush': the surfaces stay as they are, only the kerbs in here are dropped, as where cars cross a sidewalk
    ('flush', [(-347.6, 400.4), (-340.9, 404.1), (-341.6, 408.2), (-349.2, 404.0)]),  # the way out of the yard between the Asian American and the Native American Cultural Center, onto Crown Street
]


def polys(g): return [p for p in shapely.get_parts(g if g.is_valid else shapely.make_valid(g)) if p.geom_type == 'Polygon' and p.area > .5]
def flat(gs): return [p for g in gs for p in polys(g)]
def holes(g, small): return [q for p in shapely.get_parts(g) if p.geom_type == 'Polygon' for r in p.interiors if (q := shapely.Polygon(r)).area < small]


def shape(f):  # one entry of the survey; 'm': several outlines with their holes in one list (most of the street network is one)
    rs = [np.asarray(r, float) for r in f['r'] if len(r) > 3]
    if not rs: return None
    if not f.get('m'): return shapely.make_valid(shapely.Polygon(rs[0], rs[1:]).simplify(.06, preserve_topology=False))  # (a corner every 30 cm along curves)
    turn = lambda r: (r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]).sum() > 0; join = lambda k: union_all([shapely.make_valid(shapely.Polygon(r)) for r in rs if turn(r) == k])
    return shapely.make_valid(join(True).difference(join(False)).simplify(.06, preserve_topology=False))


def walls():
    own = {i for f in glob.glob('src/landmarks/*.js') for m in re.findall(r'(?:gone|replaces) = \[([^\]]*)\]', open(f, encoding='utf-8').read()) for i in re.findall(r"'(\w+)'", m)}  # (built by hand, or gone)
    city = [(bool(own & {c[2] for c in b['cells']}), g) for b in pickle.load(open(f'{RAW}/city.pkl', 'rb')) for p in b['outline'] for g in polys(p)]; built, hand = (shapely.STRtree([g for h, g in city if h == k]) for k in (False, True))
    return built, shapely.STRtree(np.array(flat(p.buffer(-.2, **M) for p in built.geometries), object)), hand


def load():
    global SURVEY, MAPPED, ROADS, WALKS, BESIDE, DECKS, BUILT, DEEP, HAND; BUILT, DEEP, HAND = walls()
    kind, geo = [], []
    for f in json.load(open(f'{RAW}/paving.json', encoding='utf-8')):
        g = shape(f)
        if g is not None: kind.append(f['c']); geo.append(g)
    SURVEY = np.array(kind), np.array(geo, object)
    span = json.load(open(f'{RAW}/bridges.json')); WALKS = [shapely.Polygon(w).buffer(0) for d in span['decks'] for w in d['walks']]  # pavements on bridges, which the survey counts as road (tools/bridges.py)
    DECKS = [shapely.Polygon(d['outline']).buffer(0) for d in span['decks'] if d['kind'] < 2]                                     # a bridge is road from edge to edge, but for its pavements
    BESIDE = [shapely.Polygon(b).buffer(0) for b in span['beside']]  # the cutting right beside a bridge: what the survey has there is the bridge's own edge
    MAPPED, ROADS = [], []  # (kind, line or area, half width); (street, half width)
    for w in osm.WAYS.values():
        t = w.get('tags', {}); hw = t.get('highway')
        if hw in CAR and hw != 'service' and t.get('tunnel') in (None, 'no') and not t.get('bridge') and len(osm.line(w)) > 1: ROADS.append((shapely.LineString(osm.line(w)), road_width(t) / 2))
        if hw not in WALKW or t.get('indoor') == 'yes' or t.get('tunnel') == 'yes' or int(t.get('layer', '0') or 0) < 0: continue
        p = osm.line(w)
        if len(p) < 2: continue
        if t.get('footway') == 'crossing' or t.get('cycleway') == 'crossing': MAPPED.append(('cross', shapely.LineString(p), 1.9))
        elif t.get('area') == 'yes': g = osm.polygon(w); g is not None and MAPPED.append(('area', g, 0))
        else: MAPPED.append(('walk', shapely.LineString(p), WALKW[hw] / 2))


def block(at):
    bi, bj = at; x0, z0 = X0 + bi * T, Z0 + bj * T; S = BLOCK * T; near = shapely.box(x0 - 6, z0 - 6, x0 + S + 6, z0 + S + 6); kind, geo = SURVEY
    hit = shapely.intersects(geo, near); get = lambda *k: [shapely.intersection(g, near) for g in geo[hit & np.isin(kind, k)]]; join = lambda gs, r: union_all(flat(gs), grid_size=.02).buffer(r, **M)
    street = join(get('road', 'bridge'), .08); lots = join(get('parking', 'paved_sport_ground'), .08); drive = join(get('driveway'), .08)
    N = S + 12; seen = raster([g for g in (street, lots, drive) if not g.is_empty], N, x0 - 6, z0 - 6); new = []                # streets built since the survey
    for g, hw in ROADS:
        if not g.intersects(near): continue
        s = np.linspace(0, g.length, max(2, int(g.length) + 1)); i, j = (shapely.get_coordinates(shapely.line_interpolate_point(g, s)) - [x0 - 6, z0 - 6]).astype(int).T; bare = (i >= 0) & (j >= 0) & (i < N) & (j < N); bare[bare] = ~seen[j[bare], i[bare]]; e = np.flatnonzero(np.diff(np.r_[0, bare.astype(int), 0]))
        new += [substring(g, max(0, s[a] - 2), min(g.length, s[b - 1] + 2)).buffer(hw, cap_style='flat') for a, b in zip(e[::2], e[1::2]) if s[b - 1] - s[a] > 10]
    new += [d.intersection(near) for d in DECKS if d.intersects(near)]
    if new: street = union_all([street, *new], grid_size=.02)
    walks = [w for w in WALKS if w.intersects(near)]
    if walks: walks = union_all(walks).intersection(near); street = street.difference(walks.buffer(.08, **M)); lots, drive = lots.difference(walks), drive.difference(walks)
    mended = {k: union_all([g for q, r in MENDED if q == k and (g := shapely.Polygon(r)).intersects(near)] or [shapely.Polygon()]) for k in ('road', 'walk', 'drive', 'lawn', 'foot', 'flush')}
    turned = union_all([g.intersection(mended['foot']) for g in (street, lots, drive)], grid_size=.02); mended['walk'] = union_all([mended['walk'], turned], grid_size=.02)
    street, lots, drive = (g.difference(mended['walk']) for g in (union_all([street, mended['road']], grid_size=.02), lots, drive))
    if mended['drive']: street, lots, drive = street.difference(mended['drive']), lots.difference(mended['drive']), union_all([drive, mended['drive']], grid_size=.02)  # (tar without a kerb)
    asphalt = union_all([street, lots, drive], grid_size=.02).buffer(-.08, **M); asphalt = union_all([asphalt, *holes(asphalt, 2.5)], grid_size=.02)
    paved = union_all([join(get('sidewalk', 'pavement'), .3), mended['walk'].buffer(.1, **M)], grid_size=.02)  # (.3: reaches under the walls, no strip of lawn along a facade)
    if walks: paved = union_all([paved, walks], grid_size=.02)
    known = raster([asphalt, paved], N, x0 - 6, z0 - 6); extra, cross = [], []
    for what, g, hw in MAPPED:                                                        # mapped walks the survey has no surface for (new, or gravel under trees)
        if not g.intersects(near): continue
        if what == 'cross': cross.append(g.buffer(hw, cap_style='flat')); continue
        if what == 'area': extra.append(g.intersection(near)); continue
        s = np.linspace(0, g.length, max(2, int(g.length) + 1)); i, j = (shapely.get_coordinates(shapely.line_interpolate_point(g, s)) - [x0 - 6, z0 - 6]).astype(int).T; ok = (i >= 0) & (j >= 0) & (i < N) & (j < N)
        bare = ok & ~known[np.clip(j, 0, N - 1), np.clip(i, 0, N - 1)]
        if bare.sum() <= max(4, .35 * ok.sum()): continue
        e = np.flatnonzero(np.diff(np.r_[0, bare.astype(int), 0]))
        extra += [substring(g, max(0, s[a] - 1), min(g.length, s[b - 1] + 1)).buffer(hw, quad_segs=3) for a, b in zip(e[::2], e[1::2]) if s[b - 1] - s[a] > 2]
    paved = union_all(flat([paved, *extra]), grid_size=.02).difference(asphalt, grid_size=.02).buffer(-.12, **M).buffer(.12, **M).difference(asphalt, grid_size=.02)  # drops hair-thin leftovers
    solid = union_all([asphalt, paved], grid_size=.02); solid = union_all([solid.buffer(.45, **M).buffer(-.45, **M), *holes(solid, 2)], grid_size=.02)  # too small to be a lawn: a crack between walk and street, the thin tip of a wedge of grass, a hole of a metre or so
    paved = union_all(flat([paved, solid.difference(asphalt, grid_size=.02)]), grid_size=.02).difference(asphalt, grid_size=.02)
    low = [b for b in BESIDE if b.intersects(near)]
    if low: low = union_all(low); asphalt, paved = (union_all(flat([g]), grid_size=.02).difference(low, grid_size=.02) for g in (asphalt, paved))
    if mended['lawn']: asphalt, paved = (union_all(flat([g]), grid_size=.02).difference(mended['lawn'], grid_size=.02) for g in (asphalt, paved))  # (wins over every other piece)
    built = BUILT.geometries.take(BUILT.query(near)); inner = (x0 - .05, z0 - .05, x0 + S + .05, z0 + S + .05)
    if len(built):  # on under the walls: an outline that moves a little never opens a strip along a facade (a strip under half a metre is none). Drives only on campus
        built = union_all(built); whole = lambda *g: union_all(flat(g)); deep = built.buffer(-.3, **M); paved = whole(paved)
        def under(g, *more): touch = whole(built.intersection(g.buffer(.5, **M))); return whole(whole(g, touch, deep.intersection(touch.buffer(UNDER, **M)), *more).buffer(.25, **M).buffer(-.25, **M))
        if near.intersects(CAMPUS): asphalt = whole(under(whole(asphalt)).difference(paved, grid_size=.02))
        paved = under(paved, asphalt).difference(whole(asphalt), grid_size=.02)
    solid = union_all(flat([asphalt, paved]), grid_size=.02).buffer(.05, **M).buffer(-.05, **M)
    kerbed = union_all([street, lots]).buffer(.7, **M).difference(union_all([drive.buffer(.25, **M).difference(street.buffer(.1, **M)), *cross, turned.buffer(.6, **M), mended['flush']]))  # kerbs: the asphalt's outline where it is street or car park, not where a drive or a crosswalk meets it
    if low: kerbed = kerbed.difference(low.buffer(.5, **M))
    kerbed = kerbed.difference(union_all(HAND.geometries.take(HAND.query(near))).buffer(.35, **M))  # (nor along the wall of a landmark, whose measured outline is not among the built ones)
    return at, *(union_all(flat([shapely.clip_by_rect(g, *inner)])) for g in (asphalt, solid)), union_all(flat([shapely.clip_by_rect(kerbed, x0, z0, x0 + S, z0 + S)]))


def tidy(ring):  # a clean outline; and what lies under a building nobody sees, so a few lines do
    c = straighten.clean(ring); at = np.full(len(c), -1); i, b = DEEP.query(shapely.points(c), predicate='intersects'); at[i] = b; cut = np.flatnonzero(np.diff(at)) + 1; keep = []
    for r, b in zip(np.split(c, cut), np.split(at, cut)): keep.append(shapely.get_coordinates(shapely.LineString(r).simplify(UNDER - .4)) if b[0] >= 0 and len(r) > 2 else r)
    c = np.concatenate(keep); return c if len(c) > 3 else np.concatenate([c, c[:1]])


def straight(g, pool, done):  # every outline of an area made of lines and arcs
    P = polys(g); rings = [shapely.get_coordinates(r) for p in P for r in (p.exterior, *p.interiors)]; I, B = DEEP.query([shapely.box(*r.min(0) - 3, *r.max(0) + 3) for r in rings]); o = np.lexsort((B, I)); near = np.split(done.deep[B[o]], np.searchsorted(I[o], np.arange(1, len(rings)))); C = done(pool, tidy, rings, [(r.tobytes(), b.tobytes()) for r, b in zip(rings, near)], [-len(r) for r in rings])  # (near: the buildings about a ring)
    out, k = [], 0
    for p in P:
        n = 1 + len(p.interiors); a, *h = (shapely.make_valid(shapely.Polygon(r)) for r in C[k:k + n]); k += n; out.append(a.difference(union_all(flat(h)), grid_size=.02) if h else a)
    return union_all(flat(out), grid_size=.02)


def finish(job):  # one block again, from the clean outlines: the two surfaces, cut into cells, and the kerbs
    (bi, bj), asphalt, solid, kerbed = job; x0, z0 = X0 + bi * T, Z0 + bj * T; S = BLOCK * T; cells, kerbs, km = {}, {}, 0
    paved = union_all(flat([solid.difference(asphalt, grid_size=.02)])).buffer(-.35, **M).buffer(.35, **M)  # (what is thinner than 70 cm is where both outlines were meant to be one: the far side of a strip of grass along a street)
    paved = union_all(flat([asphalt, paved]), grid_size=.02).buffer(.3, **M).buffer(-.3, **M).difference(asphalt, grid_size=.02)          # and what is left of such a strip where it runs out is none
    A = [p for p in flat([asphalt]) if p.area > 6]; W = [p for p in flat([paved]) if p.area > 3]
    if not A and not W: return cells, kerbs, (0, 0, 0)
    C = shapely.coverage_simplify(shapely.coverage_clean(np.array(A + W, object), gap_width=.15), .2 if CAMPUS.intersects(shapely.box(x0, z0, x0 + S, z0 + S)) else .35); A, W = flat(C[:len(A)]), flat(C[len(A):]); inner = shapely.box(x0, z0, x0 + S, z0 + S)
    rects = [(i, j, X0 + i * T, Z0 + j * T) for i in range(bi, bi + BLOCK) for j in range(bj, bj + BLOCK)]
    for cls, G in ((1, A), (0, W)):
        for p in G:
            a, b, c, d = p.bounds
            for i, j, x, z in rects:
                if a < x + T + PAD and c > x - PAD and b < z + T + PAD and d > z - PAD:
                    for q in polys(shapely.clip_by_rect(p, x - PAD, z - PAD, x + T + PAD, z + T + PAD)): cells.setdefault((i, j), []).append((cls, q))
    asp = union_all(A) if A else shapely.Polygon(); shapely.prepare(asp); edge = shapely.boundary(asp).intersection(kerbed).intersection(inner); lines = [L for L in shapely.get_parts(edge) if L.geom_type == 'LineString' and L.length > 1e-6]
    for L in shapely.get_parts(shapely.line_merge(shapely.MultiLineString(lines))) if lines else []:
        if L.length < .8: continue
        m = L.interpolate(L.length / 2); e = L.interpolate(L.length / 2 + .05); dx, dz = e.x - m.x, e.y - m.y; l = np.hypot(dx, dz) or 1; km += L.length / 1000
        if not asp.contains(shapely.Point(m.x - dz / l * .25, m.y + dx / l * .25)): L = shapely.reverse(L)       # the road on the +90 degree side
        for i, j, x, z in rects:
            for q in shapely.get_parts(shapely.clip_by_rect(L, x, z, x + T, z + T)):
                if q.geom_type == 'LineString' and q.length > .4: kerbs.setdefault((i, j), []).append(shapely.get_coordinates(q))
    area = lambda G: sum(p.intersection(inner).area for p in G) / 1e4
    return cells, kerbs, (area(A), area(W), km)


class Done:  # what earlier runs worked out, by what went into it: after a correction by hand only what it touches is worked out again (minutes, else)
    def __init__(self):
        here = os.path.dirname(os.path.abspath(__file__)); text = ''.join(open(f'{here}/{n}.py', encoding='utf-8').read() for n in ('pack_paving', 'straighten', 'roadwidth', 'osm', 'packio', 'campus')); self.code = re.sub(r'\nMENDED = \[.*?\n\]\n', '', text, flags=re.S).encode() + repr([(n, os.path.getsize(f'{RAW}/{n}.json'), os.path.getmtime(f'{RAW}/{n}.json')) for n in ('paving', 'bridges', 'osm-main')]).encode()
        self.file = f'{RAW}/paving-done.pkl'; self.had = pickle.load(open(self.file, 'rb')) if os.path.exists(self.file) else {}; self.got = {}; self.deep = np.array([int.from_bytes(hashlib.blake2b(w, digest_size=8).digest(), 'little') for w in shapely.to_wkb(DEEP.geometries)], np.uint64)

    def __call__(self, pool, f, jobs, stamps, order=None):
        keys = [hashlib.blake2b(b'|'.join([self.code, f.__name__.encode(), *(w if isinstance(w, bytes) else repr(w).encode() for w in s)]), digest_size=16).digest() for s in stamps]; todo = [i for i in (np.argsort(order) if order else range(len(jobs))) if keys[i] not in self.had]
        for i, r in zip(todo, pool.imap(f, [jobs[i] for i in todo])): self.had[keys[i]] = r
        self.got |= {k: self.had[k] for k in keys}; print(f'      {f.__name__}: {len(todo)} of {len(jobs)} anew', flush=True); return [self.had[k] for k in keys]

    def save(self): pickle.dump(self.got, open(self.file, 'wb'))


def main():
    global BUILT, DEEP
    t0 = time.time(); BUILT, DEEP, _ = walls(); done = Done(); wkb = lambda *g: shapely.to_wkb(np.array(g, object)).tolist()
    with Pool(int(sys.argv[1]) if len(sys.argv) > 1 else 8, load) as pool:
        say = lambda *a: print(f'{time.time() - t0:4.0f} s:', *a, flush=True); blocks = [(i, j) for i in range(0, NC, BLOCK) for j in range(0, NC, BLOCK)]
        def into(b): x, z = X0 + b[0] * T, Z0 + b[1] * T; q = shapely.box(x - 6, z - 6, x + BLOCK * T + 6, z + BLOCK * T + 6); return b, [m for m in MENDED if shapely.Polygon(m[1]).intersects(q)], b''.join(wkb(*BUILT.geometries.take(np.sort(BUILT.query(q)))))
        got = {g[0]: g[1:] for g in done(pool, block, blocks, [into(b) for b in blocks])}; say('surfaces')
        asphalt, solid = (union_all(flat(g[k] for g in got.values()), grid_size=.02) for k in (0, 1)); n0 = shapely.get_num_coordinates(asphalt) + shapely.get_num_coordinates(solid); asphalt = straight(union_all([p for p in polys(asphalt) if p.area > 15]), pool, done); solid = straight(solid, pool, done); say('outlines')
        A, S = np.array(polys(asphalt), object), np.array(polys(solid), object); near = lambda G, i, j: union_all(flat([shapely.clip_by_rect(G, X0 + i * T - 6, Z0 + j * T - 6, X0 + (i + BLOCK) * T + 6, Z0 + (j + BLOCK) * T + 6)][0]))
        cells, kerbs, tot = {}, {}, np.zeros(3)
        jobs = [(b, near(A, *b), near(S, *b), got[b][2]) for b in blocks]
        for c, k, s in done(pool, finish, jobs, [(b, *wkb(*g)) for b, *g in jobs]): cells |= c; kerbs |= k; tot += s
        done.save(); say('cells')
    keys = sorted(set(cells) | set(kerbs)); ck, cn, kn, pc, pr, rl, kl, dx, dz = [], [], [], [], [], [], [], [], []
    def pts(r, i, j, closed):
        q = np.round((np.asarray(r)[:-1 if closed else None] - [X0 + i * T, Z0 + j * T]) * U).astype(int); q = q[np.r_[True, np.abs(np.diff(q, axis=0)).sum(1) > 0]]
        D = np.diff(q, axis=0, prepend=[[0, 0]]); dx.extend(D[:, 0]); dz.extend(D[:, 1]); return len(q)
    for (i, j) in keys:
        ck += [i, j]; cn.append(len(cells.get((i, j), []))); kn.append(len(kerbs.get((i, j), [])))
        for cls, p in cells.get((i, j), []):
            pc.append(cls); pr.append(1 + len(p.interiors))
            for r in (p.exterior, *p.interiors): rl.append(pts(r.coords, i, j, True))
        for r in kerbs.get((i, j), []): kl.append(pts(r, i, j, False))
    write('paving.tpk.gz', tpk({'x0': X0, 'z0': Z0, 't': T, 'u': U}, [('ck', ck, 'u8'), ('cn', cn, 'u16'), ('kn', kn, 'u16'), ('pc', pc, 'u8'), ('pr', pr, 'u16'), ('rl', rl, 'u16'), ('kl', kl, 'u16'), ('dx', dx, 'i16'), ('dz', dz, 'i16')]))
    pickle.dump({k: [(c, shapely.to_wkb(p)) for c, p in v] for k, v in cells.items()}, open(f'{RAW}/paved.pkl', 'wb'))
    print(f'{len(keys)} cells, {len(pc)} polygons, {len(kl)} kerb runs, {n0} -> {len(dx)} corners; asphalt {tot[0]:.0f} ha, walks {tot[1]:.0f} ha, kerb {tot[2]:.0f} km; {time.time() - t0:.0f} s')


if __name__ == '__main__': main()
