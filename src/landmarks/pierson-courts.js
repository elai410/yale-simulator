// The courts of Pierson College (James Gamble Rogers, 1930-33): what davenport-pierson.js leaves out. The dining hall's French windows and
// the terrace before them, the loggia in the corner, the doorways, the porch on the Park Street range, dormers over every window, the two
// white houses behind the Lower Court, flagged walks, flower beds and benches. The tower and the measured walls are davenport-pierson.js's.
// Seen in: Wikimedia Commons, Category:Pierson College (photographs of 2009 to 2017); a guest's photographs of May 2017; the 2023 laser
// scan's outline (the porch, the recess between the white houses). No photograph of the Lower Court's inside was found: it is as measured.
import { rect } from '../landmark-kit.js';
import { DORMERS } from './college-roofs.js';
import { balustrade, block, chimney, doorcase, dormers, downpipe, lantern, onLand, place, post } from './college-parts.js';

const PN = [-393.61, 65.23, -28.28], DV = [-328.62, 1.27, -28.88], inP = place(...PN);
const geo = { wall: '#a5644c', roof: '#6f757b', shut: '#33443d', floorH: 2.78, base: null, door: 0, win: { type: 'shutter', w: 1, h: 1.5, sp: 2.55, sill: 0.9 } };
export const name = 'Pierson College courts';
export const styles = { r5421070: ['georgian', geo] };

// The dormers towards the great court: the scan found two of three, and not all where they are
const facing = d => d[0] > 5.9 && d[0] < 7.3 && d[2] === -90 || d[0] > -32 && d[0] < -30.5 && d[2] === 90 && d[1] < 14;
export const courtDormers = facing; // davenport-pierson.js leaves these to this file
export const cuts = [...DORMERS.pierson.filter(facing).map(d => inP(rect(d[0], d[1], 0.3, 0.3))),
  inP(rect(-30.95, -26.42, 0.4, 0.4)), // the slope of the Park Street range that the scan pulled down over the porch
  inP(rect(-31.1, -38.6, 1.2, 1.6)), // a box the scan left on that roof
  inP(rect(-2, 37, 10.6, 23.2))]; // the white houses

