// Around Lock and Ashmun Streets. The Rose Center (William Rawn, 2006) after the architects' photographs (undated, about 2006) and the assessor's; the Lock Street
// Garage, 100 Ashmun Street and the row houses of 1875 on York Square Place after the assessor's (undated); all four from above after the state's air photographs (2023).
// Plans and heights off the laser scan. No photograph shows, and so these stay plain: the Rose Center's north wall, but for the two bays of its frosted box next to the street; the garage's north side (but for its first
// bay) and east side; the backs of the row houses; the north side of 100 Ashmun. The scan's w974888086 and w974888071 are trees: nothing stands there.
import { offset, rect } from '../landmark-kit.js';
import { pane, rail, slab, stuff, text } from './arts-parts.js';
import { block, chimney, gable } from './hillhouse-parts.js';

export const name = 'Lock Street', replaces = ['w217340233', 'w39360863', 'w347321061', 'w49989324', 'w974888086', 'w974888071', 'w340518188', 'm2503']; // (m2503: the Rose Center's southern eaves and two low roofs in its yard, as the laser saw them)

// A wall from a to b (left to right as seen from outside) as a frame that starts at a, and its length
const side = (f, a, b) => [f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), Math.hypot(b[0] - a[0], b[1] - a[1])];
const quad = (g, x0, x1, y0, y1, s, z = 0) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { out: [0, 0, 1] });

