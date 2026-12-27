// Whitney Avenue and Sachem Street, north of the School of Management, after photographs: 221 Whitney Avenue (1957), a limestone box with strips
// of dark glass; the Masonic Temple (1926), its Ionic columns in a deep porch over broad granite steps; Yale's Anthropology Department, a yellow
// clapboard house of 1835 with a stuccoed wing; Founders Hall, brick painted dark grey. The walls no photograph shows are left plain:
// 221's north and east, the Temple's north and back, the south side of Anthropology's wing, all of Founders Hall but its front on Prospect Street.
import { offset } from '../landmark-kit.js';
import { stuff } from './arts-parts.js';

const none = { win: { type: 'none' } }, GREY = '#666c71';
export const name = 'Whitney Avenue north', replaces = ['w209057565', 'w210260688', 'm6246', 'w228324286'];
export const styles = {
  w209100060: ['concrete', { wall: '#ddd5c5', trim: '#ddd5c5', roof: '#a9a59b', parapet: 0.5, ...none }],
};
const R = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], plain = { plain: true };

export function build(k) { services(k); temple(k); anthropology(k); founders(k); }

function services(k) { // 221 Whitney Avenue: nine strips to the avenue, two at the south end
  k.home(639, -695); const f = k.at(638.88, -694.97, -19.57, 0.5), stone = stuff(k, '#ddd5c5'), granite = stuff(k, '#3a3d42'), rail = stuff(k, '#4a9a8f');
  const glass = stuff(k, '#2b3138', { glass: '#4a5866', floorH: 3.6, win: { type: 'curtain_wall', w: 1.12, h: 2.05, sp: 1.2, sill: 0.1 } }), TOP = 21.3;
  const strip = (g, x) => { g.wall([x - 1.2, 0.05], [x + 1.2, 0.05], 0.1, TOP, glass, { bays: 2 }); g.near.box(x, 0.06, 0.09, 0.08, 0.1, TOP, granite, plain); };
  const w = f.at(-11.35, 0.55, -90 - 0.41, 0).at(0, 0.03), s = f.at(-2.65, 21.45, 0); for (let i = 0; i < 9; i++) strip(w, -17.55 + i * 4.39); for (const x of [-5.55, -1.15]) strip(s, x);
  const X = -17.55 + 6 * 4.39; w.box(X, 0.3, 3.1, 0.6, -0.8, 4.1, granite, plain); w.box(X, 0.62, 2.1, 0.06, 0, 3.4, stuff(k, '#20262c'), plain); // the entrance, framed in dark granite
  const n = w.near; n.box(X + 5.2, 2.6, 11.5, 0.18, -1, 0.35, stone, plain); for (let i = 0; i <= 6; i++) n.box(X - 0.4 + i * 1.88, 2.6, 0.06, 0.06, 0.35, 1.35, rail, plain); for (let i = 0; i < 4; i++) n.box(X + 5.2, 2.6, 11.4, 0.05, 0.55 + i * 0.25, 0.6 + i * 0.25, rail, plain);
}