// The walks, off the survey, in the college's own frame (one ring each: the lawns are reached by a cut and back)
const COURT = [[-29,-8.3],[-29.2,6.8],[-29.7,7.6],[-29.8,13.4],[-29.3,14.1],[-28.9,18.8],[-26.7,17.7],[-26.8,14.9],[-25.7,12.2],[-24.4,10.6],[-14.8,3.6],[-15.9,1.9],[-22.1,6.4],[-24.9,8.2],[-25.8,8.2],[-26.5,7.7],[-26.5,6.2],[-26.7,5.6],[-26.8,-3.8],[-26.5,-4.4],[-26.5,-8.4],[-26.3,-8.9],[-26.2,-9.8],[-25.7,-10.1],[-25.1,-9.8],[-22.7,-6.5],[-19.5,-3.6],[-15.1,-1.1],[-14.8,-0.7],[-14.8,0.5],[-15.1,1.1],[-15.9,1.9],[-14.8,3.6],[-13,2.8],[-12.1,2.8],[-10.7,3.3],[-9.8,4.1],[-9.7,18.3],[-10,18.7],[-12.8,18.8],[-13.5,18.5],[-26.1,18.5],[-26.7,17.7],[-28.9,18.8],[-29.7,19.6],[-29.6,22.8],[-29.3,23],[-26.7,23],[-26.1,22.8],[-6.7,22.9],[-6.5,22.6],[-6.5,17.4],[-7.2,16.7],[-7.3,14.4],[-7.5,13.4],[-7.3,12.8],[-7.2,9.3],[-7,9.1],[-6.4,8.9],[-6.3,8.6],[-6.3,7.5],[-7,6.9],[-7,5.5],[-6.3,4.6],[-6.2,-0.3],[-6,-1.3],[-4.7,-3.4],[-2.6,-4.9],[-0.9,-5.5],[1.1,-5.5],[2.2,-5.2],[2.5,-5],[2.4,-1.8],[2.9,-1.3],[3.1,-0.4],[4.6,-0.3],[5,-0.6],[5,-9.1],[5.5,-9.8],[5.5,-13.9],[5.8,-14.5],[5.8,-30],[5.5,-30.7],[5.5,-54.1],[1.1,-48.1],[1.3,-45.8],[1.6,-45.5],[2.3,-45.4],[2.7,-44.9],[2.8,-40.2],[2.6,-39.9],[2,-39.6],[1.6,-39.8],[0.7,-41.7],[-0.6,-43.8],[-2.5,-46.2],[-4,-47.5],[-4.1,-48],[-3.7,-48.2],[0.8,-48.2],[1.1,-48.1],[5.5,-54.1],[5.7,-54.7],[5.8,-56.1],[5.6,-56.4],[1.4,-56.6],[-19.6,-56.6],[-20,-56.2],[-20,-52.4],[-20.3,-52],[-29.1,-52],[-29.4,-51.8],[-29.5,-48.9],[-29.2,-48.5],[-19.8,-48.5],[-19.5,-48.4],[-19.4,-48.1],[-19.6,-47.6],[-22.4,-44.5],[-24.2,-42],[-25.7,-39.2],[-26.7,-37],[-27.7,-33.9],[-28.5,-30.9],[-28.5,-28.9],[-28.9,-28.2],[-28.5,-27.5],[-28.5,-26.3],[-26.2,-26.8],[-26,-27.4],[-26,-30.9],[-25.8,-31.4],[-25.7,-32.7],[-25.3,-33.8],[-25.2,-34.5],[-23.9,-37.6],[-21.7,-40.9],[-18.6,-43.7],[-14.8,-45.7],[-10.9,-46.7],[-6.6,-46.6],[-3.4,-43.1],[-1.3,-40.1],[0,-37.5],[1,-34.7],[1.7,-31.7],[1.8,-30.2],[2,-29.6],[2,-25.4],[1.8,-24.8],[2,-24.1],[2,-21.6],[1.8,-21.1],[1.7,-19.6],[1.2,-17.3],[-0.6,-12.7],[-3.1,-8.6],[-4.1,-7.4],[-6.9,-5.1],[-10,-3.8],[-11.1,-3.7],[-11.6,-3.5],[-13.2,-3.5],[-16,-4.3],[-18.1,-5.3],[-19.2,-6.1],[-21.9,-9.4],[-24.5,-14.5],[-26,-20.6],[-26,-22.3],[-26.2,-22.9],[-26.2,-26.8],[-28.5,-26.3],[-28.8,-26],[-29.5,-25.9],[-29.7,-25.6],[-29.7,-23.6],[-29.1,-23.1],[-29,-22.8],[-29,-17.4],[-29.8,-16.6],[-29.7,-9.1]];
const LOWER = [[-29,47.8],[-28.8,48.2],[-28,48.3],[-27.8,48.6],[-27.7,53],[-27.3,53.2],[-26.2,53.2],[-26,52.8],[-26.2,51.8],[-26.2,42.8],[-25.8,42.5],[-22.4,42.5],[-22,42.1],[-22,39.9],[-22.2,39.6],[-24.9,39.5],[-26,39],[-26,36.7],[-26.2,36.1],[-26.3,31.9],[-26.5,31.4],[-26.5,30.5],[-26.9,30.3],[-28.4,30.3],[-28.7,30.7],[-28.8,33.6],[-29,34.2]];
const ALLEY = [[-6.9,23],[-9.4,23.1],[-9.5,23.4],[-9.5,35.5],[-9.2,36.2],[-9.2,43.6],[-9,43.9],[-8.4,44.2],[-8.2,45],[-8,45.2],[-5.1,45.2],[-4.8,44.8],[-4.7,40.3],[-4.4,40],[-2.8,40],[-2.5,39.7],[-2.5,35.4],[-2.9,35],[-5.3,35],[-5.7,34.8],[-5.8,30.1],[-6.5,29.3],[-6.5,23.3]];

