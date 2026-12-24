// The Robert N. Giaimo Federal Building, 150 Court Street (1970s): a limestone frame round one long sheet of black glass, a passage two
// storeys high cut through it to Federal Plaza, and there "On High" (Alexander Liberman, 1979), red steel tubes cut at a slant. The frame
// from photographs, heights from the scan; the sculpture was worked out from four photographs of it, to a few centimetres.
import { ngon, rect } from '../landmark-kit.js';
import { front3, letters, run } from './classical-parts.js';

export const name = 'Robert N. Giaimo Federal Building', replaces = ['w207550493'];
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16;

// A steel tube of radius r round the line through A along D. Its two ends are planes: how far along the line each stands, and its
// normal. Where the planes cross nothing is left of the tube, so a tongue of steel remains. The inside has its own, deeper red.
function tube(f, A, D, [a, b], R, s, inside) {
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], e = Math.hypot(...D), d = D.map(v => v / e), w = cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), l = Math.hypot(...w), U = w.map(v => v / l), V = cross(d, U);
  for (const [r, col, sg] of [[R, s, 1], [R - 0.05, inside, -1]]) {
    const end = ([m, N]) => [m, -r * dot(U, N) / dot(d, N), -r * dot(V, N) / dot(d, N)], [p, q] = [end(a), end(b)], m = q[0] - p[0], M = Math.hypot(q[1] - p[1], q[2] - p[2]), t0 = Math.atan2(q[2] - p[2], q[1] - p[1]), h = m >= M ? Math.PI : Math.acos(-m / M) * 0.99, at = (o, t) => { const c = Math.cos(t), n = Math.sin(t), z = o[0] + o[1] * c + o[2] * n; return [0, 1, 2].map(i => A[i] + r * (U[i] * c + V[i] * n) + d[i] * z); };
    for (const i of [0, 1]) { const from = t0 + (i - 1) * h, N = Math.max(3, Math.round(h / 0.36)), T = Array.from({ length: N + 1 }, (_, j) => from + h * j / N), c = from + h / 2; f.sheet([p, q].map(o => T.map(t => at(o, t))), col, { flags: TRIM, out: [0, 1, 2].map(k => sg * (U[k] * Math.cos(c) + V[k] * Math.sin(c))) }); }
  }
}

