// The east side of Whitney Avenue between Sachem and Edwards Streets, after street photographs of July 2025: numbers 199, 205, 245, 255, 271, 291, 303 and the
// Tudor house north of 303. Masses and roofs are the scan's (but for 255, whose front the outline had askew); windows, doors and bays were measured off the
// photographs, to about a quarter of a metre. A wall or a window that no photograph shows, or that a tree hides, is plain wall.
import { rect } from '../landmark-kit.js';
import { hood, stuff } from './arts-parts.js';
import { balustrade, belt, block, chimney, edges, gable, pillar, windows } from './hillhouse-parts.js';

const dress = (wall, roof, o = {}) => ['georgian', { wall, mat: 'brick', roof, roofMat: 'flat', trim: wall, base: null, cornice: null, door: 0, eave: 0, parapet: 0, ...o, win: { type: 'none' } }], PITCH = { roofMat: 'slate', eave: 0.3 };
const RED = '#855542', CLARET = '#715347', BROWN = '#534740', TUDOR = '#68594f', GREY = '#85898a';
export const name = 'Whitney Avenue east', replaces = ['w209100042'];
export const styles = {
  w209100054: dress('#8d5347', '#a5a099'), w209100056: dress('#96503f', '#a5a099'), w209100047: dress(RED, '#a5a099'), w209057553: dress(BROWN, '#6a6b6c', PITCH), w209057563: dress('#765447', '#a5a099'),
  w209049176: dress(GREY, '#5d5f62', { ...PITCH, mat: 'clapboard', roofMat: 'shingle', trim: '#e6e4de', base: { h: 0.5, col: '#80594c' } }), w209049178: dress(TUDOR, '#98978c', { ...PITCH, eave: 0 }),
  m1168: dress(BROWN, '#6a6b6c'), m1170: dress(BROWN, '#6a6b6c'), m2017: dress(GREY, '#6d6f72', { mat: 'clapboard', trim: '#e6e4de', base: { h: 1, col: '#80594c' } }),
};

const plain = { plain: true }, bare = { plain: true, top: false }, wall = (f, a, b) => edges(f, [a, b])[0][0]; // wall: a frame on the wall from a to b, left to right from outside, x from its middle
const sash = (k, c, glass = '#4b555f') => stuff(k, c, { glass, win: { type: 'sash' } });

export function build(k) { n199(k); n205(k); n245(k); n255(k); n271(k); n291(k); n303(k); tudor(k); }

function n199(k) { // two storeys, a cream front, brick sides, a dark awning over the car park
  k.home(599, -619); const f = k.at(621.41, -608.04, -25.49, 1.5), cream = stuff(k, '#cbc1ab'), frame = sash(k, '#8e8a80'), dark = stuff(k, '#35373a');
  const g = wall(f, [-25.2, -9.8], [-24.2, 6]), a = wall(f, [-25.2, -9.8], [-25.1, -1.6]), b = wall(f, [-24.2, -1.6], [-24.2, 6]);
  block(a, 0, 0, 8.3, 0.05, -1, 8.32, cream, 'fl'); block(b, 0, 0, 7.7, 0.95, -1, 8.32, cream, 'ft'); block(b, 0, 0, 7.7, 0.93, -1, 8.3, stuff(k, '#8d5347', { mat: 'brick' }), 'r'); block(g.near, 0, 0, 15.9, 0.16, 8.25, 8.4, stuff(k, '#8f8a80'), 'flrtu');
  const at = (x, y, w, h) => { const p = x < 0.3 ? a.at(x + 3.78, 0.05) : b.at(x - 4.13, 0.95); windows(p, [0], y, w, h, frame, { m: 0.05, sill: false }); };
  for (const [x, y, w, h] of [[-6.36, 4.5, 1.15, 1.6], [-4.32, 4.5, 2.2, 1.6], [-2.27, 4.5, 1.15, 1.6], [2.13, 4.5, 1.15, 1.6], [4.37, 5.1, 2.1, 1], [6.57, 4.5, 1.15, 1.6], [1.45, 1.77, 1.95, 0.82], [3.8, 1.77, 1.95, 0.82], [6.16, 1.77, 1.95, 0.82]]) at(x, y, w, h);
  block(a, 3.17, 0.05, 1.05, 0.04, 0, 2.05, dark, 'f');
  const s = wall(f, [-24.2, 6], [-8.7, 6.3]); for (const [x, w, h] of [[-5.15, 1.05, 1.45], [-2.5, 0.65, 1.2], [-0.91, 0.65, 1.2], [2.76, 1.05, 1.45], [5.23, 1.05, 1.45]]) windows(s, [x], 6.1 - h, w, h, frame, { m: 0.05, sill: false });
  s.face([[3.2, 3.5, 0.02], [7.4, 3.5, 0.02], [7.4, 2.95, 2], [3.2, 2.95, 2]], dark, { out: [0, 1, 1] }); block(s, 5.3, 1.98, 4.2, 0.04, 2.7, 2.97, dark, 'f');
}

