// What the villas of Hillhouse Avenue have in common (hillhouse.js, hillhouse-east.js): wide eaves on brackets, hooded windows, porches with
// columns, shutters, dormers. Every frame g here looks out of a wall: x runs along it to the right, z comes out of it, y goes up.
import { offset, rect } from '../landmark-kit.js';

const RAD = Math.PI / 180, bare = { plain: true, top: false }, front = j => j === 2 ? false : null;
export const land = (g, x, z) => { const P = g.pt([x, 0, z]); return g.k.ground(P[0], P[2]) - g.y; }; // how high the ground is there, in the frame

// A block, only the faces named: f front, b back, l left, r right, t top, u underside. It stands on z (its back), d deep.
const SIDE = { f: [0, 1, 5, 4, 0, 0, 1], r: [1, 2, 6, 5, 1, 0, 0], b: [2, 3, 7, 6, 0, 0, -1], l: [3, 0, 4, 7, -1, 0, 0], t: [4, 5, 6, 7, 0, 1, 0], u: [3, 2, 1, 0, 0, -1, 0] };
export function block(g, x, z, w, d, y0, y1, s, faces = 'flrt', flags = g.k.F.PLAIN) {
  const a = w / 2, h = y1 - y0, P = [[x - a, z + d], [x + a, z + d], [x + a, z], [x - a, z]].map(p => g.pt([p[0], y0, p[1]])), q = g.part; for (let i = 0; i < 4; i++) P.push([P[i][0], P[i][1] + h, P[i][2]]);
  for (const c of faces) { const [i, j, m, n, nx, ny, nz] = SIDE[c]; q.face(nx * g.c + nz * g.s, ny, nz * g.c - nx * g.s, s, flags).flat([P[i], P[j], P[m], P[n]]); }
}

// The edges of a ring (front left, front right, back right, back left), each as a frame that looks outward: [frame, length, number]
export const edges = (f, ring) => ring.map((a, i) => { const b = ring[(i + 1) % ring.length]; return [f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD), Math.hypot(b[0] - a[0], b[1] - a[1]), i]; });

// Eaves over the walls of a ring that end at y: brackets every `gap` metres (w wide, bh high, reaching d of the way out), a board of
// height h `out` metres wide, and a low roof rising to a flat middle, `inset` from the walls. on: which edges have brackets.
export function eaves(f, ring, y, { out = 1, h = 0.3, rise = 1.2, inset = 3.5, gap = 1.1, w = 0.16, d = 0.72, bh = 0.42, frieze = 0, trim, roof, dark = trim, on = null } = {}) {
  const o = offset(ring, out); f.prism(o, y, y + h, trim, bare); f.cap(o, y, trim, { up: false }); if (roof) f.loft(offset(ring, out + 0.07), y + h, offset(ring, -inset), y + h + rise, roof, { top: true }); if (frieze) belt(f, ring, y - frieze, 0.14, 0.09, trim);
  if (gap) for (const [e, L, i] of edges(f, ring)) if (!on || on.includes(i)) { const n = Math.max(1, Math.round((L - 0.5) / gap)); for (let j = 0; j <= n; j++) block(e.near, (j / n - 0.5) * (L - 0.5), 0, w, out * d, y - bh, y, dark, 'flru'); }
}

// A level moulding round a ring, like the kit's band for half the triangles: its top (t) and underside (u) are whole lids, out of sight in the walls
export function belt(f, ring, y, h, out, s, lids = 'tu') {
  const p = f.near, o = offset(ring, out), F = { flags: f.k.F.TRIM }; for (const [e, L] of edges(p, o)) e.face([[-L / 2, y, 0], [L / 2, y, 0], [L / 2, y + h, 0], [-L / 2, y + h, 0]], s, { ...F, out: [0, 0, 1] });
  if (lids.includes('t')) p.cap(o, y + h, s, F); if (lids.includes('u')) p.cap(o, y, s, { ...F, up: false });
}

