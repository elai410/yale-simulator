// The courts of Jonathan Edwards College, after some 25 photographs of 2004 to 2025: walks of bluestone, rows of dogwoods in gravel with
// timber beds of tulips between them, teak benches, the swing on the old oak, the gravel terrace under the west wing, and at the east end the
// walled court of the head of college with Dimitri Hadzi's Floating Helmets. The walls round them are in trumbull-je-hopper.js. All of it is
// near detail (landmark-kit.js) in the city's own mesh: it costs no draw call.
import { ngon, rect } from '../landmark-kit.js';
import { block, doorway, gardenWall, iron, onLand, shield } from './college-parts.js';

export const name = 'Courts of Jonathan Edwards';
const STONE = '#aeb0a9', SLABS = ['#a4abae', '#b0aea6', '#9ea5a8', '#aaaaa5', '#b3ada0', '#989fa4'], GRAVEL = '#c4b8a4', MULCH = '#7b6553';
const TULIPS = ['#d9402f', '#f0c33e', '#ee8ea4', '#ee7c36', '#f4ecdd'];
const some = i => (i * 0.6180339887 + 0.137) % 1; // 0..1, well spread from one to the next

// where bluestone lies: [x0, z0, x1, z1], cut in courses along x (or z)
const WALKS = [[-39, -27.3, 6.4, -25.1], [-39, -8.9, 6, -7.1], [-41.4, -27.3, -39.2, 1, 1], [6.6, -24.4, 8.3, -8.9, 1], [8.4, -17.1, 13.6, -15.7], [6, -12.8, 16.8, -8.8], [13.8, -18.2, 17, -12.8], [16.8, -11.7, 40, -8.8], [9, -26.4, 13.6, -24.9], [13.9, -21.8, 15.4, -18.2, 1], [17, -18, 20.9, -16.3], [21.6, -26, 36.4, -16.2], [37.5, -26.4, 39.9, -11.7, 1]];
const HOLES = [[25.4, -22.8, 28.9, -20.4], [31, -24.8, 33.1, -20], [34.4, -26.4, 36.6, -18.8]]; // beds in the head's court

