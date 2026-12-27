// The big laboratories of Science Hill. Philip Johnson's Kline Geology and Kline Chemistry (1963-64) are made anew: purple-brown brick
// with round piers and sandstone bands, brothers of Kline Tower. Sterling Chemistry (1923) gets its brick Gothic south front with the
// great portal, corner turrets and the shields of eight elements; the Yale Science
// Building (2019) its terracotta sun shades. Their other measured walls and roofs stay and only get the right material and windows.
import { headAt, ngon, rect } from '../landmark-kit.js';

export const name = 'Science Hill laboratories', replaces = ['w217341968', 'w228473395', 'm2298']; // (m2298: a roof down in the light well)
const RAD = Math.PI / 180, COS = Math.cos(Math.PI / 8), plain = { plain: true }, front = j => j === 2 ? false : null; // (front: a box standing against a wall)
const STERLING = { wall: '#84614f', mat: 'brick', trim: '#a58a78', roof: '#7b8087', glass: '#454c57', base: null, win: { type: 'tudor', w: 2.0, h: 2.4, sp: 4.2, sill: 1.2 }, floorH: 4.5, parapet: 0.9, crenel: 0, door: 0, doorCol: '#5a4030' };
const RESEARCH = { wall: '#7f5b4f', mat: 'brick', trim: '#a07664', roof: '#8d8983', glass: '#3f4954', base: null, win: { type: 'punched', w: 1.5, h: 2.1, sp: 5.6, sill: 1.3 }, floorH: 4.6 };
const SCIENCE = { wall: '#7c594f', mat: 'clapboard', trim: '#6d4c43', roof: '#a19c94', glass: '#62798a', base: null, win: { type: 'ribbon', w: 2, h: 2.0, sp: 3.75, sill: 0.35 }, floorH: 4.25, ground: undefined, parapet: 0.5 };
export const styles = {
  w363820905: ['brickGothic', STERLING], w719112933: ['glassy', SCIENCE],
  r14221284: ['brickGothic', { wall: '#8b6759', trim: '#c4b5a1', roof: '#757c82', base: { h: 1, col: '#b3a18e' }, win: { type: 'grid', w: 1.7, h: 2.3, sp: 3.1, sill: 0.8 }, floorH: 4.1, crenel: 0, door: 0 }], // Bass Center
  w228473354: ['brownBrick', { wall: '#84665a', trim: '#99796b' }], w363775878: ['brownBrick', { wall: '#84665a', trim: '#99796b' }], w363775881: ['concrete', { wall: '#b3a899' }], w1465262374: ['brownBrick', { wall: '#7d6155', trim: '#99796b' }], // the Wright Laboratory
  w1465262372: ['brownBrick', { ...RESEARCH }], w1065752956: ['glassy', { ...SCIENCE }], // passages between them
  w364853587: ['brownBrick', { wall: '#7a5d57', trim: '#5d4a47', win: { type: 'ribbon', w: 2, h: 2.1, sp: 2.2, sill: 0.8 }, floorH: 3.6 }], // the bridge from Kline Geology to the Environmental Science Center
};

export function build(k) { const J = johnson(k); geology(k, J); chemistry(k, J); sterling(k); science(k); well(k); }

// North of Kline Tower the floor below gets its daylight from a well with small trees in it: only its wall is drawn (tools/packio.py FILLED closes the hole).
function well(k) { const R = [[415.2, -809.9], [430.4, -805.6], [427.6, -796], [412.6, -800.1]], h = R.map(p => k.ground(...p)), y = Math.min(...h); k.at(0, 0, 0, 0).parapet(R, y - 0.4, Math.max(...h) - y + 1.3, k.style('concrete', { wall: '#a28476', trim: '#a28476', base: null, cornice: null, win: { type: 'none' } })); }

const side = (f, a, b) => [f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD), Math.hypot(b[0] - a[0], b[1] - a[1])]; // a frame along a wall, left to right from outside, and its length