function n205(k) { // three storeys of red brick; two trees hide most of the front
  k.home(606, -635); const f = k.at(629.89, -627.27, -25.67, 1.2), white = stuff(k, '#ddd9cd'), glass = sash(k, '#ddd9cd'), clay = stuff(k, '#96503f', { mat: 'brick' }), dark = stuff(k, '#3a4148'), step = stuff(k, '#b7b1a5'), iron = stuff(k, '#6f7d80');
  f.box(-23.9, 0.1, 4, 2.5, 2.75, 10.6, clay, { ...plain, roof: stuff(k, '#a5a099') }); // the scan lost the wall over the door in its shadow
  const g = wall(f, [-25.9, -7.8], [-25.9, 8.1]); windows(g, [-0.05, 2.85], 7.7, 1.15, 2.1, glass, { trim: white }); windows(g, [2.85], 4.45, 1.15, 1.75, glass, { trim: white });
  block(g, 0, 0.32, 15.9, 0.3, 10.75, 11.55, white, 'flrtu'); block(g, -0.05, -0.8, 2.3, 0.05, 0.4, 2.7, dark, 'f'); for (const x of [-1.15, -0.05, 1.05]) block(g.near, x, -0.76, 0.12, 0.1, 0.4, 2.7, white, 'flr'); block(g, -0.05, 0, 2.6, 0.1, 2.5, 2.8, white, 'flrtu');
  for (const t of [-1, 1]) { const x = -0.05 + t * 5.3; block(g, x, 0.6, 2.7, 0.04, 0.9, 4.1, white, 'flrt'); block(g, x, 0.64, 1, 0.04, 0.95, 3.2, dark, 'f'); block(g, x, 0.6, 2.9, 1.5, -1, 0.9, clay, 'flr'); g.cap(rect(x, 1.35, 2.9, 1.5), 0.92, step); // the raised doors at either end, their steps coming down towards the middle
    const q = g.at(x - t * 1.45, 1.35, -t * 90); q.steps(0, 0, 1.4, 5, step, { rise: 0.18, run: 0.32 }); for (const z of [-0.68, 0.68]) balustrade(g.near, [x - 1.45, 1.35 + z], [x + 1.45, 1.35 + z], 0.92, 0.9, iron, { gap: 0.3, post: 0.05, t: 0.03 }); }
}

