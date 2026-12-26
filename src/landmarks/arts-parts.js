// Parts shared by the arts quarter on Chapel Street (art-gallery.js, british-art.js, rudolph.js, chapel-york.js): walls pierced by
// arched holes, stepped reveals, mouldings, shafts, carved panels, bands of glass, lettering. Every part takes a frame f of
// landmark-kit.js; what belongs to a wall belongs to one that faces +z at depth z.
import { headAt, rect } from '../landmark-kit.js';

// A material without windows or trimmings of its own; o: anything else a style can have.
export const stuff = (k, wall, o = {}) => k.style('sandstone', { wall, mat: 'plain', trim: wall, roof: wall, roofMat: 'flat', base: null, cornice: null, parapet: 0, crenel: 0, door: 0, ...o, win: { type: 'none', ...o.win } });
// A style for one band of glass h high above a sill (for `wall`): a mullion in the middle of each bay, frames in the wall's colour.
export const ribbon = (k, frame, glass, h, sp, sill = 0, o = {}) => stuff(k, frame, { glass, floorH: h + sill + 0.6, win: { type: 'ribbon', w: 1, h, sp, sill }, ...o });

// A box without its back (and so without anything a wall would hide): x0..x1 wide, from the wall at z out to z + d.
export const slab = (f, x0, x1, y0, y1, z, d, s, o = {}) => f.box((x0 + x1) / 2, z + d / 2, x1 - x0, d, y0, y1, s, { plain: true, sides: i => i === 2 ? false : null, ...o });
// ... and with its underside, for things that hang on a wall above your head
export const ledge = (f, x0, x1, y0, y1, z, d, s, o = {}) => { slab(f, x0, x1, y0, y1, z, d, s, o); f.face([[x0, y0, z], [x1, y0, z], [x1, y0, z + d], [x0, y0, z + d]], s, { flags: o.flags ?? f.k.F.PLAIN, out: [0, -1, 0] }); };

// A moulding along a line of plan points [x, z] (left to right as seen from outside), mitred where it turns; loop: all the way round.
// P: its profile from the bottom up, [[out from the wall, y], ...].
export function mould(f, line, P, s, { flags = f.k.F.TRIM, ends = true, loop = false } = {}) {
  const n = line.length, m = loop ? n : n - 1, N = Array.from({ length: m }, (_, i) => { const a = line[i], b = line[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[1] - b[1]) / L, (b[0] - a[0]) / L]; });
  const at = (i, [o, y]) => { const u = N[loop ? (i + m - 1) % m : Math.max(0, i - 1)], v = N[loop ? i : Math.min(m - 1, i)], k = o / (1 + u[0] * v[0] + u[1] * v[1]); return [line[i][0] + (u[0] + v[0]) * k, y, line[i][1] + (u[1] + v[1]) * k]; };
  for (let i = 0; i < m; i++) for (let e = 0; e + 1 < P.length; e++) { const p = P[e], q = P[e + 1], j = (i + 1) % n, h = q[1] - p[1]; f.face([at(i, p), at(j, p), at(j, q), at(i, q)], s, { flags, out: [N[i][0] * h, p[0] - q[0], N[i][1] * h] }); }
  if (ends && !loop) for (const [i, e, t] of [[0, 0, -1], [n - 1, m - 1, 1]]) for (let c = 0; c + 1 < P.length; c++) { const [p, q] = [P[c], P[c + 1]], R = [p, q]; if (q[0]) R.push([0, q[1]]); if (p[0]) R.push([0, p[1]]); if (R.length > 2) f.face(R.map(v => at(i, v)), s, { flags, out: [t * N[e][1], 0, -t * N[e][0]] }); }
}