// Windows at each of xs: y the sill, w x h, an arched head of `rise`. bars [across, up]: lights divided by bars (near by); hood: 1 a cornice
// over it, 2 one on brackets; sill; shut: a style for open shutters beside it.
export function windows(g, xs, y, w, h, s, { trim = s, rise = 0, bars = null, hood = 0, sill = true, shut = null, m = 0.11, up = 0.26, ex = 0.34, z = 0, leaf = w * 0.5 } = {}) {
  const N = g.near; for (const x of xs) { g.open(x, y, z, w, h, s, { rise, m, proud: 0.05 }); const t = y + h + m + up;
    if (bars) { for (let i = 1; i < bars[0]; i++) block(N, x + (i / bars[0] - 0.5) * w, z, 0.09, 0.08, y, y + h - rise * 0.3, s, 'f'); for (let i = 1; i < bars[1]; i++) block(N, x, z, w, 0.07, y + i / bars[1] * h - 0.03, y + i / bars[1] * h + 0.03, s, 'f'); }
    if (sill) block(N, x, z, w + 2 * m + 0.24, 0.2, y - m - 0.13, y - m, trim, y < 1.3 ? 'flrt' : y > 7 ? 'flru' : 'flrtu');
    if (hood) { block(N, x, z, w + 2 * ex, 0.36, t, t + 0.17, trim, 'flrtu'); block(N, x, z, w + 2 * m, 0.1, y + h + m, t, trim, 'f'); if (hood > 1) for (const q of [-1, 1]) block(N, x + q * (w / 2 + ex - 0.15), z, 0.15, 0.25, t - 0.62, t, trim, 'flru'); }
    if (shut) for (const q of [-1, 1]) block(g, x + q * (w / 2 + m + leaf / 2 + 0.02), z, leaf, 0.07, y - 0.03, y + h + 0.03, shut, 'f'); }
}

// A gable over a wall w wide that faces +z at z: roof, raking boards, the field in it; it reaches `deep` metres back and overhangs by ov
export function gable(g, x, z, w, y, rise, deep, { ov = 0.4, th = 0.3, trim, roof, field = trim, back = false } = {}) {
  const a = w / 2, k = rise / a, F = g.k.F, e = a + ov, lo = y - ov * k, R = y + rise, Z = z + ov;
  g.face([[x - a, y, z + 0.02], [x + a, y, z + 0.02], [x, R, z + 0.02]], field, { out: [0, 0, 1] }); if (back) g.face([[x - a, y, z - deep + 0.3], [x + a, y, z - deep + 0.3], [x, R, z - deep + 0.3]], field, { out: [0, 0, -1] });
  for (const t of [-1, 1]) { const X = x + t * e; g.face([[X, lo + th * 0.4, Z], [x, R + th * 0.4, Z], [x, R + th * 0.4, z - deep], [X, lo + th * 0.4, z - deep]], roof, { flags: F.ROOF, out: [t, 1, 0] }); g.face([[X, lo + th * 0.4, Z], [x, R + th * 0.4, Z], [x, R - th * 0.6, Z], [X, lo - th * 0.6, Z]], trim, { flags: F.TRIM, out: [0, 0, 1] });
    g.face([[X, lo - th * 0.6, Z], [x, R - th * 0.6, Z], [x, R - th * 0.6, z], [X, lo - th * 0.6, z]], trim, { flags: F.TRIM, out: [0, -1, 0] }); g.near.face([[X, lo + th * 0.4, Z], [X, lo + th * 0.4, z - deep], [X, lo - th * 0.6, z - deep], [X, lo - th * 0.6, Z]], trim, { flags: F.TRIM, out: [t, 0, 0] }); }
}

// The moulding round an arch: its springing at y, r half as wide as the opening, m wide itself
export function archivolt(g, x, y, r, m, s, { z = 0.05, n = 8, rise = r } = {}) {
  const at = (i, d) => { const a = i / n * Math.PI; return [x - Math.cos(a) * (r + d), y + Math.sin(a) * (rise + d), z]; }; for (let i = 0; i < n; i++) g.near.face([at(i, 0), at(i, m), at(i + 1, m), at(i + 1, 0)], s, { flags: g.k.F.TRIM, out: [0, 0, 1] });
}

// A column with its base and capital: far away a shaft, a bell and two slabs; near by the mouldings (the thin ring at the neck of a stout one only)
export function pillar(p, x, z, y0, y1, r, s, { n = 10, order = 'corinthian' } = {}) {
  const c = order === 'corinthian' ? r * 2.1 : r * 0.7, N = p.near; block(p, x, z - r * 1.35, r * 2.7, r * 2.7, y0, y0 + r * 0.35, s, 'flrbt'); block(p, x, z - r * 1.35, r * 2.7, r * 2.7, y1 - r * 0.35, y1, s, 'flrbu');
  p.lathe(x, z, [[r, y0 + r * 0.3], [r * 0.86, y1 - c - r * 0.3], [r * (order === 'corinthian' ? 1.28 : 1.15), y1 - r * 0.33]], s, { n }); N.lathe(x, z, [[r * 1.28, y0 + r * 0.35], [r * 1.28, y0 + r * 0.7], [r * 0.99, y0 + r * 1.1]], s, { n }); if (r > 0.3) N.lathe(x, z, [[r * 0.98, y1 - c - r * 0.5], [r * 0.98, y1 - c - r * 0.3]], s, { n });
  if (order === 'ionic') for (const t of [-1, 1]) { const V = r > 0.3 ? 10 : 6, at = i => { const a = i / V * 2 * Math.PI; return [x + t * r * 1.12 + Math.cos(a) * r * 0.52, y1 - r * 0.8 + Math.sin(a) * r * 0.52]; }, L = r * 1.12, C = Array.from({ length: V }, (_, i) => at(i)); N.face(C.map(q => [...q, z + L]), s, { flags: p.k.F.TRIM, out: [0, 0, 1] }); // volutes: two rolls lying across the capital
    C.forEach((q, i) => { const b = C[(i + 1) % V]; N.face([[...q, z + L], [...b, z + L], [...b, z - L], [...q, z - L]], s, { flags: p.k.F.TRIM, out: [b[1] - q[1], q[0] - b[0], 0] }); }); }
}