function n245(k) { // three storeys of red brick, white lintels, a deep white cornice, a portico left of the middle
  k.home(642, -744); const f = k.at(648.63, -742.17, -19.58, 1.1), white = stuff(k, '#e8e5da'), glass = sash(k, '#e8e5da'), clay = stuff(k, RED, { mat: 'brick' }), iron = stuff(k, '#34373a'), dark = stuff(k, '#33383d'), roof = stuff(k, '#a5a099'), R = [[-7, 16.2], [7, 16.2], [7, -16.2], [-7, -16.2]];
  const g = wall(f, [-7, -16.2], [-7, 16.2]), n = wall(f, [7, -16.2], [-7, -16.2]), N = g.near;
  belt(f.far, R, 10.08, 0.34, 0.05, white); belt(f.far, R, 10.72, 0.3, 0.42, white); belt(f.far, R, 11.02, 0.32, 0.72, white); f.prism(R, 10.4, 11.34, clay, { ...plain, roof }); // near by, blocks under the cornice
  for (const [e, L] of [[g, 32.4], [n, 14]]) for (let i = 0, m = Math.round(L / 1.05); i < m; i++) block(e.near, ((i + 0.5) / m - 0.5) * L, 0, 0.4, 0.55, 10.52, 10.72, white, 'flru');
  const piers = [-15.75, -12.6, -9.45, 9.45, 12.6, 15.75]; for (const x of piers) block(g, x, -0.8, 0.9, 0.7, 11.3, 12.4, clay, 'flrbt'); for (const x of [2.1, -2.1, -6.3]) block(n, x, -0.8, 0.9, 0.7, 11.3, 12.4, clay, 'flrbt');
  for (const [e, x, w] of [[g, -12.6, 6.3], [g, 12.6, 6.3], [n, 0, 12.6]]) block(e.near, x, -0.5, w, 0.08, 12.12, 12.24, iron, 'fbtu'); for (const [e, x] of [...piers.map(x => [g, x]), [n, 2.1], [n, -2.1], [n, -6.3]]) block(e.near, x, -0.86, 1.04, 0.82, 12.4, 12.55, iron, 'flrb');
  // windows, [x, width, how far up the sill, height] in each storey: the small ones start higher
  const rows = (e, list) => { for (const [y, xs] of list) for (const [x, w, h, d = 0] of xs) { windows(e, [x], y + d, w, h, glass, { trim: white, m: 0.09 }); if (y < 8) block(e.near, x, 0, w + 0.45, 0.09, y + d + h + 0.09, y + d + h + 0.38, white, 'flru'); if (y > 4 && y < 8) block(e.near, x, 0, 0.26, 0.14, y + d + h + 0.36, y + d + h + 0.55, white, 'flrt'); if (w > 2) for (const t of [-1, 1]) block(e.near, x + t * w / 6, 0.02, 0.2, 0.08, y + d, y + d + h, white, 'flr'); } };
  const B = 0.9, b = [0.85, 1.52, 0.4];
  rows(g, [[2.18, [[-13.8, B, 1.95], [-10.3, ...b], [-7.3, 2.85, 1.95], [-3.87, ...b], [-2.5, B, 1.95], [2.74, B, 1.95], [4.33, ...b], [7.2, 2.85, 1.95], [10.35, ...b], [13.56, B, 1.95]]],
    [5.22, [[-13.8, B, 2], [-10.3, 0.85, 1.5, 0.5], [-7.3, 2.85, 2], [-3.87, 0.85, 1.5, 0.5], [-2.5, B, 2], [2.74, B, 2], [7.2, 2.85, 2], [10.32, 0.85, 1.5, 0.5], [13.56, B, 2]]],
    [8.35, [[-13.8, B, 1.65], [-10.9, 0.85, 1.25, 0.4], [-7.3, 2.85, 1.65], [-3.87, 0.85, 1.25, 0.4], [-2.5, B, 1.65], [7.2, 2.85, 1.65], [10.25, 0.85, 1.25, 0.4], [13.56, B, 1.65]]]]);
  rows(n, [[2.3, [[4.7, B, 1.9], [0.6, B, 1.9], [-2, B, 1.9]]], [5.3, [[4.7, B, 1.95], [0.7, B, 1.95], [-1.95, B, 1.95]]], [8.15, [[4.75, B, 1.85], [0.72, B, 1.85], [-1.9, B, 1.85], [-4.95, B, 1.85]]]]);
  // the portico: four columns, an iron railing on its roof, an arched window over it
  const X = -0.22, D = 1.9; for (const [t, z] of [[-1, D - 0.3], [1, D - 0.3], [-1, 0.35], [1, 0.35]]) pillar(g, X + t * 1.85, z, 0.42, 3.85, 0.22, white, { order: 'tuscan' });
  block(g, X, 0, 4.4, D, 3.85, 4.2, white, 'flru'); block(g, X, 0, 5, D + 0.3, 4.2, 4.42, white, 'flrtu'); block(g, X, 0, 4.7, D + 0.2, -0.6, 0.42, stuff(k, '#a9a69d')); block(g, X, D + 0.2, 3, 0.35, -0.6, 0.2, stuff(k, '#a9a69d'));
  for (const [p, q] of [[[-2.1, 0], [-2.1, D]], [[-2.1, D], [2.1, D]], [[2.1, D], [2.1, 0]]]) balustrade(N.at(X, 0), p, q, 4.42, 0.85, iron, { gap: 0.2, post: 0.05, t: 0.025 });
  block(g, X, 0, 1.75, 0.12, 0.42, 3.2, white, 'flrt'); block(g, X, 0.12, 1, 0.03, 0.45, 2.7, dark, 'f'); windows(g, [0.1], 4.75, 0.95, 1.95, glass, { rise: 0.47, trim: white, sill: false }); hood(N, 0.1, 6.23, 0, 0.56, 0.78, 0.08, white, { sides: 'out', n: 8 });
}

