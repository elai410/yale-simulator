// Whitney Grove Square: three rows of brick town houses between Temple Street and Temple Court. Fronts after photographs: Temple Street and its north end
// (December 2024), Temple Court's west side from above (published 2022), the taller row across the circle (listings of 2024 and 2025). Plans, roofs and
// heights off the laser scan. Plain, because no photograph shows them: all backs, both south ends and the front of the southernmost house on Temple Street.
// So do the first and the last of the eight tall houses: only the six between them are photographed (which six: the kerb and beds on the state's air photograph of 2023).
// Left out: awnings, what lies low before the north end.
import { rect } from '../landmark-kit.js';
import { stuff } from './arts-parts.js';
import { balustrade, block, edges, land, windows } from './hillhouse-parts.js';

export const name = 'Whitney Grove Square', replaces = ['w114670807', 'w114670804', 'w210640609', 'w210640610', 'w210640611', 'w210640612', 'w210640613', 'w210640614', 'w210640615', 'w210640616'];
const bare = { plain: true, top: false }, RISE = 3, FLAT = 2.4, FRONT = { out: [0, 0, 1] };

export function build(k) {
  const c = (hex, o) => stuff(k, hex, o), S = { brick: c('#8f5545', { mat: 'brick' }), pale: c('#d6cdbd'), white: c('#dcdad4'), metal: c('#8b98a3'), slate: c('#6d7277', { roofMat: 'slate' }), cap: c('#b4bac0'), stucco: c('#cbc6bd'), step: c('#a9a397'), dark: c('#2f3133'), door: c('#b9bdbf'), pipe: c('#5a4640'), roof: c('#8d8a84'), leaf: c('#52663f'),
    glass: c('#6f665c', { glass: '#5b6a78', win: { type: 'ribbon' } }), light: c('#dcdad4', { glass: '#4f5c68', win: { type: 'ribbon' } }) };
  low(k, S, 347.77, -116.58, 240.58, -3, 5.75, 2.95, 0.15, -7.6, -9.5, [-34, -26.9, -20.15, -13.4, -6.65, 0.1, 6.85, 13.6, 20.8], 1);
  low(k, S, 372.13, -106.69, 60.61, 0, 7.3, 7.1, 4.25, -3.4, -4.7, [-23.5, -16.4, -9.65, -2.95, 3.8, 10.5, 17.15, 24.25], -1);
  tall(k, S);
}

// small pale stones at the corners of an opening w x h
const stones = (g, x, y, w, h, s) => { for (const q of [-1, 1]) for (const Y of [y - 0.26, y + h + 0.04]) block(g.near, x + q * (w / 2 + 0.12), 0, 0.22, 0.035, Y, Y + 0.22, s, 'flrtu'); };
const pair = (g, x, y, w, h, S) => { for (const q of [-1, 1]) { windows(g, [x + q * (w / 2 + 0.15)], y, w, h, S.glass, { bars: [2, 1], m: 0.06, sill: false }); } block(g.near, x, 0, 2 * w + 0.4, 0.05, y - 0.1, y - 0.02, S.pale, 'ftu'); stones(g, x, y, 2 * w + 0.3, h, S.pale); };
const round = (g, x, y, r, S) => { const R = (a, z) => Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * Math.PI / 8) * a, y + Math.sin(i * Math.PI / 8) * a, z]); g.face(R(r + 0.12, 0.03), S.pale, FRONT); g.face(R(r, 0.06), S.dark, FRONT); };

