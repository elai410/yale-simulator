// Skull and Bones, the "Tomb" on High Street (1856, doubled in 1903): a house of brown sandstone without windows. Two plain blocks under low
// pediments, a tall narrow porch between them, and on each block a little temple front round two blind slits. Behind, a lower, plainer half.
import { chamfer, offset, rect } from '../landmark-kit.js';
import { ledge, pierced, plate, slab, stuff } from './arts-parts.js';

export const name = 'Skull and Bones';
export const replaces = ['w212109649'];

export function build(k) {
  k.home(-238, 218);
  const f = k.at(-238.11, 218.39, -28.7, 2.3), F = k.F, n = f.near, TR = { flags: F.TRIM }, S = f.at(12, 0, 90); // +x: High Street; S: the front, +x to its right
  const stone = stuff(k, '#947162', { mat: 'ashlar' }), smooth = stuff(k, '#a07b69'), moss = stuff(k, '#929180'), roof = stuff(k, '#66605c'), dark = stuff(k, '#2b2a2c'), leaf = stuff(k, '#3a393b'), step = stuff(k, '#a19a8c');
  const LAND = -0.5, FLOOR = 0.46, EAVE = 9.2, C = 6.62, IN = 2.14, OUT = 11.1;

  // A square pillar or pilaster: a block, a moulded foot, a shaft that narrows upwards, and a flaring cap gone green.
  const pillar = (g, x, z, w, d, y0, y1, { taper = 0.86, foot = 0.3 } = {}) => {
    g.box(x, z, w + 0.2, d + 0.2, LAND - 1, y0, stone, { plain: true, roof: smooth }); g.loft(rect(x, z, w + 0.16, d + 0.16), y0, rect(x, z, w, d), y0 + foot, smooth, TR);
    g.loft(rect(x, z, w, d), y0 + foot, rect(x, z, w * taper, d * taper), y1 - 0.36, smooth, { flags: F.PLAIN }); g.loft(rect(x, z, w * taper, d * taper), y1 - 0.36, rect(x, z, w + 0.18, d + 0.18), y1 - 0.12, moss, TR); g.box(x, z, w + 0.2, d + 0.2, y1 - 0.12, y1, moss, TR);
  };
  // Entablature and small pediment, w wide, on a wall or pillars whose front is at z = 0 and which reach d in front of it; a boss sits on the point.
  const temple = (g, x, y, w, d, rise, h) => {
    const a = w / 2, o = a + 0.2, Y = y + h, q = 0.17, D = d + 0.18; slab(g, x - a, x + a, y, Y, 0, d, smooth); g.face([[x - a, y, 0], [x + a, y, 0], [x + a, y, d], [x - a, y, d]], smooth, { out: [0, -1, 0] });
    slab(g, x - o, x + o, Y, Y + 0.13, 0, D, moss, TR); g.face([[x - o, Y, 0], [x + o, Y, 0], [x + o, Y, D], [x - o, Y, D]], moss, { ...TR, out: [0, -1, 0] }); const b = Y + 0.13;
    g.face([[x - o, b, d - 0.04], [x + o, b, d - 0.04], [x, b + rise, d - 0.04]], smooth, { out: [0, 0, 1] }); for (const t of [-1, 1]) plate(g, [[x + t * o, b], [x, b + rise], [x, b + rise + q], [x + t * o, b + q]], 0, D, moss);
    const r = 0.13 * w, m = b + rise + q * 0.4; plate(g, Array.from({ length: 9 }, (_, i) => { const u = i / 8 * Math.PI; return [x + r * Math.cos(u) * (1 - 0.15 * Math.sin(u)), m + r * 1.15 * Math.sin(u)]; }), D - 0.42, 0.36, moss);
  };
  // The blocks under the eaves, hung along a wall from a to b (left to right from outside).
  const mutules = (a, b, y) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(L / 0.66), g = n.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); for (let i = 0; i < m; i++) { const x = (i + 0.5) * L / m; g.box(x, 0.17, 0.27, 0.34, y, y + 0.24, smooth, { ...TR, top: false, sides: j => j === 2 ? false : null }); g.face([[x - 0.135, y, 0], [x + 0.135, y, 0], [x + 0.135, y, 0.34], [x - 0.135, y, 0.34]], smooth, { ...TR, out: [0, -1, 0] }); } };

  // ---- the lower half behind: flat on the north side, a roof along it on the south; its ends show past the front blocks
  const rear = rect(-4.7, 0, 14.6, 27.8); f.prism(rear, -1.5, 8.7, stone, { plain: true, roof }); f.band(rear, 8.45, 0.35, 0.22, smooth); f.prism(offset(rear, 0.12), -1.5, 0.4, stone, { plain: true, top: false }); f.band(rear, 0.4, 0.17, 0.15, moss, { slope: 0.12 });
  f.at(-7, 5.95, 90).gable(0, 0, 15.9, 9.7, 8.8, 1.9, roof, { ov: 0.12, ends: stone }); for (const t of [-1, 1]) mutules(t > 0 ? [2.6, 13.9] : [2.6, -11.1], t > 0 ? [2.6, 11.1] : [2.6, -13.9], 8.2);
  // the link over the door
  f.box(6, 0, 6.9, 4.4, 5.6, 8.7, stone, { plain: true, roof, sides: i => i === 1 ? null : false }); ledge(f.at(9.45, 0, 90), -2.2, 2.2, 8.68, 8.96, 0, 0.42, smooth); mutules([9.45, 2.1], [9.45, -2.1], 8.44);

  // ---- the two front blocks
  for (const t of [-1, 1]) {
    const c = t * C, z0 = -c, ring = rect(7.3, z0, 9.4, OUT - IN), g = S.at(c, 0); // g: the block's own front
    f.prism(ring, -1.5, EAVE, stone, { plain: true, top: false, sides: i => i === 1 || i === 3 ? false : null });
    pierced(g, -(OUT - IN) / 2, (OUT - IN) / 2, -1.5, EAVE, 0, stone, [{ x: 0, w: 2, sill: 1.95, spring: 4.5, rise: 0 }], { depth: 0.05 });
    pierced(g, -1.1, 1.1, 1.85, 4.6, 0.06, smooth, [-0.5, 0.5].map(x => ({ x, w: 0.84, sill: 2.05, spring: 4.4, rise: 0 })), { depth: 0.02 }); // the panel with its two splayed slits
    for (const x of [-0.5, 0.5]) { const a = 0.42, b = 0.14, y = [2.05, 2.34, 4.24, 4.4], Z = -0.5; g.face([[x - b, y[1], Z], [x + b, y[1], Z], [x + b, y[2], Z], [x - b, y[2], Z]], dark, { out: [0, 0, 1] }); for (const s of [-1, 1]) g.face([[x + s * a, y[0], 0.06], [x + s * b, y[1], Z], [x + s * b, y[2], Z], [x + s * a, y[3], 0.06]], smooth, { out: [-s, 0, 0] });
      g.face([[x - a, y[0], 0.06], [x + a, y[0], 0.06], [x + b, y[1], Z], [x - b, y[1], Z]], moss, { out: [0, 1, 0] }); g.face([[x - a, y[3], 0.06], [x + a, y[3], 0.06], [x + b, y[2], Z], [x - b, y[2], Z]], smooth, { out: [0, -1, 0] }); }
    for (const x of [-1.38, 1.38]) pillar(g, x, 0.02, 0.52, 0.42, 0.1, 4.75, { taper: 0.9 }); temple(g, 0, 4.75, 3.3, 0.3, 0.55, 0.3);
    f.band(offset(ring, 0.001), 7.95, 0.13, 0.06, smooth); f.prism(offset(ring, 0.12), -1.5, 0.4, stone, { plain: true, top: false }); f.band(ring, 0.4, 0.17, 0.15, moss, { slope: 0.12 });
    const A = [2.6, z0 + C - IN], B = [12, z0 + C - IN], D = [12, z0 - C + IN], E = [2.6, z0 - C + IN]; mutules(A, B, EAVE - 0.56); mutules(B, D, EAVE - 0.56); mutules(D, E, EAVE - 0.56);
    f.band(ring, EAVE - 0.34, 0.34, 0.48, smooth); f.gable(7.3, z0, 9.4, OUT - IN, EAVE, 0.92, roof, { ov: 0.5, ends: stone });
  }

  // ---- the porch: two tall pillars and a pediment, a flight of steps, and doors that are always shut
  for (const x of [-1.86, 1.86]) pillar(S, x, 0.42, 0.72, 0.72, 0.12, 5.6); temple(S.at(0, -0.1), 0, 5.6, 4.7, 1.05, 0.72, 0.5);
  f.at(10.6, 0).gable(0, 0, 2.8, 4.28, 6.1, 1.05, roof, { ov: 0, ends: false }); S.face([[-IN, 5.62, -2.6], [IN, 5.62, -2.6], [IN, 5.62, 0], [-IN, 5.62, 0]], smooth, { out: [0, -1, 0] });
  const back = S.at(0, -2.6); back.face([[-IN, 0, 0], [IN, 0, 0], [IN, 5.7, 0], [-IN, 5.7, 0]], stone, { out: [0, 0, 1] }); S.box(0, -1.6, 4.28, 2.1, -1.5, FLOOR, step, { plain: true, sides: i => i ? false : null }); S.at(0, -0.62, 0, LAND).steps(0, 0, 2.76, 6, step, { rise: 0.16, run: 0.31 });
  for (const x of [-1.05, 1.05]) slab(back, x - 0.24, x + 0.24, FLOOR, 4.42, 0, 0.14, smooth); slab(back, -1.29, 1.29, 4.1, 4.5, 0, 0.17, smooth); back.face([[-0.82, FLOOR, 0.05], [0.82, FLOOR, 0.05], [0.82, 4.12, 0.05], [-0.82, 4.12, 0.05]], dark, { out: [0, 0, 1] });
  for (const x of [-0.4, 0.4]) for (let i = 0; i < 5; i++) slab(n.at(11.95 - 2.6 + 0.05 + 0.05, 0, 90), x - 0.26, x + 0.26, FLOOR + 0.22 + i * 0.69, FLOOR + 0.76 + i * 0.69, 0, 0.04, leaf, TR);

  // ---- on the roof: chimneys with tall stone pots
  for (const [x, z, y] of [[-0.5, -6.4, 12.9], [2, -9.9, 11.7], [-1.5, 6.6, 11.9]]) { f.box(x, z, 1.5, 0.95, 8.5, y - 2.1, stone, { plain: true }); f.band(rect(x, z, 1.5, 0.95), y - 2.35, 0.25, 0.1, smooth); for (const q of [-0.35, 0.35]) { const p = (r, c = r * 0.3) => chamfer(x + q, z, r * 2, r * 2, c); n.loft(p(0.24), y - 2.1, p(0.16), y - 0.75, smooth, TR); n.loft(p(0.16), y - 0.75, p(0.27), y - 0.6, smooth, TR); n.prism(p(0.27), y - 0.6, y - 0.35, smooth, { ...TR, top: false }); n.spire(p(0.27), y - 0.35, y, smooth, TR); } }

  // ---- along the pavement: square posts on a low kerb, with slack chains, open in front of the door and turning the corner into the lane
  const chain = (a, b) => { const p = i => { const t = i / 5; return [a[0] + (b[0] - a[0]) * t, 0.02 - 1.1 * t * (1 - t), a[1] + (b[1] - a[1]) * t]; }, L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L]; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const u = p(i), v = p(i + 1); n.face([u, v, [v[0], v[1] + 0.05, v[2]], [u[0], u[1] + 0.05, u[2]]], leaf, { ...TR, out: o.map(w => w * s) }); } };
  const line = P => P.forEach((p, i) => { n.box(p[0], p[1], 0.26, 0.26, -1.5, 0.16, smooth, { plain: true }); const q = P[i + 1]; if (!q) return; chain(p, q); const L = Math.hypot(q[0] - p[0], q[1] - p[1]); n.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).box(0, 0, L, 0.2, -1.5, -0.52, smooth, { plain: true }); });
  line([[18.7, 1.9], [18.7, 5.1], [18.7, 8.3], [18.7, 11.5]]); line([[18.7, -1.9], [18.7, -5.1], [18.7, -8.3], [18.7, -11.5], [17.6, -13.2], [14.4, -13.4], [11.2, -13.4]]);
}
