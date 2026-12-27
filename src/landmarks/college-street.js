// The College Street edge of the Old Campus between Phelps Gate and Bingham Hall: the gate of the class of 1896, with its scrolled
// ironwork between brownstone piers, and before Welch Hall the low wall, the bed of ivy and the iron fence. After photographs.
import { rect } from '../landmark-kit.js';
import { curl, letters, ring, stroke } from './carving.js';
import { block, onLand } from './college-parts.js';
import { flat } from './old-campus-parts.js';

export const name = 'Class of 1896 Gate';
export function build(k) {
  k.home(-70, 272); const { PLAIN, TRIM } = k.F, f = k.at(-78.24, 258.36, -27.98, 0), S = (wall, mat = 'plain') => k.style('brownstone', { ...flat(wall, mat), base: null, cornice: null, crenel: 0, win: { type: 'none', w: 1, h: 2, sp: 4, sill: 1 } }); // the frame of Welch Hall: +x the street, +z along it to Chapel Street
  const stone = S('#97806f', 'ashlar'), cap = S('#a58d7b'), iron = S('#2b2d30'), curb = S('#a48877', 'ashlar'), ivy = S('#527a3c'), ivyTop = S('#5f8a46');

  // ---- the gate ----
  { const g = onLand(f, 3.2, 30.4, 90), n = g.near, W = 1.66, bar = (q, x, y0, y1, w = 0.028) => block(q, x, 0, w, w, y0, y1, iron, 'fb'), rail = (q, a, b, y, h = 0.05) => block(q, (a + b) / 2, 0, Math.abs(b - a), 0.05, y, y + h, iron, 'fbtu');
    const scroll = (q, x, y, r, from, dir, w = 0.028, turns = 1.3) => stroke(q, curl(x, y, r, from, dir, turns, 8), 0, w, iron, true);
    for (const t of [-1, 1]) { // from the opening outwards: the great pier with its urn, a lower one with a volute, an iron panel, a low pier at the hall
      const X = t * (W + 0.5), P = (x, w, d, y0, y1, m = stone) => g.box(x, 0, w, d, y0, y1, m, { plain: true, roof: cap });
      P(X, 1.06, 1.06, -1.5, 0.5); P(X, 0.9, 0.9, 0.5, 3.75); n.band(rect(X, 0, 0.9, 0.9), 0.5, 0.14, 0.07, cap); n.band(rect(X, 0, 0.9, 0.9), 3.4, 0.1, 0.05, cap); n.box(X, 0, 1.06, 1.06, 3.75, 3.87, cap, { plain: true }); g.box(X, 0, 1.24, 1.24, 3.87, 4.06, cap, { plain: true }); n.box(X, 0, 0.8, 0.8, 4.06, 4.16, cap, { plain: true });
      g.lathe(X, 0, [[0.2, 4.14], [0.12, 4.26], [0.14, 4.32], [0.3, 4.46], [0.31, 4.6], [0.25, 4.66], [0.2, 4.82], [0.07, 4.98], [0, 5.04]], cap, { n: 10 });
      const V = t * (W + 1.22); P(V, 0.54, 0.66, -1.5, 2.72); n.box(V, 0, 0.62, 0.76, 2.72, 2.84, cap, { plain: true }); P(V - t * 0.08, 0.36, 0.5, 2.84, 3.12, cap); for (const z of [-0.27, 0.27]) { stroke(n, curl(V + t * 0.02, 3.06, 0.23, t > 0 ? 170 : 190, -t, 1.4, 12), z, 0.075, stone, true); stroke(n, [[V - t * 0.27, 3.6], [V - t * 0.2, 3.36], [V - t * 0.03, 3.29]], z, 0.09, stone, true); }
      const L = t * 4.4; P(L, 0.52, 0.66, -1.5, 2.72); n.box(L, 0, 0.62, 0.76, 2.72, 2.84, cap, { plain: true }); P(L + t * 0.08, 0.36, 0.5, 2.84, 3.1, cap); for (const z of [-0.27, 0.27]) stroke(n, curl(L, 3.06, 0.22, t > 0 ? 190 : 170, t, 1.4, 12), z, 0.075, stone, true);
      { const a = t * (W + 1.5), b = t * 4.13, c = (a + b) / 2, w = Math.abs(b - a); for (const y of [0.12, 0.55, 0.85, 2.1, 2.42]) rail(n, a, b, y); for (let i = 1; i < 9; i++) bar(n, a + (b - a) * i / 9, 0.1, 2.12); for (let i = 0; i < 4; i++) for (const y of [0.72, 2.28]) stroke(n, ring(a + (b - a) * (i + 0.5) / 4, y, 0.1, 8), 0, 0.026, iron, true); g.box(c, 0, w, 0.5, -1.5, 0.1, cap, { plain: true });
        for (const e of [-1, 1]) { scroll(n, c + e * w * 0.3, 2.6, 0.14, e * 90, -e); scroll(n, c + e * 0.13, 2.68, 0.15, 180, -e); } stroke(n, [[a, 2.55], [c, 2.92], [b, 2.55]], 0, 0.03, iron, true); bar(n, c, 2.46, 3.12, 0.03); }
      // a leaf of the gate, folded back towards the lawn
      const l = g.at(t * (W - 0.04), -0.1, t > 0 ? -82 : 82 + 180, 0.06).near, m = t > 0 ? 1 : -1, Y = 1.58, x = u => m * -u; for (const u of [0.03, 0.26, Y]) block(l, x(u), 0, 0.055, 0.055, 0.02, 3.02, iron, 'fblr'); for (const v of [0.08, 0.5, 0.85, 1.12, 2.92]) rail(l, x(0), x(Y), v); for (let i = 1; i < 11; i++) bar(l, x(0.26 + i * 0.12), 0.1, 2.94, 0.024); for (let i = 0; i < 6; i++) stroke(l, ring(x(0.36 + i * 0.22), 0.98, 0.1, 7), 0, 0.024, iron, true); for (const v of [1.4, 1.8, 2.2, 2.6]) { stroke(l, curl(x(0.145), v, 0.1, 0, m, 1.2, 7), 0, 0.022, iron, true); stroke(l, curl(x(0.145), v + 0.18, 0.1, 180, m, 1.2, 7), 0, 0.022, iron, true); } }
    // over the leaves a band of scrolls, and on it the crest with the year
    for (const y of [3.06, 3.4]) block(g, 0, 0, W * 2, 0.06, y, y + 0.06, iron, 'fbtu'); for (let i = 0; i < 12; i++) { const x = (i - 5.5) * 0.27; scroll(n, x, 3.255, 0.115, i % 2 ? 90 : 270, i % 2 ? 1 : -1, 0.026, 1.2); }
    for (const e of [-1, 1]) { stroke(n, [[1.6, 3.46], [1.3, 3.52], [1.02, 3.66], [0.88, 3.84]].map(([x, y]) => [e * x, y]), 0, 0.035, iron, true); stroke(n, [[0.84, 3.46], [0.8, 3.72], [0.62, 3.88], [0.46, 4.08], [0.42, 4.36]].map(([x, y]) => [e * x, y]), 0, 0.035, iron, true); for (const [x, y, r, a, d] of [[1.22, 3.56, 0.1, 0, 1], [0.95, 3.6, 0.13, 180, -1], [0.62, 3.65, 0.16, 90, -1], [0.3, 3.68, 0.17, 270, 1], [0.6, 4.12, 0.12, 270, 1], [0.25, 4.6, 0.12, 180, 1], [0.52, 4.45, 0.09, 180, -1]]) scroll(n, e * x, y, r, e * a, e * d); bar(n, e * 0.88, 3.46, 4.02, 0.035); for (const q of [-1, 1]) stroke(n, [[e * 0.88, 3.92], [e * 0.88 + q * 0.09, 4.03]], 0, 0.03, iron, true); }
    for (const y of [3.93, 4.36]) rail(n, -0.42, 0.42, y, 0.035); letters(n, '1896', 0, 4.02, 0, 0.27, iron, { both: true, w: 0.045, gap: 0.24 }); stroke(n, [[-0.4, 4.4], [-0.15, 4.58], [0, 4.86], [0.15, 4.58], [0.4, 4.4]], 0, 0.032, iron, true); bar(n, 0, 4.4, 5.05, 0.035); for (const q of [-1, 1]) stroke(n, [[0, 4.92], [q * 0.1, 5.04]], 0, 0.03, iron, true); }

  // ---- the bed before Welch Hall ----
  const Y = (x, z) => { const p = f.pt([x, 0, z]); return k.ground(p[0], p[2]); }, OUT = 11.1;
  // a band along the street from z0 to z1 that follows the land: a and b are its two edges [x, height over the ground], h true for a flat top at the outer edge's level
  const band = (z0, z1, pts, m, F = PLAIN, s = f) => { const c = Math.ceil((z1 - z0) / 4); for (let i = 0; i < c; i++) { const [u, v] = [z0 + (z1 - z0) * i / c, z0 + (z1 - z0) * (i + 1) / c]; for (let j = 0; j + 1 < pts.length; j++) { const [[x, h], [X, H]] = [pts[j], pts[j + 1]]; s.face([[x, Y(x, u) + h, u], [X, Y(X, u) + H, u], [X, Y(X, v) + H, v], [x, Y(x, v) + h, v]], m, { flags: F, out: [H < h ? 1 : H > h && X - x < 0.05 ? -1 : 0, Math.abs(X - x) > 0.02 ? 1 : 0, 0] }); } } };
  for (const [z0, z1] of [[-23.6, 27.9]]) {
    band(z0, z1, [[OUT, 0.42], [OUT, -0.5]], curb); band(z0, z1, [[OUT - 0.34, 0.5], [OUT + 0.05, 0.5]], cap); band(z0, z1, [[OUT + 0.05, 0.5], [OUT + 0.051, 0.38]], cap, TRIM, f.near);
    band(z0, z1, [[6.9, 0.2], [7.6, 0.34], [9.6, 0.36], [OUT - 0.34, 0.42]], ivy); band(z0 + 0.3, z1 - 0.3, [[8.2, 0.4], [10.2, 0.46]], ivyTop, PLAIN, f.near);
    for (const [z, t] of [[z0, -1], [z1, 1]]) { f.face([[6.6, Y(6.6, z) + 0.42, z], [OUT, Y(OUT, z) + 0.5, z], [OUT, Y(OUT, z) - 0.5, z], [6.6, Y(6.6, z) - 0.5, z]], curb, { out: [0, 0, t] }); }
    // the iron fence, which stops at the yew in the middle
    for (const [a, b] of [[z0 + 0.2, -2.9], [2.9, z1 - 0.2]]) { const n = f.near, x = 7.75, e = n.at(x, 0, 90), c = Math.round((b - a) / 0.2), top = z => Y(x, z) + 1.25; for (let i = 0; i <= c; i++) { const z = a + (b - a) * i / c, w = i % 12 ? 0.022 : 0.05; stroke(e, [[-z, top(z) - 1.1], [-z, top(z) + (i % 12 ? 0.1 : 0.16)]], 0, w, iron, true); } for (const d of [0, 0.85]) stroke(e, Array.from({ length: 7 }, (_, i) => { const z = a + (b - a) * i / 6; return [-z, top(z) - d]; }), 0, 0.045, iron, true); }
  }
}