// The door in its recess: lintel with three notches, a stone gable over it
function door(g, x, y, S) {
  const n = g.near; block(g, x, 0, 1.16, 0.02, y, y + 2.45, S.dark, 'f'); block(g, x, 0.02, 0.98, 0.03, y, y + 2.2, S.door, 'f'); block(n, x, 0.05, 0.6, 0.02, y + 0.35, y + 2, S.white, 'f'); block(g, x, 0, 1.62, 0.14, y + 2.45, y + 2.68, S.pale, 'flrtu');
  for (const q of [-1, 0, 1]) block(n, x + q * 0.42, 0, 0.22, 0.03, y + 2.7, y + 2.9, S.dark, 'f'); block(g, x, 0, 1.62, 0.12, y + 2.92, y + 3.12, S.pale, 'flrtu');
  g.face([[x - 0.72, y + 3.12, 0.1], [x + 0.72, y + 3.12, 0.1], [x, y + 3.95, 0.1]], S.pale, FRONT); for (const q of [-1, 1]) n.face([[x + q * 0.72, y + 3.12, 0.1], [x, y + 3.95, 0.1], [x, y + 3.95, 0], [x + q * 0.72, y + 3.12, 0]], S.pale, { out: [q, 1, 0] });
  for (let i = 1; i < 4; i++) for (const q of [-1, 1]) { const a = 0.72 - i * 0.18, r = a * 0.83 / 0.72; n.face([[x + q * a, y + 3.14, 0.11], [x + q * (a - 0.04), y + 3.14, 0.11], [x, y + 3.09 + r, 0.11], [x, y + 3.14 + r, 0.11]], S.cap, FRONT); }
}
// The bowed window: n facets over a chord w, d deep at the middle, 3 lights each, a metal lid; under: how far its white foot reaches down
function bow(g, x, y, w, h, d, S, under, n = 4) {
  const r = (w * w / 4 + d * d) / (2 * d), A = Math.asin(w / 2 / r), at = (i, o = 0) => { const a = (i / n * 2 - 1) * A; return [x + Math.sin(a) * (r + o), Math.cos(a) * (r + o) - r + d]; }, ring = o => [...Array.from({ length: n + 1 }, (_, i) => at(i, o)).map(p => [p[0], Math.max(0, p[1])])];
  const R = ring(0), O = ring(0.14), B = ring(0.08); g.prism(R, y - 0.15, y + h + 0.1, S.white, bare); g.prism(O, y + h + 0.1, y + h + 0.42, S.metal, { plain: true, roof: S.metal }); g.prism(B, y - 0.42, y - 0.15, S.white, { plain: true, roof: S.white }); g.cap(B, y - 0.42, S.white, { up: false }); g.cap(O, y + h + 0.1, S.white, { up: false });
  if (under) { g.prism(R, y - under, y - 0.42, S.white, bare); g.cap(R, y - under, S.white, { up: false }); }
  for (let i = 0; i < n; i++) { const [e, L] = edges(g, [R[i], R[i + 1]])[0]; windows(e, [0], y, L - 0.16, h, S.light, { bars: [1, 3], m: 0.03, sill: false }); }
}
// Steps out of a door at (x, y) down to the ground, brick cheeks, white rails
function stair(g, x, y, w, run, S, L = 0.9) { // L: how deep the landing is
  let lo = land(g, x, 2.5); const m0 = Math.max(1, Math.round((y - lo) / 0.18)); lo = land(g, x, 1 + m0 * run); const n = Math.max(1, Math.round((y - lo) / 0.18)), h = (y - lo) / n, D = L + (n - 1) * run, N = g.near;
  if (n < 2) { block(g, x, 0, w, 0.9, lo - 0.5, y, S.step); return 1; }
  block(g, x, 0, w, L, lo - 0.5, y, S.step, 'flrt'); for (let i = 1; i < n; i++) block(g, x, L + (i - 1) * run, w, run, lo - 0.5, y - i * h, S.step, 'ft');
  for (const q of [-1, 1]) { const a = x + q * w / 2, b = a + q * 0.2, P = [[0, y + 0.1], [L, y + 0.1], [D, Math.min(lo + 0.28, y + 0.1)], [D, lo - 0.5], [0, lo - 0.5]]; for (const [X, o] of [[a, -q], [b, q]]) g.face(P.map(([z, Y]) => [X, Y, z]), S.brick, { out: [o, 0, 0] });
    for (let i = 0; i < 2; i++) g.face([[a, P[i][1], P[i][0]], [b, P[i][1], P[i][0]], [b, P[i + 1][1], P[i + 1][0]], [a, P[i + 1][1], P[i + 1][0]]], S.brick, { out: [0, 1, 0.5] }); block(g, a + q * 0.1, D - 0.02, 0.2, 0.02, lo - 0.5, lo + 0.28, S.brick, 'f');
    const X = a + q * 0.1, top = z => z < L ? y + 0.1 : y + 0.1 + (z - L) / (D - L) * (lo + 0.18 - y); for (const u of [0.08, 0.82]) for (const [z0, z1] of [[0.1, L], [L, D - 0.05]]) for (const o of [-1, 1]) N.face([[X + o * 0.02, top(z0) + u, z0], [X + o * 0.02, top(z1) + u, z1], [X + o * 0.02, top(z1) + u + 0.05, z1], [X + o * 0.02, top(z0) + u + 0.05, z0]], S.white, { out: [o, 0, 0] });
    const m = Math.round(D / 0.2); for (let i = 0; i <= m; i++) { const z = 0.1 + i / m * (D - 0.15); block(N, X, z - 0.012, 0.024, 0.024, top(z), top(z) + 0.84, S.white, 'lr'); } }
  return D;
}
// Brick posts and the low white fence from a to b, z out from the wall
function fence(g, a, b, z, S, posts = [1, 1]) { const y = land(g, (a + b) / 2, z); balustrade(g, [a, z], [b, z], y + 0.12, 0.62, S.white, { gap: 0.24, post: 0.05, t: 0.03 }); [a, b].forEach((x, i) => { if (posts[i]) { const Y = land(g, x, z); block(g, x, z - 0.22, 0.44, 0.44, Y - 0.4, Y + 0.95, S.brick, 'fblr'); block(g, x, z - 0.26, 0.52, 0.52, Y + 0.95, Y + 1.05, S.step, 'fblrtu'); } }); }