function n255(k) { // five storeys of dark red brick between bays of pale stone; the wall fronting the avenue runs with the avenue, not with the house behind it
  k.home(651, -773); const f = k.at(665.17, -764.13, -31.87, 1.1), clay = stuff(k, CLARET, { mat: 'brick' }), stone = stuff(k, '#b3ab98'), white = stuff(k, '#e4e1d8'), glass = sash(k, '#d9d6cb'), iron = stuff(k, '#2f3235'), dark = stuff(k, '#2b2624'), roof = stuff(k, '#a5a099');
  const R = [[-15.2, 7.6], [-9.8, 7.6], [-9.7, 6.4], [-5.2, 6.4], [-5.2, 5.5], [9.4, 5.5], [9.5, 7.3], [17.4, 7.3], [17.4, -0.6], [16.5, -0.6], [16.5, -7.6], [-17.4, -7.6]], TOP = 18.1, Y = [2.3, 5.43, 8.55, 11.77, 14.97];
  f.prism(R, -1.5, TOP, clay, { ...plain, roof }); const g = wall(f, [-17.4, -7.6], [-15.2, 7.6]), n = wall(f, [16.5, -7.6], [-17.4, -7.6]), N = g.near;
  for (const [y, h, d] of [[TOP - 0.05, 0.3, 0.14], [16.62, 0.28, 0.14], [14.45, 0.42, 0.16], [13.45, 0.24, 0.12]]) for (const [e, L] of [[g, 15.5], [n, 34]]) block(e, 0, 0, L, d, y, y + h, stone, 'flrtu'); for (const [e, L] of [[g, 15.45], [n, 34]]) block(e.near, 0, 0, L, 0.06, 4.98, 5.16, stone, 'ftu');
  // a bay: three faces of stone, 3.6 m across, a window to every storey in each
  const bay = (e, x, low = -1) => { const p = [[x - 1.8, 0], [x - 1.05, 0.8], [x + 1.05, 0.8], [x + 1.8, 0]], face = p.slice(1).map((b, i) => wall(e, p[i], b)); e.prism(p, low, 18.75, stone, { ...plain, roof }); belt(e.far, p, 18.6, 0.24, 0.12, stone); belt(e.far, p, 16.75, 0.2, 0.1, stone); belt(e, p, 14.5, 0.36, 0.1, stone); belt(e, p, 13.45, 0.24, 0.08, stone);
    for (const y of Y) { windows(face[1], [0], y, 1.24, y < 3 ? 1.75 : 1.87, glass, { m: 0.07, sill: false }); for (const i of [0, 2]) windows(face[i], [0], y, 0.56, y < 3 ? 1.75 : 1.87, glass, { m: 0.06, sill: false }); } for (const y of [5.02, 8.18, 11.4]) belt(e, p, y, 0.12, 0.05, stone, ''); };
  bay(g, -2.4); bay(g, 5.55); bay(n, 8.45, 1.3); bay(n, -2.67, 1.3);
  for (const y of Y) { windows(g, [-5.9], y, 1.02, 1.76, glass, { trim: stone, sill: y < 14 }); if (y < 11) block(N, -5.9, 0, 1.55, 0.09, y + 1.82, y + 2.12, stone, 'flrtu'); windows(n, [13.45], y, 1.65, 1.76, glass, { trim: stone, sill: y < 14 }); block(n.near, 13.45, 0.02, 0.14, 0.07, y, y + 1.76, white, 'flr'); if (y < 11) block(n.near, 13.45, 0, 2.2, 0.09, y + 1.82, y + 2.12, stone, 'flrtu'); }
  windows(n, [5.1, 1.95], Y[4], 0.95, 1.76, glass, { trim: stone, sill: false });
  // the stairs' windows, half a storey off, under arched panels; the round portico with its railing
  for (const [y, h] of [[4.45, 1.4], [7.14, 1.75], [9.97, 1.7], [14.15, 1.72]]) { windows(g, [1.66], y, 0.93, h, glass, { trim: stone }); if (y < 14) { g.face(Array.from({ length: 9 }, (_, i) => [1.66 + 0.56 * Math.cos(i / 8 * Math.PI), y + h + 0.1 + 0.52 * Math.sin(i / 8 * Math.PI), 0.04]), stone, { flags: k.F.TRIM, out: [0, 0, 1] }); hood(N, 1.66, y + h + 0.1, 0, 0.55, 0.68, 0.08, stone, { n: 8, sides: 'out' }); } }
  const p = g.at(1.86, 0), arc = r => Array.from({ length: 11 }, (_, i) => [-r * Math.cos(i / 10 * Math.PI), r * Math.sin(i / 10 * Math.PI)]); p.prism(arc(1.55), 3.72, 4.35, white, plain); p.prism(arc(1.75), 4.35, 4.55, white, plain); p.prism(arc(1.65), -0.6, 0.55, stone, plain); p.prism(arc(1.95), -0.6, 0.3, stone, plain);
  for (const [x, z] of [[-0.78, 1.18], [0.78, 1.18], [-1.32, 0.2], [1.32, 0.2]]) pillar(p, x, z, 0.55, 3.72, 0.16, white, { order: 'tuscan' }); block(p, 0, 0, 1.5, 0.1, 0.55, 3.35, white, 'flrt'); block(p, 0, 0.1, 1.06, 0.03, 0.6, 2.9, dark, 'f');
  const a = arc(1.5); for (let i = 0; i < 10; i++) balustrade(p.near, a[i], a[i + 1], 4.55, 0.85, iron, { gap: 0.24, post: 0.03, t: 0.025 });
}

