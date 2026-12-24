// What the halls round the Old Campus have in common: sashes that do not all light up at once, mouldings, dormers, mansards, turret
// bands, chimneys. hall(k) gives the tools, tied to one kit. Every frame s stands on a wall and looks out of it (+z), x to the right.
import { headAt, rect } from '../landmark-kit.js';

export const flat = (wall, mat = 'plain', o = {}) => ({ wall, mat, trim: wall, roof: wall, roofMat: 'flat', ...o }); // one colour all over, tops and undersides too
// the outline [x, y] of an opening w wide and h high, the top q of it an arch (pointed when q > w / 2)
export const arc = (w, h, q = 0, n = 2) => [[-w / 2, 0], [w / 2, 0], ...(q ? Array.from({ length: n * 2 + 1 }, (_, i) => { const x = w / 2 * Math.sin((0.5 - i / n / 2) * Math.PI); return [x, h - q + headAt(x, w / 2, q)]; }) : [[w / 2, h], [-w / 2, h]])];

export function hall(k, { frame = '#574840', tones = ['#4a545f', '#57626c', '#424b56'] } = {}) {
  const { ONE, PLAIN, ROOF, TRIM } = k.F, S = (o = {}, type = 'none') => k.style('brownstone', { base: null, cornice: null, crenel: 0, ...o, win: { type, w: 1, h: 2, sp: 4, sill: 1 } });
  const slate = S(flat('#6d7480', 'plain', { roofMat: 'slate' })), T = { S, slate };
  let lot = 0, GLASS = null; // windows take the kinds of glass in turn, so that they do not all light up together
  T.plate = (s, x, y, z, P, m) => s.face(P.map(([a, b]) => [x + a, y + b, z]), m, { flags: PLAIN, out: [0, 0, 1] });
  T.glass = (s, x, y, z, P) => { const w = 2 * Math.max(...P.map(p => p[0])), h = Math.max(...P.map(p => p[1])); GLASS ??= tones.map(glass => S({ glass, trim: frame }, 'curtain_wall')); s.face(P.map(([a, b]) => [x + a, y + b, z]), GLASS[lot], { flags: ONE, out: [0, 0, 1], uv: P.map(([a, b]) => [-a, b, h, w]) }); };
  T.sash = (s, x, y, z, w, h, q = 0, n = 2) => { const c = h * 0.48; lot = (lot + 1) % tones.length; T.glass(s, x, y, z, arc(w, c)); T.glass(s, x, y + c, z, arc(w, h - c, q, n)); };
  T.bar = (s, x0, x1, z, y, h, o, m) => { const x = (x0 + x1) / 2; s.box(x, z + o / 2, x1 - x0, o, y, y + h, m, { plain: true, roof: m, sides: i => i === 2 ? false : null }); s.cap(rect(x, z + o / 2, x1 - x0, o), y, m, { up: false }); }; // a moulding
  T.bay = (s, x, w, z0, z1, y0, y1, m) => s.box(x, (z0 + z1) / 2, w, z1 - z0, y0, y1, m, { plain: true, top: false, sides: i => i === 2 ? false : null }); // a piece of wall that stands forward
  T.runs = (a, b, gaps, w, put) => { for (const g of gaps) { if (g - w > a) put(a, g - w); a = g + w; } if (b > a) put(a, b); }; // along a wall from a to b, but not across the gaps
  T.ring = (s, x, z, r, y, h, o, m, from = -100, to = 100, n = 9) => s.lathe(x, z, [[r - 0.02, y], [r + o, y], [r + o, y + h]], m, { n, from, to, flags: TRIM }); // a moulding round a turret, seen from below

  // a gabled dormer or cross-gable, its front at z, running d back into the roof (from the ground up: a slab before an end wall, closed behind)
  T.dormer = (s, x, z, w, y0, y1, rise, d, { m, cap = slate, edge = m, ov = 0.14, deep = 2, th = 0.2 }) => { const a = w / 2, b = a + ov, e = ov * rise / a, top = y1 + rise;
    s.face([[x - a, y0, z], [x + a, y0, z], [x + a, y1, z], [x, top, z], [x - a, y1, z]], m, { out: [0, 0, 1] });
    for (const t of [-1, 1]) { s.face([[x + t * a, y0, z], [x + t * a, y0, z - deep], [x + t * a, y1, z - deep], [x + t * a, y1, z]], m, { out: [t, 0, 0] }); if (y0 < 0) s.face([[x + t * a, y0, z - deep], [x + t * (a - 0.5), y0, z - deep], [x + t * (a - 0.5), y1, z - deep], [x + t * a, y1, z - deep]], m, { out: [0, 0, -1] }); s.face([[x + t * b, y1 - e, z + ov], [x, top + 0.06, z + ov], [x, top + 0.06, z - d], [x + t * b, y1 - e, z - d]], cap, { flags: ROOF, out: [t, 1, 0] });
      s.near.face([[x + t * b, y1 - e, z + ov], [x, top + 0.06, z + ov], [x, top + 0.02 - th, z + ov], [x + t * b, y1 - e - th, z + ov]], edge, { flags: TRIM, out: [0, 0, 1] }); } };
  // the hall itself, along x from A to B: its two end walls and its roof, steep from the eaves (z0 behind, z1 in front, height y) to a break i further in and at yb, then on up to the ridge
  T.mansard = (s, A, B, z0, z1, y, yb, top, i, m, steep = slate) => { const zm = (z0 + z1) / 2; for (const [e, g, t] of [[z1, z1 - i, 1], [z0, z0 + i, -1]]) { s.face([[A, y, e], [B, y, e], [B, yb, g], [A, yb, g]], steep, { flags: ROOF, out: [0, 0.2, t] }); s.face([[A, yb, g], [B, yb, g], [B, top, zm], [A, top, zm]], slate, { flags: ROOF, out: [0, 1, t] }); }
    for (const [x, t] of [[A, -1], [B, 1]]) { s.face([[x, -2.5, z0], [x, -2.5, z1], [x, y, z1], [x, y, z0]], m, { out: [t, 0, 0] }); s.face([[x, y, z0], [x, y, z1], [x, yb, z1 - i], [x, top, zm], [x, yb, z0 + i]], m, { out: [t, 0, 0] }); } };
  // a gabled stone front W wide and d thick before a wall at z, with an arch w wide through it that springs at y1 and rises q
  T.gabled = (s, x, z, d, W, w, y0, y1, q, eave, apex, m) => { const r = w / 2, R = W / 2, Z = z + d, G = u => apex - (apex - eave) * Math.abs(u) / R, U = Array.from({ length: 7 }, (_, i) => r * Math.sin((i / 6 - 0.5) * Math.PI)), H = u => y1 + headAt(u, r, q);
    for (let i = 0; i < 6; i++) { const [a, b] = [U[i], U[i + 1]]; s.face([[x + a, H(a), Z], [x + b, H(b), Z], [x + b, G(b), Z], [x + a, G(a), Z]], m, { out: [0, 0, 1] }); s.face([[x + a, H(a), Z], [x + b, H(b), Z], [x + b, H(b), z], [x + a, H(a), z]], m, { out: [-a - b, -r, 0] }); }
    for (const t of [-1, 1]) { s.face([[x + t * r, y0, Z], [x + t * R, y0, Z], [x + t * R, eave, Z], [x + t * r, G(r), Z]], m, { out: [0, 0, 1] }); for (const [u, y, o] of [[R, eave, t], [r, y1, -t]]) s.face([[x + t * u, y0, Z], [x + t * u, y0, z], [x + t * u, y, z], [x + t * u, y, Z]], m, { out: [o, 0, 0] }); } };
  // its weathered top: two sloping slabs h thick, a little proud
  T.cope = (s, x, z, d, W, eave, apex, h, m) => { const R = W / 2, k = (apex - eave) / R, e = R + 0.14, Y = eave - 0.14 * k, Z = z + d + 0.1; for (const t of [-1, 1]) { s.face([[x + t * e, Y + h, Z], [x, apex + h, Z], [x, apex + h, z], [x + t * e, Y + h, z]], m, { out: [t, 1, 0] }); s.face([[x + t * e, Y, Z], [x, apex, Z], [x, apex + h, Z], [x + t * e, Y + h, Z]], m, { out: [0, 0, 1] }); s.face([[x + t * e, Y, Z], [x + t * e, Y, z], [x + t * e, Y + h, z], [x + t * e, Y + h, Z]], m, { out: [t, 0, 0] }); s.face([[x + t * e, Y, Z], [x + t * (R - 0.02), eave, Z], [x + t * (R - 0.02), eave, z], [x + t * e, Y, z]], m, { out: [0, -1, 0] }); } };
  // a chimney like a bundle of slim eight-sided shafts: far off a plain block
  T.cluster = (s, x, z, w, d, y0, y1, m, band, core) => { const n = s.near, c = Math.round(w / 0.62), P = roof => ({ plain: true, roof }); s.box(x, z, w, d, y0, y1 - 2.9, m, P(band)); s.box(x, z, w * 0.86, d * 0.6, y1 - 2.9, y1 - 0.12, m, P(core)); for (let i = 0; i < c; i++) for (const t of [-1, 1]) n.lathe(x + (i - (c - 1) / 2) * w / c, z + t * d * 0.25, [[0.27, y1 - 2.9], [0.27, y1 - 0.5], [0.36, y1 - 0.38], [0.36, y1], [0, y1]], m, { n: 6 }); };
  // a tall chimney with a corbelled head
  T.stack = (s, x, z, w, d, y0, y1, m, band) => { const n = s.near; s.box(x, z, w, d, y0, y1 - 0.9, m, { plain: true, top: false }); s.box(x, z, w + 0.24, d + 0.24, y1 - 0.9, y1 - 0.35, m, { plain: true, roof: m }); s.loft(rect(x, z, w + 0.1, d + 0.1), y1 - 0.35, rect(x, z, w * 0.55, d * 0.55), y1, band, { top: true }); n.box(x, z, w + 0.1, d + 0.1, y1 - 1.5, y1 - 1.28, band, { plain: true, roof: band }); n.cap(rect(x, z, w + 0.24, d + 0.24), y1 - 0.9, m, { up: false }); };
  return T;
}
