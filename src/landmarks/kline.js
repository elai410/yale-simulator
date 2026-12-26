// Kline Tower (Philip Johnson and Richard Foster, 1964-66), the top of Science Hill, and the glass pavilion beside it. The
// plan is a stubby cross on a grid of 3 m bays. A round brick shaft stands on every grid point; sandstone-coloured bands tie them
// together at each of the twelve window storeys, and they run free at the foot (a colonnade) and at the top (three-storey slots).
import { offset, rect } from '../landmark-kit.js';

export const name = 'Kline Tower', replaces = ['w228325196', 'w749462350', 'm6247', 'm2575'];
const P = 3.02, R = 0.88, STOREY = 3.66, BAND = 1.24, X = i => -12.5 + i * P, Z = j => -23.9 + j * P;
// The cross, corner by corner (grid numbers) from the front left, anticlockwise as seen from above; the bays between, and whether they have windows.
const CORNERS = [[1, 15], [6, 15], [6, 12], [7, 12], [7, 3], [6, 3], [6, 0], [1, 0], [1, 3], [0, 3], [0, 12], [1, 12]], N = CORNERS.length, inner = i => i % 3 === 2;
const EDGES = CORNERS.map(([i, j], e) => { const [a, b] = CORNERS[(e + 1) % N], n = Math.abs(a - i) + Math.abs(b - j), d = [(a - i) / n, (b - j) / n]; return { a: [X(i), Z(j)], b: [X(a), Z(b)], n, d, out: [-d[1], d[0]], windows: e % 3 === 0 }; });
const move = (p, o, q = [0, 0], t = 0) => [p[0] + o[0] * t + q[0] * t, p[1] + o[1] * t + q[1] * t];
// The outline grown by o, its outer corners rounded like the shafts that stand in them.
const outline = o => CORNERS.flatMap((_, i) => { const u = EDGES[(i + N - 1) % N].out, v = EDGES[i].out, p = EDGES[i].a; return inner(i) ? [move(p, u, v, o)] : [0, 1, 2, 3].map(k => { const c = Math.cos(k * Math.PI / 6) * o, s = Math.sin(k * Math.PI / 6) * o; return [p[0] + u[0] * c + v[0] * s, p[1] + u[1] * c + v[1] * s]; }); });