function n271(k) { // a dark brown brick house with a round tower at its south-west corner; a hedge hides the ground floor there
  k.home(676, -816); const f = k.at(687.3, -816.47, -33.25, 1.8), clay = stuff(k, BROWN, { mat: 'brick' }), slate = stuff(k, '#6a6b6c', { roofMat: 'slate' }), trim = stuff(k, '#4b3a35'), glass = sash(k, '#4b3a35', '#767d80'), light = stuff(k, '#836459'), red = stuff(k, '#8f5644', { mat: 'brick' });
  const X = -12.6, Z = 7.2, r = 2.2; f.lathe(X, Z, [[r, -1], [r, 12.2]], clay, { n: 20 }); f.lathe(X, Z, [[r, 12], [r + 0.42, 12.2], [r + 0.42, 12.4]], trim, { n: 20 }); f.lathe(X, Z, [[r + 0.42, 12.4], [0.05, 17.8]], slate, { n: 20, flags: k.F.ROOF }); f.near.lathe(X, Z, [[0.05, 17.7], [0.12, 18], [0, 18.6]], trim, { n: 6 });
  for (const y of [5.7, 8.75, 10.7]) f.near.lathe(X, Z, [[r, y], [r + 0.08, y + 0.04], [r + 0.08, y + 0.2], [r, y + 0.24]], trim, { n: 20 }); const t = f.at(X, Z, -46); windows(t.at(0, r * 0.97), [0], 11, 1.15, 1.05, glass, { m: 0.07, sill: false }); windows(t.at(0, r * 0.97), [0], 6.4, 1.2, 1.9, glass, { m: 0.07, sill: false });
  const g = wall(f, [-15.1, -5.3], [-15.1, 4.6]), s = wall(f, [-9, 8.45], [1.1, 8.4]), at = (e, list) => { for (const [x, y, w, h] of list) windows(e, [x], y, w, h, glass, { trim, m: 0.07 }); };
  at(g, [[-0.95, 9.75, 0.5, 0.95], [0.85, 9.45, 1.15, 1.35], [2.45, 9.75, 0.45, 0.95], [-3, 6.05, 1.25, 1.95], [-0.5, 6.05, 1.1, 1.95], [3.2, 6.05, 1.7, 1.95], [-3, 2.4, 1.25, 1.75], [-0.6, 2.4, 1.1, 1.75]]); block(g.near, 3.2, 0.02, 0.16, 0.08, 6.05, 8, trim, 'flr');
  block(g.near, 0, 0, 9.9, 0.1, 5.5, 5.72, trim, 'ftu'); block(g.near, 0, 0, 9.9, 0.1, 8.75, 8.95, trim, 'ftu'); at(s, [[-2.2, 9.85, 0.5, 0.75], [-0.6, 9.85, 0.95, 0.75], [0.7, 9.85, 0.4, 0.75], [-0.45, 6.05, 0.55, 1.45], [0.75, 6.05, 0.55, 1.45]]);
  block(s, -2.6, 0, 2.3, 0.08, 4.95, 8.5, light, 'flrt'); windows(s.at(-2.6, 0.08), [0], 5.45, 1, 2, glass, { rise: 0.5, m: 0.05, sill: false }); hood(s.near, -2.6, 6.95, 0.08, 0.56, 0.86, 0.1, trim, { n: 10, sides: 'out' });
  chimney(f, -14.1 + 0.6, -0.3, 1.7, 0.75, 12.5, 14.9, clay, trim); chimney(f, -9.6, 8.3, 1.15, 0.8, 7, 12.6, red);
}

