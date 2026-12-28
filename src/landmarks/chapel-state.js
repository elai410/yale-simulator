// The south side of Chapel Street from Orange Street east to State Street, west to east: the white tile corner, the tan shop with a black front, Schulte United (788), 786 and Loft's Candies (784), the white
// building with a curved top and its white neighbour, the brown one with arches, two narrow fronts, and the corner of State Street. Outlines and heights from the scan, fronts off street photographs of 2020 to
// 2025; names only where a photograph of 2024 or later shows them, else the band is left blank. Side and back walls that no photograph shows are left plain.
// (The scan's footprints do not end where the fronts do: w224137642 is the tan shop, w224137657 Schulte United, w224137655 both 784 and 786, w224137662 the brown building.)
import { rect } from '../landmark-kit.js';
import { hood, ledge, mould, pane, plate, ribbon, slab, stuff, text } from './arts-parts.js';

export const name = 'Chapel Street shops by State Street';
const X0 = 304, Z0 = 612, DEG = 151, C = Math.cos(DEG * Math.PI / 180), S = Math.sin(DEG * Math.PI / 180); // the row's own frame: +x west, +z to the street
const TILE = '#e9e5de', TAN = '#bfa88a', CREAM = '#d8cbab', CONCRETE = '#b9b4a8', BRICK = '#a8604c', BROWN = '#96584a', RED = '#9b4f42', STONE = '#c9c6bd';
const plainly = (wall, o = {}) => ['georgian', { base: null, cornice: null, eave: 0, parapet: 0, door: 0, ground: 'same', win: { type: 'none' }, roofMat: 'flat', roof: '#77736c', wall, trim: wall, ...o }];
export const styles = {
  w224137661: plainly(TILE, { back: { wall: BRICK, trim: BRICK } }), w224137642: plainly(TAN), w224137657: plainly(CREAM), w224137655: plainly(CONCRETE), w224137656: plainly(BRICK),
  w224137635: plainly(BRICK), w224137662: plainly(BROWN), w224137641: plainly(RED, { roof: '#8d9391' }), w224137664: plainly(RED),
};
export const cuts = [rect(21, 11, 74, 1.6).map(([x, z]) => [X0 + x * C + z * S, Z0 - x * S + z * C])]; // the scan's thin parapets along the street, which the fronts below replace