// Johnson's laboratory wall: bays between half-round brick piers, narrow windows, and at every storey a sandstone beam in front.
function johnson(k) {
  const F = k.F, S = (o, win = { type: 'none' }) => k.style('brownBrick', { ...o, base: null, cornice: null, win }), brick = S({ wall: '#775f60', trim: '#775f60', roof: '#8f857c' }), stone = S({ wall: '#a28476', trim: '#a28476', roof: '#a28476', mat: 'plain' });
  const slits = S({ wall: '#725b5c', trim: '#54464a', glass: '#3c4651', floorH: 4.12 }, { type: 'punched', w: 0.62, h: 2.95, sp: 2.45, sill: 0.04 }), grey = S({ wall: '#858b91', trim: '#858b91', roof: '#8f8d88', mat: 'clapboard' }), dark = S({ wall: '#4b3e3b', trim: '#4b3e3b', glass: '#36414c', floorH: 4.12 }, { type: 'ribbon', w: 1.4, h: 2.8, sp: 1.6, sill: 0.1 });
  const wall = (g, L, n, y0, beams, { skip = -1 } = {}) => { const P = L / n, top = beams.at(-1)[1];
    for (let i = 0; i < n; i++) { if (i !== skip) g.wall([i * P + 0.5, 0], [(i + 1) * P - 0.5, 0], y0, top - 0.3, slits, { foot: 0 });
      for (const [a, b] of beams) { const h = b > top - 0.1 ? 0.55 : 0.42; g.box((i + 0.5) * P, h / 2, P - 1.5, h, a, b, stone, { ...plain, roof: stone, sides: front }); g.cap(rect((i + 0.5) * P, h / 2, P - 1.5, h), a, stone, { up: false }); }
      if (i) for (const [r, a, b, s] of [[0.72, y0, top, brick], ...beams.map(([a, b]) => [0.76, a, b, stone])]) { g.lathe(i * P, -0.1, [[r, a], [r, b]], s, { n: 5, from: -90, to: 90 }); if (b === top) g.lathe(i * P, -0.1, [[r, b], [0, b]], s, { n: 5, from: -90, to: 90 }); } } };
  const corner = (f, x, z, y0, beams) => { const top = beams.at(-1)[1]; f.lathe(x, z, [[1.3, y0], [1.3, top - 0.4]], brick, { n: 14 }); for (const [a, b] of beams) f.lathe(x, z, b === top ? [[1.35, a], [1.35, b], [0, b]] : [[1.35, a], [1.35, b]], stone, { n: 14 }); };
  return { S, brick, stone, slits, grey, dark, wall, corner, F };
}

function geology(k, { brick, stone, grey, dark, wall, corner }) {
  k.home(520, -645); const f = k.at(527.87, -675.89, -18.83, 2.7), X = 33, Z = 18.6, beams = [[2.95, 4.1], [7.1, 8.2], [11.25, 13.1]], C = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]];
  C.forEach((a, i) => { const [g, L] = side(f, a, C[(i + 1) % 4]), n = i % 2 ? 5 : 9; wall(g, L, n, -3, beams, { skip: i === 2 ? 6 : -1 }); corner(f, a[0] - Math.sign(a[0]) * 0.75, a[1] - Math.sign(a[1]) * 0.75, -3, beams);
    if (i === 2) { const P = L / n, m = 6.5 * P, w = P - 0.9, D = -3; g.wall([m - w / 2, D], [m + w / 2, D], 0, 12.7, dark); for (const t of [-1, 1]) g.wall(t < 0 ? [m - w / 2, 0] : [m + w / 2, D], t < 0 ? [m - w / 2, D] : [m + w / 2, 0], -1.5, 12.7, brick, plain); // the entrance: an open porch at every storey behind the beams
      for (const [a, b] of beams) { const q = rect(m, D / 2 + 0.1, w, -D + 0.2); g.cap(q, b - 0.05, stone); g.cap(q, a, stone, { up: false }); } g.box(m, 0, w + 1.6, 5.8, -1.5, 0.48, stone, { ...plain, roof: stone }); g.at(m, 2.9, 0, 0).steps(0, 0, w + 1.6, 2, stone);
      for (const [a, b, s] of [[-1.5, 13.1, brick], ...beams.map(b => [...b, stone])]) g.lathe(7 * P - 1.5, -0.1, b > 13 ? [[0.72, a], [0.72, b], [0, b]] : [[0.75, a], [0.75, b]], s, { n: 6, from: -100, to: 100 }); } });
  f.prism(C.map(p => [p[0] * 1.006, p[1] * 1.01]), -3, 0.3, stone, { ...plain, roof: stone }); f.cap(C, 12.95, brick); f.prism(rect(0.7, 0, 57.5, 33), 12.9, 15.3, grey, plain); for (const [x, z, r] of [[-13.6, -8.4, 1.1], [14.5, 2.5, 0.9]]) f.cyl(x, z, r, 15, 18.6, grey, { n: 10 }); f.box(-1, -7.5, 24, 5, 15, 16.8, grey, plain);
}