function rose(k) {
  k.home(-111, -607); const f = k.at(-111.39, -607.29, 9.38, 1.4), F = k.F, metal = stuff(k, '#c4cbd4'), grey = stuff(k, '#a4a9af'), white = stuff(k, '#eceded'), stone = stuff(k, '#a39d94'), dark = stuff(k, '#3a3f44');
  const clear = stuff(k, '#c3c7c9', { glass: '#4d5f60', win: { type: 'ribbon' } }), frost = stuff(k, '#c3c7c9', { glass: '#a9cbbd', win: { type: 'ribbon' } }), punched = stuff(k, '#f1f1ef', { glass: '#5b6b72', win: { type: 'ribbon' } });
  const ROWS = [2.4, 3.05, 3.7, 4.35], TOP = 9.25;
  // corrugated metal: the shader's boards, drawn three times as wide; seams: where its sheets meet
  const sheet = (a, b, y0, y1, seams = []) => { const [g, L] = side(f, a, b); g.face([[0, y0, 0], [L, y0, 0], [L, y1, 0], [0, y1, 0]], ribbed, { flags: F.PLAIN, out: [0, 0, 1], uv: [[0, y0], [-L, y0], [-L, y1], [0, y1]].map(([u, y]) => [u, y * 0.33, 99, 0]) }); for (const x of seams) block(g.near, x, 0, 0.1, 0.04, y0, y1, metal, 'f'); return g; };
  const ribbed = stuff(k, '#c4cbd4', { mat: 'clapboard' }), holes = (g, y0, y1, list) => { for (const [a, b] of list) { quad(g, a - 0.11, b + 0.11, y0 - 0.11, y1 + 0.11, white, 0.03); pane(g, (a + b) / 2, y0, 0, b - a, y1 - y0, punched, { proud: 0.05 }); } };
  // thin shelves on brackets before the frosted glass, one at every height of ys
  const fins = (g, x0, x1, ys, n, d = 0.45) => { const N = g.near; for (const y of ys) { block(N, (x0 + x1) / 2, 0, x1 - x0, d, y - 0.02, y + 0.03, grey, 'flrtu'); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; for (const t of [-1, 1]) N.face([[x, y, 0.02], [x, y, d - 0.03], [x, y - 0.2, 0.02]], grey, { out: [t, 0, 0] }); } } };
  const foot = (g, L) => { quad(g, 0, L, -5, 0.1, stone, 0.05); g.face([[0, 0.1, 0], [L, 0.1, 0], [L, 0.1, 0.05], [0, 0.1, 0.05]], stone, { out: [0, 1, 0] }); };
  const glaze = (g, L, cols, x0 = 0) => { foot(g, L); pane(g, (x0 + L) / 2, 0.1, 0, L - x0, 2.3, clear, { cols, proud: 0 }); pane(g, (x0 + L) / 2, 2.4, 0, L - x0, 1.95, frost, { cols, rows: 3, proud: 0 }); };

  // the low glass front on Ashmun Street, the doors at its southern end, the long side to the lawn, the end above the drive
  const NW = [-18.1, -13.7], W = [-13.8, 13.2], SW = [-12.5, 18.8], SE = [13, 24.1], E = [12.3, 17.9];
  { const [g, L] = side(f, NW, W); glaze(g, L, 19); fins(g, 0, L, ROWS, 19); quad(g.near, 0.15, 1.15, 0, 2.35, white, 0.03); pane(g.near, 0.65, 0.25, 0, 0.76, 1.98, clear, { proud: 0.05 }); }
  { const [g, L] = side(f, W, SW), m = L / 2; glaze(g, L, 3); quad(g, m - 0.98, m + 0.98, -0.02, 2.42, white, 0.06); for (const t of [-1, 1]) { pane(g, m + t * 0.48, 0.24, 0, 0.66, 1.98, clear, { proud: 0.09 }); block(g.near, m + t * 0.1, 0.08, 0.05, 0.08, 0.85, 1.2, grey, 'flrtu'); } }
  { const [g, L] = side(f, SW, SE), b = L / 18; glaze(g, L, 18); fins(g, b, L, ROWS, 17); // and the glass canopy hanging before its eastern bays
    const x0 = L - 11 * b, x1 = L; for (const u of [1, -1]) g.face([[x0, 2.34, 0], [x1, 2.34, 0], [x1, 2.6, 1.5], [x0, 2.6, 1.5]], frost, { out: [0, u, 0] }); for (let i = 0; i <= 10; i++) { const x = x0 + 0.3 + i * (x1 - x0 - 0.6) / 10; for (const t of [-1, 1]) g.near.face([[x + t * 0.04, 2.42, 0.05], [x + t * 0.04, 2.72, 1.6], [x + t * 0.04, 2.82, 1.6], [x + t * 0.04, 2.8, 0.05]], white, { out: [t, 0, 0] }); g.near.face([[x - 0.04, 2.72, 1.6], [x + 0.04, 2.72, 1.6], [x + 0.04, 2.82, 1.6], [x - 0.04, 2.82, 1.6]], white, { out: [0, 0, 1] }); } }
  { const [g, L] = side(f, SE, E); glaze(g, L, 4); }
  f.prism([NW, W, SW, SE, E, [-3.3, 15.5], [-12.1, 18.5], [-12.8, -13.9]], 4.35, 4.6, metal, { plain: true, roof: white });
  // two flat canopies of grey metal: over the doors, with the name on it, and over the glass end
  const wide = (r, y0, y1) => { f.prism(r, y0, y1, grey, { plain: true, roof: white, under: false }); f.cap(r, y0, grey, { flags: F.PLAIN, up: false }); }; wide([[-18.2, 13.2], [-18.1, 18.9], [-12.1, 20.1], [-12.4, 13.2]], 4.2, 4.78); wide([[12.2, 18.4], [18.6, 19.3], [18.6, 24.9], [12.4, 24.3]], 4.2, 4.78);
  { const [g] = side(f, [-18.2, 13.2], [-18.1, 18.9]); text(g.near, 'THE ROSE CENTER', 1.3, 4.34, 0.03, 0.3, white, { bold: 0.15 }); f.pave([[-18.4, 13], [-13.8, 13], [-12.4, 19.2], [-14, 21.5], [-18.4, 20]], '#a9a59d', 'slabs'); }

  // the frosted corner box, two storeys: shelves to the street, plain glass in tall and short panes over the low roof and round the corner to the north, as far as the photograph goes
  { const A = [-18.6, -24.5], B = [-7.5, -24.7], C = [-12.8, -13.9], up = [[2.4, 4.35, 3], [4.35, 5, 1], [5, 6.95, 3], [6.95, 7.6, 1], [7.6, 9.55, 3], [9.55, 10.2, 1]], ys = Array.from({ length: 13 }, (_, i) => 2.4 + i * 0.65);
    { const [g, L] = side(f, A, NW); foot(g, L); pane(g, L / 2, 0.1, 0, L, 2.3, clear, { cols: 6, proud: 0 }); pane(g, L / 2, 2.4, 0, L, 7.8, frost, { cols: 6, rows: 12, proud: 0 }); fins(g, 0, L, ys, 6, 0.6); }
    { const [g, L] = side(f, B, A), w = L / 3; foot(g, L); quad(g, 0, L - w, 0.1, 10.2, metal); pane(g, L - w / 2, 0.1, 0, w, 2.3, clear, { cols: 2, proud: 0 }); for (const [y0, y1] of up) pane(g, L - w / 2, y0, 0, w, y1 - y0, frost, { cols: 2, proud: 0 }); }
    { const [g, L] = side(f, NW, C); for (const [y0, y1] of up.slice(1)) pane(g, L / 2, y0, 0, L, y1 - y0, frost, { cols: 3, proud: 0 }); }
    const r = [A, NW, [-7.6, -13.9], B]; f.cap(r, 9.2, white); f.parapet(offset(r, -0.04), 9.2, 1, grey, { th: 0.15 }); }

  // the upper box
  const P = [[-12.8, -13.9], [-12.1, 18.5], [-3.3, 15.5], [12.3, 17.9], [11.6, -24.9], [-7.5, -24.7], [-7.6, -13.9]], S = 4.72;
  { const g = sheet(P[0], P[1], 4.5, TOP, [4.9, 9.6, 14.4, 19.2, 24, 28.8, 31.9]), z = u => 32.4 - (u + 1.84) * S; // u: as counted along the seams on the photographs
    holes(g, 4.85, 6.5, [[4.86, 4.67], [4.53, 4.24], [4.11, 3.85], [3.71, 3.53], [3.42, 3.24], [3.11, 2.84], [2.71, 2.55], [2.43, 2.25], [2.13, 1.86], [1.74, 1.58], [1.47, 1.2], [1.1, 0.88], [0.75, 0.59], [0.47, 0.21], [0.09, -0.07], [-0.18, -0.4], [-1.43, -1.68]].map(([a, b]) => [z(a), z(b)])); }
  { const g = sheet(P[1], P[2], 4.5, TOP, [4.6]); holes(g, 4.85, 6.5, [[1.2, 3], [4, 5.2]]); }
  { const g = sheet(P[2], P[3], 4.5, TOP, [0.6, 5.4, 10.2]); holes(g, 4.85, 6.5, [[0.2, 1.7], [2.4, 3.5], [4.3, 5.3], [6.1, 7.7], [8.4, 9.4], [10.1, 11.1]]); }
  { const g = sheet(P[3], P[4], -5.5, TOP, [1, 5.8, 10.6, 15.4, 20.2, 25, 29.8, 34.6, 39.4]), at = l => l.map(([a, b]) => [17.9 - a, 17.9 - b]); // the drive side, where the land falls a storey
    holes(g, 4.5, 6.1, at([[17.1, 16.4], [15.9, 15.1], [14.6, 12.6], [11.1, 10.1], [9.4, 7.1], [5.5, 3.6], [2.5, 1.5], [-5.4, -7.2], [-11.5, -13], [-15.5, -17.3], [-18.7, -20.3], [-21.5, -23.1]])); holes(g, 0.6, 2.1, at([[17.1, 16.4], [15.7, 13.9], [12.7, 10.9], [10.1, 8.4], [7.5, 5.7], [4.9, 3], [2, -0.3]]));
    for (const [a, b] of [[4.6, 7.4], [8.2, 11], [14.5, 17.3]]) { quad(g, a, b, -5, -1.2, dark, 0.03); quad(g, a + 0.8, b - 0.8, -0.8, -0.35, dark, 0.03); } }
  f.prism([[11.6, -12.2], [11.6, -16.3], [14.4, -16.4], [14.4, -12.2]], -5.5, 2.8, white, { plain: true }); f.prism([[11.6, -25.2], [18, -25.2], [18.9, -24.1], [18.9, -19.4], [11.6, -19.5]], -5.5, 2.2, white, { plain: true }); { const [g, L] = side(f, [11.6, -19.5], [18.9, -19.4]); pane(g, L / 2, 0.5, 0, L - 0.4, 1.5, frost); } // two low roofs in the yard: outlines off the scan, the pale glass off the garage's photograph
  sheet(P[4], P[5], -4, TOP); sheet(P[6], P[0], 9, TOP); f.cap(P, 9, white); f.parapet(offset(P, -0.02), 9, 0.27, metal, { th: 0.2 });
  for (const [x, z, w, d, y] of [[6.3, 12.1, 2.1, 0.8, 10.3], [-1.4, -1.5, 3.4, 2.3, 10.5], [11, -2.2, 1.2, 1.4, 9.5]]) f.box(x, z, w, d, 9, y, grey, { plain: true });
}

