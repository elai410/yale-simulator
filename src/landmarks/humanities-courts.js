// The two courts of the Humanities Quadrangle as the restoration of 2021 left them. Their plan is read off the state's aerial picture of 2023;
// the fronts come from photographs: Yale Alumni Magazine 4100 (from the tower, May 2021), 5197 and 8281 (2022, 2024), and Robert Vanderwarker's
// 2303 (2021). Frame f of humanities.js for the buildings, the world's own axes for the ground.
import { ngon, rect } from '../landmark-kit.js';
import { chimney, gardenWall, onLand, oriel, roundel, skin } from './college-parts.js';

const px = l => l.map(([x, y]) => [-187 + x / 25, -248 + y / 25]); // the aerial picture's points -> world
// ---- the great court
const N = [495, 520], S = [462, 1222], TERRACE = [[518, 565], [535, 605], [565, 643], [610, 670], [650, 688], [718, 703], [775, 700]]; // the lawn's two tips; the low wall that ends it in the north
const EAST = [[778, 790], [765, 870], [735, 980], [680, 1070], [620, 1140], [540, 1200]], WEST = [[420, 1228], [320, 1212], [262, 1190], [213, 1150], [172, 1062], [159, 988], [172, 875], [200, 775], [230, 710], [300, 618], [358, 572], [420, 539]];
const FLAGS = [[N, [480, 40], [640, 90], [735, 180], [645, 345], [1145, 630], [820, 1240], [870, 1300], [640, 1730], [470, 1640], S, ...EAST.toReversed(), ...TERRACE.toReversed()], [S, [470, 1640], [320, 1560], [-10, 1360], [-30, 700], [40, 520], [200, 320], [480, 40], N, ...WEST.toReversed()]];
const BEDS = { // each bed: its open edge, with the granite kerb, and the points that carry it in under the buildings
  nw: [[[525, 150], [530, 200], [510, 280], [480, 340], [440, 410], [390, 460], [330, 520], [290, 560], [220, 580], [160, 565], [105, 540]], [[140, 430], [165, 340], [330, 205], [435, 140]]],
  n: [[[690, 240], [600, 285], [560, 320], [525, 355], [505, 400], [490, 455], [560, 458], [620, 468], [690, 495], [740, 545], [780, 610], [805, 650], [818, 690], [880, 650], [930, 610], [970, 555]], [[990, 530], [680, 320]]],
  e: [[[1080, 660], [1040, 662], [980, 665], [930, 690], [870, 730], [830, 790], [820, 850], [830, 855], [830, 930], [795, 930], [790, 980], [755, 1040], [755, 1065], [700, 1100], [640, 1160], [600, 1230], [575, 1310], [562, 1400], [560, 1475]], [[620, 1510], [720, 1360], [830, 1210], [1035, 830], [1140, 640]]],
  w: [[[60, 700], [110, 670], [150, 700], [155, 740], [150, 800], [150, 870], [125, 970], [65, 920]], [[20, 900], [20, 720]]],
  s: [[[60, 1000], [120, 1000], [130, 1080], [180, 1160], [250, 1230], [320, 1265], [395, 1273], [470, 1262], [470, 1290], [455, 1400]], [[455, 1560], [330, 1560], [0, 1380], [-10, 1010]]],
  crescent: [[[168, 1038], [247, 1035], [330, 1058], [402, 1110], [450, 1172], S], [[420, 1228], [320, 1212], [262, 1190], [213, 1150], [172, 1062]]],
};
const SEATS = [px([N, ...TERRACE]), px([[773, 1085], [703, 1130], [645, 1188], [605, 1260], [580, 1348], [570, 1508]]), px([[530, 353], [508, 400], [495, 455]]), px([[143, 750], [118, 832], [58, 935]])];
const SKYLIGHT = [[-157.4, -202.2], [-155.6, -201.3], [-158.9, -194.7], [-160.9, -195.6]];
// ---- the small court: a round bed in a ring of flagstones
const ROUND = [[-177.2, -173.6], [-174.9, -173.2], [-173.2, -171.5], [-172.3, -169.1], [-172.3, -166.6], [-173.4, -164.8], [-175.2, -164.4], [-177, -165], [-179.5, -165], [-181.6, -166.3], [-182.8, -168.2], [-183, -170], [-181.9, -171.8], [-179.8, -173.2]];
const RING = [[-181.3, -174.4], [-184.1, -171.2], [-184.7, -168.8], [-184.4, -166.3], [-182.8, -164.2], [-180.7, -162.7], [-177.7, -161.8], [-174.6, -162.2], [-172.5, -163.6], [-171.2, -165], [-170.8, -166.9], [-171, -170.6]];

