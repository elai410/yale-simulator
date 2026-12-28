// Edward P. Evans Hall, the School of Management (Foster + Partners, 2014), on Whitney Avenue: a glass building round a garden court,
// all under one thin white roof that reaches out over the avenue on fifteen slender columns. Behind them stand two great drums of dark
// blue glass, two clear stair cylinders, and the library, a glass box held up over the entrance; at the back is an oval hall with a
// roof of its own. The scan closed the court and knows only the roof, so the building is made here, from the scan's heights and photographs.
import { ngon, offset, rect } from '../landmark-kit.js';

export const name = 'School of Management', replaces = ['r3959340'];
const X0 = -45, X1 = 27.6, Z = 55.3, UNDER = 18.7, TOP = 19.55, BAY = 7.7; // the roof's edges, its underside and its top, and how far apart the columns stand
const [CX0, CX1, CZ0, CZ1] = [-16.3, 14.5, -24.3, 3.5], SOUTH = 53.5, NORTH = -53.5, EAST = 26.4, BACK = -27; // the opening over the court; the planes of the glass walls, back from the roof's edge
const oval = (x, z, a, b, n = 32) => ngon(0, 0, 1, n).map(([p, q]) => [x + p * a, z + q * b]), turn = (a, b) => -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;

export function build(k) {
  k.home(606, -516); const f = k.at(610.65, -514.28, -20.27, 1.3), F = k.F, plain = { plain: true }; // -x faces Whitney Avenue, -z the Peabody's side
  const S = (o, win = { type: 'none' }) => k.style('glassy', { ground: 'same', parapet: 0, mat: 'plain', ...o, win }), flat = (wall, o) => S({ wall, trim: wall, roof: wall, ...o });
  const glazed = (glass, wall, trim, floorH, sp, sill, h) => S({ glass, wall, trim, floorH }, { type: 'ribbon', w: sp - 0.3, h, sp, sill }); // sheets of glass h high in each storey, a mullion in every bay
  const white = flat('#d8dad9', { roof: '#d3d3cf' }), under = flat('#dccfb8'), beams = flat('#c3beb4'), slab = flat('#a3abb2'), plinth = flat('#474d56', { mat: 'panel' }), drum = flat('#2a3759', { mat: 'panel' }), deck = flat('#bdbab2'), bed = flat('#7f8a55'), lawn = flat('#86a055'), paving = flat('#c3c1bb');
  const blue = glazed('#46608f', '#31436b', '#c3cbd2', 3.88, 3.3, 0.86, 1.72), clear = glazed('#74878f', '#98a3ab', '#8d99a3', 3.65, 1.6, 0.36, 3.2), foot = glazed('#56676e', '#5f6a72', '#7d8890', 9, 2, 0.08, 5.05), hall = glazed('#6f838a', '#8d99a3', '#98a3ab', 9, 2, 0.08, 6.45);

  // --- the roof: a thin white edge, the underside sloping in from it, and beams from column to column
  const edge = rect((X0 + X1) / 2, 0, X1 - X0, Z * 2), hole = [[CX0, CZ1], [CX1, CZ1], [CX1, CZ0], [CX0, CZ0]], inner = offset(edge, -1.3);
  const around = (e, y, s, o) => { for (const [a, b, c, d] of [[X0 + e, CX0, e - Z, Z - e], [CX1, X1 - e, e - Z, Z - e], [CX0, CX1, e - Z, CZ0], [CX0, CX1, CZ1, Z - e]]) f.cap(rect((a + b) / 2, (c + d) / 2, b - a, d - c), y, s, o); }; // four strips about the opening
  around(0, TOP, white); around(1.3, UNDER, under, { up: false }); f.prism(edge, TOP - 0.34, TOP, white, { ...plain, top: false }); hole.forEach((a, i) => f.wall(hole[(i + 1) % 4], a, UNDER, TOP, white, plain));
  edge.forEach((a, i) => { const j = (i + 1) % 4, b = edge[j], c = inner[j], d = inner[i]; f.face([[a[0], TOP - 0.34, a[1]], [b[0], TOP - 0.34, b[1]], [c[0], UNDER, c[1]], [d[0], UNDER, d[1]]], under, { out: [0, -1, 0] }); });
  for (const [x, z, w, d] of [[-1.6, 39.3, 25.8, 12], [-18.4, 46, 13.4, 6.4], [14.8, 45.4, 11.8, 7.6]]) f.box(x, z, w, d, TOP, TOP + (w > 20 ? 2.05 : 1.9), deck, plain); // plant on the roof
  const beam = (x, z, w, d) => { f.near.cap(rect(x, z, w, d), UNDER - 0.16, beams, { up: false }); f.near.prism(rect(x, z, w, d), UNDER - 0.16, UNDER, under, { ...plain, top: false }); };
  for (let i = 0; i < 15; i++) { const z = (i - 7) * BAY; f.cyl(-43.9, z, 0.29, -4, UNDER, white, { n: 12, cap: false }); beam(-36.2, z, 15, 0.7); } beam(-43.9, 0, 0.7, 107);

  // --- the glass walls, left to right from outside. skin: one wall, its bays stretched to fill it from end to end; lap 0.5: mullions on its ends
  const skin = (g, L, y0, y1, s, ft = y0, lap = 0) => { const q = g.part, N = g.dir([0, 0, 1]), sp = k.win(s).sp, n = lap ? 1 : Math.max(1, Math.round(L / sp)); q.face(N[0], N[1], N[2], s, 0, 0, 0);
    const v = (x, y) => { const P = g.pt([x, y, 0]); return q.v(P[0], P[1], P[2], (n * (L - x) / L + lap) * sp, y - ft, y1 - ft, (n + 2 * lap) * sp); }, a0 = v(0, y0), b0 = v(L, y0), a1 = v(0, y1), b1 = v(L, y1); q.facing(b0, a0, a1); q.facing(b0, a1, b1); };
  const glass = (a, b, y0, y1, s, { foot: ft = y0, bays = 0, base = null } = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at(a[0], a[1], turn(a, b)); skin(g, L, y0, y1, s, ft); // bays: between white fins; base: the dark foot, where the land falls away
    if (base !== null) { const M = L + 0.12; g.wall([-0.12, 0.12], [M, 0.12], base, y0, plinth, plain); g.face([[-0.12, y0, 0.12], [M, y0, 0.12], [M, y0, 0], [-0.12, y0, 0]], plinth, { out: [0, 1, 0] }); }
    if (bays) for (let i = 0; i <= bays; i++) g.box(Math.min(Math.max(L * i / bays, 0.2), L - 0.2), 0.2, 0.42, 0.44, y0, y1, white, { ...plain, top: false, sides: j => j === 2 ? false : null }); };
  const round = (ring, y0, y1, s, ft = y0) => ring.forEach((b, i) => { const a = ring[(i + ring.length - 1) % ring.length]; skin(f.at(a[0], a[1], turn(a, b)), Math.hypot(b[0] - a[0], b[1] - a[1]), y0, y1, s, ft, 0.5); });
  glass([-35.7, 37], [-35.7, SOUTH], -0.7, UNDER, blue, { bays: 2, base: -5 }); glass([-35.7, SOUTH], [EAST, SOUTH], -0.7, UNDER, blue, { bays: 7, base: -9 }); glass([BACK, 37], [-35.7, 37], -0.7, UNDER, blue, { base: -3 }); // the wings
  glass([EAST, SOUTH], [EAST, 14.5], -0.7, UNDER, blue, { bays: 4, base: -7 }); glass([EAST, -37.6], [EAST, NORTH], -0.7, UNDER, blue, { bays: 2 }); glass([EAST, NORTH], [-34, NORTH], -0.7, UNDER, blue, { bays: 7, base: -2 });
  glass([EAST, 14.5], [EAST, -37.6], -0.7, UNDER, clear, { foot: -0.15, bays: 6 }); glass([BACK, -37], [BACK, 37], 3.5, UNDER, clear, { foot: -0.15 }); for (const [z0, z1] of [[-37, -15], [-8.6, 37]]) glass([BACK, z0], [BACK, z1], -2, 3.5, foot); // the middle
  const C = [CX0 - 0.9, CX1 + 0.9, CZ0 - 0.9, CZ1 + 0.9], round4 = [[C[0], C[3]], [C[0], C[2]], [C[1], C[2]], [C[1], C[3]]]; for (let i = 1; i < 4; i++) glass(round4[i], round4[(i + 1) % 4], -0.8, UNDER, clear, { foot: -0.15, bays: 4 }); // the garden court
  glass(round4[0], round4[1], 3.5, UNDER, clear, { foot: -0.15, bays: 4 }); glass(round4[0], [C[0], -8.6], -2, 3.5, foot); glass([C[0], -15], round4[1], -2, 3.5, foot);

  // --- the drums and the stair cylinders on the avenue
  for (const [x, z] of [[-34, -45], [-33.6, 23.4]]) { const o = r => ngon(x, z, r, 32); f.prism(o(8.7), 3, UNDER, drum, { ...plain, top: false }); f.cap(o(8.7), 3, drum, { up: false }); f.near.band(o(8.7), 2.9, 0.22, 0.05, plinth); round(o(8.2), -2.5, 3, foot); }
  for (const [x, z] of [[-34.2, -30], [-33.4, 6.7]]) { const o = ngon(x, z, 3.1, 14); round(o, -2, UNDER, clear, -3.8); for (const y of [3.5, 7.15, 10.8, 14.45]) f.near.band(o, y - 0.02, 0.4, 0.07, slab); }

  // --- the library over the entrance, and under it the way through to the court
  const BX = [-38.5, BACK, -24.8, 3.4], box = [[BX[1], BX[2]], [BX[0], BX[2]], [BX[0], BX[3]], [BX[1], BX[3]]], sill = offset(rect((BX[0] + BX[1]) / 2, (BX[2] + BX[3]) / 2, BX[1] - BX[0], BX[3] - BX[2]), 0.12);
  for (let i = 0; i < 3; i++) glass(box[i], box[i + 1], 4.7, UNDER, clear, { foot: 3.75 }); f.prism(sill, 3.5, 4.7, slab, plain); f.cap(sill, 3.5, under, { up: false });
  for (const z of [-21.5, -14.5, -7.5, -0.5]) f.cyl(-35.5, z, 0.3, -2, 3.5, white, { n: 12, cap: false });
  { const x0 = BACK, x1 = C[0], z0 = -15, z1 = -8.6; glass([x0, z0], [x1, z0], -2, 3.5, foot); glass([x1, z1], [x0, z1], -2, 3.5, foot); f.cap(rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0), 3.5, under, { up: false });
    for (const [x, t] of [[x0, -90], [x1, 90]]) { const g = f.at(x, (z0 + z1) / 2, t); g.box(0, 0.1, z1 - z0 + 0.6, 0.5, 2.85, 3.5, slab, plain); for (const e of [-1, 1]) g.box(e * (z1 - z0) / 2, 0.1, 0.3, 0.5, -1.5, 2.85, slab, { ...plain, top: false }); } }

  // the drive before it: a loop of pale concrete round a bed of mulch, and its way down to the street (a street photograph of July 2025; the bed's place and size to about a metre). Painted over the survey's tar
  const drive = k.at(0, 0, 0, 0); for (const r of [[[577.6, -581.5], [576.3, -581.5], [574.9, -581.3], [569.5, -578.5], [565.8, -568.1], [568.7, -562.6], [569.6, -561.5], [570.3, -561.2], [571.6, -561.0], [572.2, -561.4], [573.0, -560.3], [574.5, -560.1], [575.9, -560.4], [577.4, -560.8], [580.0, -562.1], [584.4, -573.8], [584.2, -575.2], [583.8, -576.6], [583.3, -577.8], [582.5, -578.9], [581.5, -579.9], [580.3, -580.6], [579.1, -581.2]], [[564.4, -569.5], [567.6, -578.4], [564.8, -580.1], [561.3, -570.6]]]) drive.pave(r, '#cdc6b8', 'road');
  drive.pave(Array.from({ length: 20 }, (_, i) => [574.5 + 2.4 * Math.cos(i * Math.PI / 10), -572.1 + 2.4 * Math.sin(i * Math.PI / 10)]), '#d6d0c3', 'road'); drive.pave(Array.from({ length: 20 }, (_, i) => [574.5 + 2.1 * Math.cos(i * Math.PI / 10), -572.1 + 2.1 * Math.sin(i * Math.PI / 10)]), '#7a5a48', 'road');
  // --- the ground: paving before and under the library and through to the court; planting between the columns and the glass, down the slope
  const drape = (x0, x1, z0, z1, nx, nz, s, up) => { // a little over the land, and higher at the corners where the land would come through between them
    const at = (i, j) => { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, P = f.pt([x, 0, z]); return [x, k.ground(P[0], P[2]) - P[1], z]; }, G = Array.from({ length: nz + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => at(i, j))), H = G.map(r => r.map(p => p[1] + up)), Q = [0.25, 0.5, 0.75];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = [[j, i], [j, i + 1], [j + 1, i], [j + 1, i + 1]], [p, q, r, t] = c.map(([a, b]) => G[a][b][1] + up), m = Math.max(0, ...Q.flatMap(v => Q.map(u => at(i + u, j + v)[1] + 0.04 - Math.min((p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + t * u) * v, p + (t - p) * Math.min(u, v) + (u > v ? q - p : r - p) * Math.abs(u - v))))); for (const [a, b] of c) H[a][b] = Math.max(H[a][b], G[a][b][1] + up + m); }
    f.sheet(G.map((r, j) => r.map(([x, , z], i) => [x, H[j][i], z])), s);
    const E = 0.3, west = x0 < -44 ? E * nx / (x1 - x0) : 0, north = z0 < -55 ? E * nz / (z1 - z0) : 0, south = z1 > 54 ? E * nz / (z1 - z0) : 0, J = [...G.keys()], I = [...G[0].keys()]; // its outer edges slope down to the lawn, the corners with them
    const bank = (J, I) => f.near.sheet([J.flatMap(j => I.map(i => [G[j][i][0], H[j][i], G[j][i][2]])), J.flatMap(j => I.map(i => { const [x, y, z] = at(i - (i ? 0 : west), j - (j ? 0 : north) + (j === nz ? south : 0)); return [x, y - 0.05, z]; }))], s);
    if (west) bank(J, [0]); if (north) bank([0], I); if (south) bank([nz], I); };
  drape(-45, -38, -16.6, -7, 2, 2, paving, 0.08); drape(-38, BACK, -25, 3.6, 3, 6, paving, 0.08); drape(BACK, C[0], -15, -8.6, 3, 2, paving, 0.08); drape(-45.5, -38, -55.6, -16.6, 2, 9, bed, 0.1); drape(-38, BACK, -55.6, -25, 3, 7, bed, 0.1); drape(-45.5, -38, -7, 3.6, 2, 3, bed, 0.1); drape(-45.5, BACK, 3.6, 54.7, 5, 13, bed, 0.12);
  f.pave([[-46.2, -56.3], [BACK, -56.3], [BACK, -25], [-38, -25], [-38, -16.6], [-46.2, -16.6]], '#7f8a55'); f.pave([[-46.2, -7], [-38, -7], [-38, 3.6], [BACK, 3.6], [BACK, 55], [-46.2, 55]], '#7f8a55'); // no blade grows close to a bed: green under it, so that the lawn begins at a clean line
  f.cap(rect((C[0] + C[1]) / 2, (C[2] + C[3]) / 2, C[1] - C[0], C[3] - C[2]), -0.02, paving); f.prism(rect((C[0] + C[1]) / 2 + 1.2, (C[2] + C[3]) / 2, C[1] - C[0] - 8.4, C[3] - C[2] - 6.4), -0.1, 0.08, lawn, plain);

  // --- at the back: two lower wings, and the oval hall on its dark base, a terrace round it under a white disc
  for (const [z0, z1, base, n] of [[-51, -37.6, -4, 2], [14.5, SOUTH + 0.3, -9, 4]]) { const X = 33.7; glass([X, z1], [X, z0], -0.7, 11.4, blue, { bays: n, base }); glass([X, z0], [EAST, z0], -0.7, 11.4, blue, { base }); glass([EAST, z1], [X, z1], -0.7, 11.4, blue, { base }); const q = rect((EAST + X) / 2, (z0 + z1) / 2, X - EAST + 0.5, z1 - z0 + 0.5); f.prism(q, 11.4, 11.8, white, plain); f.cap(q, 11.4, white, { up: false }); }
  f.wall([EAST - 0.12, SOUTH], [EAST - 0.12, SOUTH + 0.42], -9, -0.7, plinth, plain); // where the southern one steps out
  { const [x, z] = [33.1, -11.5], o = (a, b) => oval(x, z, a, b); f.prism(o(12.3, 15), -7, 4.6, plinth, { ...plain, roof: deck }); f.near.band(o(12.3, 15), 4.4, 0.24, 0.06, slab); round(o(8.6, 10.9), 4.6, 11.5, hall); f.prism(o(11, 13.4), 11.75, 12.1, white, plain); f.cap(o(11, 13.4), 11.75, under, { up: false }); f.prism(o(8.7, 11), 11.4, 11.8, white, { ...plain, top: false });
    for (let i = -4; i <= 4; i++) { const a = i * 20 * Math.PI / 180; f.cyl(x + 10 * Math.cos(a), z + 12.3 * Math.sin(a), 0.2, 4.6, 11.75, white, { n: 8, cap: false }); } // columns under the disc, and the terrace's rail
    f.near.band(o(12.05, 14.75), 5.62, 0.07, 0.05, white); o(12.07, 14.77).forEach(([p, q]) => { if (p > 27) f.near.box(p, q, 0.05, 0.05, 4.6, 5.65, white, { flags: F.TRIM, top: false }); }); }
}
