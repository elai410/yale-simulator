// The houses on the west side of Prospect Street from Sachem to Edwards Street, numbers 202 to 314, after street photographs of July 2025. Masses and roofs are the
// scan's (but for 202); windows, bays, dormers, porches and chimneys were measured off the photographs, to about a third of a metre (230 and the north side of 210: half a metre).
// Trees stand before most of these fronts: a window or a wall that no photograph shows is plain wall.
import { offset as rim, rect } from '../landmark-kit.js';
import { hood, stuff } from './arts-parts.js';
import { archivolt, balustrade, belt, block, chimney, dormer, edges, gable, pillar, windows } from './hillhouse-parts.js';

const dress = (wall, roof, trim, o = {}) => ['georgian', { wall, mat: 'clapboard', roof, roofMat: 'shingle', trim, base: null, cornice: null, door: 0, eave: 0.35, parapet: 0, ...o, win: { type: 'none' } }], BASE = { base: { h: 0.6, col: '#8a6a5c' } };
const BLUE = '#8f9eb1', CREAM = '#cdc2a6', PALE = '#c6c5ab', YELLOW = '#cdab63', SHINGLE = '#c9bfa9', STUCCO = '#a6988a', SEA = '#8ba4a0', RED = '#a5553f', SLATEBLUE = '#8895a0', WHITE = '#dcdad0', GREEN = '#6f776a', BRICK = '#8a4e40';
export const name = 'Prospect Street west', replaces = ['w291405621', 'm2559', 'm4560', 'm4564']; // a house whose bays and eaves the scan ran together, and three open porches it has as solid blocks
export const styles = {
  w290774808: dress(CREAM, '#5b5653', '#5d6a5c'), w290774807: dress(PALE, '#6b6761', '#e0dccf', { eave: 0 }), w291405623: dress(YELLOW, '#65686a', '#4f7c70', { ...BASE, eave: 0.8 }),
  w291405625: dress(SHINGLE, '#77736e', '#8d4c3e'), w291405620: dress(STUCCO, '#6d6761', '#4a4542', { mat: 'plain', eave: 0.7 }), w217182136: dress(SEA, '#62635f', '#dcd9ce', BASE), w217182138: dress(RED, '#6c6e70', '#e8e5da', { mat: 'brick' }),
  w291405617: dress(SLATEBLUE, '#66635f', '#9aa6af', BASE), w291405619: dress(WHITE, '#7d7a76', WHITE, { mat: 'plain', roofMat: 'slate' }), w291405618: dress('#cfc4ae', '#75716c', '#8b5044', { mat: 'plain', roofMat: 'slate' }), w291405622: dress('#98594a', '#7f8183', '#cfc6a6', { roofMat: 'slate' }),
  m4561: dress(SLATEBLUE, '#66635f', '#9aa6af', BASE), m2019: dress(GREEN, '#7f8183', '#cfc6a6'),
};

const plain = { plain: true }, wall = (f, a, b) => edges(f, [a, b])[0][0]; // wall: a frame on the wall from a to b, left to right from outside, x from its middle
const sash = (k, c, glass = '#4b555f') => stuff(k, c, { glass, win: { type: 'sash' } }), each = (e, list, s, o) => { for (const [x, y, w, h, rise = 0] of list) windows(e, [x], y, w, h, s, { rise, ...o }); };
const skirt = (f, R, y0, y1, d, s) => { for (const [e, L] of edges(f, R)) block(e, 0, 0, L + d, d, y0, y1, s, 'ft'); }; // another material round the foot of a house

// A piece of a low stone wall with a coping, its street side running from a to b (left to right seen from the street), its top at height y
function low(k, a, b, y, stone, cope) { const [e, L] = edges(k.at(0, 0, 0, 0), [a, b])[0]; block(e, 0, -0.45, L, 0.45, y - 2, y - 0.14, stuff(k, stone, { mat: 'ashlar' }), 'flrb'); block(e, 0, -0.5, L + 0.05, 0.55, y - 0.14, y, stuff(k, cope), 'flrbt'); }

export function build(k) { banks(k); n202(k); n204(k); n210(k); n230(k); n238(k); n242(k); n254(k); n276(k); n282(k); n300(k); n310(k); n314(k); }

