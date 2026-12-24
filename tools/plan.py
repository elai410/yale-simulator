# A measured building, drawn in its own axes, for modelling a landmark on it (src/landmarks/*.js).
#   python tools/plan.py w114134159 [more ids] [--deg 30] [--at x,z,radius] [--out plan.png]
# Prints the frame line to paste into the module and every roof with its height above the building's ground, and draws them. In the
# picture x runs right and z down, as in the frame; the numbers on the roofs are heights in metres (low-high where a roof slopes).
import argparse, json, os, subprocess, sys
import numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection

ap = argparse.ArgumentParser(); ap.add_argument('ids', nargs='*'); ap.add_argument('--deg', type=float); ap.add_argument('--at'); ap.add_argument('--out', default='plan.png'); ap.add_argument('--min', type=float, default=0, help='only roofs higher than this')
a = ap.parse_args(); at = [float(v) for v in a.at.split(',')] if a.at else None
D = json.loads(subprocess.run(['node', os.path.join(os.path.dirname(__file__), 'plan.mjs'), json.dumps({'ids': a.ids, 'at': at})], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
if not D['cells']: sys.exit('nothing there: ' + ', '.join(a.ids))
own = [b for b in D['buildings'] if not a.ids or b['id'] in a.ids]; g = own[0]['g'] if own else 0
walls = [np.array(r) for b in own for r in b['rings']] or [np.array(c['r'])[:, [0, 2]] for c in D['cells']]
s = c = 0.0  # the walls' main direction: lengths added up with their angles times four
for r in walls:
    d = np.roll(r, -1, 0) - r; L = np.hypot(*d.T); t = np.arctan2(-d[:, 1], d[:, 0]) * 4; s += (L * np.sin(t)).sum(); c += (L * np.cos(t)).sum()
deg = a.deg if a.deg is not None else np.degrees(np.arctan2(s, c) / 4); th = np.radians(deg); C, S = np.cos(th), np.sin(th)
loc = lambda x, z: np.stack([(x - cx) * C - (z - cz) * S, (x - cx) * S + (z - cz) * C], -1)
cx = cz = 0.0; q = np.concatenate([loc(r[:, 0], r[:, 1]) for r in walls]) if at is None else np.array([loc(np.array([at[0]]), np.array([at[1]]))[0]])
m = (q.min(0) + q.max(0)) / 2; cx, cz = m[0] * C + m[1] * S, -m[0] * S + m[1] * C
size = q.max(0) - q.min(0)
print(', '.join(f"{b['id']} {b['n'] or ''} (ground {b['g']}, highest {b['h']})" for b in own))
print(f"const f = k.at({cx:.2f}, {cz:.2f}, {deg:.2f}, {g});   // {size[0]:.1f} m along x, {size[1]:.1f} m along z; the land here is at {D['land']:.2f}")
for b in own:
    for r in b['rings']: r = np.array(r); print('outline', b['id'], ' '.join(f'[{x:.1f}, {z:.1f}]' for x, z in loc(r[:, 0], r[:, 1])))
fig, ax = plt.subplots(figsize=(15, 15)); P, H = [], []
for i, k in enumerate(D['cells']):
    r = np.array(k['r']); p = loc(r[:, 0], r[:, 2]); y = r[:, 1] - g; P.append(p); H.append(y.mean()); A = abs(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1))) / 2
    if y.max() < a.min or A < 3: continue
    lab = f'{y.min():.1f}' if np.ptp(y) < .3 else f'{y.min():.1f}-{y.max():.1f}'; mid = p.mean(0)
    if at is None or np.hypot(*mid) < at[2]: ax.text(*mid, lab, ha='center', va='center', fontsize=8); print(f'roof {lab} m, {A:.0f} m2:', ' '.join(f'[{x:.1f},{z:.1f}{"" if np.ptp(y) < .3 else f" @{v:.1f}"}]' for (x, z), v in zip(p, y)))
for x, z, dx, dz, l, w, y0, y1, yr in D['feats']:
    p = loc(np.array([x]), np.array([z]))[0]; u = np.array([dx * C - dz * S, dx * S + dz * C]); v = np.array([-u[1], u[0]]); P.append(np.array([p - u * l - v * w, p + u * l - v * w, p + u * l + v * w, p - u * l + v * w])); H.append(yr - g)
    if at is None: print(f'on the roof at [{p[0]:.1f}, {p[1]:.1f}]: {2 * l:.1f} x {2 * w:.1f} m, from {y0 - g:.1f} to {y1 - g:.1f}' + (f', ridge {yr - g:.1f}' if yr > y1 + .05 else ''))
ax.add_collection(PolyCollection(P, array=np.array(H), cmap='terrain', edgecolors='k', linewidths=.6, alpha=.85))
R = at[2] if at else None; ax.set_xlim(*((-R, R) if R else (q[:, 0].min() - m[0] - 3, q[:, 0].max() - m[0] + 3))); ax.set_ylim(*((R, -R) if R else (q[:, 1].max() - m[1] + 3, q[:, 1].min() - m[1] - 3)))
ax.set_aspect('equal'); ax.grid(alpha=.35); ax.set_xlabel('x (right)'); ax.set_ylabel('z (towards you)'); north = np.array([S, -C]); ax.annotate('N', xy=(.95, .95), xycoords='axes fraction', xytext=(.95 - north[0] * .05, .95 + north[1] * .05), textcoords='axes fraction', arrowprops={'arrowstyle': '->', 'lw': 2}, fontsize=14)
plt.tight_layout(); plt.savefig(a.out, dpi=70); print('drawn in', a.out)
