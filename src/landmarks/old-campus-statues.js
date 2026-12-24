// The three bronzes of the Old Campus, after photographs: Nathan Hale in front of Connecticut Hall (Bela Lyon Pratt, 1914), hands
// bound behind him; Theodore Dwight Woolsey in his chair before Dwight Hall (John Ferguson Weir, 1896), one toe rubbed to gold for luck;
// Abraham Pierson in his gown on the north path (Launt Thompson, 1874).
import { rect } from '../landmark-kit.js';

export const name = 'Old Campus statues';

const add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t), unit = v => { const L = Math.hypot(...v) || 1; return v.map(w => w / L); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a trunk or a skirt: rows of [y, half width, half depth, x, z] from the bottom up
const oval = (a, b, x = 0, z = 0, n = 10) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * 2 * Math.PI; return [x + a * Math.sin(t), z + b * Math.cos(t)]; });
const body = (f, rows, s) => { const P = f.k.F.PLAIN; for (let i = 0; i + 1 < rows.length; i++) f.loft(oval(...rows[i].slice(1)), rows[i][0], oval(...rows[i + 1].slice(1)), rows[i + 1][0], s, { flags: P }); f.cap(oval(...rows.at(-1).slice(1)), rows.at(-1)[0], s); };
// an arm, a leg, a sleeve: a tube through points [x, y, z, radius]
function limb(f, P, s, n = 6) {
  let u = null; const R = P.map((p, i) => { const d = unit(add(P[Math.min(P.length - 1, i + 1)].slice(0, 3), P[Math.max(0, i - 1)], -1)); u = unit(u ? add(u, d, -(u[0] * d[0] + u[1] * d[1] + u[2] * d[2])) : cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0])); const v = cross(d, u); return Array.from({ length: n }, (_, k) => { const t = k / n * 2 * Math.PI; return add(add(p.slice(0, 3), u, p[3] * Math.cos(t)), v, p[3] * Math.sin(t)); }); });
  for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < n; k++) { const q = [R[i][k], R[i][(k + 1) % n], R[i + 1][(k + 1) % n], R[i + 1][k]], m = [0, 1, 2].map(j => (q[0][j] + q[1][j] + q[2][j] + q[3][j]) / 4 - (P[i][j] + P[i + 1][j]) / 2); f.face(q, s, { out: m }); }
  for (const [i, j] of [[0, 1], [P.length - 1, P.length - 2]]) f.face(R[i], s, { out: add(P[i].slice(0, 3), P[j], -1) });
}
// a coat or gown hanging open in front: rows of [y, half width, half depth, z], open for `gap` degrees each side of the middle
const coat = (f, rows, gap, s) => { const n = 9; for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < n; k++) { const at = ([y, a, b, z], j) => { const t = (gap + (360 - 2 * gap) * j / n) * Math.PI / 180; return [a * Math.sin(t), y, z + b * Math.cos(t)]; }, q = [at(rows[i], k), at(rows[i], k + 1), at(rows[i + 1], k + 1), at(rows[i + 1], k)], o = [q[0][0] + q[1][0], 0.02, q[0][2] + q[1][2] - 2 * rows[i][3]]; f.face(q, s, { out: o }); f.face(q.map(p => [p[0] * 0.95, p[1], (p[2] - rows[i][3]) * 0.95 + rows[i][3]]), s, { out: o.map(v => -v) }); } };
// a head h high from the chin at y, looking towards +z; hair: rows for the hair behind it
function head(f, x, y, z, h, s, hair) {
  f.at(x, z).lathe(0, 0, [[0.16, 0], [0.27, 0.12], [0.345, 0.34], [0.36, 0.58], [0.31, 0.82], [0.17, 0.96], [0, 1]].map(([r, t]) => [r * h, y + t * h]), s, { n: 10, soft: true });
  const N = [[0, 0.62], [-0.075, 0.36], [0.075, 0.36]].map(([a, b]) => [x + a * h, y + b * h, z + 0.325 * h]), T = [x, y + 0.37 * h, z + 0.48 * h]; f.face([N[0], N[1], T], s, { out: [-1, 0.2, 1] }); f.face([N[0], T, N[2]], s, { out: [1, 0.2, 1] }); f.face([N[1], N[2], T], s, { out: [0, -1, 0.3] }); // the nose
  for (const [a, b, c, r] of hair) f.at(x, z).ball(a * h, c * h, y + b * h, r * h, s, { n: 8, m: 5 });
}

