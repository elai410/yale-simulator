// Between the Green and the hospital: the two theatres that face each other on College Street, the garage with the coloured railings
// behind them, Paul Rudolph's Temple Street Garage, and by Water Street a brick stack and the leaning cone of a school's lecture hall.
import { offset, rect } from '../landmark-kit.js';

const RAD = Math.PI / 180, STAGE = [-151.05, 431.34, -29.4, 0.6]; // College Street's frame: +x is the Shubert's side, -x the Music Hall's, +z south
const place = r => r.map(([u, v]) => { const c = Math.cos(STAGE[2] * RAD), s = Math.sin(STAGE[2] * RAD); return [STAGE[0] + u * c + v * s, STAGE[1] - u * s + v * c]; });
export const name = 'Downtown', replaces = ['w39263153', 'm6403'], gone = ['m6403']; // Temple Street Garage; and a lorry that stood beside it when the laser came by
export const cuts = [...[rect(-8.7, 1.9, 0.6, 0.6), rect(-7.7, -2.6, 0.6, 0.6)].map(place), [[680.5, 1036.6], [683.2, 1034], [683.2, 1028.4], [686, 1027], [695, 1027], [696.5, 1037], [693.6, 1043], [680.5, 1043]]]; // the scan's lump of a marquee, and the cone it tore into shreds
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, none = { type: 'none' };
export const styles = {
  w142323796: ['brownBrick', { ...flat, wall: '#b99c74', trim: '#6a5f52', glass: '#4a5054', win: { type: 'punched', w: 1.15, h: 1.85, sp: 1.85, sill: 0.7 }, floorH: 3, first: 4.6, ground: 'storefront', doorCol: '#33463c', cornice: { h: 0.5, col: '#d8ccb4' }, back: { wall: '#b3907c', trim: '#a08272', win: none, ground: 'same', cornice: null } }], // College Street Music Hall: buff brick on the street, plain red-brown brick round the hall behind it,
  m6332: ['brownBrick', { ...flat, wall: '#b3907c', trim: '#a08272', win: none, cornice: null }], // and the low annex at its foot, one storey under a flat roof
  w142323797: ['concrete', { ...flat, wall: '#a48d7a', trim: '#8d7867', win: none }], // the Shubert
  w168806877: ['concrete', { ...flat, wall: '#b5a692', trim: '#a3947f', win: { type: 'ribbon', w: 1.5, h: 1.7, sp: 2.4, sill: 1 }, floorH: 4.1 }], // Metropolitan Business Academy
  w39263236: ['concrete', { ...flat, wall: '#aaa294', trim: '#4a4844', mat: 'plain', roof: '#99948a', win: none }], // Crown Street Garage
};
const slab = (f, x, z, w, d, y0, y1, s, o) => f.box(x, z, w, d, y0, y1, s, { plain: true, ...o });
const INNER = ['concrete', { ...flat, wall: '#4c443d', mat: 'plain', doorCol: '#5d4c31', win: none }]; // the shade inside a parking deck, lamp-lit at night (with F.GLOW)

// Lettering in thin strokes on a wall that faces +z: x is its left end, y its foot, h the height of a letter.
const LETTERS = { A: '00 24 40|11 31', B: '00 04 34 43 32 02|32 41 30 00', C: '43 34 14 03 01 10 30 41', E: '44 04 00 40|02 32', G: '43 34 14 03 01 10 30 41 42 22', H: '04 00|44 40|02 42', I: '24 20', L: '04 00 40', M: '00 04 22 44 40', O: '14 34 43 41 30 10 01 03 14', R: '00 04 34 43 32 02|22 40', S: '43 34 14 03 12 32 41 30 10 01', T: '04 44|24 20', U: '04 01 10 30 41 44' };
function letter(f, text, x, y, h, s, { z = 0.06, t = 0.15, wide = 0.6, gap = 0.26, flags = 0 } = {}) {
  for (const c of text) { for (const line of (LETTERS[c] ?? '').split('|')) { const P = line.split(' ').filter(Boolean).map(p => [x + p[0] / 4 * h * wide, y + p[1] / 4 * h]);
    for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / L * t * h / 2, v = (b[1] - a[1]) / L * t * h / 2; f.face([[a[0] - u + v, a[1] - v - u, z], [b[0] + u + v, b[1] + v - u, z], [b[0] + u - v, b[1] + v + u, z], [a[0] - u - v, a[1] - v + u, z]], s, { flags: flags | f.k.F.PLAIN, out: [0, 0, 1] }); } }
    x += h * (c === ' ' ? 0.5 : wide + gap); }
  return x;
}
const wide = (text, h) => [...text].reduce((w, c) => w + h * (c === ' ' ? 0.5 : 0.86), -0.26 * h); // how long that is

