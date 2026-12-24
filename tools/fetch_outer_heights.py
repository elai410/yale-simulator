# Surface and bare ground every 4 m over the wider area (campus.py OUTER): roof heights and tree crowns out to the ridges.
#   python tools/fetch_outer_heights.py [dsm|dtm]   -> data/raw/dsm_outer4.npy, dtm_outer4.npy   (float32 metres NAVD88, rows run north to south)
import os, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from campus import OUTER, RAW
from fetch_terrain import grid
n = (OUTER['nx'] - 1) * 4 + 1
for name in sys.argv[1:] or ['dsm', 'dtm']:
    t = time.time(); a, size = grid({'dsm': 'MaxSurfaceHeight_2023', 'dtm': 'Statewide2023'}[name], OUTER['x0'], OUTER['z0'], n, n, 4, 545)
    np.save(f'{RAW}/{name}_outer4.npy', a.astype(np.float32)); print(name, a.shape, f'{np.nanmin(a):.1f}..{np.nanmax(a):.1f}', f'{np.isnan(a).mean():.2%} empty', f'{size/1e6:.1f} MB {time.time()-t:.0f} s', flush=True)