export function build(k) {
  k.home(409.5, -752.7); const f = k.at(409.49, -752.74, -14.81, 13.7), F = k.F; // +z looks south over the lawn
  const brick = k.style('brownBrick', { wall: '#80564e', trim: '#80564e', roof: '#a5907f', win: { type: 'none' } }), shaft = k.style('brownBrick', { wall: '#916a60', trim: '#916a60', win: { type: 'none' } });
  const band = k.style('brownBrick', { wall: '#af8d7e', trim: '#af8d7e', roof: '#a08a7e', mat: 'plain', win: { type: 'none' } });
  const windows = k.style('brownBrick', { wall: '#6a463e', trim: '#4a3936', glass: '#3a434e', floorH: STOREY, base: null, cornice: null, win: { type: 'punched', w: 2, h: STOREY - BAND - 0.02, sp: P, sill: 0.02 } });
  const slots = k.style('brownBrick', { wall: '#3d3431', trim: '#3d3431', glass: '#465260', floorH: 5.7, base: null, cornice: null, win: { type: 'punched', w: 2.2, h: 5.2, sp: P, sill: 0.15 } }), lobby = k.style('glassy', { wall: '#3f3632', trim: '#3f3632', glass: '#333a43', floorH: 7.8, win: { type: 'curtain_wall', sp: P, sill: 0.02 } });
  const plain = { plain: true }, LOW = 8.1, TOP = LOW + BAND + 12 * STOREY, HEAD = 64.9, ROOF = 66.7; // foot of the lowest band, sill and head of the slots at the top

  // the thirteen bands and the head of the tower, one ring each
  const ring = outline(0.98); for (let i = 0; i <= 12; i++) { const y = LOW + i * STOREY; f.prism(ring, y, y + BAND, band, { ...plain, roof: band }); f.cap(ring, y, band, { up: false }); }
  f.prism(ring, HEAD, ROOF, band, { ...plain, roof: brick }); f.cap(ring, HEAD, band, { up: false }); f.band(outline(0.98), ROOF - 0.35, 0.36, 0.1, band);

  const pier = (x, z, y0, y1, a, w, n) => f.cyl(x, z, R, y0, y1, shaft, { cap: false, n, from: a - w, to: a + w }), deg = v => Math.atan2(v[0], v[1]) * 180 / Math.PI;
  EDGES.forEach((e, i) => {
    const at = (t, o) => [e.a[0] + e.d[0] * t + e.out[0] * o, e.a[1] + e.d[1] * t + e.out[1] * o], L = e.n * P, turn = deg(e.out), wall = (o, y0, y1, s, opt = {}, grow = 0) => f.wall(at(-grow, o), at(L + grow, o), y0, y1, s, opt);
    if (e.windows) wall(0.2, LOW, TOP, windows, { bays: e.n, foot: LOW + BAND - STOREY, low: STOREY - 0.1 }, 0.15); // window storeys, deep behind the shafts
    else { const [s, t] = inner(i) ? [0.86, 0] : [0, e.n > 1 || inner((i + 1) % N) ? 0.86 : 0]; f.wall(at(s, 0.86), at(L + t, 0.86), LOW, TOP, brick, plain); } // blank ends, flush with the shafts
    wall(-0.35, TOP - 0.1, HEAD, slots, { bays: e.n, foot: TOP }, 0.15); f.wall(at(inner(i) ? -1.5 : 1.5, -1.5), at(inner((i + 1) % N) ? L + 1.5 : L - 1.5, -1.5), 0.2, LOW, lobby, { bays: e.n, foot: 0.25 }); // slots; the glass hall behind the colonnade
    for (let j = 0; j < e.n; j++) { const [x, z] = at(j * P, 0), corner = j === 0 && !inner(i);
      if (corner) pier(x, z, LOW, HEAD, turn - 45, 135, 9); else if (e.windows) pier(x, z, LOW, HEAD, turn, 90, 6); else pier(x, z, TOP, HEAD, inner(i) && !j ? turn + 45 : turn, inner(i) && !j ? 45 : 90, 6);
      f.cyl(x, z, 0.95, 0, LOW, shaft, { cap: false, n: 12 }); }
    if (!e.windows) for (let j = 1; j < e.n; j++) f.near.wall(at(j * P - 0.04, 0.89), at(j * P + 0.04, 0.89), LOW, TOP, windows, plain); // the joint where a shaft would stand
  });
  f.prism(offset(CORNERS.map(([i, j]) => [X(i), Z(j)]), 1.35), -12, 0.25, band, plain); // the sandstone terrace, a storey high where the hill falls away

  pavilion(k);
}