export function build(k) {
  k.home(-265, 160); const J = k.at(-254.75, 174.77, -28.82), F = k.F, plain = (wall, o) => k.style('limestone', { wall, mat: 'plain', trim: wall, roof: wall, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' }, ...o });
  const slab = SLABS.map(c => plain(c)), teak = plain('#a08c70'), curb = plain('#8b8073'), soil = plain('#5d4a3c'), leaf = plain('#6d8f45'), ivy = plain('#5d7c40'), bloom = TULIPS.map(c => plain(c)), bark = plain('#6f6052'), rope = plain('#ece6d6'), bronze = plain('#4c5358'), marble = plain('#e8e4d8'), dark = iron(k), cobble = plain('#b7ab98');
  const lime = k.style('gothic', { wall: '#cfc2a4', mat: 'ashlar', base: null, crenel: 0, cornice: null, win: { type: 'none' } }), brick = k.style('brickGothic', { wall: '#96584a', base: null, crenel: 0 }), cap = plain('#a79c8b');
  const oaken = k.style('gothic', { doorCol: '#b8763a', base: null, crenel: 0, win: { type: 'door', w: 2, h: 5, sp: 9 } });
  const on = (x, z, turn = 0) => onLand(J, x, z, turn).near;

  // ---- the ground: bluestone in uneven courses, gravel under the dogwoods and on the terrace
  J.pave([[-39.4, -27.5], [8, -28.2], [8, -24.8], [-39.4, -25.1]], STONE); J.pave([[-41.9, -27.5], [-39.2, -27.5], [-39.2, 12], [-41.9, 12]], STONE); J.pave([[-39.2, -9.1], [6, -8.8], [6, -6.6], [-39.2, -7.4]], STONE);
  J.pave([[6.4, -24.6], [8.5, -24.6], [8.5, -17.3], [13.5, -17.5], [13.7, -22], [11.5, -24.4], [8.4, -24.7], [8, -28], [12, -26.6], [15.6, -22.4], [15.7, -20], [17, -18.8], [21, -18.4], [21, -16.2], [17, -15.8], [16.9, -12], [41, -12], [41, -7.6], [6, -6.8], [6, -13], [13.5, -13.4], [13.5, -15.5], [6.4, -15.2]], STONE);
  J.pave([[21, -27], [41, -27], [41, -12], [36, -12], [36.4, -16], [21, -16]], STONE); for (const [a, b, c, d] of HOLES) J.pave([[a, b], [c, b], [c, d], [a, d]], MULCH);
  J.pave([[-24.6, -11.7], [5.7, -11.4], [5.7, -8.9], [-24.6, -9.1]], GRAVEL); J.pave([[-39.2, -25], [6.3, -24.7], [6.3, -23.2], [-24.6, -23.2], [-24.6, -9.2], [-39.2, -9.2]], GRAVEL); J.pave([[17.2, -16], [36, -16], [36.6, -14], [35.4, -12.1], [18, -12.2], [17, -14]], MULCH); J.pave([[16, -27], [21, -27], [21, -18.6], [16.8, -18.8], [15.8, -20.4]], MULCH);
  let c = 0; const free = (x, z) => !HOLES.some(h => x > h[0] && x < h[2] && z > h[1] && z < h[3]);
  for (const [x0, z0, x1, z1, turn] of WALKS) { const [U, V] = turn ? [z1 - z0, x1 - x0] : [x1 - x0, z1 - z0], rows = Math.max(1, Math.round(V / 0.95)), h = V / rows;
    for (let r = 0; r < rows; r++) for (let u = 0; u < U - 0.3;) { let w = 0.8 + some(++c) * 1.1; if (U - u - w < 0.7) w = U - u; const g = 0.02, P = [[u + g, r * h + g], [u + w - g, r * h + g], [u + w - g, (r + 1) * h - g], [u + g, (r + 1) * h - g]].map(([a, b]) => turn ? [x0 + b, z0 + a] : [x0 + a, z0 + b]); u += w;
      if (P.every(p => free(...p))) J.near.face(P.map(([x, z]) => { const p = J.pt([x, 0, z]); return [x, k.ground(p[0], p[2]) - J.y + 0.03, z]; }), slab[Math.floor(some(c * 7) * 6)], { flags: F.TRIM, out: [0, 1, 0] }); } }

  // ---- beds: a timber frame, leaves, tulips in every colour
  const bed = (x, z, w, d, { flowers = true, turn = 0, wood = curb, h = 0.26 } = {}) => {
    const f = on(x, z, turn); for (const t of [-1, 1]) { block(f, 0, t * (d / 2 - 0.07), w, 0.14, -0.3, h, wood, 'fbtlr'); block(f, t * (w / 2 - 0.07), 0, 0.14, d - 0.28, -0.3, h, wood, 'lrt'); } f.face([[-w / 2, h - 0.08, -d / 2], [w / 2, h - 0.08, -d / 2], [w / 2, h - 0.08, d / 2], [-w / 2, h - 0.08, d / 2]], soil, { out: [0, 1, 0] });
    f.loft(rect(0, 0, w - 0.4, d - 0.4), h - 0.1, rect(0, 0, w - 0.55, d - 0.55), h + 0.13, leaf, { flags: F.PLAIN, top: true }); if (!flowers) return;
    const nx = Math.round((w - 0.3) / 0.22), nz = Math.round((d - 0.3) / 0.22); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const e = ++c, X = (i + 0.5 + (some(e) - 0.5) * 0.7) / nx * (w - 0.36) - (w - 0.36) / 2, Z = (j + 0.5 + (some(e * 3) - 0.5) * 0.7) / nz * (d - 0.36) - (d - 0.36) / 2, y = h + 0.12 + some(e * 5) * 0.2; f.loft(ngon(X, Z, 0.045, 4), y, ngon(X, Z, 0.072, 4), y + 0.13, bloom[Math.floor(some(e * 11) * 5)], { flags: F.PLAIN, top: true }); }
  };
  // (a lamp stands between the second bed and the bench)
  for (const [x, w] of [[4.55, 2.4], [1.2, 2], [-7.5, 2.5], [-16.2, 2.5], [-20.8, 2.5]]) bed(x, -10.15, w, 1.7); for (const [x, w] of [[-24.6, 2.4], [-19.9, 2.2], [-11.6, 2.4], [-3.5, 2.6], [1.2, 2.2]]) bed(x, -24, w, 1.2);
  bed(27.15, -21.6, 3, 1.8, { wood: cobble }); bed(32.05, -22.4, 1.7, 4.2, { wood: cobble });

  // ---- teak benches (they face +z of their own frame), tables with chairs on the gravel
  const bench = (x, z, turn, w = 1.8) => { const f = on(x, z, turn); block(f, 0, 0.02, w, 0.5, 0.4, 0.46, teak, 'fbtlru'); block(f, 0, -0.27, w, 0.05, 0.84, 0.93, teak, 'fbt'); for (let i = 0; i < 9; i++) block(f, (i - 4) * w / 9.4, -0.27, w * 0.055, 0.04, 0.46, 0.84, teak, 'fb');
    for (const t of [-1, 1]) { block(f, t * (w / 2 - 0.04), 0, 0.07, 0.56, 0.62, 0.68, teak, 'fblrt'); for (const q of [-0.26, 0.24]) block(f, t * (w / 2 - 0.04), q, 0.07, 0.07, -0.2, q < 0 ? 0.93 : 0.62, teak); } };
  for (const x of [-3.3, -12]) bench(x, -10.5, 180); for (const x of [-14, -7.6, 5.1]) bench(x, -23.9, 0); for (const z of [-22, -17]) bench(23, z, 90, 1.5);
  const table = (x, z, turn) => { const f = on(x, z, turn); block(f, 0, 0, 1.9, 0.95, 0.68, 0.75, teak, 'fblrtu'); for (const a of [-0.8, 0.8]) for (const b of [-0.36, 0.36]) block(f, a, b, 0.09, 0.09, -0.2, 0.68, teak); const p = f.at(0, 0); for (const t of [-1, 1]) { const q = [x, z], a = turn * Math.PI / 180; bench(q[0] + t * Math.sin(a) * 1.15, q[1] + t * Math.cos(a) * 1.15, turn + (t > 0 ? 180 : 0)); } };
  table(-32.4, -19.2, 90); table(-28, -17.6, 0);
  { // a hammock on its wooden stand
    const f = on(-33, -13.6, 20), n = 8, sag = t => 0.55 + 0.75 * (2 * t - 1) ** 2, R = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = 0.12 + 0.42 * Math.sin(t * Math.PI); return [[-1.7 + 3.4 * t, sag(t) + 0.06, -w], [-1.7 + 3.4 * t, sag(t), 0], [-1.7 + 3.4 * t, sag(t) + 0.06, w]]; }); f.sheet(R, rope, { flags: F.PLAIN, both: true });
    block(f, 0, 0, 3, 0.1, 0.02, 0.12, teak, 'fbt'); for (const t of [-1, 1]) { block(f, t * 0.9, 0, 0.1, 1.1, 0.02, 0.1, teak, 'fblrt'); for (const s of [-0.05, 0.05]) f.face([[t * 1.2, 0.08, s], [t * 1.32, 0.08, s], [t * 2, 1.45, s], [t * 1.88, 1.45, s]], teak, { out: [0, 0, s] }); f.face([[t * 1.32, 0.08, -0.05], [t * 1.32, 0.08, 0.05], [t * 2, 1.45, 0.05], [t * 2, 1.45, -0.05]], teak, { out: [t, 0, 0] }); } }

  // ---- ground cover round the two old trees, one of them in a kerb of cobbles; the swing on a limb over the walk
  const cover = (pts, h = 0.22) => { const f = on(pts[0][0], pts[0][1]), m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]), L = pts.map(p => [p[0] - pts[0][0], p[1] - pts[0][1]]), M = [m[0] - pts[0][0], m[1] - pts[0][1]], I = L.map(p => [p[0] + (M[0] - p[0]) * 0.12, p[1] + (M[1] - p[1]) * 0.12]); f.loft(L, -0.1, I, h, ivy, { flags: F.PLAIN, top: true });
    for (let i = 0; i < 26; i++) { const e = i * 5 + 3, p = L[i % L.length], q = L[(i + 1) % L.length], t = some(e), u = 0.25 + 0.65 * some(e * 3), X = M[0] + (p[0] + (q[0] - p[0]) * t - M[0]) * u, Z = M[1] + (p[1] + (q[1] - p[1]) * t - M[1]) * u, r = 0.22 + 0.2 * some(e * 7); f.spire(ngon(X, Z, r, 5, i * 20), h - 0.02, h + 0.08 + 0.07 * some(e * 2), i % 3 ? leaf : ivy, { flags: F.PLAIN }); } };
  cover([[8.7, -24.2], [8.7, -17.6], [13.2, -17.8], [13.4, -19.8], [13, -22], [11.6, -24]]); J.pave([[-29.3, -13.8], [-24.4, -13.8], [-24.4, -9.4], [-29.3, -9.4]], MULCH); cover([[-29, -13.5], [-29, -9.8], [-24.8, -9.8], [-24.8, -13.5]], 0.14); for (const [x, z, w, d] of [[-26.9, -13.65, 4.5, 0.2], [-26.9, -9.6, 4.5, 0.2], [-29.1, -11.6, 0.2, 4.2], [-24.65, -11.6, 0.2, 4.2]]) block(on(x, z), 0, 0, w, d, -0.3, 0.16, cobble, 'fblrt');
  { const f = on(9.7, -23.3), limb = [[0, 4.3, 0, 0.36], [-0.6, 5.5, 0.8, 0.31], [-1.5, 6.15, 2, 0.26], [-2.35, 6.3, 3.4, 0.21], [-2.9, 6.9, 4.6, 0.15], [-3.3, 8, 5.6, 0.07]]; for (let i = 0; i + 1 < limb.length; i++) { const [a, b] = [limb[i], limb[i + 1]], q = ([x, y, z, r], j) => { const t = j / 5 * 2 * Math.PI; return [x + Math.cos(t) * r * 0.9, y + Math.sin(t) * r, z + Math.cos(t) * r * 0.45]; }; for (let j = 0; j < 5; j++) f.face([q(a, j), q(a, j + 1), q(b, j + 1), q(b, j)], bark, { out: [Math.cos((j + 0.5) / 5 * 6.283), Math.sin((j + 0.5) / 5 * 6.283), 0] }); }
    for (const z of [2.75, 3.35]) block(f, -2.2, z, 0.03, 0.03, 0.55, 6.25, rope); block(f, -2.2, 3.05, 0.24, 0.86, 0.5, 0.56, teak, 'fblrtu'); }
  { const f = on(12.9, -18.2); f.cyl(0, 0, 0.06, -0.3, 9, plain('#d7d9d6'), { n: 6 }); f.ball(0, 0, 9.1, 0.12, plain('#d9b95c'), { n: 6, m: 4 }); } // the flagpole
  { const f = on(-17.7, -26.4); f.prism(ngon(0, 0, 0.16, 8), -0.2, 0.75, marble, { plain: true, top: false }); f.dome(0, 0, 0.17, 0.75, 0.14, marble, { n: 8, m: 2, flags: F.PLAIN }); } // a white stone post by the door

  // ---- the head's court: brick walls and piers with balls on them, an iron gate, railings
  const pier = (x, z) => { const f = on(x, z); block(f, 0, 0, 0.75, 0.75, -0.6, 2.35, brick); block(f, 0, 0, 0.98, 0.98, 2.35, 2.5, cap, 'fblrtu'); f.loft(rect(0, 0, 0.84, 0.84), 2.5, rect(0, 0, 0.3, 0.3), 2.78, cap, { flags: F.TRIM }); f.ball(0, 0, 3, 0.25, cap, { n: 9, m: 5 }); };
  const rail = (a, b, y0, h, gap = 0.16) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), n = Math.round(L / gap); for (const y of [y0 + 0.1, y0 + h - 0.12]) block(f, 0, 0, L, 0.05, y, y + 0.05, dark, 'fbt'); for (let i = 0; i <= n; i++) block(f, (i / n - 0.5) * L, 0, 0.028, 0.028, y0, y0 + h, dark, 'fl'); };
  gardenWall(J, [[21.1, -26.2], [21.1, -19.6]], 1.95, brick, cap, { th: 0.36 }); pier(21.1, -19.25); pier(21.1, -15.5); gardenWall(J, [[21.1, -17.2], [21.1, -15.9]], 0.6, brick, cap, { th: 0.36 }); rail([21.1, -17.2], [21.1, -15.9], 0.72, 0.75);
  { const f = on(21.1, -18.9, 0); for (const [x, z] of [[0.7, 0.05]]) for (let i = 0; i < 6; i++) block(f, 0.15 + i * 0.24, z, 0.03, 0.03, 0.05, 1.35 + 0.12 * (i / 5), dark, 'fblr'); for (const y of [0.15, 1.2]) block(f, 0.75, 0.05, 1.35, 0.05, y, y + 0.05, dark, 'fbt'); } // the gate, standing open
  gardenWall(J, [[21.5, -15.5], [36.5, -15.5]], 0.6, brick, cap, { th: 0.36 }); rail([21.5, -15.5], [36.5, -15.5], 0.72, 0.8, 0.2); pier(36.9, -15.5); rail([36.9, -20], [36.9, -15.9], 0.1, 1.5, 0.2); pier(36.9, -21.8); rail([36.9, -26.6], [36.9, -22.2], 0.1, 1.5, 0.2);
  for (const [x, z, w, d, h] of [[23.6, -14.5, 3.6, 1, 0.9], [34, -14.4, 3, 1, 0.8], [19.4, -24.4, 2.2, 3.2, 1.1], [19.6, -20.6, 1.6, 1.8, 0.9]]) { const f = on(x, z); f.loft(rect(0, 0, w, d), -0.2, rect(0, 0, w * 0.96, d * 0.9), h * 0.7, ivy, { flags: F.PLAIN }); f.loft(rect(0, 0, w * 0.96, d * 0.9), h * 0.7, rect(0, 0, w * 0.75, d * 0.55), h, leaf, { flags: F.PLAIN, top: true }); }
  { // Floating Helmets, 1965: a crumpled bronze helmet carried by two gnarled legs, on a white block
    const f = on(33.4, -18, -60), Y = 0.72; block(f, 0, 0, 1.5, 1.05, -0.3, Y, marble, 'fblrt');
    const leg = (x, w) => { const S = [[0, 0.3, 0.42], [0.18, 0.16, 0.2], [0.9, 0.2, 0.17], [1.5, 0.15, 0.2], [1.95, 0.24, 0.2], [2.4, 0.18, 0.17], [2.75, 0.22, 0.22]]; for (let i = 0; i + 1 < S.length; i++) { const at = ([y, a, b], j) => ngon(x + w * Math.sin(j * 1.9) * 0.09, Math.cos(j * 2.3) * 0.05, 1, 6, j * 14).map(p => [x + w * Math.sin(j * 1.9) * 0.09 + (p[0] - x - w * Math.sin(j * 1.9) * 0.09) * a, Math.cos(j * 2.3) * 0.05 + (p[1] - Math.cos(j * 2.3) * 0.05) * b]); f.loft(at(S[i], i), Y + S[i][0], at(S[i + 1], i + 1), Y + S[i + 1][0], bronze, { flags: F.PLAIN }); } }; leg(-0.33, 1); leg(0.34, -1);
    const R = Array.from({ length: 6 }, (_, i) => Array.from({ length: 13 }, (_, j) => { const a = j / 12 * 2 * Math.PI, t = i / 5, r = Math.cos(t * Math.PI / 2), lip = i ? 0 : 0.1 * Math.sin(a * 3 + 1); return [Math.sin(a) * r * 1.02 + 0.08 * t, Y + 2.62 + lip + 0.85 * Math.sin(t * Math.PI / 2) + 0.12 * Math.sin(a), Math.cos(a) * r * (0.62 + lip)]; })); f.sheet(R, bronze, { flags: F.PLAIN | F.ROUND, both: true }); }

  // ---- doors: the two arches where the walk ends, the carved door of the low range, one in the west wing; string courses of limestone
  for (const z of [-9.7, -12.75]) doorway(on(40.13, z, -90), 1.75, 1.75, 1.15, lime, oaken, { W: 2.95, orders: 2, dep: 0.12, step: 0.2, arms: 0, over: 0.5 });
  { const f = on(11.6, -28.98); doorway(f, 1.15, 2.2, 0, lime, oaken, { W: 1.9, H: 2.62, orders: 1, dep: 0.12, step: 0.18, arms: 0 }); block(f, 0, 0.12, 2.3, 0.3, 2.62, 2.78, lime, 'flrtu'); for (const t of [-1, 0, 1]) shield(f, t * 0.72, 3.32, 0.05, t ? 0.34 : 0.42, lime, 0.46); J.pave([[10.9, -29.2], [12.3, -29.2], [12.6, -26], [10.6, -26]], STONE); }
  doorway(on(-41.6, -5.4, 90), 1.3, 1.6, 0.75, lime, oaken, { W: 2.3, orders: 1, dep: 0.14, step: 0.22, arms: 0 });
  const G = k.at(-254.75, 174.77, -28.82, 2).near; for (const y of [3.5, 6.95]) { block(G, -41.6, -9, 0.2, 37.8, y, y + 0.17, lime, 'rtu'); block(G, 40.08, -18.6, 0.2, 22, y, y + 0.17, lime, 'ltu'); }
}