function n291(k) { // four storeys at the corner of Bishop Street, a stepped front of pale stone to either street
  k.home(695, -878); const f = k.at(701.12, -874.25, -19.06, 1.8), stone = stuff(k, '#b9b09d'), dim = stuff(k, '#968d7c'), glass = sash(k, '#4e4a47', '#4b555f'), white = stuff(k, '#eeebe0'), dark = stuff(k, '#33302f');
  const g = wall(f, [-9.9, -8.4], [-9.9, 8.4]), n = wall(f, [9.9, -8.4], [-9.9, -8.4]), Y = [1.45, 4.18, 6.85, 9.45];
  for (const [e, L] of [[g, 16.8], [n, 19.8]]) { block(e.near, 0, 0, L, 0.05, 11.35, 11.55, stone, 'ftu'); block(e, 0, 0, L + 0.1, 0.1, 12.3, 12.5, stone, 'flrtu'); }
  const middle = (e, x, w, xs) => { block(e, x, 0, w, 0.35, -1, 13.05, stone, 'flrt'); block(e, x, -0.6, w, 0.6, 12.3, 13.05, stone, 'b'); for (const t of [-1, 1]) block(e, x + t * (w / 2 - 0.55), -0.25, 1.1, 0.62, 12.9, 13.35, stone, 'flrbt'); block(e, x, -0.25, w * 0.42, 0.66, 12.9, 13.7, stone, 'flrbt'); block(e, x, -0.25, w * 0.6, 0.63, 12.9, 13.4, stone, 'flrbt');
    for (const t of [-1, 1]) block(e.near, x + t * w * 0.17, 0.35, 0.14, 0.03, 4.4, 12.9, dim, 'f'); block(e.near, x, 0.35, w, 0.08, 4.02, 4.2, stone, 'ftu'); for (const X of xs) for (const y of Y) if (y > 2 || e === n || X < -2) windows(e.at(X, 0.35), [0], y, 0.88, 1.42, glass, { m: 0.03, sill: false }); };
  middle(g, -1.25, 6.9, [-3.48, -1.25, 1]); middle(n, -0.1, 8.3, [-2.6, 0.02, 2.75]); for (const y of Y) { windows(g, [-6.85], y, 0.88, 1.4, glass, { trim: stone, m: 0.03 }); windows(n, [-7.45, -5.4, 5.92, 8.15], y, 0.88, 1.4, glass, { trim: stone, m: 0.03 }); }
  // the arched canopy over the door, a globe lamp on a pier at either side
  const c = g.at(-0.45, 0.35), P = Array.from({ length: 9 }, (_, i) => [1.5 * Math.cos(i / 8 * Math.PI), 2.95 + 0.8 * Math.sin(i / 8 * Math.PI)]); c.face([[1.5, 2.6, 1.7], ...P.map(p => [...p, 1.7]), [-1.5, 2.6, 1.7]], stone, { out: [0, 0, 1] }); for (let i = 0; i < 8; i++) { const [a, b] = [P[i], P[i + 1]]; c.face([[...a, 0], [...b, 0], [...b, 1.7], [...a, 1.7]], stone, { out: [a[0] + b[0], a[1] + b[1] - 5.9, 0] }); }
  for (const t of [-1, 1]) { c.face([[t * 1.5, 2.6, 0], [t * 1.5, 2.6, 1.7], [t * 1.5, 2.95, 1.7], [t * 1.5, 2.95, 0]], stone, { out: [t, 0, 0] }); block(c, t * 1.2, 1.5, 0.45, 0.45, -0.5, 2.05, stone); c.near.ball(t * 1.2, 1.72, 2.3, 0.24, white); } c.cap(rect(0, 0.85, 3, 1.7), 2.6, stone, { up: false }); block(c, 0, 0, 1.5, 0.03, 0.3, 2.45, dark, 'f'); block(c, 0, 0, 3.4, 2.2, -0.6, 0.2, dim);
}