// A wall from x0 to x1 with arched holes [{ x, w, sill, spring, rise }] from left to right, and the reveals that go back `depth` (a hole may have its own).
// (rise: 0 square, w/2 or nothing round, less a flattened oval, or a Tudor arch if the hole has `tudor`, more pointed.)
export function pierced(f, x0, x1, y0, y1, z, s, holes, { depth = 0.4, trim = s, n = 8, flags = f.k.F.PLAIN } = {}) {
  let x = x0; const quad = (a, b, l, r, t = y1) => { if (b - a > 1e-3 && t - Math.min(l, r) > 1e-3) f.face([[a, l, z], [b, r, z], [b, t, z], [a, t, z]], s, { flags, out: [0, 0, 1] }); };
  for (const h of holes) {
    const r = h.w / 2, q = h.rise ?? r, H = t => h.spring + (q > 0 && q < r && !h.tudor ? q * Math.sqrt(Math.max(0, 1 - t * t / r / r)) : headAt(t, r, q)), Z = z - (h.depth ?? depth); quad(x, h.x - r, y0, y0); quad(h.x - r, h.x + r, y0, y0, h.sill);
    for (let j = 0; j < (q ? n : 1); j++) { const m = q ? n : 1, [a, b] = [j, j + 1].map(i => r * Math.sin((i / m - 0.5) * Math.PI)), A = [h.x + a, H(a)], B = [h.x + b, H(b)]; quad(A[0], B[0], A[1], B[1]); f.face([[...A, z], [...B, z], [...B, Z], [...A, Z]], trim, { flags, out: [-(a + b) / 2, -1, 0] }); }
    for (const t of [-1, 1]) f.face([[h.x + t * r, h.sill, z], [h.x + t * r, h.sill, Z], [h.x + t * r, h.spring, Z], [h.x + t * r, h.spring, z]], trim, { flags, out: [-t, 0, 0] });
    x = h.x + r;
  }
  quad(x, x1, y0, y0);
}
// A round moulding over an arch, from radius r0 to r1 about (x, y), standing `proud` of the wall. from, to: degrees from the right.
// sides: 'both', or only the 'in' or 'out' edge where the other cannot be seen. flat: how much lower than round the arch is.
export function hood(f, x, y, z, r0, r1, proud, s, { from = 0, to = 180, n = 12, sides = 'both', flat = 0, flags = f.k.F.TRIM } = {}) {
  const p = (r, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [x + r * Math.cos(a), y + (r - flat) * Math.sin(a)]; };
  for (let i = 0; i < n; i++) { const a = p(r0, i), b = p(r0, i + 1), A = p(r1, i), B = p(r1, i + 1), m = [(A[0] + B[0]) / 2 - x, (A[1] + B[1]) / 2 - y];
    f.face([[...a, z + proud], [...b, z + proud], [...B, z + proud], [...A, z + proud]], s, { flags, out: [0, 0, 1] });
    if (sides !== 'in') f.face([[...A, z], [...B, z], [...B, z + proud], [...A, z + proud]], s, { flags, out: [m[0], m[1], 0] }); if (sides !== 'out') f.face([[...a, z], [...b, z], [...b, z + proud], [...a, z + proud]], s, { flags, out: [-m[0], -m[1], 0] }); }
  if (to - from < 360) for (const i of [0, n]) f.face([[...p(r0, i), z], [...p(r1, i), z], [...p(r1, i), z + proud], [...p(r0, i), z + proud]], s, { flags, out: [0, -1, 0] });
}
// A slender shaft with a splayed foot and a flaring square capital.
export function shaft(f, x, z, r, y0, y1, s, { n = 7, cap = r * 2.6 } = {}) {
  const T = { flags: f.k.F.TRIM }; f.lathe(x, z, [[r * 1.6, y0], [r, y0 + r * 1.5], [r, y1 - cap + r * 0.2]], s, { n, ...T });
  f.loft(rect(x, z, r * 2, r * 2), y1 - cap, rect(x, z, r * 3.7, r * 3.7), y1 - r * 0.55, s, T); f.prism(rect(x, z, r * 3.8, r * 3.8), y1 - r * 0.55, y1, s, { ...T, top: false });
}
// Glass in as many panes as you ask for: the shader counts a pane for every 1.4 m of width and 3 m of height, so it is told a size
// that gives cols x rows. s: a style with win.type 'ribbon'. (x: middle, y: sill.)
export function pane(f, x, y, z, w, h, s, { cols = 1, rows = 1, proud = 0.05 } = {}) {
  const fit = (v, n, g) => Math.max((n - 0.45) * g, Math.min((n + 0.45) * g, v)), W = fit(w, cols, 1.4), H = fit(h, rows, 3), q = [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]];
  f.face(q.map(([a, b]) => [x + a * w, y + b * h, z + proud]), s, { flags: f.k.F.ONE, out: [0, 0, 1], uv: q.map(([a, b]) => [-a * W, b * H, H, W]) });
}
// A round-headed window set deep in a wall: the hole itself (radius R, springing at y) is made by `pierced`; this adds the inner orders,
// the sloping sill, a shaft in every angle, tracery with a shaft on each mullion, and the hood.
export function deepWindow(f, x, z, foot, sill, y, R, s, glass, { orders = 2, step = 0.36, dep = 0.36, w = 2 * (R - orders * step) - 0.1, lights = Math.max(2, Math.floor(w / 0.85 + 0.5)), rim = 0.32, shafts = true } = {}) {
  const n = f.near, F = f.k.F, Z = z - (orders + 1) * dep, r = w / 2;
  for (let i = 1; i <= orders; i++) { const q = R - i * step; pierced(f, x - q - step - 0.06, x + q + step + 0.06, foot, y + q + step + 0.06, z - i * dep, s, [{ x, w: 2 * q, sill: foot, spring: y }], { depth: dep }); if (shafts) for (const t of [-1, 1]) shaft(n, x + t * (q + step * 0.42), z - i * dep + 0.16, 0.115, foot + (sill - foot) * i / (orders + 1) - 0.12, y, s); }
  f.face([[x - R, foot, z + 0.02], [x + R, foot, z + 0.02], [x + R, sill, Z], [x - R, sill, Z]], s, { flags: F.TRIM, out: [0, 1, 0.6] });
  f.open(x, sill, Z, w, y - sill + r, glass, { rise: r, m: 0.14, proud: 0.06 });
  if (shafts) for (let i = 1; i < lights; i++) shaft(n, x - r + i * w / lights, Z + 0.14, 0.085, sill - 0.1, y - 0.1, s, { n: 6 });
  if (rim) hood(n, x, y, z, R + 0.01, R + rim, 0.13, s, { sides: 'out' });
}

