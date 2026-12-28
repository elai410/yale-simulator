// 268 York Street, the corner shop of brick and pale stone at Elm and York, off photographs of 15 July 2023 (Elm Street), August 2021 and
// 18 September 2012 (York Street). Roof and walls behind are the survey's; the two street fronts hang a hand before them. The names on
// the awnings are left out.
import { downpipe } from './college-parts.js';
import { pane, slab, stuff } from './arts-parts.js';

export const name = '268 York Street';

export function build(k) {
  k.home(-240, -20);
  const F = k.F, OUT = [0, 0, 1], paint = (c, o) => stuff(k, c, o), glazed = (frame, glass) => stuff(k, frame, { glass, win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0 } });
  const brick = paint('#985645', { mat: 'brick' }), stone = paint('#d6c7a8'), slate = paint('#7b8180'), navy = paint('#26336a'), dark = glazed('#2b2523', '#4b565e'), lead = glazed('#6f7470', '#55616b'), teal = glazed('#6d9a8c', '#55616b');
  const along = (L, R) => k.at(L[0], L[1], Math.atan2(L[1] - R[1], R[0] - L[0]) * 180 / Math.PI, 1.9), Z = 0.18;
  const quad = (f, p, s, flags = F.PLAIN, out = OUT) => f.face(p, s, { flags, out });
  // a mullioned window in a stone frame, its quoins biting into the brick
  const light = (f, x, y, w, h, cols, rows) => { const n = f.near; slab(n, x - w / 2 - 0.2, x + w / 2 + 0.2, y - 0.2, y + h + 0.24, Z, 0.06, stone); for (let i = 0; i < Math.round(h / 0.44); i += 2) slab(n, x - w / 2 - 0.4, x + w / 2 + 0.4, y + i * 0.44 - 0.05, y + i * 0.44 + 0.3, Z, 0.045, stone); pane(n, x, y, Z + 0.06, w, h, lead, { cols, rows, proud: 0.02 }); };
  const awning = (f, a, b, y0, y1, reach) => { const z = Z + 0.05, q = z + reach; quad(f, [[a, y0, q], [b, y0, q], [b, y1, z], [a, y1, z]], navy, F.PLAIN, [0, 1, 0.5]); quad(f, [[a, y0 - 0.16, q], [b, y0 - 0.16, q], [b, y0, q], [a, y0, q]], navy); quad(f.near, [[a, y0 - 0.16, q], [b, y0 - 0.16, q], [b, y1 - 0.05, z], [a, y1 - 0.05, z]], navy, F.PLAIN, [0, -1, -0.5]);
    for (const [x, t] of [[a, -1], [b, 1]]) quad(f, [[x, y0 - 0.16, q], [x, y0, q], [x, y1, z]], navy, F.PLAIN, [t, 0, 0]); };
  // the ground floor: brick piers striped with stone, a granite-like foot, a stone cornice; `open`: where the shop windows are
  const ground = (f, L, open) => { let x = 0; for (const [a, b] of [...open, [L, L]]) { if (a - x > 0.05) for (let i = 0; i < 4; i++) slab(f, x, a, 0.95 + i * 0.62, 1.2 + i * 0.62, Z, 0.03, stone); x = b; }
    slab(f, 0, L, -1.5, 0.7, Z, 0.06, stone); slab(f, 0, L, 3.35, 3.6, Z, 0.06, stone); slab(f, 0, L, 3.6, 3.85, Z, 0.2, stone); };

  // ---- Elm Street
  { const L = 16.88, f = along([-232.66, -19.52], [-247.72, -27.16]), n = f.near; f.wall([0, Z], [L, Z], -1.5, [9.3, 9.75], brick, { plain: true });
    const shop = [[1.3, 2.9], [4.3, 5.9], [7.15, 8.85], [9.95, 11.65], [13, 16.3]]; ground(f, L, shop);
    shop.forEach(([a, b], i) => { pane(f, (a + b) / 2, i < 4 ? 0.7 : 0.1, Z + 0.06, b - a, i < 4 ? 2.6 : 3.2, dark, { cols: i < 4 ? 1 : 3, proud: 0.02 }); awning(f, a - 0.1, b + 0.1, 2.4, 3.35, 0.95); });
    for (const [x, w, c] of [[2.1, 1.3, 2], [5.1, 2, 3], [8, 2, 3], [10.8, 2, 3], [14.6, 2, 3]]) { light(f, x, 4.3, w, 1.65, c, 2); light(f, x, 7.2, w, 1.35, c, 1); }
    for (const x of [3.9, 8.3, 12.9]) { const g = f.at(x, 0, 0, x / L * 0.65); g.box(0, -1.6, 2, 2.2, 9.9, 11.35, slate, { plain: true, top: false }); pane(g, 0, 10.2, -0.5, 1.7, 1.05, teal, { cols: 3, proud: 0.03 }); // the dormers, hipped
      const e = [[-1.15, 11.3, -0.35], [1.15, 11.3, -0.35], [1.15, 11.3, -2.7], [-1.15, 11.3, -2.7]], T = [0, 12.6, -1.5], B = [0, 12.6, -3]; quad(g, [e[0], e[1], T], slate, F.ROOF, [0, 1, 1]); quad(g, [e[1], e[2], B, T], slate, F.ROOF, [1, 1, 0]); quad(g, [e[3], e[0], T, B], slate, F.ROOF, [-1, 1, 0]); }
    quad(f, [[0, 9.12, 0.3], [L, 9.72, 0.3], [L, 14.8, -3.3], [0, 15.32, -4.4]], paint('#7b8180', { roofMat: 'slate' }), F.ROOF, [0, 1, 1]); // slate over the survey's roof on this side
    for (const [x, y, e] of [[0.1, 0, [-4.36, 15.2]], [L - 0.1, 0.45, [-3.3, 14.75]]]) { const p = [[Z + 0.1, 9.35 + y], e]; for (const [t, X] of [[-1, x - 0.2], [1, x + 0.2]]) quad(f, [[X, p[0][1] - 0.35, p[0][0]], [X, p[0][1] + 0.25, p[0][0]], [X, p[1][1] + 0.25, p[1][0]], [X, p[1][1] - 0.35, p[1][0]]], stone, F.TRIM, [t, 0, 0]); // the copings of the two gables
      quad(f, [[x - 0.2, p[0][1] + 0.25, p[0][0]], [x + 0.2, p[0][1] + 0.25, p[0][0]], [x + 0.2, p[1][1] + 0.25, p[1][0]], [x - 0.2, p[1][1] + 0.25, p[1][0]]], stone, F.TRIM, [0, 1, 1]); n.box(x, Z - 0.1, 0.5, 0.5, 8.7 + y, 9.75 + y, stone, { flags: F.TRIM }); }
    n.pinnacle(0.1, -4.36, 15.4, 0.3, 1.1, stone); n.box(L / 2, Z + 0.08, L - 0.6, 0.16, 9.2, 9.36, paint('#56635d'), { flags: F.TRIM }); downpipe(f.at(L - 0.7, Z), 0, 0, 3.9, 9.3); }

  // ---- York Street: the gable
  { const L = 8.7, f = along([-236.61, -11.77], [-232.66, -19.52]), n = f.near, M = L / 2; quad(f, [[0, -1.5, Z], [L, -1.5, Z], [L, 9.4, Z], [M, 15.2, Z], [0, 9.8, Z]], brick, 0);
    ground(f, L, [[1.1, 3], [4.2, 7.3]]); pane(f, 5.75, 0.9, Z + 0.06, 3.1, 2.4, dark, { cols: 1, proud: 0.02 }); awning(f, 4.1, 7.4, 2.4, 3.35, 0.95);
    slab(n, 0.85, 3.25, 0, 3.3, Z, 0.05, stone); n.open(2.05, 0.05, Z + 0.06, 1.7, 3, dark, { rise: 0.85, m: 0.12 });
    for (const x of [2.2, 6]) { light(f, x, 4.3, 1.35, 1.65, 2, 2); light(f, x, 7.2, 1.35, 1.35, 2, 1); }
    n.open(M, 10.2, Z, 1.5, 2.3, lead, { rise: 0.75, m: 0.24, proud: 0.09 }); for (const y of [10.4, 11.5]) for (const t of [-1, 1]) { const e = (15.2 - y - 0.4) / (15.2 - 9.6) * M; slab(n, Math.min(M + t * 1.05, M + t * e), Math.max(M + t * 1.05, M + t * e), y, y + 0.25, Z, 0.03, stone); }
    for (const [x, y] of [[0, 9.8], [L, 9.4]]) quad(n, [[x, y - 0.3, Z + 0.06], [M, 14.9, Z + 0.06], [M, 15.4, Z + 0.06], [x, y + 0.2, Z + 0.06]], stone, F.TRIM); }
}