// A porch against the wall z = 0: floor and steps (n of them, or as many as the ground asks for), columns at cols (z: how far in from the
// front edge), an entablature `ent` high whose top is at `top`, a pediment. sw: how wide the steps are.
export function porch(g, { x = 0, w, d, floor, top, ent = 0.8, cols = [], r = 0.2, order = 'corinthian', n = 10, trim, roof = trim, stone, pediment = 0, sw = w * 0.6, out = 0.32, dentils = 0.3, respond = true, draw = null, back = 0 }) {
  const p = g.at(x, 0), lo = land(p, 0, d + 1.2), k = Math.max(1, Math.round((floor - lo) / 0.17)), y = top - ent, c = top - 0.2, N = p.near;
  block(p, 0, back, w + 0.3, d + 0.15 - back, lo - 1.2, floor, stone); for (let i = 1; i < k; i++) block(p, 0, d + 0.15, sw, i * 0.31, lo - 0.6, floor - i * (floor - lo) / k, stone);
  for (const X of cols) { (draw ?? pillar)(p, X, d - r * 1.5, floor, y, r, trim, { order, n }); if (respond) block(N, X, 0, r * 1.8, 0.12, floor, y, trim, 'flr'); }
  block(p, 0, back, w, d - back, y, c, trim, 'flru'); block(p, 0, back, w + 2 * out, d + out - back, c, top, trim, 'flru'); if (!pediment) p.cap(rect(0, (d + out + back) / 2, w + 2 * out, d + out - back), top, roof); block(N, 0, d, w + 0.12, 0.06, y + ent * 0.36, y + ent * 0.43, trim, 'f');
  if (dentils) { const q = Math.round(w / dentils); for (let i = 0; i < q; i++) block(N, (i + 0.5) / q * w - w / 2, d, dentils * 0.5, out * 0.6, c - 0.16, c, trim, 'flru'); }
  if (pediment) gable(p, 0, d + 0.02, w + 0.1, top, pediment, d + 0.02 - back, { ov: out - 0.05, th: 0.22, trim, roof });
}

// A balustrade from a to b (left to right seen from outside), standing on y: rails, posts at the ends, balusters `gap` apart
export function balustrade(g, a, b, y, h, s, { gap = 0.36, post = 0.22, t = 0.12 } = {}) {
  const [e, L] = edges(g, [a, b])[0], N = e.near; block(N, 0, -0.08, L, 0.16, y + h - 0.1, y + h, s, 'fbt'); block(N, 0, -0.06, L, 0.12, y, y + 0.09, s, 'fb'); const n = Math.max(1, Math.round((L - post) / gap));
  for (let i = 1; i < n; i++) block(N, (i / n - 0.5) * (L - post), -t / 2, t, t, y + 0.09, y + h - 0.1, s, t < 0.1 ? 'fb' : 'fblr'); for (const q of [-1, 1]) block(e, q * (L / 2), -post / 2, post, post, y, y + h + 0.06, s, 'fblrt');
}

// A dormer: its face at z, w wide, from y0 to y1, its gabled roof running back `deep` metres; a sash window in it
export function dormer(g, x, z, w, y0, y1, rise, deep, { wood, roof, glass, wh = y1 - y0 - 0.45 }) {
  const p = g.at(x, z), a = w / 2; for (const t of [-1, 1]) p.wall(t < 0 ? [-a, -deep] : [a, 0], t < 0 ? [-a, 0] : [a, -deep], y0 - 0.5, y1, wood, { plain: true }); p.wall([-a, 0], [a, 0], y0, y1, wood, { plain: true });
  gable(p, 0, 0, w, y1, rise, deep + 0.4, { ov: 0.16, th: 0.16, trim: wood, roof }); p.open(0, y0 + 0.2, 0, w - 0.36, wh, glass, { m: 0.08 });
}

// A brick chimney with a corbelled head: w along x, d along z, its middle at (x, z)
export function chimney(f, x, z, w, d, y0, y1, s, cap = s) { f.prism(rect(x, z, w, d), y0, y1, s, { plain: true, roof: cap }); belt(f, rect(x, z, w, d), y1 - 0.55, 0.22, 0.09, s); belt(f, rect(x, z, w, d), y1 - 0.22, 0.12, 0.12, cap); }