function n202(k) { // blue clapboard between two bays, a Palladian window, a white dormer under a bowed pediment, a bowed porch
  k.home(254, -751); const f = k.at(254.36, -751.66, -16.08, 6.2), white = stuff(k, '#e4e3de'), glass = sash(k, '#e4e3de'), red = stuff(k, '#9b5342', { mat: 'brick' }), blue = stuff(k, BLUE, { mat: 'clapboard' }), roof = stuff(k, '#5e5b57', { roofMat: 'shingle' }), dark = stuff(k, '#3a4148'), step = stuff(k, '#a9a69d');
  const R = [[-5.8, 7.6], [7.4, 7.4], [9.2, 5.6], [9.2, 3.7], [7.2, 1.9], [7.2, -2.4], [9.2, -4.2], [9.2, -6.2], [7.6, -8], [2.3, -8], [2.3, -5.9], [-6.2, -5.9], [-6.2, -0.2], [-5.8, -0.2]], E = edges(f, R), o = { trim: white, m: 0.13 };
  f.prism(R, 0.6, 7.2, blue, { plain: true, top: false }); f.prism(R, -2, 0.6, red, { plain: true, top: false }); f.box(-7.6, 3.9, 3.6, 8.2, -2, 1.1, red, { plain: true, roof: step }); belt(f, R, 0.6, 0.14, 0.08, white);
  belt(f.far, R, 6.95, 0.3, 0.12, white); belt(f.far, R, 7.25, 0.34, 0.45, white); f.loft(rim(R, 0.45), 7.59, R.map(([x, z]) => [1 + (x - 1) * 0.42, z * 0.42]), 10.9, roof, { top: true }); for (const [e, L] of E.slice(0, 9)) for (let i = 0, m = Math.round(L / 0.5); i < m; i++) block(e.near, ((i + 0.5) / m - 0.5) * L, 0.12, 0.2, 0.2, 7.05, 7.25, white, 'flru');
  for (const i of [2, 3, 5]) each(E[i][0], [[0, 4.95, 1.2, 1.8]], glass, o); each(E[3][0], [[0, 1.45, 1.2, 1.95]], glass, o); for (const i of [3, 4, 5]) for (const t of [-1, 1]) block(E[i][0].near, t * (E[i][1] / 2 - 0.1), 0, 0.2, 0.05, 0.7, 6.95, white, 'f');
  const m = E[4][0], bow = r => Array.from({ length: 9 }, (_, i) => [2.15 * (i / 4 - 1), r * (1 - (i / 4 - 1) ** 2)]); each(m, [[0, 4.8, 1, 1.85, 0.5], [-1.12, 4.8, 0.55, 1.2], [1.12, 4.8, 0.55, 1.2]], glass, { trim: white, m: 0.14 });
  // the porch
  m.prism(bow(2.2), 3.4, 3.95, white, plain); m.prism(bow(2.45), 3.95, 4.15, white, plain); m.prism(bow(2.2), -1, 0.7, step, plain); for (const x of [-1.35, 1.35]) pillar(m, x, 1.1, 0.7, 3.4, 0.15, white, { order: 'tuscan' }); block(m, 0, 0, 2.3, 0.06, 0.7, 3.3, white, 'f'); for (const x of [-0.82, 0.82]) each(m.at(0, 0.06), [[x, 1.3, 0.32, 1.7]], glass, { m: 0.05, sill: false }); block(m, 0, 0.06, 0.95, 0.05, 0.75, 3, white, 'flrt'); each(m.at(0, 0.11), [[0, 1.9, 0.6, 0.75]], glass, { m: 0.03, sill: false });
  m.at(0, 2.1, 0, -0.38).steps(0, 0, 2.2, 6, step, { rise: 0.18, run: 0.3 });
  // the dormer: two windows, a bowed gable over them
  const d = f.at(7.3, -0.25, 90), y = 9.85, P = Array.from({ length: 9 }, (_, i) => [2.15 * (i / 4 - 1), y + 0.15 + 0.8 * (1 - (i / 4 - 1) ** 2)]); block(d, 0, -3.4, 3.7, 3.4, 7.6, y, white, 'flr'); block(d, 0, -3.4, 4.3, 3.65, y, y + 0.18, white, 'flru'); d.face(P.map(p => [...p, 0.1]), white, { out: [0, 0, 1] });
  for (let i = 0; i < 8; i++) d.face([[...P[i], 0.25], [...P[i + 1], 0.25], [...P[i + 1], -3.4], [...P[i], -3.4]], roof, { flags: k.F.ROOF, out: [0, 1, 0] }); each(d, [[-1.1, 8.25, 0.95, 1.15], [1.1, 8.25, 0.95, 1.15]], glass, { trim: white });
  for (const z of [6.4, -6.1]) chimney(f, 1.5, z, 0.8, 1.15, 7, 12.5, red);
}

function n204(k) { // brick below, cream shingles above with green trim, red panels between the windows
  k.home(258, -768); const f = k.at(258.39, -768.21, -11.68, 5.9), green = stuff(k, '#5d6a5c'), glass = sash(k, '#5d6a5c'), clay = stuff(k, BRICK, { mat: 'brick' }), panel = stuff(k, '#9c4d45'), cream = stuff(k, CREAM, { mat: 'clapboard' }), roof = stuff(k, '#5b5653', { roofMat: 'shingle' });
  const R = [[-6.2, 6.4], [8.7, 6.4], [8.7, -6.4], [-8.7, -6.4], [-8.7, 0], [-6.2, 0]]; skirt(f, R, -1.5, 4.95, 0.06, clay); belt(f, R, 4.95, 0.16, 0.12, green);
  const g = wall(f, [8.7, 6.4], [8.7, -6.4]), n = wall(f, [8.7, -6.4], [-8.7, -6.4]), G = g.near;
  block(G, 0, 0, 12.8, 0.1, 5.35, 5.5, green, 'ftu'); block(G, 3.45, 0, 5.5, 0.12, 8.2, 8.85, green, 'flrtu'); gable(g, 3.45, 0.06, 5.2, 8.8, 2.05, 3.2, { ov: 0.3, th: 0.24, trim: green, roof, field: cream });
  each(g, [[2.55, 5.72, 0.95, 1.8], [4.6, 5.72, 0.95, 1.8], [3.45, 9.2, 0.95, 0.5]], glass, { trim: green, sill: false }); block(g, 3.57, 0, 0.95, 0.06, 5.66, 7.6, panel, 'f'); block(G, 3.57, 0, 3.3, 0.12, 7.6, 7.78, green, 'flrtu');
  for (let i = 0; i < 4; i++) each(g, [[-1.95 + i * 0.66, 9.1, 0.46, 0.6]], glass, { trim: green, m: 0.05, sill: false }); block(G, -3, 0, 6.8, 0.5, 8.05, 8.4, green, 'flrtu'); { const p = [[-2.9, 0], [-2.55, 0.6], [0.1, 0.6], [0.5, 0]]; g.prism(p, 5.2, 8.1, green, plain); each(g.at(0, 0.6), [[-2.05, 5.6, 0.62, 1.65], [-1.22, 5.6, 0.62, 1.65], [-0.39, 5.6, 0.62, 1.65]], glass, { trim: green, m: 0.06, sill: false }); }
  each(g.at(0, 0.06), [[0.42, 2.1, 0.95, 2.15, 0.47], [2.6, 2.9, 0.8, 1.45, 0.4]], glass, { trim: clay }); 
  each(n, [[-7.15, 5.76, 0.95, 1.76]], glass, { trim: green, sill: false }); for (const [r, z, s] of [[0.55, 0.04, green], [0.42, 0.07, stuff(k, '#4b555f')]]) n.face(Array.from({ length: 12 }, (_, i) => [-3.5 + r * Math.cos(i * Math.PI / 6), 7.2 + r * Math.sin(i * Math.PI / 6), z]), s, { out: [0, 0, 1] });
  // the smaller gable to the north, its window of red panels, the door under it
  block(n.near, 2.45, 0, 5, 0.12, 8.3, 8.8, green, 'flrtu'); gable(n, 2.45, 0.06, 4.8, 8.7, 2.3, 3.6, { ov: 0.3, th: 0.24, trim: green, roof, field: cream }); n.open(2.35, 9.15, 0.08, 0.5, 1, glass, { rise: 0.25, m: 0.09 });
  block(n, 1.65, 0, 4.3, 0.07, 5.15, 7.75, green, 'flrtu'); for (let i = 0; i < 4; i++) each(n.at(0, 0.07), [[0.15 + i, 6.95, 0.8, 0.6]], glass, { m: 0.04, sill: false }); for (const x of [0.15, 3.15]) each(n.at(0, 0.07), [[x, 5.65, 0.8, 1.2]], glass, { m: 0.04, sill: false }); for (const x of [1.15, 2.15]) block(n, x, 0.07, 0.8, 0.04, 5.25, 6.85, panel, 'f');
  block(n, 0.95, 0.06, 1.1, 0.04, 0.9, 3.3, stuff(k, '#4e3a35'), 'f'); each(n.at(0, 0.06), [[3.4, 3, 0.75, 1.15]], glass, { trim: clay }); for (const [x, w] of [[-2.6, 1.6], [-6.4, 1.4]]) chimney(f, x, -2.6, w, 0.9, 9, 13.1, clay);
}