export function build(k) {
  const F = k.F, st = (o, win = 'none') => k.style('georgian', { base: null, crenel: 0, cornice: null, door: 0, wall: '#ebe5d8', mat: 'plain', trim: '#ebe5d8', roof: '#6f757b', glass: '#4a5460', doorCol: '#33443d', ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win } });
  const brick = k.style('georgian', geo), wall = st({ wall: geo.wall, mat: 'brick', trim: '#e6dfd0' }), white = st({}), sash = st({}, 'sash'), fan = st({}, 'arched'), door = st({}, 'door'), pale = st({ doorCol: '#e4dfd3' }, 'door');
  const lime = st({ wall: '#cdc0a6', mat: 'ashlar', trim: '#d2c5ab' }), shut = st({ wall: geo.shut, trim: geo.shut }), string = st({ wall: '#8d5a46', trim: '#8d5a46' }), leaf = st({ wall: '#5f8a4b', trim: '#5f8a4b' }), deep = st({ wall: '#4b7544', trim: '#4b7544' }), bloom = st({ wall: '#f0ebe3', trim: '#f0ebe3' }), wood = st({ wall: '#9a7552', trim: '#9a7552' });
  const painted = k.style('georgian', { ...geo, wall: '#e6e1d5', shut: '#30383a', cornice: { h: 0.25, col: '#f1ede3' }, floorH: 2.5, win: { type: 'shutter', w: 0.95, h: 1.3, sp: 3.1, sill: 0.8 } });
  k.home(-399, 45); const Q = k.at(...PN, 2), n = Q.near;

  // ---- the two long ranges on the court: a string course, lead pipes, a dormer over every window
  for (const [x, z0, z1, t] of [[5.55, -45, -9.7, -1], [4.88, -9.6, -0.6, -1], [-29.8, -42.4, 16.7, 1], [-29.7, -54.2, -42.5, 1]]) { block(Q, x + t * 0.02, (z0 + z1) / 2, 0.1, z1 - z0, 2.93, 3.09, string, t < 0 ? 'ltu' : 'rtu'); }
  for (const z of [-34, -21, -10.4]) downpipe(Q.at(5.5, z, -90), 0, 0, -0.4, 9, white); for (const z of [-36.3, -14.6, 8.4]) downpipe(Q.at(-29.8, z, 90), 0, 0, -0.4, 8.7, white);
  const rows = []; for (let i = -6; i <= 11; i++) rows.push([6.75, -27.4 + i * 2.55, -90, 1.2, 1.4, 10.15, 11.75]); for (let i = -5; i <= 16; i++) rows.push([-31.2, -26 + i * 2.55, 90, 1.2, 1.5, 9.75, 11.4]);
  dormers(Q, rows, white, sash, { front: wall });
  // the roof and the wall behind the porch, drawn anew
  Q.face([[-29.7, 8.9, -42.5], [-29.8, 8.9, -17.9], [-33.4, 13, 0], [-33.8, 13.3, -0.1], [-33, 12.9, -42.3], [-33, 12.9, -42.6]], wall, { flags: F.ROOF, out: [1, 1, 0] }); Q.wall([-29.8, -17.9], [-29.72, -42.5], -1.5, 8.9, brick, { foot: 0 }); block(Q, -29.72, -30.2, 0.3, 24.6, 8.55, 8.95, white, 'rtu');

  // ---- doors. The porch: a curved head on four white columns; the others in pilasters under a pediment, a step up from the walk
  { const p = onLand(Q, -29.8, -29.7, 90), v = p.near, bow = Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * Math.PI; return [1.5 * Math.sin(a), 0.25 + 1.45 * Math.cos(a)]; });
    block(p, 0, 0.03, 3, 0.1, -0.5, 3.5, wall, 'f'); p.prism([[-1.5, 0], ...bow, [1.5, 0]], 2.75, 3.2, white, { plain: true }); v.prism([[-1.62, 0], ...bow.map(([x, z]) => [x * 1.08, z * 1.08]), [1.62, 0]], 3.2, 3.34, white, { plain: true }); p.prism([[-1.5, 0], ...bow, [1.5, 0]], -0.6, 0.14, lime, { plain: true });
    for (const x of [-1.22, 1.22]) { post(p, x, 0.62, 0.14, 2.75, 0.17, white); post(p, x * 0.5, 1.38, 0.14, 2.75, 0.17, white); } v.open(0, 0.16, 0.09, 1.05, 2.15, pale, { m: 0.3, proud: 0.05 }); }
  for (const [x, z, a] of [[5.5, -40.15, -90], [5.5, -29.95, -90], [5.5, -17.2, -90], [-29.85, -3.05, 90], [-29.05, 41, 90], [-15.68, 42, -90]]) { const low = z > 20, c = onLand(Q, x, z, a), g = c.near; block(c, 0, 0.03, 2.5, 0.16, -0.5, low ? 2.6 : 3.4, wall, 'flr'); block(g, 0, 0.45, 2, 0.7, -0.5, 0.14, lime, 'flrt'); doorcase(c.at(0, 0.09), 0, 0.15, 1.1, low ? 2 : 2.25, white, z < 0 ? door : pale, { ped: low ? 0 : 0.5 }); }
  // the tower's foot: an oval in a stone frame on either side of the arch, a lantern over it
  { const t = Q.at(10.5, -50, -90), v = t.near, oval = (x, y, a, b, z, s) => v.face(Array.from({ length: 12 }, (_, i) => { const q = i * Math.PI / 6; return [x + a * Math.sin(q), y + b * Math.cos(q), z]; }), s, { out: [0, 0, 1] }); for (const e of [-1, 1]) { oval(e * 2.9, 2.3, 0.42, 0.6, 5.06, lime); oval(e * 2.9, 2.3, 0.26, 0.42, 5.09, sash); } lantern(t, 0, 3.95, 5, { reach: 0.4 }); }

  // ---- the dining hall's ground floor: French windows between shutters, limestone pilasters, a brick parapet over either end and a balustrade
  // between them; the terrace. h: the hall's own frame, as in davenport-pierson.js
  k.home(-366, 13); const h = k.at(...DV, 2.1).at(-38.55, 24.6), v = h.near, P = [-13.2, -9.7, -5.7, -1.8, 0.9, 5.6, 9, 11.9, 14.4, 17.7], ends = [[-13.45, -5.5], [11.7, 17.95]];
  block(h, 2.25, 6.33, 31.4, 0.3, -1, 3.72, wall, 'fl'); block(h, 2.3, 6.45, 31.6, 0.5, 3.7, 4.05, lime, 'flrtu');
  for (const x of P) block(v, x < -13 ? -13.08 : x, 6.52, 0.46, 0.24, -1, 3.7, lime, 'flr');
  for (let i = 0; i + 1 < P.length; i++) { const x = (P[i] + P[i + 1]) / 2; h.open(x, -0.05, 6.49, 1.2, 2.75, sash, { m: 0.1, proud: 0.05 }); for (const t of [-1, 1]) block(v, x + t * 0.93, 6.51, 0.48, 0.08, -0.05, 2.75, shut, 'flr');
    v.face([[x - 0.68, 2.86, 6.56], [x + 0.68, 2.86, 6.56], [x + 0.86, 3.24, 6.56], [x - 0.86, 3.24, 6.56]], lime, { out: [0, 0, 1] }); block(v, x, 6.55, 0.26, 0.1, 2.84, 3.38, lime, 'flr'); }
  for (const [a, b] of ends) { const m = (a + b) / 2, w = b - a; block(h, m, 6.42, w, 0.34, 4.05, 4.85, wall, 'fblr'); block(h, m, 6.42, w + 0.06, 0.46, 4.85, 5, lime, 'fblrtu'); for (const t of [-1, 1]) { block(v, m + t * w / 4, 6.6, 1.5, 0.06, 4.2, 4.72, lime, 'flrt');
    const x = m + t * (w / 2 - 0.2); block(h, x, 6.5, 0.5, 0.5, 4.05, 5.1, lime, 'fblrt'); v.lathe(x, 6.5, [[0.17, 5.1], [0.07, 5.25], [0.24, 5.5], [0.25, 5.72], [0.1, 5.86], [0, 6]], lime, { n: 8, soft: true }); } }
  balustrade(h, [-5.5, 6.5], [11.7, 6.5], 4.05, 0.95, lime, { gap: 0.62 });
  h.face([[-3.1, 10.5, 1.5], [3.1, 10.5, 1.5], [0, 12.15, 1.5]], white, { out: [0, 0, 1] }); // the white fan in its gable
  // the low wall before the western end, and tables on the terrace
  { const g = onLand(h, -9.5, 10.3), q = g.near; g.box(0, 0, 8, 0.36, -0.8, 0.3, wall, { plain: true, roof: lime }); balustrade(g, [-3.9, 0], [3.9, 0], 0.3, 0.62, lime, { gap: 0.36, th: 0.24 }); block(q, -3.9, -1.9, 0.36, 3.4, -0.8, 0.86, wall, 'fblr'); block(q, -3.9, -1.9, 0.48, 3.5, 0.86, 0.96, lime, 'fblrt'); }
  for (const x of [-2.2, 3.2, 7.4]) { const g = onLand(h, x, 8.7).near; g.cyl(0, 0, 0.05, 0, 0.7, wood, { n: 5, cap: false }); g.cyl(0, 0, 0.55, 0.68, 0.74, wood, { n: 10 }); for (const a of [40, 160, 280]) { const c = g.at(0, 0, a); block(c, 0, 0.95, 0.44, 0.42, 0.4, 0.46, wood, 'fblrt'); block(c, 0, 1.15, 0.44, 0.05, 0.46, 0.88, wood, 'fbt'); for (const e of [-0.18, 0.18]) block(c, e, 0.95, 0.05, 0.36, 0, 0.4, wood, 'fblr'); } }

  // ---- the loggia between the hall and the Park Street range: two columns, a balustrade over them
  k.home(-399, 45); { const g = Q.at(-27.55, -57.2), w = 4.3; block(g, 0, 0, w, 0.5, 3.3, 3.85, lime, 'fbtu'); Q.cap([[-29.7, -57.2], [-25.4, -57.2], [-25.4, -62], [-29.7, -62]], 3.8, lime); Q.cap([[-29.7, -57.2], [-25.4, -57.2], [-25.4, -62], [-29.7, -62]], 3.6, white, { flags: F.PLAIN, up: false }); balustrade(g, [-2.1, 0], [2.1, 0], 3.85, 0.9, lime, { gap: 0.42 });
    const y = k.ground(...(q => [q[0], q[2]])(g.pt([0, 0, 0]))) - 2; for (const x of [-1.95, -0.75, 0.75, 1.95]) post(g, x, 0, y - 0.1, 3.3, 0.2, lime); doorcase(Q.at(-27.55, -61.9), 0, y + 0.12, 1.2, 2.2, white, pale, { ped: 0 }); }

  Q.pave([[-29.7, -62], [-25.4, -62], [-25.4, -52], [-29.7, -52]], '#a7aaa6');

  // ---- the white houses behind the Lower Court: two of painted brick with black shutters, a lower one set back between them with a balcony
  k.home(-377, 82); for (const [x0, x1, z0, z1, y, rise, bays, dz] of [[-6.6, 1.6, 25.06, 34.9, 5.4, 2.2, 3, 0], [-4.8, 2.4, 39.8, 48, 5.3, 2.05, 2, -2.0]]) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = z1 - z0; Q.wall([x0, z0], [x0, z1], -1.5, y, painted, { foot: 0, bays }); Q.wall([x0, z1], [x1, z1], -1.5, y, painted, { foot: 0 }); Q.wall([x1, z1], [x1, z0], -1.5, y, painted, { foot: 0, bays }); Q.wall([x1, z0], [x0, z0], -1.5, y, painted, { plain: true });
    Q.at(cx, cz, 90).gable(0, 0, L, x1 - x0, y, rise, wall, { ov: 0.25, ends: painted }); chimney(Q, cx + 0.3, cz + 0.8, 0.9, 1.5, y + 0.5, y + rise + 1.5, wall, { trim: lime, cap: 0.6, flues: 1 });
    const d = onLand(Q, x0, cz + dz, -90), g = d.near; block(d, 0, 0.03, 1.9, 0.12, -0.5, 2.55, painted, 'flr'); g.open(0, 0.12, 0.09, 0.95, 2, door, { m: 0.14, proud: 0.05 }); block(g, 0, 0.4, 1.4, 0.6, -0.4, 0.12, lime, 'flrt'); g.face([[-0.85, 2.36, 0.85], [0.85, 2.36, 0.85], [0.7, 2.78, 0.06], [-0.7, 2.78, 0.06]], shut, { flags: F.PLAIN, out: [0, 1, 1] }); block(g, 0, 0.45, 1.7, 0.8, 2.28, 2.36, shut, 'flru'); }
  { const x = -2.6, z0 = 34.9, z1 = 39.8, m = (z0 + z1) / 2, d = Q.at(x, m, -90); Q.wall([x, z0], [x, z1], -1.5, 4.6, wall, { plain: true }); Q.wall([1.6, z1], [1.6, z0], -1.5, 4.6, wall, { plain: true }); Q.at(-0.5, m, 90).gable(0, 0, 4.9, 4.2, 4.6, 1.2, wall, { ov: 0.2, ends: false });
    block(d, 0, 0.65, 4.86, 1.3, 2.45, 2.62, white, 'ftu'); balustrade(d, [-2.4, 1.2], [2.4, 1.2], 2.62, 0.85, white, { gap: 0.3, th: 0.1 }); for (const e of [-1.2, 1.2]) post(d, e, 1.15, -0.4, 2.45, 0.09, white, { n: 6 }); d.open(0, 2.64, 0.03, 0.95, 1.7, pale, { m: 0.1 }); for (const e of [-1.5, 1.5]) d.open(e, 0.75, 0.03, 0.9, 1.3, sash, { m: 0.1 }); d.open(0, -0.02, 0.03, 1, 2.05, door, { m: 0.12 }); }

  // ---- flagged walks: slabs of bluestone in three greys, laid in courses; a course is painted as one ring
  const within = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, J = 0.055, tones = ['#a9aba6', '#a0a5a6', '#b0ab9f'];
  for (const R of [COURT, LOWER, ALLEY]) {
    Q.pave(R, '#83867f'); const laid = tones.map(() => []); let z0 = 1e9, z1 = -1e9; for (const p of R) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    for (let z = z0; z < z1;) { const d = 0.95 + 0.4 * rnd(); for (let x = -30.2 + rnd(); x < 6;) { const w = 1.2 + 1.1 * rnd(), a = x + J, b = x + w - J, c = z + J, e = z + d - J; x += w; if ([[a, c], [b, c], [b, e], [a, e]].every(p => within(R, ...p))) laid[Math.floor(rnd() ** 1.3 * 3)].push([[a, c], [b, c], [b, e], [a, e], [a, c]]); } z += d; }
    laid.forEach((l, i) => { if (l.length) Q.pave([...l.flat(), ...l.slice(0, -1).reverse().map(s => s[0])], tones[i]); }); // (out along the slabs' first corners and back the same way, which paints nothing between them)
  }

  // ---- beds of bark along the walls with evergreens and white azaleas, benches before them, a ring of bark round the great oak
  // a bush is three low mounds grown together, some with a few blossoms
  const bush = (x, z, r, y, s, flowers = false) => { const g = onLand(Q, x, z, 360 * rnd()).near; for (const [u, w, a, h] of [[0, 0, 1, 1], [0.75, 0.2, 0.72, 0.78], [-0.7, 0.3, 0.66, 0.66]]) { const R = r * a, H = y * h; g.lathe(u * r, w * r, [[R * 0.85, -0.2], [R, H * 0.35], [R * 0.74, H * 0.78], [0, H]], s, { n: 6, soft: true });
    if (flowers) for (let i = 0; i < 4; i++) { const q = (i + rnd()) * Math.PI / 2; g.ball(u * r + R * 0.72 * Math.sin(q), w * r + R * 0.72 * Math.cos(q), H * 0.76, 0.1, bloom, { n: 4, m: 2 }); } } };
  const bed = (x0, x1, z0, z1, gaps = []) => { let z = z0; for (const [a, b] of [...gaps, [z1, z1]]) { if (a - z > 0.8) { Q.pave([[x0, z], [x1, z], [x1, a], [x0, a]], '#86674f'); for (let q = z + 0.7; q < a - 0.5; q += 1.5 + 1.1 * rnd()) { const t = rnd(), r = 0.4 + 0.16 * rnd(); bush((x0 + x1) / 2, q, r, 0.55 + 0.55 * rnd(), t < 0.55 ? leaf : deep, t < 0.3); } } z = b; } };
  const bench = (x, z, a) => { const g = onLand(Q, x, z, a).near; block(g, 0, 0, 1.6, 0.46, 0.4, 0.46, wood, 'fblrtu'); block(g, 0, -0.24, 1.6, 0.05, 0.52, 0.92, wood, 'fbt'); for (const e of [-0.76, 0.76]) { block(g, e, 0, 0.07, 0.46, 0, 0.62, wood, 'fblrt'); } };
  bed(4.25, 5.45, -44.8, -9.8, [[-41.5, -38.8], [-34.9, -33.1], [-31.3, -28.6], [-24.1, -22.3], [-18.5, -15.9]]); bed(-29.7, -28.75, -47.9, 16, [[-37, -35.2], [-31.6, -27.8], [-20.2, -18.4], [-4.4, -1.7], [5.4, 7.2]]); bed(-7.3, -6.45, 9, 17, []);
  for (const [x, z, a] of [[4.75, -34, -90], [4.75, -23.2, -90], [-29.15, -36.1, 90], [-29.15, -19.3, 90], [-29.15, 6.3, 90]]) bench(x, z, a);
  Q.pave(Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return [-17.3 + 2.2 * Math.sin(a), -39.8 + 2.2 * Math.cos(a)]; }), '#86674f');
  Q.pave([[-25.2, -51.9], [-17.6, -51.9], [-17.6, -52.6], [-25.2, -52.6]], '#86674f'); for (let x = -24.8; x < -17.8; x += 1.4) bush(x, -52.25, 0.42, 0.6 + 0.25 * rnd(), leaf, rnd() < 0.5);
}