export function build(k) {
  const S = (wall, mat = 'plain') => k.style('limestone', { wall, mat, trim: wall, roof: wall, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' } });
  const bronze = S('#7d6754'), dark = S('#665443'), gold = S('#e0b45c'), white = S('#a89b84'), pale = S('#cbc0b0'), pink = S('#a78c84'), pinker = S('#b39a91'), grey = S('#bdb6aa'), P = { plain: true };
  const foot = (f, x, z, y, turn, L, W, m = bronze) => { const q = f.at(x, z, turn); q.loft([[-W * 0.4, -L * 0.3], [W * 0.4, -L * 0.3], [W * 0.5, L * 0.5], [-W * 0.5, L * 0.5]], y, [[-W * 0.3, -L * 0.26], [W * 0.3, -L * 0.26], [W * 0.26, L * 0.34], [-W * 0.26, L * 0.34]], y + W * 0.8, m, { flags: k.F.PLAIN, top: true }); };

  { // Nathan Hale: a captain of twenty-one, coat open, chin up, ankles and wrists tied
    k.home(-105, 249); const g = k.at(-105, 249, 150.4), f = g.at(0, 0, 0, 1.43).near;
    g.box(0, 0, 1, 1, -1, 0.26, pale, P); g.loft(rect(0, 0, 0.84, 0.84), 0.26, rect(0, 0, 0.74, 0.74), 1.2, pale, { flags: k.F.PLAIN }); g.near.loft(rect(0, 0, 0.94, 0.94), 0.26, rect(0, 0, 0.84, 0.84), 0.34, pale, { flags: k.F.PLAIN }); g.box(0, 0, 0.88, 0.88, 1.2, 1.35, pale, P); g.near.cap(rect(0, 0, 0.88, 0.88), 1.2, pale, { up: false }); g.near.cyl(0, 0, 0.37, 1.35, 1.43, dark, { n: 14 });
    for (const t of [-1, 1]) { foot(f, t * 0.085, 0.06, 0, t * 16, 0.27, 0.1); limb(f, [[t * 0.075, 0.05, 0, 0.045], [t * 0.08, 0.32, -0.02, 0.066], [t * 0.082, 0.5, 0, 0.056], [t * 0.09, 0.94, 0, 0.09]], bronze); }
    limb(f, [[-0.13, 0.12, 0, 0.02], [0, 0.11, 0.07, 0.02], [0.13, 0.12, 0, 0.02]], dark, 4);
    body(f, [[0.8, 0.165, 0.115], [0.96, 0.17, 0.118], [1.08, 0.158, 0.11], [1.3, 0.185, 0.128, 0, 0.01], [1.43, 0.2, 0.105], [1.51, 0.1, 0.075], [1.62, 0.055, 0.055]], bronze);
    coat(f, [[0.5, 0.3, 0.24, -0.03], [0.95, 0.23, 0.175, -0.01], [1.25, 0.225, 0.155, 0], [1.44, 0.225, 0.12, 0], [1.52, 0.11, 0.09, 0]], 34, dark);
    for (const t of [-1, 1]) limb(f, [[t * 0.2, 1.42, 0, 0.075], [t * 0.29, 1.14, -0.08, 0.062], [t * 0.15, 0.95, -0.22, 0.05], [t * 0.02, 0.93, -0.25, 0.045]], dark);
    head(f, 0, 1.6, 0.02, 0.245, bronze, [[0, 0.62, -0.12, 0.38], [0, 0.32, -0.34, 0.14]]);
  }
  { // Abraham Pierson, the first rector: gown with great sleeves, a book held to his chest
    k.home(-133, 145); const g = k.at(-133, 145, 61.5), f = g.at(0, 0, 0, 2.33).near;
    g.box(0, 0, 1.75, 1.75, -1, 0.38, grey, P); g.box(0, 0, 1.38, 1.38, 0.38, 0.68, pale, P); g.near.loft(rect(0, 0, 1.38, 1.38), 0.68, rect(0, 0, 1.14, 1.14), 0.8, pale, { flags: k.F.PLAIN }); g.loft(rect(0, 0, 1.14, 1.14), 0.7, rect(0, 0, 1.03, 1.03), 1.95, pale, { flags: k.F.PLAIN }); g.box(0, 0, 1.16, 1.16, 1.95, 2.08, pale, P); g.near.cap(rect(0, 0, 1.16, 1.16), 1.95, pale, { up: false }); g.loft(rect(0, 0, 1.16, 1.16), 2.08, rect(0, 0, 0.8, 0.8), 2.26, pale, { flags: k.F.PLAIN, top: true }); g.near.box(0, 0, 0.74, 0.74, 2.26, 2.33, dark, P);
    for (const t of [-1, 1]) { foot(f, t * 0.11, 0.07 + (t < 0 ? 0.06 : 0), 0, t * 18, 0.32, 0.12); limb(f, [[t * 0.1, 0.06, t < 0 ? 0.05 : 0, 0.052], [t * 0.1, 0.36, t < 0 ? 0.04 : -0.02, 0.078], [t * 0.1, 0.58, t < 0 ? 0.05 : 0, 0.066], [t * 0.1, 0.8, 0.02, 0.09]], bronze); }
    body(f, [[0.66, 0.235, 0.18, 0, 0.02], [0.95, 0.215, 0.16, 0, 0.02], [1.22, 0.185, 0.135, 0, 0.01], [1.5, 0.215, 0.155, 0, 0.02], [1.7, 0.235, 0.13], [1.79, 0.12, 0.095], [1.9, 0.07, 0.07]], bronze); f.box(0, 0.175, 0.035, 0.03, 0.72, 1.6, dark, P); // the row of buttons
    coat(f, [[0.1, 0.36, 0.3, -0.06], [0.7, 0.34, 0.26, -0.05], [1.3, 0.31, 0.215, -0.02], [1.66, 0.29, 0.155, 0], [1.8, 0.15, 0.12, 0]], 38, dark);
    limb(f, [[-0.26, 1.66, 0, 0.11], [-0.36, 1.33, 0.04, 0.115], [-0.17, 1.4, 0.24, 0.085], [-0.08, 1.45, 0.26, 0.05]], dark, 7); limb(f, [[0.26, 1.66, 0, 0.11], [0.36, 1.3, 0, 0.115], [0.34, 1, 0.08, 0.09], [0.33, 0.88, 0.1, 0.045]], dark, 7);
    for (const [x, z, y0, y1] of [[-0.34, 0.08, 0.86, 1.32], [0.37, 0, 0.72, 1.16]]) body(f, [[y0, 0.05, 0.17, x * 1.05, z], [(y0 + y1) / 2, 0.08, 0.17, x * 1.02, z], [y1, 0.09, 0.12, x, z]], dark); // the hanging sleeves
    f.at(-0.03, 0.27, -14).box(0, 0, 0.15, 0.06, 1.38, 1.6, bronze, P); f.ball(-0.06, 0.31, 1.45, 0.05, bronze, { n: 6, m: 4 });
    for (const t of [-1, 1]) f.at(t * 0.03, 0.155, t * 8).box(0, 0, 0.05, 0.03, 1.66, 1.8, white, P);
    head(f, -0.01, 1.87, 0.03, 0.28, bronze, [[0, 0.66, -0.12, 0.42], [-0.33, 0.24, -0.06, 0.24], [0.33, 0.24, -0.06, 0.24], [0, 0.2, -0.28, 0.32]]);
  }
  { // Theodore Dwight Woolsey, president 1846-71, in a Greek chair, knees crossed
    k.home(-126, 191); const g = k.at(-126, 191, 61.5), f = g.at(0, 0, 0, 1.79).near;
    g.box(0, 0, 2.9, 2.6, -1, 0.14, grey, P); g.box(0, 0, 2.4, 2.1, 0.14, 0.6, pink, P); g.near.loft(rect(0, 0, 2.4, 2.1), 0.6, rect(0, 0, 1.98, 1.68), 0.68, pinker, { flags: k.F.PLAIN }); g.box(0, 0, 1.94, 1.64, 0.6, 1.12, pink, P); g.near.loft(rect(0, 0, 1.94, 1.64), 1.12, rect(0, 0, 1.72, 1.42), 1.22, pinker, { flags: k.F.PLAIN }); g.box(0, 0, 1.7, 1.4, 1.12, 1.55, pink, P); g.near.loft(rect(0, 0, 1.7, 1.4), 1.5, rect(0, 0, 1.86, 1.56), 1.6, pinker, { flags: k.F.PLAIN }); g.box(0, 0, 1.86, 1.56, 1.6, 1.7, pinker, P); g.near.box(0, 0, 1.5, 1.2, 1.7, 1.79, dark, P);
    // the chair: curved legs, a seat, a bowed back
    for (const t of [-1, 1]) { limb(f, [[t * 0.44, 0, 0.3, 0.035], [t * 0.38, 0.3, 0.2, 0.04], [t * 0.36, 0.58, 0.18, 0.045]], dark, 5); limb(f, [[t * 0.44, 0, -0.52, 0.035], [t * 0.38, 0.3, -0.38, 0.04], [t * 0.36, 0.6, -0.34, 0.045], [t * 0.36, 1.15, -0.44, 0.04]], dark, 5); } f.box(0, -0.08, 0.8, 0.62, 0.54, 0.62, dark, P);
    f.lathe(0, 0.02, [[0.52, 1.02], [0.54, 1.2]], dark, { n: 6, from: 130, to: 230 }); f.lathe(0, 0.02, [[0.54, 1.2], [0.49, 1.2], [0.47, 1.02]], dark, { n: 6, from: 130, to: 230 });
    body(f, [[0.02, 0.47, 0.36, -0.02, -0.1], [0.35, 0.44, 0.33, -0.02, -0.1], [0.62, 0.42, 0.32, 0, -0.08], [0.84, 0.36, 0.25, 0, -0.1], [1.1, 0.31, 0.21, 0, -0.12], [1.32, 0.33, 0.19, 0, -0.1], [1.44, 0.29, 0.15, 0, -0.07], [1.5, 0.12, 0.1, 0, -0.03], [1.62, 0.07, 0.07, 0, 0.02]], dark); body(f, [[0.8, 0.15, 0.2, 0.02, 0.04], [1.3, 0.13, 0.16, 0.01, -0.02], [1.46, 0.07, 0.1, 0, 0]], bronze); // the robe, and the waistcoat it lies open on
    limb(f, [[0.17, 0.74, 0, 0.14], [0.2, 0.76, 0.44, 0.11], [0.17, 0.4, 0.42, 0.082], [0.16, 0.08, 0.38, 0.055]], bronze, 7); foot(f, 0.17, 0.48, 0, 6, 0.33, 0.13); // the standing leg
    limb(f, [[-0.17, 0.78, 0, 0.14], [-0.02, 0.95, 0.46, 0.115], [0.06, 0.62, 0.6, 0.08], [0.02, 0.36, 0.62, 0.055]], bronze, 7); // the crossed one
    limb(f, [[0.02, 0.33, 0.58, 0.058], [0, 0.27, 0.72, 0.056]], bronze); limb(f, [[0, 0.27, 0.72, 0.057], [-0.01, 0.235, 0.82, 0.03]], gold); // its toe
    for (const t of [-1, 1]) limb(f, [[t * 0.31, 1.34, -0.08, 0.12], [t * 0.41, 1.02, 0, 0.115], [t * 0.2, 1.02, 0.32, 0.075], [t * 0.09, 1.06, 0.4, 0.045]], t < 0 ? dark : bronze, 7); body(f, [[0.62, 0.06, 0.2, -0.44, 0.1], [0.86, 0.09, 0.2, -0.41, 0.1], [1.06, 0.1, 0.14, -0.39, 0.06]], dark);
    f.at(0.03, 0.43, 6).box(0, 0, 0.24, 0.2, 1.06, 1.1, bronze, P); // the book
    head(f, 0.01, 1.58, 0.05, 0.29, bronze, [[0, 0.62, -0.14, 0.4], [-0.3, 0.38, -0.02, 0.17], [0.3, 0.38, -0.02, 0.17]]);
  }
}