function garage(k) {
  k.home(-53, -636); const f = k.at(-52.98, -636.32, 19.15, -0.4), F = k.F, cast = stuff(k, '#8399ae'), dark = stuff(k, '#23272b'), pale = stuff(k, '#d3d1ca'), deck = stuff(k, '#a9b2ba'), iron = stuff(k, '#2f3337');
  // A long parapet band between two heights at each end [bottom, top], with its underside, its ledge and, round a deck, its inner face
  const band = (g, x0, x1, l, r, top = false, d = top ? 0.25 : 1) => { const P = { flags: F.PLAIN }; g.face([[x0, l[0], 0], [x1, r[0], 0], [x1, r[1], 0], [x0, l[1], 0]], cast, { ...P, out: [0, 0, 1] }); g.face([[x0, l[0], 0], [x1, r[0], 0], [x1, r[0], -1], [x0, l[0], -1]], cast, { ...P, out: [0, -1, 0] });
    g.face([[x0, l[1], 0], [x1, r[1], 0], [x1, r[1], -d], [x0, l[1], -d]], cast, { ...P, out: [0, 1, 0] }); if (top) g.face([[x0, l[1] - 1.15, -d], [x1, r[1] - 1.15, -d], [x1, r[1], -d], [x0, l[1], -d]], cast, { ...P, out: [0, 0, -1] }); };
  const B = [[10.8, 13.2], [7.3, 9.65], [3.9, 6.15], [-4.5, 2.5]], post = (g, x, w, y0, y1) => block(g, x, -0.55, w, 0.45, y0, y1, pale, 'flr'), lamp = (g, x, y) => { const N = g.near; block(N, x, -0.5, 0.12, 0.12, y - 1, y + 1.6, iron, 'flrb'); block(N, x + 0.25, -0.55, 0.7, 0.22, y + 1.5, y + 1.62, iron, 'flrbtu'); };
  const NW = [-35.5, -15.7], M = [-34, 2.3], SW = [-32.2, 23.1], K = [3, 20.6], SE = [35.5, 18.2], NE = [32.2, -20.2], N0 = [0.8, -17.9], drop = 1.8, low = B.map(b => b.map(y => y - drop));
  // the lawn side: its bands run down with the ramp to the middle, then level
  { const [g, L] = side(f, SW, K), [h, H] = side(f, K, SE); B.forEach((b, i) => { band(g, 0, L, b, i > 2 ? [b[0], low[i][1]] : low[i], !i); band(h, 0, H, i > 2 ? [b[0], low[i][1]] : low[i], i > 2 ? [b[0], low[i][1]] : low[i], !i); });
    g.face([[1, -4, -1], [L, -4, -1], [L, 10, -1], [1, 11.6, -1]], dark, { out: [0, 0, 1] }); quad(h, 0, H, -4, 10, dark, -1); for (const x of [0.5, 11.2, 22.4]) post(g, x, 0.75, 0, 11); post(g, 33.4, 3.6, 0, 9.4); post(h, 7.5, 0.75, 0, 9.3); for (const [x, y] of [[11.2, 12.6], [22.4, 12.05], [33.4, 11.5]]) lamp(g, x, y); lamp(h, 7.5, 11.4); }
  // the side to the Rose Center: the front half a storey higher than the back, joined by a solid pier
  { const [g, L] = side(f, NW, SW), m = 18.1, q = v => L - 23.1 + v; band(g, m, L, B[0], B[0], true); band(g, 0, m, B[1], B[1], true); band(g, m, L, B[1], B[1]); band(g, 0, L, B[2], B[2]); band(g, 0, L, B[3], B[3]); quad(g, 1, L - 1, -4, 9.6, dark, -1); quad(g, m + 1, L - 1, 9.6, 11.7, dark, -1);
    quad(g, q(2.9), q(7.3), 2.4, 7.4, cast); quad(g, q(10.6), q(14.4), 2.4, 4, cast); for (const v of [2.9, 7.3, 10.6, 14.4]) for (const t of [-1, 1]) g.face([[q(v), 2.4, 0], [q(v), 2.4, -1], [q(v), v < 8 ? 7.4 : 4, -1], [q(v), v < 8 ? 7.4 : 4, 0]], cast, { out: [t, 0, 0] });
    post(g, 0.5, 0.75, 0, 7.4); post(g, L - 0.5, 0.75, 0, 11); post(g, m + 0.5, 0.75, 9, 11); lamp(g, q(18.2), 13.2); lamp(g, q(9), 13.2); lamp(g, q(-0.9), 9.65); lamp(g, q(-10), 9.65); }
  // where the higher half looks over the lower deck
  { const [g, L] = side(f, [3.1, 0], M); band(g, 0, L, low[0], B[0], true); g.face([[0, 9, -1], [L, 7.5, -1], [L, 11.7, -1], [0, 10, -1]], dark, { out: [0, 0, 1] }); post(g, L - 0.5, 0.75, 8, 11); }
  // the north side, open for its first bay, and the east side
  { const [g, L] = side(f, N0, NW), [h, H] = side(f, NE, N0), [e, D] = side(f, SE, NE), x = L - 8, y = 10.05; g.face([[0, -4, 0], [x, -4, 0], [x, y, 0], [0, 11.4, 0]], cast, { out: [0, 0, 1] }); band(g, x, L, [y - 2.35, y], B[1], true); band(g, x, L, [4.3, 6.5], B[2]); band(g, x, L, B[3], B[3]); quad(g, x, L - 1, -4, 8, dark, -1); g.face([[x, 2, 0], [x, 2, -1], [x, 8, -1], [x, 8, 0]], cast, { out: [1, 0, 0] });
    quad(h, 0, H, -4, 11.4, cast); quad(e, 0, D, -6, 11.4, cast); for (const [q, w] of [[h, H], [e, D]]) { q.face([[0, 10.2, -0.25], [w, 10.2, -0.25], [w, 11.4, -0.25], [0, 11.4, -0.25]], cast, { out: [0, 0, -1] }); q.face([[0, 11.4, 0], [w, 11.4, 0], [w, 11.4, -0.25], [0, 11.4, -0.25]], cast, { out: [0, 1, 0] }); }
    g.face([[0, 10.2, -0.25], [x, 8.9, -0.25], [x, y, -0.25], [0, 11.4, -0.25]], cast, { out: [0, 0, -1] }); g.face([[0, 11.4, 0], [x, y, 0], [x, y, -0.25], [0, 11.4, -0.25]], cast, { out: [0, 1, 0] }); }
  const roof = p => f.face(p.map(([[x, z], y]) => [x, y, z]), deck, { flags: F.ROOF, out: [0, 1, 0] }), J = [3.1, 0]; roof([[SW, 12.1], [K, 10.3], [J, 10.3], [M, 12.1]]); roof([[M, 8.5], [J, 10.3], [N0, 10.25], [NW, 8.5]]); roof([[J, 10.3], [K, 10.3], [SE, 10.2], [NE, 10.2], [N0, 10.25]]);
  f.prism([[13.1, 19.4], [12.7, 12.1], [24.1, 11.5], [24.4, 18.8]], 10, 13.2, cast, { plain: true, roof: pale }); f.box(19.9, 13.9, 7.4, 4, 13.2, 15.6, cast, { plain: true, roof: pale });
  // the low pale wall that holds the lawn above the drive
  { const [g, L] = side(f, [-48.5, 24.6], SW); block(g, L / 2, -0.35, L, 0.35, -5, 1.15, pale, 'fblrt'); }
}