function n210(k) { // a square house of pale green clapboard under a wide flat eave; a tree covers most of the front
  k.home(261, -786); const f = k.at(260.46, -786.42, -10.74, 7.7), white = stuff(k, '#e0dccf'), glass = sash(k, '#e0dccf'), red = stuff(k, '#7b4a42'), step = stuff(k, '#8c8a83'), R = [[-4.1, 7.2], [9.9, 7.2], [9.9, -7.2], [-4.1, -7.2]], g = wall(f, [9.9, 7.2], [9.9, -7.2]), n = wall(f, [9.9, -7.2], [-9.9, -7.2]);
  belt(f.far, R, 10.15, 0.32, 1.05, white); for (const [e, L] of edges(f, R)) for (const t of [-1, 1]) { block(e.near, t * (L / 2 - 0.35), 0, 0.22, 0.8, 9.55, 10.15, red, 'flru'); block(e.near, t * (L / 2 - 0.12), 0, 0.22, 0.05, -0.5, 10.1, white, 'f'); }
  const hooded = (e, list) => { for (const [x, y, w, h] of list) { windows(e, [x], y, w, h, glass, { trim: white, m: 0.13 }); for (const t of [-1, 1]) block(e.near, x + t * (w / 2 + 0.17), 0, 0.08, 0.06, y - 0.1, y + h + 0.15, red, 'f'); block(e.near, x, 0, w + 0.6, 0.16, y + h + 0.15, y + h + 0.3, white, 'flrtu'); } };
  hooded(g, [[-4, 2.2, 1.2, 2.1], [5.05, 5.75, 1.05, 1.8]]); hooded(n, [[7.15, 5.5, 1.15, 1.8], [6.8, 2.1, 1.15, 1.8]]); each(n, [[7.2, 8.7, 0.95, 0.5]], glass, { trim: white });
  block(g, 0.3, 0, 2.2, 1.2, -1.5, 0.55, step); g.at(0.3, 1.2, 0, -0.8).steps(0, 0, 1.7, 6, step, { rise: 0.19, run: 0.3 });
}

function n230(k) { // yellow clapboard with green trim, deep bracketed eaves, a red door in a pointed porch
  k.home(274, -847); const f = k.at(274.11, -847.21, -12.37, 11.3), teal = stuff(k, '#4f7c70'), glass = sash(k, '#7fa093'), roof = stuff(k, '#6f7170', { roofMat: 'shingle' }), yellow = stuff(k, YELLOW, { mat: 'clapboard' }), dark = stuff(k, '#38403d'), red = stuff(k, '#8d3a34');
  const g = wall(f, [8.2, 8.4], [8.2, -8.4]), s = wall(f, [-4.6, 8.4], [8.2, 8.4]), e = wall(f, [-8.2, 4.4], [-4.6, 4.4]), G = g.near;
  for (const [w, L] of [[g, 16.8], [s, 12.8]]) { block(w.near, 0, 0, L, 0.08, 9.05, 9.3, teal, 'ftu'); block(w.near, 0, 0, L, 0.1, 5.75, 5.95, teal, 'ftu'); for (const t of [-1, 1]) block(w.near, t * (L / 2 - 0.13), 0, 0.26, 0.06, -0.3, 9.1, teal, 'f'); for (let i = 0; i <= Math.round(L / 1.6); i++) block(w.near, (i / Math.round(L / 1.6) - 0.5) * (L - 0.5), 0, 0.12, 0.6, 9.35, 9.85, teal, 'flru'); }
  each(g, [[-5.95, 6.3, 0.95, 2.1], [-0.35, 6.3, 0.85, 2], [0.65, 6.3, 0.85, 2], [2.5, 6.3, 0.85, 2], [3.45, 6.3, 0.85, 2]], glass, { trim: teal, m: 0.13 }); each(s, [[4.4, 6.3, 0.75, 2.1], [5.4, 6.3, 0.75, 2.1]], glass, { trim: teal, m: 0.13 }); each(e, [[-0.6, 6.9, 0.65, 1.35], [0.65, 6.6, 0.65, 1.35]], glass, { trim: teal, m: 0.13 });
  gable(g, -0.25, 0.1, 5.4, 9.75, 3.3, 4, { ov: 0.6, th: 0.26, trim: teal, roof, field: yellow }); each(g.at(0, 0.1), [[-0.7, 10.2, 0.7, 1.6, 0.35], [0.2, 10.2, 0.7, 1.6, 0.35]], glass, { trim: teal, m: 0.12 });
  // the porch over the door
  const p = g.at(3, 0); p.face([[-1.7, 5.6, 0], [1.7, 5.6, 0], [1.9, 4.7, 1.7], [-1.9, 4.7, 1.7]], roof, { flags: k.F.ROOF, out: [0, 1, 1] }); for (const t of [-1, 1]) { p.face([[t * 1.7, 5.6, 0], [t * 1.9, 4.7, 1.7], [t * 1.9, 4.7, 0]], teal, { out: [t, 0, 0] }); block(p, t * 1.55, 1.3, 0.2, 0.2, 0.3, 4.6, teal, 'flrb'); }
  block(p, 0, 0, 3.8, 1.72, 4.45, 4.72, teal, 'flru'); archivolt(p, 0, 3.7, 1.3, 0.16, teal, { z: 1.52, rise: 0.75 }); block(p, 0, 0, 3.6, 1.6, -1.2, 0.35, dark); block(p, 0, 0, 2.2, 0.04, 0.35, 3.6, dark, 'f'); block(p, -0.35, 0.04, 1, 0.04, 0.35, 2.75, red, 'f'); chimney(f, 1.5, 3.9, 1, 1.3, 12.5, 14.6, stuff(k, '#7d4c41', { mat: 'brick' }));
}