function n303(k) { // a grey clapboard house with a glazed porch, its corner behind a tree
  k.home(705, -920); const f = k.at(715.73, -917.57, -17.04, 2.4), white = stuff(k, '#e6e4de'), glass = sash(k, '#e6e4de'), n = wall(f, [-3.2, -7], [-10.8, -6.9]);
  const a = wall(f, [-10.8, -6.9], [-10.7, -2.9]), b = wall(f, [-11.35, -2.9], [-11.6, 5.5]); windows(a, [0.3], 4.35, 1, 1.75, glass, { trim: white, m: 0.13 }); windows(a, [0.2], 0.95, 1.1, 1.95, glass, { trim: white, m: 0.13 }); windows(b, [-2.1, 1.5], 4.35, 1, 1.75, glass, { trim: white, m: 0.13 }); windows(n, [3], 4.35, 0.75, 1.75, glass, { trim: white, m: 0.12 });
  for (const [e, L] of [[a, 4], [b, 8.4], [n, 7.6]]) { block(e.near, 0, 0, L, 0.06, 6.28, 6.45, white, 'ftu'); block(e.near, 0, 0, L, 0.05, 4.05, 4.15, white, 'ftu'); } block(b, 0, 0, 8.6, 0.35, 7.45, 7.75, white, 'flrtu'); windows(b, [0], 8.35, 0.85, 1.35, glass, { trim: white, rise: 0.42, m: 0.2 });
  // the porch's glazing: white frames from its corner on, as far as the tree lets one see
  const p = wall(f, [-14.7, -2.9], [-14.6, 6.9]), q = wall(f, [-11.3, -2.9], [-14.7, -2.9]), screen = stuff(k, '#7c8288'); for (const [e, L, to] of [[p, 9.8, 0.2], [q, 3.4, 1.7]]) { block(e.near, 0, 0, L + 0.2, 0.25, 3.55, 3.95, white, 'flrtu'); block(e.near, 0, 0, L, 0.1, 1.05, 1.2, white, 'ftu'); for (let x = -L / 2 + 0.7; x + 0.4 < to; x += 1.15) { block(e, x, 0, 1.05, 0.05, 1.2, 3.5, white, 'f'); block(e, x, 0.05, 0.8, 0.03, 1.32, 3.38, screen, 'f'); } }
}

