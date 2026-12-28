// The west side of York Street between Rudolph Hall and the University Theatre. Wolf's Head (Bertram Goodhue, 1924): a dark-windowed house of
// golden stone under rough pale slates, set back behind a garden wall with one small gate. 202 York Street: the Yale Daily
// News since 1932. The brick houses behind them were built for fraternities; they keep their measured walls.
import { offset, rect } from '../landmark-kit.js';
import { lamp, pane, pierced, plate, slab, stuff, text } from './arts-parts.js';

export const name = "Wolf's Head and the Yale Daily News";
export const replaces = ['r2990871'];
const win = (type, w, h, sp, sill = 0.9) => ({ type, w, h, sp, sill }), TUDOR = { trim: '#cbbd9f', base: { h: 0.9, col: '#a3937d' }, crenel: 0, door: 1, floorH: 3.3 }, plain = { base: null, cornice: null, crenel: 0, door: 0, eave: 0 };
export const styles = {
  w224973103: ['brickGothic', { ...TUDOR, wall: '#a0664f', door: 0, win: win('tudor', 1.5, 1.7, 3.4) }], // 202 York
  w224973083: ['brickGothic', { ...TUDOR, wall: '#96604c', win: win('tudor', 1.6, 1.7, 3.2) }], w224973099: ['brickGothic', { ...TUDOR, wall: '#9c6751', win: win('tudor', 1.5, 1.7, 3) }], w224973095: ['brickGothic', { ...TUDOR, wall: '#a26b54', win: win('tudor', 1.6, 1.7, 3.3) }], // 204, 212, 220 York
  w224889716: ['brickGothic', { ...TUDOR, wall: '#94604d', win: win('tudor', 1.5, 1.7, 3.1) }], w139753866: ['brickGothic', { ...TUDOR, wall: '#9f6853', win: win('tudor', 1.5, 1.7, 3) }], // 215 and 217 Park: Tudor houses of weathered brick and stone
  w224889709: ['brownBrick', { wall: '#a05d49', trim: '#c9b79a', roof: '#74767f', roofMat: 'slate', base: { h: 0.9, col: '#8f7a68' }, eave: 0.35, door: 1, floorH: 3.4, win: win('sash', 1.1, 1.9, 2.8) }], // 205 Park: a big gabled house of the 1880s
  m6334: ['gothic', { ...plain, wall: '#b59c76', trim: '#7b6552', parapet: 0.5, win: win('tudor', 1.4, 1.5, 3.4, 1), roof: '#a0a4a6' }], m4840: ['brownBrick', { ...plain, wall: '#9c6751', roofMat: 'slate', roof: '#6f727b', eave: 0.3, win: win('sash', 1, 1.5, 2.8) }], // small things beside them
  w224889710: ['glassy', { ...plain, wall: '#8f8a83', trim: '#6c6f72' }], w224973109: ['brownBrick', { ...plain, wall: '#96705a', parapet: 0.6 }], w39360523: ['concrete', { ...plain, wall: '#b0a592', trim: '#9b907f', mat: 'plain', glass: '#33343a', floorH: 3.05, win: win('ribbon', 1.2, 1.3, 4.8, 1.05) }], // behind The Study; Chapel Street; the Chapel-York Garage
};

