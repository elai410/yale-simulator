// Parts shared by the classical buildings round the Green: columns with real capitals, mouldings run along a line, balustrades, cut
// letters, a flag. Every part takes a frame f of landmark-kit.js; big shapes go into f, leaves, scrolls and the like into f.near.
import { ngon } from '../landmark-kit.js';
const TRIM = 16, OUT = { out: [0, 0, 1] }, PL = { plain: true };
export const front3 = { plain: true, top: false, sides: j => j === 2 ? false : null }; // a box on a wall: no back, no top

// A moulding along a line P of points [x, z] (left to right as seen from outside): profile = [[how far out, y]...] from the bottom up.
export function run(f, P, profile, s, { closed = false, flags = TRIM } = {}) {
  const n = P.length, seg = (i) => { const a = P[(i + n) % n], b = P[(i + 1 + n) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
  const mitre = i => { const a = closed || i > 0 ? seg(i - 1) : seg(0), b = closed || i < n - 1 ? seg(i) : a, k = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]; }, M = P.map((_, i) => mitre(i)), at = (i, [o, y]) => [P[i % n][0] + M[i % n][0] * o, y, P[i % n][1] + M[i % n][1] * o];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const N = seg(i); for (let j = 0; j + 1 < profile.length; j++) { const a = profile[j], b = profile[j + 1], up = a[0] - b[0], o = b[1] - a[1]; if (Math.hypot(up, o) < 1e-4) continue; f.face([at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)], s, { flags, out: [N[0] * o, up, N[1] * o] }); } }
}
// One block on a wall at z, seen from in front, from the sides and from below; and a row of them under a cornice, from a to b.
export const block3 = (g, x, z, w, d, y, h, s) => { g.box(x, z + d / 2, w, d, y, y + h, s, front3); g.face([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y, z + d], [x - w / 2, y, z + d]], s, { flags: TRIM, out: [0, -1, 0] }); };
export function blocks(f, a, b, y, h, w, d, step, s) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
  for (let i = 0; i < n; i++) block3(g, (i + 0.5 - n / 2) * L / n, 0, w, d, y, h, s);
}
// A leaf that clings to a capital and curls over at its tip: it stands at z on a frame that looks outwards.
const leaf = (v, x, y, z, w, h, d, s) => { const a = w / 2, m = [y + h * 0.72, z + d * 0.22], t = [y + h, z + d];
  v.face([[x - a, y, z], [x + a, y, z], [x + a, m[0], m[1]], [x - a, m[0], m[1]]], s, { flags: TRIM, out: [0, 0, 1] }); for (const e of [-1, 1]) v.face([[x - a, m[0], m[1]], [x + a, m[0], m[1]], [x + a * 0.55, t[0], t[1]], [x - a * 0.55, t[0], t[1]]], s, { flags: TRIM, out: [0, -e, e] });
  v.face([[x - a * 0.55, t[0], t[1]], [x + a * 0.55, t[0], t[1]], [x, t[0] - h * 0.24, t[1] + d * 0.12]], s, { flags: TRIM, out: [0, 0.2, 1] }); };
// A scroll seen from both sides, r in radius and w thick, its axis along x at (y, z).
const scroll = (v, x, y, z, r, w, s, N = 7) => { const O = ngon(0, 0, r, N); for (const e of [-1, 1]) v.face(O.map(([a, b]) => [x + e * w / 2, y + b, z + a]), s, { flags: TRIM, out: [e, 0, 0] });
  O.forEach((a, i) => { const b = O[(i + 1) % N]; v.face([[x - w / 2, y + a[1], z + a[0]], [x + w / 2, y + a[1], z + a[0]], [x + w / 2, y + b[1], z + b[0]], [x - w / 2, y + b[1], z + b[0]]], s, { flags: TRIM, out: [0, a[1] + b[1], a[0] + b[0]] }); }); };