const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

export function humanitiesCourts(f, k, { brick, lime, stone, win }) {
  const F = k.F, plain = { plain: true }, w = k.at(0, 0, 0, 0), flat = c => k.style('georgian', { wall: c, trim: c, roof: c, mat: 'plain', roofMat: 'plain', base: null, cornice: null, win: { type: 'none' } });
  const granite = flat('#b7b8b4'), earth = '#6b5443', greens = ['#5a7f48', '#6d9150', '#4d6b41', '#7c9a5a'].map(flat), flag = '#a3aba7';

  // ---- ground: flagstones first, the beds over them
  for (const r of FLAGS) w.pave(px(r), flag, 'slabs'); w.pave(RING, flag, 'slabs'); w.pave([[-181.3, -174.4], [-171, -170.6], [-172.6, -176.9], [-180, -178.4]], flag, 'slabs'); w.pave(ROUND, earth);
  gardenWall(w, [...ROUND, ROUND[0]], 0.05, granite, granite, { th: 0.1 });
  for (const [edge, back] of Object.values(BEDS)) { const r = px([...edge, ...back]); w.pave(r, earth); gardenWall(w, px(edge), 0.05, granite, granite, { th: 0.1 }); }
  for (const l of SEATS) gardenWall(w, l, 0.36, stone, lime, { th: 0.46 });
  { const y = k.ground(-158.2, -198.4), g = k.at(0, 0, 0, y), m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), [a, b, c, d] = SKYLIGHT, pane = flat('#e9f0f2'); g.prism(SKYLIGHT, -0.4, 0.5, stone, { plain: true, roof: lime }); // five white panes in a stone-coloured frame
    for (let i = 0; i < 5; i++) { const p = m(a, d, (i + 0.08) / 5), q = m(b, c, (i + 0.08) / 5), r = m(b, c, (i + 0.92) / 5), s = m(a, d, (i + 0.92) / 5); g.near.face([m(p, q, 0.08), m(p, q, 0.92), m(s, r, 0.92), m(s, r, 0.08)].map(([x, z]) => [x, 0.53, z]), pane, { flags: F.FLAT, out: [0, 1, 0] }); } }
  // shrubs: low and loose through every bed; taller ones where the pictures have them
  const shrub = (x, z, r, h, s) => onLand(w, x, z).near.lathe(0, 0, [[r * 0.8, -0.2], [r, h * 0.42], [r * 0.85, h * 0.76], [r * 0.45, h * 0.95], [0, h]], s, { n: 7, soft: true });
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const [id, [edge, back]] of Object.entries({ ...BEDS, round: null }).map(([a, b]) => [a, b ?? [ROUND, []]])) { const r = id === 'round' ? ROUND : px([...edge, ...back]), xs = r.map(p => p[0]), zs = r.map(p => p[1]);
    for (let x = Math.min(...xs) + 0.6; x < Math.max(...xs); x += 1.5) for (let z = Math.min(...zs) + 0.6; z < Math.max(...zs); z += 1.5) { const X = x + rnd() * 0.8 - 0.4, Z = z + rnd() * 0.8 - 0.4, a = rnd(), c = Math.floor(rnd() * 4);
      if (![[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].every(([p, q]) => inside(r, X + p, Z + q)) || inside(SKYLIGHT, X, Z) || [[0.8, 0], [-0.8, 0]].some(([p, q]) => inside(SKYLIGHT, X + p, Z + q)) || a < 0.25) continue; shrub(X, Z, 0.32 + a * 0.3, 0.35 + a * (id === 'crescent' ? 0.25 : 0.55), greens[c]); } }
  for (const [x, y, r, h] of [[395, 245, 1.1, 3.3], [310, 330, 1.2, 3], [215, 395, 1.2, 2.8], [150, 470, 1, 2.6]]) { const [[X, Z]] = px([[x, y]]); onLand(w, X, Z).near.lathe(0, 0, [[r * 0.7, 0.1], [r, h * 0.16], [r * 0.72, h * 0.48], [r * 0.36, h * 0.8], [0, h]], flat('#3f5c3c'), { n: 8, soft: true }); } // the dark conifers before the bay windows
  for (const [x, y, r, h] of [[1000, 710, 1, 1.7], [935, 750, 1.05, 2.1], [905, 825, 1, 1.9], [955, 835, 1.1, 2], [905, 905, 1.1, 1.8], [800, 1085, 0.8, 1.2], [655, 1330, 0.95, 1.5]]) shrub(...px([[x, y]])[0], r, h, greens[(x >> 2) % 3]);

  // ---- the fronts. face: a wall from a to b (left to right from the court) made plain, and its frame, x running along it from a
  const lancet = win('lancet', { trim: '#d4c5a8' }), tudor = win('tudor'), tracery = win('tracery'), door = win('door', { doorCol: '#7a3f2a' }), slate = k.style('gothic', { wall: '#7f8c90', trim: '#7f8c90', roof: '#7f8c90', base: null, crenel: 0, mat: 'plain' }), glass = win('sash', { trim: '#5e676b', glass: '#46505d' });
  const face = (a, b, y1, y0 = -1.5) => { skin(f, [[...a, ...b, y0, y1]], brick, { plain: true }); return Object.assign(f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI).at(0, 0.1), { L: Math.hypot(b[0] - a[0], b[1] - a[1]) }); };
  const row = (g, x, y, n, h, o = {}) => { const { sp = 0.86, wide = 0.58, s = lancet, rise = 0.2 } = o; for (let i = 0; i < n; i++) g.open(x + (i - (n - 1) / 2) * sp, y, 0, wide, h, s, { rise, m: 0.12, proud: 0.05 }); }; // n narrow windows side by side
  const line = (g, x0, x1, y, h = 0.2, d = 0.12) => g.near.box((x0 + x1) / 2, d / 2, x1 - x0, d, y, y + h, lime, { plain: true, sides: j => j === 2 ? false : null });
  const quoins = (g, x, y0, y1, t) => { for (let y = y0, i = 0; y < y1; y += 0.62, i++) { const l = i % 2 ? 0.75 : 0.4; g.near.face([[x, y], [x + t * l, y], [x + t * l, Math.min(y + 0.62, y1)], [x, Math.min(y + 0.62, y1)]].map(([a, b]) => [a, b, 0.03]), lime, { out: [0, 0, 1] }); } };
  const stepped = (g, x, W, y0, y1, n = 4) => { for (let i = 0; i < n; i++) { const c = W * (1 - i / n), y = y0 + (y1 - y0) * i / n, Y = y0 + (y1 - y0) * (i + 1) / n; g.box(x, -0.15, c, 0.5, y, Y, brick, { plain: true, roof: lime }); g.near.box(x, -0.15, c + 0.1, 0.62, Y - 0.14, Y, lime, plain); } roundel(g.near, x, y0 + (y1 - y0) * 0.45, 0.13, 0.4, lime, { bars: false }); }; // a gable in steps, a shield in it
  const checks = (g, x0, x1, y0, y1, q = 0.36) => { g.face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, b]) => [a, b, 0.02]), lime, { out: [0, 0, 1] }); const n = Math.round((x1 - x0) / q), m = Math.round((y1 - y0) / q), a = (x1 - x0) / n, b = (y1 - y0) / m; for (let i = 0; i < n; i++) for (let j = i % 2; j < m; j += 2) g.near.face([[0, 0], [a, 0], [a, b], [0, b]].map(([p, r]) => [x0 + i * a + p, y0 + j * b + r, 0.035]), brick, { out: [0, 0, 1] }); }; // brick and stone by turns

  // north: a flat-roofed range in front of the slate one, three wide bays between stone piers, windows in every one across both storeys
  { const g = face([1.3, -33], [22.3, -33.2], 9), n = g.near;
    for (const x of [3.7, 10.1, 16.5]) { for (const t of [-1, 1]) g.box(x + t * 2.72, 0.16, 0.52, 0.32, -1.5, 8.3, lime, { plain: true, sides: j => j === 2 ? false : null });
      for (const [u, W] of [[-1.72, 1.1], [0, 2], [1.72, 1.1]]) g.open(x + u, 5.1, u ? 0 : 0.3, W, 2.9, tudor, { m: 0.16, proud: 0.06 }); g.box(x, 0.15, 2.4, 0.3, 4.1, 8.3, lime, { plain: true, sides: j => j === 2 ? false : null }); n.box(x, 0.17, 1.7, 0.3, 4.3, 4.8, brick, { plain: true, top: false });
      g.open(x, 1.05, 0, 4.4, 2.5, tudor, { m: 0.18, proud: 0.06 }); line(g, x - 3, x + 3, 8.25, 0.3, 0.34); }
    for (const x of [7, 13.3, 20.6]) for (const y of [3.9, 6.6]) line(g, x - (x > 20 ? 1.4 : 0.5), x + (x > 20 ? 1.6 : 0.5), y, 0.4, 0.05); line(g, 0, 21, 0.45, 0.25, 0.1); line(g, 0, 21, 9.5, 0.2, 0.2);
    for (let i = 0; i < 26; i++) g.box(0.45 + i * 0.804, 0.02, 0.46, 0.4, 9.6, 10.05, lime, plain); }
  // the corner in the north-west: two arched doorways under a stone oriel and a small gable
  { const g = face([-5.8, -41.2], [-0.6, -41.2], 12.4), n = g.near; for (const x of [1.25, 3.85]) n.open(x, -0.1, 0, 1.75, 2.75, door, { rise: 0.85, m: 0.28, proud: 0.1 }); line(g, 0, 5.2, 3.6, 0.25);
    oriel(g, 2.6, 0, 2.6, 0.55, 4.6, 10.9, [[5.2, 2], [8.3, 1.9]], lime, tudor); n.open(2.6, 7.35, 0.62, 1.4, 0.8, tracery, { m: 0, proud: 0.05 }); stepped(g, 2.6, 4.4, 12.4, 14.4, 3); }
  // north-west: four great bay windows, two rows of small ones above, and under the slates a long low band of glass
  { const g = face([-16.2, -26.6], [-6.7, -43.6], 14.7), L = g.L;
    for (const [i, x] of [2.3, 6.5, 10.7, 14.9].entries()) { oriel(g, x, 0, 3, 0.85, -1, 6.6, [], lime, tudor, { foot: 0, c: 0.6 }); for (const [y, h, s] of [[0.7, 3.4, tudor], [4.25, 1.35, tracery]]) { g.open(x, y, 0.85, 1.55, h, s, { m: 0.08, proud: 0.04 }); for (const t of [-1, 1]) g.open(x + t * 1.2, y, 0.425, 0.7, h, s, { turn: t * 54.8, m: 0.06, proud: 0.04 }); }
      const m = i % 3 ? 4 : 3; row(g, x, 7.6, m, 1.45, { rise: 0 }); row(g, x, 10.7, m, 1.6); }
    { const x = 18.1; g.box(x, 0.14, 1.7, 0.3, 6.4, 12.6, lime, plain); for (const y of [7.6, 10.7]) g.at(0, 0.3).open(x, y, 0, 1.15, 1.5, tudor, { m: 0.08, proud: 0.04 }); } line(g, 0, L, 13.2, 0.3); }
  // west, on to the gable beside the lesser tower
  { const g = face([-16.1, -16], [-16.2, -26.6], 14.4); for (const y of [4.4, 7.6]) row(g, 1.7, y, 3, 1.45, { rise: 0 }); row(g, 1.7, 10.7, 3, 1.6); oriel(g, 5.9, 0, 2.5, 0.6, 7, 10, [[7.6, 1.6]], lime, tudor); row(g, 5.9, 10.9, 3, 1.5); row(g, 9.2, 7.6, 1, 1.45, { rise: 0 }); row(g, 9.2, 10.7, 1, 1.6); line(g, 0, 10.6, 13.2, 0.3); }
  { const g = face([-17.3, -12.6], [-17.3, -16], 15.8); row(g, 1.7, 14.1, 2, 1.4, { rise: 0 }); row(g, 1.7, 10.7, 3, 1.6); oriel(g, 1.7, 0, 2.7, 0.6, 7, 10, [[7.6, 1.6]], lime, tudor); stepped(g, 1.7, 3.3, 15.8, 18, 4); }
  // the lesser tower: brick with stone corners, one tall arched window in a stone field, chequers either side of its head
  { const g = face([-16.3, -7.2], [-16.4, -11.9], 23.8), n = g.near, m = g.L / 2; for (const y of [6.4, 9.8, 13.2]) for (const x of [0.75, g.L - 0.75]) row(g, x, y, 1, 1.5); g.face([[m - 0.95, 16], [m + 0.95, 16], [m + 0.95, 23.8], [m - 0.95, 23.8]].map(p => [...p, 0.04]), lime, { out: [0, 0, 1] }); n.open(m, 19, 0.05, 1.1, 3.6, lancet, { rise: 0.7, m: 0.24, proud: 0.06 });
    for (const t of [-1, 1]) { checks(g, m + (t > 0 ? 1 : -1.8), m + (t > 0 ? 1.8 : -1), 21.2, 23.8); quoins(g, t < 0 ? 0 : g.L, 15.6, 23.8, -t); } line(g, 0, g.L, 20.8, 0.25); line(g, 0, g.L, 23.7, 0.3, 0.2); }
  // west, between that tower and Swensen Tower: an arcade under the eaves, some of its arches filled with brick; a stepped gable; stone oriels
  { const g = face([-5.2, 11.4], [-16.3, -7.2], 15.7), n = g.near; line(g, 0, g.L, 13.45, 0.3); g.face([[7.2, 13.75], [g.L, 13.75], [g.L, 15.7], [7.2, 15.7]].map(p => [...p, 0.02]), lime, { out: [0, 0, 1] }); const filled = win('arched', { glass: '#94604a', trim: '#94604a' });
    for (let i = 0; i < 16; i++) n.open(7.7 + i * 0.87, 13.95, 0.03, 0.56, 1.5, i % 5 > 2 ? filled : lancet, { rise: 0.28, m: 0.05, proud: 0.03 }); row(g, 1.5, 13.95, 3, 1.5); for (const y of [7.9, 10.8]) row(g, 1.5, y, 3, 1.5, { rise: 0 });
    oriel(g, 5, 0, 3, 0.6, 7.2, 13, [[7.8, 1.7], [10.8, 1.6]], lime, tudor); row(g, 5, 13.95, 3, 1.5); stepped(g, 5, 3.5, 15.7, 18.2, 4);
    row(g, 9.8, 10.8, 1, 1.6, { rise: 0 }); for (const [x, m] of [[12.7, 3], [16.1, 3], [19.6, 2]]) row(g, x, 10.8, m, 1.6, { rise: 0 }); oriel(g, 12.7, 0, 2.6, 0.6, 7.2, 10.2, [[7.8, 1.6]], lime, tudor); row(g, 16.1, 7.9, 3, 1.5, { rise: 0 }); row(g, 16.1, 4.8, 3, 1.5, { rise: 0 }); oriel(g, 19.6, 0, 2.6, 0.6, 3.9, 10.2, [[4.7, 1.7], [7.8, 1.6]], lime, tudor); }
  // east: three times over a pair of windows, a stone oriel and a larger one above it, under a parapet with a pale coping
  { const g = face([22.3, -33.2], [22.5, -5.6], 13.2), n = g.near; n.open(2, 0, 0, 1.3, 2.5, door, { rise: 0.7, m: 0.26, proud: 0.08 });
    for (const x of [7.2, 14.2, 21.3]) { oriel(g, x, 0, 3.1, 0.7, 4.3, 7.1, [[4.7, 2]], lime, tudor); oriel(g, x, 0, 3.4, 0.75, 8.2, 12.3, [[8.7, 2.9]], lime, tudor, { foot: 0.6 }); for (const t of [-1, 1]) g.open(x + t * 1.55, 1.1, 0, 1.8, 1.9, tudor, { m: 0.18, proud: 0.05 }); }
    for (const x of [4, 10.7, 17.8, 25]) g.buttress(x, 0, -1.5, 4.4, 0.8, 0.5, lime, { steps: [[4.4, 0.5]] }); line(g, 0, 27.6, 0.4, 0.25); line(g, 0, 27.6, 3.6, 0.2); line(g, 0, 27.6, 12.6, 0.2); quoins(g, 27.6, 9, 13.2, -1); g.box(13.8, -0.1, 27.7, 0.6, 13.2, 13.9, brick, { plain: true, roof: lime }); n.box(13.8, -0.1, 27.8, 0.78, 13.85, 14.05, lime, plain); }
  // the low block south of it: two mullioned windows of stone under a stone coping
  { const g = face([25.7, -4.8], [25.5, 14.8], 7.7); for (const x of [2.7, 7.4]) g.open(x, 1.7, 0, 3.1, 3.1, tudor, { m: 0.3, proud: 0.08 }); line(g, 0, 19.6, 7.4, 0.35, 0.25); }

  // ---- above the slates: the north-west tower's court side, its turret, and the brick stacks and flat dormers of the range before it
  { const g = f.at(-9, -39.6, -Math.atan2(-5.7, 3.5) * 180 / Math.PI).at(0, 0.1), L = 6.6, n = g.near; g.wall([0, 0], [L, 0], 12.5, 22.6, brick, plain); for (const x of [1.95, L - 1.95]) { checks(g, x - 0.95, x + 0.95, 19.4, 22.2); g.face([[x - 0.95, 15], [x + 0.95, 15], [x + 0.95, 19.4], [x - 0.95, 19.4]].map(p => [...p, 0.02]), lime, { out: [0, 0, 1] }); n.open(x, 16.6, 0.04, 1.3, 3.2, tracery, { rise: 0.75, m: 0.18, proud: 0.05 }); n.open(x, 15, 0.04, 1.2, 1.2, tudor, { m: 0.08, proud: 0.04 }); }
    quoins(g, 0, 14, 22.6, 1); quoins(g, L, 14, 22.6, -1); line(g, 0, L, 22.3, 0.3, 0.25); g.box(L / 2, -0.15, L, 0.5, 22.6, 23.7, lime, plain); }
  { const o = r => ngon(-6.3, -49.8, r, 8); f.prism(o(1.45), 18, 25.6, lime, plain); f.near.band(o(1.45), 25.3, 0.3, 0.16, lime); f.prism(o(1.25), 25.6, 26.7, slate, plain); f.spire(o(1.2), 26.7, 31, slate); }
  const turn = -Math.atan2(-17, 9.5) * 180 / Math.PI; for (const [x, z] of [[-17, -29.8], [-13, -37.2]]) chimney(f.at(x, z, turn), 0, 0, 1.7, 1.5, 15, 24.4, brick, { top: lime });
  for (const [x, z, t] of [[-15, -34.4, turn], [-19, -21.7, 90]]) { const d = f.at(x, z, t); d.box(0, 0.6, 2.7, 2.4, 16.6, 18.6, slate, plain); d.near.open(0, 17.2, 1.8, 2.1, 1, glass, { m: 0.06, proud: 0.04 }); }
}