const OUT = [0, 0, 1];
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, flat = (c, o) => stuff(k, c, o), brick = c => stuff(k, c, { mat: 'brick' }), glazed = c => ribbon(k, c, '#414c55', 2, 1.4);
  const tar = flat('#77736c'), black = flat('#303234'), pale = flat('#f0ede5'), blackG = glazed('#2b2e30'), brownG = glazed('#4b4440'), stone = flat(STONE), copper = flat('#7fa899');
  const quad = (g, x0, x1, y0, y1, z, s) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { ...T, out: OUT }), row = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const land = (x, z) => { const p = R.pt([x, 0, z]); return k.ground(p[0], p[2]) - R.y; };
  const shop = (g, x0, x1, y0, y1, z, s = blackG, cols = Math.max(1, Math.round((x1 - x0) / 1.4))) => pane(g, (x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, s, { cols, proud: 0 });
  const sash = (g, x, y, w, h, z, trim, s, m = 0.05) => { quad(g, x - w / 2 - m, x + w / 2 + m, y - m, y + h + m, z, trim); pane(g, x, y, z + 0.015, w, h, s, { rows: 2, proud: 0 }); }; // two panes, one over the other
  const door = (g, x, w, h, z, s, leaves = 1) => { const v = w / leaves; quad(g, x - w / 2, x + w / 2, -0.3, h, z, s); for (let i = 0; i < leaves; i++) pane(g, x - w / 2 + v * (i + 0.5), 0.45, z + 0.02, v - 0.24, h - 0.65, blackG, { proud: 0 }); };
  const disc = (g, x, y, r, z, s, n = 16) => g.face(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI), z]), s, { ...T, out: OUT });
  const awning = (g, x0, x1, y0, y1, y2, d, s, top = s) => { ledge(g, x0, x1, y0, y1, 0, d, s, T); g.face([[x0, y2, 0], [x1, y2, 0], [x1, y1, d], [x0, y1, d]], top, { ...T, out: [0, 1, 1] }); for (const [x, t] of [[x0, -1], [x1, 1]]) g.face([[x, y1, 0], [x, y1, d], [x, y2, 0]], top, { ...T, out: [t, 0, 0] }); }; // a front board under a sloping top
  const lamps = (g, xs, y) => { for (const x of xs) { slab(g.near, x - 0.03, x + 0.03, y + 0.16, y + 0.22, 0, 0.5, black, T); g.near.lathe(x, 0.5, [[0.15, y - 0.14], [0.05, y + 0.2]], black, { n: 6, flags: F.TRIM }); } };
  // A skin from the shop's lintel (y = S) up to H over the measured wall at z0, which stays behind it as the back of the shop. Returned: a frame in the middle of the front, y = 0 at the pavement; half its width; the depth of the shop's glass.
  const front = (x0, x1, z0, S, H, wall, back = black) => { const m = (x0 + x1) / 2, h = (x1 - x0) / 2, z = z0 + 0.35, g = R.at(m, z, 0, land(m, z + 0.8)); g.box(0, -0.4, 2 * h, 0.8, S, H, wall, { ...PL, roof: tar }); quad(g, -h, h, -1, S, -0.32, back); return [g, h, -0.3]; };
  const pier = (g, x0, x1, y1, b, s, d = 0) => slab(g, x0, x1, -1, y1, b, d - b, s, PL);
  const belt = (g, h, P, s, d = 0.35) => mould(g, [[-h, -d], [-h, 0], [h, 0], [h, -d]], P, s);
  const R = k.at(X0, Z0, DEG, -5.6);
  tile(); tan(); schulte(); concrete(); lofts(); curved(); white(); arches(); stoneMiddle(); lowOne(); corner();

  // ================================================================ The corner of Orange Street: white tile, two floors of wide windows in grey metal
  function tile() {
    k.home(258, 590); const wall = flat(TILE), line = flat('#c4beb4'), grey = flat('#a2a5a9'), greyG = glazed('#a2a5a9'), base = flat('#2f3533'), x0 = 48, x1 = 57.4, z0 = 11.65, [g, h, b] = front(x0, x1, z0, 4.3, 12.65, wall), n = g.near;
    for (const [y, H, top] of [[5.8, 2.55, 0.62], [9.95, 1.85, 0.5]]) { quad(g, -3.9, 3.9, y, y + H, 0.02, grey); for (const [a, c, p] of [[-3.8, -2.6, 1], [-2.25, 2.25, 3], [2.6, 3.8, 1]]) { shop(g, a, c, y + 0.08, y + H - top - 0.16, 0.04, greyG, p); shop(g, a, c, y + H - top, y + H - 0.06, 0.04, greyG, p); } slab(n, -4, 4, y - 0.16, y, 0, 0.12, wall, T); }
    for (const t of [-1, 1]) g.face([[t * 3.92, 8.37, 0.05], ...Array.from({ length: 5 }, (_, i) => { const a = i / 4 * Math.PI / 2; return [t * (3.42 + 0.5 * Math.sin(a)), 7.87 + 0.5 * Math.cos(a), 0.05]; })], wall, { ...T, out: OUT }); // the second floor's rounded corners
    quad(n, -3.9, 3.9, 4.6, 5.4, 0.01, line); for (const x of row(-3.8, 3.8, 34)) quad(n, x - 0.07, x + 0.07, 4.66, 5.34, 0.025, wall);
    for (const [a, c] of [[-3.9, -0.65], [-0.45, 0.45], [0.65, 3.9]]) { quad(n, a, c, 8.7, 9.3, 0.01, line); quad(n, a + 0.05, c - 0.05, 8.75, 9.25, 0.02, wall); const N = Math.round((c - a) / 0.42), w = (c - a - 0.1) / N; for (let i = 0; i < N; i++) for (const t of [-1, 1]) { const p = a + 0.05 + (i + (t < 0)) * w, q = p + t * w; n.face([[p - 0.02, 8.75, 0.03], [p + 0.02, 8.75, 0.03], [q + 0.02, 9.25, 0.03], [q - 0.02, 9.25, 0.03]], line, { ...T, out: OUT }); } }
    // what goes round the corner into Orange Street: the belt, the coping and the black foot
    const L = [[-h, 0], [h, 0], [h, -25.6]]; g.box(h - 0.2, -12.955, 0.4, 25.29, -1.5, 12.65, wall, { ...PL, roof: tar }); mould(g, L, [[0, 9.45], [0.16, 9.55], [0.16, 9.72], [0, 9.8]], wall); mould(g, L, [[0, 12.3], [0.12, 12.38], [0.12, 12.65], [0, 12.65]], wall); g.at(h, -12.8, 90).box(0, 0.04, 25.6, 0.08, -1.2, 1.45, base, { ...PL, roof: base });
    for (const x of [-h + 0.35, h - 0.35]) g.box(x, -0.3, 0.7, 0.75, 12.65, 13.15, wall, { ...PL, roof: wall });
    for (const t of [-1, 1]) { pier(g, t * (h - 0.35) - 0.35, t * (h - 0.35) + 0.35, 4.3, b, wall); slab(g, t * (h - 0.35) - 0.35, t * (h - 0.35) + 0.35, -1, 1.45, 0, 0.06, base, T); }
    pier(g, -1.95, -1.7, 4.3, b, grey, -0.05); door(g, -2.9, 1.1, 2.5, b + 0.01, grey); shop(g, -3.9, -2, 2.6, 4.2, b + 0.01, greyG, 1); slab(g, -1.7, h - 0.7, -1, 0.45, b, 0.25, base, T); shop(g, -1.65, h - 0.75, 0.5, 4.2, b, blackG, 3);
  }

  // ================================================================ The tan brick shop: three wide windows in dark frames, a black front
  function tan() {
    k.home(267, 600); const wall = brick(TAN), cap = flat('#a9977d'), dark = flat('#2f3936'), darkG = glazed('#2f3936'), [g, h, b] = front(36.8, 48, 11.65, 4.95, 10.2, wall), n = g.near;
    g.box(0, -0.4, 4, 0.8, 10.2, 10.75, wall, { ...PL, roof: tar }); quad(n, -1.75, 1.75, 10.05, 10.5, 0.01, cap); belt(g, h, [[0, 9.4], [0.22, 9.55], [0.22, 9.68], [0, 9.75]], cap); for (const [a, c, y] of [[-h, -2, 10.2], [2, h, 10.2], [-2.05, 2.05, 10.75]]) slab(g, a, c, y, y + 0.1, -0.8, 0.86, cap, { ...T, roof: cap }); belt(g, h, [[0, 6.08], [0.14, 6.12], [0.14, 6.28], [0, 6.32]], cap);
    for (const x of [-3.45, 0, 3.45]) { quad(g, x - 1.4, x + 1.4, 6.34, 8.6, 0.02, dark); shop(g, x - 0.85, x + 0.85, 6.45, 7.9, 0.04, darkG, 1); for (const t of [-1, 1]) shop(g, x + t * 1.13 - 0.18, x + t * 1.13 + 0.18, 6.45, 7.9, 0.04, darkG, 1); shop(g, x - 1.31, x + 1.31, 8, 8.5, 0.04, darkG, 7); }
    for (const t of [-1, 1]) pier(g, t * (h - 0.22) - 0.22, t * (h - 0.22) + 0.22, 4.95, b, wall); slab(g, -h + 0.44, h - 0.44, 3.95, 4.95, b, 0.42, black, PL); slab(g, -h + 0.44, 1.35, -1, 0.75, b, 0.25, black, T);
    for (const [y0, y1] of [[0.8, 2.85], [3, 3.85]]) { shop(g, -h + 0.55, 1.3, y0, y1, b, blackG, 5); shop(g, 3.65, h - 0.55, y0, y1, b, blackG, 1); } slab(g, 3.6, h - 0.44, -1, 0.75, b, 0.25, black, T); door(g, 2.5, 1.7, 2.5, b, black, 2); shop(g, 1.6, 3.4, 2.9, 3.8, b, blackG, 1);
    disc(n, 4.35, 3.4, 0.4, 0.1, pale); disc(n, 4.35, 3.4, 0.34, 0.11, black);
  }

  // ================================================================ 788, the Schulte United building: cream tile, three windows in stone frames, a long blank fascia
  function schulte() {
    k.home(281, 604); const wall = flat(CREAM), cap = flat('#c3b595'), frame = flat('#e0d8c2'), olive = flat('#5b5641'), oliveG = glazed('#5b5641'), fascia = flat('#e3dcc9'), orange = flat('#b9713a'), [g, h, b] = front(20.6, 36.8, 11.55, 5.45, 9.75, wall), n = g.near;
    g.box(0, -0.4, 5.8, 0.8, 9.75, 10.1, wall, { ...PL, roof: tar }); belt(g, h, [[0, 8.65], [0.1, 8.72], [0.28, 8.92], [0.28, 9.02], [0, 9.06]], cap); for (const [a, c, y] of [[-h, -2.9, 9.75], [2.9, h, 9.75], [-2.95, 2.95, 10.1]]) slab(g, a, c, y, y + 0.1, -0.8, 0.86, cap, { ...T, roof: cap });
    text(n, 'SCHULTE UNITED', 0, 9.28, 0.02, 0.4, orange, { center: true, bold: 0.14 }); for (const x of [-5.6, -3.6, 3.6, 5.6]) { disc(n, x, 9.42, 0.2, 0.02, cap, 10); disc(n, x, 9.42, 0.1, 0.03, wall, 8); }
    for (const x of [-4.6, 0, 4.6]) { slab(g, x - 1.8, x + 1.8, 5.85, 7.95, 0, 0.09, frame, T); slab(n, x - 1.9, x + 1.9, 7.95, 8.08, 0, 0.18, frame, T); quad(g, x - 1.5, x + 1.5, 5.92, 7.7, 0.1, olive); shop(g, x - 1.42, x + 1.42, 5.98, 7.62, 0.11, oliveG, 3); } belt(g, h, [[0, 5.55], [0.16, 5.62], [0.16, 5.78], [0, 5.85]], cap);
    slab(g, -h + 0.1, h - 0.1, 3.65, 5.4, b, 0.42, fascia, PL); lamps(g, row(-2.6, 2.6, 5), 5.3);
    pier(g, -h, -h + 0.25, 3.65, b, wall); quad(g, -h + 0.25, -h + 1.35, -1, 3.65, b + 0.01, flat('#3c4a62')); pier(g, -h + 1.35, -h + 1.75, 3.65, b, wall); pier(g, h - 0.45, h, 3.65, b, wall);
    slab(g, -h + 1.75, -2, -1, 0.5, b, 0.28, black, T); shop(g, -h + 1.8, -2, 0.55, 3.5, b, blackG, 3); door(g, -0.4, 2, 2.45, b, black, 2); shop(g, -1.5, 0.7, 2.6, 3.5, b, blackG, 1); slab(g, 1.1, h - 0.45, -1, 0.5, b, 0.28, black, T); shop(g, 1.1, h - 0.5, 0.55, 3.5, b, blackG, 4);
  }

  // ================================================================ 786: one window in a stepped frame of pale concrete
  function concrete() {
    k.home(289, 608); const wall = flat(CONCRETE), step = flat('#c6c1b5'), shade = flat('#a19c90'), green = flat('#4a8a64'), maroon = flat('#74293a'), steel = flat('#b9b8b2'), steelG = glazed('#b9b8b2'), [g, h, b] = front(15, 20.6, 11.5, 3.5, 8.85, wall), n = g.near;
    slab(g, -h, h, 8.85, 8.95, -0.8, 0.85, shade, { ...T, roof: shade }); quad(g, -2.35, 2.35, 4.2, 7.6, 0.01, step); quad(n, -1.85, 1.85, 4.2, 7.1, 0.02, shade); quad(n, -1.8, 1.8, 4.2, 7.05, 0.03, step);
    quad(g, -1.3, 1.3, 4.35, 6.4, 0.04, steel); shop(g, -1.24, 1.24, 4.95, 6.34, 0.05, steelG, 1); shop(g, -0.65, 0.65, 4.42, 4.85, 0.05, steelG, 1); slab(n, -1.4, 1.4, 6.42, 6.52, 0, 0.12, step, T);
    slab(g, -h + 0.05, h - 0.05, 3.62, 4.12, 0, 0.08, green, T); text(n, 'JONATHAN PERKINS', -1.2, 3.77, 0.09, 0.2, pale, { center: true }); text(n, 'INJURY LAWYERS', 1.55, 3.77, 0.09, 0.18, pale, { center: true, bold: 0.16 });
    awning(g, -h + 0.15, h - 0.05, 2.25, 2.95, 3.5, 0.8, maroon); text(n, 'MILE ZERO 2 SMOKE SHOP', 0.05, 2.52, 0.82, 0.28, pale, { center: true, bold: 0.15 }); text(n, '786', 2.2, 2.3, 0.82, 0.13, pale);
    for (const t of [-1, 1]) pier(g, t * (h - 0.18) - 0.18, t * (h - 0.18) + 0.18, 3.5, b, wall); quad(g, -h + 0.36, h - 0.36, -1, 3.5, b + 0.01, steel); door(g, -1.95, 0.95, 2.2, b + 0.02, steel); shop(g, -1.1, 0.7, 0.75, 3, b + 0.02, steelG, 1); door(g, 1.7, 0.95, 2.2, b + 0.02, steel);
    n.box(h - 0.12, 0.42, 0.06, 0.6, 5.6, 7.5, pale, PL); // the hanging sign, its words not readable
  }

  // ================================================================ 784, once Loft's Candies: black glass with silver lines
  function lofts() {
    k.home(294, 611); const wall = flat('#262a36'), silver = flat('#c3c6c8'), cap = flat('#c9d4dc'), sign = flat('#1d1d21'), red = flat('#d2554c'), frame = flat('#d9d2bd'), frameG = glazed('#d9d2bd'), grey = flat('#cdd1d6'), blue = flat('#36456e'), ink = flat('#4a4f58'), steel = flat('#a9aaa6'), steelG = glazed('#a9aaa6'), [g, h, b] = front(8.5, 15, 11.45, 3.95, 8.15, wall), n = g.near;
    for (const y of [4.1, 4.65, 5.2, 5.75, 6.3, 6.85, 7.4]) for (const [a, c] of y > 6.3 ? [[-h, -2.2], [2.2, h]] : y > 4.65 ? [[-h, -1.9], [1.9, h]] : [[-h, h]]) quad(n, a, c, y, y + 0.045, 0.01, silver);
    for (const [a, c] of [[-h, -2.2], [2.2, h]]) slab(g, a, c, 8, 8.18, 0, 0.1, cap, T); slab(g, -2.2, 2.2, 6.42, 8.18, 0, 0.12, sign, PL); text(n, "LOFT'S", 0, 7.2, 0.14, 0.68, red, { center: true, gap: 0.45, bold: 0.13 }); text(n, 'CANDIES', 0, 6.62, 0.14, 0.36, pale, { center: true, bold: 0.1 });
    slab(g, -1.88, 1.88, 4.72, 6.38, 0, 0.08, frame, T); shop(g, -1.8, 1.8, 4.8, 6.3, 0.09, frameG, 3);
    awning(g, -h + 0.25, h - 0.05, 2.45, 3.5, 3.92, 0.9, grey, flat('#dfe6ec')); slab(n, -h + 0.25, h - 0.05, 2.45, 2.62, 0.9, 0.01, blue, T); text(n, 'GRAB N GO MART', 0, 3.27, 0.92, 0.17, ink, { center: true, bold: 0.18 }); text(n, 'SMOKE SHOP', 0, 2.76, 0.92, 0.38, ink, { center: true, bold: 0.18 });
    pier(g, -h, -h + 0.5, 3.95, b, wall); pier(g, h - 0.3, h, 3.95, b, steel); quad(g, -h + 0.5, h - 0.3, -1, 3.95, b + 0.005, steel); shop(g, -2.65, -1.75, 0.55, 2.9, b + 0.02, steelG, 1); shop(g, -1.6, -0.45, 0.45, 2.9, b + 0.02, steelG, 1); door(g, 0.27, 1.05, 2.3, b + 0.02, steel); shop(g, 1.05, 2.85, 0.8, 2.9, b + 0.02, steelG, 1);
  }

  // ================================================================ The white building with a curved top: three floors of glass between copper strips
  function curved() {
    k.home(301, 613); const wall = flat('#d3d1c8'), line = flat('#bdbab0'), dark = flat('#3b3835'), darkG = glazed('#3b3835'), marble = flat('#33363a'), [g, h, b] = front(-2.8, 8.5, 11.3, 4.3, 17.5, wall), n = g.near;
    g.box(0, -0.95, 2 * h, 1.2, -1, 17.5, wall, { ...PL, roof: tar }); // (the strip the scan's parapet stood on)
    { const P = [[-h, 17.5], [h, 17.5], ...Array.from({ length: 13 }, (_, i) => { const t = 1 - i / 6; return [t * h, 18.7 + (1 - t * t)]; })]; plate(g, P, -0.6, 0.6, wall); g.face(P.map(p => [...p, -0.6]), wall, { ...T, out: [0, 0, -1] }); const A = P.slice(2).reverse(); for (let i = 0; i + 1 < A.length; i++) { const [p, q] = [A[i], A[i + 1]]; g.face([[p[0], p[1] - 0.18, 0.12], [q[0], q[1] - 0.18, 0.12], [q[0], q[1], 0.12], [p[0], p[1], 0.12]], line, { ...T, out: OUT }); } }
    for (const t of [-1, 1]) { slab(g, t * (h - 0.35) - 0.35, t * (h - 0.35) + 0.35, 5.6, 19, 0, 0.14, wall, PL); slab(n, t * (h - 0.35) - 0.38, t * (h - 0.35) + 0.38, 17, 17.25, 0, 0.2, line, T); } slab(g, -h + 0.7, h - 0.7, 17.15, 17.3, 0, 0.1, line, T);
    for (const [y, H] of [[5.75, 3.1], [10, 3.2], [14.6, 2.2]]) { quad(g, -4.65, 4.65, y, y + H, 0.02, dark); for (const x of [-1.93, 1.93]) slab(g, x - 0.13, x + 0.13, y, y + H, 0, 0.12, copper, T); for (const x of [-4.62, 4.62]) slab(n, x - 0.06, x + 0.06, y, y + H, 0, 0.1, copper, T); slab(n, -4.85, 4.85, y - 0.2, y, 0, 0.16, line, T);
      for (const [a, c, p] of [[-4.45, -2.15, 1], [-1.7, 1.7, 2], [2.15, 4.45, 1]]) if (y > 14) { if (p > 1) shop(g, a, c, y + 0.08, y + H - 0.08, 0.04, darkG, 2); else for (const t of [0.27, 0.73]) pane(g, a + (c - a) * t, y + 0.1, 0.04, 1, H - 0.2, darkG, { rows: 2, proud: 0 }); } else { shop(g, a, c, y + 0.08, y + H - 1, 0.04, darkG, 1); shop(g, a, c, y + H - 0.85, y + H - 0.08, 0.04, darkG, 1); } }
    belt(g, h, [[0, 5.1], [0.12, 5.18], [0.22, 5.4], [0.22, 5.52], [0, 5.56]], line); slab(g, -3, 3, 4.45, 4.62, 0, 0.2, line, T);
    for (const t of [-1, 1]) { pier(g, t * (h - 0.42) - 0.42, t * (h - 0.42) + 0.42, 4.3, b, wall); slab(g, t * (h - 0.42) - 0.42, t * (h - 0.42) + 0.42, -1, 1.4, 0, 0.05, marble, T); }
    shop(g, -4.75, 4.75, 2.85, 4.2, b, blackG, 4); slab(g, -4.8, 4.8, 2.6, 2.85, b, 0.35, black, T); ledge(g, -2.3, 2.3, 2.5, 2.8, 0, 0.9, black, { ...T, roof: black }); for (const [a, c] of [[-4.75, -2.4], [2.4, 4.75]]) { shop(g, a, c, 0.4, 2.55, b, blackG, 2); slab(g, a, c, -1, 0.35, b, 0.28, black, T); } for (const x of [-1.6, 1.6]) shop(g, x - 0.45, x + 0.45, 0.4, 2.4, b, blackG, 1); door(g, 0, 1.9, 2.4, b, black, 2);
    // the brick side over the low shops next door: pairs of windows on two floors, pale bands of concrete
    const W = R.at(8.62, -3.9, 90, land(8.5, 12)), band = flat('#c7a68c'), win = flat('#8e8f8b'), winG = glazed('#8e8f8b'); for (const y of [13.35, 17.35]) slab(W, -14.3, 14.2, y, y + 0.35, 0, 0.05, band, T); for (const x of row(-12, 12, 7)) for (const y of [10.4, 14.5]) for (const t of [-0.6, 0.6]) sash(W, x + t, y, 0.8, 2.1, 0.03, win, winG);
  }

  // ================================================================ Its white neighbour: narrow, wide, narrow, with fluted panels between the floors
  function white() {
    k.home(312, 620); const wall = flat('#cfccc2'), line = flat('#b5b1a6'), tan = flat('#bdaf9b'), navy = flat('#3b4255'), red = flat('#a8483c'), [g, h, b] = front(-15.7, -2.8, 11.25, 4.25, 19.1, wall), n = g.near, bays = [[-5, -3.15, 2], [-2.5, 2.5, 5], [3.15, 5, 2]];
    g.box(0, -0.95, 2 * h, 1.2, -1, 19.1, wall, { ...PL, roof: tar }); belt(g, h, [[0, 18.65], [0.3, 18.8], [0.35, 19.1], [0, 19.1]], line); for (const x of row(-h + 0.2, h - 0.2, 36)) slab(n, x - 0.09, x + 0.09, 18.42, 18.65, 0, 0.13, line, T); slab(n, -h, h, 18.2, 18.3, 0, 0.06, line, T);
    for (const [y, H] of [[5.85, 2.9], [10.1, 3], [14.5, 2.9]]) for (const [a, c, p] of bays) { shop(g, a, c, y, y + H - 0.78, 0.02, brownG, p); shop(g, a, c, y + H - 0.78, y + H, 0.02, brownG, p); slab(n, a - 0.05, c + 0.05, y - 0.16, y, 0, 0.12, line, T); if (y > 6) for (const x of row(a + 0.15, c - 0.15, Math.round((c - a) / 0.32))) quad(n, x - 0.05, x + 0.05, y - 1.15, y - 0.3, 0.015, line); }
    for (const x of [-2.825, 2.825]) slab(g, x - 0.22, x + 0.22, 5.6, 17.7, 0, 0.1, wall, PL); for (const t of [-1, 1]) { slab(g, t * (h - 0.5) - 0.5, t * (h - 0.5) + 0.5, 5.6, 18.2, 0, 0.1, wall, PL); slab(n, t * (h - 0.4) - 0.25, t * (h - 0.4) + 0.25, 4.75, 5.35, 0, 0.2, line, T); }
    slab(g, -h, h, 4.25, 5.35, 0, 0.03, tan, PL); belt(g, h, [[0, 5.3], [0.24, 5.4], [0.24, 5.55], [0, 5.62]], line);
    const o = 5.65; for (const t of [-1, 1]) { pier(g, t * (h + o) / 2 - (h - o) / 2, t * (h + o) / 2 + (h - o) / 2, 4.25, b, tan); g.face([[t * o, 4.25, 0], ...Array.from({ length: 5 }, (_, i) => { const a = i / 4 * Math.PI / 2; return [t * (o - 0.7 + 0.7 * Math.sin(a)), 3.55 + 0.7 * Math.cos(a), 0]; })], tan, { ...T, out: OUT }); } // the wide shop, its upper corners rounded
    shop(g, -o, o, 2.95, 4.25, b, blackG, 5); slab(g, -o, o, 2.7, 2.95, b, 0.2, black, T); shop(g, -o, -3.7, 0.5, 2.7, b, blackG, 1); door(g, -2.75, 1.7, 2.5, b, black, 2); shop(g, -1.8, o, 0.5, 2.7, b, blackG, 4); slab(g, -1.8, o, -1, 0.45, b, 0.2, tan, T);
    awning(g, -h + 0.3, -1.8, 2.75, 2.95, 4.3, 0.9, navy);
    for (const t of [-1, 1]) { const q = n.at(h - 0.25 + t * 0.06, 0.62, t * 90); disc(q, 0, 3.05, 0.42, 0, pale); quad(q, -0.11, 0.11, 2.92, 3.14, 0.01, red); quad(q, -0.09, 0.09, 3.17, 3.29, 0.01, red); for (const s of [-1, 1]) { quad(q, s * 0.07 - 0.03, s * 0.07 + 0.03, 2.78, 2.92, 0.01, red); quad(q, s * 0.16 - 0.025, s * 0.16 + 0.025, 2.95, 3.12, 0.01, red); } } n.box(h - 0.25, 0.1, 0.05, 0.25, 3.03, 3.08, black, PL); // the round sign with a robot
  }

  // ================================================================ The brown building: square windows, arches above them, a low top floor
  function arches() {
    k.home(326, 627); const wall = brick(BROWN), trim = flat('#a87563'), band = flat('#8d7568'), dark = flat('#5a3f38'), win = flat('#5a4640'), winG = glazed('#5a4640'), [g, h, b] = front(-32.9, -15.7, 11.2, 5.2, 15.1, wall), n = g.near, xs = [-7.3, ...row(-4.7, 3.1, 5), 6.2];
    belt(g, h, [[0, 14.45], [0.25, 14.65], [0.4, 14.95], [0.4, 15.1], [0, 15.1]], dark); slab(g, -h, h, 13.95, 14.12, 0, 0.06, trim, T); slab(n, -h, h, 12.85, 12.98, 0, 0.06, trim, T);
    for (const x of xs) { sash(g, x, 5.5, 1.15, 2.4, 0.02, win, winG); g.open(x, 9.25, 0, 1.15, 2.5, winG, { rise: 0.575, m: 0.03, proud: 0.03 }); quad(n, x - 0.56, x + 0.56, 11.1, 11.18, 0.045, win); hood(g, x, 11.175, 0, 0.6, 0.84, 0.07, dark, { n: 8, sides: 'out' }); slab(n, x - 0.72, x + 0.72, 9.08, 9.22, 0, 0.1, trim, T); slab(n, x - 0.7, x + 0.7, 7.95, 8.15, 0, 0.05, dark, T); }
    for (const [i, x] of xs.entries()) { const a = i ? xs[i - 1] + 0.84 : -h, c = x - 0.84; slab(n, a, c, 10.85, 11.02, 0, 0.05, trim, T); } slab(n, xs[6] + 0.84, h, 10.85, 11.02, 0, 0.05, trim, T);
    for (const x of [xs[0], ...row(-4.7, 3.1, 7), xs[6]]) g.open(x, 13.05, 0, Math.abs(x) > 5 ? 1.1 : 0.72, 0.8, winG, { m: 0.03, proud: 0.03 });
    slab(g, -h, h, 5.1, 5.3, 0, 0.16, band, T); slab(g, -h, h, 3.1, 5.1, b, 0.36, band, PL); slab(g, -h, h, 3.05, 3.2, 0, 0.16, band, T); // (its sign band, blank)
    for (const [a, c] of [[-h, -8.15], [-6.05, -5.75], [-3.95, -3.35], [-1.2, -0.3], [2.75, 3.3], [7.1, h]]) pier(g, a, c, 3.1, b, band);
    door(g, -7.1, 1.7, 2.35, b, flat('#a98a68'), 2); quad(g, -8.15, -6.05, 2.35, 3.1, b + 0.01, band); door(g, -2.3, 1.9, 2.5, b, black, 2); shop(g, -3.3, -1.25, 2.55, 3.05, b, blackG, 1); for (const [a, c] of [[-0.3, 2.75], [3.3, 7.1]]) { shop(g, a, c, 0.65, 3.05, b, blackG, 2); slab(g, a, c, -1, 0.6, b, 0.2, band, T); }
    { const A = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [-7.1 + 1.05 * Math.cos(a), 2.55 + 0.95 * Math.sin(a)]; }); plate(g, A, 0.02, 0.75, pale); } // the round white canopy over the door
  }

  // ================================================================ The first of two narrow fronts: brick over a floor of pale stone
  function stoneMiddle() {
    k.home(337, 630); const wall = brick(RED), dark = flat('#4d3a37'), frame = flat('#ddd8ca'), frameG = glazed('#ddd8ca'), win = flat('#d9d5ca'), winG = glazed('#d9d5ca'), line = flat('#b3afa5'), [g, h, b] = front(-39.9, -32.9, 11.1, 3.95, 12.92, wall), n = g.near;
    g.box(0, 0.06, 2 * h, 0.12, 11.95, 12.8, dark, { ...PL, roof: tar }); belt(g, h, [[0.12, 12.6], [0.3, 12.75], [0.3, 12.92], [0, 12.92]], dark);
    for (const x of [-2.1, 0, 2.1]) { sash(g, x, 9.05, 0.95, 2.05, 0.03, win, winG); slab(g, x - 0.68, x + 0.68, 11.2, 11.42, 0, 0.12, line, T); }
    slab(g, -h, h, 3.95, 8.9, 0, 0.08, stone, PL); slab(g, -h, h, 8.8, 8.95, 0, 0.14, line, T); quad(g, -2.45, 2.45, 5.6, 7.6, 0.09, frame); for (const [a, c] of [[-2.3, -1.35], [-1.02, 1.02], [1.35, 2.3]]) shop(g, a, c, 5.7, 7.5, 0.1, frameG, 1); slab(g, -2.75, 2.75, 7.75, 7.95, 0, 0.26, stone, T); slab(n, -2.6, 2.6, 5.45, 5.6, 0, 0.18, line, T);
    slab(g, -h, h, 5.1, 5.3, 0, 0.22, line, T); slab(g, 0.1, 2.75, 4.15, 4.8, 0, 0.16, black, T); slab(g, -h, h, 3.8, 3.95, 0, 0.2, line, T);
    for (const t of [-1, 1]) pier(g, t * (h - 0.4) - 0.4, t * (h - 0.4) + 0.4, 3.8, b, stone, 0.05); quad(g, -h + 0.8, h - 0.8, -1, 3.95, b + 0.01, frame); slab(g, -h + 0.8, 1.2, -1, 0.75, b, 0.25, stone, T); for (const [a, c] of [[-2.6, -1.45], [-1.3, -0.15], [0, 1.1]]) shop(g, a, c, 0.85, 3.3, b + 0.02, frameG, 1); shop(g, 1.3, 2.6, 2.6, 3.3, b + 0.02, frameG, 1); door(g, 2.1, 0.95, 2.4, b + 0.02, black);
  }

  // ================================================================ The second: orange-brown brick below a metal roof, a white shop front with a blue band
  function lowOne() {
    k.home(343, 633); const wall = brick('#b0664c'), dark = flat('#5b4a43'), win = flat('#54605a'), winG = glazed('#54605a'), white = flat('#e6e5e0'), line = flat('#cbcac4'), blue = flat('#3d4b78'), steelG = glazed('#a8aaa8'), steel = flat('#a8aaa8'), [g, h, b] = front(-46, -39.9, 11.05, 3.05, 9.82, wall, white), n = g.near;
    belt(g, h, [[0, 9.5], [0.2, 9.65], [0.2, 9.82], [0, 9.82]], dark); for (const x of [-1.95, -0.1, 1.85]) for (const [y, H] of [[4.5, 1.75], [7.05, 1.5]]) sash(g, x, y, 0.95, H, 0.03, win, winG);
    slab(g, -h, h, 3, 4, 0, 0.12, white, PL); quad(g, -h + 0.1, h - 0.1, 3.3, 3.7, 0.13, blue); slab(n, -h, h, 4, 4.1, 0, 0.2, line, T); // (blank: its sign was photographed in 2020 only)
    for (const [a, c] of [[-h, -1.35], [0.95, h]]) { pier(g, a, c, 3, b, white); quad(n, a + 0.2, c - 0.2, 0.5, 2.6, 0.01, line); quad(n, a + 0.24, c - 0.24, 0.54, 2.56, 0.015, white); } quad(g, -1.35, 0.95, -0.3, 2.5, b + 0.01, steel); shop(g, -1.3, 0.9, 0.12, 2.45, b + 0.02, steelG, 3);
  }

  // ================================================================ The corner of State Street: two floors of pale stone, two of brick with thirteen windows each
  function corner() {
    k.home(355, 636); const wall = brick(RED), line = flat('#b2afa5'), white = flat('#e4e1d9'), frame = flat('#ddd9cc'), frameG = glazed('#ddd9cc'), win = flat('#e8e5dc'), winG = glazed('#e8e5dc'), dark = flat('#5a5753'), [g, h, b] = front(-71.3, -45.95, 11.95, 3.75, 7.85, stone, stone), n = g.near, L = [[-h, -26.4], [-h, 0], [h, 0], [h, -0.35]];
    g.box(0, -0.4, 2 * h, 0.8, 7.85, 13.8, wall, { ...PL, roof: tar }); slab(g, -h, h, 3.75, 7.8, 0, 0.1, stone, PL); mould(g, L, [[0.1, 7.55], [0.3, 7.68], [0.3, 7.82], [0, 7.9]], line); mould(g, L, [[0.05, 12.6], [0.12, 13.05], [0.5, 13.35], [0.6, 13.8], [0, 13.8]], white);
    { const E = g.at(-h, -13.2, -90); E.box(0, -0.1, 26.4, 0.4, 7.8, 13.8, wall, { ...PL, roof: tar }); E.box(0, -0.05, 26.4, 0.3, -1.5, 7.8, stone, { ...PL, roof: stone }); } // into State Street: only its edge is in a photograph, so no windows
    for (const x of row(-11.45, 11.45, 13)) for (const [y, H] of [[8.15, 1.8], [10.8, 1.4]]) { sash(g, x, y, 0.9, H, 0.04, win, winG, 0.08); slab(g, x - 0.64, x + 0.64, y + H + 0.08, y + H + 0.26, 0, 0.12, white, T); slab(n, x - 0.58, x + 0.58, y - 0.2, y - 0.08, 0, 0.1, white, T); }
    for (const x of [-9.2, -3.75, 3.75, 9.2]) { quad(g, x - 2.15, x + 2.15, 4.55, 6.85, 0.11, frame); for (const [a, c] of [[-2.05, -1.15], [-0.95, 0.95], [1.15, 2.05]]) { shop(g, x + a, x + c, 4.63, 6.2, 0.12, frameG, 1); shop(g, x + a, x + c, 6.32, 6.77, 0.12, frameG, 1); } slab(n, x - 2.25, x + 2.25, 4.4, 4.55, 0, 0.2, line, T); lamps(g.at(0, 0.1), [-1.4, 0, 1.4].map(t => x + t), 4); }
    quad(g, -0.6, 0.6, 4.55, 6.85, 0.11, frame); sash(g, 0, 4.62, 0.95, 1.4, 0.115, frame, frameG, 0); shop(g, -0.48, 0.48, 6.3, 6.77, 0.12, frameG, 1);
    // the shops, from State Street: windows and a door, a window and a door, the dark doorway, a door, the black front
    const S = 3.75, show = (a, c) => { slab(g, a, c, -1, 0.7, b, 0.36, stone, T); quad(g, a, c, 0.7, S, b + 0.01, frame); for (const [y0, y1] of [[0.8, 1.95], [2.1, 3.3]]) shop(g, a + 0.08, c - 0.08, y0, y1, b + 0.02, frameG, 2); }; for (const [a, c] of [[-h, -11.6], [-9.85, -9.6], [-8.2, -7.95], [-6.4, -5.7], [-4.1, -3.7], [-2.5, -1.4], [1.7, 2.5], [4.9, 6.2], [h - 0.65, h]]) pier(g, a, c, S, b, stone, 0.1);
    show(-11.6, -9.85); door(g, -8.9, 1.2, 2.5, b + 0.02, dark); show(-7.95, -6.4); show(-5.7, -4.1); door(g, -3.1, 1, 2.5, b + 0.02, dark);
    slab(g, -1.4, 1.7, -1, 4.35, b, 0.5, dark, T); quad(g, -0.75, 1.05, -0.3, 3.2, 0.21, black); door(g, 3.7, 1.5, 2.6, b + 0.02, dark);
    slab(g, 6.2, h - 0.65, 2.95, S, b, 0.4, black, PL); quad(g, 6.2, h - 0.65, -1, 2.95, b + 0.01, black); shop(g, 6.3, 8.4, 0.5, 2.85, b + 0.02, blackG, 2); door(g, 9.05, 1, 2.4, b + 0.02, black); shop(g, 9.75, h - 0.75, 0.5, 2.85, b + 0.02, blackG, 2);
  }
}