// A row of two storeys under a slate roof with a dormer to each house and a gable at each end. E: the eaves; zf front, zr ridge, zc end of the flat roof, zb back;
// X: the party walls from left to right as seen from the street; side: 1 when the doors are on the right of the windows (the left end house of the other row too)
function low(k, S, wx, wz, deg, foot, E, zf, zr, zc, zb, X, side) {
  const f = k.at(wx, wz, deg, 0), n = X.length - 1, x0 = X[0], x1 = X[n], p0 = X[1] - 4.25, p1 = X[n - 1] + 4.25, R = E + RISE, T = E + FLAT, F = { flags: k.F.ROOF }, g = f.at(0, zf);
  { const m = f.pt([(x0 + x1) / 2, 0, 0]); k.home(m[0], m[2]); }
  f.prism([[x0, zf], [x1, zf], [x1, zb], [x0, zb]], foot - 1.5, E, S.brick, bare);
  f.face([[p0, E, zf], [p1, E, zf], [p1, R, zr], [p0, R, zr]], S.slate, { ...F, out: [0, 1, 1] }); block(g, (p0 + p1) / 2, 0, p1 - p0 - 5.6, 0.14, E - 0.1, E + 0.06, S.pipe, 'ftu');
  f.face([[p0, T, zr], [p1, T, zr], [p1, R, zr], [p0, R, zr]], S.stucco, { out: [0, 0, -1] }); f.cap([[p0, zr], [p1, zr], [p1, zc], [p0, zc]], T, S.roof); f.face([[p0, E, zb], [p1, E, zb], [p1, T, zc], [p0, T, zc]], S.slate, { ...F, out: [0, 1, -1] });
  for (const [x, p, q, a] of [[x0, p0, -1, X[1]], [x1, p1, 1, X[n - 1]]]) { // the end houses: a roof across, with a brick gable to the street
    f.face([[x, E, zf - 0.3], [x, E, zb], [p, R, zb], [p, R, zf - 0.3]], S.slate, { ...F, out: [q, 1, 0] }); f.face([[x, E, zb], [p, R, zb], [p, E, zb]], S.brick, { out: [0, 0, -1] }); f.face([[p, R, zb], [p, R, zr], [p, T, zr], [p, T, zc], [p, E, zb]], S.stucco, { out: [-q, 0, 0] });
    const b = p - q * 2.7; f.face([[p, R, zf - 0.3], [p, R, zr], [b, E, zf - 0.3]], S.slate, { ...F, out: [-q, 1, 0.2] });
    const o = Math.abs(x - p); const e = g.at(p, 0), L = q > 0 ? 2.7 : o, r = q > 0 ? o : 2.7, top = 3.4, W = [[-L, 0], [r, 0], [r, 0.45], [0, top], [-L, 0.45]].map(([u, v]) => [u, E + v]);
    for (const [z, d] of [[0, 1], [-0.3, -1]]) e.face(W.map(([u, v]) => [u, v, z]), S.brick, { out: [0, 0, d] }); for (const i of [2, 3]) { const [A, B] = [W[i], W[i + 1]], t = i === 2 ? 1 : -1; e.face([[A[0], A[1], 0.05], [B[0], B[1], 0.05], [B[0], B[1], -0.35], [A[0], A[1], -0.35]], S.cap, { flags: k.F.TRIM, out: [t, 1, 0] }); e.near.face([[A[0], A[1], 0.05], [B[0], B[1], 0.05], [B[0], B[1] - 0.14, 0.05], [A[0], A[1] - 0.14, 0.05]], S.cap, { flags: k.F.TRIM, out: [0, 0, 1] }); }
    for (const u of [-L, r]) e.face([[u, E, 0], [u, E, -0.3], [u, E + 0.45, -0.3], [u, E + 0.45, 0]], S.brick, { out: [u, 0, 0] });
    if (!(side > 0 && q > 0)) round(e, 0, E + 1.2, 0.58, S); }
  for (let i = 0; i < n; i++) { if (side > 0 && i === n - 1) continue; // the last house on Temple Street: in no photograph
    const right = side > 0 || i === 0, a = right ? X[i + 1] : X[i], t = right ? -1 : 1, xd = a + t * 1.4, xp = a + t * 4.3;
    pair(g, xp, E - 2.65, 1.42, 1.55, S); windows(g, [xd], E - 2.4, 0.62, 0.68, S.glass, { m: 0.05, sill: false }); stones(g, xd, E - 2.4, 0.62, 0.68, S.pale); door(g, xd, E - 7, S); bow(g, xp, E - 6.75, 2.75, 2.35, 0.55, S, 0);
    if (i && i < n - 1) { const d = g.at(xp, 0); block(d, 0, -2, 1.9, 2, E - 0.1, E + 1.75, S.brick, 'flr'); windows(d, [0], E + 0.2, 1.24, 1.4, S.glass, { bars: [2, 1], m: 0.05, sill: false }); d.face([[-1.15, E + 1.72, 0.12], [1.15, E + 1.72, 0.12], [0, E + 2.75, 0.12]], S.pale, FRONT); d.face([[-1.15, E + 1.72, 0.12], [1.15, E + 1.72, 0.12], [1.15, E + 1.72, 0], [-1.15, E + 1.72, 0]], S.pale, { out: [0, -1, 0] }); for (const q of [-1, 1]) d.face([[q * 1.15, E + 1.72, 0.14], [0, E + 2.75, 0.14], [0, E + 2.75, zr - zf], [q * 1.15, E + 1.72, zr - zf]], S.slate, { ...F, out: [q, 1, 0] }); }
    const D = stair(g, xd, E - 7, 1.25, 0.26, S, 0.55), o = right ? X[i] : X[i + 1]; if (side > 0) { const a = Math.min(xd + t * 0.95, o), b = Math.max(xd + t * 0.95, o) - 0.75, z = Math.max(2.2, D); fence(g, a, b, z, S); // and a clipped hedge behind it
      const y = land(g, (a + b) / 2, z), R = rect((a + b) / 2, z - 0.5, b - a - 0.4, 0.66); g.loft(R, y - 0.4, R, y + 0.7, S.leaf); g.loft(R, y + 0.7, rect((a + b) / 2, z - 0.5, b - a - 0.6, 0.42), y + 0.82, S.leaf, { top: true }); } }
  for (let i = 1; i < n; i++) { const x = X[i]; block(g, x, -0.35, 0.5, 0.42, E - 0.1, E + 0.75, S.brick); block(g, x, -0.4, 0.6, 0.52, E + 0.75, E + 0.83, S.cap, 'fblrtu'); const y = land(g, x, 0.3); block(g.near, x, 0, 0.13, 0.13, y, E - 0.1, S.pipe, 'flr');
    f.prism(rect(x, zr + 0.05, 1.7, 1), T - 0.2, R + 0.85, S.metal, { plain: true, roof: S.metal }); f.near.cyl(x, zr, 0.17, R + 0.85, R + 1.2, S.dark, { n: 8 }); }
  if (side > 0) northEnd(f, S, E, x0, zf);
}

