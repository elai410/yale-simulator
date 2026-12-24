// New Haven's Hall of Records, 200 Orange Street (1929): a limestone front of fourteen engaged Doric columns over a rusticated ground
// floor, bronze windows between them and an attic on top. Plan and heights from the scan, the front off photographs; the rest is plain.
import { ngon, rect } from '../landmark-kit.js';
import { block3, front3, handrail, letters, run } from './classical-parts.js';

export const name = 'Hall of Records', replaces = ['w39267860'];
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16, OUT = { flags: TRIM, out: [0, 0, 1] };

export function build(k) {
  const none = { type: 'none' }, S = o => k.style('limestone', { wall: '#c4baa9', trim: '#ccc2b1', roof: '#a7a196', roofMat: 'flat', win: none, base: null, cornice: null, glass: '#4f5b67', ...o }), flat = (c, o) => S({ mat: 'plain', wall: c, trim: c, roof: c, ...o });
  const M = S({}), T = flat('#cbc1b0'), shade = flat('#a99f8f'), bronze = flat('#4b423a'), glass = flat('#4b423a', { glass: '#5d6b78', win: { type: 'curtain_wall', w: 1.2, h: 3 } }), dark = flat('#45413c'), brass = flat('#ab8a52'), black = flat('#34363a'), steps = flat('#8d867c'), lamp = flat('#d8cfba', { doorCol: '#ffdc9a' });
  const flute = S({ wall: '#c6bcab', mat: 'ribs' }), court = S({ trim: '#6a6158', win: { type: 'punched', w: 1.6, h: 1.95, sp: 4.3, sill: 0.75 }, floorH: 3.1 }), door = flat('#ab8a52', { doorCol: '#3f4246', win: { type: 'door', w: 1.7, h: 2.3 } }), stripe = flat('#a5483f'), white = flat('#e2ddd2'), blue = flat('#4a5676'), pink = flat('#c0a396'), green = flat('#66794a');
  k.home(326, 375);
  const g = k.at(326.21, 374.77, 61.01, -5.5), n = g.near; // +z looks over Orange Street, +x runs north to the door
  const X = 26.8, Z = 11.9, W = 10.75, L = 6.6, C = 15.9, E = 17.5, K = 19.7, R = 20.1, P = 3.75, DX = 6 * P, AX = -5.5 * P; // half length; front; the plane of the windows; tops of the ledge, columns, entablature and attic; the roof; one bay; the middle of the door and of the arch

  // ---- the walls, and the mouldings that go all the way round
  const ring = (a, b) => rect(0, (b - Z) / 2, 2 * a, b + Z), base = ring(X, Z), order = ring(X, 11.8), attic = ring(X - 0.2, 11.5);
  g.wall([-X, Z], [AX - 3.6, Z], -1.5, L, M, PL); g.wall([AX + 3.6, Z], [X, Z], -1.5, L, M, PL); g.prism(base, -1.5, L, court, { top: false, foot: 2.3, low: 2, sides: i => i ? null : false }); g.cap(rect(0, (W + Z) / 2, 2 * X, Z - W + 0.1), L, T);
  g.prism(order, L, C, court, { top: false, foot: L, sides: i => i ? null : false }); g.wall([-X, W], [X, W], L, C, shade, PL); g.prism(order, C, E, M, NT); g.cap(rect(0, (W + 11.8) / 2, 2 * X, 11.8 - W), C, shade, { flags: 4, up: false });
  g.prism(attic, E, R + 0.9, M, { top: false, sides: i => i ? { s: court, plain: false, foot: E - 0.4 } : PL }); g.cap(attic, R, M);
  run(g, [[AX + 3.1, Z], [X, Z], [X, -Z], [-X, -Z], [-X, Z], [AX - 3.1, Z]], [[0, 1.2], [0.06, 1.23], [0.06, 1.77], [0, 1.8]], T); run(g, base, [[0, 5.82], [0.12, 5.94], [0.12, 6.1], [0.05, 6.14], [0.05, L]], T, { closed: true });
  run(g, order, [[0, C + 0.66], [0.07, C + 0.68], [0.07, C + 0.8], [0, C + 0.84]], T, { closed: true }); run(g, order, [[0, E - 0.42], [0.1, E - 0.36], [0.1, E - 0.26], [0.36, E - 0.18], [0.36, E - 0.04], [0.42, E + 0.04], [-0.32, E + 0.07]], T, { closed: true });
  run(g, attic, [[0, K - 0.05], [0.1, K], [0.1, K + 0.1], [0.42, K + 0.18], [0.42, K + 0.32], [0.5, K + 0.42], [-0.02, K + 0.46]], T, { closed: true }); run(g, attic, [[0.04, R + 0.74], [0.04, R + 0.92], [-0.35, R + 0.94], [-0.35, R - 0.05]], T, { closed: true });

  // ---- the columns, and between them three storeys of windows in bronze frames
  for (const e of [-1, 1]) g.box(e * 25.98, (W + 11.8) / 2, 1.64, 11.8 - W, L, C, M, { ...NT, sides: j => j === 2 || j === (e > 0 ? 1 : 3) ? false : null });
  for (let i = -7; i < 7; i++) { const x = (i + 0.5) * P; g.lathe(x, 11.1, [[0.76, L], [0.745, 9.8], [0.64, 15.02]], flute, { n: 12, from: -118, to: 118 }); g.lathe(x, 11.1, [[0.64, 15.02], [0.69, 15.06], [0.69, 15.14], [0.8, 15.24], [0.9, 15.4], [0.9, 15.5]], T, { n: 12, flags: TRIM, from: -118, to: 118 }); block3(g, x, W, 1.94, 1.28, 15.5, C - 15.5, T); }
  for (let i = -6; i < 7; i++) { const x = i * P; g.box(x, W + 0.04, 2.44, 0.08, L, C, bronze, front3); for (const [u, w] of [[-0.85, 0.52], [0, 1.08], [0.85, 0.52]]) g.open(x + u, L + 0.04, W + 0.08, w, 9.2, glass, { m: 0, proud: 0.05 });
    for (const y of [8.95, 12, 15.1]) g.box(x, W + 0.13, 2.44, 0.12, y, y + (y > 15 ? 0.8 : 0.72), bronze, front3); for (const y of [L + 1.2, 10.9, 13.95]) n.box(x, W + 0.13, 2.44, 0.07, y, y + 0.07, bronze, front3);
    for (const e of [-1, 1]) g.open(x + e * 0.63, E + 0.12, 11.5, 0.74, 1.72, glass, { m: 0.07, proud: 0.05 });
    if (i > -5 && i < 6) { g.open(x, 3.05, Z, 1.6, 2.1, glass, { m: 0.07, proud: 0.05 }); n.box(x, Z + 0.08, 0.14, 0.06, 3.05, 5.15, bronze, front3); n.box(x, Z + 0.08, 1.6, 0.06, 4.08, 4.15, bronze, front3); g.open(x, -0.5, Z, 1.6, 1.66, glass, { m: 0.05, proud: 0.05 }); for (let j = -2; j < 3; j++) n.box(x + j * 0.32, Z + 0.09, 0.03, 0.03, -0.5, 1.16, black, front3); } }
  g.box(12.3, -6, 16.6, 10, R - 0.1, 23.8, shade, PL); g.box(18, -5.6, 5.2, 9, 23.7, 24.9, shade, PL); g.box(-8, 0, 6, 2.3, R - 0.1, 23.6, shade, PL); g.box(-2.6, 3.2, 46, 3.1, R - 0.1, 21.4, shade, PL); // plant rooms and a long skylight

  // ---- the carriage arch at the south end, shut by an iron gate, a cartouche over it
  g.arches([AX - 3.6, Z], [AX + 3.6, Z], -1.5, L, M, { w: 5.8, spring: 4.1, rise: 1.8, depth: 1.2, back: false }); g.wall([AX - 3.6, Z - 1.2], [AX + 3.6, Z - 1.2], -1.5, L, dark, PL);
  const at = a => [Math.cos(a) * 2.9, 2.6 + Math.sin(a) * 1.8]; for (let i = 1; i < 12; i++) { const [u, v] = at(i * Math.PI / 12), h = Math.hypot(u / 2.9, (v - 2.6) / 1.8 * 1.6), l = i % 2 ? 1.25 : 0.95, a = [u, v], b = [u + u / 2.9 / h * l, Math.min(v + (v - 2.6) / 1.8 / h * l, 5.75)]; n.face([[AX + a[0] - 0.02, a[1], Z + 0.012], [AX + a[0] + 0.02, a[1], Z + 0.012], [AX + b[0] + 0.02, b[1], Z + 0.012], [AX + b[0] - 0.02, b[1], Z + 0.012]], shade, OUT); }
  for (const [r, d, s] of [[1, 0.1, T], [0.78, 0.16, shade], [0.66, 0.2, T]]) n.face(ngon(0, 0, r, 14).map(([a, b]) => [AX + a * 0.58, 5.2 + b * 0.72, Z + d]), s, OUT);
  const bar = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = -(b[1] - a[1]) / l * 0.025, v = (b[0] - a[0]) / l * 0.025; n.face([[a[0] - u, a[1] - v, Z - 0.6], [b[0] - u, b[1] - v, Z - 0.6], [b[0] + u, b[1] + v, Z - 0.6], [a[0] + u, a[1] + v, Z - 0.6]], black, OUT); }, q = 5.8 / 8;
  for (let i = 0; i <= 8; i++) bar([AX - 2.9 + i * q, -0.6], [AX - 2.9 + i * q, 2.45]); for (let j = 0; j <= 4; j++) bar([AX - 2.9, -0.45 + j * q], [AX + 2.9, -0.45 + j * q]); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const x = AX - 2.9 + i * q, y = -0.45 + j * q; bar([x, y], [x + q, y + q]); bar([x + q, y], [x, y + q]); }

  // ---- the front door at the north end, up a flight of eleven steps, an eagle over it
  g.box(DX, Z + 0.14, 3.3, 0.28, 2, 6.9, M, { ...PL, roof: T, sides: j => j === 2 ? false : null }); block3(n, DX, Z + 0.1, 3.6, 0.34, 6.62, 0.3, T); g.open(DX, 2.9, Z + 0.28, 2.05, 2.98, door, { m: 0.12, proud: 0.05 });
  for (const e of [-1, 1]) { n.box(DX + e * 0.5, Z + 0.36, 0.96, 0.04, 2.92, 3.4, brass, front3); n.box(DX + e * 0.5, Z + 0.36, 0.1, 0.05, 3.4, 5.25, brass, front3); n.box(DX + e * 0.96, Z + 0.36, 0.1, 0.05, 3.4, 5.25, brass, front3); } n.box(DX, Z + 0.36, 2.05, 0.05, 5.2, 5.32, brass, front3); n.box(DX, Z + 0.36, 0.08, 0.06, 3.4, 5.25, brass, front3);
  letters(n, 'KENNEDY MITCHELL', DX, 6.34, Z + 0.295, 0.14, shade); letters(n, 'HALL OF RECORDS', DX, 6.1, Z + 0.295, 0.14, shade);
  { const b = n.at(DX, Z + 0.3, 0, 6.92); b.box(0, 0, 2.3, 0.34, 0, 0.12, T, PL); b.lathe(0, 0, [[0.13, 0.1], [0.27, 0.4], [0.24, 0.75], [0.12, 0.95], [0.13, 1.08], [0, 1.18]], T, { n: 8, soft: true, flags: TRIM }); b.face([[0.08, 1.06, 0.06], [0.3, 0.99, 0.02], [0.08, 0.96, 0.06]], T, OUT);
    for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const a = [e * 0.16, 0.86 - i * 0.12, 0.06 + i * 0.014], t = [e * (1.12 - i * 0.13), 1.08 - i * 0.2, 0.02 + i * 0.03], h = 0.15; for (const o of [1, -1]) b.face([a, t, [t[0] - e * 0.05, t[1] - h, t[2]], [a[0], a[1] - h, a[2]]].map(p => [p[0], p[1], o > 0 ? p[2] : p[2] - 0.05]), T, { flags: TRIM, out: [0, 0, o] }); } }
  g.box(DX + 0.3, 15.65, 9, 7.5, -1.5, 2.75, steps, PL); n.box(DX, Z + 0.7, 3.4, 0.85, 2.7, 2.88, steps, PL); for (let i = 0; i < 11; i++) g.box(DX + 0.3, 19.56 + i * 0.32, 9, 0.32, -1.5, 2.59 - i * 0.16, steps, { ...PL, sides: j => j === 2 ? false : null });
  for (const x of [DX - 4.6, DX + 5.2]) { g.box(x, 15.4, 0.9, 7, -1.5, 3.5, M, { ...PL, roof: T }); g.box(x, 22.45, 0.9, 1.1, -1.5, 1.95, M, { ...PL, roof: T }); for (const e of [-1, 1]) g.face([[x + e * 0.45, -1.5, 18.9], [x + e * 0.45, -1.5, 21.9], [x + e * 0.45, 1.95, 21.9], [x + e * 0.45, 3.5, 18.9]], M, { out: [e, 0, 0] }); g.face([[x - 0.45, 3.5, 18.9], [x + 0.45, 3.5, 18.9], [x + 0.45, 1.95, 21.9], [x - 0.45, 1.95, 21.9]], T, { flags: TRIM, out: [0, 1, 0] }); const v = n.at(x, 22.4, 90); v.face(ngon(0, 0, 0.42, 9).map(([a, b]) => [a, 1.95 + b, 0.5]), T, OUT); v.face(ngon(0, 0, 0.42, 9).map(([a, b]) => [a, 1.95 + b, -0.5]), T, { flags: TRIM, out: [0, 0, -1] }); ngon(0, 0, 0.42, 9).forEach((a, i, r) => { const b = r[(i + 1) % 9]; v.face([[a[0], 1.95 + a[1], -0.5], [a[0], 1.95 + a[1], 0.5], [b[0], 1.95 + b[1], 0.5], [b[0], 1.95 + b[1], -0.5]], T, { flags: TRIM, out: [a[0] + b[0], a[1] + b[1], 0] }); }); }
  handrail(g, [DX + 1.6, 1, 22.9], [DX + 1.6, 2.75, 19.4], brass); for (const x of [DX - 2.4, DX + 2.4, AX - 3.4, AX + 3.45]) { const y = x > 0 ? 4.7 : 3; n.box(x, Z + 0.3, 0.3, 0.3, y, y + 0.62, lamp, { ...PL, flags: k.F.GLOW }); for (const [w, a, b] of [[0.4, -0.12, 0], [0.42, 0.62, 0.72], [0.22, 0.72, 0.92]]) n.box(x, Z + 0.3, w, w, y + a, y + b, black, PL); n.box(x, Z + 0.12, 0.08, 0.24, y - 0.3, y - 0.05, black, PL); }

  // ---- the flag on its slanting staff over the middle, a planter by the arch
  { const a = [L + 0.05, Z - 0.1], b = [10.6, 15.3], p = t => [0, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; n.loft(rect(0, a[1], 0.11, 0.11), a[0], rect(0, b[1], 0.06, 0.06), b[0], white, { flags: TRIM }); n.ball(0, b[1], b[0], 0.09, brass, { n: 6, m: 4 });
    for (let i = 0; i < 13; i++) { const u = p(0.42 + i * 0.04), v = p(0.42 + (i + 1) * 0.04), h = 1.95 + i * 0.02, m = i > 5 ? 0.8 : 0; for (const e of [-1, 1]) { const Q = (y0, y1, s) => n.face([[e * 0.02, u[1] - y0, u[2]], [e * 0.02, v[1] - y0, v[2]], [e * 0.02, v[1] - y1, v[2]], [e * 0.02, u[1] - y1, u[2]]], s, { flags: TRIM, out: [e, 0, 0] }); if (m) Q(0.03, m, blue); Q(m || 0.03, h, i % 2 ? white : stripe); } } }
  g.prism(ngon(AX + 5.2, Z + 3.2, 1.25, 8), -1.5, 0.95, pink, PL); n.lathe(AX + 5.2, Z + 3.2, [[0.85, 0.9], [1.05, 1.4], [0.95, 1.95], [0.5, 2.3], [0, 2.4]], green, { n: 10, soft: true, flags: TRIM });
}