function row(k) {
  k.home(-172, -420); const f = k.at(-181.03, -415.33, 32.43, 3), F = k.F, roof = stuff(k, '#4c4644', { roofMat: 'shingle' }), red = stuff(k, '#9a4f3c', { mat: 'brick' }), white = stuff(k, '#ecebe6', { mat: 'brick' }), brown = stuff(k, '#4a3029'), cream = stuff(k, '#e8e4d9'), stone = stuff(k, '#6d5146'), dark = stuff(k, '#2a2320'), door = stuff(k, '#5e2b28'), slate = stuff(k, '#7d8488');
  const sash = stuff(k, '#ecebe6', { glass: '#55616b', win: { type: 'ribbon' } }), Z = 5.4, zb = -5.3, g = f.at(0, Z), bay = i => i < 15 ? -27.75 + 2.13 * i : 4.2 + 2.15 * (i - 15), BR = [-16.05, 3.1, 9.5, 15.95], X0 = -28.9, X1 = 28.9;
  const kind = [[X0, BR[0], white, cream], [BR[0], BR[1], red, brown], [BR[1], BR[2], red, brown], [BR[2], BR[3], white, cream], [BR[3], X1, red, brown]];
  for (const [a, b, s, trim] of kind) { // front, back; the cornice on its pairs of brackets
    quad(g, a, b, -1.6, 9.1, s); f.face([[a, -1.6, zb], [b, -1.6, zb], [b, 9.1, zb], [a, 9.1, zb]], s === white && a > X0 ? red : s, { out: [0, 0, -1] }); const w = b - a, m = (a + b) / 2; block(g, m, 0, w, 0.12, 7.5, 8.5, trim, 'fu'); block(g, m, 0, w, 0.55, 8.5, 8.8, trim, 'fulr');
    const n = Math.round(w / 2.13); for (let i = 0; i < n; i++) for (const t of [-0.75, 0.75]) block(g.near, a + (i + 0.5) * w / n + t, 0.12, 0.2, 0.36, 7.85, 8.5, trim, 'flru'); }
  for (let i = 0; i < 6; i++) quad(g, bay(i) - 0.45, bay(i) + 0.45, 7.85, 8.25, dark, 0.14); // the attic's little windows
  const two = (g, x, y, w, h, trim = null) => { quad(g, x - w / 2 - 0.06, x + w / 2 + 0.06, y - 0.06, y + h + 0.06, cream, 0.03); pane(g, x, y, 0, w, h, sash, { rows: 2, proud: 0.05 }); if (trim) block(g.near, x, 0, w + 0.4, 0.16, y - 0.2, y - 0.07, trim, 'flrtu'); }; // a sash window: one pane over the other
  const put = (list, y, h) => { for (const i of list) { const w = i < 6 || (i > 17 && i < 21), t = w ? cream : stone; two(g, bay(i), y, 0.95, h, t); block(g.near, bay(i), 0, 1.25, 0.05, y + h + 0.05, y + h + 0.27, t, 'fu'); } };
  put(Array.from({ length: 27 }, (_, i) => i), 5.4, 1.55); put([0, 1, 2, 3, 4, 5, 6, 7, 17, 18, 19, 20, 21, 22, 24, 25], 2.6, 1.7); put([0, 1, 3, 4, 6, 7], 0.05, 1.4);
  block(g.near, (BR[0] - 9.7) / 2 - 2.9, 0, 5.2, 0.05, 1.62, 1.82, stone, 'f');
  for (const i of [2, 5]) { const x = bay(i); quad(g, x - 0.5, x + 0.5, -0.5, 1.6, door, 0.04); block(g, x, 0, 1.9, 0.95, 1.85, 1.97, slate, 'flrtu'); const n = g.near, P = Array.from({ length: 7 }, (_, j) => [x - Math.cos(j / 6 * Math.PI) * 0.5, 1.97 + Math.sin(j / 6 * Math.PI) * 0.3, 0.95]); n.face(P, cream, { out: [0, 0, 1] }); for (const t of [-1, 1]) n.face([[x + t * 0.8, 1.2, 0.02], [x + t * 0.8, 1.3, 0.02], [x + t * 0.8, 1.87, 0.8], [x + t * 0.8, 1.77, 0.8]], dark, { out: [t, 0, 0] }); }

  // three brown wooden porches a storey up, each at the head of a steep stair
  for (const i of [8, 11, 14]) { const p = g.at(bay(i), 0), N = p.near, w = 3, d = 1.9, y = 1.7; quad(p, -0.55, 0.55, y, 4.2, dark, 0.03); block(p, 0, 0, w, d, y - 0.22, y, brown, 'flrtu'); block(p, 0, 0, w + 0.5, d + 0.3, 4.72, 4.95, brown, 'flru'); p.cap(rect(0, (d + 0.3) / 2, w + 0.5, d + 0.3), 4.95, slate); block(p, 0, 0, w, d, 4.45, 4.72, brown, 'flr');
    quad(p, -w / 2, w / 2, -1, y - 0.2, dark, 0.05); for (const t of [-1, 1]) { const x = t * (w / 2 - 0.12); block(p, x, d - 0.24, 0.2, 0.24, -1, 4.5, brown, 'flrb'); block(N, x, d - 0.27, 0.28, 0.3, 3.35, 3.5, cream, 'flrbtu'); block(N, x, 0, 0.2, 0.12, y, 4.5, brown, 'flr');
      for (let j = 0; j < 5; j++) { const c = (v, r) => { const a = v / 5 * Math.PI / 2; return [t * (w / 2 - 0.22 - r + r * Math.cos(a) * 1), 3.5 + 0.95 * Math.sin(a), d - 0.1]; }, q = c(j, 1.1), r = c(j + 1, 1.1); N.face([q, r, [r[0], 4.5, r[2]], [q[0], 4.5, q[2]]], brown, { out: [0, 0, 1] }); } // the arch between the posts
      rail(N, [x, y, 0.1], [x, y, d - 0.2], brown, { n: 5 }); rail(N, [t * 0.75, y, d], [t * 0.75, -0.35, d + 2.3], brown, { n: 4 }); rail(N, [t * 0.8, y, d - 0.1], [x, y, d - 0.1], brown, { n: 3 }); }
    for (let j = 1; j < 11; j++) block(p, 0, d + (j - 1) * 0.23, 1.5, 0.27, y - j * 0.2 - 0.06, y - j * 0.2, brown, 'ftu'); for (const t of [-1, 1]) for (const o of [-1, 1]) p.face([[t * 0.75, y, d], [t * 0.75, y - 0.35, d], [t * 0.75, -0.75, d + 2.1], [t * 0.75, -0.4, d + 2.3]], brown, { out: [o, 0, 0] }); }
  { const x = bay(23), p = g.at(x, 0); quad(p, -0.5, 0.5, 1.7, 4.1, door, 0.04); block(p, 0, 0, 2.6, 1.6, -1, 1.65, slate, 'flrt'); for (let j = 1; j < 9; j++) block(p, 0, 1.6 + (j - 1) * 0.28, 1.6, 0.28, -1, 1.65 - j * 0.2, slate, 'flrt'); } // the stone stoop of the last house but one

  // low dark roofs, stepped gables, chimneys on every party wall, dormers
  f.gable((X0 + BR[1]) / 2, 0.05, BR[1] - X0 - 1, 10.7, 9.1, 3.4, roof, { ov: 0.55, ends: false }); f.gable((BR[1] + X1) / 2, 0.05, X1 - BR[1] - 1, 10.7, 9.1, 2.95, roof, { ov: 0.55, ends: false });
  const steps = (x, s, th, top) => { for (const [z0, z1, y] of [[Z, 2.95, 10.55], [2.95, -3.1, top], [-3.1, zb, 10.4]]) f.box(x, (z0 + z1) / 2, th, z0 - z1, -1.6, y, s, { plain: true, roof: s === white ? white : stone, under: false }); };
  steps(X0 + 0.2, white, 0.42, 12.65); steps(BR[1], red, 0.5, 12.65); steps(X1 - 0.2, red, 0.42, 12.2);
  f.box(X0 + 0.25, 2.45, 0.7, 1, 12, 13.6, white, { plain: true, roof: dark }); f.box(X0 - 0.1, -3.7, 0.9, 1.2, -1.6, 13, white, { plain: true, roof: dark }); // the west end's own two: one standing out from the wall all the way down
  { const [e] = side(f, [X0, zb], [X0, Z]), q = z => z - zb; two(e, q(3.6), 5.5, 0.9, 1.55, cream); two(e, q(3.6), 2.7, 0.9, 1.6, cream); two(e, q(-0.9), 7.6, 0.8, 1.3, cream); }
  for (const [x, zs] of [[-22.7, [3, -2.5]], [-16.45, [3, -2.5]], [-10.1, [2.4, -2.5]], [-3.9, [3, -2.5]], [11, [-2.6]], [16.7, [2.9, -2.6]], [23, [2.9, -2.6]]]) for (const z of zs) chimney(f, x, z, 0.65, 0.95, 9.5, x < -20 ? 12.9 : 12.7, x < -20 ? white : red, dark);
  { const p = f.at(-7, 0); p.box(0, 4, 2, 2.6, 9, 10.9, brown, { plain: true, top: false }); p.loft(rect(0, 3.9, 2.7, 3.2), 10.9, rect(0, 3.4, 0.6, 1.4), 11.5, roof, { top: true }); two(p.at(0, 5.3), 0, 9.75, 0.8, 0.9); } // the hipped dormer
  { const p = f.at(13.4, 5.1); block(p, 0, -3, 2.2, 3, 8.9, 10, cream, 'flr'); gable(p, 0, 0, 2.3, 10, 1.05, 3.6, { ov: 0.25, th: 0.2, trim: cream, roof }); two(p, 0, 9.1, 0.8, 0.8); }
  { const p = f.at(19.3, 0); p.box(0, 4, 2, 2.4, 9, 10.5, brown, { plain: true, top: false }); p.loft(rect(0, 3.9, 2.6, 3), 10.5, rect(0, 3.4, 0.6, 1.4), 11.1, roof, { top: true }); }
  for (const [x, w, y] of [[-6.3, 3.4, 10.4], [11.7, 3, 10.7], [19.6, 3.2, 10.4]]) f.box(x, -3.7, w, 2.6, 8.9, y, brown, { plain: true, roof }); // the rear ones, off the scan
}