export function build(k) {
  const none = { type: 'none' }, S = (c, o) => k.style('limestone', { wall: c, trim: c, roof: c, roofMat: 'flat', mat: 'plain', win: none, base: null, cornice: null, eave: 0, ...o }), pane = (h, sill, floorH) => ({ win: { type: 'ribbon', w: 1.82, h, sp: 1.825, sill }, floorH });
  const M = S('#c0b3a0', { mat: 'panel', roof: '#a59e93' }), beam = S('#c6baa7'), black = S('#2a3a49', { trim: '#8b8880', glass: '#1d2833', ...pane(1.75, 1.05, 3.35) }), dark = S('#2b2f34', { trim: '#4e5254', glass: '#333e4a', ...pane(2.6, 0.6, 8) }), shop = S('#2b2f34', { trim: '#4e5254', glass: '#333e4a', ...pane(3.2, 0.6, 8) }), lobby = S('#75827d', { trim: '#9aa39d', glass: '#64807b', win: { type: 'curtain_wall', w: 1.7, h: 3, sp: 1.75, sill: 0.15 }, floorH: 3.5 });
  const granite = S('#a28d7e'), slats = S('#5b4a3e', { mat: 'ribs' }), lamp = S('#b9b09f', { doorCol: '#ffe1a6' }), door = S('#8d9087', { doorCol: '#7d8178', win: { type: 'door', w: 1.7, h: 2.9 } });
  const red = S('#c4473a'), deep = S('#9c3329'), pot = S('#999894'), green = S('#66763f'), dusk = S('#4d6146'), soil = granite;
  k.home(295, 461);
  const f = k.at(294.94, 461.38, -29.28, -4.6), n = f.near, X = 11.95, Z = 41.6, B = 9.225, P = i => (i - 4) * B, E = 36.5, N0 = P(1) + 0.4, N1 = P(3) - 0.4; // +x Orange Street, -x Federal Plaza, -z Court Street; half width and length; one bay, its piers P(0…8); the glass ends at E; the passage lies between N0 and N1

  // ---- the ends and the frame: stone below, the band of black glass, a row of openings under a deep cornice, and the plant on the roof
  const all = rect(0, 0, 2 * X, 2 * Z); f.box(0, (N0 - Z) / 2, 2 * X, N0 + Z, -1.5, 7.2, M, NT); f.box(0, (E + Z) / 2, 2 * X, Z - E, -1.5, 7.2, M, NT); f.prism(all, 7.2, 7.8, beam, NT); f.prism(all, 21.2, 21.5, beam, NT); f.prism(all, 23.4, 25.9, M, PL);
  for (const e of [-1, 1]) { f.box(0, e * (Z - 0.95), 2 * X, 1.9, 7.8, 21.2, M, NT); f.box(0, e * (Z - 0.95), 2 * X, 1.9, 21.5, 23.4, M, NT); } f.box(0, 0, 17, 66, 25.8, 29, M, PL); f.box(0.5, -5, 10, 12, 28.9, 34.3, M, PL);
  for (const e of [-1, 1]) { const g = f.at(0, 0, e * 90), m = g.near, u = z => -e * z, wall = (a, b, d, y0, y1, s, o) => g.wall([Math.min(u(a), u(b)), d], [Math.max(u(a), u(b)), d], y0, y1, s, o), box = (a, b, d, t, y0, y1, s, o) => g.box((u(a) + u(b)) / 2, d - t / 2, Math.abs(a - b), t, y0, y1, s, o), strip = (a, b, d0, d1, y, s, up) => g.cap(rect((u(a) + u(b)) / 2, (d0 + d1) / 2, Math.abs(a - b), Math.abs(d1 - d0)), y, s, { flags: TRIM, up }), fr = { ...NT, sides: j => j === 2 ? false : null }, thin = { ...front3, flags: TRIM };
    wall(-E, E, X - 0.1, 7.7, 21.48, black, { bays: 40 }); strip(-Z, Z, X - 0.12, X, 7.8, beam, true); for (let i = 0; i < 4; i++) m.box(0, X - 0.07, 2 * E, 0.06, 8.3 + i * 3.35, 8.37 + i * 3.35, black, thin); m.box(0, X - 0.06, 2 * E, 0.08, 7.8, 7.92, black, thin); // four storeys of glass
    for (const o of [-1, 1]) { if (e > 0) { wall(o * (E + 0.8), o * (Z - 1.9), X - 0.1, 7.7, 21.48, black, { bays: 1 }); box(o * E, o * (E + 0.8), X, 0.12, 7.8, 21.2, beam, fr); } else box(o * E, o * (Z - 1.9), X, 0.12, 7.8, 21.2, M, fr); }
    wall(1.9 - Z, Z - 1.9, X - 0.7, 20.8, 24.3, dark, { bays: 42 }); strip(-Z, Z, X - 0.72, X, 21.5, beam, true); strip(-Z, Z, X - 0.72, X, 23.4, beam, false); for (let i = 0; i < 9; i++) box(P(i) - 0.4, P(i) + 0.4, X, 0.72, 21.5, 23.4, beam, fr); // the top storey
    wall(N1, E, X - 0.45, 3.9, 7.5, dark, { bays: 24 }); strip(N1, E, X - 0.47, X, 7.2, beam, false); m.box((u(N1) + u(E)) / 2, X - 0.42, E - N1, 0.06, 5.25, 5.31, black, thin); box(P(3) + 0.4, E, X, 1, 3.5, 4.6, beam, { plain: true, sides: j => j ? false : null }); strip(P(3) - 0.4, E, X - 2.1, X, 3.5, beam, false); wall(P(3) - 0.4, E, X - 2.1, -1.5, 3.55, shop, { bays: 24, foot: -0.7 }); // offices over a colonnade
    for (let i = 2; i < 8; i++) box(P(i) - 0.4, P(i) + 0.4, X, 1, -1.5, 7.2, beam, NT); for (let i = 3; i < 8; i++) for (const o of [0.3, 0.7]) m.face(ngon(0, 0, 0.17, 8).map(([a, b]) => [u(P(i) + B * o) + a, 3.44, X - 1.1 + b]), lamp, { flags: TRIM | k.F.GLOW, out: [0, -1, 0] });
    const mid = u((N0 + 5.4 - Z) / 2 - 2.9); letters(m, 'ROBERT N. GIAIMO', mid, 2.45, X + 0.03, 0.36, slats); letters(m, 'FEDERAL BUILDING', mid, 1.92, X + 0.03, 0.36, slats); if (e > 0) m.open(u(-39), -0.55, X, 1.7, 2.9, door, { m: 0.05, proud: 0.12 }); }
  for (const r of [[[-X, N0], [-X, -Z], [X, -Z], [X, N0], [-X, N0]], [[X, E], [X, Z], [-X, Z], [-X, E]]]) run(f, r.slice().reverse(), [[0.06, -1.5], [0.06, 0.1], [0, 0.14]], granite);

  // ---- the passage: a glass lobby on its south side, a wall with louvres and windows on the north, lamps in the ceiling
  f.cap(rect(0, (N0 + N1) / 2, 2 * X, N1 - N0), 7.2, beam, { flags: TRIM, up: false }); f.box(0, N1 - 1.9, 18, 3.8, -1.5, 7.2, lobby, { top: false, sides: i => i ? null : false, foot: 0 }); for (const e of [-1, 1]) { f.box(e * 9.97, P(3), 1.96, 0.8, 3.5, 7.2, beam, NT); f.cap(rect(e * 9.97, P(3), 1.96, 0.8), 3.5, beam, { flags: TRIM, up: false }); f.wall([e > 0 ? 9.85 : -9, N1], [e > 0 ? 9 : -9.85, N1], -1.5, 3.55, beam, PL); }
  { const g = f.at(0, N0), m = g.near, b = f.at(10.5, N1 - 0.02, 180).near; for (const e of [-1, 1]) { m.box(e * 9.6, 0.05, 2.9, 0.1, 4.5, 6.9, slats, front3); m.open(e * 10, 1.1, 0, 1.4, 2.5, dark, { m: 0.08, proud: 0.05 }); } m.open(1.6, 0, 0, 2.2, 2.6, dark, { m: 0.1, proud: 0.12 }); m.open(-2.6, 0.9, 0, 1.4, 1.8, dark, { m: 0.08, proud: 0.05 }); letters(b, '150 COURT', 0, 3.8, 0.02, 0.36, slats); }
  for (let i = 0; i < 4; i++) for (const z of [-24.5, -20.5, -15.6]) n.face(ngon(-9 + i * 6, z, 0.2, 8).map(([a, b]) => [a, 7.14, b]), lamp, { flags: TRIM | k.F.GLOW, out: [0, -1, 0] });

  // ---- stone pots with clipped evergreens along Orange Street, but none where the crosswalk ends, and bollards before the passage
  for (let i = 0; i < 17; i++) { const z = 35.4 - i * 4.4, x = 15.4; if (z < N1 && z > N0 + 1) { for (const o of [-1.4, 1.4]) n.box(x - 2, z + o, 0.3, 0.3, -1.5, 0.45, pot, PL); } if (i === 12) continue; n.lathe(x, z, [[0.5, -0.9], [0.55, -0.42], [0.76, -0.05], [0.6, 0.22], [0.66, 0.34]], pot, { n: 8, soft: true, flags: TRIM }); n.lathe(x, z, [[0.64, 0.3], [0.5, 0.6], [0.3, 1.2], [0, 1.75]], dusk, { n: 8, soft: true, flags: TRIM }); }

  // ---- Federal Plaza: "On High" on its three legs, a raised bed with round bushes and a bench
  const up = [0, 1, 0], Y = 0.27, r = 0.72; f.pave(rect(-21.2, 0, 18.3, 54), '#a99387'); f.pave(rect(0, (N0 + N1) / 2, 24.1, N1 - N0), '#b3a092'); for (const [x, z] of [[-23.47, -7.94], [-26.6, -11.05], [-23.71, -13.02]]) n.cyl(x, z, 0.98, -0.3, Y + 0.08, pot, { n: 14, flags: TRIM });
  for (const [A, D, a, b] of [[[-23.47, 0, -7.94], up, [-1.2, up], [2.72, [0.73, 0.286, 0.621]]], [[-23.71, 0, -13.02], up, [-1.2, up], [2.77, [0.787, 0.276, -0.551]]], [[-26.6, 0, -11.05], up, [-1.2, up], [5.2, up]], [[-23.91, 7, -9.58], up, [-1.01, [-0.487, 0.467, -0.739]], [2.24, [0.475, 0.407, 0.78]]],
    [[-23.05, 6.78, -11.53], [-0.272, 0.033, -0.962], [-1.24, [-0.891, -0.41, -0.194]], [2.02, [0.613, 0.502, -0.61]]], [[-22.6, 4.85, -12.05], [0.841, -0.484, 0.243], [-3.2, [0.885, 0.096, -0.456]], [-0.08, [0.837, 0.271, -0.476]]], [[-25.32, 6.05, -9.38], [0.187, -0.633, 0.751], [-1.82, [0.711, -0.647, -0.275]], [1.25, [-0.575, 0.072, 0.815]]],
    [[-26.67, 5.31, -10.21], [-0.19, 0.76, 0.622], [-0.16, [-0.159, 0.985, 0.066]], [1.29, [-0.972, 0.229, 0.045]]], [[-27.09, 5.2, -10.99], [0.118, 0.767, 0.631], [2.48, [-0.856, -0.029, 0.517]], [2.4, [0.368, 0.922, 0.124]]]]) tube(f, [A[0], A[1] + Y, A[2]], D, [a, b], A[0] === -27.09 ? 0.66 : r, red, deep);
  f.box(-23, 13.4, 11, 27.2, -1.5, 0.72, pot, PL); f.box(-23, 13.4, 10.2, 26.4, 0.7, 0.82, soil, PL); n.box(-23, -0.5, 9, 0.5, 0.55, 0.65, pot, PL); for (const x of [-26.8, -23, -19.2]) n.box(x, -0.5, 0.3, 0.4, -1.5, 0.55, pot, NT);
  [[-27, 2, 0.6], [-25, 1.4, 0.5], [-22.6, 2.1, 0.62], [-20.4, 1.5, 0.52], [-26.6, 5, 0.75], [-23.8, 5.6, 0.6], [-20.6, 5, 0.6], [-27.2, 9, 0.8], [-24.4, 10.4, 0.55], [-21, 9.4, 0.62], [-27, 13.6, 0.7], [-22.6, 14.6, 0.6], [-26.8, 18, 0.75], [-20.6, 18.6, 0.6], [-24, 21, 0.62], [-27, 24.4, 0.7], [-20.4, 24, 0.72]].forEach(([x, z, q], i) => n.lathe(x, z, [[q * 0.75, 0.8], [q, 0.8 + q * 0.5], [q * 0.72, 0.8 + q * 1.05], [0, 0.8 + q * 1.28]], i % 3 ? green : dusk, { n: 8, soft: true, flags: TRIM }));
}