function tudor(k) { // brown brick, stone round its leaded bays, two steep gables to the avenue; evergreens hide the wall between them
  k.home(716, -942); const f = k.at(724.81, -947.07, -20.15, 2), clay = stuff(k, TUDOR, { mat: 'brick' }), slate = stuff(k, '#98978c', { roofMat: 'slate' }), stone = stuff(k, '#a89a80'), lead = stuff(k, '#a89a80', { glass: '#4d565c', win: { type: 'punched' } }), pot = stuff(k, '#9a5a48');
  const g = wall(f, [-9.15, 5], [-9.2, 13.2]), h = wall(f, [-6.75, -7.8], [-6.75, -2.2]), lights = (e, x, y, w, t, n) => { block(e, x, 0, w + 0.36, 0.1, y - 0.18, y + t + 0.2, stone, 'flrtu'); const u = w / n; for (let i = 0; i < n; i++) windows(e, [x + (i + 0.5) * u - w / 2], y, u - 0.14, t, lead, { m: 0, sill: false, z: 0.07 }); };
  // a coped gable: the wall goes up past the roof behind it
  const coped = (e, w, y, top) => { const a = w / 2, P = [[-a, y], [a, y], [a, y + 0.45], [0, top + 0.4], [-a, y + 0.45]]; for (const [z, d] of [[0.04, 1], [-0.4, -1]]) e.face(P.map(p => [...p, z]), clay, { out: [0, 0, d] }); for (const t of [-1, 1]) { const A = [t * a, y + 0.45], B = [0, top + 0.4]; e.face([[...A, 0.1], [...B, 0.1], [...B, -0.45], [...A, -0.45]], stone, { flags: k.F.TRIM, out: [t, 1, 0] }); e.face([[...A, 0.1], [...B, 0.1], [B[0], B[1] - 0.24, 0.1], [A[0], A[1] - 0.2, 0.1]], stone, { flags: k.F.TRIM, out: [0, 0, 1] }); e.face([[t * a, y, 0.04], [...A, 0.04], [...A, -0.4], [t * a, y, -0.4]], clay, { out: [t, 0, 0] }); } };
  coped(g, 8.2, 6.4, 11.2); block(g.near, 0, 0, 8.2, 0.08, 5.95, 6.12, stone, 'ftu'); lights(g, 0.05, 7.2, 2.1, 1.2, 3);
  for (const [y, t] of [[4.35, 1.65], [1.45, 1.45]]) { const p = [[-1.95, 0], [-1.35, 0.5], [1.35, 0.5], [1.95, 0]], F = p.slice(1).map((b, i) => wall(g, p[i], b)); g.prism(p, y - 0.25, y + t + 0.25, stone, plain); lights(F[1], 0, y, 2.5, t, 4); for (const i of [0, 2]) windows(F[i], [0], y, 0.42, t, lead, { m: 0, sill: false, z: 0.05 }); }
  gable(h, 0, 0, 5.6, 6.1, 3.4, 3.6, { ov: 0, trim: clay, roof: slate }); coped(h, 5.6, 6.1, 9.6); block(h.near, 0, 0, 5.6, 0.08, 5.85, 6.03, stone, 'ftu'); lights(h, -0.45, 6.95, 0.8, 1.35, 1); lights(h, -0.3, 4.35, 1.75, 1.35, 3); lights(h, -0.5, 1.5, 1.7, 1.3, 3);
  for (const [z, w] of [[-7.45, 1.3], [12.75, 0.9]]) { chimney(f, -5, z, 0.85, w, 5.5, 11.4, clay, stone); for (const t of w > 1 ? [-0.28, 0.28] : [0]) f.lathe(-5, z + t, [[0.2, 11.4], [0.16, 12.2], [0.22, 12.3], [0.1, 12.35]], pot, { n: 8 }); }
}