function chemistry(k, { brick, stone, slits, grey, wall, corner }) {
  k.home(400, -950); const f = k.at(392.92, -929.08, -15.71, 20.1), beams = [[2.95, 4.1], [7.05, 8.75]], hall = [[-22.8, -22.4], [-15.9, -14.1], [-22.2, -7.4], [-37.2, -7.4], [-37.2, -10.5], [-41.2, -10.5], [-42.3, -12.4], [-42.3, -20], [-41.4, -21.9], [-31.7, -22.4]];
  const base = [[-37.3, 22.6], [-14, 22.6], [-14, 10.2], [19.9, 10.2], [19.9, 22.8], [42.4, 22.8], [42.4, -7.4], [-37.3, -7.4]], up = [[-31, 22.4], [-14.2, 22.4], [-14.2, 10], [20.1, 10], [20.1, 22.6], [36, 22.6], [36, -3.4], [-31, -3.4]];
  for (const [i, n] of [[5, 4], [6, 0], [7, 4]]) { const a = base[i], b = base[(i + 1) % 8]; if (n) { const [g, L] = side(f, a, b); wall(g, L, n, -1.2, beams); } } { const [g, L] = side(f, [42.4, -7.4], [-21, -7.4]); wall(g, L, 9, -1.2, beams); }
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]) f.wall(base[a], base[b], -1.2, 8.6, slits, { foot: 0 }); for (const [x, z] of [[41.7, -6.7], [41.7, 22.1], [-36.6, 21.9]]) corner(f, x, z, -1.2, beams);
  f.cap(base, 8.6, brick); f.prism(up, 8.5, 11.8, slits, { foot: 8.5 }); f.band(up, 11.3, 0.75, 0.12, stone); f.prism(rect(2.6, 4, 42, 11.6), 11.7, 13.4, grey, plain);
  f.prism(hall, -1.2, 9.1, brick, plain); f.band(hall, 7.9, 1.25, 0.14, stone); f.band(hall, 2.95, 1.15, 0.12, stone); f.prism([[-37.3, 22.8], [42.5, 23], [42.5, -7.6], [-37.3, -7.6]].map(p => p), -1.2, 0.25, stone, { ...plain, top: false });
}

