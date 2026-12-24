// The University Theatre on York Street (1926): a battlemented front of seam-faced stone with patches of brick, an oriel over its oak doors,
// posters in black iron cases, and the loft for the scenery behind.
import { ngon, offset, rect } from '../landmark-kit.js';
import { carved, lamp, mould, pane, pierced, plate, rail, slab, stuff } from './arts-parts.js';

export const name = 'University Theatre';
const U = { x: -328.36, z: 83.23, deg: -29 }, world = p => { const a = U.deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return p.map(([x, z]) => [U.x + x * c + z * s, U.z - x * s + z * c]); };
export const cuts = [world([[-10, -15], [27.4, -15], [27.4, 8.2], [-10, 8.2]])]; // the front house and the scenery loft
export const styles = {
  w224973088: ['gothic', { wall: '#a8967b', trim: '#b39472', base: null, crenel: 0, door: 0, parapet: 0.5, win: { type: 'tudor', w: 1.7, h: 1.6, sp: 4.4, sill: 1.1 }, roof: '#8a8984' }],
};

export function build(k) {
  k.home(-310, 76);
  const F = k.F, TR = { flags: F.TRIM }, PL = { flags: F.PLAIN }, u = k.at(U.x, U.z, U.deg, 2), V = u.at(26.72, -3.1, 90), n = V.near; // V: the front on York Street, +x to the north
  const wall = stuff(k, '#a8967b', { mat: 'granite', trim: '#8f8575' }), sand = stuff(k, '#b8987a'), cope = stuff(k, '#8f8575'), brick = stuff(k, '#8f5b4a', { mat: 'brick' }), pink = stuff(k, '#a98f7e', { mat: 'brick' });
  const light = stuff(k, '#b8987a', { glass: '#59636a', win: { type: 'arched' } }), tudor = stuff(k, '#b8987a', { glass: '#59636a', win: { type: 'tudor' } }), oak = stuff(k, '#9c683d'), oakD = stuff(k, '#7d5232', { glass: '#2f2a28', win: { type: 'ribbon' } }), step = stuff(k, '#aca79b'), pave = stuff(k, '#cfc4b1'), iron = stuff(k, '#343338');
  const gold = stuff(k, '#c4a65a'), blue = stuff(k, '#465d80'), red = stuff(k, '#a34a46'), glow = stuff(k, '#d9c9a4', { doorCol: '#ffd9a0' }), flat = stuff(k, '#8c877e');
  const FL = 1.4, TOP = 12.2, A = 11;

  // ---- the house: plain sides, a front with three arches, buttresses and battlements
  const ring = [[3.4, 7.9], [26.72, 7.9], [26.72, -14.1], [3.4, -14.1]]; u.prism(ring, -1.5, TOP, wall, { plain: true, roof: flat, sides: i => i % 2 ? false : null }); u.band(ring, 10.4, 0.18, 0.2, cope, { slope: 0.16 });
  pierced(V, -A, A, -1.5, TOP, 0, wall, [{ x: -6.1, w: 2.8, sill: 2, spring: 3.7, rise: 1 }, { x: 0, w: 3.3, sill: FL, spring: 3.42, rise: 1.12 }, { x: 6.1, w: 2.8, sill: 2, spring: 3.7, rise: 1 }].map(h => ({ ...h, tudor: true })), { depth: 0.4, trim: sand });
  for (const x of [-6.1, 6.1]) { V.open(x, 2.02, -0.4, 2.62, 2.6, tudor, { rise: 0.94, m: 0.1 }); pierced(n, x - 1.75, x + 1.75, 3.55, 5.02, 0.07, sand, [{ x, w: 2.8, sill: 3.55, spring: 3.7, rise: 1, tudor: true }], { depth: 0.07 }); }
  mould(V, [[-A, 0], [A, 0]], [[0, 5.24], [0.3, 5.34], [0.3, 5.48], [0, 5.98]], cope);
  for (const t of [-1, 1]) for (const x of [3.4, 9.45]) V.buttress(t * x, 0, -1.5, 10, 1.2, 1, wall, { steps: [[7.3, 0.95], [10, 0.5]] }), plate(V, [[t * x - 0.6, 5.5], [t * x + 0.6, 5.5], [t * x + 0.6, 6], [t * x, 7.25], [t * x - 0.6, 6]], 0.95, 0.14, wall, PL);
  for (const t of [-1, 1]) { const s = V.at(t * A, -1.35, t * 90); s.buttress(0, 0, -1.5, 10.2, 1.3, 1, wall, { steps: [[6.9, 1.1], [10.2, 0.5]] }); slab(V, t * 9.45 - 0.17, t * 9.45 + 0.17, 9.9, 12.9, 0, 0.24, sand, TR); n.spire(rect(t * 9.45, 0.02, 0.5, 0.5), 12.86, 13.6, sand, TR); }
  u.parapet(ring, TOP, 0.35, wall, { th: 0.5 }); for (const [a, b, y] of [[-11, -8.85, 12.85], [-8.7, -6.35, 13.15], [-6.15, -3.95, 13.15], [-3.75, 3.75, 13.25], [3.95, 6.15, 13.15], [6.35, 8.7, 13.15], [8.85, 11, 12.85]]) { V.box((a + b) / 2, -0.25, b - a, 0.5, TOP + 0.35, y, wall, { plain: true, top: false }); V.box((a + b) / 2, -0.25, b - a + 0.1, 0.62, y, y + 0.1, cope, TR); }
  for (const t of [-1, 1]) for (let i = 0; i < 6; i++) u.box(6 + i * 3.6, t > 0 ? 7.65 : -13.85, 2.4, 0.5, TOP + 0.35, 13, wall, { plain: true, roof: cope });
  for (const [x, y, w, h] of [[-10, 11.5, 0.9, 0.3], [-7.7, 11, 2.2, 0.5], [-10.2, 9, 0.7, 0.45], [-8.1, 8.9, 0.8, 0.5], [-8, 8.2, 0.7, 0.3], [2.6, 11.3, 1.1, 0.35], [5.1, 6.4, 0.8, 0.3], [8.2, 11.4, 1.4, 0.4], [4.6, 9.7, 0.7, 0.3], [10.3, 6.1, 0.8, 0.35], [-5, 6.4, 0.6, 0.3]]) n.face([[x - w / 2, y, 0.05], [x + w / 2, y, 0.05], [x + w / 2, y + h, 0.05], [x - w / 2, y + h, 0.05]], brick, { out: [0, 0, 1] }); // patches of brick, as if mended
  // four-light windows upstairs
  const lights = (g, x, y, h, m, z = 0, w = 0.46, gap = 0.6) => { for (let i = 0; i < m; i++) g.open(x + (i - (m - 1) / 2) * gap, y, z, w, h, light, { rise: 0.2, m: 0.06, proud: 0.05 }); };
  for (const x of [-6.2, 6.2]) { slab(V, x - 1.38, x + 1.38, 7.6, 9.92, 0, 0.06, sand); lights(V, x, 7.86, 1.8, 4, 0.06); slab(n, x - 1.5, x + 1.5, 9.92, 10.06, 0, 0.2, sand, TR); } for (const x of [-2.36, 2.36]) { slab(V, x - 0.38, x + 0.38, 7.75, 10, 0, 0.06, sand); lights(V, x, 7.95, 1.85, 1, 0.06); }
  // the oriel, on a corbel of mouldings, with the shield of the university
  { const O = (a, d) => [[-a, 0], [-a + 0.86 * d, d], [a - 0.86 * d, d], [a, 0]], open = i => i === 3 ? false : null, o = O(1.84, 0.95); let y = 5.4; for (const [a, d, Y] of [[0.95, 0.22, 5.62], [1.2, 0.42, 5.9], [1.5, 0.68, 6.3], [1.84, 0.95, 6.75]]) { V.loft(O(a - 0.22, d * 0.55), y, O(a, d), Y - 0.1, sand, PL); n.band(O(a, d).concat([[a, -0.05], [-a, -0.05]]).slice(0, 4), Y - 0.1, 0.1, 0.05, sand); y = Y; }
    V.prism(o, 6.65, 7.86, wall, { plain: true, top: false, sides: open }); V.prism(o, 7.86, 10.9, sand, { plain: true, roof: cope, sides: open }); n.band(o, 7.8, 0.14, 0.09, sand); n.band(o, 10.1, 0.14, 0.09, sand); n.band(o, 10.76, 0.14, 0.09, cope); lights(V, 0, 8.02, 1.95, 3, 0.95, 0.52, 0.66); for (const t of [-1, 1]) V.open(t * (1.84 - 0.41), 8.02, 0.475, 0.62, 1.95, light, { rise: 0.24, m: 0.08, proud: 0.05, turn: t * 49.3 });
    plate(n, [[-0.42, 6.86], [0.42, 6.86], [0.42, 7.72], [-0.42, 7.72]], 0.95, 0.07, gold); plate(n, [[0, 6.93], [0.27, 7.15], [0.29, 7.62], [-0.29, 7.62], [-0.27, 7.15]], 1.02, 0.05, blue); plate(n, [[-0.16, 7.24], [0.16, 7.24], [0.16, 7.46], [-0.16, 7.46]], 1.07, 0.05, step); }
  // ---- the way in: a sandstone frame round a low arch, four leaves of oak and a grille
  pierced(V, -2.35, 2.35, FL, 5.2, 0.14, sand, [{ x: 0, w: 3.3, sill: FL, spring: 3.42, rise: 1.12, tudor: true }], { depth: 0.14 }); for (const t of [-1, 1]) { V.face([[t * 2.35, FL, 0], [t * 2.35, FL, 0.14], [t * 2.35, 5.2, 0.14], [t * 2.35, 5.2, 0]], sand, { out: [t, 0, 0] }); carved(n, t * 1.88, 4.18, 0.14, 0.72, 0.78, sand, { d: 0.09, u: 0.2 }); lamp(n, t * 2.1, 3.0, 0.14, iron, glow, { r: 0.13, h: 0.5, reach: 0.26 }); }
  pane(V, 0, 3.4, -0.4, 3.3, 1.2, oakD, { cols: 10, rows: 3 }); V.face([[-1.65, FL, -0.4], [1.65, FL, -0.4], [1.65, 3.4, -0.4], [-1.65, 3.4, -0.4]], oakD, { out: [0, 0, 1] }); for (let i = 0; i < 4; i++) { const x = -1.23 + i * 0.82; slab(n, x - 0.39, x + 0.39, FL, 3.32, -0.4, 0.07, oak, TR); for (let r = 0; r < 3; r++) for (const s of [-1, 1]) n.face([[x + s * 0.18 - 0.13, FL + 0.16 + r * 0.6, -0.27], [x + s * 0.18 + 0.13, FL + 0.16 + r * 0.6, -0.27], [x + s * 0.18 + 0.13, FL + 0.62 + r * 0.6, -0.27], [x + s * 0.18 - 0.13, FL + 0.62 + r * 0.6, -0.27]], oakD, { ...TR, out: [0, 0, 1] }); }
  // two flights of steps between low garden walls; rails
  const MID = 0.62; V.box(0, 1.05, 8.2, 2.1, -1.5, FL, step, { plain: true, sides: i => i === 2 ? false : null }); V.at(0, 2.1, 0, MID).steps(0, 0, 7.6, 5, step, { rise: 0.156, run: 0.32 }); V.box(0, 4.35, 8.6, 1.4, -1.5, MID, step, { plain: true, sides: i => i === 2 ? false : null }); V.at(0, 5.05, 0, 0).steps(0, 0, 8.6, 4, step, { rise: 0.155, run: 0.34 });
  for (const t of [-1, 1]) { V.box(t * 7.75, 5.3, 6.7, 0.45, -1.5, 0.82, wall, { plain: true, roof: cope }); V.box(t * 4.52, 3.6, 0.45, 3, -1.5, 0.82, wall, { plain: true, roof: cope }); V.box(t * 7.6, 1.95, 6.2, 0.35, -1.5, 1.42, wall, { plain: true, roof: cope }); rail(n, [t * 4.6, 1.42, 1.95], [t * 10.6, 1.42, 1.95], step, { h: 0.5, t: 0.05, n: 5 }); for (const x of [1.35, 3.6]) { rail(n, [t * x, FL, 2], [t * x, MID, 3.75], step, { h: 0.9, t: 0.05, n: 2 }); rail(n, [t * x, MID, 4.9], [t * x, 0, 6.45], step, { h: 0.9, t: 0.05, n: 2 }); } }
  // paving from the last step to the pavement (the map has asphalt here), laid 6 cm over the land, and over a hump in it
  { const line = (a, b, n) => [a - 0.1, ...Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), b + 0.1], X = line(-4.3, 4.3, 14), Z = line(5.9, 8.6, 5); V.sheet(Z.map((z, i) => X.map((x, j) => { const p = V.pt([x, 0, z]), inner = i && j && i < Z.length - 1 && j < X.length - 1; return [x, k.ground(p[0], p[2]) - V.y + (inner ? 0.06 + 0.17 * Math.exp(-(((x + 3.1) / 1.6) ** 2) - ((z - 8) / 1.4) ** 2) : -0.1), z]; })), pave, { flags: F.TRIM }); }
  // ---- posters: two cases on the inner buttresses, and a three-sided kiosk with ironwork on top in each garden
  const poster = (g, x, y, z, w, h, s) => { slab(g, x - w / 2, x + w / 2, y, y + h, z, 0.09, iron, TR); g.face([[x - w / 2 + 0.09, y + 0.1, z + 0.12], [x + w / 2 - 0.09, y + 0.1, z + 0.12], [x + w / 2 - 0.09, y + h - 0.3, z + 0.12], [x - w / 2 + 0.09, y + h - 0.3, z + 0.12]], s, { ...TR, out: [0, 0, 1] }); };
  for (const t of [-1, 1]) { poster(n, t * 3.4, 2.35, 0.95, 0.92, 1.75, iron); slab(n, t * 3.4 - 0.3, t * 3.4 + 0.3, 2.5, 2.95, 1.04, 0.05, red, TR); for (let i = 0; i < 4; i++) slab(n, t * 3.4 - 0.3, t * 3.4 + 0.3 - 0.12 * (i % 2), 3.12 + i * 0.14, 3.17 + i * 0.14, 1.04, 0.05, step, TR);
    const g = n.at(t * 7.1, 3.75, 0, 0.35); for (const [turn, s, c] of [[0, t < 0 ? blue : red, step], [120, step, red], [240, gold, blue]]) { const q = g.at(0, 0, turn).at(0, 0.46); poster(q, 0, 0.45, 0, 1.5, 2.15, s); slab(q, -0.45, 0.45, 0.85, 1.6, 0.12, 0.05, c, TR); slab(q, -0.45, 0.3, 1.95, 2.08, 0.12, 0.05, c, TR); q.box(-0.75, 0, 0.09, 0.09, -1.2, 2.72, iron, TR); plate(q, [[-0.72, 2.6], [0.72, 2.6], [0.72, 2.66], [0.42, 2.86], [0, 2.93], [-0.42, 2.86], [-0.72, 2.66]], 0, 0.05, iron); } }
  // ---- the scenery loft, in brick, and its tall stone turret
  const loft = rect(-3.2, -3.35, 13.2, 21.5); u.prism(loft, -1.5, 25.9, pink, { plain: true, roof: flat }); u.band(loft, 24.2, 0.3, 0.16, sand, { slope: 0.1 }); u.parapet(loft, 25.9, 0.35, pink, { th: 0.4, crenel: 2.7, merlon: 0.55 }); u.band(loft, 12.6, 0.3, 0.12, sand);
  const oct = r => ngon(1.8, 5.2, r, 8); u.prism(oct(2.0), 12, 31.4, wall, { plain: true, roof: flat }); u.band(oct(2.0), 26.6, 0.25, 0.14, cope, { slope: 0.1 }); u.loft(oct(2.0), 30.7, oct(2.3), 31.4, cope, PL); u.prism(oct(2.3), 31.4, 32.4, wall, { plain: true, roof: cope });

}
