// 205 Park Street, a gabled brick building south of the drive beside the Afro-American Cultural Center: a coped gable to the street with stone windows in lead, a slope of slate at its left and, set
// back on the drive, a lower block with the door. After Google Street View, August 2024; outline and roofs are the survey's. A tree hides the middle of the ground floor, and no picture shows the south
// and east walls: they stay plain.
import { block } from './college-parts.js';
import { pane, slab, stuff } from './arts-parts.js';

export const name = '205 Park Street';
const BRICK = '#96594b', LIME = '#c9bda6';
export const styles = { w224889709: ['georgian', { wall: BRICK, mat: 'brick', trim: '#6b6f73', roof: '#7b8088', roofMat: 'slate', door: 0, base: null, cornice: null, parapet: 0, eave: 0.12, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }] };

export function build(k) {
  k.home(-478, 137); const F = k.F, OUT = [0, 0, 1], paint = (c, o) => stuff(k, c, o), stone = paint(LIME), brick = paint(BRICK, { mat: 'brick' }), iron = paint('#2b2d30'), dark = paint('#4a3a33'), grey = paint('#a7a297'), pale = paint('#cfc9b8'), lead = stuff(k, '#2f353b', { glass: '#47525d', win: { type: 'punched', w: 1, h: 1, sp: 1, sill: 0 } });
  const o = k.at(-467.43, 141.94, -27.24, 1.4), f = o.at(-11.83, 0, -91), n = f.near, quad = (g, P, s, out = OUT) => g.face(P, s, { flags: F.PLAIN, out }), R = (g, x0, x1, y0, y1, z, s) => quad(g, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s); // f: x along the street from the drive southwards, z towards it
  // A stone window: its lights from left to right, its tiers from the bottom up; long and short stones at its sides
  const win = (g, x, w, tiers, lights = 1, { m = 0.2, bar = 0.13, z = 0.05 } = {}) => { const q = g.near, y0 = tiers[0][0], y1 = tiers.at(-1)[1], a = x - w / 2, l = (w - bar * (lights - 1)) / lights, h = (y1 - y0 + 2 * m) / 5; R(g, a - m, a + w + m, y0 - m, y1 + m, z, stone);
    for (const i of [0, 2, 4]) for (const t of [-1, 1]) { const e = t < 0 ? a - m : a + w + m; R(q, Math.min(e, e + t * 0.14), Math.max(e, e + t * 0.14), y0 - m + i * h, y0 - m + (i + 1) * h, z, stone); }
    for (const [lo, hi] of tiers) for (let i = 0; i < lights; i++) pane(g, a + i * (l + bar) + l / 2, lo, z, l, hi - lo, lead, { proud: 0.03 }); slab(q, a - m, a + w + m, y0 - m, y0 - 0.04, z, 0.07, stone); };

  // ---- the front on Park Street
  win(f, 3.05, 0.42, [[8.3, 9.45]], 1, { m: 0.26 }); win(f, 3.05, 2.4, [[4.45, 5.85], [5.98, 6.65]], 4, { m: 0.26 }); win(f, 4.1, 2.15, [[1.1, 2.95]], 3, { m: 0.3 }); win(f, -2.12, 0.55, [[4.45, 5.95]], 1, { m: 0.24 });
  slab(n, 1.7, 5.5, 3.72, 3.86, 0.03, 0.06, brick); R(n, -3.95, -2.75, -0.35, 0.15, 0.06, stone); block(n, 5.62, 0.12, 0.1, 0.1, -1, 3.6, iron, 'flr'); block(n, -0.45, 0.12, 0.1, 0.1, -1, 7, iron, 'flr');
  for (const [a, b] of [[[-0.5, 7.25], [3.1, 11.75]], [[7.72, 6.35], [3.1, 11.75]]]) { const P = (p, y, z) => [p[0], p[1] + y, z], t = Math.sign(a[0] - b[0]); quad(f, [P(a, 0, 0.14), P(b, 0, 0.14), P(b, 0.24, 0.14), P(a, 0.24, 0.14)], stone); quad(f, [P(a, 0.24, 0.14), P(b, 0.24, 0.14), P(b, 0.24, -0.3), P(a, 0.24, -0.3)], stone, [t, 1, 0]); quad(n, [P(a, 0, 0.14), P(b, 0, 0.14), P(b, 0, 0), P(a, 0, 0)], stone, [-t, -1, 0]); }

  // ---- the end towards the drive: a coped gable, two windows seen aslant; the lower block behind it with the door in its stone frame, steps and a lift beside them
  { const e = o.at(-8.3, -4.05, 180); for (const y of [[4.3, 5.7], [1.2, 2.6]]) win(e, 1.7, 0.95, [y], 2, { m: 0.2 }); for (const t of [-1, 1]) { const a = [t * 3.55, 7.15], b = [0, 11.4]; quad(e, [[...a, 0.16], [...b, 0.16], [0, b[1] + 0.24, 0.16], [a[0], a[1] + 0.24, 0.16]], stone); quad(e, [[a[0], a[1] + 0.24, 0.16], [0, b[1] + 0.24, 0.16], [0, b[1] + 0.24, -0.25], [a[0], a[1] + 0.24, -0.25]], stone, [t, 1, 0]); } }
  { const d = o.at(-3.4, -5.1, -90), q = d.near, S = 0.35, arch = (r, y, h, z) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [r * Math.cos(a), y + h * Math.sin(a), z]; }); win(d, -0.1, 0.5, [[4.75, 6.15]], 1, { m: 0.2 }); R(d, -0.85, 0.85, S, 3.25, 0.06, stone); d.face([[-0.57, S, 0.08], [0.57, S, 0.08], ...arch(0.57, 2.3, 0.45, 0.08)], dark, { flags: F.PLAIN, out: OUT });
    R(q, -0.35, 0.45, 3.55, 4.15, 0.07, stone); slab(q, -2.3, 0.95, 4.28, 4.4, 0.03, 0.07, stone); slab(d, -2.35, 1, 7.45, 7.65, 0, 0.12, stone); block(q, -1.15, 0.16, 0.18, 0.18, 2.75, 3.15, iron, 'flr');
    d.box(-0.25, 0.65, 1.1, 1.3, -1.2, S, grey, { plain: true, under: false }); for (let i = 1; i < 5; i++) d.box(-0.25, 1.3 + i * 0.28 - 0.14, 1.1, 0.28, -1.2, S - i * 0.17, grey, { plain: true, under: false });
    for (const x of [-0.8, 0.3]) { for (const [z, y] of [[0.1, S], [1.3, S], [2.4, S - 0.7]]) q.box(x, z, 0.04, 0.04, y - 0.2, y + 0.95, iron, { plain: true }); for (const h of [0.5, 0.95]) for (const [z, y, z1, y1] of [[0.1, S, 1.3, S], [1.3, S, 2.4, S - 0.7]]) for (const t of [-1, 1]) quad(q, [[x, y + h - 0.05, z], [x, y1 + h - 0.05, z1], [x, y1 + h, z1], [x, y + h, z]], iron, [t, 0, 0]); }
    d.box(0.83, 1.9, 0.92, 1.1, -1.2, 1.95, pale, { plain: true }); d.near.box(0.83, 1.9, 0.7, 1.1, 1.95, 2.08, pale, { plain: true }); for (const [a, b] of [[-0.35, 0.65], [0.8, 1.7]]) pane(d.near, 0.83, a, 2.45, 0.6, b - a, lead, { proud: 0.02 }); }

  // ---- the ground: concrete from the pavement to the steps, a dark bed of ivy behind a kerb
  o.pave([[-19.4, -7.2], [-6, -6.4], [-3.5, -6.4], [-3.5, -4.1], [-12, -4], [-19.4, -4.2]], '#c4beb0'); o.pave([[-17.2, -1.2], [-11.95, -1.2], [-11.75, 8.6], [-17, 8.6]], '#4c6340');

  // ---- the low brick wall round the lawn of 215 Park Street, north of the long hall
  { const P = [[-458.4, 95.1], [-461.9, 93.1], [-464.8, 98.3]], cap = paint('#a0685a'); for (const i of [0, 1]) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, g = k.at(x, z, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, k.ground(P[1][0], P[1][1])); g.box(0, 0, L + 0.36, 0.36, -0.6, 0.85, brick, { plain: true, top: false }); g.near.box(0, 0, L + 0.46, 0.46, 0.85, 0.95, cap, { plain: true }); } }
}