// The north end on Temple Court: a tall chimney near the corner, a small gable with a round window and a white bay on brackets under it
function northEnd(f, S, E, x0, zf) {
  const g = f.at(x0, 0, 270), N = g.near, xc = zf - 2.1, xg = -4.9; // (x runs towards the street here)
  block(g, xc, 0, 1.25, 1.1, -4.5, E + 5, S.brick, 'flrt'); for (const q of [-1, 1]) block(N, xc + q * 0.28, 1.1, 0.4, 0.02, E + 4.3, E + 4.75, S.dark, 'f');
  const W = [[-1.95, E], [1.95, E], [1.95, E + 0.4], [0, E + 2.35], [-1.95, E + 0.4]], e = g.at(xg, 0); e.face(W.map(p => [...p, 0.02]), S.brick, FRONT);
  for (const q of [-1, 1]) { e.face([[q * 1.95, E + 0.4, 0.06], [0, E + 2.35, 0.06], [0, E + 2.35, -3.3], [q * 1.95, E + 0.4, -3.3]], S.slate, { flags: f.k.F.ROOF, out: [q, 1, 0] }); e.face([[q * 1.95, E, 0.02], [q * 1.95, E + 0.4, 0.02], [q * 1.95, E + 0.4, -0.6], [q * 1.95, E, -0.6]], S.brick, { out: [q, 0, 0] }); e.near.face([[q * 1.95, E + 0.4, 0.07], [0, E + 2.35, 0.07], [0, E + 2.2, 0.07], [q * 1.95, E + 0.25, 0.07]], S.cap, FRONT); }
  round(e, 0, E + 0.85, 0.5, S);
  const B = [[-0.95, 0], [-0.62, 0.62], [0.62, 0.62], [0.95, 0]], y = E - 4; e.prism(B, y, y + 2.75, S.white, bare); e.cap(B, y, S.white, { up: false }); e.loft([[-1.05, 0], [-0.68, 0.72], [0.68, 0.72], [1.05, 0]], y + 2.75, [[-0.3, 0], [-0.2, 0.05], [0.2, 0.05], [0.3, 0]], y + 3.4, S.slate, { top: true }); block(e, 0, 0, 0.9, 0.4, y - 0.25, y, S.white, 'flru');
  for (let i = 0; i < 3; i++) { const [d, L] = edges(e, [B[i], B[i + 1]])[0]; windows(d, [0], y + 1, L - 0.2, 1.5, S.light, { bars: [i === 1 ? 2 : 1, 2], m: 0.04, sill: false }); }
}