function ashmun(k) {
  k.home(-162, -571); const f = k.at(-162.61, -571.53, 10.78, 2.3), white = stuff(k, '#e9eaec'), panel = stuff(k, '#b1b6bb'), tar = stuff(k, '#3d4147'), dark = stuff(k, '#33383d'), red = stuff(k, '#d03a26'), green = stuff(k, '#3fae35'), yellow = stuff(k, '#e3b71f'), stone = stuff(k, '#b7b5ae'), unit = stuff(k, '#b9bdbf');
  const glass = stuff(k, '#2e3338', { glass: '#6b7d86', win: { type: 'ribbon' } }), o = { plain: true, roof: tar }, S = f.at(0, 2.1), N = S.near;
  f.prism([[0.5, 2.1], [18.7, 2.1], [18.7, -5.6], [12.9, -5.6], [12.9, -4.7], [0.5, -4.7]], -3, 2.8, white, o); f.prism([[-12, 2.1], [0.5, 2.1], [0.5, -4.8], [-19, -4.3], [-19, 2.1]], -3, 3.8, white, o); f.box(-15.45, 3.95, 6.9, 3.7, -3, 3.4, white, o); // front, back, and the garage wing
  f.near.band([[-19, 2.1], [0.5, 2.1], [0.5, -4.8], [-19, -4.3]], 3.68, 0.14, 0.05, tar); f.near.band([[0.5, 2.1], [18.7, 2.1], [18.7, -4.7], [0.5, -4.7]], 2.68, 0.14, 0.05, tar); f.near.band(rect(-15.45, 3.95, 6.9, 3.7), 3.28, 0.14, 0.05, tar);
  // the street end: a frame of grey panels round one great window, on a white foot
  { const e = f.at(18.7, -1.8, 90), w = 7.9, y0 = -0.85, y1 = 3.05; block(e, 0, -1, w, 1.32, y0, y1, panel, 'flrbt'); block(e, 0, 0, w, 0.27, -3, y0, white, 'flr'); pane(e, 0.05, -0.65, 0.32, 5.8, 1.75, glass, { cols: 3 }); pane(e, 0.05, 1.1, 0.32, 5.8, 1.05, glass, { cols: 3 }); block(e.near, 0.05, 0.32, 6, 0.12, -0.78, -0.65, stone, 'flrt'); for (const y of [2.35, 0.35]) for (const t of [-1, 1]) block(e.near, t * 3.45, 0.32, 1, 0.01, y, y + 0.03, white, 'f'); }
  // the side: glass doors under a red canopy on rods, three windows with green shades, the back door under a smaller canopy
  pane(S, 16.7, -0.95, 0, 1.85, 2.9, glass, { cols: 2 }); block(N, 17.1, 0.05, 0.9, 0.04, 0.98, 1.06, dark, 'f');
  for (const x of [6.6, 9.45, 12.3]) { pane(S, x, 0.05, 0, 1.6, 1.75, glass, { cols: 2 }); block(N, x, 0.05, 1.6, 0.05, 1.18, 1.26, dark, 'f'); block(N, x, 0, 1.75, 0.1, -0.05, 0.05, stone, 'flrt'); block(S, x, 0.05, 2.1, 0.85, 1.36, 1.5, green, 'flrtu'); }
  const hang = (x, w, d, y, up) => { block(S, x, 0, w, d, y, y + 0.2, red, 'flrtu'); for (const q of [-0.45, 0, 0.45]) { const X = x + q * w; for (const t of [-1, 1]) N.face([[X, up, 0.02], [X, up + 0.06, 0.02], [X, y + 0.24, d - 0.1], [X, y + 0.18, d - 0.1]], red, { out: [t, 0, 0] }); block(N, X, 0, 0.16, 0.05, up - 0.06, up + 0.12, red, 'f'); } }; hang(16.6, 2.4, 1.6, 1.42, 2.35); hang(-4.4, 2, 1.1, 2.3, 3.2);
  quad(S, -5.1, -4, -0.3, 2.15, dark, 0.03); quad(S, -9.4, -7.5, -0.3, 2.2, unit, 0.03); quad(S, -11.7, -10.8, -0.3, 2.1, dark, 0.03); pane(S, -0.95, 1.5, 0, 0.9, 0.42, glass);
  block(S, 14.4, 0, 6.4, 1.7, -3, -0.95, stone, 'flrt'); block(S, 17.95, 0, 0.7, 1.7, -3, -1.12, stone, 'flrt'); for (const h of [0.45, 0.9]) rail(N, [11.4, -0.95, 1.6], [17.4, -0.95, 1.6], red, { h, t: 0.05, n: h > 0.5 ? 5 : 1 }); // landing and rail
  for (const z of [1.7, 2.1]) rail(N, [-4.6, -0.7, z], [3.5, -0.85, z], yellow, { h: 0.75, t: 0.1, n: z > 2 ? 6 : 1 });
  { const e = f.at(-12, 3.3, 90), n = e.near; quad(e, -0.9, 1.2, -0.3, 2.45, stuff(k, '#f6f6f4'), 0.04); for (let i = 1; i < 4; i++) block(n, 0.15, 0.04, 2.1, 0.01, -0.3 + i * 0.69, -0.27 + i * 0.69, unit, 'f'); block(n, -1.78, 0, 0.09, 0.09, -0.5, 3.3, dark, 'flr'); }
  for (const [x, z, w, d, y0, y1] of [[10.2, -0.1, 2.1, 1.1, 2.8, 4.1], [-2.6, 0.1, 1.7, 1.3, 3.8, 4.9]]) f.box(x, z, w, d, y0, y1, unit, { plain: true });
  for (const [a, b, y] of [[[11.8, 1.6], [8.6, 1.6], 2.8], [[7.6, 1.6], [5, 1.6], 2.8], [[-1.2, 1.6], [-4, 1.6], 3.8]]) rail(f.near, [a[0], y, a[1]], [b[0], y, b[1]], yellow, { h: 0.95, t: 0.06, n: 2 });
}

export function build(k) { rose(k); garage(k); row(k); ashmun(k); }