function temple(k) { // the Masonic Temple, 285 Whitney Avenue
  k.home(692, -850); const f = k.at(700.15, -843.3, -28.2, 2), A = [-21.8, -12.4], B = [-18.7, 12.4], W = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const g = f.at((A[0] + B[0]) / 2, 0, -Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI), n = g.near, S = 2.85, P = 2.5 * S, H = W / 2, D = 2.6; // in g the front stands at z = 0, x runs north to south; P: half the porch
  const brick = stuff(k, '#7d4a40', { mat: 'brick', trim: '#ded2b8' }), stone = stuff(k, '#ded2b8'), granite = stuff(k, '#aeb0ae', { mat: 'ashlar' }), step = stuff(k, '#b9bbb8'), roof = stuff(k, '#a39d95'), iron = stuff(k, '#3a3535'), door = stuff(k, '#2c3036'), globe = stuff(k, '#f4efe0');
  const sash = stuff(k, '#ded2b8', { glass: '#4c555f', win: { type: 'sash', w: 1.2, h: 1.9, sp: 3 } }), lattice = stuff(k, '#ded2b8', { glass: '#4a4642', win: { type: 'grid', w: 1, h: 1.5, sp: 3 } });
  const BASE = 2.2, ENT = 12, COR = 13.5, TOP = 16.1, back = f.k && [[21.6, -12.4], [21.6, 12.3]], local = p => { const [X, , Z] = f.pt([p[0], 0, p[1]]), d = g.dir([1, 0, 0]), e = g.dir([0, 0, 1]), o = [X - g.x, Z - g.z]; return [o[0] * d[0] + o[1] * d[2], o[0] * e[0] + o[1] * e[2]]; };
  const b = back.map(local), whole = [[-H, 0], [H, 0], b[1], b[0]], ring = [[-H, 0], [-P, 0], [-P, -D], [P, -D], [P, 0], [H, 0], b[1], b[0]];
  g.prism(whole, -1.5, BASE, granite, { ...plain, roof: step }); g.prism(ring, BASE, ENT, brick, { ...plain, top: false }); g.band(whole, BASE, 0.45, 0.1, stone);
  g.prism(whole, ENT, COR, stone, plain); g.band(whole, COR - 0.75, 0.2, 0.18, stone); g.band(whole, COR - 0.5, 0.5, 0.75, stone, { slope: 0.12 }); g.prism(offset(whole, -0.15), COR, TOP, brick, { ...plain, roof }); g.band(offset(whole, -0.15), TOP - 0.55, 0.55, 0.12, stone);
  for (const t of [-1, 1]) g.box(t * (P + 0.75), 0.08, 1.5, 0.3, BASE, ENT, stone, plain); for (let i = 0; i < 4; i++) g.column((i - 1.5) * S, -0.62, BASE, ENT, 0.56, stone, { n: 16 });
  // inside the porch: stone below, brick above with a belt, five lattices, the door under its broken pediment
  g.box(0, -D + 0.05, 2 * P, 0.1, BASE, 6.75, stone, plain); g.box(0, -D + 0.05, 2 * P, 0.16, 8.6, 9, stone, plain); g.cap([[-P, 0], [P, 0], [P, -D], [-P, -D]], ENT, stone, { up: false });
  for (let i = -2; i <= 2; i++) { g.open(i * S, 9, -D, 1.15, 1.6, lattice, { m: 0.08 }); g.open(i * S, COR + 0.45, -0.15, 0.62, 1.15, lattice, { m: 0.22, proud: 0.1 }); }
  for (const t of [-1, 1]) { g.open(t * 2 * S, 3, -D + 0.1, 1.25, 2, sash, { m: 0.14 }); g.open(t * S, 3.2, -D + 0.1, 0.8, 1.4, lattice, { m: 0.28, proud: 0.09 }); }
  g.box(0, -D + 0.14, 1.95, 0.16, BASE, 6, door, plain); for (const t of [-1, 1]) { n.box(t * 1.1, -D + 0.2, 0.26, 0.2, BASE, 6, stone, plain); g.face([[t * 1.35, 6.95, -D + 0.3], [t * 1.35, 7.15, -D + 0.3], [t * 0.4, 7.95, -D + 0.3], [t * 0.4, 6.95, -D + 0.3]], stone, { out: [0, 0, 1] }); } n.box(0, -D + 0.25, 2.8, 0.3, 6.7, 6.95, stone, plain); n.box(0, -D + 0.25, 0.5, 0.2, 6.95, 7.7, stone, plain);
  // each end bay: a framed window with a small balustrade, a plainer one above, a vent in the base; the driveway side: three rows as far back as the photograph sees
  for (const t of [-1, 1]) { const x = t * (H + P + 1.5) / 2; g.open(x, 3.35, 0, 1.25, 2, sash, { m: 0.3, proud: 0.1 }); n.box(x, 0.12, 1.8, 0.24, 5.65, 6.4, stone, plain); n.box(x, 0.12, 1.8, 0.24, 2.65, 3.1, stone, plain); g.open(x, 9, 0, 1.25, 1.9, sash, { m: 0.25, proud: 0.09 }); g.open(x, 0.9, 0, 1.5, 0.8, lattice, { m: 0.03 }); }
  const s = f.at(-18.7, 12.4, 0); for (const x of [1, 2.75, 4.7, 6.6]) for (const y of [3.1, 6.3, 9.3]) s.open(x, y, 0, 0.85, 1.75, sash, { m: 0.12 });
  // the granite steps between their cheeks, a globe lamp on either, two handrails and two flagpoles
  const N = 13, run = 0.34, w = 2 * P + 0.6; g.at(0, 0).steps(0, 0, w, N, step, { rise: BASE / N, run }); g.box(0, N * run / 2, w, N * run, -1.5, 0, step, { ...plain, top: false });
  for (const t of [-1, 1]) { const x = t * (w / 2 + 0.55); g.box(x, 1.7, 1.1, 3.4, -1.5, BASE + 0.1, granite, plain); g.band(R(x - 0.55, x + 0.55, 0, 3.4), BASE - 0.12, 0.22, 0.08, step); n.cyl(x, 2.7, 0.2, BASE + 0.1, BASE + 2.1, stone, { n: 8 }); n.ball(x, 2.7, BASE + 2.35, 0.27, globe);
    n.face([[t * 1, BASE + 0.9, 0], [t * 1, 0.9, N * run], [t * 1, 0.98, N * run], [t * 1, BASE + 0.98, 0]], iron, { out: [1, 0, 0] }); n.face([[t * 1, BASE + 0.9, 0], [t * 1, 0.9, N * run], [t * 1, 0.98, N * run], [t * 1, BASE + 0.98, 0]], iron, { out: [-1, 0, 0] }); for (const q of [0, 0.5, 1]) n.box(t * 1, q * N * run, 0.05, 0.05, BASE * (1 - q) - 0.05, BASE * (1 - q) + 0.92, iron, plain);
    n.cyl(t * S * 2, N * run + 0.8, 0.07, -0.3, 13, globe, { n: 6 }); }
}