function n238(k) { // cream shingles, a steep gable to the street leaning out on brackets, red window trim, a porch to the right
  k.home(279, -868); const f = k.at(279.01, -868.51, -12.36, 12.8), red = stuff(k, '#8d4c3e'), glass = sash(k, '#dedacd'), cream = stuff(k, SHINGLE, { mat: 'clapboard' }), white = stuff(k, '#d6cfbd'), dark = stuff(k, '#4a433d'), roof = stuff(k, '#77736e', { roofMat: 'shingle' }), g = wall(f, [5, 5.5], [5, -4.6]), N = g.near;
  block(g, 0, 0, 10.1, 0.45, 6.65, 6.9, cream, 'flru'); g.at(0, 0.45).face([[-5.05, 6.8, 0], [5.05, 6.8, 0], [0, 13.15, 0]], cream, { out: [0, 0, 1] }); for (const t of [-1, 1]) { g.face([[t * 5.35, 6.45, 0.6], [0, 13.3, 0.6], [0, 13.3, -0.5], [t * 5.35, 6.45, -0.5]], roof, { flags: k.F.ROOF, out: [t, 1, 0] }); g.face([[t * 5.35, 6.45, 0.6], [0, 13.3, 0.6], [0, 13, 0.6], [t * 5.35, 6.15, 0.6]], white, { flags: k.F.TRIM, out: [0, 0, 1] }); }
  for (const x of [-4.6, -2.3, 0.9, 2.1, 4.3, 4.7]) block(N, x, 0, 0.14, 0.42, 6.3, 6.65, dark, 'flru'); const u = g.at(0, 0.45); block(u, 0, 0, 3.6, 0.05, 7.85, 9.5, red, 'flrtu'); for (let i = 0; i < 4; i++) each(u.at(0, 0.05), [[-1.32 + i * 0.88, 7.98, 0.62, 1.15]], glass, { m: 0.06, sill: false });
  block(u, -0.05, 0, 0.78, 0.05, 10.7, 11.9, red, 'flrtu'); u.open(-0.05, 10.82, 0.05, 0.5, 0.95, stuff(k, '#b5ab98', { win: { type: 'louvre' } }), { m: 0.02 }); for (const x of [0, 3.05]) { block(g, x, 0, 1.3, 0.05, 4.45, 6.6, red, 'flrt'); each(g.at(0, 0.05), [[x, 4.62, 0.9, 1.5]], glass, { m: 0.07, sill: false }); }
  // the porch: the scan has it as a block, so its shade is painted on and the posts and railings stand before it
  const p = wall(f, [8.1, -0.3], [8.1, -6.7]), q = wall(f, [5, -0.3], [8.1, -0.3]); for (const [e, L] of [[p, 6.4], [q, 3.1]]) { block(e, 0, 0, L - 0.2, 0.03, 1.05, 3.95, dark, 'f'); for (const t of [-1, 1]) block(e, t * (L / 2 - 0.14), 0.03, 0.28, 0.12, -0.5, 4, white, 'flr'); balustrade(e, [-L / 2 + 0.2, 0.12], [L / 2 - 0.2, 0.12], 1.05, 0.95, white, { gap: 0.24, post: 0.05, t: 0.06 }); block(e, 0, 0, L + 0.3, 0.3, 3.95, 4.55, white, 'flrtu'); }
  block(p, -1.85, 0.04, 1.35, 0.03, 1.05, 3.4, red, 'f'); each(p.at(0, 0.07), [[-1.85, 1.15, 0.95, 2.05]], glass, { m: 0.03, sill: false });
}