// A panel of low carving: a field of soft bumps that catch the light, some high, some low. Seeded by its place, so no two are alike.
export function carved(f, x, y, z, w, h, s, { d = 0.13, u = 0.24 } = {}) {
  const F = f.k.F, R = Math.max(3, Math.round(h / u)), C = Math.max(4, Math.round(w / u)), rnd = (i, j) => { const v = Math.sin(i * 12.99 + j * 78.23 + x * 3.1 + y) * 43758.5; return v - Math.floor(v); };
  f.sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j) => { const v = rnd(i, j); return [x - w / 2 + w * (j + (j % C ? (v - 0.5) * 0.5 : 0)) / C, y + h * i / R, z + (i % R && j % C ? d * (v > 0.45 ? 0.75 + v * 0.5 : 0.12) : 0.02)]; })), s, { flags: F.TRIM | F.ROUND, out: [0, 0, 1] });
}
// Flat shapes cut from a plate t thick, standing on the wall at z: points [x, y] round a convex outline.
export function plate(f, P, z, t, s, { flags = f.k.F.TRIM } = {}) {
  const c = P.reduce((m, p) => [m[0] + p[0] / P.length, m[1] + p[1] / P.length], [0, 0]); f.face(P.map(p => [...p, z + t]), s, { flags, out: [0, 0, 1] });
  P.forEach((a, i) => { const b = P[(i + 1) % P.length]; let o = [b[1] - a[1], a[0] - b[0]]; if (o[0] * ((a[0] + b[0]) / 2 - c[0]) + o[1] * ((a[1] + b[1]) / 2 - c[1]) < 0) o = [-o[0], -o[1]]; f.face([[...a, z], [...b, z], [...b, z + t], [...a, z + t]], s, { flags, out: [o[0], o[1], 0] }); });
}

