// 18 High (Newman Architects, 2021) at Crown and High Street, and in its first brick bay MOTW Coffee & Pastries, open since January 2024. Seven storeys:
// brick bays that step forward, between them bays of dark metal boarding; in every bay two windows on light grey panels either side of a dark strip.
// Widths and heights are off a photograph of June 2021, fitted to the laser's outline, and the shop's off one of August 2024.
import { offset } from '../landmark-kit.js';
import { signedArea } from '../util.js';
import { ledge, pane, slab, stuff } from './arts-parts.js';
import { SHAPES } from './sign-shapes.js';
import { PLAIN, sign } from './signs.js';

export const name = 'MOTW and 18 High', replaces = ['w962453208'];
// The block's own wing on High Street stays as measured, in the block's dark boarding; what its two long sides are like hangs before them (at the end of the courtyard)
export const styles = { w962453207: ['concrete', { wall: '#555a62', mat: 'plain', trim: '#30323a', glass: '#4a5763', roof: '#7d7e80', win: { type: 'punched', w: 2.2, h: 1.87, sp: 3.5, sill: 0.555 }, floorH: 3.305, cornice: { h: 0.28, col: '#33353d' } }] };

const TOP = 26.1, HIGH = 26.75, ROOF = 25.2, P = 3.305, FL = i => 5.56 + i * P, SILL = 0.555, HEAD = 2.425, LINE = i => i ? FL(i) : 5.03; // storeys 2 to 7 are i = 0 to 5; the lowest windows stand a little lower, and the joint under them (LINE) lower still. HIGH: the brick end on High Street
const RING = [[4.9, 10.8], [4.9, 12], [-6.1, 12], [-6.1, 10.5], [-12.5, 10.5], [-12.5, 11.75], [-23.8, 11.75], [-23.8, 10.2], [-31.1, 10.2], [-31.1, 7.5], [-34.5, 7.5], [-34.5, -9.3], [-30.8, -9.3], [-30.8, -10.8], [-23.2, -10.8], [-23.2, -12], [-12.5, -12], [-12.5, -10.5], [-5.8, -10.5],
  [-5.8, -11.75], [5.5, -11.75], [5.5, -10.2], [11.9, -10.2], [11.9, -11.5], [23.2, -11.5], [23.2, -10], [30.5, -10], [30.5, -1.1], [34.5, -1.1], [34.5, 10.8]];
// The bays along Crown Street from the High Street corner: where each starts (x, z), how wide it is, brick or boarding, its windows [from, to, mullion]
const PAIR = [[1.5, 5.08, 2.42], [6.22, 9.8, 8.88]], CROWN = [[30.5, -10, 7.3, 0, [[0.75, 3.48, 2.77], [4.38, 7.11, 5.04]]], [23.2, -11.5, 11.3, 1, PAIR], [11.9, -10.2, 6.4, 0, [[0.16, 2.05, 1.45], [3.37, 6.24, 3.92]]], [5.5, -11.75, 11.3, 1, PAIR],
  [-5.8, -10.5, 6.7, 0, [[0.2, 2.05, 1.45], [3.37, 6.5, 4]]], [-12.5, -12, 10.7, 1, [[1.45, 4.75, 2.3], [5.95, 9.25, 8.4]]], [-23.2, -10.8, 7.6, 0, [[0.2, 2.05, 1.45], [3.4, 6.7, 4.15]]], [-30.8, -9.3, 3.7, 0, []]];
// The same along the courtyard, and the tall openings in its brick ground floor [from, to]; FOOT: where the boarding over it begins
const COURT = [[-34.5, 7.5, 3.4, 0, [], []], [-31.1, 10.2, 7.3, 0, [[0.5, 3.67, 3.1], [5.03, 7.09, 5.82]], [[1.42, 2.52], [5.05, 6.15]]], [-23.8, 11.75, 11.3, 1, PAIR, [[2.68, 3.82], [7.58, 8.7]]], [-12.5, 10.5, 6.4, 0, [[0.16, 3.03, 2.48], [4.35, 6.24, 4.95]], [[1.05, 2.15], [4.42, 5.52]]],
  [-6.1, 12, 11, 1, [[1.4, 4.95, 2.3], [6.05, 9.6, 8.7]], [[2.61, 3.72], [7.38, 8.47]]], [4.9, 10.8, 7, 0, [[0.16, 3.3, 2.7], [4.4, 6.6, 5]], []]], FOOT = 4.17;