// A Corinthian column: r at its foot; M the shaft, T the carved parts.
export function corinthian(f, x, z, y0, y1, r, M, T, { n = 14 } = {}) {
  const h = r * 2.35, y = y1 - h, q = r * 0.86, m = f.near; f.box(x, z, r * 2.7, r * 2.7, y0, y0 + r * 0.32, T, PL);
  f.lathe(x, z, [[r * 1.32, y0 + r * 0.32], [r * 1.36, y0 + r * 0.5], [r * 1.1, y0 + r * 0.62], [r * 1.14, y0 + r * 0.8], [r, y0 + r * 0.95], [r * 0.98, y0 + (y - y0) * 0.35], [q, y - r * 0.12]], M, { n, flags: TRIM }); f.lathe(x, z, [[q * 1.1, y - r * 0.12], [q * 1.1, y], [q, y], [q * 1.02, y + h * 0.5], [q * 1.32, y + h * 0.88]], T, { n, flags: TRIM });
  const A = [], c = r * 1.3, e = r * 0.2, k = r * 1.06; for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) A.push(...(a * b > 0 ? [[a * c, b * (c - e)], [a * (c - e), b * c], [0, b * k]] : [[a * (c - e), b * c], [a * c, b * (c - e)], [a * k, 0]])); const R = A.map(([a, b]) => [x + a, z + b]); f.prism(R, y + h * 0.88, y1, T, { ...PL, top: false }); f.cap(R, y + h * 0.88, T, { flags: TRIM, up: false });
  for (let i = 0; i < 16; i++) { const up = i % 2, v = m.at(x, z, i * 22.5); leaf(v, 0, y, q * 1.03, r * 0.6, h * (up ? 0.68 : 0.4), r * 0.42, T); }
  for (let i = 0; i < 4; i++) { const v = m.at(x, z, 45 + i * 90); scroll(v, 0, y + h * 0.73, q * 1.02 + r * 0.42, r * 0.23, r * 0.3, T); m.at(x, z, i * 90).box(0, r * 1.06, r * 0.34, r * 0.2, y + h * 0.84, y1 - 0.02, T, front3); }
}
// The capital of a Corinthian pilaster w wide that stands d out from a wall at z.
export function flatCorinthian(g, x, z, y1, w, d, T, { h = w * 1.05, lite = false } = {}) { // lite: for long rows, without the scrolls
  const y = y1 - h, m = g.near; g.box(x, z + d / 2 + 0.06, w * 1.24, d + 0.24, y1 - h * 0.13, y1, T, front3); g.box(x, z + d / 2, w * 1.02, d + 0.03, y, y1 - h * 0.13, T, front3); m.box(x, z + d / 2, w * 1.06, d + 0.1, y - 0.1, y, T, front3);
  for (const i of [-1, 0, 1]) leaf(m, x + i * w * 0.34, y, z + d + 0.03, w * 0.3, h * 0.4, w * 0.18, T); if (lite) return; for (const i of [-0.5, 0.5]) leaf(m, x + i * w * 0.34, y + h * 0.1, z + d + 0.02, w * 0.28, h * 0.56, w * 0.2, T); for (const e of [-1, 1]) scroll(m.at(x + e * w * 0.5, z + d + 0.03, e * 45), 0, y + h * 0.72, w * 0.06, w * 0.13, w * 0.16, T, 6);
}
// An Ionic column, its scrolls facing +z and -z.
export function ionic(f, x, z, y0, y1, r, M, T, shade, { n = 16, plinth = r * 0.3 } = {}) {
  f.box(x, z, r * 2.8, r * 2.8, y0, y0 + plinth, T, PL); const y = y0 + plinth; f.lathe(x, z, [[r * 1.36, y], [r * 1.36, y + r * 0.24], [r * 1.12, y + r * 0.34], [r * 1.18, y + r * 0.54], [r, y + r * 0.7], [r * 0.99, y + (y1 - y) * 0.35], [r * 0.87, y1 - r * 1.3], [r * 1.08, y1 - r * 0.93], [r * 1.08, y1 - r * 0.6]], M, { n, flags: TRIM });
  f.box(x, z, r * 2.7, r * 2.1, y1 - r * 0.67, y1 - r * 0.27, T, { flags: TRIM, top: false }); f.box(x, z, r * 2.6, r * 2.3, y1 - r * 0.27, y1, T, { flags: TRIM, top: false }); const Y = y1 - r * 0.72;
  for (const e of [-1, 1]) { const v = f.near.at(x + e * r * 1.14, z); scroll(v.at(0, 0, 90), 0, Y, 0, r * 0.58, r * 1.96, T, 9); for (const t of [0, 180]) f.near.at(x + e * r * 1.14, z, t).face(ngon(0, 0, r * 0.27, 6).map(([a, b]) => [a, Y + b, r * 1.03]), shade, OUT); }
}
// A balustrade from a to b (points [x, z]) standing on y: h high, posts at the ends unless told otherwise.
export function balustrade(f, a, b, y, h, s, { step = 0.32, w = 0.3, post = 0.5, ends = [1, 1], n = 5, lite = false } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), m = Math.max(1, Math.round((L - post) / step)); g.box(0, 0, L, w, y, y + h * 0.16, s, PL); g.box(0, 0, L, w * 1.1, y + h * 0.84, y + h, s, PL); g.face([[-L / 2, y + h * 0.84, -w * 0.55], [L / 2, y + h * 0.84, -w * 0.55], [L / 2, y + h * 0.84, w * 0.55], [-L / 2, y + h * 0.84, w * 0.55]], s, { flags: TRIM, out: [0, -1, 0] });
  for (let i = 0; i < m; i++) g.near.lathe((i + 0.5 - m / 2) * (L - post) / m, 0, lite ? [[0.07, y + h * 0.16], [w * 0.4, y + h * 0.4], [0.06, y + h * 0.84]] : [[0.07, y + h * 0.16], [w * 0.4, y + h * 0.38], [0.055, y + h * 0.7], [w * 0.3, y + h * 0.84]], s, { n, flags: TRIM }); [-1, 1].forEach((e, i) => { if (ends[i]) { g.box(e * L / 2, 0, post, post * 0.9, y - 0.02, y + h + 0.05, s, PL); g.near.box(e * L / 2, 0, post + 0.12, post * 0.9 + 0.12, y + h + 0.05, y + h + 0.15, s, PL); } });
}