function theatres(k) {
  k.home(-150, 430); const f = k.at(...STAGE), n = f.near, G = k.F.GLOW;
  const dark = k.style('glassy', { ...flat, wall: '#2f2c2b', trim: '#2f2c2b', mat: 'plain', win: none }), board = k.style('concrete', { ...flat, wall: '#ded8c8', mat: 'plain', doorCol: '#efe4c8', win: none }), red = k.style('concrete', { ...flat, wall: '#a23d31', mat: 'plain', doorCol: '#d4543e', win: none });
  const doors = k.style('glassy', { ...flat, wall: '#3a3431', trim: '#5b534c', glass: '#41474a', floorH: 3.4, win: { type: 'curtain_wall', w: 1, h: 2.8, sp: 1.35, sill: 0.05 } });
  // College Street Music Hall (the Palace, 1926): a wide marquee of white letter boards under a line of red letters
  slab(f, -9.75, -0.75, 1.5, 12.4, -1.5, 5, dark, { sides: i => i === 3 ? false : null }); f.box(-9.7, -0.75, 1.6, 10.8, -1.5, 3.4, doors, { foot: -0.5, top: false, sides: i => i === 3 ? false : null });
  const M = [[-9.1, 5.4], [-6, 2.9], [-6, -4.4], [-9.1, -6.9]], side = i => i === 3 ? false : null; f.prism(M, 3.2, 4.55, dark, { plain: true, sides: side, roof: dark }); f.cap(M, 3.2, dark, { up: false, flags: k.F.PLAIN });
  for (let i = 0; i < 3; i++) { // the boards on its three sides, with lines of black letters too small to read
    const [a, b] = [M[i], M[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / RAD), w = L / 2 - 0.2, m = g.near;
    g.face([[-w, 3.4, 0.07], [w, 3.4, 0.07], [w, 4.3, 0.07], [-w, 4.3, 0.07]], board, { flags: k.F.PLAIN | G, out: [0, 0, 1] });
    for (const [y, s] of [[3.93, 3], [3.55, 7]]) for (let x = -w + 0.25, j = s; x < w - 0.5; j++) { const q = 0.35 + (j * 37 % 11) * 0.07; m.face([[x, y, 0.13], [Math.min(x + q, w - 0.2), y, 0.13], [Math.min(x + q, w - 0.2), y + 0.2, 0.13], [x, y + 0.2, 0.13]], dark, { out: [0, 0, 1] }); x += q + 0.16; }
    if (i === 1) letter(m, 'COLLEGE STREET MUSIC HALL', -wide('COLLEGE STREET MUSIC HALL', 0.36) / 2, 4.66, 0.36, red, { flags: G });
  }
  slab(n, -6.15, -0.75, 0.08, 7.2, 4.55, 4.66, red); f.light(-6.5, 3, -0.75, 8, 5, 0.5);
  for (const z of [-7.4, 5.9]) slab(n, -9.4, z, 0.5, 1, 0.3, 2.7, red); // poster cases

  // the Shubert (1914; this front 1984): bronze glass under a deep brow, set back at a slant from the street
  const tan = k.style('concrete', { ...styles.w142323797[1], roof: '#a19b91' }), bronze = k.style('glassy', { ...flat, wall: '#4d4238', trim: '#463c34', glass: '#4e4c46', floorH: 2.9, win: { type: 'curtain_wall', w: 1.3, h: 2.5, sp: 1.42, sill: 0.05 } }), poster = k.style('concrete', { ...flat, wall: '#7b4a55', mat: 'plain', doorCol: '#c98a90', win: none });
  const g = f.at(16.05, 1.75, -134.5), h = g.near, back = i => i === 2 ? false : null; // -x is towards the Taft
  g.wall([-7.2, 0.18], [4.4, 0.18], -1.5, 8.1, bronze, { foot: -0.6 }); slab(g, -7.9, 0.6, 1.4, 1.2, -1.5, 10.9, tan, { sides: back }); slab(g, -1.4, 0.6, 11.6, 1.2, 8, 10.9, tan, { sides: i => i === 0 ? null : false }); g.cap(rect(-1.4, 0.6, 11.6, 1.2), 8, tan, { up: false, flags: k.F.PLAIN });
  f.prism([[12.97, 4.89], [12.11, 4.05], [10.05, 6.13], [10.05, 8]], -1.5, 10.9, tan, { plain: true, sides: i => i === 3 ? false : null }); // the pier with the sign runs on into the street front
  slab(h, -1.4, 0.3, 11.6, 0.3, 2.35, 2.8, bronze); slab(g, 6.4, 1.3, 3.3, 0.35, 4.3, 8.3, dark); g.face([[4.9, 4.45, 1.55], [7.9, 4.45, 1.55], [7.9, 7.2, 1.55], [4.9, 7.2, 1.55]], poster, { flags: k.F.PLAIN | G, out: [0, 0, 1] }); letter(h, 'SHUBERT', 6.4 - wide('SHUBERT', 0.52) / 2, 7.45, 0.52, board, { z: 1.54, flags: G });
  const w = f.at(10.13, 12.9, -90), v = w.near; w.open(0.2, 4.6, 0, 5.4, 3.7, bronze, { m: 0.12, proud: 0.1 }); slab(v, 0.2, 0.05, 4.7, 0.14, 0.75, 2.95, dark); v.face([[-2, 0.9, 0.18], [2.4, 0.9, 0.18], [2.4, 2.8, 0.18], [-2, 2.8, 0.18]], poster, { flags: k.F.PLAIN | G, out: [0, 0, 1] }); // the window and the posters on College Street
}

// Crown Street Garage: eight open decks behind concrete posts; each of the upper decks has railings of its own colour.
function crownGarage(k) {
  k.home(-117, 493); const f = k.at(...STAGE), post = k.style('concrete', { ...flat, wall: '#b1a999', mat: 'plain', win: none }), rails = ['#c4a850', '#7f9b68', '#7b7894'].map(wall => k.style('concrete', { ...flat, wall, mat: 'plain', win: none })), inner = k.style(...INNER), FLOOR = 3.04;
  const sides = [[[10, 29.2], [10.1, 44.6], -90, 3], [[10.15, 55], [10.25, 68.9], -90, 2], [[10.2, 69.1], [96.7, 68.2], 0, 16], [[96.8, 68.1], [96.6, 55], 90, 2], [[36.8, 29], [22.2, 29], 180, 3]]; // College Street, Crown Street, Temple Street, and what shows over the Shubert
  for (const [a, b, turn, m] of sides) { const g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, turn), L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = L / 2 - 0.2;
    for (let i = 1; i <= 8; i++) { const y = 24.3 - i * FLOOR; g.face([[-h, y + (i < 8 ? 0.97 : 0.2), 0.1], [h, y + (i < 8 ? 0.97 : 0.2), 0.1], [h, y + 2.45, 0.1], [-h, y + 2.45, 0.1]], inner, { flags: k.F.PLAIN | k.F.GLOW, out: [0, 0, 1] }); } // the open decks
    rails.forEach((s, i) => { const y = 24.3 - i * FLOOR - (i ? 0.02 : 0); g.face([[-h, y - 0.05, 0.16], [h, y - 0.05, 0.16], [h, y + 0.95, 0.16], [-h, y + 0.95, 0.16]], s, { out: [0, 0, 1] }); if (!i) g.face([[-h, y - 0.05, 0.12], [h, y - 0.05, 0.12], [h, y + 0.95, 0.12], [-h, y + 0.95, 0.12]], s, { out: [0, 0, -1] }); });
    for (let i = 0; i <= m; i++) slab(g, (i / m - 0.5) * (L - 0.7), 0.25, 0.65, 0.5, -1.5, 25.1, post, { roof: post, sides: j => j === 2 ? false : null }); }
  const ramp = [[65.9, 26.3, 23.5], [65.9, 13.2, 23], [66.5, 9.6, 22.8], [73.2, 2.8, 22.2], [75, 2.2, 22.1], [84.7, 2.1, 21.7], [92, 9.1, 21.6], [92.8, 11.1, 21.6], [92.9, 19.4, 21.2], [92.2, 21.8, 21.1], [88.4, 25.7, 20.8], [83.9, 28.2, 20.5]]; // the spiral ramp by Temple Street falls a floor in a turn
  for (let q = 0; q + 1 < ramp.length; q++) { const [a, b] = [ramp[q], ramp[q + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; if (L > 3.5) for (let i = 0; i < 6; i++) { const P = ([x, z, y], h) => [x + nx * 0.1, y - 1.1 - h - i * FLOOR, z + nz * 0.1]; f.face([P(a, 1.45), P(b, 1.45), P(b, 0), P(a, 0)], inner, { flags: k.F.PLAIN | k.F.GLOW, out: [nx, 0, nz] }); } }
}

// Temple Street Garage (Paul Rudolph, 1963): decks of board-marked concrete with thick rounded parapets, two blocks long and half a
// storey apart in the middle, on pairs of columns that open like branches. George Street runs through underneath.
function templeGarage(k) {
  const f = k.at(-78, 691.99, -28.38, -4.6), F = k.F, W = -18.7, E = 17.1, N = -111.85, S = 111.9, STEP = 3.05; // -x is Temple Street, +z the south end
  const stone = k.style('concrete', { ...flat, wall: '#918a82', trim: '#7f7870', roof: '#8a847c', mat: 'plain', win: none }), inner = k.style(...INNER), shop = k.style('glassy', { ...flat, wall: '#5a5048', trim: '#6d635a', glass: '#474d50', doorCol: '#6b3d34', floorH: 4.6, win: { type: 'curtain_wall', w: 1.6, h: 3.4, sp: 2.1, sill: 0.05 } });
  const near = z => k.home(-78 + z * Math.sin(-28.38 * RAD), 692 + z * Math.cos(-28.38 * RAD));
  // one deck: a parapet round both halves, sloping from one to the other at the ends; [inset, height under its top] from the soffit up
  const PROFILE = [[0.6, -1.75], [0, -1.2], [0, -0.3], [0.22, 0], [0.8, 0]];
  const deck = (z0, w, e, last) => { const r = [[W, S], [-4, S], [4, S], [E, S], [E, z0], [4, z0], [-4, z0], [W, z0]], y = [w, w, e, e, e, e, w, w], P = last ? [...PROFILE, [0.8, -1]] : PROFILE, o = P.map(p => offset(r, -p[0]));
    for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < 8; i++) { const q = (i + 1) % 8, a = r[i], b = r[q], v = [-(b[1] - a[1]), 0, b[0] - a[0]]; f.face([[o[j][i][0], y[i] + P[j][1], o[j][i][1]], [o[j][q][0], y[q] + P[j][1], o[j][q][1]], [o[j + 1][q][0], y[q] + P[j + 1][1], o[j + 1][q][1]], [o[j + 1][i][0], y[i] + P[j + 1][1], o[j + 1][i][1]]], stone, { out: j === 4 ? [-v[0], 0, -v[2]] : j === 3 ? [0, 1, 0] : v }); }
    const m = (z0 + S) / 2, d = S - z0 - 1.2, half = [[W + 0.6, -0.2, w], [-0.2, E - 0.6, e]]; for (const [a, b, h] of half) { f.cap(rect((a + b) / 2, m, b - a, d), h - 1.75, stone, { up: false, flags: F.PLAIN }); if (last) f.cap(rect((a + b) / 2, m, b - a, d), h - 1, stone); }
    f.wall([-0.2, z0 + 0.6], [-0.2, S - 0.6], e - 1.75, w - 1.75, stone, { plain: true }); if (last) f.wall([-0.2, S - 0.6], [-0.2, z0 + 0.6], e - 1, w - 1, stone, { plain: true }); };
  k.home(-78, 692); for (let i = 0; i < 4; i++) deck(N, 16.1 - i * STEP, 14.4 - i * STEP, i === 0); deck(17.5, 16.1 - 4 * STEP, 14.4 - 4 * STEP); // the fifth begins south of George Street
  for (const [a, b, y] of [[[W + 3, N + 3], [W + 3, S - 3], 15], [[W + 3, S - 3], [E - 3, S - 3], 13.3], [[E - 3, S - 3], [E - 3, N + 3], 13.3], [[E - 3, N + 3], [W + 3, N + 3], 13.3]]) f.wall(a, b, a[0] === b[0] && a[0] < 0 ? 5.3 : 3.6, y, inner, { plain: true, flags: F.GLOW }); // the shade inside, lamp-lit at night
  // under the decks: shops north of George Street, the ramps' dark walls south of it
  f.box(-0.8, -59, 26.6, 101, -1.5, 5.25, shop, { top: false, foot: 0.3, sides: i => i === 0 ? { plain: true } : null }); f.box(-0.8, 64.29, 29, 92.42, -3.6, 5.25, inner, { top: false, plain: true });
  // the columns, in pairs: [height, half width] up to the deck; the pair that would stand in the street is left out
  const flare = (z, x, y0, y1, big) => { near(z); const H = y1 - y0, T = big ? [[0, 0.5], [0.55, 0.5], [0.78, 0.75], [0.92, 1.15], [1, 1.75]] : [[0.42, 0.42], [0.68, 0.55], [0.86, 0.9], [1, 1.5]], g = big ? f : f.near, dp = big ? 0.5 : 0.35, sx = x < 0 ? -1 : 1;
    for (const t of [-1, 1]) { const c = z + t * 1.65, L = T.map(([h, w]) => [y0 + h * H, c - t * Math.min(w, 1.5), c + t * w]); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], q = X => [[X, a[0], a[1]], [X, a[0], a[2]], [X, b[0], b[2]], [X, b[0], b[1]]]; g.face(q(x + sx * dp), stone, { out: [sx, 0, 0] });
      if (big) { g.face(q(x - sx * dp), stone, { out: [-sx, 0, 0] }); for (const j of [1, 2]) g.face([[x - dp, a[0], a[j]], [x + dp, a[0], a[j]], [x + dp, b[0], b[j]], [x - dp, b[0], b[j]]], stone, { out: [0, b[1] === a[1] ? 0 : -0.3, (j === 1 ? -1 : 1) * t] }); } } } };
  for (let i = 0; i < 18; i++) { const z = S - 6 - i * 12.45, south = z > 17; if (Math.abs(z - 6) < 4) continue;
    flare(z, W + 1.3, south ? -3.6 : -1.5, (south ? 3.9 : 6.95) - 1.7, true); if (z > -52) flare(z, E - 1.3, south ? -3 : -1.8, (south ? 2.2 : 5.25) - 1.7, true);
    for (let j = 0; j < (south ? 4 : 3); j++) { flare(z, W + 1.3, 14.4 - STEP * (j + 1) + 0.5, 14.4 - STEP * j, false); flare(z, E - 1.3, 12.7 - STEP * (j + 1) + 0.5, 12.7 - STEP * j, false); } }
  for (let i = 0; i < 18; i++) for (let j = 0; j < 5; j++) { const z = S - 2.6 - i * 12.45, y = 16.1 - j * STEP; if (j === 4 && z < 18) continue; near(z); slab(f.near, W - 0.02, z, 0.1, 0.16, y - 1.2, y - 0.28, inner, { top: false }); } // the slots between its lengths
  near(0); for (const [x, z, w, d, y] of [[-4, -77.4, 5, 6.2, 20.1], [1.6, -77.4, 6.2, 6.2, 22.2], [-4, -16.6, 5, 6.6, 20.1], [1.6, -16.6, 6.2, 6.6, 22.2], [-3.4, 48.2, 8, 6.6, 21.2], [0, 105, 8, 3.2, 21.8]]) { near(z); slab(f, x, z, w, d, 13, y, stone); } // the stair heads
}