function n242(k) { // tan stucco, three storeys, dark window frames, a pedimented door with an oriel over it
  k.home(278, -891); const f = k.at(278.35, -891.32, -11.24, 13.2), tan = stuff(k, STUCCO), dark = stuff(k, '#4a4542'), glass = sash(k, '#d8d3c6'), roof = stuff(k, '#6d6761', { roofMat: 'shingle' }), door = stuff(k, '#6f5136'), buff = stuff(k, '#b49a82'), step = stuff(k, '#7d5145');
  const L = [[4.6, 11.3], [8, 11.3], [8, 4.9], [4.6, 4.9]]; f.prism(L, -1, 9.5, tan, { ...plain, roof }); f.loft([[4.6, 11.9], [8.6, 11.9], [8.6, 4.3], [4.6, 4.3]], 9.5, [[4.6, 9.5], [6.4, 9.5], [6.4, 6.6], [4.6, 6.6]], 11, roof, { top: true }); // the south wing's front, which trees hid from the scan
  const a = wall(f, [8, 11.3], [8, 4.9]), b = wall(f, [7.15, 4.9], [7.15, 0.9]), c = wall(f, [7.85, 0.9], [8.05, -4.2]), d = wall(f, [7.9, -4.2], [8.2, -11.2]), s = wall(f, [-8, 11.3], [8, 11.3]);
  const w = (e, list) => { for (const [x, y, W, h] of list) { windows(e, [x], y, W, h, glass, { trim: tan, m: 0.08 }); block(e.near, x, 0, W + 0.36, 0.03, y - 0.1, y + h + 0.17, dark, 'f'); } }, many = (e, x, y, W, h, n, t = 0.62) => { block(e, x, 0, W, 0.05, y, y + h, dark, 'flrtu'); for (let i = 0; i < n; i++) { const X = x + ((i + 0.5) / n - 0.5) * (W - 0.12), u = W / n - 0.24; each(e.at(0, 0.05), [[X, y + 0.14, u, h * t - 0.14], [X, y + h * t + 0.08, u, h * (1 - t) - 0.2]], glass, { m: 0.03, sill: false }); } };
  w(a, [[-0.9, 7.35, 0.9, 1.45], [0.95, 7.35, 0.9, 1.45], [-0.95, 4.7, 0.9, 1.7], [1, 4.7, 0.9, 1.7]]); many(a, 0.1, 2.1, 2.1, 1.65, 3); w(s, [[7.25, 7.3, 0.85, 1.45], [7.25, 4.6, 0.85, 1.4], [4.7, 7.3, 0.85, 1.45]]);
  w(c, [[-0.82, 7.45, 0.98, 1.4], [0.98, 7.45, 0.98, 1.4], [-0.82, 4.85, 0.98, 1.6], [0.98, 4.85, 0.98, 1.6]]); many(c, 0.05, 2, 2.5, 1.8, 3); w(d, [[-1.95, 7.3, 0.92, 1.35], [-1.95, 4.8, 0.92, 1.55], [-2.95, 5.4, 0.5, 0.7], [-1.95, 2.45, 0.92, 1.3]]);
  // the entrance, between the wings
  many(b, 0.1, 7.35, 2.25, 1.55, 3); w(b, [[1.65, 5, 0.6, 1.3], [-1.35, 2.25, 0.62, 1.15], [1.7, 2.25, 0.55, 1.15]]); { const p = [[-1.05, 0], [-0.75, 0.55], [0.95, 0.55], [1.25, 0]], F = p.slice(1).map((q, i) => wall(b, p[i], q)); b.prism(p, 4.7, 6.35, tan, plain); b.loft([[-1.2, 0], [-0.85, 0.7], [1.05, 0.7], [1.4, 0]], 6.35, [[-0.6, 0], [-0.5, 0.1], [0.7, 0.1], [0.8, 0]], 6.8, roof); each(F[1], [[-0.42, 5, 0.6, 1.15], [0.42, 5, 0.6, 1.15]], glass, { m: 0.05, sill: false }); each(F[0], [[0, 5, 0.35, 1.15]], glass, { m: 0.05, sill: false }); each(F[2], [[0, 5, 0.35, 1.15]], glass, { m: 0.05, sill: false }); }
  const e = b.at(-0.1, 0); block(e, 0, 0, 1, 0.05, 1.1, 3.35, door, 'f'); for (const t of [-1, 1]) block(e, t * 0.75, 0, 0.24, 0.45, 1, 3.4, buff, 'flr'); block(e, 0, 0, 1.95, 0.55, 3.4, 3.65, buff, 'flrtu'); gable(e, 0, 0.5, 1.95, 3.65, 0.55, 0.5, { ov: 0.12, th: 0.14, trim: buff, roof, field: tan }); block(e, 0, 0, 2, 1.1, -0.8, 1, step); e.at(0, 1.1, 0, 0).steps(0, 0, 2, 5, step, { rise: 0.17, run: 0.32 });
  chimney(f, 5.6, 8, 1.4, 1, 9.8, 12.6, stuff(k, '#b8b1a3')); chimney(f, 5.9, -5, 0.7, 0.8, 10, 13.2, stuff(k, '#b8b1a3'));
}

function n254(k) { // blue-green clapboard, a broad gable to the street, a tall brick chimney on the north side
  k.home(281, -917); const f = k.at(280.97, -917.01, -14.95, 15), white = stuff(k, '#dcd9ce'), glass = sash(k, '#dcd9ce'), clay = stuff(k, '#8c4d41', { mat: 'brick' }), g = wall(f, [10.4, 6.4], [10.1, -7.9]), n = wall(f, [10.1, -7.9], [-0.9, -7.9]);
  each(g, [[5.7, 5.4, 1.05, 1.8], [2.95, 5.4, 1.05, 1.8], [0.95, 5.4, 1.05, 1.8], [-1.2, 5.4, 1.05, 1.75], [2.8, 8.45, 1.2, 1.4]], glass, { trim: white, m: 0.14 }); each(n, [[-3.6, 6.45, 0.8, 0.65]], glass, { trim: white, m: 0.12 });
  for (const [e, L] of [[g, 14.3], [n, 11]]) { block(e.near, 0, 0, L, 0.06, 5, 5.15, white, 'ftu'); for (const t of [-1, 1]) block(e.near, t * (L / 2 - 0.13), 0, 0.26, 0.05, 0, 7.8, white, 'f'); } block(g, 0, 0, 14.5, 0.3, 7.65, 7.95, white, 'flrtu'); chimney(f, 7, -8, 1.45, 0.8, -0.5, 14.4, clay);
  // the porch: a low roof on white columns, a white railing, stairs at its left end
  const p = f.at(10.2, -0.85, 90), D = 2.6, roof = stuff(k, '#62635f', { roofMat: 'shingle' }), dark = stuff(k, '#3a4148'); block(p, 0, 0, 5.5, D, 3.95, 4.45, white, 'flru'); p.face([[-3, 4.45, D + 0.25], [3, 4.45, D + 0.25], [2.6, 5.35, 0], [-2.6, 5.35, 0]], roof, { flags: k.F.ROOF, out: [0, 1, 1] }); for (const t of [-1, 1]) p.face([[t * 3, 4.45, D + 0.25], [t * 3, 4.45, 0], [t * 2.6, 5.35, 0]], roof, { flags: k.F.ROOF, out: [t, 1, 0] }); p.cap(rect(0, D / 2 + 0.12, 6, D + 0.25), 4.45, white, { up: false });
  block(p, 0, 0, 5.5, D, -1, 1.1, white); for (const x of [-2.6, 0.3, 1.8, 2.6]) pillar(p, x, D - 0.25, 1.1, 3.95, 0.13, white, { order: 'tuscan', n: 8 }); balustrade(p, [-0.9, D - 0.25], [2.6, D - 0.25], 1.1, 0.85, white, { gap: 0.22, post: 0.05, t: 0.05 }); p.at(-1.8, D, 0, -0.1).steps(0, 0, 1.6, 6, stuff(k, '#a9a69d'), { rise: 0.2, run: 0.3 });
  each(p, [[-1.9, 1.95, 0.95, 1.7]], glass, { trim: white, m: 0.12 }); block(p, 0.7, 0, 1.3, 0.04, 1.1, 3.4, dark, 'f');
}

