// On the New Haven Green: the World War Memorial Flagpole in its octagonal basin (1928), Bennett's fountain at the corner of Church and
// Chapel Streets (1907), and across the street, before City Hall, the Amistad Memorial (Ed Hamilton, 1992). Places and heights off the scan.
import { chamfer, ngon, rect } from '../landmark-kit.js';
import { block3, flag, front3, run } from './classical-parts.js';

export const name = 'The Green: flagpole, fountain, Amistad';
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16, UP = { out: [0, 0, 1] }, none = { type: 'none' };

export function build(k) {
  const S = (wall, o) => k.style('limestone', { wall, trim: wall, roof: wall, roofMat: 'flat', mat: 'plain', win: none, base: null, cornice: null, ...o });
  const white = S('#d9d5cd'), pale = S('#cbc6bc'), kerb = S('#a5a5a4'), bronze = S('#66503f'), iron = S('#3b3a3a'), gold = S('#c9a04a'), paint = S('#dedcd6');

  // ---- the flagpole: marble in three stages on a round drum, a bronze socket, a white mast 27 m high; an iron rail stands in the basin
  k.home(142, 357); const f = k.at(142.49, 356.54, -28.5, -4.92), n = f.near, oct = (r, t = 0) => ngon(0, 0, r / Math.cos(Math.PI / 8), 8, t), turn = (g, p, s, N, o) => g.lathe(0, 0, p, s, { n: N, flags: TRIM, ...o });
  f.parapet(oct(8.46), -1.5, 1.96, kerb, { th: 0.44 }); f.cap(oct(8.1), 0.12, S('#a9c4c1'));
  turn(f, [[3.05, -1], [3.05, 0.78], [2.98, 0.9], [0, 0.92]], white, 24); turn(f, [[2.12, 0.9], [2.12, 1.36], [2.06, 1.43], [0, 1.44]], white, 24);
  f.prism(oct(1.8), 1.42, 2.2, white, PL); run(n, oct(1.8), [[0, 1.4], [0.07, 1.42], [0.07, 1.54], [0, 1.58]], white, { closed: true }); run(n, oct(1.8), [[0, 2.12], [0.07, 2.16], [0.07, 2.28], [-0.4, 2.31]], white, { closed: true });
  for (let i = 0; i < 8; i++) n.at(0, 0, i * 45).box(0, 1.81, 1.2, 0.05, 1.62, 2.09, bronze, front3); // the names of the dead, on bronze
  turn(f, [[1.13, 2.25], [1.1, 2.5], [1.02, 5.05], [0.95, 5.35], [0.74, 5.62], [0.5, 5.74], [0.47, 5.78], [0.47, 5.93], [0.2, 5.96]], white, 20);
  turn(f, [[0.36, 5.9], [0.36, 6.05], [0.25, 6.25], [0.24, 7.5], [0.28, 7.56], [0.28, 7.66], [0.18, 7.75]], bronze, 10); turn(f, [[0.19, 7.7], [0.16, 16], [0.085, 27.1]], paint, 8); n.ball(0, 0, 27.24, 0.16, gold, { n: 8, m: 6, flags: TRIM });
  flag(f, 0, 23.1, 0, 4.4, 2.5, 33, [S('#a8453f'), paint, S('#3d4a6b')]); const v = n.at(0, 0, 33); // and the black flag of the missing under it
  for (const e of [-1, 1]) { for (let i = 0; i < 3; i++) { const p = u => [0.1 + u * 0.62, 21.5 - u * u * 0.05, Math.sin(u * 1.9) * 0.1 + e * 0.004], [a, b] = [p(i), p(i + 1)]; v.face([a, b, [b[0], b[1] + 1.2, b[2]], [a[0], a[1] + 1.2, a[2]]], iron, { flags: TRIM, out: [0, 0, e] }); } v.face(ngon(1.02, 0, 0.36, 8).map(([x, y]) => [x, 22.08 + y, 0.095 + e * 0.05]), pale, { flags: TRIM, out: [0, 0, e] }); }
  const R = oct(5.15); R.forEach((a, i) => { const b = R[(i + 1) % 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = n.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), m = 18; // a railing with plain bars
    g.box(L / 2, 0, 0.07, 0.07, 0, 1.12, iron, PL); for (const y of [0.24, 1]) g.box(0, 0, L, 0.045, y, y + 0.045, iron, { ...PL, sides: j => j % 2 ? false : null });
    for (let j = 1; j < m; j++) for (const e of [-1, 1]) { const x = (j / m - 0.5) * L; g.face([[x - 0.012, 0.28, e * 0.012], [x + 0.012, 0.28, e * 0.012], [x + 0.012, 1.01, e * 0.012], [x - 0.012, 1.01, e * 0.012]], iron, { flags: TRIM, out: [0, 0, e] }); } });
  f.light(0, 1, 0, 9, 9, 0.35);

  // the walks across the lower Green are asphalt, lighter than the streets' (photographs of 2024 and 2025); not the wide ones along the streets, nor the ring of the flagpole
  for (const r of [[[142.5, 268.5], [107.5, 338], [72, 416], [72, 424], [118, 446], [124.5, 449.5], [131, 445], [142.5, 420], [142.5, 369.4], [138.1, 368.6], [134.3, 366.4], [131.4, 363], [129.9, 358.8], [129.9, 354.4], [131.4, 350.2], [134.3, 346.8], [138.1, 344.6], [142.5, 343.8]],
    [[166, 222.5], [239, 260], [224, 290], [206, 318], [173, 377], [136.6, 445], [131, 445], [142.5, 420], [142.5, 369.4], [146.9, 368.6], [150.7, 366.4], [153.6, 363], [155.1, 358.8], [155.1, 354.4], [153.6, 350.2], [150.7, 346.8], [146.9, 344.6], [142.5, 343.8], [142.5, 268.5]]]) k.at(0, 0, 0).pave(r, '#848d98', 'tar');

  // ---- Bennett's fountain: a round open temple of six columns on a square pedestal, after the Choragic Monument of Lysicrates; a lion's
  // head gave the water. It looks at the corner of the streets.
  k.home(132, 452); const b = k.at(132.2, 451.7, 16.5, -5.15), c = b.near, M = S('#d6cbbf'), D = S('#b9ada0'), dark = S('#7d746a'), sq = (w, y0, y1, o = PL) => b.box(0, 0, w, w, y0, y1, M, o);
  k.at(0, 0, 0).pave([[120, 452], [131, 444.5], [136, 445], [139.5, 448], [144, 451], [144.5, 456], [137, 471], [132, 477], [128, 475], [120, 470]], '#b98d80', 'pavers');
  for (const r of [[[-87.9, 343.8], [-84, 344.3], [-82.5, 349], [-83.8, 355], [-90.7, 351.6], [-90.7, 349.3]], // brick at the Green's other corners, from the aerial photographs of 2019 and 2023
    [[165.3, 208], [171.5, 208.4], [170.2, 212], [166.7, 212.4], [163.6, 217.8], [160.4, 216.4]], [[52.9, 414.6], [55.7, 414.6], [53.2, 421.2], [51.1, 425], [56.2, 428], [56.2, 429.8], [52.1, 428.8], [46.5, 427], [45.5, 424.7]]]) k.at(0, 0, 0).pave(r, '#b98d80', 'pavers');
  b.box(0, 0, 2.5, 2.5, -1.5, 0.05, dark, PL); sq(1.94, -1.4, 0.42); b.loft(rect(0, 0, 1.94, 1.94), 0.42, rect(0, 0, 1.7, 1.7), 0.55, M, { flags: TRIM }); sq(1.7, 0.5, 0.68);
  b.box(0, 0, 1.55, 1.55, 0.6, 1.9, D, NT); for (const [y, h] of [[0.7, 0.28], [1, 0.28], [1.3, 0.28], [1.6, 0.29]]) sq(1.61, y, y + h, PL); // four courses with open joints
  run(b, rect(0, 0, 1.61, 1.61), [[0, 1.86], [0.03, 1.9], [0.03, 1.97], [0.09, 2.01], [0.09, 2.09], [0.02, 2.14], [-0.2, 2.26]], M, { closed: true }); b.cap(rect(0, 0, 1.4, 1.4), 2.22, M);
  turn(b, [[0.74, 2.12], [0.74, 2.24], [0.68, 2.3], [0.68, 2.38], [0, 2.39]], M, 20);
  for (let i = 0; i < 6; i++) { const g = b.at(0, 0, 30 + i * 60); g.lathe(0, 0.54, [[0.135, 2.38], [0.135, 2.43], [0.105, 2.48], [0.1, 3.2], [0.088, 4], [0.11, 4.03], [0.1, 4.08], [0.165, 4.27]], M, { n: 9, flags: TRIM }); g.near.box(0, 0.54, 0.3, 0.3, 4.22, 4.29, M, NT); }
  turn(c, [[0.17, 2.38], [0.13, 2.46], [0.12, 2.6], [0.2, 2.68], [0.21, 2.78], [0.19, 2.8], [0, 2.76]], M, 12); // the little basin in the middle
  b.cap(ngon(0, 0, 0.67, 20), 4.28, D, { flags: TRIM, up: false }); turn(b, [[0.66, 4.28], [0.66, 4.43], [0.685, 4.44], [0.685, 4.62], [0.71, 4.65], [0.71, 4.73], [0.82, 4.78], [0.82, 4.86], [0.78, 4.9], [0.56, 4.95], [0.54, 5]], M, 24);
  for (let i = 0; i < 24; i++) block3(c.at(0, 0, i * 15), 0, 0.7, 0.085, 0.07, 4.67, 0.075, M); b.dome(0, 0, 0.54, 4.98, 0.2, M, { n: 20, m: 3, flags: TRIM });
  turn(b, [[0.12, 5.14], [0.07, 5.22], [0.065, 5.33], [0.17, 5.43], [0.16, 5.48], [0.06, 5.52], [0, 5.62]], M, 8); for (let i = 0; i < 4; i++) c.at(0, 0, 45 + i * 90).box(0, 0.15, 0.09, 0.12, 5.4, 5.48, M, PL);
  { const z = 0.806, A = Array.from({ length: 7 }, (_, i) => { const a = (30 - i * 10) * Math.PI / 180; return [Math.sin(a) * 0.44, 1.02 + Math.cos(a) * 0.42]; }), hole = [[-0.22, 0.86], [0.22, 0.86], ...A]; // the niche
    c.face(hole.map(p => [...p, z + 0.03]), D, UP); for (let i = 0; i + 1 < A.length; i++) c.face([[...A[i], z + 0.055], [...A[i + 1], z + 0.055], [A[i + 1][0] * 1.18, A[i + 1][1] + 0.05, z + 0.055], [A[i][0] * 1.18, A[i][1] + 0.05, z + 0.055]], M, UP); for (const e of [-1, 1]) c.box(e * 0.24, z + 0.027, 0.04, 0.055, 0.84, 1.385, M, front3); c.box(0, z + 0.05, 0.54, 0.1, 0.78, 0.85, M, PL);
    c.lathe(0, z + 0.03, [[0.02, 1.13], [0.1, 1.15], [0.12, 1.24], [0.09, 1.33], [0, 1.36]], M, { n: 6, from: -90, to: 90, flags: TRIM }); c.box(0, z + 0.14, 0.07, 0.08, 1.15, 1.23, M, front3); for (const x of [-0.12, 0, 0.12]) c.box(x, z + 0.04, 0.035, 0.05, 0.96, 0.995, dark, front3); c.box(0, 1.1, 0.5, 0.26, 0, 0.08, iron, PL); }

  // ---- the Amistad Memorial: three sides of bronze, and on each Sengbe Pieh, who led the captives home. (From memory; the scan has its mass.)
  k.home(243, 339); const a = k.at(243.35, 338.75, -119, -3.34), t = a.near, skin = S('#665848'), deep = S('#54483b'), tri = (r, q) => { const P = [], w = Math.PI / 180; for (let i = 0; i < 3; i++) for (const e of [-q, q]) P.push([Math.sin((60 + i * 120 + e) * w) * r, Math.cos((60 + i * 120 + e) * w) * r]); return P; };
  a.lathe(0, 0, [[1.62, -1.5], [1.62, 0.14], [1.42, 0.16], [1.42, 0.36], [0, 0.38]], S('#8b857d'), { n: 18, flags: TRIM }); a.prism(tri(1.26, 13), 0.37, 0.62, deep, PL); a.loft(tri(1.2, 14), 0.6, tri(1.1, 16), 3.55, skin, { flags: TRIM }); a.loft(tri(1.1, 16), 3.55, tri(0.8, 20), 3.86, skin, { flags: TRIM, top: true });
  for (let i = 0; i < 3; i++) { const g = t.at(0, 0, i * 120), z = 0.77; // a tall robed figure, in half relief
    g.lathe(0, z, [[0.36, 0.62], [0.31, 1.3], [0.29, 1.9], [0.35, 2.35], [0.3, 2.62], [0.1, 2.72], [0.1, 2.84]], skin, { n: 7, from: -90, to: 90, soft: true, flags: TRIM }); g.ball(0, z + 0.06, 2.98, 0.165, skin, { n: 8, m: 6, flags: TRIM }); g.box(0.47, z + 0.16, 0.055, 0.055, 0.62, 3.05, deep, PL); g.box(0.36, z + 0.2, 0.26, 0.12, 1.72, 1.86, skin, PL); }
}
