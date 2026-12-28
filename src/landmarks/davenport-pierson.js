// Davenport and Pierson Colleges (James Gamble Rogers, 1930-33). Davenport shows York Street a Gothic front of granite and its own
// courts red brick with white wood; Pierson's great white tower (its top after Independence Hall) closes the long walk beside it.
// The measured walls and roofs stay, except where a front is more than a wall: Davenport's York Street wing, the loggia, lodges and
// terrace round its upper court, a lodge of Pierson's beside the walk. Heights are off the 2023 laser scan.
import { chamfer, offset, rect } from '../landmark-kit.js';
import { BLINDS, DORMERS } from './college-roofs.js';
import { courtGable, davenportCourt } from './davenport-court.js'; // Davenport's upper court has a file of its own
import { courtDormers } from './pierson-courts.js'; // Pierson's courts have a file of their own
import { archRing, balustrade, block, chimney, copper, cupola, doorcase, dormers, downpipe, gardenWall, gateway, gold, hood, iron, ironGate, lamp, lantern, lead, oct, onLand, oriel, passage, place, portal, post, saint, shield, skin, urn } from './college-parts.js';

const DV = [-328.62, 1.27, -28.88], PN = [-393.61, 65.23, -28.28], inD = place(...DV), inP = place(...PN);
const geo = { wall: '#a5644c', roof: '#6f757b', shut: '#33443d', floorH: 3.4, win: { type: 'shutter', w: 1.05, h: 1.75, sp: 2.75, sill: 0.95 } };
const low = { ...geo, floorH: 2.78, win: { ...geo.win, w: 1, h: 1.5, sp: 2.55, sill: 0.9 } }; // everywhere but in the York Street wing the storeys are lower
export const name = 'Davenport and Pierson';
export const styles = Object.fromEntries(['r2858948', 'm6325', 'm6336'].map(id => [id, ['georgian', low]]));
export const cuts = [inD(rect(61.15, 5.5, 12.5, 50.6)), // the York Street wing
  inD([[-15.2, -17.2], [-7.9, -17.2], [-7.9, 23.4], [-15.2, 23.4]]), inD(rect(11, -13.6, 40, 4.8)), inD(rect(13, -19.2, 8, 6.6)), // the loggia's half of the wing between the courts, the lodges, the terrace
  ...[[-4.78, 24.77], [-10.2, 25.3], [10.62, -25.78], [12.1, -23.5], [13.3, -23.6], [15.4, 33.8], [47.99, -22.04], [47.8, -21.36], [49.08, -22.24]].map(([x, z]) => inD(rect(x, z, 0.3, 0.3))), // two roof slopes the scan drew askew (the south wing's, the north range's); boxes it made of a gate tower and a gable, or hung on a corner behind the lodges
  inP(rect(29, -42.6, 20.6, 6)), // the lodge beside the walk
  inP(rect(-19.4, 34.3, 20.2, 23.2)), ...[[-40.1, -13.2], [-39.7, -36.1], [-40.9, -0.2], [-40, 10.1], [-38.7, 34.2], [-31.5, 34], [-33.3, 31.7]].map(([x, z]) => inP(rect(x, z, 0.3, 0.3)))]; // two sides of the Lower Court; rows of dormers and a gable taken for boxes

// [x, z, top, and the width where it is not 1] of the brick chimneys, in each college's own frame
const DAVENPORT = [[-52, 18.1, 14.6], [-47, 18.9, 14.6], [-24.5, 18.9, 14.6, 1.5, 2.1], [-8, -30.1, 21.2, 1.1], [-8, -25.7, 21.2, 1.1], [5.7, -26.3, 21.2], [18.3, -26.3, 21.2], [32, -30.5, 21.2], [32.2, -26, 21.2], [-19, -29.8, 18.4], [-18.4, -26.6, 18.4], [43.1, -30.9, 18.2], [43.4, -26.3, 18.2], [-58.1, -28.5, 17], [-45.2, -25.6, 17], [-32.3, -27, 17], [-60, -15.1, 13.3], [-60.4, -1.2, 13], [-61.8, 4.2, 13.6], [-61.3, 9.6, 12.6], [-59.6, 16.7, 12.4], [-60.7, 23, 12.4], [-15.5, -16.9, 12.4], [-16.5, -10.5, 12.4], [-16.5, -2.6, 12.4], [-16, 8.7, 12.4], [4.9, -15.5, 7.2], [19.1, -15.6, 7.2]];
const WALK = [[25, 34.2, 12.6], [40.4, 34.4, 12.6], [50, 29.4, 12.6]]; // the tall stacks beside the walk
const PIERSON = [[-35.5, -40.1, 16.4, 1.2], [-35, -32.6, 16.4], [-35.8, -17.4, 16.4], [-35.1, -9.7, 16.4], [-36, 5.5, 16.4], [-35.9, 14.4, 16.4], [10.8, -42.4, 16.4], [11.9, -36.2, 16.4], [10.4, -20, 16.4], [11.1, -4.4, 16.4], [11.3, 3, 16.4], [-2.6, 0.2, 13.6], [0.4, -0.2, 13.6], [-1.8, 12.1, 13.6], [-3.2, 24.2, 13.6], [0.3, 24.6, 13.6], [-35, 34.5, 13.4], [-34.6, 48.2, 13.2, 2.1, 2.15], [-23.4, 26.9, 6.8], [-13.55, 27.6, 6.8], [-15, 36.4, 6.3], [24, -42.6, 8.4], [33.6, -42.6, 8.4]];