function n276(k) { // a large red brick house: a white cornice, dormers with bowed gables, three great chimneys, a portico on paired columns
  k.home(288, -965); const f = k.at(288.51, -964.88, -10.76, 17.1), white = stuff(k, '#e8e5da'), glass = sash(k, '#e8e5da'), clay = stuff(k, RED, { mat: 'brick' }), roof = stuff(k, '#6c6e70', { roofMat: 'slate' }), g = wall(f, [7.9, 12.9], [7.7, -13]), s = wall(f, [-6.1, 13], [7.9, 12.9]), dark = stuff(k, '#383330'), step = stuff(k, '#cfcbc0');
  for (const [e, L] of [[g, 25.9], [s, 14]]) { block(e, 0, 0, L + 0.1, 0.08, 8.5, 9.55, white, 'flrt'); block(e, 0, 0, L + 0.8, 0.4, 9.55, 9.9, white, 'flrtu'); for (let i = 0, m = Math.round(L / 0.55); i < m; i++) block(e.near, ((i + 0.5) / m - 0.5) * L, 0.08, 0.22, 0.2, 9.35, 9.55, white, 'flru'); block(e.near, 0, 0, L, 0.05, 1.2, 1.35, clay, 'ftu'); }
  each(g, [[-10, 5.95, 1.15, 2.05], [-7.7, 5.95, 1.15, 2.05], [-2.1, 5.95, 1.15, 2.05], [1.05, 5.95, 1.15, 2.05], [9.2, 5.95, 1.15, 2.05], [-10.3, 2.2, 1.2, 2.05], [-7.9, 2.2, 1.2, 2.05], [-2.2, 2.2, 1.2, 2.05], [0.95, 2.2, 1.2, 2.05], [9.25, 2.2, 1.2, 2.05]], glass, { trim: white, m: 0.12 }); each(s, [[4.75, 5.9, 0.95, 2], [4.75, 2.7, 0.95, 1.8]], glass, { trim: white, m: 0.12 });
  block(g, 3.7, 0, 5.4, 0.45, 8.5, 9.55, white, 'flru'); block(g, 3.7, 0, 5.9, 0.78, 9.55, 9.9, white, 'flrtu');
  for (const [x, z, y] of [[-6.8, -1.1, 12.5], [0.6, 0.06, 13]]) { const d = g.at(x, z), P = Array.from({ length: 9 }, (_, i) => [1.55 * (i / 4 - 1), y + 0.12 + 0.75 * (1 - (i / 4 - 1) ** 2)]); block(d, 0, -2.6, 2.8, 2.6, 9.9, y, white, 'flr'); block(d, 0, -2.6, 3.1, 2.8, y, y + 0.15, white, 'flru'); d.face(P.map(p => [...p, 0.12]), white, { out: [0, 0, 1] }); for (let i = 0; i < 8; i++) d.face([[...P[i], 0.22], [...P[i + 1], 0.22], [...P[i + 1], -2.8], [...P[i], -2.8]], roof, { flags: k.F.ROOF, out: [0, 1, 0] }); each(d, [[-0.6, y - 1.5, 0.8, 1.25], [0.6, y - 1.5, 0.8, 1.25]], glass, { m: 0.08, sill: false }); }
  for (const z of [3.4, -6.7]) chimney(f, 5.2, z, 0.95, 2, 10.5, 15.9, clay); chimney(f, 3, 12.4, 1.6, 0.9, 9, 14.6, clay);
  const p = g.at(3.7, 0), D = 2.6; block(p, 0, 0, 5.2, D, -1, 0.9, step); block(p, 0, D, 2.6, 0.4, -1, 0.6, step); block(p, 0, D, 2.6, 0.8, -1, 0.3, step); for (const [x, z] of [[-2.05, D - 0.3], [-1.45, D - 0.3], [2.05, D - 0.3], [1.45, D - 0.3], [-2.05, 0.3], [2.05, 0.3]]) pillar(p, x, z, 0.9, 4.65, 0.2, white, { order: 'tuscan' }); block(p, 0, 0, 4.9, D, 4.65, 5.15, white, 'flru'); block(p, 0, 0, 5.4, D + 0.25, 5.15, 5.45, white, 'flrtu'); block(p, 0.6, 0, 1.15, 0.05, 0.9, 3.5, dark, 'f');
}