function anthropology(k) { // 10 Sachem Street: +x faces Whitney Avenue, -z Sachem Street
  k.home(492, -532); const f = k.at(491.84, -532, -16.75, 0.9), LOW = -2.4, white = stuff(k, '#f2eee2'), roof = stuff(k, '#8d8b86');
  const yellow = stuff(k, '#efe2b4', { mat: 'clapboard', trim: '#f2eee2' }), stucco = stuff(k, '#d5c7a6', { trim: '#f2eee2' }), red = stuff(k, '#b87c5e', { mat: 'ashlar' }), S = { trim: '#f2eee2', glass: '#4b555f' };
  const sash = stuff(k, '#f2eee2', { ...S, win: { type: 'sash', w: 1.1, h: 2, sp: 3 } }), pane = stuff(k, '#f2eee2', { ...S, win: { type: 'grid', w: 1.3, h: 1.8, sp: 3 } });
  const E = f.at(0, 0, 90), WEST = f.at(0, 0, -90), N = f.at(0, 0, 180), row = (g, at, xs, y, w, h, s, m = 0.11) => { for (const x of xs) g.open(x, y, at, w, h, s, { m, proud: 0.05 }); }; // seen from the east x runs to the north (-z), from the west to the south, from the north to the west (-x)
  const block = (r, base, y, wall, belt, foot = red) => { f.prism(r, LOW, base, foot, { ...plain, top: false }); f.prism(r, base, y, wall, { ...plain, top: false }); f.band(r, belt, 0.22, 0.06, white); }, eaves = (r, o, y) => f.prism(offset(r, o), y, y + 0.32, white, { ...plain, roof });
  // the house: the body with a pavilion on either side of the porch, its attic, a lower wing to the south and one to the north
  const house = [[1.6, 10.9], [15.6, 10.9], [15.6, 7.5], [14, 7.5], [14, 1.9], [15.6, 1.9], [15.6, -1.5], [1.6, -1.5]], attic = R(2.4, 13.2, -0.6, 10), south = R(-0.2, 6.4, 10.9, 16.6), north = R(2.4, 9.5, -16.6, -1.5);
  block(house, 1, 8.75, yellow, 4.75); eaves(house, 0.95, 8.75); f.prism(attic, 9.05, 11.9, yellow, { ...plain, roof }); f.band(attic, 11.1, 0.14, 0.08, white); f.band(attic, 11.75, 0.15, 0.12, white);
  block(south, 1, 8.1, yellow, 4.75); eaves(south, 0.75, 8.1); block(north, 1, 7.15, yellow, 4.4); eaves(north, 0.6, 7.15);
  for (const z of [9.2, 0.2]) { row(E, 15.6, [-z], 1.35, 1.15, 2.6, sash); row(E, 15.6, [-z], 5.55, 1.15, 1.95, sash); } row(E, 14, [-6.5, -2.9], 1.35, 1.1, 2.6, sash); row(E, 14, [-6.5, -2.9], 5.55, 1.05, 1.95, sash);
  row(E, 13.2, [-9, -6.85, -4.7, -2.55, -0.4], 9.75, 1.1, 0.95, pane, 0.08); row(f, 10.9, [8, 10.6, 13.4], 1.35, 0.95, 2.6, sash); row(f, 10.9, [8, 10.6, 13.4], 5.55, 0.95, 1.95, sash); row(f, 10, [5, 7.2, 10.4], 9.75, 1.1, 0.95, pane, 0.08); // (front, then the south side)
  row(E, 6.4, [-15.2, -12.4], 1.35, 1.2, 2.5, sash); E.open(-13.7, 5.5, 6.4, 2.6, 1.7, pane, { m: 0.12, proud: 0.05 }); row(WEST, -2.4, [-14.4, -11.4, -8.4], 1.45, 1.1, 2, sash); row(E, 9.5, [5.5, 9], 5.1, 0.95, 1.4, sash); // the wings
  // the porch: four round columns, a balcony with crossed rails on its roof, the double door, wooden steps
  const p = E.at(-4.7, 14), q = p.near, F = 0.95, C = 4.25, fx = (g, x0, x1, z, y, h) => { for (const [a, b] of [[y, y + 0.09], [y + h - 0.1, y + h]]) g.box((x0 + x1) / 2, z, x1 - x0, 0.08, a, b, white, plain); }; // (p: x to the north, z out to the avenue)
  p.box(0, 2.1, 8.4, 4.2, F - 0.2, F, white, plain); p.box(0, 2, 7.9, 3.7, LOW, F - 0.2, stuff(k, '#d9d2c2'), { ...plain, top: false }); p.box(0, 2.15, 8.8, 4.5, C, C + 0.6, white, { ...plain, roof: white }); for (const x of [-3.7, -1.35, 1.35, 3.7]) p.cyl(x, 3.75, 0.21, F, C, white, { cap: false, n: 12 });
  p.open(0, F + 0.02, 0, 1.9, 2.75, stuff(k, '#f2eee2', { ...S, win: { type: 'door', w: 1.9, h: 2.75, sp: 3 }, doorCol: '#ece7da' }), { m: 0.15 }); p.open(0, 5.45, 0, 1.4, 2.2, pane, { m: 0.12 });
  for (const [a, b] of [[-3.7, -1.35], [1.35, 3.7]]) { fx(q, a, b, 3.75, F + 0.1, 0.8); for (let x = a + 0.2; x < b; x += 0.2) q.box(x, 3.75, 0.05, 0.05, F + 0.15, F + 0.85, white, plain); }
  fx(p, -4.1, 4.1, 4.1, C + 0.65, 0.85); for (let i = 0; i <= 4; i++) { const x = -4.1 + i * 2.05; p.box(x, 4.1, 0.2, 0.2, C + 0.6, C + 1.6, white, plain); if (i < 4) for (const [a, b] of [[0, 1], [1, 0]]) { const y = t => C + 0.75 + t * 0.65; q.face([[x, y(a), 4.1], [x + 2.05, y(b), 4.1], [x + 2.05, y(b) + 0.07, 4.1], [x, y(a) + 0.07, 4.1]], white, { out: [0, 0, 1] }); } }
  const lift = F - (k.ground(...[p.pt([0, 0, 6.2])].map(v => [v[0], v[2]])[0]) - f.y), n = Math.max(3, Math.round(lift / 0.17)); p.at(0, 4.2, 0, F - lift).steps(0, 0, 2.3, n, white, { rise: lift / n, run: 0.3 });
  // the wing behind it: stucco over red stone half sunk in the slope, under one wide flat eave, and a set-back storey on top
  const wing = R(-17.5, -5.4, -15.1, 15.8), top = R(-15.7, -5.8, -3.1, 11), Z = i => -13.1 + i * 3.38; block(wing, 1.15, 8.75, stucco, 5.05); eaves(wing, 0.85, 8.75); f.prism(top, 9.05, 11.6, stucco, { ...plain, roof }); f.band(top, 11.4, 0.2, 0.1, white); f.box(-10.5, 3, 7.5, 8, 11.6, 12.1, stucco, { ...plain, roof });
  f.prism([[-5.4, 9.8], [1.6, 9.8], [1.6, -1.2], [-5.4, -1.2]], LOW, 9.05, stucco, { ...plain, roof }); // what joins the two, between them
  for (let i = 0; i < 9; i++) { const wide = i > 3 && i < 7; row(WEST, 17.5, [Z(i)], 6, 1.33, 1.7, pane); row(WEST, 17.5, [Z(i)], 1.4, wide ? 2.3 : 1.33, 2.5, pane); row(WEST, 17.5, [Z(i)], -1.3, wide ? 2.3 : 1.45, 1.4, pane); } row(WEST, 15.7, [0.5, 3.65, 6.9], 9.35, 2.2, 0.85, pane);
  row(N, 15.1, [7.6, 11.45, 15.3], 1.4, 1.33, 2.5, pane); row(N, 15.1, [7.6, 11.45], 6, 1.33, 1.7, pane);
  const w = WEST.at(3.7, 17.5), u = w.near; w.box(0, 0.8, 10, 1.6, 0.95, 1.15, white, plain); w.box(0, 1.55, 10, 0.12, 4.4, 4.6, white, plain); for (let i = 0; i <= 4; i++) if (i % 4 === 0 || i === 1 || i === 3) w.box(-4.9 + i * 2.45, 1.52, 0.1, 0.1, 1.15, 4.4, white, plain);
  for (let i = 0; i <= 16; i++) u.box(-4.95 + i * 0.62, 0.85, 0.1, 1.8, 4.6, 4.75, white, plain); fx(u, -4.9, 4.9, 1.52, 1.25, 0.85); for (let i = 1; i < 49; i++) u.box(-4.9 + i * 0.2, 1.52, 0.03, 0.03, 1.3, 2, white, plain);
}

