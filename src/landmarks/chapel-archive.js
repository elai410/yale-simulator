// The south side of Chapel Street from Church Street east to Orange Street and round the corner, west to east: the corner shop with a glass box round its foot and its tan neighbour, The Archive (848: rust-brown
// steel grid, white wing to Center Street), the low tan building that runs through to 96 Orange and Center Street, The Archive II (808), the grey building with arches at Orange and Center, the brick flats
// across Orange Street. Outlines and heights from the scan, but 848 and 808 are younger than it: 848 stands on its OpenStreetMap plot, both have their heights from photographs, storey by storey. Fronts off
// street photographs of 2020 to 2025; names only where one of 2024 or later shows them. Walls that no photograph shows are left plain.
import { rect } from '../landmark-kit.js';
import { hood, ledge, mould, pane, pierced, ribbon, slab, stuff, text } from './arts-parts.js';

export const name = 'Chapel Street, The Archive';
export const replaces = ['w1160590732', 'w1160590733']; // (what the scan has of 848 is a car park and a sliver of what stood behind it)
const TAN = '#bda683', BUFF = '#b3a08f', RUST = '#604737', BRICK = '#9c6a5e', LOW = '#c5ad8c', SIDE = '#ab7860', GREY = '#a5a4a1', ORANGE = '#b98570', CREAM = '#dacfb8', PALE = '#d3d9da';
const plainly = wall => ['georgian', { base: null, cornice: null, eave: 0, parapet: 0, door: 0, ground: 'same', win: { type: 'none' }, roofMat: 'flat', roof: '#77736c', wall, trim: wall }];
export const styles = { w218647183: plainly(TAN), w114670526: plainly(SIDE), w114670531: plainly(GREY), m6422: plainly(GREY), w224137638: plainly(ORANGE) };
const world = (X, Z, deg, P) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return P.map(([x, z]) => [X + x * c + z * s, Z - x * s + z * c]); };
export const cuts = [world(147.7, 536.6, -30.23, [[-20, -22], [-4.7, -22], [-4.7, -7.9], [-17.5, -7.9], [-17.5, -4], [-20, -4]]), world(204.04, 614.21, -29.93, [[-10, 9.45], [-7, 9.45], [-7, 10], [-10, 10]])]; // the corner building, whose glass box the scan took for a slope; a wedge of the scan before the grey building on Center Street