export function build(k) {
  const F = k.F, plain = { plain: true }, st = (b, o, win) => k.style(b, { base: null, crenel: 0, cornice: null, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  const G = { wall: '#cac2b2', trim: '#ddd6c8', roof: '#6f757b', glass: '#3f4956' }, W = { wall: '#ebe5d8', mat: 'plain', trim: '#ebe5d8', roof: '#6f757b', glass: '#4a5460', doorCol: '#33443d' };
  const granite = st('gothic', G), lime = st('gothic', { ...G, wall: '#dbd4c5', mat: 'ashlar' }), tudor = st('gothic', G, 'tudor'), leaded = st('gothic', G, 'arched'), panel = st('gothic', { ...G, doorCol: '#a89c84', trim: '#cdc0a6' }, 'door');
  const brick = k.style('georgian', geo), LOW = k.style('georgian', low), wall = st('georgian', { wall: geo.wall, roof: geo.roof, trim: '#e6dfd0' }), white = st('georgian', W), sash = st('georgian', W, 'sash'), fan = st('georgian', W, 'arched'), door = st('georgian', W, 'door'), louvre = st('georgian', { ...W, doorCol: '#a3aaa8' }, 'louvre'), clock = st('georgian', { ...W, glass: '#3c4a4e', doorCol: '#d0a94f' }, 'clock');
  const round = f => [0, 90, 180, 270].map(a => f.at(0, 0, a)); // a tower's four faces

  // ---- Davenport
  k.home(-278, 35); const D = k.at(...DV, 2.1); yorkWing(D.at(66.72, 5.5, 90)); court(D.at(55.5, 5.5, -90));

  // York Street: five gables over two-storey limestone bays, windows in threes between them, a gate over a causeway across the dry moat
  function yorkWing(f) {
    const n = f.near, H = 24.6, top = 11, gate = f.at(0, 0, 0, -0.25);
    f.at(0, -5.6).gable(0, 0, 2 * H, 11.2, top, 5.1, granite, { ov: 0.2, ends: granite }); for (const t of [-1, 1]) f.at(t * (H - 0.06), -5.6, t * 90).wall([-5.6, 0], [5.6, 0], -1.5, top, granite, plain);
    for (const [a, b] of [[-H, -2.9], [2.9, H]]) f.wall([a, 0], [b, 0], -1.6, top, granite, plain); f.arches([-2.9, 0], [2.9, 0], -1.6, top, granite, { w: 2.7, spring: 3.55, rise: 0.95, depth: 0.6, back: false, trim: lime });
    passage(f, 2.64, 1.95, 0.93, -0.55, -10.8, wall);
    // a string course and a low battlemented parapet; bands of dormer windows behind it; lead pipes
    n.box(0, 0.06, 2 * H, 0.3, 10.55, 10.82, lime, { flags: F.TRIM }); f.box(0, -0.12, 2 * H, 0.4, top, 11.5, granite, { plain: true, roof: lime });
    for (const x of [-22.1, -13.28, -4.42, 4.42, 13.28, 22.1]) {
      for (const e of [-1.35, 0, 1.35]) n.box(x + e, -0.12, 0.8, 0.4, 11.5, 11.85, granite, { plain: true, roof: lime }); f.box(x, -2, 3.6, 2.3, top, 12.75, lead(k), plain); n.open(x, 11.75, -0.85, 3.3, 0.72, tudor, { m: 0.1, proud: 0.05 });
      for (const y of [4.95, 8]) n.open(x, y, 0, 2.2, 1.5, tudor, { m: 0.2, proud: 0.06 }); for (const e of [-0.47, 0.47]) n.open(x + e, 1.85, 0, 0.62, 1.5, leaded, { rise: 0.42, m: 0.12, proud: 0.06 }); n.open(x, -0.55, 0, 1.3, 0.5, tudor, { m: 0.1, proud: 0.05 });
    }
    for (const x of [-21, -15.2, -11.4, -3.25, 3.25, 11.4, 15.2, 21]) downpipe(f, x, 0, -1, 10.4);
    for (let i = -2; i <= 2; i++) {
      const x = i * 8.85, mid = !i, w = mid ? 4.95 : 4.2, c = 0.8, d = 1.1, q = n.at(x, 0), m = mid ? 4 : 3, fw = w - 2 * c;
      oriel(f, x, 0, w, d, 4.75, 12, [[5.2, 1.5], [8.6, 1.55]], lime, tudor, { c, foot: mid ? 0.95 : 1.15 }); for (let j = 0; j < m; j++) q.open((j - (m - 1) / 2) * (fw - 0.3) / m, 7.05, d, (fw - 0.3) / m - 0.12, 1.25, panel, { rise: 0.3, m: 0.05, proud: 0.05 }); // blind tracery between the storeys
      for (const e of [-1, 0, 1]) block(q, e * fw * 0.4, d - 0.12, 0.5, 0.24, 12.05, 12.4, lime, 'fblrt'); if (!mid) for (const e of [-0.72, 0, 0.72]) q.open(e, 1.85, 0, 0.5, 1.5, leaded, { rise: 0.35, m: 0.1, proud: 0.06 });
      // the gable: two attic lights, a slit in its peak, a coping with little finials
      const g = f.at(x, 0.04), a = mid ? 2.65 : 2.45, y1 = 12, yr = 16.35; g.face([[-a, top - 0.3, 0], [a, top - 0.3, 0], [a, y1, 0], [0, yr, 0], [-a, y1, 0]], granite, { out: [0, 0, 1] });
      for (const t of [-1, 1]) { g.face([[t * a, y1, 0], [0, yr, 0], [0, yr, -5.7], [t * a, y1, -5.7]], granite, { flags: F.ROOF, out: [t, 1, 0] }); g.face([[t * a, top, 0], [t * a, y1, 0], [t * a, y1, -2.5], [t * a, top, -2.5]], granite, { out: [t, 0, 0] });
        const r = g.near, C = [[t * (a + 0.1), y1 - 0.12], [0, yr + 0.1], [0, yr - 0.2], [t * (a - 0.12), y1 - 0.2]]; r.face(C.map(p => [...p, 0.1]), lime, { flags: F.TRIM, out: [0, 0, 1] }); r.face([[...C[0], 0.1], [...C[1], 0.1], [...C[1], -0.3], [...C[0], -0.3]], lime, { flags: F.TRIM, out: [t, 1, 0] });
        r.pinnacle(t * a, -0.08, y1 - 0.1, 0.3, 1, lime); r.open(t * 0.75, 12.55, 0, 0.75, 0.75, tudor, { m: 0.12 }); }
      g.near.open(0, 14.35, 0, 0.18, 0.75, leaded, { m: 0.1 }); g.near.pinnacle(0, -0.08, yr - 0.05, 0.26, 0.85, lime);
    }
    // the centre: the founder's arms between two saints; under the bay the gate, its lamps on piers beneath canopies
    shield(n, 0, 13.6, 0.04, 0.8, lime); for (const t of [-1, 1]) saint(n, t * 2.15, 12.35, 0.35, 1.25, lime);
    portal(gate, 2.7, 2.2, 0.95, lime, { W: 4.3, H: 3.72, orders: 2, dep: 0.22, step: 0.22, arms: 0.62 }); lantern(gate, 0, 2.55, -0.9, { r: 0.17, hang: 0.5 });
    for (const t of [-1, 1]) { const q = gate.near.at(t * 2.72, 0.24); q.box(0, 0, 0.74, 0.5, -1, 5, lime, plain); q.box(0, 0.34, 0.4, 0.3, -0.3, 1.6, lime, plain); q.box(0, 0.36, 0.3, 0.26, 1.72, 3.05, lead(k), { ...plain, sides: i => i === 2 ? null : { s: lamp(k), flags: F.GLOW } }); q.box(0, 0.36, 0.36, 0.32, 3.05, 3.16, lead(k), plain); q.loft(rect(0, 0.3, 0.3, 0.2), 3.45, rect(0, 0.36, 0.56, 0.44), 3.8, lime, { flags: F.PLAIN }); q.spire(rect(0, 0.36, 0.56, 0.44), 3.8, 4.75, lime, { flags: F.PLAIN, at: [0, 0.1] }); }
    f.pave([[-3.3, 0], [3.3, 0], [3.3, 9.5], [-3.3, 9.5]], '#b9b4aa'); f.pave([[-1.3, 0], [1.3, 0], [1.3, -11.4], [-1.3, -11.4]], '#b9b4aa');
    for (const t of [-1, 1]) gardenWall(f, [[t * 3.6, 0.9], [t * 3.6, 6.75], [t * 28.4, 6.75]], 0.8, granite, lime, { y: -0.3 });
    // buff chimneys along the ridge, and the white lantern over the gate: a slate-hung base, a balustrade, two stages, a gold dome
    for (const [x, z, w, d] of [[-24, -5.2, 1.7, 1.2], [-18.2, -5, 1.7, 1.3], [-7.1, -5.1, 1.7, 1.6], [5.8, -5.6, 1.7, 3.6], [15.7, -5.3, 1.7, 1.2], [23.7, -5.2, 1.7, 1.2]]) chimney(f, x, z, w, d, 13, 18.1, lime, { cap: 0.35, out: 0.08 });
    const T = f.at(-0.3, -5.5), m = T.near; T.box(0, 0, 4.4, 4.4, 12, 18.6, lead(k), plain); T.band(rect(0, 0, 4.4, 4.4), 18.3, 0.35, 0.25, white);
    T.box(0, 0, 3.05, 3.05, 18.6, 22.1, white, plain); T.box(0, 0, 2.05, 2.05, 22.1, 24.3, white, plain); T.band(rect(0, 0, 3.05, 3.05), 21.8, 0.32, 0.28, white, { slope: 0.1 }); T.band(rect(0, 0, 2.05, 2.05), 24.05, 0.26, 0.2, white, { slope: 0.1 });
    for (const s of round(T)) { const v = s.near; balustrade(s, [-2.2, 2.2], [2.2, 2.2], 18.6, 0.85, white, { gap: 0.6 }); urn(v, -2.2, 2.2, 19.5, 0.7, white); s.open(0, 19.3, 1.525, 1.15, 2.2, fan, { rise: 0.57, m: 0.16, proud: 0.08 }); s.open(0, 22.6, 1.025, 0.6, 1.15, fan, { rise: 0.3, m: 0.12, proud: 0.06 }); for (const x of [-1.27, 1.27]) block(v, x, 1.55, 0.3, 0.16, 18.7, 21.8, white, 'flr'); urn(v, -1.35, 1.35, 22.1, 0.6, white); }
    T.dome(0, 0, 1.12, 24.3, 1.35, gold(k), { n: 12, m: 4, flags: F.PLAIN }); m.cyl(0, 0, 0.05, 25.5, 28.2, gold(k), { n: 6 }); m.ball(0, 0, 25.85, 0.18, gold(k), { n: 8, m: 4 }); m.box(0, 0, 1.5, 0.05, 26.9, 27, gold(k), plain); m.box(-0.62, 0, 0.4, 0.04, 26.78, 27.12, gold(k), plain);
  }

  // The same wing seen from the court: brick, shuttered sashes, white dormers, a gable over three arches
  function court(c) {
    const n = c.near, H = 24.6; for (const [a, b] of [[-H, -4.275], [4.275, H]]) c.wall([a, 0], [b, 0], -1.5, 11, brick, { foot: 0.1 }); n.box(0, 0.12, 2 * H, 0.44, 10.7, 11.05, white, plain);
    c.arches([-4.275, 0.45], [4.275, 0.45], -1.5, 4, wall, { n: 3, w: 2.1, spring: 3.75, rise: 1.05, depth: 0.45, trim: lime }); c.wall([-4.275, 0.45], [4.275, 0.45], 4, 11, brick, { bays: 3, foot: 0.1, low: 4.2 });
    for (const t of [-1, 1]) { c.at(t * 4.275, 0.225, t * 90).wall([-0.225, 0], [0.225, 0], -1.5, 11, wall, plain); c.wall(t < 0 ? [-4.275, 0] : [1.3, 0], t < 0 ? [-1.3, 0] : [4.275, 0], -1.5, 4, wall, plain); c.face([[1.06, -1.5], ...[1, 0.92, 0.7, 0.38, 0, -0.38, -0.7, -0.92, -1].map(q => [q * 1.06, 2.25 + 1.06 * Math.sqrt(1 - q * q)]), [-1.06, -1.5]].map(([x, y]) => [t * 2.85 + x, y, 0.01]), k.style('georgian', { wall: '#2b2826', trim: '#2b2826', mat: 'plain', base: null, cornice: null, win: { type: 'none' } }), { out: [0, 0, 1] }); c.box(t * 14.44, 0.08, 2.5, 0.16, -1.5, 4.05, wall, plain); doorcase(c.at(t * 14.44, 0.16), 0, 0.3, 1.2, 2.3, white, door); for (const e of [-1.37, 1.37]) downpipe(c, t * 14.44 + e, 0, -1, 10.7, white); }
    for (const [x, w, y0, y1] of [[17.3, 2.3, -1.5, 6.9], [21.7, 5.8, 7.2, 10.6], [-19.2, 1, -1.5, 7]]) c.box(x, 0.03, w, 0.1, y0, y1, wall, plain); // no windows where the hall and the house opposite abut
    n.box(0, 0.5, 8.7, 0.14, 3.95, 4.15, lime, plain); n.box(0, 0.85, 2.2, 0.8, 4.15, 4.35, lime, plain); balustrade(n, [-1, 1.15], [1, 1.15], 4.35, 0.8, lime, { gap: 0.3, th: 0.12 }); doorcase(c.at(0, 0.47), 0, 4.75, 1.1, 1.9, lime, sash);
    courtGable(c, k, { wall, lime, sash });
    for (let x = 6.19; x < 23; x += 2.75) for (const t of [-1, 1]) hood(c, t * x, -2.1, 1.35, 2.2, 11.2, 13, white, sash);
  }
  for (const s of [[[66.86, 34.54, 66.86, 29.99, -1.5, 6.88, 6.6], [66.86, -19.24, 66.83, -23.35, -1.5, 6.6], [66.83, -28.54, 66.78, -33.42, -1.5, 6.7], [68.35, -23.37, 68.32, -28.56, -1.5, 4.9], [66.83, -23.35, 68.35, -23.37, -1.5, 6.68, 4.9], [68.32, -28.56, 66.8, -28.54, -1.5, 4.96, 6.72], [48, 34.65, 66.88, 34.54, -1.5, 6.46, 6.88]]]) skin(D, s, k.style('gothic', { ...G, door: 0, base: null }));
  { const s = k.style('gothic', { ...G, wall: '#8d6454', mat: 'brick', door: 0, base: null }); skin(D, [[66.78, -33.42, 62.17, -33.39, -1.5, 6.78, 12.12], [62.17, -33.39, 57.57, -33.36, -1.5, 12.12, 6.72], [57.57, -33.36, 56.6, -33.36, -1.5, 6.72]], s, { plain: true }); const e = D.near.at(62.17, -33.49, 180); for (const x of [-0.2, 0.2]) e.open(x, 7.8, 0.02, 0.26, 1.2, tudor, { m: 0.1 }); } // its north end: blank brown brick, one narrow pair of lights
  k.home(-329, 1); davenportCourt(D, k, { wall, lime, white }); for (const [x, z, y, w = 1, d = 1.5] of [...DAVENPORT, ...WALK]) chimney(D, x, z, w, d, y - 6, y, wall, { trim: lime, cap: 0.7, flues: 1 }); dormers(D, DORMERS.davenport.filter(d => !(d[0] > 55 && d[1] > -19.5 && d[1] < 30.5) && d[1] !== -31.2 && d[0] !== 13.3), white, sash, { chimneys: DAVENPORT, front: wall, blinds: BLINDS.davenport }); dormers(D, [[11.96, -24.05, 0, 3.7, 2.5, 14.2, 15.3, 17.2, 1]], white, sash, { front: wall });
  [[18.3, -26.45], [19.13, -27.72], [19.16, -28.1], [18.42, -29.35]].forEach((p, i, a) => { const q = a[i + 1], f = (x, y, X, Y, o) => q && D.near.face([[x, p[0] + y, p[1]], [x, q[0] + y, q[1]], [X, q[0] + Y, q[1]], [X, p[0] + Y, p[1]]], white, { flags: F.TRIM, out: o }); f(-8.46, -0.36, -8.46, 0.07, [-1, 0, 0]); f(-8.46, 0.07, -7.5, 0.07, [0, 1, 0]); }); // the coping between its two west chimneys
  { const P = [[17.56, -25.4], [19.06, -27.72], [19.05, -28.4]], roof = (x0, x1, a, b) => D.face([[x0, ...a], [x1, ...a], [x1, ...b], [x0, ...b]], wall, { flags: F.ROOF, out: [0, 1, 1] }); roof(-7.95, 31.78, P[0], P[1]); roof(-7.95, 31.78, P[1], P[2]); roof(9.6, 14.5, [14.5, -22.75], [17.6, -25.45]); for (const [x, o] of [[-7.95, -1], [31.78, 1]]) D.face([[x, 13, -25.4], [x, ...P[0]], [x, ...P[1]], [x, 19.05, -28.05], [x, 13, -28.05]], wall, { out: [o, 0, 0] }); }
  { const c = D.at(12, -28.6); block(c, 0, 0, 2.7, 2.7, 18.4, 20, white, 'fblr'); block(c, 0, 0, 3, 3, 20, 20.25, white, 'fblrtu'); c.prism(oct(2), 20.2, 21.5, white, plain); c.near.band(oct(2), 21.3, 0.2, 0.14, white); c.dome(0, 0, 0.98, 21.5, 0.95, lead(k), { n: 10, m: 3, flags: F.PLAIN }); c.near.cyl(0, 0, 0.04, 22.4, 23.6, gold(k), { n: 5 }); for (const a of [0, 45, 90, 135, 180, 225, 270, 315]) c.near.at(0, 0, a).open(0, 20.4, 1, 0.5, 0.75, sash, { m: 0.07, proud: 0.05 }); }

  // the dining hall on the south side of the great court: tall sashes in stone frames, a bay under a round pediment, a green-domed cupola
  { const h = D.at(37.9, 22.75, 180), n = h.near; for (const [a, b] of [[-17.9, -1.7], [1.3, 20.7]]) h.box((a + b) / 2, 0.12, b - a, 0.5, -1.5, 6.1, wall, plain);
    for (const [x, z] of [[-15.8, 0.37], [-11.8, 0.67], [-7.8, 0.37], [-3.8, 0.37], [3.3, 0.37], [7.15, 0.37], [11, 0.37], [14.85, 0.67], [18.7, 0.37], [-0.2, 1.1]]) { h.open(x, 1.15, z, 1.55, 3.5, sash, { m: 0.2, proud: 0.09 }); n.box(x, z + 0.06, 0.36, 0.2, 4.85, 5.25, lime, plain);
      if (z < 0.5) continue; h.box(x, z - 0.35, 3.1, 0.7, -1.5, 6.1, wall, plain); for (const t of [-1, 1]) block(h, x + t * 1.4, z + 0.08, 0.4, 0.3, -1.5, 6.1, lime, 'flr'); // a round pediment on two pilasters
      const A = (r, y) => Array.from({ length: 9 }, (_, i) => [x - r * Math.cos(i / 8 * Math.PI), 6.35 + y * Math.sin(i / 8 * Math.PI)]), B = A(1.8, 1.2), P = (q, z) => q.map(p => [...p, z]); h.face(P(B, z + 0.28), lime, { out: [0, 0, 1] }); h.face(P(A(1.5, 0.95), z + 0.34), wall, { out: [0, 0, 1] }); for (let i = 0; i < 8; i++) h.face([...P([B[i], B[i + 1]], z + 0.28), ...P([B[i + 1], B[i]], 0.1)], lime, { flags: F.TRIM, out: [B[i][0] + B[i + 1][0] - 2 * x, 1, 0] }); shield(n, x, 7.15, z + 0.34, 0.6, lime); block(h, x, z, 3.7, 0.56, 6.01, 6.4, lime, 'flrtu'); }
    n.box(1.35, 0.2, 38.6, 0.6, 6.05, 6.35, lime, plain); balustrade(h, [-17.9, 0.2], [20.6, 0.2], 6.35, 0.8, lime, { gap: 0.7 }); cupola(D, 32.5, 28.7, 10, 2.7, 5.6, white, fan, copper(k)); }
  // west of it two storeys of brick with a white door
  skin(D, [[17.29, 23.73, -0.99, 23.83, -1.5, 6.36], [-0.99, 23.9, -0.99, 22.84, -1.5, 6.36, 5.92], [-0.99, 22.84, -7.95, 22.86, -1.5, 5.92]], LOW, { out: 0 });
  for (const [x0, x1, z, y] of [[-12.8, -0.75, 22.5, 5.74], [-0.75, 17.33, 23.38, 6.23]]) { for (const [a, b, c, d] of [[y, z, 8.87, 27.97], [8.87, 27.97, 8.86, 28.7]]) D.face([[x0, a, b], [x1, a, b], [x1, c, d], [x0, c, d]], wall, { flags: F.ROOF, out: [0, 1, -1] }); D.near.face([[Math.max(x0, -7.95), y, z], [x1, y, z], [x1, y - 0.3, z + 0.35], [Math.max(x0, -7.95), y - 0.3, z + 0.35]], white, { flags: F.TRIM, out: [0, -1, -1] }); }
  doorcase(D.at(14.53, 23.65, 180), 0, 0.3, 1.5, 2.7, white, door, { ped: 0 });

  // The wing between the two courts: a storey of shuttered windows over a walk behind twelve white posts; three arches lead through to
  // the lower court, and a small gate tower with a white cupola closes its south end.
  { const c = D.at(-9.32, 2.9, 90), H = 15.45, e = D.at(-11.05, -12.55), g = D.at(-11.05, -17.9, 180), small = { w: 1.6, spring: 3.2, rise: 0.6, depth: 0.3, back: false, trim: lime };
    c.wall([-H, 0], [H, 0], 2.9, 6.36, LOW, { bays: 12, foot: 0.2, low: 3 }); c.wall([H, 0], [20.8, 0], 2.9, 6.36, wall, plain); block(c, -0.9, -0.25, 29.1, 0.66, 2.85, 3.4, white, 'fbtu'); for (let i = 0; i < 12; i++) post(c, -15.1 + i * 2.575, -0.2, 0.1, 2.85, 0.17, white, { n: 6 });
    c.arches([13.65, 0], [H, 0], -1.5, 2.9, wall, { w: 1.25, spring: 3.05, rise: 0.62, depth: 0.4, back: false, trim: lime }); c.face([[-H, 2.85, -0.5], [H, 2.85, -0.5], [H, 2.85, -3.5], [-H, 2.85, -3.5]], white, { out: [0, -1, 0] });
    for (const [a, b] of [[-H, -4.86], [2.86, H]]) c.wall([a, -3.45], [b, -3.45], -1.5, 3.3, LOW, { foot: 0.1 }); c.arches([-4.86, -3.45], [2.86, -3.45], -1.5, 3.9, wall, { n: 3, w: 2, spring: 3.3, rise: 0.75, depth: 0.5, trim: lime }); for (const x of [-3.573, 1.573]) c.open(x, -0.2, -3.9, 2.1, 2.8, fan, { rise: 0.78, m: 0 });
    passage(c.at(-1, -3.45), 2.6, 2.66, 0.94, -0.5, -5.95, wall); c.pave([[-H, 0.6], [H, 0.6], [H, -3.45], [-H, -3.45]], '#b9b4aa');
    // on through the corner to the lane behind the lodges
    e.arches([-1.73, 0], [1.73, 0], -1.5, 2.9, wall, small); passage(e, 1.54, 1.7, 0.58, -0.25, -5.1, wall); g.arches([-1.73, 0], [1.73, 0], -1.5, 2.9, wall, small); g.wall([1.73, 0], [2.75, 0], -1.5, 2.9, wall, plain); g.wall([-1.73, 0], [2.75, 0], 2.9, 6.34, LOW, { foot: 0.2, low: 3 }); g.face([[-1.73, 6.34, 0], [4.2, 6.34, 0], [4.2, 10.1, 0], [3.4, 10.1, 0]], wall, { out: [0, 0, 1] });
    for (const [z0, z1, x, y] of [[18.3, -18.1, -9, 6.14], [31, 18.3, -12.78, 8.64]]) { for (const [a, b, c, d] of [[x, y, -14.42, 10.13], [-14.42, 10.13, -15.1, 10.12]]) D.face([[a, b, z0], [a, b, z1], [c, d, z1], [c, d, z0]], wall, { flags: F.ROOF, out: [1, 1, 0] }); D.near.face([[x, y, z0], [x, y, z1], [x - 0.3, y - 0.18, z1], [x - 0.3, y - 0.18, z0]], white, { flags: F.TRIM, out: [1, -0.2, 0] }); } D.at(-12.8, 28.4, 90).wall([-2.4, 0], [2.4, 0], 6.3, 8.66, wall, plain);
    // the gate tower: an arch in a stone base, a great arched window, a hipped roof, the cupola
    const p = D.at(-7.95, 21.3, 90), q = p.at(0, -2.95), v = q.near, sq = w => rect(0, 0, w, w); q.box(0, 0, 5.9, 5.9, -1.5, 9, wall, { plain: true, top: false }); q.band(sq(5.9), 8.62, 0.4, 0.32, white); q.loft(sq(6.54), 9.02, sq(2.1), 10.7, wall);
    block(p, 0, 0.05, 2.7, 0.12, -1.5, 3.38, lime, 'flrt'); p.open(0, -0.2, 0.11, 1.5, 2.5, door, { rise: 0.75, m: 0, proud: 0.05 }); p.open(0, 3.85, 0, 1.75, 3.3, fan, { rise: 0.87, m: 0.42, proud: 0.1 });
    q.box(0, 0, 2.4, 2.4, 10.1, 11.3, white, plain); v.band(sq(2.4), 11.1, 0.2, 0.12, white); q.prism(oct(1.75), 11.3, 12.9, white, plain); v.band(oct(1.75), 12.7, 0.22, 0.16, white); q.prism(oct(1.2), 12.9, 14, white, plain); q.dome(0, 0, 0.72, 14, 0.75, lead(k), { n: 10, m: 3, flags: F.PLAIN }); v.cyl(0, 0, 0.03, 14.7, 16, gold(k), { n: 5 }); for (let i = 0; i < 8; i++) { const s = v.at(0, 0, i * 45); s.open(0, 11.55, 0.875, 0.44, 0.95, sash, { m: 0.07, proud: 0.05 }); s.open(0, 13.1, 0.6, 0.26, 0.65, sash, { m: 0.05, proud: 0.04 }); } }

  // The two brick lodges on the north side of the court, each with a white porch, and the gable chimney of the house beside them.
  { const L = D.at(0, -12.55), n = L.near; chimney(D, 34.95, -15.9, 1, 1.9, 3, 11.4, wall, { trim: lime, cap: 0.9 });
    for (const [x0, x1, p, w, t] of [[-9.3, 5.78, -1.8, 2.7, 1], [17.98, 34.84, 26.5, 4.1, -1]]) { const X = t > 0 ? x1 : x0, a = p - w / 2, b = p + w / 2, d = w > 3 ? -0.75 : 0;
      for (const [a, b, c, d] of [[3.08, 0.32, 5.76, -2.38], [5.76, -2.38, 5.75, -3]]) L.face([[x0, a, b], [x1, a, b], [x1, c, d], [x0, c, d]], wall, { flags: F.ROOF, out: [0, 1, 1] }); n.face([[x0, 3.08, 0.32], [x1, 3.08, 0.32], [x1, 2.92, 0.02], [x0, 2.92, 0.02]], white, { flags: F.TRIM, out: [0, -0.2, 1] }); L.face([[X, -1.5, 0], [X, 3.36, 0], [X, 5.7, -2.38], [X, 5.7, -3], [X, 5.3, -3.3], [X, -1.5, -3.3]], wall, { out: [t, 0, 0] });
      L.wall([x0, 0], [a, 0], -1.5, 3.36, LOW, { foot: 0.1 }); L.wall([b, 0], [x1, 0], -1.5, 3.36, LOW, { foot: 0.1 }); L.wall([a, 0], [b, 0], -1.5, 3.36, wall, plain); n.open(p + d, 0.25, 0.02, 1.4, 2.1, door, { m: 0.16, proud: 0.05 }); if (d) n.open(p + 1.2, 0.95, 0.02, 0.85, 1.4, sash, { m: 0.12, proud: 0.05 });
      for (const q of [a + 0.15, b - 0.15]) block(n, q, 1.05, 0.26, 0.26, -0.3, 2.6, white); block(L, p, 0.6, w + 0.1, 1.2, 2.55, 2.88, white, 'flru'); L.face([[a - 0.15, 2.9, 1.3], [b + 0.15, 2.9, 1.3], [b + 0.15, 3.12, 0.25], [a - 0.15, 3.12, 0.25]], wall, { flags: F.ROOF, out: [0, 1, 1] }); }
    for (const [a, b] of [[19, 23.8], [29.2, 34.2], [35.4, 40.6], [42.6, 46.2]]) gardenWall(D, [[a, -10.7], [b, -10.7]], 0.85, wall, lime, { th: 0.34 }); }
  // Between them two flights climb to a terrace before the north range (its front and rails: davenport-court.js); the lane behind the lodges passes under it.
  { const R = [[8.79, -22.85], [8.79, -17.07], [10.03, -17.07], [10.03, -15.57], [13.99, -15.57], [13.99, -17.1], [17.04, -17.1], [17.04, -21.72], [15.15, -21.72], [15.15, -22.87]], arch = { w: 2.2, spring: 2.6, rise: 0.6, depth: 0.4, back: false, trim: lime };
    D.prism(R, -1.5, 2.05, wall, { plain: true, roof: lime, sides: i => i === 1 || i === 2 || i === 5 ? null : false }); D.at(8.79, -19.96, -90).arches([-2.89, 0], [2.89, 0], -1.5, 2.05, wall, arch); const E = D.at(17.04, -19.96, 90); E.arches([-1.76, 0], [1.76, 0], -1.5, 2.05, wall, arch); E.wall([-2.86, 0], [-1.76, 0], -1.5, 2.05, wall, plain); passage(E, 2.2, 1.1, 0.6, -0.4, -7.85, wall);
    for (const [x, a, b] of [[9.41, 8.69, 10.13], [16.42, 15.7, 17.14]]) { for (let i = 0; i < 12; i++) block(D, x, -13.505 - i * 0.31, 1.24, 0.31, i ? 0 : -1.2, 0.308 + i * 0.158, lime, 'ft'); }
    D.box(11.96, -22.84, 4.3, 0.14, 2, 6.1, wall, plain); doorcase(D.at(0, -22.77), 11.96, 2.1, 1.5, 2.8, white, door, { ped: 0.8 }); }
  // The north range: broad white frames on its main floor; the part over the lower court has them at the ground, and an attic over a white cornice.
  { const n = D.near; for (const [x0, z0, x1, z1, attic, ...X] of [[-13.79, -22.72, -8.03, -22.76, 0, -10.91], [-8.03, -22.76, 6.95, -22.85, 0, -5.64, -3.09, 2.01, 4.56], [19.13, -22.92, 31.9, -23, 0, 21.27, 26.37, 28.93], [33.95, -23.01, 43.83, -23.07, 0, 36.58, 39.13, 41.68], [-57.98, -23.37, -52.08, -23.41, 1, -55.03], [-50.15, -23.42, -39.19, -23.48, 1, -47.22, -44.67, -42.12], [-37.56, -23.49, -22.62, -23.58, 1, -35.19, -32.64, -30.09, -27.54, -24.99]]) {
      const z = x => z0 + (z1 - z0) * (x - x0) / (x1 - x0); for (const x of X) { n.open(x, attic ? 0.8 : 3.56, z(x), 1.1, 1.74, sash, { m: 0.46, proud: 0.06 }); if (attic) n.open(x, 9.2, z(x), 0.95, 1.05, sash, { m: 0.12, proud: 0.06 }); }
      if (attic) { block(D, (x0 + x1) / 2, (z0 + z1) / 2 + 0.1, x1 - x0, 0.5, 8.25, 8.7, white, 'ftulr'); for (const x of [x0 + 0.3, x1 - 0.3]) block(n, x, z(x) + 0.05, 0.4, 0.2, -1, 8.25, white, 'flr'); } }
    for (const x of [-0.54, 23.82]) n.open(x, 3.2, x < 0 ? -22.8 : -22.95, 1.3, 2.65, fan, { rise: 0.65, m: 0.4, proud: 0.07 }); }

  // ---- Pierson
  k.home(-361, 26); const Q = k.at(...PN, 2); tower(Q.at(10.5, -50)); k.home(-399, 57);

  // the great tower over the gate from York Street
  function tower(t) {
    const n = t.near; round(t).forEach((s, i) => { const m = s.near;
      if (i % 2) { s.arches([-5, 5], [5, 5], -1.5, 19, wall, { w: 2.8, spring: 4, rise: 1.4, depth: 0.8, back: false, trim: lime }); m.at(0, 5).box(0, 0.45, 4.6, 0.9, 4.75, 5, lime, plain); block(m, 0, 5.45, 4.6, 0.9, 4.75, 5, lime, 'u'); balustrade(m, [-2.2, 5.8], [2.2, 5.8], 5, 0.9, lime, { gap: 0.3, th: 0.16 }); s.open(0, 5.4, 5, 2.3, 5, fan, { rise: 1.15, m: 0.32, proud: 0.09 }); } else s.wall([-5, 5], [5, 5], -1.5, 19, wall, plain);
      for (const x of [-2.9, 0, 2.9]) { m.open(x, 14.9, 5, 0.95, 1.6, sash, { m: 0.12 }); block(m, x, 5.06, 0.34, 0.14, 16.55, 16.9, lime, 'flrt'); }
      // the brick stage: four limestone pilasters a side, a round-headed niche between the middle two, swags in the outer bays
      for (const x of [-3.72, -1.5, 1.5, 3.72]) { block(s, x, 4.2, 0.82, 0.36, 21.4, 25.75, lime, 'flr'); block(m, x, 4.25, 1, 0.5, 25.4, 25.75, lime, 'flru'); } s.open(0, 21.9, 4.15, 1.6, 3.35, panel, { rise: 0.8, m: 0.25, proud: 0.09 }); m.open(0, 22.4, 4.26, 1.05, 1.75, sash, { m: 0.1 });
      for (const x of [-2.62, 2.62]) { block(m, x, 4.19, 1.5, 0.14, 24.02, 24.16, lime, 'fut'); block(m, x, 4.2, 1.1, 0.14, 24.75, 24.95, lime, 'fu'); for (const e of [-0.45, 0.45]) block(m, x + e, 4.2, 0.2, 0.16, 24.5, 24.95, lime, 'flru'); }
      balustrade(s, [-4.35, 4.35], [4.35, 4.35], 26.3, 1, lime, { gap: 0.7, ends: false }); for (const x of [-4.35, -1.5, 1.5]) { block(s, x, 4.35, 0.6, 0.5, 26.3, 27.4, lime, 'fblrt'); urn(m, x, 4.35, 27.4, 1.05, lime); }
      block(s, 0, 3.8, 3.3, 0.3, 26.4, 29.75, white, 'flr'); block(s, 0, 3.95, 3.7, 0.4, 29.55, 29.95, white, 'flrtu'); m.face([[-1.85, 29.95, 4.1], [1.85, 29.95, 4.1], [0, 30.7, 4.1]], white, { out: [0, 0, 1] }); for (const e of [-1, 1]) m.face([[e * 1.85, 29.95, 4.14], [0, 30.7, 4.14], [0, 30.7, 3.3], [e * 1.85, 29.95, 3.3]], white, { out: [e, 1, 0] });
      s.open(0, 27.5, 3.95, 1.75, 1.75, clock, { m: 0, proud: 0.12 }); s.face(Array.from({ length: 16 }, (_, j) => [Math.sin(j / 8 * Math.PI) * 0.98, 28.375 + Math.cos(j / 8 * Math.PI) * 0.98, 4]), iron(k), { out: [0, 0, 1] }); urn(m, -3.4, 3.4, 29.9, 1.05, white);
      for (const a of [0, 45]) { const o = s.at(0, 0, a); o.open(0, 32.4, 2.7, 1.05, 2.7, louvre, { m: 0.14, proud: 0.08 }); block(o.at(0, 0, 22.5).near, 0, 2.88, 0.42, 0.22, 31.9, 35.6, white, 'flr'); } });
    passage(t.at(0, 0, 90), 2.74, 2.5, 1.37, 4.25, -4.25, wall); for (const a of [90, 270]) { ironGate(t.at(0, 0, a), 2.8, 2.4, 4.1, { spring: 2.5, rise: 1.4 }); } lantern(t, 0, 2.7, 0, { r: 0.2, hang: 0.8 }); t.pave([[-9, -1.9], [9, -1.9], [9, 1.9], [-9, 1.9]], '#b9b4aa');
    // ledges
    t.band(rect(0, 0, 10, 10), 18.75, 0.65, 0.4, lime, { slope: 0.1 }); t.box(0, 0, 9.9, 9.9, 19.4, 20.8, wall, { plain: true, top: false }); for (const s of round(t)) block(s.near, 0, 4.98, 1, 0.16, 19.75, 20.5, lime, 'flrtu'); t.box(0, 0, 10.5, 10.5, 20.8, 21.3, lime, plain);
    t.box(0, 0, 8.3, 8.3, 21.3, 26.3, wall, plain); t.band(rect(0, 0, 8.3, 8.3), 25.75, 0.55, 0.5, lime); t.box(0, 0, 8.46, 8.46, 21.3, 21.6, lime, plain);
    // white wood: the clock stage, the octagon, the drum, and a ribbed dome of gold leaf
    t.box(0, 0, 7.5, 7.5, 26.2, 29.6, white, plain); t.band(rect(0, 0, 7.5, 7.5), 29.3, 0.5, 0.35, white, { slope: 0.1 }); t.prism(oct(6.9), 29.6, 30.5, white, plain); t.loft(oct(6.9), 30.5, oct(5.9), 31.6, white, { flags: F.PLAIN }); t.band(oct(5.4), 31.5, 0.4, 0.3, white, { slope: 0.12 });
    t.prism(oct(5.4), 31.5, 36, white, plain); t.band(oct(5.4), 35.6, 0.6, 0.45, white, { slope: 0.12 }); t.cyl(0, 0, 1.95, 36, 38.7, white, { n: 16 }); for (const [y, h] of [[36.2, 0.3], [38.4, 0.35]]) t.lathe(0, 0, [[1.95, y], [2.13, y + h * 0.6], [1.95, y + h + 0.06]], white, { n: 16 });
    t.dome(0, 0, 1.86, 38.75, 1.95, gold(k), { n: 16, m: 6, flags: F.PLAIN }); t.cyl(0, 0, 0.07, 40.6, 46.2, gold(k), { n: 6 }); for (const [y, r] of [[40.85, 0.3], [41.7, 0.16], [43, 0.12]]) n.ball(0, 0, y, r, gold(k), { n: 8, m: 4 }); for (const a of [0, 90]) n.at(0, 0, a).box(0, 0, 1.4, 0.05, 43.4, 43.48, iron(k), plain); n.box(0.55, 0, 1.3, 0.05, 44.6, 45.15, gold(k), plain);
  }

  // the dining hall facing Pierson's court (measured with Davenport): seven tall arched windows, the middle three under a pediment
  { const h = D.at(-38.55, 24.6, 0), n = h.near, fl = 'flr'; for (const [t, z] of [[-1, 0.85], [1, 0.12]]) { block(h, t * 10.3, z, 8, 0.5, 4, 9.75, wall, fl); block(h, t * 10.35, z + 0.23, 8, 0.7, 9.7, 10.05, white, 'flrtu'); for (const x of [8.4, 11.9]) h.open(t * x, 5, z + 0.25, 1.5, 3.4, fan, { rise: 0.75, m: 0.24, proud: 0.09 }); }
    block(h, 0, 1.25, 12.9, 0.5, 4, 9.75, wall, fl); for (const x of [-3.7, 0, 3.7]) h.open(x, 5, 1.5, 1.5, 3.4, fan, { rise: 0.75, m: 0.24, proud: 0.09 });
    h.face([[-6.45, 10, 1.45], [6.45, 10, 1.45], [0, 13.3, 1.45]], wall, { out: [0, 0, 1] }); block(h, 0, 1.4, 13.5, 0.9, 9.7, 10.05, white, 'flrtu'); for (const t of [-1, 1]) { const C = [[t * 6.9, 10], [0, 13.55], [0, 13.15], [t * 6, 10.05]]; h.face(C.map(p => [...p, 1.8]), white, { flags: F.TRIM, out: [0, 0, 1] }); h.face([[...C[0], 1.8], [...C[1], 1.8], [...C[1], -3], [...C[0], -3]], white, { flags: F.ROOF, out: [t, 1, 0] }); }
    cupola(D, -38.4, 18.6, 13, 2.9, 6.2, white, fan, copper(k)); }
  // Park Street: the pavilion's cupola, over the gate
  { const c = Q.at(-35.7, 24.5); c.box(0, 0, 3.9, 3.9, 14.5, 18.1, white, plain); c.band(rect(0, 0, 3.9, 3.9), 17.8, 0.3, 0.2, white); c.box(0, 0, 2.85, 2.85, 18.1, 20.9, white, plain); c.band(rect(0, 0, 2.85, 2.85), 20.6, 0.3, 0.25, white, { slope: 0.1 }); for (const s of round(c)) { balustrade(s, [-1.9, 1.9], [1.9, 1.9], 18.1, 0.75, white, { gap: 0.6, ends: false }); s.near.open(0, 18.9, 1.425, 0.95, 1.5, sash, { m: 0.12 }); for (const a of [0, 45]) s.near.at(0, 0, a).open(0, 21.2, 0.95, 0.42, 1.3, fan, { rise: 0.21, m: 0.07 }); }
    c.prism(oct(1.9), 20.9, 22.9, white, plain); c.near.band(oct(1.9), 22.7, 0.22, 0.18, white); c.dome(0, 0, 1, 22.9, 1.1, lead(k), { n: 12, m: 4, flags: F.PLAIN }); c.near.cyl(0, 0, 0.04, 23.9, 25.8, gold(k), { n: 5 }); c.near.ball(0, 0, 24.2, 0.14, gold(k), { n: 8, m: 4 }); c.near.box(0.2, 0, 0.8, 0.04, 25.1, 25.35, gold(k), plain); }
  for (const [x, z, y, w = 1, d = 1.6] of PIERSON) chimney(Q, x, z, w, d, y - 6, y, wall, { trim: lime, cap: 0.7, flues: 1 }); dormers(Q, [...DORMERS.pierson.filter(d => d[1] !== 36.8 && d[0] !== -40.9 && !courtDormers(d)), ...[-38.4, -36.1, -33.8, -14.5, -12, -0.15, 7.75, 10.1, 12.45].map(z => [-39.8, z, -90, 1.3, 1.4, 9.9, 11.4]), [-38.9, 37, -87, 1.4, 1.9, 7.3, 9], [-30.8, 45.7, 90, 1.3, 1.6, 7.5, 9.1]], white, sash, { chimneys: PIERSON, front: wall, blinds: BLINDS.pierson });
  // the gate on Park Street: an arch of brown sandstone with a carved face for its keystone, iron scrolls in its head, white balusters over it, two lanterns in the brick vault (Commons, 2022 and 2025)
  { const brown = k.style('georgian', { base: null, cornice: null, door: 0, win: { type: 'none' }, wall: '#9d6c5c', trim: '#9d6c5c', roof: '#9d6c5c', mat: 'plain' }), q = gateway(Q, -41.61, 22.25, -90, brown, { ring: true }), n = q.near; q.arches([-2.1, 0.05], [2.1, 0.05], 2.46, 4.05, brown, { w: 3.1, spring: 0, rise: 1.2, depth: 0.05, back: false }); archRing(n, 0, 0, 3.1, -0.4, 2.46, 1.2, 0.3, 0.1, brown); block(n, 0, 0.12, 4.4, 0.34, 4.05, 4.3, brown, 'flrtu'); balustrade(q, [-2.1, 0.16], [2.1, 0.16], 4.3, 0.75, white, { gap: 0.3, ends: false });
    n.loft(rect(0, 0.13, 0.34, 0.24), 3.36, rect(0, 0.17, 0.5, 0.32), 4.02, brown, plain); n.ball(0, 0.32, 3.72, 0.15, brown, { n: 8, m: 6 }); ironGate(q, 2.5, 2.35, -0.3, { spring: 2.46, rise: 0.9 }); for (const z of [-3.6, -7.8]) lantern(q, 0, 2.55, z, { r: 0.17, hang: 0.5 }); }
  for (const [x, z, a] of [[-30.31, 22, 90], [-40.68, -51.11, -90], [-29.68, -50.83, 90]]) gateway(Q, x, z, a, lime, { ring: true });
  // The Lower Court behind the gate: two gabled pavilions with a porch between them, a range down its east side, the way in through a link
  { const n = Q.near, wl = (a, b, c, d, y = 2.88, s = LOW) => Q.wall([a, b], [c, d], -1.5, y, s, s === LOW ? { foot: y - 3.14 } : plain), roof = (x0, x1, z0, z1, y, h, ends = wall) => Q.at((x0 + x1) / 2, (z0 + z1) / 2, 90).gable(0, 0, z1 - z0, x1 - x0, y, h, wall, { ov: 0.2, ends });
    roof(-26.62, -20.18, 22.6, 31.64, 2.88, 2.25); roof(-16.85, -10.25, 22.6, 35.15, 2.88, 2.25); roof(-15.6, -9.4, 35.15, 49, 2.7, 2.15); Q.at(-18.5, 27.75).gable(0, 0, 8.4, 5.26, 2.88, 1.85, wall, { ov: 0.2, ends: false });
    for (const r of [[-20.18, 22.6, -26.62, 22.6], [-26.62, 31.64, -20.18, 31.64], [-26.62, 22.6, -26.62, 27.15], [-20.18, 30.38, -16.85, 30.38], [-10.25, 22.6, -16.85, 22.6], [-10.25, 35.15, -10.25, 22.6], [-16.85, 30.38, -16.85, 35.15], [-9.4, 45.4, -9.4, 35.15, 2.7]]) wl(...r);
    for (const r of [[-26.62, 30.04, -26.62, 31.64], [-20.18, 31.64, -20.18, 30.38], [-20.18, 22.75, -20.18, 22.6], [-16.85, 22.6, -16.85, 22.75], [-16.85, 35.15, -15.6, 35.15], [-9.4, 35.15, -10.25, 35.15]]) wl(...r, 2.88, wall); Q.wall([-15.6, 35.15], [-15.6, 49], -1.5, 2.7, LOW, { foot: -0.44 });
    Q.box(-18.5, 24, 3.4, 2.5, -1.5, 2.9, wall, { ...plain, roof: lead(k) }); block(n, -18.5, 22.72, 3.33, 0.16, 2.6, 2.95, white, 'btu'); doorcase(Q.at(-18.3, 22.75, 180), 0, 0.12, 1.1, 2.05, white, door, { ped: 0 }); Q.box(-8.25, 47.2, 2.4, 3.6, -1.5, 2.9, wall, { ...plain, roof: lead(k) });
    for (const [x, z, o] of [[-23.4, 22.55, -1], [-23.4, 31.69, 1], [-13.55, 22.55, -1]]) n.face(Array.from({ length: 10 }, (_, i) => [x + 0.26 * Math.sin(i * Math.PI / 5), 4.1 + 0.26 * Math.cos(i * Math.PI / 5), z]), white, { out: [0, 0, o] });
    const A = Q.at(-28.47, 27.15, 180), B = Q.at(-27.72, 30.04), arch = { w: 2, spring: 3.35, rise: 0.75, depth: 0.6, back: false, trim: lime }; A.arches([-1.2, 0], [1.2, 0], -1.5, 3.6, wall, arch); B.arches([-1.1, 0], [1.1, 0], -1.5, 3.6, wall, arch); passage(Q.at(-28.1, 28.6, 14.5), 2.2, 1.82, 0.75, 1.17, -1.17, wall);
    for (const [f, a, b] of [[A, -1.85, -1.2], [A, 1.2, 1.88], [B, -1.27, -1.1]]) f.wall([a, 0], [b, 0], -1.5, 3.6, wall, plain); block(Q, -26.05, 28.6, 1.14, 2.88, 2.6, 3.6, wall, 'fb'); Q.cap([[-30.4, 27.15], [-25.5, 27.15], [-25.5, 30.04], [-29, 30.04], [-30.7, 29.6]], 3.6, lead(k)); for (const [x, z, w] of [[-27.9, 27.1, 4.9], [-27.2, 30.09, 3.5]]) block(n, x, z, w, 0.16, 3.4, 3.7, white, 'fbtu');
    // the Park Street range's north gable, a parapet over the roof that runs on to the gate
    const G = [[-41.95, 6.3], [-35.3, 12.5], [-29.02, 7.2]]; for (const [z, o] of [[33.85, -1], [34.3, 1]]) Q.face([[-41.95, 4.6, z], [-29.02, 3.4, z], ...G.slice().reverse().map(p => [...p, z])], wall, { out: [0, 0, o] }); for (const i of [0, 1]) Q.face([[...G[i], 33.78], [...G[i + 1], 33.78], [...G[i + 1], 34.37], [...G[i], 34.37]].map(p => [p[0], p[1] + 0.03, p[2]]), lime, { flags: F.TRIM, out: [0, 1, 0] });
    Q.face([[-35.39, 9.98, 29.6], [-31.22, 6.42, 33.86], [-28.8, 4.36, 33.86], [-28.8, 4.36, 29.6]], wall, { flags: F.ROOF, out: [1, 1, 0] }); Q.face([[-28.95, 3.3, 34.62], [-28.95, 3.3, 29.6], [-28.95, 4.5, 29.6], [-28.95, 4.5, 34.62]], wall, { out: [1, 0, 0] }); Q.face([[-28.95, 3.4, 29.65], [-30.7, 3.4, 29.65], [-30.7, 5.98, 29.65], [-28.95, 4.5, 29.65]], wall, { out: [0, 0, -1] }); }
  // the hipped lodge on the south side of the walk
  { const g = Q.at(28.8, -42.65), W = (x, z, a, w) => g.at(x, z, a).wall([-w, 0], [w, 0], -1.5, 3.36, LOW, { foot: 0.1 }); g.gable(0, 0, 20.4, 5.2, 3.36, 2.8, wall, { hip: 2.7, ov: 0.28 }); W(0, -2.6, 180, 10.2); W(-10.2, 0, -90, 2.6); W(10.2, 0, 90, 2.6); W(-7.15, 2.6, 0, 3.05); }
  // the walk from York Street: a flagged path, a stone balustrade at its mouth, brick piers with iron gates at its inner end
  D.pave([[-10.5, 35], [74, 35.2], [74, 39.9], [-10.5, 39.9]], '#b9b4aa'); balustrade(D, [57.4, 35.7], [66.6, 35.6], -0.2, 1, lime, { gap: 0.42 });
  { const g = onLand(D, 19, 37.35, 90), n = g.near; for (const x of [-1.85, 1.85]) { g.box(x, 0, 0.9, 0.9, -1, 2.6, wall, { ...plain, roof: lime }); n.box(x, 0, 1.04, 1.04, 2.6, 2.75, lime, plain); n.ball(x, 0, 3.05, 0.3, lime, { n: 8, m: 5 }); } g.box(2.6, 0, 0.7, 0.5, -1, 2, wall, { ...plain, roof: lime }); g.box(-3.7, 0, 2.8, 0.4, -1, 1.9, wall, { ...plain, roof: lime }); ironGate(g, 2.8, 2, 0, {}); }
}