function stack(k) { // by Water Street, east of the tracks
  k.home(580, 628); const f = k.at(580.2, 628.3, 0, 0), red = k.style('brownBrick', { wall: '#8a5543', win: none }), cap = k.style('brownBrick', { wall: '#5f4238', win: none });
  f.lathe(0, 0, [[2.1, -7], [1.55, 29.4]], red, { n: 14 }); f.lathe(0, 0, [[1.55, 29.4], [1.75, 29.8], [1.75, 31.6], [1.4, 32], [0, 32]], cap, { n: 14 });
}

// Metropolitan Business Academy (2010), out by the harbour: the lecture hall is a cone leaning south, cut off at a slant. (Of its roof
// the measured model made a needle 69 m high, which showed over the whole town.)
function lectureHall(k) {
  k.home(690, 1034); const f = k.at(690.4, 1034.4, 0, -7.2), stone = k.style('concrete', { ...styles.w168806877[1], win: none }), metal = k.style('concrete', { ...flat, wall: '#8f8d86', roof: '#96948d', roofMat: 'metal', win: none });
  const N = 20, ring = (r, l, z) => Array.from({ length: N + 1 }, (_, i) => { const a = (0.25 - i / N) * 2 * Math.PI; return [r * Math.sin(a), z + l * Math.cos(a)]; }), lo = ring(10.2, 10.2, 0), hi = ring(6.4, 8, 1.9).map(([x, z]) => [x, 17.5 - 0.24 * z, z]);
  f.prism(lo.slice(0, N), -1.5, 9, stone, { top: false, plain: true }); f.sheet([lo.map(([x, z]) => [x, 9, z]), hi], metal); f.face(hi.slice(0, N), metal, { flags: k.F.ROOF | k.F.FLAT, out: [0, 1, 0] });
  slab(f, -9.6, 3.6, 2.4, 4.6, -1.5, 9.4, stone); // the corner of the roof beside it
}

export function build(k) { for (const make of [theatres, crownGarage, templeGarage, stack, lectureHall]) make(k); }