function founders(k) { // 135 Prospect Street: its front, a block on the sidewalk and a longer part set back behind a painted wall
  k.home(262, -582); const f = k.at(269.77, -582.63, -15.12, 0.2), grey = stuff(k, GREY, { mat: 'brick' }), body = stuff(k, GREY, { mat: 'brick', roof: '#77777a' }), slate = stuff(k, '#77777a'), cap = stuff(k, '#a3a29c'), brown = stuff(k, '#6b4c47', { roof: '#6b4c47' }), white = stuff(k, '#ece8df'), frame = '#2c2e31';
  const sash = stuff(k, frame, { trim: frame, glass: '#66727d', win: { type: 'sash', w: 0.95, h: 1.7, sp: 3 } }), pane = stuff(k, frame, { trim: frame, glass: '#5b6872', win: { type: 'curtain_wall', w: 1.2, h: 2.4, sp: 1.3, sill: 0 } });
  // the block on the sidewalk, the part set back and the low wing behind them (the pavilion on the corner belongs to the Watson Center)
  const flat = (ring, y) => { f.prism(ring, -1.2, y, body, plain); f.parapet?.(ring, y, 0.35, body); };
  flat([[-15.6, 13.8], [0.7, 13.8], [7.4, 12.8], [6.5, -0.4], [-6.9, -0.75], [-15.6, -0.75]], 7.7); flat([[-7.95, -0.8], [6.8, -0.4], [7.6, -4.5], [5.9, -4.7], [5.5, -12.7], [1, -12.6], [1, -11.8], [-7.95, -11.8]], 6.5);
  flat([[1.1, 27.8], [16.3, 27.9], [16.5, -0.1], [12.4, 0], [12.2, -4.3], [11.6, -4.3], [12.1, -17.8], [1, -17.8], [1, -12.7], [5.5, -12.8], [5.9, -4.6], [7.5, -4.4], [7.4, 12.8], [1.2, 13.7]], 4.65);
  const g = f.at(-15.6, 0, -90), side = f.at(0, -0.75, 180), rear = f.at(-7.95, 0, -90), hole = (q, x, y, w, h, rise = 0, s = sash) => q.open(x, y, 0, w, h, s, { rise, m: 0.05, proud: 0.05 }); // x runs south on the first and last, west on the second
  for (const x of [2.3, 6.75, 11.1]) hole(g, x, 4.35, 0.95, 1.7, 0.2); hole(g, 6.95, 1.35, 3.9, 2.05, 0, pane); g.box(6.95, 0.06, 4.3, 0.12, 3.45, 3.65, grey, plain);
  hole(side, 13.8, 4.35, 0.95, 1.7, 0.2); hole(side, 13.8, 0.75, 0.95, 1.9); hole(side, 9, 4.2, 1.5, 1.7);
  for (const x of [-1.9, -3.5, -5.8, -7.9, -10.4]) hole(rear, x, 4, 0.95, 1.6); for (const x of [-5.8, -7.9, -10.4]) hole(rear, x, 0.7, 1, 1.9); hole(rear, -2.7, 0.05, 3, 2.75, 0, pane);
  const canopy = R(-15.4, -7.9, -5.8, -0.75); f.prism(canopy, 3.05, 3.8, brown, plain); f.cap(offset(canopy, -0.03), 3.04, white, { up: false }); f.box(-9.5, -3.4, 0.7, 0.7, -0.5, 3.05, grey, plain);
  f.box(-16, -12, 0.35, 12.4, -1, 1.3, grey, plain); f.box(-16, -12, 0.45, 12.5, 1.3, 1.52, cap, plain);
}
