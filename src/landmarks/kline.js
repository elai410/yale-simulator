// Kline Tower (Philip Johnson and Richard Foster, 1964-66), the top of Science Hill, and the glass pavilion of 2020 beside it. The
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

  // the pavilion: a thin roof on slim white posts, a glass room, and low canopies to the tower and along the walk to the north
  const g = k.at(425, -745, -14.81, 13.7), white = k.style('concrete', { wall: '#e6e0d5', trim: '#e6e0d5', roof: '#cfc8bb', mat: 'plain', win: { type: 'none' } }), slats = k.style('concrete', { wall: '#a67c62', trim: '#a67c62', roof: '#a67c62', mat: 'plain', win: { type: 'none' } });
  const room = k.style('glassy', { wall: '#dcd8d0', trim: '#4b4f55', glass: '#5b6b7a', floorH: 4, win: { type: 'curtain_wall', sp: 2.4, sill: 0.02 } }), roof = rect(9.25, -0.2, 19.3, 27.6);
  g.prism(roof, 7.72, 8.2, white, plain); g.cap(roof, 7.72, slats, { up: false }); g.prism(rect(9.5, -1, 15.4, 21.5), -1.2, 7.74, room, { top: false, foot: 0 });
  for (let i = 0; i < 5; i++) for (const z of [-13.2, 12.8]) g.near.cyl(0.6 + i * 4.33, z, 0.13, -1.8, 7.74, white, { cap: false, n: 8 }); for (let i = 1; i < 6; i++) for (const x of [0.6, 17.92]) g.near.cyl(x, -13.2 + i * 4.33, 0.13, -1.2, 7.74, white, { cap: false, n: 8 });
  for (const [x, z, w, d, y] of [[-3.7, -2.5, 6.9, 18.6, 3.75], [-6.3, 14, 3, 14.4, 3.45], [-6.8, -27.6, 6.6, 31.4, 3.05]]) { g.prism(rect(x, z, w, d), y - 0.36, y, white, plain); g.cap(rect(x, z, w, d), y - 0.36, white, { up: false });
    for (let i = 0, n = Math.round(d / 5); i <= n; i++) for (const t of w > 4 && z > -20 && z < 0 ? [1] : [-1, 1]) g.near.cyl(x + t * (w / 2 - 0.35), z - d / 2 + 0.4 + i * (d - 0.8) / n, 0.1, -1.5, y - 0.3, white, { cap: false, n: 8 }); }
}