// Letters in single strokes, 4 wide and 6 high on this grid; (x, y) is the middle of the line's foot, h their height.
const FONT = { A: '0026 2640 1232', B: '0006 0636 3633 0333 3340 4000', C: '4606 0600 0040', D: '0006 0636 3644 4442 4230 3000', E: '0006 0646 0333 0040', F: '0006 0646 0333', G: '4606 0600 0040 4043 4323', H: '0006 4046 0343', I: '2026', J: '4641 4120 2001', K: '0006 0346 1440', L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '0600 0040 4046 4606', P: '0006 0646 4643 4303', R: '0006 0646 4643 4303 2340', S: '4606 0603 0343 4340 4000', T: '0646 2026', U: '0600 0040 4046', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', '·': '1333', '.': '1011', 0: '0600 0040 4046 4606', 1: '1526 2620', 2: '0646 4643 4303 0300 0040', 3: '0646 4640 4000 0343', 5: '4606 0603 0343 4340 4000', 6: '4606 0600 0040 4043 4303', 7: '0646 4610' };
export function letters(f, str, x, y, z, h, s, { bold = 0.12, gap = 1.7 } = {}) {
  const u = h / 6, adv = c => (c === ' ' ? 2.6 : c === 'I' ? 1.4 : 4) * u + (c === ' ' ? 0 : gap * u), W = [...str].reduce((a, c) => a + adv(c), -gap * u), t = h * bold / 2; let p = x - W / 2;
  for (const c of str) { const o = c === 'I' ? -1.3 * u : 0; for (const q of (FONT[c] ?? '').split(' ').filter(Boolean)) { const [ax, ay, bx, by] = [...q].map(Number), P = [p + o + ax * u, y + ay * u], Q = [p + o + bx * u, y + by * u], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), d = [(Q[0] - P[0]) / L * t, (Q[1] - P[1]) / L * t];
    f.face([[P[0] - d[0] - d[1], P[1] - d[1] + d[0], z], [Q[0] + d[0] - d[1], Q[1] + d[1] + d[0], z], [Q[0] + d[0] + d[1], Q[1] + d[1] - d[0], z], [P[0] - d[0] + d[1], P[1] - d[1] - d[0], z]], s, { flags: TRIM, out: [0, 0, 1] }); } p += adv(c); }
}
// The flag of the United States on its pole at (x, z), its foot at y, w long, blowing towards turn: 13 stripes, a blue field, and as many stars as can be told apart.
export function flag(f, x, y, z, w, h, turn, [red, white, blue]) {
  const g = f.near.at(x, z, turn), C = 5, at = (u, v, d = 0) => { const a = u * w; return [0.06 + a * 0.93, y + h * v - u * u * h * 0.22, Math.sin(u * 7 + v * 0.8) * w * 0.055 * Math.min(1, u * 2.5) + d]; }, both = (P, s, d = 0) => { for (const e of [-1, 1]) g.face(P.map(([u, v]) => at(u, v, e * (d + 0.004))), s, { flags: TRIM, out: [0, 0, e] }); };
  for (let i = 0; i < 13; i++) for (let c = 0; c < C; c++) { const u = c / C, U = (c + 1) / C, a = i / 13, b = (i + 1) / 13, canton = i > 5 && U < 0.41; both([[u, a], [U, a], [U, b], [u, b]], canton ? blue : i % 2 ? white : red); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const u = 0.05 + j * 0.092 + (i % 2) * 0.02, v = 0.54 + i * 0.155, r = 0.017; both([[u, v], [u + r, v + r * 1.9], [u, v + r * 3.8], [u - r, v + r * 1.9]], white, 0.012); }
}
// A handrail down a flight of steps from a to b, both [x, y, z] on the treads.
export function handrail(f, a, b, s, h = 0.88, t = 0.045) { const n = f.near, L = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = -(b[2] - a[2]) / L * t, nz = (b[0] - a[0]) / L * t, P = (p, e, y) => [p[0] + nx * e, p[1] + h + y, p[2] + nz * e];
  for (const p of [a, b]) n.box(p[0], p[2], t, t, p[1] - 0.05, p[1] + h, s, { plain: true, top: false }); for (const [y, u] of [[0, -1], [t * 1.4, 1]]) n.face([P(a, -1, y), P(b, -1, y), P(b, 1, y), P(a, 1, y)], s, { flags: TRIM, out: [0, u, 0] }); for (const e of [-1, 1]) n.face([P(a, e, 0), P(b, e, 0), P(b, e, t * 1.4), P(a, e, t * 1.4)], s, { flags: TRIM, out: [nx * e, 0, nz * e] }); }
export const pole = (f, x, z, y0, y1, r, s, gold = s) => { f.lathe(x, z, [[r * 2.4, y0], [r * 2.4, y0 + 0.35], [r, y0 + 0.5], [r * 0.6, y1]], s, { n: 8, flags: TRIM }); f.near.ball(x, z, y1 + r * 1.2, r * 1.5, gold, { n: 8, m: 5, flags: TRIM }); };
// A low planter: a stone kerb round a ring of earth and grass, with round bushes [[x, z, r]...].
export function planter(f, x, z, w, d, y0, y1, kerb, green, bushes = []) { f.box(x, z, w, d, y0, y1, kerb, PL); f.near.box(x, z, w - 0.5, d - 0.5, y1, y1 + 0.05, green, PL); for (const [a, b, r] of bushes) f.near.lathe(a, b, [[r * 0.75, y1], [r, y1 + r * 0.5], [r * 0.72, y1 + r * 1.05], [0, y1 + r * 1.28]], green, { n: 8, soft: true, flags: TRIM }); }