// Lettering in single strokes, each a flat bar: a capital is 4 wide and 6 high on this grid.
const FONT = { A: '0026 2640 1232', B: '0006 0636 0333 0030 3633 3330', C: '4606 0600 0040', D: '0006 0626 2644 4442 4220 2000', E: '0006 0646 0333 0040', F: '0006 0646 0333', G: '4606 0600 0040 4043 4323', H: '0006 4046 0343', I: '2026', J: '4640 4000 0002', K: '0006 0246 1340', L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '0006 0646 4640 4000', P: '0006 0646 4643 4303', Q: '0006 0646 4640 4000 2240', R: '0006 0646 4643 4303 2340', S: '4606 0603 0343 4340 4000', T: '0646 2026', U: '0600 0040 4046', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  0: '0006 0646 4640 4000', 1: '2026 2615', 2: '0646 4643 4303 0300 0040', 3: '0646 4640 4000 0343', 4: '0603 0343 4640', 5: '4606 0603 0343 4340 4000', 6: '4606 0600 0040 4043 4303', 7: '0646 4610', 8: '0006 0646 4640 4000 0343', 9: '4303 0306 0646 4640 4000', '-': '1333', '\'': '2624' };
export const spell = str => { for (const c of str) if (c !== ' ' && !FONT[c]) throw new Error(`no "${c}" among the letters (arts-parts.js FONT)`); return str; };
export function text(f, str, x, y, z, h, s, { gap = 0.34, bold = 0.11, center = false } = {}) {
  const u = h / 6, adv = c => c === ' ' ? 2.4 * u : ('I1\''.includes(c) ? 1.6 : 4) * u + gap * h * 0.62, W = [...str].reduce((a, c) => a + adv(c), 0) - gap * h * 0.62; let p = center ? x - W / 2 : x; const b = h * bold / 2;
  for (const c of spell(str)) { const off = 'I1\''.includes(c) ? -1.2 * u : 0;
    for (const t of (FONT[c] ?? '').split(' ').filter(Boolean)) { const [ax, ay, bx, by] = [...t].map(Number), P = [p + off + ax * u, y + ay * u], Q = [p + off + bx * u, y + by * u], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), d = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], m = [-d[1] * b, d[0] * b], e = [d[0] * b, d[1] * b];
      f.face([[P[0] - e[0] + m[0], P[1] - e[1] + m[1], z], [Q[0] + e[0] + m[0], Q[1] + e[1] + m[1], z], [Q[0] + e[0] - m[0], Q[1] + e[1] - m[1], z], [P[0] - e[0] - m[0], P[1] - e[1] - m[1], z]], s, { flags: f.k.F.TRIM, out: [0, 0, 1] }); }
    p += adv(c); }
}
// A handrail on posts from (x, y, z) to (X, Y, Z).
export function rail(f, a, b, s, { h = 0.9, t = 0.045, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.4)) } = {}) {
  const T = f.k.F.TRIM; for (let i = 0; i <= n; i++) { const p = a.map((v, j) => v + (b[j] - v) * i / n); f.box(p[0], p[2], t, t, p[1], p[1] + h, s, { flags: T, top: false }); }
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), nx = -dz / L * t * 0.7, nz = dx / L * t * 0.7, P = (p, k, y) => [p[0] + nx * k, p[1] + h + y, p[2] + nz * k];
  for (const k of [-1, 1]) f.face([P(a, k, 0), P(b, k, 0), P(b, k, t), P(a, k, t)], s, { flags: T, out: [nx * k, 0, nz * k] }); for (const y of [0, t]) f.face([P(a, -1, y), P(b, -1, y), P(b, 1, y), P(a, 1, y)], s, { flags: T, out: [0, y ? 1 : -1, 0] });
}
// A glazed lantern on a bracket: iron, and a style whose doorCol shines at night.
export function lamp(f, x, y, z, iron, light, { r = 0.15, h = 0.42, reach = 0.4 } = {}) {
  const q = e => rect(x, z + reach, e * 2, e * 2), T = f.k.F.TRIM; f.loft(q(r * 0.62), y, q(r), y + h, light, { flags: f.k.F.PLAIN | f.k.F.GLOW }); f.spire(q(r * 1.3), y + h, y + h + r * 1.7, iron, { flags: T }); f.box(x, z + reach, r * 1.4, r * 1.4, y - 0.07, y, iron, { flags: T }); f.box(x, z + reach / 2, 0.05, reach, y - 0.16, y - 0.11, iron, { flags: T }); f.box(x, z + 0.03, 0.1, 0.06, y - 0.34, y + 0.1, iron, { flags: T });
}