function sterling(k) {
  k.home(389, -798); const f = k.at(373.05, -857.98, -15.79, 18.4), F = k.F, S = (win = { type: 'none' }, o = {}) => k.style('brickGothic', { ...STERLING, base: null, ...o, win });
  const brick = S(), stone = S(undefined, { wall: STERLING.trim, mat: 'plain', roof: STERLING.trim, roofMat: 'flat' }), dark = S(undefined, { wall: '#6f4f41' }), brown = S(undefined, { wall: '#8b6b5b', trim: '#8b6b5b', roof: '#8b6b5b', mat: 'ashlar', roofMat: 'flat' }), slate = S(undefined, { wall: '#7d6f68', trim: '#7d6f68', mat: 'plain' }), deck = S(undefined, { roof: '#8f8a84', roofMat: 'flat' });
  const slot = S({ type: 'louvre', w: 1, h: 2, sp: 9, sill: 1 }, { doorCol: '#4f6f62' }), pane = S({ type: 'tudor', w: 2, h: 2, sp: 9, sill: 1 }), great = S({ type: 'sash', w: 2, h: 2, sp: 9, sill: 1 }), oak = S({ type: 'door', w: 2, h: 3, sp: 9, sill: 0 }), Z = 54.05, c = 1.4, foot = -5.6, corbel = 9.5, top = 11.9, W = 24.6;
  const g = f.at(c, Z), x0 = -23, x1 = 22.6, band = (x, w, y, h, o, s) => g.box(x, o / 2, w, o, y, y + h, s, { ...plain, roof: s, sides: front });
  // the brick front, a metre proud of the measured wall so that the portal can be deep, and the blind arcade of its parapet on a corbel table
  // (brownstone up to the heads of the windows and all round the portal)
  const D = 2.45, spring = 4.9, rise = 3.1; for (const [a, b, m] of [[x0, -4.35, brick], [-4.35, -D, brown], [D, 4.35, brown], [4.35, x1, brick]]) { g.wall([a, 0], [b, 0], 0.75, corbel, m, plain); g.wall([a, 0], [b, 0], foot, 0.75, brown, plain); } { const n = 12; for (let i = 0; i < n; i++) { const p = [i, i + 1].map(j => D * Math.sin((j / n - 0.5) * Math.PI)); g.face([[p[0], spring + headAt(p[0], D, rise), 0], [p[1], spring + headAt(p[1], D, rise), 0], [p[1], corbel, 0], [p[0], corbel, 0]], brown, { out: [0, 0, 1] }); } }
  g.wall([x0, -0.14], [x1, -0.14], corbel, top, dark, plain); for (let i = 0; i < 58; i++) { const x = x0 + 0.38 + i * (x1 - x0 - 0.76) / 57; if (Math.abs(x) > 1.2) g.near.box(x, -0.01, 0.36, 0.26, corbel, top - 0.2, brick, { ...plain, top: false, sides: front }); } g.wall([x1, -0.35], [x0, -0.35], corbel, top, brick, plain); g.cap([[x0, 0.12], [x1, 0.12], [x1, -0.35], [x0, -0.35]], top, stone); band(0, x1 - x0, top - 0.24, 0.26, 0.24, stone); band(0, x1 - x0, corbel - 0.05, 0.28, 0.3, stone); for (let x = x0 + 0.4; x < x1; x += 0.8) g.near.box(x, 0.13, 0.34, 0.26, corbel - 0.5, corbel, stone, { ...plain, top: false, sides: front });
  for (const x of [x0, x1]) g.wall(x < 0 ? [x, -4.5] : [x, 0], x < 0 ? [x, 0] : [x, -4.5], foot, top, brick, plain); band(0, x1 - x0, foot, 1.9, 0.16, stone);
  // the portal: three stepped orders of stone round a deep window over oak doors
  for (const [r, z, d] of [[D, 0, 0.5], [2.12, -0.5, 0.5], [1.82, -1, 0.35]]) { const q = rise * r / D, n = 10, P = []; P.push([-r, foot]); for (let i = 0; i <= n; i++) { const p = r * Math.sin((i / n - 0.5) * Math.PI); P.push([p, spring + headAt(p, r, q)]); } P.push([r, foot]); // each order's reveal, and the step to the next
    const m = r - 0.34, M = P.map(([x, y], i) => i === 0 ? [-m, foot] : i === P.length - 1 ? [m, foot] : [x * m / r, spring + headAt(x * m / r, m, rise * m / D)]);
    for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], o = [-(a[0] + b[0]), i && i + 2 < P.length ? -1 : 0, 0]; g.face([[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z - d], [a[0], a[1], z - d]], stone, { flags: F.TRIM, out: o }); if (r > 2) g.face([[a[0], a[1], z - d], [b[0], b[1], z - d], [M[i + 1][0], M[i + 1][1], z - d], [M[i][0], M[i][1], z - d]], stone, { flags: F.TRIM, out: [0, 0, 1] }); } }
  { const z = -1.35, y = -2.7; g.open(0, 0.75, z, 3.6, 7, great, { rise: 2.35, m: 0.05, proud: 0.03 }); for (const x of [-0.62, 0.62]) g.box(x, z + 0.12, 0.16, 0.24, y, 7.2, stone, { ...plain, roof: stone, sides: front }); g.box(0, z + 0.1, 3.7, 0.22, 0.1, 0.8, stone, { ...plain, roof: stone, sides: front }); g.wall([-1.9, z], [1.9, z], y, 0.5, brick, plain); for (const x of [-1.22, 0, 1.22]) g.open(x, y, z, 1, 2.6, oak, { m: 0.04, proud: 0.04 }); g.cap([[-2.5, 0.1], [2.5, 0.1], [2.5, z - 0.1], [-2.5, z - 0.1]], y, stone); }
  // piers with tapering stone tops, a pair on each side of the portal; in every bay a mullioned window and an element's shield
  const piers = [-17.5, -13.1, -8.7, -4.35, -3.2, 3.2, 4.35, 8.7, 13.1, 17.5]; for (const x of piers) { const w = Math.abs(x) < 5 ? 0.66 : 0.8; g.box(x, 0.45, w, 0.9, foot, 0.9, brown, { ...plain, roof: stone, sides: front }); g.box(x, 0.35, w - 0.06, 0.7, 0.9, corbel + 0.1, brown, { ...plain, roof: stone, sides: front }); g.box(x, 0.16, w * 0.8, 0.62, corbel + 0.1, 12.3, stone, { ...plain, roof: stone }); const q = rect(x, 0.16, w * 0.66, 0.5); g.loft(q, 12.3, rect(x, 0.16, w * 0.42, 0.32), 13.5, stone, { flags: F.TRIM }); g.box(x, 0.16, w * 0.62, 0.44, 13.5, 13.75, stone, { ...plain, roof: stone }); }
  for (const x of [-19.9, -15.3, -10.9, -6.5, 6.5, 10.9, 15.3, 19.9]) { g.open(x, -2.7, 0, 2.35, 3.1, pane, { m: 0.24, proud: 0.12 }); g.near.box(x, 0.1, 2.35, 0.12, -0.85, -0.68, stone, { ...plain, roof: stone, sides: front }); g.box(x, 0.06, 0.6, 0.14, 2.45, 2.95, stone, { ...plain, roof: stone, sides: front }); g.face([[x - 0.3, 2.45, 0.13], [x + 0.3, 2.45, 0.13], [x, 2.1, 0.13]], stone, { flags: F.TRIM, out: [0, 0, 1] }); }
  // over the portal a carved panel; at the corners tall eight-sided turrets of brownstone with an open lantern under a small dome
  g.box(0, 0.12, 2.6, 0.5, top - 1.6, top + 0.5, stone, { ...plain, roof: stone }); g.box(0, 0.12, 1.5, 0.46, top + 0.5, top + 0.85, stone, { ...plain, roof: stone });
  const oct = r => ngon(0, 0, r / COS, 8), lantern = (t, y, r) => { t.prism(oct(r), y, y + 2.8, stone, { ...plain, top: false }); for (let a = 0; a < 360; a += 90) t.at(Math.sin(a * RAD) * r, Math.cos(a * RAD) * r, a).open(0, y + 0.45, 0, r * 0.44, 1.8, slot, { rise: 0.3, m: 0.08, proud: 0.05 }); t.near.band(oct(r), y, 0.2, 0.12, stone); t.band(oct(r), y + 2.6, 0.24, 0.14, stone); t.dome(0, 0, r * 1.02, y + 2.84, r * 1.25, stone, { n: 8, m: 4 }); t.near.ball(0, 0, y + 3.0 + r * 1.25, 0.16, stone, { n: 6, m: 4 }); };
  for (const x of [-W + 0.9, W - 1.5]) { const t = g.at(x, -0.6); t.prism(oct(1.6), foot, 0.9, brown, { ...plain, top: false }); t.loft(oct(1.6), 0.9, oct(1.42), 1.3, stone, { flags: F.TRIM }); t.prism(oct(1.42), 1.3, 10.2, brown, { ...plain, top: false }); t.near.band(oct(1.42), corbel, 0.25, 0.12, stone); t.loft(oct(1.42), 10.2, oct(1.12), 10.9, stone, { flags: F.TRIM }); t.prism(oct(1.12), 10.9, 12.2, brown, { ...plain, top: false }); t.loft(oct(1.12), 12.2, oct(0.9), 12.6, stone, { flags: F.TRIM, top: true }); lantern(t, 12.55, 0.88); }
  // a blind arcade on a corbel table, L long, on a wall's own frame: the parapet of the wings and of the front's returns
  const arcade = (q, L, y, h) => { q.wall([0, 0.02], [L, 0.02], y, y + h, dark, plain); q.wall([L, -0.35], [0, -0.35], y, y + h, brick, plain); q.cap([[0, 0.2], [L, 0.2], [L, -0.35], [0, -0.35]], y + h, stone); const n = Math.round(L / 0.8); for (let i = 0; i <= n; i++) q.near.box(0.18 + i * (L - 0.36) / n, 0.09, 0.36, 0.18, y, y + h - 0.2, brick, { ...plain, top: false, sides: front });
    for (const [a, d] of [[y - 0.05, 0.3], [y + h - 0.24, 0.26]]) q.box(L / 2, 0.14, L, 0.28, a, a + d, stone, { ...plain, roof: stone, sides: front }); };
  // (each return is a plain wall up to the parapet, just outside the measured one: a scrap of roof hung over the corner there)
  for (const [a, b, back] of [[[-24.9, -5.9], [-24.9, -1.2], 0], [[23.95, -1.2], [23.95, -5.4], 1]]) { const [q, L] = side(g, a, b); q.wall([0, 0], [L, 0], foot, 0.75, brown, plain); q.wall([0, 0], [L, 0], 0.75, corbel, brick, plain); arcade(q, L, corbel, top - corbel); q.box(back ? L - 0.2 : 0.2, -0.9, 0.4, 1.8, 6.9, top, brick, { ...plain, roof: stone }); }
  // the two low wings beside the front (the west one after photographs of 2019 and 2021, the east one as its twin): brownstone to the heads of the
  // windows, a shield over each, buttresses between, eight-sided piers at the outer corners and a big window on each floor of the end wall
  const wing = (a, b, xs, big) => { const [q, L] = side(f, a, b), low = 5.95, up = 8; q.wall([0, 0.14], [L, 0.14], foot, 0.75, brown, plain); q.wall([0, 0.14], [L, 0.14], 0.75, low, brick, plain); arcade(q.at(0, 0.14), L, low, up - low); q.box(L / 2, 0.2, L, 0.4, foot, -3.3, brown, { ...plain, roof: stone, sides: front });
    for (const x of xs) { q.open(x, -2.7, 0.14, 2.35, 3.1, pane, { m: 0.24, proud: 0.12 }); q.near.box(x, 0.24, 2.35, 0.12, -0.85, -0.68, stone, { ...plain, roof: stone, sides: front }); q.box(x, 0.2, 0.6, 0.14, 2.45, 2.95, stone, { ...plain, roof: stone, sides: front }); q.face([[x - 0.3, 2.45, 0.27], [x + 0.3, 2.45, 0.27], [x, 2.1, 0.27]], stone, { flags: F.TRIM, out: [0, 0, 1] }); }
    for (let i = 0; i + 1 < xs.length; i++) q.near.buttress((xs[i] + xs[i + 1]) / 2, 0.14, foot, 0.7, 0.8, 0.6, brown, { steps: [[-3.3, 0.6], [0.1, 0.42]] });
    if (big) for (const y of [-2.7, 2.1]) { q.open(big, y, 0.14, 3.6, 3.1, pane, { m: 0.26, proud: 0.12 }); q.near.box(big, 0.24, 3.6, 0.12, y + 1.85, y + 2.02, stone, { ...plain, roof: stone, sides: front }); } };
  wing([-37.3, 48.3], [-22.9, 48.3], [3.4, 7.5, 11.4]); wing([-37.3, 37], [-37.3, 48.3], [], 5.65);
  wing([24.6, 48.75], [40.1, 48.75], [3.9, 8, 12]); wing([40.1, 48.8], [40.1, 39.3], [], 4.75);
  for (const [x, z] of [[-37, 48], [-37, 37.4], [39.8, 48.45], [39.8, 39.6]]) { const t = f.at(x, z); t.prism(oct(1.15), foot, 0.75, brown, { ...plain, top: false }); t.loft(oct(1.15), 0.75, oct(1), 1.1, stone, { flags: F.TRIM }); t.prism(oct(1), 1.1, 9.2, brown, { ...plain, roof: stone }); t.near.band(oct(1), 5.9, 0.25, 0.1, stone); t.band(oct(1), 8.95, 0.25, 0.12, stone); }
  // the middle of each long side carries a lantern
  for (const [x, z] of [[-34.7, 3.1], [39.1, -1]]) { const t = f.at(x, z); t.prism(oct(0.95), 8.8, 10.3, brown, { ...plain, top: false }); t.loft(oct(0.95), 10.3, oct(0.72), 10.6, stone, { flags: F.TRIM, top: true }); lantern(t, 10.55, 0.7); }
  // Benjamin Silliman in the corner of the front and the west wing: cloak, coat, a mineral in the right hand
  { const P = f.pt([-25.6, 0, 50.6]), m = k.at(P[0], P[2], -15.79).near, bronze = S(undefined, { wall: '#5d564a', trim: '#5d564a', roof: '#5d564a', mat: 'plain', roofMat: 'flat' }), o = (a, b, x = 0, z = 0) => ngon(0, 0, 1, 8).map(([X, Z]) => [x + X * a, z + Z * b]), form = (rows, s = bronze) => { for (let i = 0; i + 1 < rows.length; i++) m.loft(o(...rows[i].slice(1)), rows[i][0], o(...rows[i + 1].slice(1)), rows[i + 1][0], s, { flags: F.PLAIN, top: i + 2 === rows.length }); };
    m.box(0, 0, 1.9, 1.9, -0.6, 0.3, stone, { ...plain, roof: stone }); m.loft(rect(0, 0, 1.6, 1.6), 0.3, rect(0, 0, 1.3, 1.3), 0.6, stone, { flags: F.TRIM }); m.box(0, 0, 1.3, 1.3, 0.6, 2.1, stone, { ...plain, roof: stone }); m.band(rect(0, 0, 1.3, 1.3), 1.95, 0.18, 0.08, stone);
    for (const t of [-1, 1]) form([[2.13, 0.13, 0.2, t * 0.17, 0.06], [2.25, 0.1, 0.12, t * 0.17], [3.25, 0.16, 0.17, t * 0.13]]);
    form([[2.75, 0.44, 0.24, 0, -0.14], [3.3, 0.4, 0.26, 0, -0.08], [3.9, 0.43, 0.27, 0, -0.03], [4.25, 0.38, 0.22], [4.42, 0.12, 0.12]]); form([[3.2, 0.09, 0.1, -0.42, 0.3], [3.5, 0.11, 0.24, -0.44, 0.12], [4.1, 0.15, 0.16, -0.4]]); form([[3.05, 0.1, 0.12, 0.44, 0.08], [4.1, 0.15, 0.16, 0.4]]); m.ball(-0.4, 0.42, 3.42, 0.09, bronze, { n: 6, m: 4 }); m.ball(0, 0.03, 4.62, 0.2, bronze, { n: 8, m: 6 }); }
  // the broad steps up to the doors, between stone cheeks
  { const n = 14, h = g.at(0, 1.5, 0, -2.7 - n * 0.16); g.box(0, 0.75, 7.6, 1.5, foot, -2.7, stone, { ...plain, roof: stone }); g.box(0, 1.5 + n * 0.17 - 0.02, 7.6, n * 0.34 - 0.04, foot - 1, -2.7 - (n - 1) * 0.16 - 0.02, stone, plain); h.steps(0, 0, 7.6, n, stone, { run: 0.34 }); for (const t of [-1, 1]) { const x = t * 4.05; g.box(x, 1, 0.5, 2, foot, -1.95, stone, { ...plain, roof: stone }); for (const X of [-0.25, 0.25]) g.face([[x + X, foot - 1, 2], [x + X, -1.95, 2], [x + X, -4.3, 6.5], [x + X, foot - 1, 6.5]], stone, { out: [Math.sign(X), 0, 0] }); g.face([[x - 0.25, -1.95, 2], [x + 0.25, -1.95, 2], [x + 0.25, -4.3, 6.5], [x - 0.25, -4.3, 6.5]], stone, { flags: F.TRIM, out: [0, 1, 0] }); g.face([[x - 0.25, foot - 1, 6.5], [x + 0.25, foot - 1, 6.5], [x + 0.25, -4.3, 6.5], [x - 0.25, -4.3, 6.5]], stone, { out: [0, 0, 1] }); } }
  g.cap([[x0, 0], [x1, 0], [x1, -4.4], [x0, -4.4]], 10.25, deck);
}