// The pavilion with Steep Cafe (Pelli Clarke Pelli, 2019), its terrace towards Sachem's Wood and the birch plaza behind it (Reed Hilderbrand).
// Edges from the 2023 scan and aerial photo, the rest from photographs. x runs to the Yale Science Building, z south to the lawn, y = 0 is the cafe's floor.
function pavilion(k) {
  const g = k.at(425, -745, -16.2, 13.7), n = g.near, F = k.F, plain = { plain: true }, flat = c => k.style('concrete', { wall: c, trim: c, roof: c, mat: 'plain', win: { type: 'none' } });
  const shade = flat('#84503f'), rib = flat('#6b3f33'), fascia = flat('#9d958b'), white = flat('#e6e0d5'), roof = flat('#d3cdc2'), stone = flat('#dedad1'), riser = flat('#bfb9ae'), paver = flat('#aaa6a0'), slab = flat('#a8988c'), green = flat('#688f54'), iron = flat('#34363a'), wood = flat('#a98a63'), blue = flat('#5d6e7d');
  const pane = h => k.style('glassy', { wall: '#3b3d40', trim: '#3b3d40', glass: '#5b6b7a', floorH: h, win: { type: 'curtain_wall', sp: 2.13, sill: 0.02 } }), glass = pane(3.55);
  const box = (f, x0, x1, z0, z1, y0, y1, s, o) => f.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1, s, { ...plain, ...o }), X0 = -0.7, X1 = 18.9, Z0 = -13.4, Z1 = 13.2, M = (X0 + X1) / 2;

  // the glass hall under its metal edge, and the sunshade: deep over the terrace, shallower over the plaza, narrow along the sides
  const hall = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]]; g.prism(hall, -1.2, 7.1, glass, { top: false, foot: 0, sides: i => ({ bays: i % 2 ? 12 : 9 }) }); g.prism(hall, 7.1, 8, fascia, { ...plain, roof }); g.parapet(hall, 8, 0.65, fascia, { th: 0.3 });
  for (const x of [4.6, 12]) box(g, x - 0.85, x + 0.85, -4.2, 4.6, 8, 9.25, fascia);
  const S = [-3, 21.2, -17.4, 19], Y = 7.02; for (const r of [[S[0], S[1], Z1, S[3]], [S[0], S[1], S[2], Z0], [S[0], X0, Z0, Z1], [X1, S[1], Z0, Z1]]) box(g, ...r, Y, Y + 0.14, shade);
  for (let i = -5; i <= 5; i++) for (const [a, b] of [[Z1, S[3]], [S[2], Z0]]) for (const [y0, y1] of [[Y - 0.16, Y], [Y + 0.14, Y + 0.26]]) box(n, M + i * 2.13 - 0.06, M + i * 2.13 + 0.06, a, b, y0, y1, rib); // its ribs, seen from below and from above
  for (let i = 0; i < 13; i++) for (const [a, b] of [[S[0], X0], [X1, S[1]]]) box(n, a, b, Z0 + 0.6 + i * 2.13 - 0.06, Z0 + 0.6 + i * 2.13 + 0.06, Y + 0.14, Y + 0.26, rib);
  for (let i = -2; i <= 2; i++) g.cyl(M + i * 4.26, 16.2, 0.14, -0.6, Y, white, { cap: false, n: 8 });

  // the link to the tower: a low glass passage between two entrances, reaching in between the tower's shafts
  g.prism(rect(-5.4, -3.25, 9.4, 15.1), -1.2, 3.1, pane(3.1), { top: false, foot: 0, sides: i => ({ bays: i % 2 ? 7 : 4 }) }); g.prism(rect(-5.4, -3.25, 9.8, 15.5), 3.1, 3.85, fascia, { ...plain, roof });
  for (const [z, t] of [[4.3, 1], [-10.8, -1]]) { const d = n.at(-3.6, z, t > 0 ? 0 : 180); box(d, -1.7, 1.7, 0, 1.5, 2.66, 2.86, fascia); for (const x of [-1.25, 0, 1.25]) box(d, x - 0.06, x + 0.06, 0, 0.14, -0.3, 2.66, iron); box(d, -1.25, 1.25, 0, 0.14, 2.5, 2.66, iron); }

  // the terrace: pavers up to a curved bench of white stone, two broad tiers below it, stairs down at either end
  const C = [M + 1, 4.2], RAD = Math.PI / 180, arc = (r, a, b) => { const m = Math.max(2, Math.ceil(Math.abs(b - a) / 6)); return Array.from({ length: m + 1 }, (_, i) => { const t = (a + (b - a) * i / m) * RAD; return [C[0] + Math.sin(t) * r, C[1] + Math.cos(t) * r]; }); };
  const tier = (r0, r1, a, b, y0, y1) => g.prism([...arc(r1, a, b), ...arc(r0, b, a)], y0, y1, riser, { ...plain, roof: stone }), T = -0.08, W = -45, E = 42;
  g.prism([[-10.2, 13], [-10.2, 18.6], ...arc(20.2, W, E), [24.6, 13]], -3, T, paver, plain);
  tier(20.2, 20.8, -29, 27, -3, T + 0.45); tier(20.8, 23.5, -20, 25, -3, -0.4); tier(23.5, 25.2, -20, 25, -3, -0.88);
  for (const [a, b, m] of [[W, -20, 10], [25, 37, 7]]) { let y = T; for (let i = 0; i < m; i++) { const r = 20.2 + i * 5 / m, R = r + 5 / m, land = Math.max(...[r, r + 2.5 / m, R].flatMap(q => arc(q, a, b)).map(p => { const [x, , z] = g.pt([p[0], 0, p[1]]); return k.ground(x, z) - 13.7; }));
    tier(r, R, a, b, -3, y = Math.min(y, Math.max(T - (i + 1) * 0.16, land + 0.08))); } } // (never below the land they lie on)
  const quad = (x, z, w, d, y, s) => n.face([[x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d]], s, { flags: F.TRIM, out: [0, 1, 0] });
  for (let i = 0; i < 30; i++) quad(-6 + (i * 7 % 30), 13.6 + (i * 5 % 9) * 0.68, 0.42, 1.3, T + 0.012, stone); // light slabs among the grey ones
  for (const [x, z] of [[1.2, 17.6], [4.4, 19.7], [7.2, 17.7], [10.4, 20.6], [13.2, 17.9], [16.3, 19.8], [18.6, 17.4]]) { // tables and chairs
    box(n, x - 0.45, x + 0.45, z - 0.45, z + 0.45, T + 0.7, T + 0.75, blue); box(n, x - 0.05, x + 0.05, z - 0.05, z + 0.05, T, T + 0.7, iron, { top: false });
    for (const t of [-1, 1]) { const c = n.at(x + t * 0.8, z, t * 90, T); box(c, -0.22, 0.22, -0.22, 0.22, 0.4, 0.46, blue); box(c, -0.22, 0.22, 0.18, 0.22, 0.46, 0.85, blue); for (const u of [-0.19, 0.19]) box(c, u - 0.02, u + 0.02, -0.18, 0.2, 0, 0.4, iron, { top: false }); }
  }

  // the plaza: a stone floor a step above the walks, clipped green round it and along the glass, young trees in their beds
  const P = [-3.8, 21.4, -40, -20.6], y = 0.45, hedge = (x0, x1, z0, z1, y0 = y, h = 0.42) => { const r = rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0), q = rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 - 0.24, z1 - z0 - 0.24); g.loft(r, y0 - 0.1, q, y0 + h, green, { flags: F.PLAIN, top: true }); };
  box(g, ...P, -1.6, y, slab); for (const [a, b, c, d] of [[P[0] - 0.05, P[1] + 0.05, P[2] - 0.05, P[2] + 0.4], [P[1] - 0.4, P[1] + 0.05, P[2] + 0.4, -32.8], [P[1] - 0.4, P[1] + 0.05, -30.6, P[3]], [P[0] - 0.05, P[0] + 0.4, P[2] + 0.4, -29.8], [P[0] - 0.05, P[0] + 0.4, -27.6, P[3]]]) box(g, a, b, c, d, y - 0.2, y + 0.16, stone);
  hedge(P[0] + 0.45, P[1] - 0.45, P[2] + 0.45, P[2] + 2.4); for (const [a, b] of [[-37.5, -32.9], [-30.5, -20.7]]) hedge(P[1] - 2.2, P[1] - 0.45, a, b); for (const [a, b] of [[-37.5, -29.9], [-27.5, -20.7]]) hedge(P[0] + 0.45, P[0] + 2.2, a, b); hedge(-1.4, 19, -22, -20.7);
  box(g, X0, X1, -17.4, Z0, -1.2, 0.2, stone); hedge(X0 + 0.2, X1 - 0.2, -17.2, Z0 - 0.1, 0.2, 0.35);
  for (const [x, z, t] of [[P[0], -28.7, -1], [P[1], -31.7, 1]]) box(g, x + (t < 0 ? -0.4 : 0), x + (t < 0 ? 0 : 0.4), z - 1.1, z + 1.1, -1.2, y - 0.17, stone);
  for (const [x, z] of [[17.2, -34.1], [2.3, -35], [2.6, -26.8], [16.2, -26.6], [11.7, -24.2], [8.1, -29.4], [7.4, -34.6], [12.4, -29.5]]) hedge(x - 0.85, x + 0.85, z - 0.85, z + 0.85, y, 0.14);
  for (const [x, z, turn] of [[10.7, -34.8, 0], [15.6, -30.6, 90], [5.4, -25.8, 90], [4.6, -31.4, 0]]) { const t = n.at(x, z, turn, y); box(t, -0.95, 0.95, -0.36, 0.36, 0.72, 0.78, wood); for (const s of [-1, 1]) { box(t, -0.95, 0.95, s * 0.78 - 0.15, s * 0.78 + 0.15, 0.43, 0.48, wood); box(t, s * 0.6 - 0.05, s * 0.6 + 0.05, -0.86, 0.86, 0.34, 0.43, iron); box(t, s * 0.6 - 0.05, s * 0.6 + 0.05, -0.3, 0.3, 0, 0.72, iron, { top: false }); } }
  for (const [x, z] of [[14.6, -33], [9.9, -26.6], [3.6, -29.2]]) { n.cyl(x, z, 0.07, y, y + 5, rib, { cap: false, n: 8 }); n.cyl(x, z, 0.75, y + 5, y + 5.07, white, { n: 16 }); n.cap(ring(x, z), y + 5, white, { up: false }); g.light(x, y + 0.4, z, 7, 5, 0.5); }
}
const ring = (x, z) => Array.from({ length: 16 }, (_, i) => [x + Math.sin(i * Math.PI / 8) * 0.75, z + Math.cos(i * Math.PI / 8) * 0.75]);
