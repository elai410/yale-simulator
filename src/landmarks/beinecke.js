// Beinecke Rare Book and Manuscript Library (Gordon Bunshaft of SOM, 1963) and the square before it, Hewitt Quadrangle. A box of
// 15 x 10 x 5 bays, each 8 ft 8 in square, floats over the plaza on four piers: a lattice of Vermont granite, thick where its members
// cross and thin half way, holds sheets of white marble that let the daylight through and glow amber at night. Beside it the garden
// Isamu Noguchi sank into the plaza: a pyramid (the earth), a ring on edge (the sun), a cube on one corner (chance). The same module
// paves the whole square. Sizes come off the 2023 laser scan and photographs, corrected for perspective.
import { ngon, offset, rect } from '../landmark-kit.js';
import { rail } from './arts-parts.js';
import { land } from './hillhouse-parts.js';

export const name = 'Beinecke Library and Hewitt Quadrangle', replaces = ['w114134159'];
const B = 2.6416, H = B / 2, FLOOR = 0.17, RISE = 0.137, TERRACE = FLOOR + 3 * RISE; // the module; the plaza, and the terrace three steps up before Commons
const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }, ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

export function build(k) {
  const F = k.F, UP = [0, 1, 0], st = (wall, doorCol = wall) => k.style('limestone', { win: { type: 'none' }, base: null, cornice: null, crenel: 0, mat: 'panel', roofMat: 'flat', wall, trim: wall, roof: wall, doorCol });
  k.home(8.3, -122.2); const f = k.at(8.31, -122.17, -29.24, -0.2), n = f.near; // +x looks over the square to Woolsey Hall, +z to Wall Street
  const granite = st('#acaeae'), dark = st('#4b4a49'), marble = [st('#e9e5dc', '#d3983a'), st('#e2ded5', '#cb9036'), st('#eeeae1', '#daa143')], vein = st('#d8d2c6', '#b57e31'), frame = st('#5f5446'), solid = { plain: true }, flat = { flags: F.TRIM }; // (TRIM: the bare colour, no joints)
  const glass = k.style('glassy', { wall: '#3e3a35', trim: '#5a5145', glass: '#55636e', doorCol: '#7d5f33', win: { type: 'curtain_wall', w: 1.5, h: 2.1, sp: B, sill: 0 }, floorH: 6, ground: null, base: null });

  // ---- the library
  const TIP = 0.21, DEEP = -0.33, Y0 = 3.64, TOP = 18; // how far the crossings stand out from the grid's plane, and how far the marble lies behind it
  const rim = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]; // round a bay: crossing, half way, crossing...
  for (const [a, count, D] of [[0, 10, 7.5 * B], [90, 15, 5 * B], [180, 10, 7.5 * B], [270, 15, 5 * B]]) {
    const s = f.at(0, 0, a), out = [0, 0, 1], stone = { out, flags: F.TRIM }, glow = { out, flags: F.TRIM | F.GLOW }, X = count / 2 * B;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * B - X;
      for (let j = 0; j < 5; j++) {
        const y = Y0 + (j + 0.5) * B, O = rim.map(([u, v], e) => [x + u * H, y + v * H, e % 2 ? D : D + TIP]), I = rim.map(([u, v], e) => { const r = H - (e % 2 ? 0.19 : 0.285); return [x + u * (i === (u > 0 ? count - 1 : 0) ? H + DEEP : r), y + v * r, D + DEEP]; }); // (at the building's corners the sheets of both fronts end in one line)
        for (let e = 0; e < 8; e++) s.face([O[e], O[(e + 1) % 8], I[(e + 1) % 8], I[e]], granite, stone);
        const r = rnd(i + a, j), m = marble[Math.floor(rnd(j + 7, i + a * 3) * 3)], arc = (u, v) => { const l = [I[u]]; while (u !== v) l.push(I[u = (u + 1) % 8]); return l; };
        if (r < 0.4) { s.face(I, m, glow); continue; } // a clear sheet; or one with a faint vein across it, from one corner of the octagon to another
        const p = Math.floor(r * 80) % 8, q = (p + 3 + Math.floor(rnd(i, j + a) * 3)) % 8, P = I[p], Q = I[q], w = 0.05 + 0.09 * rnd(i + 3, j + a), t = 0.25 + 0.4 * rnd(i + a, j + 5), dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy), c = (rnd(i + a, j + 9) - 0.5) * 0.6;
        const at = (t, o) => [P[0] + dx * t - dy / L * o, P[1] + dy * t + dx / L * o, D + DEEP], A = at(t, c + w), C = at(t + 0.15, c - w); s.face([A, C, P], vein, glow); s.face([A, Q, C], vein, glow); s.face([C, ...arc(p, q)], m, glow); s.face([A, ...arc(q, p)], m, glow);
      }
      for (const [y, g, e] of [[Y0, -1, 2.43], [Y0 + 5 * B, 1, TOP - 0.2]]) { // the fascia under the lowest row and the crown over the highest: their edges wave with the lattice
        const E = D - 0.03, L = Math.max(x - H, 0.03 - X), R = Math.min(x + H, X - 0.03), l = [L, y + g * 0.4, E], c = [x, y + g * 0.25, E], r = [R, y + g * 0.4, E]; s.face([[x - H, y, D + TIP], [x, y, D], c, l], granite, stone); s.face([[x, y, D], [x + H, y, D + TIP], r, c], granite, stone); s.face([c, r, [R, e, E], [L, e, E], l], granite, stone);
      }
    }
    for (let j = 0; j <= 5; j++) { const y = Y0 + j * B, p = [X, y, D + TIP], q = [X + TIP, y, D], tri = d => s.face([p, q, d], granite, { out: [1, 0, 1], flags: F.TRIM }); if (j < 5) tri([X, y + H, D]); if (j) tri([X, y - H, D]); if (j % 5 === 0) tri([X - 0.03, y + (j ? 0.4 : -0.4), D - 0.03]); } // the corners: a narrow facet between two crossings' tips
  }
  const plan = rect(0, 0, 10 * B - 0.06, 15 * B - 0.06); f.band(offset(plan, -0.02), TOP - 0.2, 0.2, 0.09, granite); f.cap(plan, TOP - 0.07, granite); f.cap(plan, 2.43, granite, { flags: F.TRIM, up: false });
  for (const x of [-11.72, 11.72]) for (const z of [-18.32, 18.32]) { const R = w => rect(x, z, w, w); f.loft(R(2.16), -0.3, R(1), 1.87, granite, flat); f.loft(R(0.9), 1.86, R(2.86), 2.44, dark, flat); } // a pyramid of granite in each corner; the weight comes down to it upside down
  f.box(0, 0, 8 * B, 11 * B, -0.4, 2.46, glass, { top: false, flags: F.GLOW }); // the lobby, all glass and bronze, set back under it: a post on every module, a rail at the foot and the head
  for (const [m, D, a] of [[4, 5.5, 0], [5.5, 4, 90]]) for (const t of [0, 180]) { const s = n.at(0, 0, a + t), w = m * B; for (let i = -m; i <= m; i++) s.box(i * B, D * B + 0.03, 0.09, 0.14, FLOOR, 2.43, frame, { ...solid, top: false, sides: j => j === 2 ? false : null }); for (const y of [FLOOR + 0.05, 2.32]) s.box(0, D * B + 0.02, 2 * w, 0.08, y, y + 0.09, frame, { ...solid, sides: j => j ? false : null }); }
  for (const [m, D, a] of [[5, 6.6, 0], [7.5, 4.6, 90]]) for (const t of [0, 180]) for (let i = 0.5 - m; i < m; i++) n.at(0, 0, a + t).face(rect(i * B, D * B, 0.2, 0.2).map(([x, z]) => [x, 2.4, z]), marble[2], { flags: F.TRIM | F.GLOW, out: [0, -1, 0] }); // small lamps in the ceiling round it

  // ---- Noguchi's garden. (The land model is coarse here: the floor is set where it hides the ragged slopes, 2.9 m down; really 4.)
  k.home(45, -105);
  const [x0, x1, z0, z1] = [22.4, 35.8, -10, 9.2], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, DOWN = -2.7, LIP = FLOOR + 1.05, inner = rect(mx, mz, x1 - x0, z1 - z0), outer = offset(inner, 0.5), floor = vein, white = marble[2];
  f.prism(outer, -1.5, LIP, granite, { ...solid, top: false }); f.cap(inner, DOWN, floor, flat);
  inner.forEach((a, i) => { const j = (i + 1) % 4, b = inner[j], P = (p, y) => [p[0], y, p[1]]; f.face([P(a, LIP), P(b, LIP), P(outer[j], LIP), P(outer[i], LIP)], granite, { ...flat, out: UP }); f.face([P(a, LIP), P(b, LIP), P(b, DOWN), P(a, DOWN)], white, { out: [mx - (a[0] + b[0]) / 2, 0, mz - (a[1] + b[1]) / 2] }); });
  n.wall([x0 + 0.07, z1 - 0.6], [x0 + 0.07, z0 + 0.6], DOWN, -0.25, glass, { bays: 7 }); // the reading room looks out through the wall on the library's side
  n.spire(rect(28.9, -5.4, 6.2, 6.4), DOWN - 0.05, DOWN + 2, white, flat);
  const torus = (g, R, r, s, N = 22, M = 8) => { const T = 2 * Math.PI, P = (i, j) => { const a = i / N * T, b = j / M * T, d = R + r * Math.cos(b); return [d * Math.sin(a), d * Math.cos(a), r * Math.sin(b)]; }; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = (i + 0.5) / N * T, b = (j + 0.5) / M * T; g.face([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], s, { ...flat, out: [Math.cos(b) * Math.sin(a), Math.cos(b) * Math.cos(a), Math.sin(b)] }); } }; // a ring on edge
  torus(n.at(24.9, 6.4, 40, DOWN + 1.45), 0.94, 0.4, white); n.at(24.9, 6.4, 40).box(0, 0, 0.9, 0.6, DOWN, DOWN + 0.2, white, solid);
  { const e = [0, 1, 2].map(i => { const a = (i * 120 + 20) * Math.PI / 180; return [Math.sqrt(2 / 3) * Math.cos(a), Math.sqrt(1 / 3), Math.sqrt(2 / 3) * Math.sin(a)]; }), P = t => [0, 1, 2].map(i => [33.3, DOWN + 0.16, 2.5][i] + 1.5 * (t[0] * e[0][i] + t[1] * e[1][i] + t[2] * e[2][i])); // the cube's three edges at its lowest corner
    for (let i = 0; i < 3; i++) for (const s of [0, 1]) n.face([[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => { const t = []; t[i] = s; t[(i + 1) % 3] = u; t[(i + 2) % 3] = v; return P(t); }), white, { ...flat, out: e[i].map(v => v * (s - 0.5)) }); n.loft(rect(33.3, 2.5, 0.9, 0.9), DOWN, rect(33.3, 2.5, 0.5, 0.5), DOWN + 0.35, white, { ...flat, top: true }); }

  // ---- the square: granite slabs on the library's own module
  const pale = ['#aaaeb0', '#a4a8aa', '#b0b3b4'].map(c => st(c));
  const clip = (p, a, v, keep) => { const o = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const A = p[j], C = p[i], d = (A[a] - v) * keep, e = (C[a] - v) * keep; if (d * e < 0) { const t = d / (d - e); o.push([A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t]); } if (e >= 0) o.push(C); } return o; }; // a convex shape cut along x or z
  const slope = (x, z) => -0.2 * ramp(x, 17 * B, 19 * B) * ramp(z, -2.5 * B, -0.5 * B) * ramp(-x, -26 * B, -24 * B) * (1 - ramp(z, 10.5 * B, 12.5 * B)) + (x > 60 ? 0.29 * ramp(x, 26 * B, 29 * B) - 0.5 * ramp(z, 1.5 * B, 3.5 * B) : -0.3 * ramp(z, 10.5 * B, 12.5 * B)); // the slabs follow the land: down to the lawns and Wall Street, up to Woolsey Hall
  const tile = (ring, y, up = () => 0) => { // slabs over a convex shape. The shader rules joints one way only: so every other slab, as on a chessboard, has them turned
    const X = ring.map(p => p[0]), Z = ring.map(p => p[1]), lo = l => Math.floor(Math.min(...l) / B), P = p => [p[0], y + up(...p), p[1]];
    for (let j = lo(Z) - 1; (j + 0.5) * B < Math.max(...Z); j++) for (let i = lo(X); i * B < Math.max(...X); i++) {
      if (Math.abs(i + 0.5) < 4 && Math.abs(j + 1) < 5.5) continue; const c = clip(clip(clip(clip(ring, 1, (j + 0.5) * B, 1), 1, (j + 1.5) * B, -1), 0, i * B, 1), 0, (i + 1) * B, -1), a = (i + j) & 1; if (c.length < 3) continue;
      n.face(c.map(P), pale[Math.floor(rnd(i + 40, j + 60) * 3)], { out: UP, flags: F.PLAIN | F.ROUND, uv: c.map(p => [(p[a] / B - a * 0.5) * 1.6 + 160, 9, 9, 0]) });
    }
  };
  const [cx0, cx1, cz0, cz1] = [x0 - 0.5, x1 + 0.5, z0 - 0.5, z1 + 0.5], W = -21.3, N = -28.6, S = 29.3, S1 = 12.5 * B, WAY = 43, SX = 39.6, LAWN = 50.5, EX = 66.6, EZ = -13, a = 1.5 * B, b = 3.5 * B, U = 60.2;
  for (const r of [[[W, S], [cx0, S], [cx0, N], [W, N]], [[cx0, cz0], [cx1, cz0], [cx1, N], [cx0, N]], [[cx0, S], [cx1, S], [cx1, cz1], [cx0, cz1]], [[cx1, S], [SX, S], [SX, N], [cx1, N]], [[SX, S], [WAY, S], [WAY, -26.4], [SX, -26.4]], [[WAY, S1], [LAWN, S1], [LAWN, -26.4], [WAY, -26.4]],
    [[LAWN, 19.4], [U, 19.4], [U, 9.6], [LAWN, 9.6]], [[LAWN, -6.6], [62, -6.6], [EX, EZ], [55.2, -26.4], [LAWN, -26.4]], [[62, a], [EX, a], [EX, EZ], [62, -6.6]], [[EX, a], [86, a], [86, EZ], [EX, EZ]], [[U, b], [86, b], [86, a], [U, a]]]) tile(r, FLOOR, slope); // (two lawns with trees are left open before Woodbridge Hall)
  const O = [82.8, -39.7], bend = i => { const r = 31.2 - 0.9 * i, z = -25.9 - 0.9 * i, l = []; for (let e = 0; e <= 5; e++) { const w = z + (EZ - z) * e / 5; l.push([O[0] - Math.sqrt(r * r - (w - O[1]) ** 2), w]); } return l; }; // the steps before Commons swing round towards Woolsey Hall in a wide arc
  for (const i of [0, 1]) { const p = bend(i), q = bend(i + 1); n.prism([[SX, p[0][1]], ...p, ...[...q].reverse(), [SX, q[0][1]]], -1.5, FLOOR + (i + 1) * RISE, pale[i], solid); }
  { const p = [[SX, -27.7], ...bend(2)]; for (let i = 0; i + 1 < p.length; i++) n.wall(p[i], p[i + 1], -1.5, TERRACE, pale[0], solid); tile([...p, [86.5, EZ], [86.5, -31.6], [79.4, -38.8], [SX, -38.8]], TERRACE); tile([[14, N], [SX, N], [SX, -38.8], [14, -38.8]], TERRACE); n.wall([14, -38.8], [14, N], -1.5, TERRACE, pale[0], solid); }
  f.pave([[W, S], [WAY, S], [WAY, S1 + 1], [LAWN, S1 + 1], [LAWN, 19.4], [U, 19.4], [U, 9.6], [LAWN, 9.6], [LAWN, -6.6], [62, -6.6], [62, b], [86, b], [86.5, -31.6], [79.4, -38.8], [14, -38.8], [14, N], [W, N]], '#a9acad');
  // the way in from High Street: six steps down, slabs along the bed under Book and Snake's garden, its low wall and hedge
  const iron = st('#3b3a38'), leaf = st('#688f54'), CAP = 1.75; // CAP: the top of the walls round the square
  { const L = -32.4, R = -37.9, lime = st('#dfd9cd'), bed = [[11, -43.3], [12.3, -41.4], [14.7, -41.3], [14.7, -38.8], [14, -38.8], [14, R], [-17, R]];
    tile([[-17, L], [14, L], [14, R], [-17, R]], TERRACE); tile([[14.7, -38.8], [16.5, -38.8], [16.35, -41.35], [14.7, -41.3]], TERRACE); tile([[12.3, -41.4], [16.35, -41.35], [16.2, -43.3], [11, -43.3]], TERRACE); for (let i = 1; i < bed.length; i++) n.wall(bed[i - 1], bed[i], -1.5, TERRACE, pale[0], solid);
    n.at(-21.6, (L + R) / 2, 90, TERRACE).steps(0, 0, L - R, 6, pale[2], { rise: 0.163, run: 0.767 }); for (const z of [L - 0.1, R + 0.25]) rail(n, [-21.8, TERRACE + 0.98, z], [-16.8, TERRACE, z], iron);
    { const y = TERRACE + 6 * 0.163, Z = [L, L - 1.4, L - 2.8, L - 4.2, R], e = Math.max(...Z.flatMap(z => [-25, -24.4, -23.8, -23.2].map(x => land(f, x, z)))) + 0.012, slab = p => n.face(p, pale[1], { out: UP, flags: F.PLAIN | F.ROUND, uv: p.map((_, i) => [160.3 + (i % 3 ? 1 : 0), 9, 9, 0]) });
      slab([[-25, e, L], [-21.6, y, L], [-21.6, y, R], [-25, e, R]]); for (let i = 1; i < 5; i++) slab([[-25.3, land(f, -25.3, Z[i - 1]) + 0.012, Z[i - 1]], [-25, e, Z[i - 1]], [-25, e, Z[i]], [-25.3, land(f, -25.3, Z[i]) + 0.012, Z[i]]]);
      n.wall([-21.6, R], [-25, R], -1, [y, e], pale[0], solid); n.wall([-25, L], [-23.6, L], -1, [e, e + (y - e) * 1.4 / 3.4], pale[0], solid); } // almost level from the walk to the first step
    f.pave([[-23.9, L + 0.3], [14, L + 0.3], [14, -38.8], [16.5, -38.8], [16.2, -43.3], ...bed.slice(0, 6), [-21.2, R], [-23.9, -37.6]], '#a9acad'); f.pave([[-22.5, R], ...bed.slice(0, 6).reverse(), [-22.5, -43.3]], '#7d6353');
    n.box(-7.7, -43.5, 33.4, 0.34, -1, 2.82, lime, { ...solid, top: false }); n.box(-7.7, -43.5, 33.5, 0.46, 2.7, 2.84, lime, solid); n.box(-22.6, -41.1, 0.3, 4.7, -1, 2.3, lime, solid); n.loft(rect(-7.7, -44.15, 33, 1.1), 0.9, rect(-7.7, -44.15, 33, 1), 3.3, leaf, { ...flat, top: true });
    for (const [x, z, r, h] of [[-18.2, -41.1, 1.25, 1.7], [-14.1, -40.9, 1.35, 1.6], [-10.3, -40.4, 1.3, 1.8], [-6.7, -40.6, 1.2, 1.55], [-2.3, -40.9, 1.4, 1.7]]) n.lathe(x, z, [[r * 0.8, -0.3], [r, 0.55], [r * 0.92, h * 0.68], [r * 0.6, h * 0.95], [0, h + 0.1]], leaf, { ...flat, n: 9 }); n.loft(rect(7.2, -41, 8.8, 1.7), -0.3, rect(7.2, -41, 8.6, 1.4), 1.5, leaf, { ...flat, top: true }); } // round yews and a clipped hedge
  // the walls round it, all as high as a person: broad ones of granite with wells that light the rooms below, and towards Rose Walk two narrow ones with a hedge between them
  const block = (x0, x1, z0, z1, y = CAP, s = granite, y0 = -1.5) => n.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y, s, solid), well = (...r) => block(...r, CAP + 0.012, dark, CAP - 0.1);
  block(W, SX, -30.8, N); block(SX - 2.7, SX, N, -25); tile([[W, -30.8], [14, -30.8], [14, -32.4], [W, -32.4]], TERRACE); well(28.5, 31.5, -30.3, -29.2); well(33.5, 36.5, -30.3, -29.2); f.pave([[W, -32.4], [14, -32.4], [14, N], [W, N]], '#a9acad');
  block(-23.6, -23.28, -32.4, 30.6); block(W - 0.56, W, -32.4, 30.6); block(-23.28, W - 0.56, -32.4, -32.1); block(-23.28, W - 0.56, 30.3, 30.6); n.loft(rect(-22.57, -0.75, 1.42, 62.1), 1, rect(-22.57, -0.75, 1.3, 62), 1.95, leaf, { ...flat, top: true });
  block(W, -17.9, 28.8, 30.6); well(-20.9, -18.3, 29.1, 30.3); block(-14.4, SX, 28.8, 30.6); block(SX - 2.7, SX, 24.9, 28.8); well(-14, -9.6, 29.1, 30.3); well(2.5, 14.2, 29.1, 30.3);
  n.at(-16.15, 30.5, 180, FLOOR).steps(0, 0, 3.5, 3, pale[2], { rise: 0.14, run: 0.5 }); block(-17.9, -14.4, 30.5, 31.6, FLOOR + 0.42, pale[1]); // steps up to Alexander Walk
  n.box(76.4, EZ + 0.3, 20.2, 0.6, -1.5, 1.2, granite, solid); n.box(68.8, -33.3, 13, 0.7, -1.5, TERRACE + 0.6, granite, solid);
  n.box(SX - 1.3, 30.63, 0.9, 0.06, 0.95, 1.52, dark, solid); for (const x of [45.6, 48.1]) n.cyl(x, 28.4, 0.12, -0.5, 0.95, dark, { n: 8 }); for (const [x, z] of [[17, 25.4], [20.5, 25.4], [28.5, -25.2], [32, -25.2]]) n.loft(rect(x, z, 1.5, 0.5), 0, rect(x, z, 1.95, 0.8), FLOOR + 0.42, granite, { ...flat, top: true }); // the library's name; bollards; benches

  // ---- what stands on it. The Ledyard flagstaff: a green bronze foot on stepped stone
  const tan = st('#cabda4'), bronze = st('#7fa898'), pole = st('#515b55'), gilt = st('#c6a458'), red = st('#ae493b'), blue = st('#46536e'), [px, pz] = [54.4, -21];
  [[2.35, 0.15], [1.9, 0.3], [1.45, 0.45], [1.15, 0.95]].forEach(([r, y]) => n.prism(ngon(px, pz, r, 8), y > 0.2 ? 0 : -1.5, FLOOR + y, tan, solid)); n.box(px, pz + 0.55, 0.66, 1.15, FLOOR + 0.56, FLOOR + 0.84, dark, solid);
  n.lathe(px, pz, [[0.9, 1.1], [0.9, 1.35], [0.78, 1.45], [0.55, 1.9], [0.5, 2.15], [0.62, 2.3], [0.44, 2.45], [0.44, 2.62], [0.62, 2.75], [0.42, 2.9], [0.34, 2.95], [0.36, 3.3], [0.24, 3.35]], bronze, { n: 16 });
  f.lathe(px, pz, [[0.22, 3.3], [0.17, 12], [0.09, 20.2]], pole, { n: 10 }); n.lathe(px, pz, [[0.12, 20.2], [0.2, 20.32], [0.1, 20.45], [0.16, 20.65], [0, 21.05]], gilt, { n: 10 });
  const wave = (u, v) => [px + 0.12 + u * 2.6, 19.1 - v * 1.5 - u * u * 0.5, pz + Math.sin(u * 5.2 + 0.4) * 0.16 * u], strip = (v0, v1, m, s, o = 0) => { for (const t of [1, -1]) n.sheet([v0, v1].map(v => Array.from({ length: m + 1 }, (_, u) => { const p = wave(u / 5, v); p[2] += t * o; return p; })), s, { flags: F.TRIM | F.ROUND, out: [0, 0, t] }); }; // the flag, in a light wind
  for (let i = 0; i < 7; i++) strip(i / 7, (i + 1) / 7, 5, i % 2 ? white : red); strip(-0.01, 4 / 7, 2, blue, 0.03);
  const bar = (g, A, C, r, s, m = 8) => { // a round bar between two points
    const d = C.map((v, i) => v - A[i]), L = Math.hypot(...d), w = d.map(v => v / L), t = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : UP, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], u = cross(w, t), Lu = Math.hypot(...u), e = u.map(v => v / Lu), h = cross(w, e), P = (Q, i, R = r) => { const a = i / m * 2 * Math.PI; return Q.map((v, q) => v + R * (Math.cos(a) * e[q] + Math.sin(a) * h[q])); };
    for (let i = 0; i < m; i++) g.face([P(A, i), P(A, i + 1), P(C, i + 1), P(C, i)], s, { ...flat, out: P([0, 0, 0], i + 0.5) }); for (const [Q, sg] of [[A, -1], [C, 1]]) g.face(Array.from({ length: m }, (_, i) => P(Q, i)), s, { ...flat, out: w.map(v => v * sg) });
  };
  { // the cenotaph of the First World War: a tablet over a frieze of arms, an eagle at each end
    const c = n.at(47, -32.2, 0, TERRACE), box = (w, d, y0, y1, s = tan) => c.box(0, 0, w, d, y0, y1, s, solid), pale = marble[1];
    box(6, 3.4, -0.5, 0.38); c.loft(rect(0, 0, 4.6, 2), 0.38, rect(0, 0, 4.35, 1.75), 0.79, tan, flat); box(4.2, 1.6, 0.7, 1.75); box(4.35, 1.75, 1.75, 1.89); box(4.15, 1.55, 1.88, 3.02); c.band(rect(0, 0, 4.15, 1.55), 3.0, 0.22, 0.2, tan); box(4.1, 1.5, 3.2, 3.42);
    for (const t of [0, 180]) { const s = c.at(0, 0, t); s.box(0, 0.78, 2.9, 0.08, 1.98, 2.9, dark, solid); [1.9, 2, 2, 2.1, 1.7].forEach((w, i) => s.box(0, 0.83, w, 0.03, 2.72 - i * 0.16, 2.79 - i * 0.16, gilt, solid)); s.box(0, 0.8, 2.3, 0.08, 0.86, 1.68, pale, solid);
      for (const q of [-1, 1]) { s.face([[q * 1.95, 1.62, 0.84], [q * 1.25, 1.7, 0.84], [q * 1.25, 1.05, 0.84], [q * 1.5, 0.86, 0.84], [q * 1.85, 1.15, 0.84]], pale, { ...flat, out: [0, 0, 1] }); s.ball(q * 2.02, 0.74, 1.6, 0.15, pale, { n: 8, m: 4 }); } }
    for (const q of [-1, 1]) bar(c, [q * 1.88, 3.55, -0.7], [q * 1.88, 3.55, 0.7], 0.17, tan, 10);
  }
  f.light(0, 0, 0, 26, 2.6, 0.5); // the lobby lights the plaza under the box
}