// The sides of a sign's letters, drawn out `deep` to the back from its face at z: the outlines of its drawing, but for what faces up and what lies inside `hub`, a disc [x, y, r]
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function sides(f, id, x, y, z, deep, s, [hx, hy, hr]) {
  const S = SHAPES[id], m = S.g / 1000, inner = p => Math.hypot(p[0] - hx, p[1] - hy) < hr; if (PLAIN && !S.cleared) return;
  for (const [, told] of S.parts) {
    const v = []; let u = 0, b = 0; for (const c of told) { const d = B64.indexOf(c); u |= (d & 31) << b; if (d & 32) b += 5; else { v.push(u & 1 ? -(u + 1) / 2 : u / 2); u = b = 0; } } // (tools/signs.py: text)
    for (let i = 0, X = 0, Y = 0; i < v.length;) for (let e = 0, rings = v[i++]; e < rings; e++) {
      let P = Array.from({ length: v[i++] }, () => [(X += v[i++]) * m, (Y += v[i++]) * m]), kept = false; const t = signedArea(P) < 0 === e > 0 ? 1 : -1;
      P = P.filter((p, j) => { const a = P.at(j - 1), b = P[(j + 1) % P.length], ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1]; return kept = !kept || ux * vx + uy * vy < 0.85 * Math.hypot(ux, uy) * Math.hypot(vx, vy); }); // (round bends in half as many steps: it is behind the face)
      P.forEach((p, j) => { const q = P[(j + 1) % P.length], ox = (q[1] - p[1]) * t, oy = (p[0] - q[0]) * t; if (oy < Math.hypot(ox, oy) * 0.5 && !(inner(p) && inner(q))) f.face([[x + p[0], y + p[1], z], [x + q[0], y + q[1], z], [x + q[0], y + q[1], z - deep], [x + p[0], y + p[1], z - deep]], s, { out: [ox, oy, 0] }); });
    }
  }
}
// Flat strokes w wide along runs of points on a frame's wall at depth z
const strokes = (f, runs, z, w, s, flags = f.k.F.PLAIN) => { for (const r of runs) for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / L * w / 2, d = (b[1] - a[1]) / L * w / 2; f.face([[a[0] - c + d, a[1] - d - c, z], [b[0] + c + d, b[1] + d - c, z], [b[0] + c - d, b[1] + d + c, z], [a[0] - c - d, a[1] - d + c, z]], s, { flags, out: [0, 0, 1] }); } };
const disc = (x, y, r, n) => Array.from({ length: n }, (_, i) => [x + r * Math.sin((i + 0.5) / n * 2 * Math.PI), y + r * Math.cos((i + 0.5) / n * 2 * Math.PI)]);
// The neon lettering in the window, each letter in a box one wide and one high
const OPEN = [[[[0.25, 0], [0.75, 0], [1, 0.25], [1, 0.75], [0.75, 1], [0.25, 1], [0, 0.75], [0, 0.25], [0.25, 0]]], [[[0, 0], [0, 1], [0.75, 1], [1, 0.87], [1, 0.58], [0.75, 0.45], [0, 0.45]]], [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.52], [0.85, 0.52]]], [[[0, 0], [0, 1], [1, 0], [1, 1]]]];