function science(k) { // Yale Science Building: shelves of terracotta slats at every storey, and posts between the bays
  k.home(505, -745); const f = k.at(484.73, -762.55, -16.68, 10.8), slat = k.style('glassy', { wall: '#8c6558', trim: '#8c6558', roof: '#8c6558', mat: 'plain', base: null, win: { type: 'none' } }), FH = 4.25;
  for (const [a, b, y0, y1] of [[[-25.6, 52.95], [1.3, 52.95], 8.4, 20.9], [[1.35, 46.2], [1.35, -8.5], 4.2, 20.9], [[-25.65, -13.4], [-25.65, 52.9], 4.2, 20.9], [[8.65, -8.6], [8.65, -55.2], 8.4, 16.4], [[-17.75, -55.2], [-17.75, -23], 4.2, 16.4], [[8.5, -55.25], [-17.7, -55.25], 4.2, 16.4]]) {
    const [g, L] = side(f, a, b), n = Math.max(2, Math.round(L / 7.5)); for (let y = Math.ceil(y0 / FH) * FH; y < y1 - 1; y += FH) for (const [e, o] of [[0.12, 0.75], [2.5, 0.5]]) { g.box(L / 2, o / 2, L, o, y + e, y + e + 0.1, slat, { ...plain, roof: slat, sides: front }); g.cap(rect(L / 2, o / 2, L, o), y + e, slat, { up: false }); }
    for (let i = 0; i <= n; i++) g.box(Math.min(L - 0.2, Math.max(0.2, i * L / n)), 0.3, 0.32, 0.6, -8.5, y1 + 1.1, slat, { ...plain, roof: slat, sides: front }); g.box(L / 2, 0.45, L, 0.12, y1 + 0.95, y1 + 1.1, slat, { ...plain, roof: slat }); }
}