function n282(k) { // slate-blue clapboard, a wide gable over a row of three lights, a cream porch across the front
  k.home(297, -1003); const f = k.at(296.81, -1003.16, -10.48, 19.8), pale = stuff(k, '#a7b1b8'), cream = stuff(k, '#d9d3b8'), glass = sash(k, '#c3c8ca'), blue = stuff(k, SLATEBLUE, { mat: 'clapboard' }), wood = sash(k, '#8a6a66'), step = stuff(k, '#a9a69d'), rail = stuff(k, '#c9cccb'), dark = stuff(k, '#4a3a38');
  block(f.at(9.4, 5.3, 90), 1.5, 0, 3, 0.25, -0.5, 8, blue, 'fl'); const c = wall(f, [10, 2.3], [10.05, -4.2]), a = f.at(9.65, 3.8, 90), b = wall(f, [9.75, -4.2], [9.7, -7.5]), s = wall(f, [-5.5, 4.55], [9.4, 4.55]);
  block(c, 0, 0, 6.5, 0.12, -0.5, 8, blue, 'flr'); for (const x of [-3.12, 3.12]) block(c.near, x, 0.12, 0.24, 0.05, 3.8, 7.6, pale, 'f'); for (const [e, L] of [[c, 6.8], [a, 3], [b, 3.3], [s, 15]]) block(e, 0, 0.1, L, 0.12, 7.45, 7.95, pale, 'flrtu');
  gable(c, 0, 0.14, 6.6, 8, 3, 3.4, { ov: 0.35, th: 0.24, trim: pale, roof: stuff(k, '#66635f', { roofMat: 'shingle' }), field: pale }); const C = c.at(0, 0.14); each(C, [[-0.78, 8.2, 0.5, 1.05], [0, 8.2, 0.75, 1.35, 0.37], [0.78, 8.2, 0.5, 1.05]], glass, { m: 0.08, sill: false }); each(C, [[-1, 4.65, 0.55, 2.1], [0, 4.65, 1.15, 2.1], [1, 4.65, 0.55, 2.1]], wood, { trim: pale, m: 0.1 });
  each(a, [[0.1, 4.6, 1.05, 2], [-0.35, 0.85, 0.85, 2.05], [0.7, 0.85, 0.85, 2.05]], glass, { trim: pale, m: 0.12 }); each(b, [[-0.35, 4.6, 1.1, 1.85], [-0.45, 1.05, 1.2, 1.9]], glass, { trim: pale, m: 0.12 }); each(s, [[4.9, 4.55, 1, 1.95], [1.2, 4.6, 0.75, 2.2, 0.37], [0.35, 4.6, 0.4, 1.4], [2.05, 4.6, 0.4, 1.4]], glass, { trim: pale, m: 0.12 });
  const p = c.at(-0.6, 0.12), D = 2; block(p, 0, 0, 8.4, D, 3.1, 3.55, cream, 'flru'); block(p, 0, 0, 8.8, D + 0.2, 3.55, 3.75, cream, 'flrtu'); block(p, 0, 0, 8.2, D, -1.2, 0.15, step); for (const x of [-3.9, -2.15, -1.75, 0.6, 1, 2.5, 3.75]) pillar(p, x, D - 0.25, 0.15, 3.1, 0.13, cream, { order: 'tuscan', n: 8 });
  p.at(-0.95, D, 0, -1.05).steps(0, 0, 2.2, 6, step, { rise: 0.2, run: 0.3 }); for (const [x, X] of [[-3.8, -2.2], [1, 3.7]]) balustrade(p, [x, D - 0.2], [X, D - 0.2], 0.15, 0.85, rail, { gap: 0.2, post: 0.05, t: 0.05 }); block(p, 1, 0, 1.4, 0.04, 0.15, 2.75, dark, 'f');
}

function n300(k) { // a white house with black shutters and a slate roof
  k.home(304, -1033); const f = k.at(304.11, -1033, -11.22, 20), white = stuff(k, WHITE), glass = sash(k, WHITE), black = stuff(k, '#2c3234'), g = wall(f, [6.1, 10.3], [6.1, -2.8]), n = wall(f, [6.1, -2.8], [1.8, -2.8]), e = wall(f, [1.8, -2.8], [1.8, -10.4]), sh = { trim: white, shut: black, m: 0.07, leaf: 0.5 };
  each(g, [[4.95, 3.85, 0.95, 1.5], [2.95, 3.85, 0.95, 1.5], [5, 1.05, 0.95, 1.6], [2.95, 1.05, 0.95, 1.6], [-1.15, 1.05, 0.95, 1.6]], glass, sh); for (const x of [5, 2.95, -1.15]) archivolt(g, x, 2.8, 0.5, 0.07, stuff(k, '#b9b6ac'), { rise: 0.4 }); block(g, 0, 0, 13.2, 0.3, 5.75, 6, black, 'flrtu');
  each(n, [[1.1, 6.35, 0.5, 0.8], [0.9, 4.45, 0.45, 0.75]], glass, { m: 0.06 }); each(n, [[-0.7, 1.05, 0.85, 1.55]], glass, sh); each(e, [[-2.65, 3.85, 0.35, 0.65], [-2.25, 3.85, 0.35, 0.65], [-0.95, 3.85, 0.35, 0.65], [-0.55, 3.85, 0.35, 0.65]], glass, { m: 0.05 }); each(e, [[-2.1, 1.5, 0.8, 1], [1.2, 1.5, 0.8, 1]], glass, { ...sh, leaf: 0.42 });
}