const OUT = [0, 0, 1];
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, flat = (c, o) => stuff(k, c, o), brick = c => stuff(k, c, { mat: 'brick' }), glazed = (c, glass = '#414c55') => ribbon(k, c, glass, 2, 1.4);
  const tar = flat('#77736c'), black = flat('#2c2e30'), blackG = glazed('#26282a'), white = flat('#e9e8e4');
  const quad = (g, x0, x1, y0, y1, z, s) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { ...T, out: OUT }), row = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const shop = (g, x0, x1, y0, y1, z, s = blackG, cols = Math.max(1, Math.round((x1 - x0) / 1.4)), rows = 1) => pane(g, (x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, s, { cols, rows, proud: 0 });
  const door = (g, x, w, h, z, s, leaves = 1) => { const v = w / leaves; quad(g, x - w / 2, x + w / 2, -0.3, h, z, s); for (let i = 0; i < leaves; i++) pane(g, x - w / 2 + v * (i + 0.5), 0.4, z + 0.02, v - 0.24, h - 0.6, blackG, { proud: 0 }); };
  const tall = (g, x, w, y, h, z, s, low) => { shop(g, x - w / 2, x + w / 2, y + low, y + h, z, s, 3); shop(g, x - w / 2, x + w / 2, y, y + low, z, s, 3); }; // three tall panes over three low ones
  const pier = (g, x0, x1, y1, b, s, d = 0) => slab(g, x0, x1, -3, y1, b, d - b, s, PL);
  const lamps = (g, xs, y, z = 0) => { for (const x of xs) slab(g.near, x - 0.08, x + 0.08, y, y + 0.36, z, 0.16, black, T); };
  // The four sides of a building whose plan (tools/plan.py) lies at X, Z, deg, seen from outside: S has the plan's own x and z, N is -x -z, E is -z x, W is z -x.
  const sides = (X, Z, deg, y) => ({ S: k.at(X, Z, deg, y), E: k.at(X, Z, deg + 90, y), N: k.at(X, Z, deg + 180, y), W: k.at(X, Z, deg - 90, y) });
  // A skin from the shop's lintel (S) up to H, 0.35 m before the measured wall at z0, which stays as the back of the shop. Returned: a frame in the middle of the front; half its width; the depth of the shop's glass.
  const front = (f, x0, x1, z0, S, H, wall, back = black) => { const g = f.at((x0 + x1) / 2, z0 + 0.35), h = (x1 - x0) / 2; g.box(0, -0.4, 2 * h, 0.8, S, H, wall, { ...PL, roof: tar }); if (S > 0) quad(g, -h, h, -3, S, -0.32, back); return [g, h, -0.29]; };
  archive(); corner(); tanBlock(); low(); archive2(); arches(); flats();

  // ================================================================ The Archive, 848: a steel grid of eight bays and seven floors, ribbed panels between them
  function archive() {
    k.home(189, 540); const { S, E, N } = sides(189, 535.8, -28.3, -5.55), rust = flat(RUST), bar = flat('#4b2f23'), pale = flat(PALE), slate = flat('#8c9aa2'), cap = flat('#5a6066'), H = 26.1, roof = { ...PL, roof: tar };
    N.box(0, -4.6, 33, 9.2, -3, H, pale, { ...roof, sides: i => i ? {} : { s: rust } }); N.box(4.6, -28, 20, 38, -3, H - 0.3, pale, roof); N.box(-5.7, -57.1, 18.8, 27.8, -3, H - 0.3, pale, roof); // the plot steps twice on its way to Center Street
    const g = N.at(0, 0), n = g.near, P = 33 / 8, xs = row(-16.5 + P / 2, 16.5 - P / 2, 8), W = P - 0.72, rustG = glazed('#2a2421', '#5c7387'), lowG = glazed('#2a2421');
    for (const x of row(-16.5 + P, 16.5 - P, 7)) slab(g, x - 0.34, x + 0.34, -3, H, 0, 0.2, rust, T); for (const t of [-1, 1]) slab(g, t * 16.2 - 0.3, t * 16.2 + 0.3, -3, H, 0, 0.2, rust, T);
    slab(g, -16.5, 16.5, H, H + 0.16, -0.4, 0.72, rust, { ...T, roof: rust });
    xs.forEach((x, i) => { for (let j = 0; j < 5; j++) tall(g, x, W, 9.25 + 3.3 * j, 2.45, 0.03, rustG, 0.72); tall(g, x, W, 5.4, 2.9, 0.03, lowG, 0.95);
      if (i === 1 || i === 6) quad(g, x - W / 2, x + W / 2, -0.4, 4.3, 0.02, black); else { shop(g, x - W / 2, x + W / 2, 0.45, 1.35, 0.03, lowG, 3); shop(g, x - W / 2, x + W / 2, 1.35, 3.1, 0.03, lowG, 3); shop(g, x - W / 2, x + W / 2, 3.1, 4.3, 0.03, lowG, 3); } });
    for (const y of [4.3, 8.3, 11.7, 15, 18.3, 21.6]) for (const u of [0.24, 0.48, 0.72]) quad(n, -16.2, 16.2, y + u, y + u + 0.07, 0.015, bar); // the ribs
    const d = xs[1]; door(g, d - 0.15, 1.9, 2.7, 0.04, black, 2); shop(g, d - 1.6, d + 1.6, 2.85, 4.2, 0.04, lowG, 2); text(n, '848', d - 1.3, 3.05, 0.07, 0.32, white, { bold: 0.17 }); // the entrance, and the box sign on the pillar beside it
    const q = (xs[0] + d) / 2; n.box(q, 0.75, 0.3, 1.1, 3.5, 5, black, PL); n.box(q, 0.85, 0.34, 0.9, 3.95, 4.95, flat('#93a5ab'), PL); lamps(g, [d + P / 2, xs[3] - P / 2, xs[4] - P / 2], 3, 0.2);
    for (const z of [0, 0.85]) { quad(n, -14.8, 16.5, H + 0.5, H + 0.6, z + 0.05, rust); n.face([[-14.8, H + 0.5, z], [16.5, H + 0.5, z], [16.5, H + 0.5, z + 0.1], [-14.8, H + 0.5, z + 0.1]], rust, { ...T, out: [0, -1, 0] }); }
    for (const x of row(-14.75, 16.45, 34)) { n.face([[x - 0.05, H + 0.5, 0], [x + 0.05, H + 0.5, 0], [x + 0.05, H + 0.5, 0.95], [x - 0.05, H + 0.5, 0.95]], rust, { ...T, out: [0, -1, 0] }); n.face([[x - 0.05, H + 0.6, 0], [x + 0.05, H + 0.6, 0], [x + 0.05, H + 0.6, 0.95], [x - 0.05, H + 0.6, 0.95]], rust, { ...T, out: [0, 1, 0] }); } // the open ladder along the roof's edge
    for (const x of row(-14.75, 16.45, 6)) slab(n, x - 0.05, x + 0.05, H, H + 0.5, 0, 0.08, rust, T);
    // the wing: blank to the east under a grey top floor, five rows of upright windows to Center Street
    E.at(-57.1, 15.1).box(0, 0.03, 27.8, 0.06, 22.4, H - 0.3, slate, PL); mould(N, [[3.7, -71], [-15.1, -71], [-15.1, -43.2]], [[0, H - 0.55], [0.16, H - 0.5], [0.16, H - 0.2], [-0.2, H - 0.2]], cap, { ends: false });
    N.box(-2, -38, 9, 8, H - 0.3, H + 2.8, slate, { ...PL, roof: tar }); // (how far back the house on the roof stands is a guess)
    const c = S.at(5.7, 71), cG = glazed('#3a4148'); for (const y of [5.4, 8.8, 12.2, 15.5, 18.8]) for (const x of row(-7.6, 7.6, 6)) shop(c, x - 0.75, x + 0.75, y, y + 2.3, 0.03, cG, 1); ledge(c, -9.4, 9.4, 3.6, 4.4, 0, 0.5, pale, T);
  }

  // ================================================================ The corner of Church Street: buff brick over a two-storey box of dark metal and glass
  function corner() {
    k.home(133, 519); const { N, W } = sides(147.7, 536.6, -30.23, -5.5), wall = brick(BUFF), trim = flat('#8e7f72'), dark = flat('#474a4e'), darkG = glazed('#474a4e', '#52616b'), win = glazed('#5a5450', '#4c5763'), x0 = 4.95, x1 = 18.2, Z = 20.7, m = (x0 + x1) / 2, h = (x1 - x0) / 2, H = 23.6;
    N.box(m, 2.9 + (Z - 2.9) / 2, 2 * h, Z - 2.9, -2, H, wall, { ...PL, roof: tar }); const g = N.at(m, Z), n = g.near, L = [[x0, Z - 0.3], [x0, Z], [x1, Z], [x1, 3]];
    mould(N, L, [[0, 22.3], [0.18, 22.4], [0.22, 22.75], [0.3, 22.8], [0.32, 23.3], [1.0, 23.45], [1.12, 23.95], [0, 24.05]], trim); mould(N, L, [[0, 17.55], [0.16, 17.62], [0.16, 17.8], [0, 17.86]], trim);
    for (const x of row(-h + 0.3, h - 0.3, 17)) slab(n, x - 0.12, x + 0.12, 22.8, 23.42, 0.3, 0.55, trim, T); for (const x of row(3.5, Z - 0.3, 22)) slab(W.at(-x, x1).near, -0.12, 0.12, 22.8, 23.42, 0.3, 0.55, trim, T);
    const xs = row(-h + 1.55, h - 1.5, 5);
    for (const x of xs) { for (const [y, w] of [[11, 2], [14.5, 1.85], [18, 1.65]]) shop(g, x - 0.6, x + 0.6, y, y + w, 0.04, win, 1, 2); shop(g, x - 0.6, x + 0.6, 20.5, 21.95, 0.04, win, 1, 2); slab(n, x - 0.85, x + 0.85, 14.24, 14.42, 0, 0.16, trim, T); for (const t of [-1, 1]) slab(n, x + t * 0.68 - 0.08, x + t * 0.68 + 0.08, 14.08, 14.24, 0, 0.12, trim, T); slab(n, x - 0.72, x + 0.72, 20.28, 20.44, 0, 0.12, trim, T); }
    for (const [a, b] of [[-h, xs[0] - 0.65], ...xs.slice(1).map((x, i) => [xs[i] + 0.65, x - 0.65]), [xs[4] + 0.65, h]]) slab(n, a, b, 21.2, 21.5, 0, 0.12, trim, T);
    // the box
    const X1 = 19.5, zb = 21.95, B = [[x0, zb], [X1, zb], [X1, 1.7]], M = [[x0, zb - 1], ...B]; N.box((x0 + X1) / 2, zb - 0.75, X1 - x0, 1.5, -2, 9.9, dark, { ...PL, roof: dark }); N.box(X1 - 0.7, (1.7 + zb - 1.5) / 2, 1.4, zb - 3.2, -2, 9.9, dark, { ...PL, roof: dark });
    for (const P of [[[0, 9.1], [0.14, 9.15], [0.18, 9.9], [0.34, 10.05], [0.34, 10.2], [0, 10.2]], [[0, 4.95], [0.2, 5], [0.2, 5.55], [0.3, 5.6], [0.3, 5.72], [0, 5.75]]]) mould(N, M, P, dark);
    const b = N.at((x0 + X1) / 2, zb), e = (X1 - x0) / 2, w = W.at(0, X1); // (seen glazed on the Church Street side: only what shows through the corner)
    for (const [f, a, c, u, r] of [[b, -e + 1.1, e - 0.15, 9, 5], [w, 0.15 - zb, 4.6 - zb, 3, 2]]) { for (const [y0, y1] of [[5.85, 6.6], [6.6, 8.45], [8.45, 9.05]]) shop(f, a, c, y0, y1, 0.03, darkG, u); for (const [y0, y1] of [[0.55, 1.1], [1.1, 3.75], [3.75, 4.9]]) shop(f, a, c, y0, y1, 0.03, blackG, r); }
    quad(b, 0.05, 3.15, 5.02, 5.66, 0.31, black); text(b.near, 'SNIPES', 1.45, 5.1, 0.33, 0.52, white, { center: true, bold: 0.2 }); quad(b.near, 2.75, 2.95, 5.42, 5.62, 0.33, flat('#d8452f'));
  }

  // ================================================================ Its neighbour: tan brick, pairs of windows between flat piers, a floor of wide windows in stone frames, a black shopfront
  function tanBlock() {
    k.home(154, 528); const { N } = sides(147.7, 536.6, -30.23, -5.5), wall = brick(TAN), stone = flat('#b9ab93'), panel = flat('#a9865f'), win = glazed('#55504a', '#4c5763'), steel = glazed('#4a5156', '#55646c'), H = 27.7, [g, h, b] = front(N, -18.95, 4.9, 21.05, 5.3, H, wall), n = g.near, P = 2 * h / 5, xs = row(-h + P / 2, h - P / 2, 5);
    N.box(-7.025, 19.8, 2 * h, 2.4, 20, H - 0.1, wall, { ...PL, roof: tar }); // over the scan's step behind the parapet
    slab(g, -h, h, 5.3, 6.95, 0, 0.12, stone, T); mould(g, [[-h, 0], [h, 0]], [[0.12, 6.9], [0.22, 6.95], [0.22, 7.08], [0, 7.12]], stone); mould(g, [[-h, 0], [h, 0]], [[0, 12.45], [0.2, 12.5], [0.24, 12.72], [0, 12.8]], stone);
    mould(g, [[-h, 0], [h, 0]], [[0, 25.35], [0.14, 25.4], [0.14, 25.6], [0.06, 25.62], [0.06, 26.4], [0.3, 26.55], [0.34, 26.8], [0.1, 26.85], [0.1, H], [0, H + 0.02]], stone);
    for (const x of row(-h, h, 6)) { const a = Math.max(-h, x - 0.45), c = Math.min(h, x + 0.45); slab(g, a, c, 12.8, 25, 0, 0.14, wall, PL); slab(g, a - (x > -h ? 0.04 : 0), c + (x < h ? 0.04 : 0), 25, 26.4, 0, 0.2, stone, T); slab(g, x > -h ? x - 0.62 : a, x < h ? x + 0.62 : c, 7.1, 10.75, 0, 0.1, stone, T); if (x > -h && x < h) for (const y of [7.5, 9]) quad(n, x - 0.18, x + 0.18, y, y + 1.2, 0.11, panel); }
    for (const x of xs) {
      for (const y of [13, 16.4, 19.8, 23.1]) { for (const t of [-1, 1]) shop(g, x + t * 0.88 - 0.68, x + t * 0.88 + 0.68, y, y + 1.8, 0.04, win, 1, 2); slab(n, x - 1.65, x + 1.65, y - 0.18, y - 0.05, 0, 0.1, stone, T); }
      for (const [y0, y1] of [[7.15, 7.95], [7.95, 9.95], [9.95, 10.55]]) for (const [a, c] of [[-1.72, -0.85], [-0.85, 0.85], [0.85, 1.72]]) shop(g, x + a, x + c, y0, y1, 0.02, steel, 1);
      ledge(n, x - 1.8, x + 1.8, 10.62, 10.8, 0, 0.2, stone, T); slab(n, x - 0.18, x + 0.18, 10.75, 11.1, 0, 0.2, stone, T);
    }
    // the shop, and the little stone door at the east end
    const e = -h + 2.75; slab(g, e, h, 3.85, 5.3, b, 0.5, black, PL); g.face([[e, 3.85, b], [h, 3.85, b], [h, 3.85, 0.2], [e, 3.85, 0.2]], black, { ...T, out: [0, -1, 0] });
    pierced(g, -h, e, -3, 5.3, 0.12, stone, [{ x: -h + 1.4, w: 1.25, sill: -0.2, spring: 2.35 }], { depth: 0.4, n: 6, flags: F.TRIM }); for (const x of [-h, e - 0.1]) slab(g, x, x + 0.1, -3, 5.3, b, 0.4, stone, PL); hood(n, -h + 1.4, 2.35, 0.12, 0.64, 0.84, 0.08, stone, { n: 8, sides: 'out' }); quad(g, -h + 0.7, -h + 2.1, -0.3, 3.1, b + 0.02, black); shop(g, -h + 0.95, -h + 1.85, 0.3, 2.2, b + 0.04, blackG, 1);
    quad(g, -h + 0.85, -h + 1.95, 3.7, 4.75, 0.13, flat('#5d554b')); slab(n, -h + 0.7, -h + 2.1, 3.55, 3.7, 0.12, 0.1, stone, T);
    for (const [a, c] of [[e, e + 1.5], [e + 3.9, e + 4.7], [e + 8.4, e + 9.4], [e + 13.1, e + 14.1], [h - 0.6, h]]) pier(g, a, c, 3.85, b, black); door(g, e + 2.7, 1.9, 2.6, b + 0.01, black, 2); shop(g, e + 1.5, e + 3.9, 2.7, 3.8, b, blackG, 2); for (const [a, c, u] of [[4.7, 8.4, 3], [9.4, 13.1, 3], [14.1, 2 * h - 3.35, 4]]) shop(g, e + a, e + c, 0.5, 3.8, b, blackG, u);
    const red = flat('#d0405a'); text(n, 'URBAN BEAUTY SUPPLY', e + 6.6, 4.25, 0.23, 0.72, red, { gap: 0.38, bold: 0.2 }); hood(n, e + 4.6, 4.6, 0.2, 0.36, 0.48, 0.03, red, { to: 360, n: 14, sides: 'in' });
  }

  // ================================================================ The low tan one: two long strips of windows in blank brick on each street
  function low() {
    const { S, E, N } = sides(208.7, 587.39, -29.07, -5.7), wall = brick(LOW), edge = flat('#ab9170'), grey = flat('#a9aaaa'), greyG = glazed('#b4b6b6'), H = 10.35;
    const strip = (g, x0, x1, y0, y1, n, s, rows = 1) => { for (const [a, c, u, v, d] of [[x0 - 0.18, x1 + 0.18, y1, y1 + 0.16, 0.1], [x0 - 0.22, x1 + 0.22, y0 - 0.18, y0, 0.16], [x0 - 0.18, x0, y0, y1, 0.1], [x1, x1 + 0.18, y0, y1, 0.1]]) slab(g, a, c, u, v, 0, d, edge, T); shop(g, x0, x1, y0, y1, 0.02, s, n, rows); };
    const cap = (g, h) => { mould(g, [[-h, -0.3], [-h, 0], [h, 0], [h, -0.3]], [[0, H - 0.5], [0.08, H - 0.45], [0.08, H - 0.12], [0.16, H - 0.08], [0.16, H + 0.05], [-0.3, H + 0.06]], edge, { ends: false }); };
    { // Chapel Street
      k.home(201, 551); const [g, h, b] = front(N, 6.6, 25.5, 35.8, 2.95, H, wall), n = g.near, x = v => -h + v; cap(g, h); for (const t of [-1, 1]) slab(g, t * (h - 0.25) - 0.25, t * (h - 0.25) + 0.25, 3.4, H - 0.5, 0, 0.07, edge, T); strip(g, x(1.5), x(7.8), 6.3, 7.8, 5, greyG, 4); strip(g, x(10.4), x(17), 6.3, 7.8, 5, greyG, 4);
      slab(g, -h, h, 2.8, 3.3, b, 0.36, grey, T); mould(g, [[-h, 0], [h, 0]], [[0.02, 3.28], [0.16, 3.32], [0.16, 3.45], [0, 3.5]], edge); for (const [a, c] of [[0, 0.5], [4, 4.6], [8.2, 8.85], [13, 13.6], [18.4, 18.9]]) pier(g, x(a), x(c), 2.8, b, grey, 0.05);
      for (const [a, c, u] of [[0.5, 4, 3], [4.6, 5.4, 1], [7.4, 8.2, 1], [8.85, 13, 3], [15.5, 18.4, 2]]) { slab(g, x(a), x(c), -3, 0.7, b, 0.27, grey, T); shop(g, x(a), x(c), 0.72, 2.8, b + 0.2, greyG, u); } door(g, x(6.4), 1.5, 2.2, b, grey, 2); door(g, x(14.3), 1, 2.3, b, grey); quad(g, x(15.2), x(15.5), -0.3, 2.8, b + 0.2, flat('#a06a55')); lamps(g, [0.25, 4.3, 8.5, 13.3, 18.65].map(x), 1.9, 0.05);
    }
    { // 96 Orange Street: polished red-brown stone, the entrance raised in the middle and closed by a grille
      k.home(231, 597); const red = flat('#9a5c40'), whiteG = glazed('#dcdcd8'), [g, h, b] = front(E, -13.15, 9.1, 25.5, 2.95, H, wall), n = g.near, x = v => -h + v; cap(g, h); slab(g, h - 0.4, h, 3.4, H - 0.5, 0, 0.07, edge, T); strip(g, x(2), x(9.3), 6.4, 7.85, 5, whiteG); strip(g, x(11.4), x(20.3), 6.4, 7.85, 6, whiteG);
      for (const [a, c, y0, y1] of [[0, 6.3, 2.8, 3.4], [6.3, 7.5, 2.7, 4.35], [7.5, 13.1, 4, 4.35], [13.1, 14.3, 2.7, 4.35], [14.3, 2 * h, 2.8, 3.4]]) slab(g, x(a), x(c), y0, y1, y1 > 4 ? 0 : b, y1 > 4 ? 0.12 : 0.36, red, T); quad(g, x(7.5), x(13.1), 2.9, 4, 0.02, black);
      for (const [a, c] of [[0, 0.4], [6.9, 7.5], [13.1, 13.3], [2 * h - 0.6, 2 * h]]) pier(g, x(a), x(c), 2.8, b, red, 0.05); for (const y of row(0.25, 3.75, 12)) quad(n, x(7.5), x(13.1), y, y + 0.03, y > 2.9 ? 0.03 : b + 0.02, flat('#4a4d50')); // the grille
      for (const [a, c, u] of [[0.4, 5.4, 2], [13.3, 19.7, 3]]) { slab(g, x(a), x(c), -3, 0.45, b, 0.3, red, T); shop(g, x(a), x(c), 0.47, 2.8, b + 0.12, whiteG, u); } door(g, x(6.15), 1.1, 2.3, b, black); slab(g, x(14.3), x(14.55), 0.45, 2.8, b + 0.12, 0.1, white, T); door(g, x(20.35), 1.2, 2.15, b, white); shop(g, x(19.75), x(20.95), 2.2, 2.8, b, blackG, 1); shop(g, x(21), x(21.6), 0.4, 2.8, b, whiteG, 1); text(n, '96', x(20.35), 2.3, b + 0.03, 0.4, white, { center: true, bold: 0.13 });
      n.box(h - 0.2, 0.75, 0.1, 1.1, 3.5, 4.2, black, PL); n.box(h - 0.2, 0.75, 0.12, 0.8, 3.6, 4.1, white, PL);
    }
    { // Center Street: a blind window, two dark ways in; the taller block behind the grey neighbour is tan too
      k.home(180, 612); const [g, h, b] = front(S, -25.3, -8.5, 35.92, 3.9, H, wall), n = g.near; cap(g, h); quad(g, 0.6, 5.6, 5.6, 7.9, 0.02, flat('#c3beb4')); const oxide = flat('#4e2c28');
      slab(g, -h, -h + 1.2, -3, 3.9, b, -b, wall, PL); slab(g, 0, 1.6, -3, 3.9, b, -b, wall, PL); slab(g, h - 0.8, h, -3, 3.9, b, -b, wall, PL); quad(g, 1.6, h - 0.8, -0.3, 3.9, b + 0.02, oxide); slab(g, -h + 1.2, 0, 3.1, 3.9, b, -b, wall, PL); S.box(16.55, 11.45, 5.7, 3.7, 10.1, 12.75, wall, { ...PL, roof: tar });
    }
  }

  // ================================================================ The Archive II, 808: brick piers, grey panels, wide windows of three over three, a ground floor of pale blocks
  function archive2() {
    k.home(230, 571); const { S, E, N } = sides(230.25, 570.78, -28.27, -5.65), wall = brick(BRICK), grey = flat('#a3a29c'), stone = flat('#c5c4bf'), seam = flat('#aeada8'), frame = glazed('#c9cac6', '#5b7280'), low = glazed('#a7a9a7'), cap = flat('#6d625b'), D = 0.8, H = 20, ring = rect(0, 0, 26, 21.2);
    S.prism(ring, 4.5, H, wall, { ...PL, roof: tar }); S.box(-D / 2, D / 2, 26 - D, 21.2 - D, -3.5, 4.5, black, { ...PL, top: false, sides: i => i === 2 || i === 1 ? {} : { s: stone } }); S.band(ring, 16.35, 0.2, 0.12, stone); S.band(ring, 4.3, 0.28, 0.14, stone); mould(S, ring, [[0, H - 0.35], [0.12, H - 0.3], [0.3, H], [0.34, H + 0.2], [-0.3, H + 0.22]], cap, { loop: true });
    const street = (f, L, z0, bays, P, W, doors) => { const g = f.at(0, z0), n = g.near, xs = row(-(bays - 1) / 2 * P, (bays - 1) / 2 * P, bays);
      slab(g, -L / 2, L / 2, 3.5, 4.5, 0, 0.06, stone, T); g.face([[-L / 2, 3.5, 0.06], [L / 2, 3.5, 0.06], [L / 2, 3.5, -D], [-L / 2, 3.5, -D]], stone, { ...T, out: [0, -1, 0] }); const o = (P - W) / 2, w = W + 0.1;
      for (const [a, c] of [[-L / 2, xs[0] - w / 2], ...xs.slice(1).map(x => [x - P + w / 2, x - w / 2]), [xs[bays - 1] + w / 2, L / 2]]) { slab(g, a, c, -3.5, 3.5, -D, D + 0.06, stone, PL); for (const y of [1.2, 2.4]) quad(n, a, c, y, y + 0.04, 0.07, seam); if (a > -L / 2 && c < L / 2) lamps(g, [(a + c) / 2], 2.5, 0.06); }
      xs.forEach((x, i) => { quad(g, x - W / 2, x + W / 2, 4.62, 15.9, 0.015, grey); for (const [j, y] of [4.62, 7.65, 10.7, 13.75, 16.8].entries()) { tall(g, x, W, y, j === 4 ? 1.95 : 2.15, 0.03, frame, 0.68); }
        slab(g, x - w / 2, x + w / 2, -3.5, 0.25, -D, 0.15, stone, T); const z = 0.03 - D; if (doors.includes(i)) { door(g, x, 1.7, 2.45, z + 0.14, flat('#b5b8b8'), 2); shop(g, x - w / 2, x + w / 2, 2.5, 3.5, z, low, 3); for (const t of [-1, 1]) shop(g, x + t * (w / 2 + 0.85) / 2 - (w / 2 - 0.85) / 2, x + t * (w / 2 + 0.85) / 2 + (w / 2 - 0.85) / 2, 0.25, 2.5, z, low, 1); } else for (const [y0, y1] of [[0.25, 0.95], [0.95, 2.5], [2.5, 3.5]]) shop(g, x - w / 2, x + w / 2, y0, y1, z, low, 3); }); };
    street(N, 26, 10.6, 7, 3.55, 2.7, [1, 3, 5]); street(E, 21.2, 13, 5, 4, 3, [0]);
    const s = S.at(13, 10.6); for (const [x, ys] of [[-2.4, [4.62, 7.65, 10.7, 13.75, 16.8]], [-5.5, [4.62, 7.65, 10.7, 13.75, 16.8]], [-11.5, [16.8]], [-15.7, [16.8]]]) for (const y of ys) for (const [a, c] of [[y, y + 0.6], [y + 0.6, y + 1.95]]) shop(s, x - 1, x + 1, a, c, 0.03, frame, 2); // (of the back, what shows over the low neighbour)
    shop(s, -5.2, -1.4, 0.5, 3.4, 0.03, low, 3);
  }

  // ================================================================ Orange and Center Streets: painted grey, a shallow arch over every window, pilasters with finials
  function arches() {
    k.home(210, 620); const { S, E } = sides(204.04, 614.21, -29.93, -5.85), wall = flat(GREY), dark = flat('#8b8a87'), line = flat('#93928f'), glass = glazed('#3d3f40'), H = 9;
    const arc = (g, x, y, r, q) => { const R = (r * r + q * q) / (2 * q), a = Math.asin(r / R) * 180 / Math.PI; hood(g.near, x, y + q - R, 0, R - 0.13, R, 0.09, wall, { from: 90 - a, to: 90 + a, n: 6, sides: 'in' }); hood(g.near, x, y + q - R + 0.24, 0, R - 0.05, R, 0.05, dark, { from: 90 - a, to: 90 + a, n: 6, sides: 'in' }); };
    const side = (f, x0, x1, z0, bays, end, plan) => { const [g, h] = front(f, x0, x1, z0, -3, H, wall), n = g.near, P = 2 * h / bays; mould(g, [[-h, 0], [h, 0]], [[0, 4.2], [0.16, 4.26], [0.16, 4.5], [0, 4.55]], wall); mould(g, [[-h, 0], [h, 0]], [[0, H - 0.3], [0.12, H - 0.25], [0.12, H + 0.02], [0, H + 0.04]], wall);
      for (let i = 0; i < bays + end; i++) { const x = Math.min(h - 0.2, Math.max(-h + 0.2, -h + i * P)); slab(g, x - 0.19, x + 0.19, 5.35, H + 0.1, 0, 0.26, dark, T); n.spire(rect(x, 0.13, 0.38, 0.26), 5.35, 5, dark, T); n.lathe(x, 0.05, [[0.2, H + 0.1], [0.08, H + 0.3], [0.16, H + 0.48], [0.05, H + 0.62], [0, H + 0.95]], dark, { n: 6, flags: F.TRIM }); if (i && i < bays) quad(n, x - 0.05, x + 0.05, -0.6, 4.2, 0.02, dark); }
      for (let i = 0; i < bays; i++) { const x = -h + (i + 0.5) * P, w = P / 2 - 0.38; shop(g, x - w, x + w, 5.55, 5.98, 0.03, glass, 3); shop(g, x - w, x + w, 5.98, 7.5, 0.03, glass, 3); slab(n, x - w - 0.05, x + w + 0.05, 5.42, 5.52, 0, 0.1, wall, T); arc(g, x, 7.65, w, 0.6); arc(g, x, 2.95, w - 0.15, 0.62);
        const N = 9; for (let j = 0; j <= N; j++) { const u = x - w + 0.1 + (2 * w - 0.2) * j / N, t = (u - x) / w, y = 3.55 - 0.6 * t * t + 0.28; if (4.1 - y > 0.12) quad(n, u - 0.025, u + 0.025, y, 4.1, 0.012, line); if (!plan[i]) quad(n, u - 0.025, u + 0.025, 0.1, 0.75, 0.012, line); }
        for (const [a, c, u] of plan[i] ?? [[-w + 0.1, w - 0.1, 3]]) { shop(g, x + a, x + c, 1.3, 2.65, 0.03, glass, u); slab(n, x + a - 0.08, x + c + 0.08, 1.12, 1.26, 0, 0.08, wall, T); } }
      return [g, h, P]; };
    const [g, h, P] = side(E, -9.7, 9.5, 16.05, 4, 1, { 1: [[-1.95, 0.75, 3], [1.15, 1.95, 1]], 2: [[1, 2, 1]] }), x = -h + 2.5 * P; // Orange Street, with its door in the third bay
    slab(g, x - 2.15, x + 0.6, 2.72, 2.86, 0, 0.1, wall, T); quad(g, x - 2.05, x + 0.5, -0.4, 2.72, 0.02, flat('#33302f')); quad(g.near, x - 0.8, x - 0.76, 0, 2.6, 0.03, black); side(S, -16.1, 16.4, 9.45, 7, 1, {});
  }

  // ================================================================ 91 Orange: orange brick, pale lintels, a stretch of cream wall on the lane
  function flats() {
    k.home(241, 628); const { S, W } = sides(240.72, 627.15, -29.23, -5.8), wall = brick(ORANGE), cream = flat(CREAM), stone = flat('#cdbb9f'), green = glazed('#4f6b58', '#4c5763'), pairG = glazed('#6d7d73', '#55636b'), grey = flat('#4c5157'), greyG = glazed('#4c5157'), H = 15.3, ys = [4.05, 6.8, 9.55, 12.3], line = (g, a, c, y) => mould(g, [[a, 0], [c, 0]], [[0, y - 0.14], [0.14, y - 0.1], [0.14, y + 0.06], [0, y + 0.1]], stone);
    const win = (g, x, y, w, hgt, s = green) => { shop(g, x - w / 2, x + w / 2, y, y + hgt, 0.04, s, 1, hgt > 1 ? 2 : 1); slab(g.near, x - w / 2 - 0.25, x + w / 2 + 0.25, y + hgt + 0.04, y + hgt + 0.26, 0, 0.06, stone, T); slab(g.near, x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.16, y - 0.04, 0, 0.1, stone, T); };
    { // the lane
      const [g, h, b] = front(S, -9.95, 9.6, 17, 3, H, wall), x = v => -h + v; slab(g, x(4.3), x(15), 3.95, H - 0.5, 0, 0.05, cream, PL); line(g, -h, h, 3.85); line(g, x(4.3), x(15), 11.9); mould(g, [[-h, -0.3], [-h, 0], [h, 0], [h, -0.3]], [[0, H - 0.6], [0.16, H - 0.5], [0.16, H + 0.04], [-0.3, H + 0.06]], stone, { ends: false });
      for (const y of ys) { win(g, x(2.2), y, 1.35, 1.5); win(g, x(17.2), y, 1.35, 1.5); const c = g.at(0, 0.05); win(c, x(7), y + 0.35, 0.8, 0.95); win(c, x(12.4), y + 0.35, 0.8, 0.95); if (y < 12) { shop(c, x(8.75), x(10.6), y + 1.4, y + 3.05, 0.03, pairG, 2, 2); slab(c.near, x(8.5), x(10.85), y + 3.05, y + 3.2, 0, 0.08, stone, T); slab(c.near, x(8.6), x(10.75), y + 1.25, y + 1.4, 0, 0.1, stone, T); } }
      const holes = [[1.05, 3.1], [4.7, 8.1], [13.6, 16.2], [17.2, 18.6]]; [[0, holes[0][0]], ...holes.slice(1).map((q, i) => [holes[i][1], q[0]]), [holes[3][1], 2 * h]].forEach(([a, c]) => { pier(g, x(a), x(c), 3, b, wall); slab(g, x(a), x(c), -3, 0.75, 0, 0.05, stone, T); });
      for (const [a, c] of holes) shop(g, x(a), x(c), 0.1, 2.75, b + 0.02, blackG, c - a > 2.5 ? 2 : 1); for (const [a, c] of [holes[0], holes[3]]) slab(g, x(a) - 0.3, x(c) + 0.3, 2.75, 3.1, b, 0.06 - b, stone, T); quad(g, x(6.95), x(7.95), 0, 2.4, b + 0.05, white); for (const v of [13.75, 15]) quad(g, x(v), x(v + 1.05), 0.3, 2.6, b + 0.04, flat('#a9bdb4'));
    }
    { // Orange Street. Its upper windows are known from one row mirrored in the grey building opposite, and from the edge of the lane's photograph
      const [g, h, b] = front(W, -13.1, 17.05, 9.6, 3, H, wall), n = g.near, x = v => h - v; line(g, -h, h, 3.85); mould(g, [[-h, 0], [h, 0], [h, -0.3]], [[0, H - 0.6], [0.16, H - 0.5], [0.16, H + 0.04], [-0.3, H + 0.06]], stone, { ends: false }); // (x: from the corner of the lane)
      for (const y of ys) { for (const v of [2.55, 6.5]) win(g, x(v), y, 1.35, 1.5); for (const v of [10.35, 15.7, 20.3, 24.4, 28]) { shop(g, x(v) - 1, x(v) + 1, y, y + 1.5, 0.04, green, 2, 2); slab(n, x(v) - 1.2, x(v) + 1.2, y + 1.5, y + 1.72, 0, 0.06, stone, T); slab(n, x(v) - 1.1, x(v) + 1.1, y - 0.14, y, 0, 0.1, stone, T); } }
      const holes = [[1.1, 2.9], [4.1, 9.5], [10.7, 16.1], [17.3, 22.7], [23.9, 29.2]]; [[0, holes[0][0]], ...holes.slice(1).map((q, i) => [holes[i][1], q[0]]), [holes[4][1], 2 * h]].forEach(([a, c]) => { pier(g, x(c), x(a), 3, b, wall); slab(g, x(c), x(a), -3, 0.6, 0, 0.05, stone, T); });
      shop(g, x(2.9), x(1.1), 0.2, 2.75, b + 0.02, blackG, 1); slab(g, x(3.2), x(0.8), 2.7, 3.05, b, 0.06 - b, stone, T);
      holes.slice(1).forEach(([a, c], i) => { slab(g, x(c), x(a), 2.5, 3, b, 0.22, grey, T); slab(g, x(c), x(a), -3, 0.5, b, 0.12, grey, T); const m = x((a + c) / 2); shop(g, x(c), m, 2, 2.5, b + 0.04, greyG, 4); shop(g, m, x(a), 2, 2.5, b + 0.04, greyG, 4); shop(g, x(c), m, 0.5, 2, b + 0.04, greyG, 1); door(g, m + 1.15, 1.05, 2, b + 0.05, grey); shop(g, m, m + 0.6, 0.5, 2, b + 0.04, greyG, 1); shop(g, m + 1.7, x(a), 0.5, 2, b + 0.04, greyG, 1); if (!i) text(n, '91', m + 1.15, 1.5, b + 0.09, 0.2, white, { center: true, bold: 0.14 }); });
      // the round sign of the wine bar on the corner, and its banner
      const s = W.at(16.6, 10.9, 90), z = 0.06, wine = flat('#a03044'); for (const [f, t] of [[s, 1], [s.at(0, 0, 180), -1]]) { const p = f.near; p.face(Array.from({ length: 16 }, (_, i) => [0.62 * Math.cos(i * Math.PI / 8), 3.25 + 0.62 * Math.sin(i * Math.PI / 8), z]), white, { ...T, out: OUT }); hood(p, 0, 3.25, z, 0.55, 0.62, 0.02, wine, { from: 200, to: 420, n: 10, sides: 'in' }); text(p, 'VINAS', 0, 3.2, z + 0.02, 0.24, black, { center: true, bold: 0.12 }); quad(p, -0.4, 0.4, 4.3, 7.6, z - 0.03, white); }
      for (const y of [2.55, 3.95, 7.6]) n.box(h - 0.45, 0.6, 0.05, 1.2, y, y + 0.05, black, { ...T });
    }
  }
}