export function build(k) {
  k.home(-369.07, 419.9); const f = k.at(-369.07, 419.90, -28.08, 0.6), T = { flags: k.F.TRIM }, up = { flags: k.F.TRIM, out: [0, 1, 0] }, down = { out: [0, -1, 0] };
  const none = { win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }, COPING = { cornice: { h: 0.28, col: '#33353d' } };
  const brick = stuff(k, '#9a9187', { mat: 'brick', ...COPING, ...none }), boards = stuff(k, '#555a62', { mat: 'clapboard', ...COPING, ...none }), metal = stuff(k, '#5d5e65'), frame = stuff(k, '#62656f'), roof = stuff(k, '#7d7e80');
  // lot: which windows are lit after dark city.js draws by a style's values, any of them; with these numbers every pane of the shops and the hall is, and warm, and about a third of the flats, whether the graphics chip rounds each step or two at once
  const col = stuff(k, '#a4a5a3', { lot: 41807, trim: '#30323a', glass: '#4a5763', floorH: P, win: { type: 'ribbon', w: 5.1, h: 1.87, sp: 5.4, sill: SILL } }), PANE = { type: 'ribbon', w: 1, h: 3, sp: 3, sill: 0 }, glass = stuff(k, '#62656f', { lot: 2186, glass: '#344349', win: PANE });
  const black = stuff(k, '#2c2b31'), light = stuff(k, '#d9dfd6', { doorCol: '#ffe2b0' }), grey = stuff(k, '#93a0a5'), warm = stuff(k, '#ffc04c', { doorCol: '#ffefc4' }), neon = stuff(k, '#f2f8ff', { doorCol: '#d3ecff' }), globe = stuff(k, '#6d8086', { doorCol: '#ffdf9e' }), wood = stuff(k, '#8d6b4b'), concrete = stuff(k, '#c6c1b6'), shade = stuff(k, '#4b484f'), mint = stuff(k, '#a3bab9');
  // the café's own glass, dark at the counter and with the sky in it above the bar, and its last pane, which has a light wall behind it (all lit after dark with the values as they are)
  const cafe = stuff(k, '#62656f', { glass: '#2c2822', win: PANE }), sky = stuff(k, '#62656f', { glass: '#6c7e88', win: PANE }), pale = stuff(k, '#62656f', { glass: '#a0ad8d', win: PANE });

  // A piece of a wall that the shader paints as part of the whole: TOP high, its storeys counted from `foot`; mid: where the mullion of its one window stands
  const piece = (g, a, b, y0, y1, z, s, { mid = 0, foot = 0, low = 0, top = TOP } = {}) => {
    const N = g.dir([0, 0, 1]), q = g.part; q.face(N[0], N[1], N[2], s, 0, 0, low); const v = (d, y) => { const X = g.pt([d, y, z]); return q.v(X[0], X[1], X[2], 2.7 + mid - d, y - foot, top - foot, 5.4); }, A = v(a, y0), B = v(b, y0), C = v(b, y1), D = v(a, y1); q.facing(A, B, C); q.facing(A, C, D);
  };
  const FRONT = { sides: i => i ? false : null }, OPENED = { under: false }, // (their undersides are drawn here)
    quad = (g, a, b, y0, y1, z, s, o = T) => g.face([[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]], s, { ...o, out: [0, 0, 1] });
  // Storeys 2 to 7 of a bay W wide on a frame whose x runs along it: the windows set back between piers and spandrels. base: where the piers start; y0: where the window field starts, under: ... and the wall below it, if there is one; bare: no light panels under the windows; top: its height
  let lamps = 0;
  const upper = (g, W, s, wins, { base = -1.5, y0 = 4.51, under = y0, R = 0.1, bare = false, top = TOP } = {}) => {
    if (!wins.length) return piece(g, 0, W, base, TOP, 0, s);
    const a = wins[0][0], b = wins.at(-1)[1]; piece(g, 0, a, base, top, 0, s, { top }); piece(g, b, W, base, top, 0, s, { top }); if (under < y0) piece(g, a, b, under, y0, 0, s, { top });
    for (const [x, t] of [[a, 1], [b, -1]]) g.face([[x, y0, 0], [x, y0, -R], [x, FL(5) + HEAD, -R], [x, FL(5) + HEAD, 0]], s, { out: [t, 0, 0] });
    for (let i = 0; i < 6; i++) { const h = i ? FL(i) + HEAD : 7.72, e = i < 5 ? FL(i + 1) + (bare ? SILL : 0) : top; piece(g, a, b, h, e, 0, s, { top }); g.face([[a, h, 0], [b, h, 0], [b, h, -R], [a, h, -R]], s, down); }
    for (const [c, d, mid] of wins) { const m = lamps++ * 5 % 9; piece(g, c, d, y0, 8.2, -R, col, { mid, foot: 5.85 - SILL - P * m }); piece(g, c, d, 8.2, 25.2, -R, col, { mid, foot: FL(0) - P * (m + 1), low: P * (m + 1) + 1 }); } // (counted from another storey each, so that not all of them have their lights on together)
    wins.slice(1).forEach(([c], i) => slab(g, wins[i][1], c, y0, FL(5) + HEAD + 0.1, -R, 0.05, metal, { top: false }));
  };
  // A pane of glass whose own frame, which the shader draws along its edges 5 cm wide, is only `rim` wide: it is told a little more than there is
  const SLIM = 0.0275, glaze = (g, a, b, y0, y1, z, s, rim = SLIM) => {
    const fit = (w, lo, hi) => { const W = Math.max(lo, Math.min(hi, w + 0.1 - 2 * rim)); return [W, 0.05 - rim * (W - 0.1) / (w - 2 * rim)]; }, [W, u] = fit(b - a, 0.77, 2.03), [H, v] = fit(y1 - y0, 1.65, 4.35), U = W / 2 - u;
    g.face([[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]], s, { flags: k.F.ONE, out: [0, 0, 1], uv: [[U, v], [-U, v], [-U, H - v], [U, H - v]].map(p => [...p, H, W]) });
  };
  // A glazed front from x = a to b, foot to 3.49 m, a bar across at the height of the doors: posts at `xs`, a double door between two of them, or a single one, whose posts end under the bar. look(x, y): the glass right of a post
  const shop = (g, a, b, z, xs, door = null, look = () => glass) => {
    const n = g.near, X = [a + SLIM, ...xs, b - SLIM], one = door && door[1] - door[0] < 1.2 ? door : []; quad(g, a, b, -1.5, 3.49, z - 0.04, frame);
    for (const [y0, y1] of [[0.05, 2.485], [2.485, 3.46]]) { const Q = y0 < 1 ? X : X.filter(x => !one.includes(x)); for (let i = 0; i + 1 < Q.length; i++) if (!(door && y0 < 1 && Q[i] >= door[0] - 0.01 && Q[i + 1] <= door[1] + 0.01)) glaze(g, Q[i], Q[i + 1], y0, y1, z, look(Q[i], y0)); }
    X.forEach((x, i) => slab(n, x - SLIM, x + SLIM, -0.4, one.includes(x) ? 2.47 : 3.49, z, 0.06, frame, { top: false, sides: q => q === 2 || q === (i ? i + 1 < X.length ? 2 : 1 : 3) ? false : null })); slab(n, a, b, 2.485 - SLIM, 2.485 + SLIM, z, 0.05, frame, FRONT); slab(n, a, b, -0.4, 0.08, z, 0.05, frame, FRONT); if (!door) return;
    const [c, d] = door, m = (c + d) / 2, y = z + 0.03; for (const [p, q, u, v] of one.length ? [[c, d, c + 0.13, d - 0.13]] : [[c, m, c + 0.13, m - 0.125], [m, d, m + 0.125, d - 0.13]]) { glaze(g, u - 0.01, v + 0.01, 0.28, 2.35, z + 0.01, look(p), 0.01); quad(n, p, u, 0, 2.5, y, frame); quad(n, v, q, 0, 2.5, y, frame); quad(n, u, v, 0, 0.29, y, frame); quad(n, u, v, 2.34, 2.5, y, frame); }
    if (!one.length) quad(n, m - 0.005, m + 0.005, 0.08, 2.46, y + 0.004, black); if (look(c) === glass) for (const x of one.length ? [d - 0.08] : [m - 0.09, m + 0.09]) quad(n, x - 0.014, x + 0.014, 0.8, 1.15, y + 0.04, black);
  };
  const band = (g, a, b, z, d, s = metal) => { quad(g, a, b, 3.49, 4.51, z + d, s); g.face([[a, 3.49, z - 0.04], [b, 3.49, z - 0.04], [b, 3.49, z + d], [a, 3.49, z + d]], s, down); if (s !== black) quad(g.near, a, b, 4.48, 4.51, z + d + 0.015, black); };
  const slit = (g, x) => { pane(g, x, 1, 0, 0.46, 2.85, glass, { proud: 0.02 }); quad(g.near, x - 0.22, x + 0.22, 3.26, 3.31, 0.03, frame); }; // a tall slit of glass in a brick ground floor
  const joints = (n, W, s, to = 5, from = 1) => { for (let q = from; q <= to; q++) quad(n, 0, W, LINE(q) - (s === brick ? 0.065 : 0.13), LINE(q) - 0.01, 0.02, black); }; // at every floor a joint in the bricks or boards
  const vents = (n, x) => { for (let q = 1; q < 7; q++) quad(n, x - 0.06, x + 0.06, FL(q) - 0.4, FL(q) - 0.29, 0.02, black); }; // under every floor a small vent
  const grilles = (n, a, b, z = 0.03, from = 0, to = 5) => { for (let q = from; q <= to; q++) quad(n, a, b, LINE(q) + 0.15, LINE(q) + 0.82, z, black); }; // over every floor a grille
  // The side of a brick bay that stands d forward: the joints go on round the corner; end: beside which end of it (0 or d: where the recess is) a photograph shows a grille and a vent on every floor
  const flank = (h, d, end = null) => { piece(h, 0, d, -1.5, TOP, 0, brick); joints(h, d, brick, 5, 0); if (end !== null) { const c = end ? d - 0.38 : 0.38; vents(h, end ? d - 0.18 : 0.18); grilles(h, c - 0.32, c + 0.32); } };
  // A box of light on a pier, open underneath
  const spot = (g, x, y = 3.77) => { const n = g.near, U = [[x - 0.11, 0], [x + 0.11, 0], [x + 0.11, 0.22], [x - 0.11, 0.22]]; slab(n, x - 0.11, x + 0.11, y, y + 0.24, 0, 0.22, grey, OPENED); n.face(U.map(([u, z]) => [u, y, z]), black, down); n.face(U.map(([u, z]) => [x + (u - x) * 0.5, y - 0.01, 0.06 + z * 0.5]), light, { ...down, flags: k.F.GLOW | k.F.PLAIN }); };

  // ---- Crown Street, from the High Street corner on. Between the brick bays the ground floor is glass from pier to pier
  const FRONTS = [[[0.55, 1.7, 2.85, 4.9, 6.04], [2.85, 4.9]], [[2.48, 4.55, 5.62, 6.68, 8.66], [6.68, 8.66]], [[1.2, 2.5, 3.5, 4.35, 5.4], [4.35, 5.4]], [[2.48, 4.55, 5.62, 6.68, 8.66], [6.68, 8.66]], [[1.4, 2.7, 4.7], [2.7, 4.7]], [[2.4, 4.3, 5.35, 6.35, 8.2], [6.35, 8.2]], [[1.5, 3, 4.5, 6], null], null];
  CROWN.forEach(([x, z, W, b, wins], i) => {
    const g = f.at(x, z, 180), n = g.near, s = b ? brick : boards; upper(g, W, s, wins, b ? {} : { base: i < 7 ? 4.51 : -1.5 }); if (!FRONTS[i]) return;
    const [a, e] = b ? [wins[0][0], wins[1][1]] : [0, W], F = b ? -0.16 : i ? -0.2 : -0.06; shop(g, i ? a : -F, e, F, ...FRONTS[i], i === 1 ? (x, y) => x > 8.6 ? pale : y > 2 ? sky : cafe : undefined); band(g, a, e, F, b ? 0.14 : -F, i ? metal : black); for (const [c, d] of wins) quad(n, c, d, 5.115, 5.155, -0.085, black); // the joint in the light panels
    joints(n, W, s); if (!b) { if (i) { grilles(g, wins[0][1] + 0.2, wins[0][1] + 0.8, 0); vents(g, W - 0.55); } return; } // between the windows a grille on every floor, a vent at the end
    for (const o of [-1.15, -0.75, 0.75, 1.15]) for (let q = 0; q < 6; q++) quad(n, W / 2 + o - 0.055, W / 2 + o + 0.055, FL(q) + HEAD + 0.5, FL(q) + HEAD + 0.62, 0.02, black); // four small vents over each floor's windows
    for (const [c, d] of [[0, a], [e, W]]) quad(n, c, d, 4.965, 5.025, 0.02, black);
    for (const [u, t] of [[a, 1], [e, -1]]) { g.face([[u, -1.5, 0], [u, -1.5, F - 0.04], [u, 4.51, F - 0.04], [u, 4.51, 0]], brick, { out: [t, 0, 0] }); spot(g, t < 0 ? W - 0.76 : 0.76); }
    const j = [CROWN[i - 1], CROWN[i + 1]].map(q => q[1] - z); for (const [u, d, t] of [[0, j[0], -90], [W, j[1], 90]]) { const h = g.at(u, t < 0 ? -d : 0, t); flank(h, d, t < 0 ? 0 : null); piece(h, t < 0 ? F - 0.04 : d, t < 0 ? 0 : d - F + 0.04, -1.5, 3.49, 0, brick); } // its two sides, on to the glass that stands further back beside it; the one towards High Street has the grilles
    ledge(n, a - 0.75, e + 0.75, 7.72, 7.84, 0, 0.3, metal, OPENED);
  });

  // ---- MOTW, the first brick bay: x along it from its High Street corner. The glass is at z = G, the dark band over it at B
  { const g = f.at(23.2, -11.5, 180), n = g.near, G = -0.16, B = -0.02, I = G + 0.03, glow = k.F.GLOW | k.F.PLAIN, m = 7.67; // I: what stands behind the glass is drawn flat, just before it
    // the disc and the white letters with black sides on their black rail, under it its brackets
    sign(g, 'motw-band', 5.605, 3.82, 0.17); sides(n, 'motw-band', 5.605, 3.82, 0.17, 0.095, black, [-1.87, 0.252, 0.232]);
    ledge(n, 3.55, 7.58, 3.76, 3.81, B, 0.17, black, OPENED); quad(n, 3.6, 7.53, 3.62, 3.76, B + 0.008, shade); // (the shade under it)
    for (const x of [3.62, 4.95, 6.25, 7.5]) slab(n, x - 0.012, x + 0.012, 3.69, 3.76, B, 0.06, black); for (const x of [3.63, 7.55]) quad(n, x - 0.004, x + 0.004, 3.49, 4.48, B + 0.004, black);
    // the camera at the band's end
    { const c = n.at(9.5, B, 40); c.box(0, 0.085, 0.07, 0.15, 3.85, 3.92, light, { plain: true, under: light }); c.face(disc(0, 3.885, 0.026, 6).map(([x, y]) => [x, y, 0.166]), black, { out: [0, 0, 1] }); }
    // the doors: a disc and the shop's name on either leaf, bowed handles, a lock
    for (const t of [-1, 1]) { sign(g, 'motw-door', m + t * 0.475, 1.06, G + 0.03);
      const P = [[0.03, 1.14, 0.03], [0.11, 1.14, 0.1], [0.11, 0.82, 0.1], [0.03, 0.82, 0.03]].map(([x, y, z]) => [m + t * x, y, G + z]), r = 0.011;
      for (let i = 0; i < 3; i++) { const a = P[i], b = P[i + 1], e = i === 1 ? [r, 0] : [0, r]; for (const q of [-1, 1]) n.face([[a[0] + e[0] * q, a[1] + e[1] * q, a[2]], [b[0] + e[0] * q, b[1] + e[1] * q, b[2]], [b[0] + e[0] * q, b[1] + e[1] * q, b[2] + 0.022], [a[0] + e[0] * q, a[1] + e[1] * q, a[2] + 0.022]], black, { out: [e[0] * q, e[1] * q, 0] }); n.face([[a[0] - e[0], a[1] - e[1], a[2] + 0.022], [b[0] - e[0], b[1] - e[1], b[2] + 0.022], [b[0] + e[0], b[1] + e[1], b[2] + 0.022], [a[0] + e[0], a[1] + e[1], a[2] + 0.022]], black, { out: [0, 0, 1] }); } }
    n.face(disc(m + 0.035, 1.06, 0.02, 6).map(p => [...p, G + 0.036]), light, { out: [0, 0, 1] });
    // behind the glass: the white counter along the window with its stools, globes of clear glass on cords, small bulbs farther in, and in the pane before the doors OPEN in neon on two strings over the menu
    for (const [a, b] of [[1.6, 2.45], [2.58, 4.52], [4.58, 5.52]]) quad(n, a, b, 1.01, 1.17, I, light);
    for (const x of [2.91, 3.43, 3.96, 4.5]) { strokes(n, [[[x - 0.115, 0.8], [x - 0.18, 0.08]], [[x + 0.115, 0.8], [x + 0.18, 0.08]], [[x - 0.16, 0.36], [x + 0.16, 0.36]]], I - 0.004, 0.03, frame); quad(n, x - 0.15, x + 0.15, 0.8, 0.835, I, wood); }
    for (const x of [2.13, 3.01, 3.9, 4.76]) { quad(n, x - 0.004, x + 0.004, 2.12, 3.45, I - 0.004, frame); n.face(disc(x, 2.03, 0.1, 10).map(p => [...p, I - 0.004]), globe, { flags: glow, out: [0, 0, 1] }); n.face([[x, 1.98, I], [x + 0.028, 2.03, I], [x, 2.09, I], [x - 0.028, 2.03, I]], warm, { flags: glow, out: [0, 0, 1] }); }
    for (const [x, y] of [[2.6, 2.89], [3.97, 2.89], [5.43, 2.89], [3.15, 2.4], [4, 2.39], [4.9, 2.39], [5.76, 2.39], [6.35, 2.33], [3.4, 2.18], [5.3, 2.18], [6.86, 2.93], [7.3, 2.62]]) n.face([[x, y - 0.03, I], [x + 0.016, y, I], [x, y + 0.03, I], [x - 0.016, y, I]], warm, { flags: glow, out: [0, 0, 1] });
    OPEN.forEach((L, i) => strokes(n, L.map(r => r.map(([u, v]) => [5.83 + i * 0.125 + u * 0.09, 1.95 + v * 0.135])), I, 0.02, neon, glow)); strokes(n, [[[5.83, 2.12], [6.02, 2.46]], [[6.28, 2.12], [6.09, 2.46]]], I - 0.002, 0.007, grey);
    quad(n, 6.03, 6.27, 1.38, 1.67, I, light); quad(n, 6.045, 6.255, 1.395, 1.655, I + 0.004, black); for (let y = 1.43; y < 1.63; y += 0.035) quad(n, 6.07, 6.23, y, y + 0.012, I + 0.008, light); for (const y of [1.45, 1.555]) { quad(n, 6.3, 6.55, y, y + 0.085, I, light); quad(n, 6.308, 6.542, y + 0.008, y + 0.077, I + 0.004, black); }
  }

  // ---- its neighbours' names: the flats' own over the lobby, and Club Pilates over the doors of the second brick bay
  sign(f.at(30.5, -10, 180), 'eighteen-high', 3.65, 3.755, 0.03, { scale: 0.95 });
  { const g = f.at(5.5, -11.75, 180); sign(g, 'club-pilates', 7.76, 3.72, 0.06); sides(g.near, 'club-pilates', 7.76, 3.72, 0.06, 0.1, black, [-0.299, 0.265, 0.25]);
    const n = g.near, z = -0.13; for (const [a, b] of [[5.66, 6.64], [8.7, 9.76]]) quad(n, a, b, 0.95, 1.18, z, grey); }

  // ---- the sidewalk: pale slabs from the kerb up to the glass, the joints of the surveyed walk carried on
  f.pave([[-30.9, -12.95], [37.2, -12.95], [37.2, -2.4], [28, -2.4], [28, -8.5], [-30.9, -8.5]], '#cdc6b8'); for (let x = -30.46; x < 25; x += 3) f.pave([[x - 0.025, -12.72], [x + 0.025, -12.72], [x + 0.025, -9], [x - 0.025, -9]], 'rgba(96,88,74,0.3)');

  { const g = f.at(-30.8, -10.8, 270); piece(g, 0, 1.5, 3.49, TOP, 0, boards); piece(g, 0.14, 1.5, -1.5, 3.49, 0, boards); piece(f.at(-34.5, -9.3, 270), 0, 16.8, -1.5, TOP, 0, boards); } // the far end

  // ---- High Street: the lobby's glass corner, and the brick end that stands forward beside it
  { const g = f.at(30.5, -1.1, 90), h = f.at(34.5, -1.1, 180), e = f.at(34.5, 10.8, 90);
    upper(g, 8.9, boards, [[3.57, 5.63, 5.18]], { base: 4.51 }); piece(g, 0, 1.86, -1.5, 3.49, 0, brick); shop(g, 1.86, 8.84, -0.06, [3.2, 4.4, 5.5, 6.4, 7.3, 8.15], [6.4, 7.3]); band(g, 0, 8.9, -0.06, 0.06, black);
    f.near.box(30.442, -9.942, 0.12, 0.12, -0.4, 3.49, frame, { plain: true, top: false, sides: i => i === 1 || i === 2 ? null : false }); for (const [q, a, b] of [[g, 0, 8.96], [f.at(30.5, -10, 180), -0.06, 7.3]]) ledge(q.near, a, b, 4.33, 4.5, 0, 0.06, metal, { ...OPENED, ...FRONT }); // the post at the glass corner, and the strip of metal over the black band
    upper(h, 4, brick, [[0.66, 2.98, 1.3]], { y0: 5.28, under: -1.5, top: HIGH }); slit(h, 1.86);
    [[0, 4.2, 2.1, 3.6, 3], [4.2, 7.2, 4.95, 6.45, 5.85], [7.2, 11.9, 8.05, 10.15, 9.4]].forEach(([a, b, c, d, m], i) => { upper(e.at(a, 0), b - a, brick, [[c - a, d - a, m - a]], { y0: i < 2 ? 5.85 : 5.28, under: -1.5, bare: i < 2, top: HIGH }); }); for (const x of [2.95, 6.1, 9.37]) slit(e, x);
    joints(g.near, 8.9, boards); joints(h.near, 4, brick, 5, 0); joints(e.near, 11.9, brick, 6, 0); // vents under the joints, and grilles in the corner
    for (const [w, D] of [[g, [0.5, 0.9, 1.3]], [e, [1.1, 4.3, 7.3]]]) for (const x of D) vents(w.near, x); grilles(g, 0.06, 0.66);
    f.box(34.5, -2.4, 5.1, 0.3, -1.5, 0.24, concrete, { plain: true, roof: concrete }); } // the low wall of the planting bed

  // ---- the courtyard side. Its ground floor is brick, with tall openings down to the terrace: a light panel, below it glass with a bar across
  COURT.forEach(([x, z, W, b, wins, tall], i) => { const g = f.at(x, z), s = b ? brick : boards, R = 0.12, y = 0.1, Y = b ? 5 : FOOT; let q = b ? wins[0][0] : 0;
    upper(g, W, s, wins, { base: b ? -1.5 : FOOT, y0: 5, under: Y }); if (tall.length || wins.length) joints(g.near, W, s, 5, b ? 0 : 1);
    for (const [a, c] of tall) {
      piece(g, q, a, -1.5, Y, 0, brick); piece(g, a, c, -1.5, y, 0, brick); if (b) piece(g, a, c, FOOT, Y, 0, brick); q = c; for (const [u, t] of [[a, 1], [c, -1]]) g.face([[u, y, 0], [u, y, -R], [u, FOOT, -R], [u, FOOT, 0]], brick, { out: [t, 0, 0] }); for (const [v, w, o] of [[y, metal, up], [FOOT, s, down]]) g.face([[a, v, 0], [c, v, 0], [c, v, -R], [a, v, -R]], w, o);
      quad(g, a, c, 3.4, FOOT, -R, col, { flags: k.F.PLAIN }); for (const [v, w] of [[y, 2.3], [2.3, 3.4]]) pane(g, (a + c) / 2, v, -R, c - a, w - v, glass, { proud: 0 }); }
    piece(g, q, b ? wins[1][1] : W, -1.5, Y, 0, brick); if (b) for (const x of [0.75, W - 0.75]) spot(g, x); else if (tall.length) grilles(g, wins[0][1] + 0.35, wins[0][1] + 0.95, 0);
    for (const [u, p, t] of [[0, COURT[i - 1], -90], [W, COURT[i + 1], 90]]) { const d = p ? z - p[1] : 0; if (d < 0.01) continue; const h = g.at(u, t < 0 ? -d : 0, t); if (b) flank(h, d, t < 0 ? 0 : d); else { piece(h, 0, d, FOOT, TOP, 0, s); piece(h, 0, d, -1.5, FOOT, 0, brick); } } });
  // over the roof terrace of the wing: boards at the stair house, brick with two openings beyond it, and beside the wing down to the ground
  { const g = f.at(11.9, 10.8), n = f.near.at(32.8, 10.8); piece(g, 0, 6.6, 20, TOP, 0, boards); piece(g, 6.6, 20.9, 20, TOP, 0, brick); piece(g, 20.9, 22.6, -1.5, TOP, 0, brick); joints(n, 1.7, brick, 6, 0); for (const [x, w] of [[10.6, 1.6], [14.4, 3.8]]) pane(g, x, 22.05, 0, w, 2.05, glass, { proud: 0.03, cols: w > 2 ? 3 : 1 }); }

  // ---- the wing: a hand before its courtyard wall, and mirrored before the one on High Street, four windows a storey in boards and one in a brick end, over two storeys of glass
  for (const t of [1, -1]) {
    const g = f.at(t > 0 ? 11.82 : 33.06, 10.8, 180 + 90 * t), H = 22.3, L = 20.37, foot = t > 0 ? 1 : 0.7, wall = (a, b, y0, y1, s) => piece(g, t * a, t * b, y0, y1, 0.08, s, { top: H });
    for (const [s, a, b, c, d, y] of [[boards, 0, 1.5, 12.85, 14.1, 7.76], [brick, 14.1, 14.9, 17.8, L, -1.5]]) { wall(a, b, y, H, s); wall(c, d, y, H, s); wall(b, c, y, FL(1), s); for (let i = 1; i < 5; i++) wall(b, c, FL(i) + HEAD - 0.1, i < 4 ? FL(i + 1) : H, s); }
    wall(6.95, 7.4, FL(1), 21.2, boards); for (const [a, b, mid] of [[1.4, 3.05, 2], [4.3, 7.05, 6.2], [7.3, 10.05, 8.1], [11.3, 12.95, 12.35], [16, 17.9, 17.15]]) { const m = lamps++ * 5 % 9; piece(g, t * a, t * b, FL(1), 22, 0, col, { mid: t * mid, foot: FL(0) - P * (m + 1), low: P * (m + 1) + 1 }); }
    for (const [a, b] of [[3.05, 4.3], [10.05, 11.3], [14.8, 16]]) { quad(g, t * a, t * b, FL(1), 21.25, 0, metal); grilles(g.near, t * (a + b) / 2 - 0.32, t * (a + b) / 2 + 0.32, 0.03, 1, 4); }
    quad(g, 0, t * 14.1, -1.5, foot, 0.08, t > 0 ? concrete : brick); quad(g, 0, t * 14.1, foot, 7.8, -0.04, mint); for (const [a, b, cols] of t > 0 ? [[1.2, 7, 5], [7.6, 12.25, 4], [12.75, 14.1, 1]] : [[0, 14.1, 11]]) for (const [y, q] of [[foot, 4.2], [5, 7.85]]) pane(g, t * (a + b) / 2, y, 0.04, b - a, q - y, glass, { cols, proud: 0 });
    for (let i = 1; i < 6; i++) quad(g.near, t * 14.1, t * L, FL(i) - 0.065, FL(i) - 0.01, 0.1, black);
    g.face([[t * L, -1.5, 0.08], [t * L, -1.5, -0.1], [t * L, H, -0.1], [t * L, H, 0.08]], brick, { out: [t, 0, 0] }); g.face([[0, H, 0.08], [t * L, H, 0.08], [t * L, H, -0.1], [0, H, -0.1]], metal, up);
  }

  // ---- the roof behind its parapet, and the stair and lift house on it
  f.cap(RING, ROOF, roof); const IN = offset(RING, -0.3).reverse(), n = RING.length; // (offset turned it round)
  for (let i = 0; i < n; i++) { const a = RING[i], b = RING[(i + 1) % n], c = IN[i], d = IN[(i + 1) % n], h = i === 27 || i === 28 ? HIGH : TOP; f.face([[a[0], h, a[1]], [b[0], h, b[1]], [d[0], h, d[1]], [c[0], h, c[1]]], metal, up); f.face([[c[0], ROOF, c[1]], [d[0], ROOF, d[1]], [d[0], h, d[1]], [c[0], h, c[1]]], metal, { ...T, out: [a[1] - b[1], 0, b[0] - a[0]] }); }
  for (const [i, x, z] of [[27, -1, 0], [29, 0, 1]]) { const [a, b] = [RING[i], IN[i]]; f.face([[a[0], TOP, a[1]], [b[0], TOP, b[1]], [b[0], HIGH, b[1]], [a[0], HIGH, a[1]]], metal, { ...T, out: [x, 0, z] }); } // (the two ends of the higher piece)
  f.box(15.2, 7.23, 6.6, 7.1, ROOF, 28, boards, { plain: true, roof });
}