export function build(k) {
  k.home(-338, 116);
  const F = k.F, TR = { flags: F.TRIM }, PL = { flags: F.PLAIN }, w = k.at(-344.96, 119.1, -29, 1.9), m = w.near; // +x looks out to York Street
  const o = { mat: 'granite', trim: '#7b6552', floorH: 3.5, glass: '#454a4e', win: win('tudor', 1.6, 1.5, 4.9, 1.25) }, house = stuff(k, '#b59c76', o), dark = stuff(k, '#77614f'), lead = stuff(k, '#77614f', { glass: '#4a4744', win: { type: 'ribbon' } }), brick = stuff(k, '#8f5b4a', { mat: 'brick' });
  const slates = stuff(k, '#a0a4a6', { roofMat: 'slate', trim: '#8fb0a1' }), wall = stuff(k, '#a59987', { mat: 'granite' }), cope = stuff(k, '#8d8272'), oak = stuff(k, '#6b4a38'), ivy = stuff(k, '#67824a');

  // ---- four wings round a small court, each a steep roof with copper on its ridge: [x, z, length, depth, eaves, rise, turned]
  for (const [x, z, l, d, y, r, turn] of [[1.2, -9.35, 18, 8.5, 7.1, 4.8, 0], [1.8, 9.5, 20.8, 9.5, 5.8, 6, 0], [-8.7, 2.2, 18.2, 9.2, 5.3, 5.2, 90], [7.35, 0.4, 11.4, 6.2, 5.75, 3.6, 90]]) { const g = w.at(x, z, turn); g.box(0, 0, l, d, -1.8, y, house, { top: false, foot: 0, sides: i => i === (x < 0 ? 3 : turn ? 0 : 1) ? { plain: true } : null }); g.gable(0, 0, l, d, y, r, slates, { ov: 0.35, ends: house }); g.near.box(0, 0, l - 0.7, 0.3, y + r - 0.1, y + r + 0.1, slates, TR); }
  w.box(0, -0.2, 9.5, 10.5, -1.5, 4.4, house, { plain: true, roof: slates }); w.box(-5.17, 14.7, 3.16, 1.4, -1.5, 4.1, house, { plain: true, roof: slates }); // the court between them, a porch, a lean-to
  w.wall([7.5, -15.35], [0, -15.35], -1.5, 5.1, house, { foot: 0 }); w.wall([7.5, -13.55], [7.5, -15.35], -1.5, [6.6, 5.1], house, { plain: true }); w.wall([0, -15.35], [0, -13.55], -1.5, [5.1, 6.6], house, { plain: true }); w.face([[-0.12, 5, -15.5], [7.62, 5, -15.5], [7.62, 6.62, -13.55], [-0.12, 6.62, -13.55]], slates, { flags: F.ROOF, out: [0, 1, -1] });
  w.box(-7.9, -13.9, 2.2, 1.2, -1.5, 13.2, house, { plain: true, roof: dark }); w.box(-9, -6.2, 1.7, 1.1, 8, 13.9, brick, { plain: true, top: false }); m.box(-9, -6.2, 1.95, 1.35, 13.7, 14.05, dark, TR); // chimneys
  const coping = (g, a, y, Y) => { for (const t of [-1, 1]) plate(g, [[t * a, y], [0, Y], [0, Y + 0.42], [t * a, y + 0.42]], 0, 0.3, dark); }, stone = (g, a, b, y, Y, z = 0) => slab(g, a, b, y, Y, z, 0.12, dark, TR), slit = (g, x, y, h, z = 0) => { stone(g, x - 0.34, x + 0.34, y - 0.18, y + h + 0.18, z); pane(g, x, y, z + 0.12, 0.36, h, lead, { rows: 3 }); };
  // the gable beside the porch: one great window high up, a small one low
  { const g = w.at(10.2, -9.35, 90); coping(g, 4.7, 6.4, 11.7); stone(g, -1.45, 1.45, 5.75, 9.6); for (const x of [-0.82, 0, 0.82]) for (const y of [6, 7.15, 8.3]) pane(g, x, y, 0.12, 0.7, 1.02, lead, { cols: 2, rows: 3 }); slab(g.near, -1.6, 1.6, 9.5, 9.7, 0, 0.26, dark, TR); stone(g, 1.4, 2.9, 1.5, 3.4); for (const x of [1.83, 2.47]) pane(g, x, 1.68, 0.12, 0.54, 1.5, lead, { cols: 2, rows: 4 }); }
  // the porch: a square block under a dark parapet, with a pointed arch walled up in brick
  { const g = w.at(12.7, -4.15, 90), r = rect(10.5, -4.15, 4.4, 4.7), R = offset(r, 0.05); w.prism(r, -1.5, 7.8, house, { plain: true, top: false }); w.prism(R, 7.3, 8.3, dark, { plain: true }); w.band(R, 7.3, 0.2, 0.14, dark, { slope: 0.1 }); w.band(R, 8.1, 0.2, 0.12, dark); w.parapet(R, 8.3, 0.3, dark, { th: 0.4 });
    pierced(g, -1.55, 1.55, 0.1, 3.95, 0.1, dark, [{ x: 0, w: 2.3, sill: 0.1, spring: 2.05, rise: 1.35 }], { depth: 0.2 }); g.face([[-1.2, 0, 0.05], [1.2, 0, 0.05], [1.2, 3.5, 0.05], [-1.2, 3.5, 0.05]], brick, { out: [0, 0, 1] }); slit(g, 0, 1.35, 1.2, 0.05); slit(g, 0, 5.6, 1.2); }
  // the gable at the other end: a bay of dark mullions, and a window over it
  { const g = w.at(12.2, 9.5, 90), b = rect(0, 0.45, 3.7, 1.1); coping(g, 5.2, 5, 11.6); g.prism(b, -1.5, 1.05, house, { plain: true, roof: dark }); g.prism(b, 1.05, 4.5, dark, { plain: true }); g.near.band(b, 4.3, 0.2, 0.1, dark); for (let i = 0; i < 5; i++) for (const [y, h] of [[1.25, 1.75], [3.15, 0.9]]) pane(g, (i - 2) * 0.7, y, 1, 0.56, h, lead, { cols: 2, rows: h > 1 ? 5 : 3 }); for (const t of [-1, 1]) pane(g.at(t * 1.85, 0.5, t * 90), 0, 1.25, 0, 0.6, 2.75, lead, { cols: 2, rows: 7 }); stone(g, -1.15, 1.15, 5.7, 8); for (const x of [-0.7, 0, 0.7]) pane(g, x, 5.9, 0.12, 0.56, 1.85, lead, { cols: 2, rows: 4 }); }
  { const g = w.at(10.45, 1.5, 90); for (const x of [-1.9, 1.7]) slit(g, x, 1.3, 1.3); slab(g, -3.2, 3.3, 5.3, 5.46, 0, 0.5, slates, TR); } // the low part between: two slits, and a copper gutter

  // ---- the garden wall, bare of ivy, its door shut (photographs of August 2024)
  const Y = w.at(31.2, -0.9, 90), H = 2.05; for (const turn of [0, 180]) pierced(Y.at(0, 0, turn), -1.55, 1.55, -1.5, 2.87, 0.25, wall, [{ x: 0, w: 1.3, sill: -1.5, spring: 1.75, rise: 0.3 }], { depth: 0.25, n: 6 });
  Y.box(0, 0, 3.24, 0.64, 2.75, 2.9, cope, TR); for (const t of [-1, 1]) { Y.face([[t * 1.55, 1, 0.25], [t * 1.55, 1, -0.25], [t * 1.55, 2.87, -0.25], [t * 1.55, 2.87, 0.25]], wall, { out: [t, 0, 0] }); const a = 1.55, b = t > 0 ? 17 : 18.6; Y.box(t * (a + b) / 2, 0, b - a, 0.5, -1.5, H + 0.1, wall, { plain: true, top: false }); Y.box(t * (a + b) / 2, 0, b - a, 0.62, H, H + 0.13, cope, TR); }
  for (let i = -4; i <= 4; i++) { const a = i * 0.155, b = i * 0.2, e = 0.05, y = 2.03 - i * i * 0.012; plate(Y.near, [[a - e, y - 0.02], [a + e, y - 0.02], [b + e, y + 0.36], [b - e, y + 0.36]], 0.25, 0.05, cope); }
  { const g = Y.near.at(0, -0.12), bar = (x, w, y0, y1) => g.box(x, 0, w, 0.08, y0, y1, oak, TR); bar(0, 1.3, -0.6, 0.3); bar(0, 1.3, 1.62, 2.05); for (const x of [-0.6, -0.22, 0.22, 0.6]) bar(x, 0.09, 0.3, 1.62); for (const y of [0.62, 0.94, 1.27]) bar(0, 1.3, y, y + 0.06); } // shut, twelve open lights in it
  // ivy on a wall that faces +z, from its upper edge top(t) down to low(t), t = 0..1 from left to right, in rounded clumps; over: it grows across the top of a garden wall
  const grow = (g, x0, x1, top, low, seed, over = 0) => {
    const n = Math.round((x1 - x0) / 0.22), v = (i, a) => Math.sin(i * a + seed) * 0.6 + Math.sin(i * a * 2.3 + seed * 3) * 0.4, clump = i => Math.sqrt(Math.abs(Math.sin((x1 - x0) * i / n * 2.4 + seed + v(i, 0.21)))), row = f => Array.from({ length: n + 1 }, (_, i) => { const e = Math.max(0.1, Math.min(1, i / 2, (n - i) / 2)); return [x0 + (x1 - x0) * i / n + 0.05 * v(i, 3.1), ...f(i / n, i, e)]; });
    const y = (t, i, q) => top(t) + (low(t) - top(t)) * q * (over ? Math.min(1, (i + 1.2) / 4, (n - i + 1.2) / 4) ** 0.7 : 1), z = over ? 0.32 : 0.02;
    g.sheet([...(over ? [row(t => [top(t) - 0.03, -over]), row((t, i, e) => [top(t) + (0.13 + 0.07 * v(i, 1.3)) * e, -over * 0.3])] : []), row((t, i, e) => [top(t) + (over ? 0.03 : 0.3 * clump(i + 3) - 0.3), z + 0.06 * e]), row((t, i, e) => [y(t, i, 0.3), z + (0.16 + 0.06 * v(i, 1.1)) * e]), row((t, i, e) => [y(t, i, 0.4 + 0.2 * clump(i)), z + (0.14 + 0.05 * v(i, 1.9)) * e]), row((t, i) => [y(t, i, 0.56 + 0.44 * clump(i)), z])], ivy, { flags: F.TRIM | F.ROUND, out: [0, 0.75, 0.66] });
  };
  grow(m.at(12.75, -4.15, 90), 0.75, 2.45, () => 8.62, t => 7.2 - 3.6 * t, 4, 0.3); grow(m.at(10.2, -12.45, 90), -0.75, 1.1, t => 0.4 + 3.3 * Math.sin(0.5 + t * 2.3), () => -1, 5);

  // ==== 202 York Street, the Yale Daily News: its name in stone over the door, to the left and right of a bronze lantern
  k.home(-338, 157);
  const D = k.at(-348.82, 151.32, -29, 1.6).at(11.96, 0.3, 90), n = D.near, lime = stuff(k, '#cbbd9f'), door = stuff(k, '#5d4230', { doorCol: '#5d4230', win: { type: 'door' } }), glow = stuff(k, '#d9c9a4', { doorCol: '#ffd9a0' }), bronze = stuff(k, '#4a4138');
  pierced(D, -1.3, 1.3, -1.5, 3.05, 0.16, lime, [{ x: 0, w: 1.36, sill: 0.02, spring: 2, rise: 0.45, tudor: true }], { depth: 0.1 }); for (const t of [-1, 1]) D.face([[t * 1.3, -1.5, -0.1], [t * 1.3, -1.5, 0.16], [t * 1.3, 3.05, 0.16], [t * 1.3, 3.05, -0.1]], lime, { out: [t, 0, 0] }); D.open(0, 0.02, 0.04, 1.4, 2.45, door, { rise: 0.45, m: 0, proud: 0.03 });
  slab(D, -2.6, 2.6, 3.05, 3.75, -0.1, 0.3, lime); slab(n, -2.7, 2.7, 3.75, 3.87, -0.1, 0.38, lime, TR); text(n, 'YALE DAI', -2.35, 3.27, 0.26, 0.27, bronze); text(n, 'LY NEWS', 0.42, 3.27, 0.26, 0.27, bronze); lamp(n, 0, 2.95, 0.2, bronze, glow, { r: 0.15, h: 0.5, reach: 0.34 });
}
