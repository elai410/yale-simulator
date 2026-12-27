// The gate from High Street into the Old Campus opposite Harkness Tower, and the iron fence it stands in, from Dwight Hall to
// Lanman-Wright Hall: a wide way through, and on either side of it a narrow gate between two posts of iron bars that carry lanterns.
// After photographs of about 2007, 2015 and 2024; the line of the fence is OpenStreetMap's. x runs south along the street, +z looks out over it.
import { ngon, rect } from '../landmark-kit.js';
import { block, iron, lamp, onLand } from './college-parts.js';
import { flat } from './old-campus-parts.js';
import { ring, wire } from './whitman-gate.js';

const HALF = 1.65, W = 0.42, CLEAR = 1.22, OUT = HALF + 2 * W + CLEAR; // half the wide way; a post; a narrow gate; to the last post's far side
const ENDS = [-35.1, 24.9]; // the two halls
export const name = 'High Street Gate';

export function build(k) {
  const start = x => { const c = k.at(-143.1, 126.7, -117.68), p = c.pt([x, 0, 0]); k.home(p[0], p[2]); return onLand(c, x, 0); }, I = iron(k), { PLAIN, TRIM, GLOW } = k.F;
  const S = wall => k.style('limestone', { ...flat(wall), base: null, cornice: null, win: { type: 'none' } }), dark = S('#1f2126'), pale = S('#968c74');
  const flower = (g, x, y, z, side = 1) => { for (const a of [0, 45]) g.face([0, 1, 2, 3].map(j => { const q = (a + j * 90) * Math.PI / 180; return [x + 0.034 * Math.cos(q), y + 0.034 * Math.sin(q), z + side * a / 9000]; }), pale, { flags: TRIM, out: [0, 0, side] }); };
  const bar = (g, x, y0, y1, w = 0.03, z = 0) => block(g, x, z, w, w, y0, y1, I), rail = (g, a, b, y, h = 0.045, d = 0.05) => block(g, (a + b) / 2, 0, b - a, d, y, y + h, I, 'fbtu');
  const spear = (g, x, y, h = 0.13) => { const r = [0.034, 0.05].map(w => rect(x, 0, w, w)); g.loft(r[0], y, r[1], y + h * 0.3, I, { flags: PLAIN }); g.spire(r[1], y + h * 0.3, y + h, I, { flags: PLAIN }); };

  // ---- a post: a cage of bars on a solid foot, a band of rings, a frieze with flowers, a stepped cap, and on it the lantern
  const post = g => { const n = g.near, R = (w, z = w) => rect(0, 0, w, z), a = W / 2; g.box(0, 0, W + 0.04, W + 0.04, -0.4, 0.12, I, { plain: true }); g.box(0, 0, W, W, 0.12, 0.5, I, { plain: true });
    g.box(0, 0, W - 0.14, W - 0.14, 0.5, 2.1, dark, { plain: true, top: false }); // the dark inside of the cage, so that it does not vanish from afar
    for (const q of [0, 90, 180, 270]) { const s = n.at(0, 0, q); block(s, a - 0.03, a - 0.03, 0.06, 0.06, 0.5, 2.24, I, 'fr'); for (let i = -2; i <= 2; i++) bar(s, i * 0.068, 0.5, 2.1, 0.026, a - 0.015); for (const x of [-0.13, 0, 0.13]) wire(s, I, ring(x, 2.16, 0.048), 0.018, 0, a - 0.01); for (const x of [-0.1, 0.1]) flower(s, x, 2.33, a + 0.008); }
    g.box(0, 0, W - 0.08, W - 0.08, 2.1, 2.27, dark, { plain: true, top: false }); g.box(0, 0, W, W, 2.26, 2.45, I, { plain: true, top: false }); for (const [y, h, e] of [[2.08, 0.025, 0.02], [2.22, 0.04, 0.03], [2.4, 0.03, 0.04]]) n.box(0, 0, W + e, W + e, y, y + h, I, { plain: true });
    g.loft(R(W - 0.01), 2.43, R(W + 0.06), 2.56, I, { flags: PLAIN }); g.box(0, 0, W + 0.06, W + 0.06, 2.56, 2.63, I, { plain: true });
    const H = r => ngon(0, 0, r, 6), L = 2.96; g.lathe(0, 0, [[0.15, 2.63], [0.1, 2.7], [0.055, 2.76]], I, { n: 8 }); g.loft(H(0.055), 2.76, H(0.165), L - 0.06, I, { flags: PLAIN }); g.prism(H(0.19), L - 0.06, L, I, { plain: true }); g.prism(H(0.155), L, L + 0.46, lamp(k), { plain: true, top: false, flags: GLOW });
    for (const [x, z] of H(0.165)) block(n, x, z, 0.028, 0.028, L, L + 0.46, I); g.prism(H(0.195), L + 0.46, L + 0.52, I, { plain: true }); g.loft(H(0.185), L + 0.52, H(0.05), L + 0.64, I, { flags: PLAIN, top: true }); g.spire(rect(0, 0, 0.055, 0.055), L + 0.62, L + 0.84, I, { flags: PLAIN }); for (const [x, z] of H(0.18)) n.spire(rect(x, z, 0.03, 0.03), L + 0.52, L + 0.65, I, { flags: PLAIN }); };

  for (const t of [-1, 1]) { const g = start(t * (HALF + W + CLEAR / 2)), n = g.near, e = CLEAR / 2; for (const x of [-1, 1]) post(g.at(x * (e + W / 2), 0));
    // the narrow gate between them: a frieze with flowers and spears over it, rings, bars
    block(g, 0, 0, CLEAR, 0.16, 2.26, 2.4, I, 'fbtu'); block(g, 0, 0, CLEAR, 0.1, 2.14, 2.26, I, 'fbu'); rail(n, -e, e, 2.4, 0.03, 0.22); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.134; for (const q of [-1, 1]) flower(n, x, 2.33, q * 0.088, q); bar(n, x, 2.43, 2.56, 0.022); spear(n, x, 2.54); wire(n, I, ring(x, 2.05, 0.05), 0.018, 0); }
    for (const x of [-e + 0.06, e - 0.06]) block(g, x, 0, 0.08, 0.07, 0.04, 2.14, I); for (const y of [0.12, 1.96, 2.1]) rail(n, -e, e, y); for (let i = 0; i < 8; i++) bar(n, (i - 3.5) * 0.127, 0.12, 2, 0.028); }

  // ---- the fence: tall bars with spear heads, a stouter one every two and a half metres
  for (const [a, b] of [[ENDS[0], -OUT], [OUT, ENDS[1]]]) { const m = Math.round((b - a) / 2.5), L = (b - a) / m;
    for (let i = 0; i < m; i++) { const g = start(a + (i + 0.5) * L), n = g.near, N = Math.round(L / 0.15); for (const y of [0.16, 2.14]) rail(n, -L / 2, L / 2, y); for (let j = i ? 1 : 0; j <= N; j++) { const x = -L / 2 + j * L / N, stout = j === N || !j; bar(n, x, stout ? -0.2 : 0.06, 2.34, stout ? 0.05 : 0.026); spear(n, x, 2.32, stout ? 0.2 : 0.15); } } }
}