// The taller row: each house stands 1.53 m behind its neighbour on the left, whose brick side ends in a sloping top and a pale chimney; roof terraces behind white rails
function tall(k, S) {
  const f = k.at(409.01, -93.61, 243.67, 0), X = [-28.1, -21.3, -14.55, -7.75, -1.05, 5.7, 12.35, 19.15, 26.1], F = { flags: k.F.ROOF }, TER = 9.75, TOP = 13.05;
  for (let i = 0; i < 8; i++) {
    const seen = i > 0 && i < 7, a = X[i], b = X[i + 1], z = 12.6 - i * 1.53, w = b - a, g = f.at((a + b) / 2, z), n = g.near, h = w / 2; if (i % 4 === 0) { const m = f.pt([(X[i] + X[i + 4]) / 2, 0, 0]); k.home(m[0], m[2]); }
    g.prism([[-h, 0], [h, 0], [h, -11.9], [-h, -11.9]], -4.5, 10.2, S.brick, bare); g.cap([[-h, 0], [h, 0], [h, -2.6], [-h, -2.6]], TER + 0.05, S.roof); block(g, 0, -0.3, w, 0.36, 10.2, 10.32, S.cap, 'fbt');
    // the top storey behind the terrace, its lights, the roof sloping down to the back
    g.prism([[-h, -2.6], [h, -2.6], [h, -8.6], [-h, -8.6]], TER, TOP, S.stucco, { plain: true, roof: S.roof, sides: s => s === 2 ? false : null }); block(g, 0, -2.75, w, 0.45, TOP - 0.3, TOP + 0.05, S.white, 'fu'); g.face([[-h, 10.2, -11.9], [h, 10.2, -11.9], [h, TOP, -8.6], [-h, TOP, -8.6]], S.slate, { ...F, out: [0, 1, -1] }); for (const q of [-1, 1]) g.face([[q * h, 10.2, -11.9], [q * h, 10.2, -8.6], [q * h, TOP, -8.6]], S.brick, { out: [q, 0, 0] });
    if (seen) { const t = g.at(0.55, -2.6); for (const x of [-1.6, 0, 1.6]) windows(t, [x], 10.05, 1.35, 1.95, S.light, { m: 0.05, sill: false }); balustrade(g, [-h + 0.3, -0.12], [h, -0.12], 10.32, 0.72, S.white, { gap: 0.16, post: 0.05, t: 0.03 }); }
    // the brick side of the house on the left, rising above the terrace, and its chimney (the first house: its own)
    { const s = i ? 1.53 : 0, A = -h, B = -h + 0.36, P = [[s, 9.9], [s, 12.3], [s - 2.2, 13.15], [s - 2.2, 9.9]]; for (const [x, q] of [[A, -1], [B, 1]]) g.face(P.map(([Z, y]) => [x, y, Z]), S.brick, { out: [q, 0, 0] }); if (i) g.face([[B, 0, 0], [B, 0, s], [B, 9.95, s], [B, 9.95, 0]], S.brick, { out: [1, 0, 0] }); g.face([[A, 9.9, s], [B, 9.9, s], [B, 12.3, s], [A, 12.3, s]], S.brick, FRONT); if (i) g.face([[A, -1, s], [B, -1, s], [B, 9.95, s], [A, 9.95, s]], S.brick, FRONT); g.face([[A - 0.05, 12.32, s + 0.05], [B + 0.05, 12.32, s + 0.05], [B + 0.05, 13.2, s - 2.2], [A - 0.05, 13.2, s - 2.2]], S.cap, { flags: k.F.TRIM, out: [0, 1, 0.4] });
      const c = A + 0.3, z0 = s - 2.2; block(g, c, z0 - 1.1, 0.8, 1.1, 9.8, 14.35, S.stucco, 'fblrt'); const Q = [[z0 - 1.1, 9.9], [z0 - 1.1, 13.9], [z0 - 3.6, TOP], [z0 - 3.6, 9.9]]; for (const [x, q] of [[c - 0.4, -1], [c + 0.4, 1]]) g.face(Q.map(([Z, y]) => [x, y, Z]), S.stucco, { out: [q, 0, 0] }); g.face([[c - 0.4, 13.9, z0 - 1.1], [c + 0.4, 13.9, z0 - 1.1], [c + 0.4, TOP, z0 - 3.6], [c - 0.4, TOP, z0 - 3.6]], S.cap, { out: [0, 1, -0.4] }); if (seen) for (const q of [-1, 1]) g.near.cyl(c, z0 - 0.55 + q * 0.28, 0.16, 14.35, 14.7, S.dark, { n: 8 }); }
    if (!seen) continue;
    // the front: stair and door on the left, the bow over the garden flat on the right
    const l = -h + 0.36, xd = l + 0.95, xb = l + 4.35; pair(g, xb, 7.2, 1.5, 1.8, S); windows(g, [xd], 7.95, 0.62, 0.68, S.glass, { m: 0.05, sill: false }); stones(g, xd, 7.95, 0.62, 0.68, S.pale);
    door(g, xd, 2.85, S); stair(g, xd, 2.85, 1.25, 0.28, S); bow(g, xb, 3.55, 2.75, 2.4, 0.8, S, 0.75, 5);
    const lo = Math.max(land(g, xb, 0.4), -0.6); block(g, xb, 0, 4.1, 0.08, lo - 0.4, 2.65, S.white, 'flrt'); for (const q of [-1, 1]) block(n, xb + q * 2.17, 0, 0.26, 0.05, 2.7, 3.2, S.pale, 'flrtu'); const y = Math.min(lo + 0.35, 0.85), d = Math.min(2.05, 2.5 - lo); windows(g, [xb - 0.95], y, 1.6, 2.3 - y, S.glass, { bars: [2, 2], m: 0.05, sill: false, z: 0.08 }); block(g, xb + 0.85, 0.08, 1.02, 0.05, lo, lo + d + 0.08, S.cap, 'flrt'); block(g, xb + 0.85, 0.13, 0.86, 0.03, lo, lo + d, S.door, 'f'); block(n, xb + 0.85, 0.16, 0.52, 0.02, lo + 0.3, lo + d - 0.2, S.white, 'f');
  }
  // the beds along the circle have the same fence (listing of 2025; where they run: the air photograph of 2023)
  for (const [x0, z0, x1, z1] of [[398.45, -97.98, 398.85, -94.08], [398.45, -90.58, 397.64, -87.22], [396.16, -84.18, 394.06, -82.1]]) { const L = Math.hypot(x1 - x0, z1 - z0); fence(k.at((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z0 - z1, x1 - x0) * 180 / Math.PI, 0), -L / 2, L / 2, 0, S); }
}
