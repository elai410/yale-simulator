# Every tree the height scan can see: the canopy (highest surface minus bare ground, buildings masked out), one entry per
# crown.   python tools/pack_trees.py   -> data/raw/trees.npy [x, z, height, crown radius], for tools/place.mjs
import json, pickle, time
import numpy as np
import shapely
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import osm
from campus import CORE, RAW
from packio import ground, raster


def main():
    t0 = time.time(); S = np.load(f'{RAW}/dsm_core.npy').astype(np.float32); n = S.shape[0]; x = CORE['x0'] + np.arange(n); z = CORE['z0'] + np.arange(n)
    G = ground(*np.meshgrid(x, z)).astype(np.float32); H = np.clip(S - G, 0, 45)
    city = pickle.load(open(f'{RAW}/city.pkl', 'rb')); solid = [p for b in city for p in b['outline']] + [g for _, _, g in osm.buildings()]
    B = nd.binary_dilation(raster(solid, n, CORE['x0'], CORE['z0']), iterations=1)
    deck = [shapely.LineString(osm.line(w)).buffer(9) for w in osm.WAYS.values() if (w.get('tags', {}).get('bridge') or w.get('tags', {}).get('highway', '').startswith('motorway')) and len(osm.line(w)) > 1]
    span = json.load(open(f'{RAW}/bridges.json')); deck += [shapely.Polygon(d['outline']).buffer(1) for d in span['decks']] + [shapely.Polygon(b).buffer(2.5) for b in span['beds']]  # (tools/bridges.py: over the tracks stand gantries and wires, not trees)
    B |= raster(deck, n, CORE['x0'], CORE['z0']); H[B] = 0
    H = nd.grey_opening(H, size=(2, 2)); F = nd.gaussian_filter(H, .9); up = H > 3.2                                       # wires and lamp posts are thinner than two cells
    lab, k = nd.label(up); size = np.bincount(lab.ravel()); up &= size[lab] >= 7
    peak = np.zeros_like(up)
    for lo, hi, r in ((3.2, 8, 2), (8, 14, 3), (14, 20, 4), (20, 50, 5)):
        fp = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r + .3; m = nd.maximum_filter(F, footprint=fp); peak |= (F >= m - 1e-6) & (F > lo * .8) & (H > lo) & (H <= hi) & up
    pl, pk = nd.label(peak, np.ones((3, 3))); c = np.array(nd.center_of_mass(peak, pl, np.arange(1, pk + 1))); h = nd.maximum(H, pl, np.arange(1, pk + 1))
    o = np.argsort(-h); c, h = c[o], h[o]; tree = cKDTree(c); keep = np.ones(len(c), bool); pred = 1.3 + .13 * h             # crowns too close to a taller one are its own bumps
    for i, near in enumerate(tree.query_ball_point(c, pred * .75)):
        if keep[i]: keep[[k for k in near if k > i]] = False
    c, h, pred = c[keep], h[keep], pred[keep]; tree = cKDTree(c); jj, ii = np.nonzero(up); d, q = tree.query(np.c_[jj, ii], k=5, workers=-1); s = d / pred[np.minimum(q, len(c) - 1)]; best = np.argmin(s, 1)
    a = np.arange(len(jj)); who = q[a, best]; ok = (d[a, best] < 1.9 * pred[who]) & (H[jj, ii] > .35 * h[who]); area = np.bincount(who[ok], minlength=len(c))
    cr = np.clip(np.sqrt(area / np.pi), 0, 9); good = (area >= 5) & ~((h > 14) & (cr < .1 * h)); c, h, cr = c[good], h[good], cr[good]  # (tall and thin: the edge of a tower, not a tree)
    X = np.round(c[:, 1] + CORE['x0']).astype(int); Z = np.round(c[:, 0] + CORE['z0']).astype(int)
    Hh = np.round(h * 10).astype(int); C = np.round(cr * 10).astype(int); o = np.lexsort((X, Hh)); X, Z, Hh, C = X[o], Z[o], Hh[o], C[o]
    np.save(f'{RAW}/trees.npy', np.c_[X, Z, Hh / 10, C / 10])
    print(f'{len(X)} trees; height median {np.median(Hh) / 10:.1f} m, 90% {np.percentile(Hh, 90) / 10:.1f}; crown radius median {np.median(C) / 10:.1f}; canopy {up.mean() * 100:.0f}% of the ground; {time.time() - t0:.0f} s')
    mapped = np.array([osm.NODES[e['id']] for e in osm.ELEMENTS if e['type'] == 'node' and e.get('tags', {}).get('natural') == 'tree']); d, _ = cKDTree(np.c_[X, Z]).query(mapped)
    print('mapped trees with a scanned one within 2 / 3 / 4 / 6 m:', *(f'{(d < r).mean() * 100:.0f}%' for r in (2, 3, 4, 6)))


if __name__ == '__main__': main()