function n310(k) { // half-timbered, the upper storey standing out over a dark porch; a great tree hides the rest
  k.home(300, -1062); const f = k.at(300.43, -1062.45, -1.82, 21.4), oak = stuff(k, '#8b5044'), glass = sash(k, '#8b5044'), dark = stuff(k, '#45403b'), clay = stuff(k, '#b7a48c', { mat: 'brick' }), g = wall(f, [8.8, 0.9], [8.8, -9.1]), N = g.near;
  block(g, 0, 0, 9.8, 0.04, -0.4, 3.15, dark, 'f'); for (const y of [3.15, 6.35, 4.2]) block(g, 0, 0, 10, 0.08, y, y + 0.22, oak, 'ftu'); for (let i = 0; i <= 11; i++) { const x = -4.9 + i * 0.89; if (![0.45, 3.2].some(v => Math.abs(x - v) < 0.6)) block(g, x, 0, 0.17, 0.07, 3.3, 6.4, oak, 'flr'); }
  each(g, [[0.45, 4.45, 0.9, 1.6], [3.2, 4.45, 0.9, 1.6]], glass, { trim: oak, m: 0.14, sill: false });
  // the low stone wall along the sidewalk, from the drive northwards
for (let i = 0, A = [326.7, -1049.6]; i < 4; i++) { const B = [A[0] + 0.65, A[1] - 3.2]; low(k, A, B, k.ground((A[0] + B[0]) / 2, (A[1] + B[1]) / 2) + 0.92, '#857b6d', '#9a9184'); A = B; }
}

function n314(k) { // green clapboard below, red shingles above, cream timbers, a steep slate roof with two dormers and two tall chimneys
  k.home(302, -1090); const f = k.at(302.64, -1089.99, -6.66, 22.6), cream = stuff(k, '#cfc6a6'), glass = sash(k, '#cfc6a6', '#4a4a4c'), clay = stuff(k, '#8f5546', { mat: 'brick' }), green = stuff(k, GREEN, { mat: 'clapboard' }), slate = stuff(k, '#7f8183', { roofMat: 'slate' }), red = stuff(k, '#98594a', { mat: 'clapboard' }), dark = stuff(k, '#4a3431'), step = stuff(k, '#a9a08a');
  const R = [[-6.3, 7.9], [-1.2, 7.9], [-1.1, 6.1], [1, 6.1], [1, 8.6], [6.2, 8.6], [6.3, -8.2], [5.4, -8.6], [2.2, -7.7], [-6.2, -7.7]], g = wall(f, [6.2, 8.6], [6.3, -8.2]); skirt(f, R, 0.55, 4.7, 0.05, green); skirt(f, R, -1.5, 0.55, 0.08, clay); belt(f, R, 4.7, 0.22, 0.12, cream); belt(f, R, 0.55, 0.16, 0.12, cream);
  // the bay: four lights to each storey between cream posts, a red panel with crossed timbers between them
  const b = g.at(-1, 0); block(b, 0, 0, 3.7, 0.5, 0.4, 7.7, red, 'flrt'); b.face([[-2, 8.35, 0], [2, 8.35, 0], [2, 7.6, 0.75], [-2, 7.6, 0.75]], slate, { flags: k.F.ROOF, out: [0, 1, 1] }); const F = b.at(0, 0.5), X = [-1.75, -0.88, 0, 0.88, 1.75]; for (const x of X) block(F, x, 0, 0.2, 0.08, 0.4, 7.6, cream, 'flr'); for (const [y, h] of [[0.45, 0.2], [2.05, 0.2], [3.15, 0.2], [4.85, 0.18], [5.7, 0.18], [7.35, 0.25]]) block(F, 0, 0, 3.7, 0.09, y, y + h, cream, 'ftu');
  for (let i = 0; i < 4; i++) { const x = (X[i] + X[i + 1]) / 2; each(F, [[x, 3.4, 0.6, 1.4], [x, 5.92, 0.6, 1.38]], glass, { m: 0.02, sill: false }); for (const t of [-1, 1]) F.near.face([[x - t * 0.36, 5.05, 0.05], [x - t * 0.24, 5.05, 0.05], [x + t * 0.36, 5.7, 0.05], [x + t * 0.24, 5.7, 0.05]], cream, { flags: k.F.TRIM, out: [0, 0, 1] }); }
  for (const x of [-8.25, -3.05, 7.9]) block(g.near, x, 0, 0.26, 0.12, 0.6, 7.7, cream, 'f'); each(g, [[-7, 1.55, 0.6, 2.35], [2.35, 5.65, 0.6, 1.75], [3.15, 5.65, 0.6, 1.75], [-7.2, 5.3, 0.6, 1.7]], glass, { trim: cream, m: 0.12 });
  for (const [x, z, y] of [[-0.95, -1.05, 8.35], [5.85, -0.9, 8.35]]) dormer(g, x, z, 1.5, y, y + 1.35, 1.15, 2.6, { wood: cream, roof: slate, glass });
  // the porch: a doorway between posts, a railed balcony on it, three steps
  const p = g.at(2.95, 0), D = 1.7; block(p, 0, 0, 3.7, D, 4.1, 4.65, green, 'flru'); balustrade(p, [-1.8, D - 0.1], [1.8, D - 0.1], 4.65, 0.75, cream, { gap: 0.24, post: 0.1, t: 0.05 }); p.cap(rect(0, D / 2, 3.7, D), 4.66, step); block(p, 0, 0, 3.7, D, -1, 0.65, clay); p.cap(rect(0, D / 2, 3.7, D), 0.66, step); for (const x of [-1.72, -1.05, 1, 1.72]) block(p, x, D - 0.25, 0.2, 0.2, 0.65, 4.1, cream, 'flrb');
  block(p, 0, 0.02, 1.7, 0.04, 0.65, 3.8, dark, 'f'); p.at(0, D, 0, -0.15).steps(0, 0, 2.8, 4, step, { rise: 0.2, run: 0.32 }); chimney(f, 0.2, -4.4, 1.05, 1.4, 11.5, 17, clay); chimney(f, 0.2, 5.6, 1.05, 1.15, 10, 17.4, clay);
}

// Across the street, before Sterling Chemistry: the brownstone wall that holds the lawn, four steps down the hill from the drive to where a car hides it
function banks(k) { k.home(311, -860); for (const [a, b, y] of [[[313.35, -872.4], [312.58, -868.5], 15], [[312.58, -868.5], [311.2, -861.7], 14.45], [[311.2, -861.7], [309.75, -854.5], 13.95], [[309.75, -854.5], [308.33, -847.5], 13.45]]) low(k, a, b, y, '#80604f', '#5f5650'); }
