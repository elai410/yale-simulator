// The colleges round the lawn of Cross Campus. Berkeley (James Gamble Rogers, 1934) stands on both sides of it, its Gothic gables
// facing each other across the grass: canted bays, an oriel, clustered chimneys and a pair of twisted ones. William L. Harkness Hall
// closes the north east corner with a battlemented tower. Walls and roofs are the measured ones; each gable gets a plain coped
// front of its own a hand before them, off photographs. One frame, as in cross-campus.js: x across the lawn, z down it from Sterling.
import { headAt, ngon, offset, rect } from '../landmark-kit.js';
import { campusGate } from './cross-campus-gate.js';

export const name = 'Berkeley College and William L. Harkness Hall';
const GRANITE = '#b39d7c', LIME = '#d9cdb3', C = Math.cos(60.81 * Math.PI / 180), S = Math.sin(60.81 * Math.PI / 180);
const tudor = (w, h, sp, sill) => ({ type: 'tudor', w, h, sp, sill }), BERKELEY = ['gothic', { wall: GRANITE, trim: LIME, roof: '#7b817f', win: tudor(2, 1.6, 3.4, 0.95), floorH: 3.15, crenel: 0, parapet: 0.5, doorCol: '#8a4a36' }];
export const styles = {
  w139420893: BERKELEY, w139759952: BERKELEY, r6084168: BERKELEY, m4903: BERKELEY, m4815: BERKELEY,
  w139420880: ['gothic', { wall: '#b8a582', trim: LIME, roof: '#6d727b', win: tudor(2.3, 3.6, 3.6, 0.4), floorH: 5, crenel: 1.3, parapet: 0.9 }], // William L. Harkness Hall
  w139420882: ['georgian', { trim: '#e4dcc8', doorCol: '#6e4c33', win: { type: 'arched', w: 1.7, h: 3.6, sp: 4.3, sill: 1.2 }, floorH: 6, cornice: { h: 0.7, col: '#e4dcc8' }, base: { h: 1, col: '#d3c8b2' }, parapet: 1.1 }], // Sprague Hall
};
const LUCARNES = [...[127.3, 130.75, 134.2, 137.65, 141.1, 144.55, 148, 151.5].map(z => [21.9, z, 270]), ...[36.6, 40, 43.4, 46.8, 50.2, 54.6].map(x => [x, 114.1, 180])], DORMERS = [[-42.9, 39.3], [-52.4, 39.5], [-60.8, 39.7]];
const GABLETS = [ // Berkeley's other gabled dormers: where the scan has them, then x, z and turn of the wall they stand up from, width, eaves, top, foot
  [-75, 84.8, -75, 86.28, 0.5, 3.7, 13.4, 15.6, 11.2], [-53.6, 84.5, -53.6, 86.1, 0.5, 3.7, 13.6, 15.8, 11.2], [-44.9, 84.6, -44.9, 86.03, 0.5, 3.6, 13.4, 15.5, 11.2], // on Alexander Walk
  [-54.3, 76.4, -54.3, 75.04, 180.5, 3.4, 13.4, 15.4, 11.2], [-45, 76.3, -45, 74.96, 180.5, 3.4, 13.5, 15.5, 11.2], [-32.1, 76.1, -32.3, 74.85, 180.5, 3.4, 13.5, 15.6, 11.2], // to the south court
  [-66.1, 31.8, -66.1, 30.32, 180.5, 3.5, 13.3, 15.4, 11.2], [-52.4, 31.7, -52.4, 30.2, 180.5, 3.5, 13.3, 15.4, 11.2], // on High Street
  [48.2, 73, 46.87, 72.2, 271.2, 3.2, 13.1, 15, 11.2], [40, 36.8, 40, 38.62, 1.2, 2.9, 10.2, 11.8, 7.8], [31.5, 83.5, 31.5, 84.52, 1.2, 3.4, 13.2, 15.2, 11.2], // to the north court, and on Alexander Walk again
  [56.5, 54.1, 58.19, 54.1, 91.2, 3.7, 13.4, 15.5, 11.2], [56.7, 67.2, 58.46, 67.2, 91.2, 3.7, 13.4, 15.4, 11.2], [44.3, 29.4, 45, 27.74, 181.2, 3.3, 11, 12.9, 8.6], [37.3, 30.2, 37.3, 28.2, 181.2, 3.7, 10.5, 12.6, 8.4], // to Wall Street, and west
];
export const cuts = [ // parts of the scan that are drawn afresh, in the lawn's frame
  [22.75, 118.7, 10.9, 13.8], ...LUCARNES.map(([x, z]) => [x, z, 1.2, 1.2]), // Harkness Hall's corner tower and the dormers
  [-68.3, 38.5, 0.8, 0.8], [-73.1, 40.4, 0.8, 0.8], // Berkeley: the court slope of the High Street range, where the scan has a spike of 22 m
  ...DORMERS.map(([x, z]) => [x, z, 2, 1]), [-31, 83.8, 7, 2], [-73, 31.8, 1, 1], [-79.2, 40.5, 1, 1], [-62.3, 40.6, 0.6, 0.6], [-39.6, 29.7, 0.6, 0.6], [-61.7, 53.7, 1, 1], [-63.2, 62.8, 0.6, 0.6], [-61.5, 59.6, 0.6, 0.6], [-62.9, 55, 0.6, 0.6], [-61.8, 84.8, 0.6, 0.6], [-63.7, 85.6, 0.6, 0.6], [-53.1, 85.5, 0.6, 0.6], [48.6, 83.5, 1, 1], [50.8, 83.5, 1, 1], [30.4, 75.1, 0.6, 0.6], [32.5, 75, 0.6, 0.6], [35.4, 37.1, 0.4, 0.4], [44.4, 36.8, 0.4, 0.4], [48.3, 29.3, 0.4, 0.4], [53.8, 29.1, 0.4, 0.4], ...GABLETS.map(([x, z]) => [x, z, 0.6, 0.6]), // rough boxes for dormers
  [17.3, 164.7, 0.5, 0.5], [18.7, 153.6, 0.5, 0.5], [23.4, 164.9, 0.5, 0.5], [39.9, 165.9, 0.5, 0.5], // Harkness Hall's end at College Street; a spike on Sprague Hall
  ...[[42.1, 168.2], [47.1, 167.9], [49.8, 167.8], [53.1, 167.8], [56.8, 167.8], [58.1, 132.3], [58.1, 145.8], [58.1, 155.1], [58.1, 158.6], [55, 127.7], [47.6, 127.5], [43.1, 127.7], [39.6, 160.4]].map(([x, z]) => [x, z, 0.4, 0.4]), // and the ragged edge of Sprague Hall
].map(r => rect(...r).map(([x, z]) => [-84.9 + x * C + z * S, -56.11 - x * S + z * C]));

const PEN = { A: '002640 1232', C: '4536160501103041', E: '46060040 0333', F: '460600 0333', G: '45361605011030414323', H: '0006 4046 0343', I: '2026', L: '060040', M: '0006234640', O: '364541301001051636', P: '00063645443303', R: '00063645443303 2340', S: '453616050413334241301001', U: '060110304146', Y: '0623 462320' }; // letters as pen strokes on a grid 4 wide and 6 high

export function build(k) {
  const { PLAIN, TRIM } = k.F, plain = { plain: true }, open = { plain: true, top: false }, SIDES = [-1, 1], L = k.at(-84.9, -56.11, 60.81, 0);
  const base = { wall: GRANITE, trim: LIME, glass: '#3f4856', roof: '#7b817f', base: null, crenel: 0, win: { type: 'none' } }, of = (o, win = { type: 'none' }) => k.style('gothic', { ...base, ...o, win });
  const rubble = of({}), lime = of({ wall: '#cfc2a6', mat: 'ashlar', roof: '#cfc2a6' }), cope = of({ wall: '#a99d86', trim: '#a99d86', roof: '#a99d86', mat: 'plain', roofMat: 'plain' }), lead = of({ wall: '#737b79', trim: '#939a94', roof: '#737b79', roofMat: 'metal', mat: 'plain' });
  const six = of({ floorH: 2.9 }, tudor(3.42, 1.5, 3.6, 0.4)), four = of({ floorH: 2.72 }, tudor(2.3, 1.4, 2.4, 0.4)), pane = of({ wall: LIME, trim: LIME, mat: 'plain' }, { type: 'arched', w: 1, h: 2, sp: 9, sill: 1 }), tall = of({ wall: LIME, mat: 'plain' }, tudor(2, 2, 9, 1)), trac = of({ wall: LIME, mat: 'plain' }, { type: 'tracery', w: 2.13, h: 5, sp: 9, sill: 1 }), dark = of({ wall: '#3f4856', trim: '#3f4856', mat: 'plain' }), court = of({ floorH: 3.15 }, tudor(2, 1.6, 3.4, 0.95)), oak = of({ wall: LIME, doorCol: '#70502f', mat: 'plain' }, { type: 'door' }), wood = of({ wall: '#94693c', mat: 'plain' }), red = of({ wall: LIME, doorCol: '#a5452f', mat: 'plain' }, { type: 'door' }), deep = of({ wall: '#5f5647', trim: '#5f5647', roof: '#5f5647', mat: 'plain' });
  const grey = of({ wall: '#b8a582' }), five = of({ wall: '#b8a582', floorH: 4.8 }, tudor(2.9, 4.35, 3.4, 0.3)); // Harkness Hall's own stone, and the five lights of its bay
  const slab = of({ wall: '#a9a59b', trim: '#a9a59b', roof: '#bab5a9', mat: 'plain' }), white = of({ wall: '#e4decf', trim: '#e4decf', roof: '#e4decf', mat: 'plain' }), brick = k.style('georgian', { trim: '#e4dcc8', win: { type: 'none' }, cornice: null, base: { h: 1, col: '#d3c8b2' }, parapet: 0 });

  const topping = (f, x, z, w, d, y0, y1) => { f.box(x, z, w, d, y0, y1, cope, { plain: true, roof: cope }); f.cap(rect(x, z, w, d), y0, cope, { up: false }); }; // a coping stone, closed below
  const ledge = (f, a, b, z, y, h) => { f.face([[a, y, z], [b, y, z], [b, y + h, 0], [a, y + h, 0]], cope, { out: [0, 1, 1] }); for (const [x, t] of [[a, -1], [b, 1]]) f.face([[x, y, 0], [x, y, z], [x, y + h, 0]], cope, { out: [t, 0, 0] }); }; // a weathering: z deep at y, dying into the wall h higher
  const prop = (f, x, w, d, y, h) => { f.box(x, d / 2, w, d, -1.5, y, rubble, { ...open, sides: i => i === 2 ? false : null }); ledge(f, x - w / 2, x + w / 2, d, y, h); }; // a plain buttress under one
  // A coped gable before the measured one (s null: its coping only): w wide, its eaves at l and r, its point at x = c, y = top
  const gable = (f, w, [l, r], c, top, s = rubble, y0 = -1.5) => {
    const a = w / 2; if (s !== null) { f.wall([-a, 0], [c, 0], y0, [l, top], s, plain); f.wall([c, 0], [a, 0], y0, [top, r], s, plain); f.wall([a, 0], [a, -0.6], y0, r, s, plain); f.wall([-a, -0.6], [-a, 0], y0, l, s, plain); }
    for (const [x, y] of [[-a - 0.12, l - 0.1], [a + 0.12, r - 0.1]]) { const q = (u, z) => [[x, y + u, z], [c, top + u, z]], [A, B] = q(-0.06, 0.12), [D, E] = q(0.32, 0.12), [G, H] = q(0.32, -0.62), [I, J] = q(-0.2, -0.62), t = Math.sign(x);
      f.face([A, B, E, D], cope, { out: [0, 0, 1] }); f.face([A, B, [B[0], B[1], -0.02], [A[0], A[1], -0.02]], cope, { out: [0, -1, 0] }); f.face([D, E, H, G], cope, { out: [0, 1, 0] }); f.face([G, H, J, I], cope, { out: [0, 0, -1] }); topping(f.near, x - t * 0.14, -0.25, 0.5, 0.78, y - 0.35, y + 0.34); }
    topping(f.near, c, -0.25, 0.34, 0.8, top + 0.1, top + 0.55);
  };
  // A canted bay, w wide in front and d deep, on a corbel; the style draws the lights in front, one more light goes in each side
  const bay = (f, x, w, d, c, y0, y1, s, foot, rows, h) => {
    const r = [[x - w / 2 - c, 0], [x - w / 2, d], [x + w / 2, d], [x + w / 2 + c, 0]], turn = Math.atan2(d, c) * 180 / Math.PI, n = f.near; f.wall(r[1], r[2], y0, y1, s, foot === null ? plain : { bays: 1, foot }); f.wall(r[0], r[1], y0, y1, rubble, plain); f.wall(r[2], r[3], y0, y1, rubble, plain); f.cap(r, y1, cope);
    f.loft(r.map(([u, v]) => [x + (u - x) * 0.8, v * 0.1]), y0 - 0.55, r, y0, lime, { flags: PLAIN }); n.band(r, y0 - 0.02, 0.2, 0.07, lime, { slope: 0.05 }); n.band(r, y1 - 0.2, 0.22, 0.09, cope); for (const y of rows) { n.band(r, y + h + 0.16, 0.12, 0.09, cope, { slope: 0.04 }); for (const t of SIDES) n.open(x + t * (w + c) / 2, y, d / 2, Math.hypot(c, d) * 0.55, h, pane, { turn: t * turn, m: 0.1, proud: 0.04 }); }
  };
  // A stepped buttress whose stages end in little gables: [[height, depth]...] from the foot up
  const buttress = (f, x, w, stages, s = rubble) => { let a = -1.5; for (const [y, d] of stages) { f.box(x, d / 2, w, d, a, y, s, { ...open, sides: i => i === 2 ? false : null }); f.face([[x - w / 2, y, d], [x + w / 2, y, d], [x, y + w * 0.95, d]], s, { out: [0, 0, 1] }); for (const t of SIDES) {
    const e = x + t * (w / 2 + 0.07), z = d + 0.07; f.face([[e, y - 0.06, z], [e, y - 0.06, 0], [x, y + w, 0], [x, y + w, z]], lime, { out: [t, 0.6, 0] });
    f.near.face([[e, y - 0.06, z], [x, y + w, z], [x, y + w - 0.26, z], [e, y - 0.3, z]], lime, { out: [0, 0, 1] }); f.near.face([[e, y - 0.3, z], [x, y + w - 0.26, z], [x, y + w - 0.26, 0], [e, y - 0.3, 0]], lime, { out: [-t, -1, 0] }); } a = y; } };
  // A chimney: rubble below, a moulded ledge, a cluster of octagonal flues of dressed stone under battlemented caps
  const stack = (f, x, z, w, d, y0, y1, y2, nx = 1, nz = 2) => {
    const r = Math.min(w / nx, d / nz) * 0.5; f.box(x, z, w, d, y0, y1, rubble, open); f.loft(rect(x, z, w + 0.2, d + 0.2), y1, rect(x, z, w * 0.94, d * 0.94), y1 + 0.4, cope, { flags: PLAIN, top: true }); f.near.band(rect(x, z, w, d), y1 - 0.18, 0.2, 0.1, cope);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = u => ngon(x + (i - (nx - 1) / 2) * r * 1.9, z + (j - (nz - 1) / 2) * r * 1.9, u, 8); f.prism(c(r), y1 + 0.38, y2, lime, open); f.loft(c(r), y2 - 0.55, c(r * 1.2), y2 - 0.35, lime, { flags: PLAIN }); f.prism(c(r * 1.2), y2 - 0.35, y2, lime, { plain: true, roof: cope }); }
  };
  // The commoner kind: a plain rubble shaft under a stone cap; ribbed, it rises from a ledge at y1 as a pale shaft panelled with upright ribs
  const shaft = (f, x, z, w, d, y0, y2, y1 = null) => {
    const n = f.near, W = y1 ? w * 0.88 : w, D = y1 ? d * 0.88 : d, s = y1 ? lime : rubble, top = y2 - 0.34; f.box(x, z, w, d, y0, y1 ?? top, rubble, open);
    if (y1) { f.loft(rect(x, z, w + 0.2, d + 0.2), y1, rect(x, z, W, D), y1 + 0.34, cope, { flags: PLAIN }); n.band(rect(x, z, w, d), y1 - 0.18, 0.18, 0.1, cope); f.box(x, z, W, D, y1, top, s, open); }
    if (y1) for (const [a, u, v] of [[0, W, D], [90, D, W], [180, W, D], [270, D, W]]) { const g = n.at(x, z, a), m = Math.max(2, Math.round(u / 0.5)); for (let i = 0; i <= m; i++) g.box((i / m - 0.5) * (u - 0.1), v / 2 + 0.03, 0.12, 0.08, y1 + 0.34, top - 0.16, s, { ...open, sides: e => e === 2 ? false : null }); }
    f.loft(rect(x, z, W, D), top - 0.24, rect(x, z, W + 0.3, D + 0.3), top, cope, { flags: PLAIN }); f.box(x, z, W + 0.3, D + 0.3, top, y2, y1 ? lime : cope, { plain: true, roof: cope }); n.cap(rect(x, z, W - 0.5, D - 0.5), y2 + 0.03, dark); // (and the flues, seen from above)
  };
  const dormer = (x, z, deg, w, eaves, top, y0, lw = 2.1, lh = 1.4) => { // a gabled stone dormer standing up out of the wall
    const f = L.at(x, z, deg); f.box(0, -1.9, w - 0.1, 3.8, y0, eaves, rubble, open); f.at(0, -2, 90).gable(0, 0, 3.9, w - 0.1, eaves, top - eaves - 0.08, rubble, { ov: 0, ends: false }); gable(f, w, [eaves - 0.1, eaves - 0.1], 0, top, rubble, y0); f.near.cap(rect(0, -0.3, w, 0.6), y0, cope, { up: false }); lights(f.near, 0, eaves - lh - 0.1, lw, lh, { m: 0.14 });
  };
  const flat = (x, z, deg, w, n, top = 13.85, lh = 0.85, y0 = 11.6) => { // a flat-roofed one with n windows, n * two or three lights
    const f = L.at(x, z, deg); f.box(0, -1.5, w, 3, y0, top, rubble, { plain: true, roof: lead }); f.near.band(rect(0, -1.5, w, 3), top - 0.13, 0.16, 0.12, lead); for (let i = 0; i < n; i++) lights(f.near, ((i + 0.5) / n - 0.5) * w, top - lh - 0.2, w / n - 0.5, lh, { m: 0.1 });
  };
  const twist = (f, x, z, y0, y1, r) => { // a twisted chimney: a fluted shaft that turns as it climbs
    const at = i => Array.from({ length: 12 }, (_, j) => { const a = (j / 12 + i * 0.055) * 2 * Math.PI, q = r * (j % 2 ? 1 : 0.78); return [x + Math.sin(a) * q, z + Math.cos(a) * q]; }), m = 11, h = (y1 - y0 - 1) / m; f.prism(ngon(x, z, r * 1.25, 8), y0 - 2, y0 + 0.5, lime, { plain: true, roof: lime });
    for (let i = 0; i < m; i++) f.loft(at(i), y0 + 0.5 + i * h, at(i + 1), y0 + 0.5 + (i + 1) * h, lime, { flags: PLAIN }); f.loft(ngon(x, z, r, 8), y1 - 0.55, ngon(x, z, r * 1.4, 8), y1 - 0.3, lime, { flags: PLAIN }); f.prism(ngon(x, z, r * 1.4, 8), y1 - 0.3, y1, lime, { plain: true, roof: cope });
  };
  const lights = (f, x, y, w, h, o) => f.open(x, y, 0, w, h, tall, { m: 0.17, proud: 0.1, ...o }); // a square-headed window of stone lights

  // ---- Berkeley, the two gables by the lawn: four small round-headed windows at the foot, a bay of three storeys on a corbel with six
  // lights in front, a parapet, a canopied niche between two windows, a slit under the point
  const front = (g, eaves, ridge, side, end, a = 5.1) => { // end: how far back the plain side by the chimney's breast goes; a: half its width
    const m = g.near; gable(g, a * 2, eaves, 0, ridge); g.box(0, 0.04, 5.3, 0.22, -1.5, 2.4, lime, { plain: true, roof: cope }); for (const x of [-2.15, -0.8, 0.8, 2.15]) m.open(x, 0.55, 0.15, 0.46, 1.25, pane, { rise: 0.23, m: 0.12, proud: 0.05 });
    bay(g, 0, 3.9, 0.75, 0.5, 2.55, 11.9, six, 2.85, [3.25, 6.15, 9.05], 1.5); for (const y of [3.2, 6.1, 9]) m.box(0, 0.78, 0.2, 0.1, y, y + 1.6, lime, open);
    for (const t of SIDES) { lights(m, t * 1.35, 12.15, 1.3, 1); m.box(t * 3.55, 0.02, 2.9, 0.12, 12.86, 13, cope, plain); m.box(t * 0.3, 0.08, 0.1, 0.16, 11.9, 13.5, lime, open); }
    m.prism(ngon(0, 0.1, 0.4, 8), 13.45, 14.55, lime, plain); m.loft(ngon(0, 0.1, 0.12, 8), 13.05, ngon(0, 0.1, 0.4, 8), 13.45, lime, { flags: PLAIN }); m.spire(ngon(0, 0.1, 0.44, 8), 14.55, 15.1, cope, { flags: PLAIN }); m.open(0, 15.35, 0, 0.36, 0.85, pane, { rise: 0.2, m: 0.12, proud: 0.06 });
    for (const t of SIDES) buttress(g, t * (a - 0.525), 1.05, [[6, 1.05], [10, 0.8], [12, 0.45]]);
    shaft(g, side * 4.2, -3.55, 1.5, 3, 12, 18.5, 14.4); shaft(g, -side * 5.35, -3.55, 1.4, 3.6, -1.5, 18.6, 14.2); g.box(-side * 5.3, -end / 2 - 0.04, 0.6, end, -1.5, 12.6, rubble, open); topping(m, -side * 5.3, -end / 2, 0.86, end + 0.1, 12.6, 12.8);
  };
  k.home(-11, -68); front(L.at(24.42, 79.55, 270), [13.1, 12.9], 17.5, -1, 5.9);
  { // the north gable by the terrace: one great window of three lights, a pinnacle on the corner, the two twisted chimneys
    const g = L.at(31.08, 33.16, 270), m = g.near; gable(g, 11.5, [8, 8.5], 0.1, 13.4); lights(g, 0, 4.2, 2.25, 6, { m: 0.22 }); m.box(0, 0.06, 2.9, 0.2, 10.4, 10.56, cope, plain); m.open(0.1, 11.5, 0, 0.34, 0.8, pane, { rise: 0.2, m: 0.1, proud: 0.06 });
    for (const t of SIDES) { buttress(g, t * 5.275, 0.95, [[4.6, 0.9], [7.4, 0.55]]); lights(m, t * 3.3, 4.4, 1.3, 1.5); } m.pinnacle(5.27, 0.25, 8.2, 0.5, 4, lime); g.wall([5.75, -0.6], [5.5, -0.6], -1.5, 8.5, rubble, plain); twist(m, -1.9, -1.6, 12.4, 16.4, 0.36); twist(m, 2.4, -2.4, 12.2, 17, 0.36);
  }
  for (const [z, w] of [[49.5, 2.6], [57, 2.6]]) { const f = L.at(47.4, z, 270); f.box(0, -1.4, w, 2.8, 12.4, 14.4, rubble, { plain: true, roof: lead }); f.near.band(rect(0, -1.4, w, 2.8), 14.3, 0.18, 0.12, lead); lights(f.near, 0, 13, w - 0.5, 1.1, { m: 0.1 }); } // two flat dormers over the court
  // chimneys of the north building, where the scan shows them
  for (const [x, z, w, d, y0, y, y1] of [[33.2, 81.5, 2, 2.2, 12, 18.6], [47.7, 81.3, 1.8, 2.4, 12, 18.6], [55, 74.4, 3.8, 2, 11, 20, 16.6], [53.6, 38, 1.9, 1.9, 8, 15.6], [50.5, 52.5, 1.8, 1.8, 12, 18.6], [54.4, 51.8, 1.8, 1.8, 12, 18.6], [55, 55.5, 1.8, 1.8, 12, 18.6], [50.6, 55.8, 1.8, 1.8, 12, 18.2], [47.8, 35.6, 2.5, 1.6, 8, 14.2], [36.4, 29.2, 2.1, 1.5, 8, 14.6]]) shaft(L, x, z, w, d, y0, y, y1);
  stack(L, 52.2, 43.4, 1.8, 2.4, 11, 18, 20.6, 2, 2);
  { // 125 Alexander Walk: a porch of finely cut limestone, its round-arched oak door between two columns, under a canted bay of leaded lights
    const f = L.at(49.75, 85.32, 1), m = f.near, r = [[-2.76, 0], [-2.76, 0.44], [-1.7, 1.5], [1.7, 1.5], [2.76, 0.44], [2.76, 0]], q = [[-2.62, 0], [-2.62, 0.4], [-1.62, 1.4], [1.62, 1.4], [2.62, 0.4], [2.62, 0]], skin = (r, a, b, s, skip = -1) => r.slice(1).forEach((p, i) => i === skip || f.wall(r[i], p, a, b, s, plain));
    f.wall([-5.7, 0], [5.7, 0], -1.5, 12.2, court, { foot: 1.4 }); for (const t of SIDES) f.wall([t * 5.7, t > 0 ? 0 : -0.5], [t * 5.7, t > 0 ? -0.5 : 0], -1.5, 12.2, rubble, plain); topping(m, 0, -0.2, 11.6, 0.62, 12.2, 12.5);
    skin(r, -1.5, 4.05, lime, 2); f.arches([-1.7, 1.5], [1.7, 1.5], -1.5, 4.05, lime, { w: 1.34, spring: 3.8, rise: 0.67, depth: 0.4, back: false, trim: lime }); f.open(0, 0.32, 1.12, 1.34, 2.66, oak, { rise: 0.67, m: 0, proud: 0.01 }); for (const y of [0.84, 1.98]) m.face([[0, y - 0.42, 1.16], [0.44, y, 1.16], [0, y + 0.42, 1.16], [-0.44, y, 1.16]], wood, { out: [0, 0, 1] }); m.box(0, 1.15, 0.96, 0.04, 1.31, 1.51, wood, open);
    f.band(r, 4.05, 0.3, 0.2, lime, { slope: 0.08 }); m.band(r, 3.5, 0.1, 0.07, lime); f.cap(r, 4.35, cope); for (let i = 0; i < 17; i++) m.box((i - 8) * 0.2, 1.56, 0.1, 0.12, 3.92, 4.05, lime, open);
    for (const t of SIDES) { m.box(t * 1.2, 1.66, 0.56, 0.5, -1.5, 0.92, lime, { plain: true, roof: lime }); m.column(t * 1.2, 1.68, 0.92, 3.52, 0.15, lime, { n: 12 }); m.box(t * 1.2, 1.62, 0.44, 0.44, 3.52, 4.05, lime, open); m.face([[t * 1.2, 0.3, 1.93], [t * 1.2 + 0.15, 0.55, 1.93], [t * 1.2, 0.8, 1.93], [t * 1.2 - 0.15, 0.55, 1.93]], cope, { out: [0, 0, 1] });
      m.open(t * 2.23, 1.1, 0.97, 0.5, 1.6, pane, { turn: t * 45, rise: 0.25, m: 0.14, proud: 0.06 }); m.pinnacle(t * 1.2, 1.5, 4.36, 0.24, 0.85, lime, { shaft: 0.25 }); for (const [y, h] of [[4.85, 1.1], [6.15, 1.1]]) m.open(t * 2.12, y, 0.9, 1.02, h, tall, { turn: t * 45, m: 0.12, proud: 0.05 }); }
    for (const [x, y, a, b] of [[0, 4.72, 0.34, 0.24], [-0.5, 4.6, 0.24, 0.15], [0.5, 4.6, 0.24, 0.15], [0, 4.72, 0.16, 0]]) for (let i = 0; i < 12; i++) { const c = (j, r) => { const e = j / 12 * 2 * Math.PI; return [x + Math.cos(e) * r, y + Math.sin(e) * r, 1.62]; }; m.face(b ? [c(i, b), c(i, a), c(i + 1, a), c(i + 1, b)] : [c(i, 0.01), c(i, a), c(i + 1, a)], cope, { out: [0, 0, 1] }); } // the strapwork over the cornice
    skin(q, 4.3, 7.9, lime); f.cap(q, 7.9, cope); m.band(q, 7.4, 0.14, 0.08, cope, { slope: 0.04 }); for (const [y, h] of [[4.85, 1.1], [6.15, 1.1]]) for (const t of SIDES) m.open(t * 0.76, y, 1.4, 1.34, h, tall, { m: 0.12, proud: 0.05 }); 
    for (const [y, w, z] of [[0.3, 1.1, 2.35], [0.15, 1.6, 2.8]]) f.prism([[-w, 1.4], [-w, z - 0.35], [-w + 0.35, z], [w - 0.35, z], [w, z - 0.35], [w, 1.4]], -1, y, slab, { plain: true, roof: slab }); m.box(0, 1.98, 1.5, 0.05, 3.42, 3.47, dark, plain); m.prism(ngon(0, 1.98, 0.15, 6), 2.98, 3.3, lime, { flags: k.F.GLOW | PLAIN }); m.spire(ngon(0, 1.98, 0.2, 6), 3.3, 3.5, dark, { flags: PLAIN }); // two low steps, and the lantern on its bar
  }
  dormer(49.5, 85.36, 0, 4.2, 12.9, 15.3, 11.4, 2.4, 1.3); const gablets = side => { for (const [, z0, x, z, deg, w, eaves, top, y0] of GABLETS) if (Math.sign(x) === side) dormer(x + Math.sin(deg * Math.PI / 180) * 0.24, z + Math.cos(deg * Math.PI / 180) * 0.24, deg, w, eaves, top, y0, w < 3.3 ? 1.6 : 2.1, z0 === 36.8 ? 1.1 : 1.4); }; gablets(1); // (clear of the measured eaves)
  for (const [x, z, deg, w] of [[35.4, 38.25, 1.2, 2.2], [44.4, 37.6, 1.2, 2.2], [48.3, 28.7, 181.2, 1.7], [53.8, 28.6, 181.2, 1.7]]) flat(x, z, deg, w, 1, 10.85, 0.8, 8.8);

  k.home(-63, 27); gablets(-1); front(L.at(-25.02, 80, 90), [12.8, 12.8], 17.5, 1, 9.2, 5.25); L.at(-25.02, 80, 90).wall([5.25, -0.6], [5.1, -0.6], -1.5, 12.8, rubble, plain); for (const y of [2.35, 5.5, 8.65]) lights(L.near.at(-32.4, 85.6), 0, y, 2.13, 1.6); dormer(-32.4, 85.85, 0, 3.7, 13.1, 15.5, 11.2);
  { // the south gable by the terrace: an oriel of two storeys under a carved crest, dressed stone corners
    const g = L.at(-29.98, 35.45, 90), m = g.near, x = -0.65; gable(g, 10.8, [12.1, 12.6], 0.1, 17.1); for (const y of [6.15, 9.2]) m.box(0, 0.02, 10.6, 0.1, y, y + 0.16, lime, plain); lights(m, x, 3.5, 2.2, 1.7); for (const u of [-3.6, 2.6]) lights(m, u, 3.5, 1.4, 1.6);
    bay(g, x, 2.7, 0.85, 0.5, 6.1, 11.25, four, 6.3, [6.7, 9.42], 1.4); for (let i = -4; i <= 4; i++) m.box(x + i * 0.34, 0.78 - Math.max(0, Math.abs(i) - 3) * 0.4, 0.22, 0.2, 11.2, 11.62 + (i % 2 ? 0 : 0.22), cope, plain); m.box(x, 0.4, 3.1, 0.8, 11.2, 11.5, cope, { plain: true, roof: cope });
    lights(m, x, 12.35, 2.2, 1.35); m.open(0.1, 14.9, 0, 0.34, 0.85, pane, { rise: 0.2, m: 0.1, proud: 0.06 }); g.box(-5.05, 0.04, 0.75, 0.16, -1.5, 12, lime, plain); buttress(g, 4.9, 1, [[5.2, 0.95], [9.4, 0.65], [11.4, 0.35]], lime);
  }
  { // its court front: an arcade of six pointed arches, gabled stone dormers with flat ones between them, chimneys on the slope
    const f = L.at(-54.2, 41.55, 0), m = f.near, w = 9.2; f.arches([-w, 0], [w, 0], -1.5, 5.3, rubble, { n: 6, w: 2, spring: 4.75, rise: 1.3, depth: 0.45, back: false, trim: lime }); f.wall([w, 0], [w, -0.7], -1.5, 5.3, rubble, plain); f.wall([-w, -0.7], [-w, 0], -1.5, 5.3, rubble, plain); f.box(0, -0.46, 2 * w - 0.1, 0.1, -1.5, 5.1, deep, open); topping(m, 0, -0.2, 2 * w + 0.1, 0.6, 5.25, 5.45);
    for (let i = 0; i < 6; i++) { const c = (i - 2.5) * w / 3, e = (r, p) => [c + r * p, 3.25 + headAt(r * p, r, 1.3 + (r - 1) * 1.15), 0.05]; for (const t of SIDES) m.face([[c + t, 1.4, 0.05], [c + t * 1.32, 1.4, 0.05], [c + t * 1.32, 3.25, 0.05], [c + t, 3.25, 0.05]], lime, { out: [0, 0, 1] }); for (let j = 0; j < 8; j++) { const [p, q] = [j, j + 1].map(v => Math.sin((v / 8 - 0.5) * Math.PI)); m.face([e(1, p), e(1, q), e(1.32, q), e(1.32, p)], lime, { out: [0, 0, 1] }); } } // dressed stone round every arch
    // before it a walk rises behind a long low wall to an upper door; beside that, under a lean-to of slate, steps come down to a lower one
    const G = 1.75, up = 3.15, wall = L.at(-44, 43.5), n = wall.near; wall.box(0, 0, 19, 0.36, -1.5, up + 0.05, rubble, open); topping(n, 0, 0, 19.1, 0.48, up + 0.05, up + 0.17); L.face([[-53.5, G - 0.05, 41.5], [-53.5, G - 0.05, 43.4], [-39, up, 43.4], [-39, up, 41.5]], slab, { out: [0, 1, 0] }); L.box(-36.8, 42.4, 4.6, 1.9, -1.5, up, slab, { plain: true, roof: slab });
    for (let i = 0; i < 7; i++) L.box(-34.35 + i * 0.3, 42.8, 0.31, 1.1, -1.5, up - (i + 1) * 0.175, slab, { plain: true, roof: slab }); const bars = (a, b) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), c = Math.round(l / 0.3); for (let i = 0; i <= c; i++) { const u = i / c, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; L.near.box(x, a[2], 0.035, 0.035, y, y + 0.95, dark, open); } for (const [z, o] of [[a[2] + 0.03, 1], [a[2] - 0.03, -1]]) L.near.face([[a[0], a[1] + 0.9, z], [b[0], b[1] + 0.9, z], [b[0], b[1] + 0.97, z], [a[0], a[1] + 0.97, z]], dark, { out: [0, 0, o] }); }; bars([-46, up + 0.17, 43.5], [-34.6, up + 0.17, 43.5]); bars([-34.5, up, 43.38], [-32.4, G + 0.15, 43.38]);
    const o = L.at(-34.1, 42.2), h = o.near; o.box(0, -0.6, 8, 1.2, -1.5, 5.1, rubble, { ...open, sides: i => i === 2 ? false : null }); o.face([[-4.1, 5.02, 0.16], [4.05, 5.02, 0.16], [4.05, 6.05, -1.15], [-4.1, 6.05, -1.15]], rubble, { flags: k.F.ROOF, out: [0, 1, 1] }); for (const t of SIDES) o.face([[t * 4, 5.05, 0], [t * 4, 5.05, -1.2], [t * 4, 6.02, -1.2]], rubble, { out: [t, 0, 0] }); topping(h, 0, 0.05, 8.1, 0.2, 4.9, 5.05); for (let i = 0; i < 15; i++) h.box((i - 7) * 0.55, 0.05, 0.2, 0.14, 4.72, 4.9, lime, open);
    h.open(-1.3, up, 0, 0.95, 1.55, red, { m: 0.12, proud: 0.05 }); h.open(2.8, G, 0, 1, 2.1, red, { rise: 0.3, m: 0.2, proud: 0.09 }); topping(h, 2.8, 0.1, 1.7, 0.24, 4.1, 4.24); h.box(2.8, 0.06, 0.5, 0.12, 4.24, 4.6, lime, plain); for (const t of SIDES) h.box(2.8 + t * 0.72, 0.08, 0.16, 0.16, 3.8, 4.1, lime, open);
    for (let i = 0; i < 11; i++) { const r = rect(-55 + i * 2, 47, 0.26, 0.26); L.near.prism(r, 1, 2.4, lime, open); L.near.spire(r, 2.4, 2.58, lime, { flags: PLAIN }); } // the stone posts of the bicycle stand
    for (const [x] of DORMERS) dormer(x, 41.35, 0, 3.6, 13.6, 15.6, 11.4, 2.2); for (const [x, w, n] of [[-64.6, 2.2, 1], [-56.7, 4.4, 2], [-47.6, 4.6, 2], [-38.8, 3.2, 1]]) flat(x, 41, 0, w, n);
  }

  // chimneys, where the scan shows them: x, z, width, depth, top, and for the pale ribbed ones the height of the ledge
  for (const [x, z, w, d, y, y1] of [[-54.4, 33.4, 1.7, 2.6, 18.7], [-50.9, 33.3, 2.4, 2.6, 18.5], [-54, 38.1, 2.3, 2.4, 18.6], [-45.6, 37.7, 1.8, 1.9, 18.5], [-73.5, 33.5, 1.5, 2.6, 18.6], [-73.8, 37.6, 2.3, 1.8, 18.6], [-78.2, 40.5, 2.6, 1.4, 19.2, 15.6], [-78.6, 76.3, 2.6, 1.5, 19.2],
    [-70.2, 78.7, 1.6, 2.6, 18.5], [-55.9, 78, 1.8, 2.6, 19], [-52.4, 79.2, 1.3, 1.8, 18.4], [-55.2, 83.6, 1.8, 2.6, 18.5], [-37.8, 78, 1.8, 2, 18.6], [-37.6, 82.9, 2.2, 2.4, 18.6]]) shaft(L, x, z, w, d, 12, y, y1);
  shaft(L, -78.2, 85.9, 2.7, 1.5, -1.5, 18.9); stack(L, -36.7, 34.8, 1.7, 2.7, 12, 17, 20.3, 2, 3); L.box(-68, 82.4, 6.4, 3.2, 14, 18.3, rubble, { plain: true, roof: lead }); L.near.band(rect(-68, 82.4, 6.4, 3.2), 18.15, 0.2, 0.12, cope);
  dormer(-62.9, 86.55, 0, 3.6, 13.3, 15.4, 11.2);

  { // the south gable's side to High Street: a flat parapet, a canted oriel by the inner corner, a lower gabled wing
    const f = L.at(-33.3, 29.8, 180), m = f.near, g = L.at(-39.65, 28.6, 180), q = g.near; f.wall([-3.32, 0], [3.3, 0], -1.5, 12.9, rubble, plain); f.wall([-3.32, -0.25], [-3.32, 0], -1.5, 12.9, rubble, plain); topping(m, 0, -0.2, 6.8, 0.6, 12.9, 13.06); f.box(-2.735, 0.04, 1.23, 0.2, -1.5, 12.7, lime, plain);
    bay(f, 1.7, 1.3, 0.7, 0.6, 7.2, 10.8, lime, null, [8.1], 1.75); lights(m.at(0, 0.7), 1.7, 8.1, 1.15, 1.75); for (const [x, y, w, h] of [[1.7, 11.3, 1.3, 1.15], [-0.7, 11.3, 1.3, 1.15], [-0.7, 8.5, 1.3, 1.6], [-0.7, 5.4, 1.3, 1.6], [1.7, 4.4, 2, 1.6], [-0.7, 2.4, 1.3, 1.6], [1.7, 1.9, 2, 1.6]]) lights(m, x, y, w, h);
    m.box(-1.72, 0.1, 0.13, 0.13, 1.4, 12.1, lead, open); m.box(-1.72, 0.14, 0.36, 0.26, 12.05, 12.4, lead, plain); // a downpipe
    g.box(0, -0.9, 6.7, 1.8, -1.5, 12.3, rubble, open); g.at(0, -2.55, 90).gable(0, 0, 5.1, 6.7, 12.3, 3.2, rubble, { ov: 0, ends: false }); gable(g, 6.8, [12.2, 12.2], 0, 15.7); q.open(-0.5, 12.3, 0, 0.5, 1.3, pane, { m: 0.16, proud: 0.08 }); q.box(0, 0.05, 6.7, 0.14, 11.45, 11.6, cope, plain); for (const y of [2.4, 5.5, 8.6]) lights(q, 0.5, y, 2.2, 1.7);
  }
  { // the west end of the High Street range again, without the scan's spike: the slope to the court, its wall, a long flat dormer
    const P = { A: [-82, 17.82, 36.05], B: [-41.2, 17.4, 35.5], C: [-61.6, 15.05, 38.35], D: [-62.7, 13.45, 40.1], E: [-61.4, 12.5, 41.25], G: [-82, 12.5, 41.25] };
    for (const p of ['ABC', 'ACDG', 'DEG']) L.face([...p].map(c => P[c]), rubble, { flags: k.F.ROOF, out: [0, 1, 1] }); L.wall([-82, 41.05], [-61.4, 41.05], 5.2, 12.5, court, { foot: 1.6, low: 5.1 }); topping(L.near, -71.7, 41.13, 20.6, 0.26, 12.24, 12.5); L.near.box(-61.35, 41.12, 0.14, 0.16, 5.4, 12.2, lead, open); flat(-72.6, 41.35, 0, 7.8, 3, 15.2, 1.3);
  }
  { // ---- Berkeley's corner of High and Elm Street: a coped gable with a quatrefoil under its point, a canted bay of two storeys over
    // a ground storey that stands forward, with a deep pointed window and the door
    const g = L.at(-82.32, 35.7, 270), m = g.near; gable(g, 11, [13.1, 13.1], 0, 18); const disc = (x, y, r, z, s, n) => m.face(Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * Math.PI; return [x + Math.sin(a) * r, y + Math.cos(a) * r, z]; }), s, { out: [0, 0, 1] });
    disc(0, 15, 0.68, 0.06, lime, 16); for (const u of SIDES) for (const v of SIDES) disc(u * 0.22, 15 + v * 0.22, 0.21, 0.1, dark, 8); lights(m, 0, 11.45, 3.5, 1.3); m.box(0, 0.04, 10.9, 0.12, 12.92, 13.06, cope, plain);
    bay(g, 0.07, 2.9, 0.8, 1.05, 5.1, 11.1, lime, null, [5.6, 8.35], 1.5); for (const y of [5.6, 8.35]) for (const t of SIDES) lights(m.at(0, 0.8), 0.07 + t * 0.7, y, 1.15, 1.5);
    g.arches([-5.5, 0.45], [-1.2, 0.45], -1.5, 4.7, rubble, { w: 2.5, spring: 3.95, rise: 1.75, depth: 0.45, back: false, trim: lime }); g.arches([-1.2, 0.45], [4.3, 0.45], -1.5, 4.7, rubble, { w: 1.7, spring: 4.5, rise: 0.5, depth: 0.45, back: false, trim: lime }); ledge(g, -5.5, 4.3, 0.5, 4.7, 0.4);
    g.open(-3.35, 1.95, 0.02, 2.13, 2.05, trac, { rise: 1.55, m: 0.12, proud: 0.05 }); m.box(-3.35, 0.2, 2.5, 0.4, -1.5, 1.84, lime, { plain: true, roof: lime }); g.open(1.55, 1.38, 0.02, 1.7, 2.1, oak, { rise: 0.48, m: 0, proud: 0.03 }); m.box(1.55, 0.5, 2.3, 1, -1.5, 1.38, slab, { plain: true, roof: slab });
    prop(g, -5.07, 0.86, 0.95, 5.3, 0.6); const c = r => ngon(4.95, 0.1, r, 8); g.prism(c(0.86), -1.5, 5.3, rubble, open); g.loft(c(0.86), 5.3, c(0.66), 5.75, cope, { flags: PLAIN }); g.prism(c(0.66), 5.75, 13.3, lime, open); g.loft(c(0.66), 13.05, c(0.86), 13.3, lime, { flags: PLAIN }); g.prism(c(0.86), 13.3, 13.6, lime, { ...plain, roof: cope }); g.loft(c(0.8), 13.6, c(0.12), 14.3, cope, { flags: PLAIN });
    // round the corner: the flat end of the wall with a small window, and the great chimney whose breast comes down to the pavement
    const f = L.at(-79.6, 30.16, 180), n = f.near; f.wall([-2.75, 0], [2.72, 0], -1.5, 13.05, rubble, plain); f.wall([-2.75, -0.4], [-2.75, 0], -1.5, 13.05, rubble, plain); f.box(1.36, -0.25, 2.72, 0.6, 12.8, 13.6, lime, plain); topping(n, 1.36, -0.25, 2.86, 0.76, 13.6, 13.76); n.box(1.36, 0.03, 2.72, 0.14, 11.5, 11.64, cope, plain); lights(n, 1.15, 11.9, 1.3, 1.15); lights(n, 0.8, 3.1, 0.9, 1.3);
    shaft(f, -1.35, -0.1, 2.6, 1.35, -1.5, 19, 15.9); f.box(-1.35, 0, 2.9, 1.5, -1.5, 5.5, rubble, open); f.loft(rect(-1.35, 0, 2.9, 1.5), 5.5, rect(-1.35, -0.1, 2.6, 1.35), 5.85, cope, { flags: PLAIN }); dormer(-74.6, 30.15, 180, 3.5, 13.5, 15.8, 11);
  }
  { // the dining hall along Elm Street: great pointed windows between buttresses, a square bay in the middle, a gateway at either end
    const g = L.at(-82.15, 56.85, 270), m = g.near, T = 10.55;
    for (const [a, b, y] of [[-15.65, -14.06, -1.5], [-14.06, -10.9, 4.9], [-10.9, 10.9, -1.5], [10.9, 15.36, 4.9], [15.36, 18.75, -1.5]]) g.wall([a, 0], [b, 0], y, T, rubble, plain); g.wall([18.75, 0], [18.75, -0.5], -1.5, T, rubble, plain); topping(m, 1.55, -0.14, 34.5, 0.56, T, T + 0.16);
    for (const [a, b] of [[-10.9, 10.9], [15.36, 18.75]]) m.box((a + b) / 2, 0.03, b - a, 0.14, 2.7, 2.86, cope, plain);
    for (const [a, b] of [[-14.06, -10.9], [10.9, 15.36]]) { g.arches([a, 0.55], [b, 0.55], -1.5, 4.95, rubble, { w: 2.75, spring: 5.25, rise: 1, depth: 0.85, back: false, trim: lime }); g.wall([a, 0], [a, 0.55], -1.5, 4.95, rubble, plain); g.wall([b, 0.55], [b, 0], -1.5, 4.95, rubble, plain); ledge(g, a, b, 0.58, 4.95, 0.55); lights(m, (a + b) / 2, 6.1, 2.2, 1.7); }
    for (const u of [-9.25, -4.65, 5.15, 9.25]) g.open(u, 3.3, 0, 2.13, 4.9, trac, { rise: 1.75, m: 0.24, proud: 0.1 }); for (const u of [-6.95, 7.2]) buttress(g, u, 0.9, [[4.2, 0.95], [7.6, 0.6]]);
    g.box(0.8, 0.55, 4.3, 1.1, -1.5, 10.5, rubble, { plain: true, roof: lead, sides: i => i === 2 ? false : null }); m.band(rect(0.8, 0.45, 4.3, 1.3), 10.3, 0.2, 0.1, cope, { slope: 0.05 }); g.open(0.8, 3.2, 1.1, 2.6, 5.3, trac, { rise: 2, m: 0.26, proud: 0.1 }); m.box(0.8, 1.1, 4.4, 0.16, 2.7, 2.86, cope, plain); for (const t of SIDES) buttress(g.at(0.8 + t * 1.98, 1.1), 0, 0.62, [[4.2, 0.6], [7.6, 0.36]]);
    gable(L.at(-81.78, 81.1, 270), 10.7, [12.74, 12.3], -0.2, 17.3, null); // the coping of the next gable
    // the slender lead spire on its roof, with a vane
    const c = r => ngon(-75.15, 58.4, r, 8), s = L.at(-75.15, 58.4), n = s.near; L.prism(c(1), 12.4, 14.4, lead, open); L.near.band(c(1), 14.2, 0.24, 0.12, lead); L.cap(c(1), 14.4, lead); L.prism(c(0.76), 14.4, 16.7, lead, open); for (let i = 0; i < 8; i++) n.at(0, 0, i * 45).face([[-0.2, 14.8, 0.72], [0.2, 14.8, 0.72], [0.2, 16, 0.72], [0, 16.35, 0.72], [-0.2, 16, 0.72]], dark, { out: [0, 0, 1] });
    L.near.band(c(0.76), 16.6, 0.22, 0.14, lead); L.loft(c(0.82), 16.8, c(0.36), 19, lead, { flags: PLAIN }); L.loft(c(0.36), 19, c(0.06), 23.1, lead, { flags: PLAIN }); n.ball(0, 0, 23.15, 0.16, lead, { n: 8, m: 4 }); n.box(0, 0, 0.06, 0.06, 23.1, 24.7, dark, open); n.box(0.12, 0, 0.75, 0.04, 23.95, 24.02, dark, plain); n.face([[0.05, 24.15, 0], [0.5, 24.1, 0], [0.42, 24.5, 0], [0.05, 24.55, 0]], dark, { out: [0, 0, 1] }); n.face([[0.05, 24.15, 0], [0.5, 24.1, 0], [0.42, 24.5, 0], [0.05, 24.55, 0]], dark, { out: [0, 0, -1] });
  }
  { // its side to the court: tall square-headed windows between shallow buttresses, under battlements
    const g = L.at(-60.35, 56.7, 90); g.box(0, -2.85, 21.6, 5.7, -1.5, 7.6, rubble, { plain: true, roof: lead, sides: i => i === 2 ? false : null }); g.near.parapet(rect(0, -2.85, 21.6, 5.7), 7.6, 0.3, rubble, { th: 0.32, crenel: 1.35, merlon: 0.45 }); g.near.band(rect(0, -2.85, 21.6, 5.7), 7.05, 0.16, 0.1, cope, { slope: 0.06 });
    for (let i = -2; i <= 2; i++) { g.open(i * 4.2, 2.6, 0, 2.2, 3.9, tall, { m: 0.2, proud: 0.1 }); for (const y of [3.85, 5.15]) g.near.box(i * 4.2, 0.09, 2.2, 0.1, y, y + 0.13, lime, plain); } for (let i = -2; i < 4; i++) prop(g, Math.max(-10.45, Math.min(10.45, (i - 0.5) * 4.2)), 0.7, 0.45, 5.9, 0.55);
  }

  // ---- Berkeley's two courts, off photographs of 2008 to 2026. Their walks are grey flagstones, their planting beds bark
  { const G = (x, z) => k.ground(...[L.pt([x, 0, z])].flatMap(p => [p[0], p[2]])), flat1 = c => of({ wall: c, trim: c, roof: c, mat: 'plain', roofMat: 'plain' }), FLAG = '#98a2ab', BARK = '#7d6a58', n = L.near;
    const iron = flat1('#3b3a38'), teak = flat1('#a08d74'), yew = flat1('#4f7345'), leaf = flat1('#6f9a58'), rose = flat1('#c23a34'), ivory = flat1('#efe8d4'), clay = of({ wall: '#96705c', trim: LIME });
    const light = of({ wall: LIME, mat: 'plain' }, { type: 'arched', w: 1, h: 2, sp: 9, sill: 1 }), entry = of({ wall: LIME, doorCol: '#5a3a2c', mat: 'plain' }, { type: 'door' });
    const clip = (f, x, z, w, d, y0, y1) => { const r = rect(x, z, w, d); f.loft(r, y0, offset(r, -0.06), y1 - 0.18, yew, { flags: PLAIN }); f.loft(offset(r, -0.06), y1 - 0.18, offset(r, -0.24), y1, yew, { flags: PLAIN, top: true }); }; // a clipped hedge
    const bench = (x, z, deg) => { const f = n.at(x, z, deg, G(x, z)); f.box(0, 0, 1.8, 0.46, 0.4, 0.46, teak, plain); for (const y of [0.55, 0.69, 0.83]) f.box(0, -0.24, 1.7, 0.04, y, y + 0.1, teak, plain); for (const t of SIDES) { f.box(t * 0.86, -0.24, 0.07, 0.07, 0, 0.98, teak, plain); f.box(t * 0.86, 0.2, 0.07, 0.07, 0, 0.64, teak, open); f.box(t * 0.86, 0, 0.08, 0.5, 0.64, 0.69, teak, plain); } };
    const post = (x, z) => { const y = G(x, z), r = rect(x, z, 0.26, 0.26); n.prism(r, y - 0.4, y + 0.72, lime, open); n.spire(r, y + 0.72, y + 0.9, lime, { flags: PLAIN }); };
    const stair = (f, y0) => { const m = f.near; f.box(0, 0.1, 2.5, 0.36, -1.5, 11.6, rubble, { ...open, sides: i => i === 2 ? false : null }); topping(m, 0, 0.1, 2.6, 0.46, 11.6, 11.78); // a stair behind tall lights, its arched door at the foot
      f.open(0, y0, 0.28, 1.15, 2.25, entry, { rise: 0.45, m: 0.22, proud: 0.1 }); m.box(0, 0.33, 1.9, 0.14, y0 + 2.75, y0 + 2.92, cope, plain); f.box(0, 0.3, 1.5, 0.08, y0 + 3.15, 11.1, lime, plain);
      for (const x of [-0.36, 0.36]) for (const y of [y0 + 3.4, y0 + 5.15, y0 + 7.1]) f.open(x, y, 0.34, 0.5, 1.45, light, { rise: 0.25, m: 0.05, proud: 0.03 }); };
    const blank = (f, y0) => { f.box(0, 0.02, 2.7, 0.2, -1.5, y0 + 3, rubble, { ...open, sides: i => i === 2 ? false : null }); topping(f.near, 0, 0.02, 2.7, 0.24, y0 + 2.95, y0 + 3.05); lights(f.near, 0, y0 + 0.95, 2, 1.6); }; // a window where the measured wall puts a door that is not there

    // the south court: a broad bed along the wall to the lawn, full of tulips in the college's red and white, and benches with their backs to it
    const edge = [[52.8, -30], [55, -30.5], [58, -29.8], [61, -28.5], [64, -27.2], [66.5, -26.2], [68.6, -25.2]], at = z => { const i = Math.max(1, edge.findIndex(e => e[0] >= z)), [a, p] = edge[i - 1], [b, q] = edge[i]; return p + (q - p) * (z - a) / (b - a); };
    for (const r of [[-57.3, 60, 6.2, 30], [-41.2, 73, 38.4, 3.9], [-42, 45.3, 37, 3.6], [-27.05, 60.8, 10.3, 28]]) L.pave(rect(...r), FLAG);
    L.pave([...edge.map(([z, x]) => [x, z]), [-22, 68.6], [-22, 52.8]], BARK);
    L.near.sheet(Array.from({ length: 16 }, (_, i) => { const z = 53.3 + i, w = at(Math.min(z, 68.5)); return Array.from({ length: 9 }, (_, j) => { const rim = !i || i === 15 || !j || j === 8, x = -22.35 + (w + 0.95 + 22.35) * j / 8; return [x, G(x, z) + (rim ? -0.12 : 0.2 + 0.05 * Math.sin(x * 2.3 + z * 3.1)), z]; }); }), leaf, { flags: PLAIN | k.F.ROUND });
    for (let i = 0; i < 260; i++) { const z = 54 + (i * 0.61803 % 1) * 13.6, w = at(z) + 1.2, x = -22.7 + (w + 22.7) * (i * 0.75488 % 1), y = G(x, z) + 0.24; n.lathe(x, z, [[0.12, y - 0.12], [0.015, y + 0.2]], leaf, { n: 4 }); n.lathe(x, z, [[0.035, y + 0.17], [0.058, y + 0.24], [0.04, y + 0.32]], i % 5 < 3 ? rose : ivory, { n: 5, soft: true }); }
    for (const [z, a] of [[59.4, 293], [63, 293], [66.4, 293]]) bench(at(z) + 0.45, z, a);
    { const y = G(-26, 52.7), run = (x0, x1) => { L.box((x0 + x1) / 2, 52.7, x1 - x0, 0.3, y - 0.4, y + 0.16, lime, plain); for (const [a, b] of [[0.24, 0.28], [1.08, 1.14]]) n.box((x0 + x1) / 2, 52.7, x1 - x0, 0.05, y + a, y + b, iron, plain); const c = Math.round((x1 - x0) / 0.2); for (let i = 0; i <= c; i++) { const p = i % 8 ? 0.024 : 0.055; n.box(x0 + i * (x1 - x0) / c, 52.7, p, p, y + 0.16, y + 1.1, iron, open); } }; run(-27.6, -22.4); } // the railing on its stone curb inside the gate
    { const g = L.at(-60.35, 56.7, 90); for (let i = -2; i <= 2; i++) { const x = i * 4.2, m = g.near; g.box(x, 0.06, 2.75, 0.14, 2.35, 6.85, lime, plain); for (let j = 0; j < 4; j++) for (const [y, h, rise] of [[2.55, 1.95, 0], [4.7, 1.85, 0.3]]) m.open(x + (j - 1.5) * 0.61, y, 0.13, 0.47, h, light, { rise, m: 0.03, proud: 0.03 }); }
      for (let i = -2; i < 2; i++) for (const t of SIDES) g.box((i + 0.5) * 4.2 + t * 0.54, 0.03, 0.36, 0.08, 1.4, 6.4, clay, plain); } // the hall's windows, four lights under cusped heads, and brick beside its buttresses
    stair(L.at(-45, 74.98, 180), 1.65); blank(L.at(-41.55, 75, 180), 1.65);

    // the north court: hedges under the walls, stone posts along the lawn, the stair in the corner and the tyre that hangs from the big oak
    for (const r of [[27.7, 62, 4.6, 25], [44.3, 60, 4, 29], [36, 72.8, 21, 3.4], [33.6, 50, 25, 4.2], [43.3, 45.5, 5.8, 8]]) L.pave(rect(...r), FLAG);
    clip(L, 22.95, 63.2, 1.3, 19.4, 0.4, 2.65); clip(L, 35.4, 73.75, 15.6, 0.9, 1, 3.1);
    for (let i = 0; i < 6; i++) { post(30.6 + i * 2.05, 70.9); post(31.6 + i * 2.05, 52.4); } n.box(35.7, 70.9, 10.3, 0.05, G(35, 70.9) + 0.5, G(35, 70.9) + 0.55, iron, plain); n.box(36.7, 52.4, 10.3, 0.05, G(36, 52.4) + 0.5, G(36, 52.4) + 0.55, iron, plain);
    stair(L.at(46.93, 71.9, 270), 1.5); blank(L.at(37.5, 74.27, 180), 1.55);
    { const x = 36.4, z = 64.6, y = G(x, z), t = n.at(x, z, 35, y + 0.95), R = 0.36, r = 0.13; L.pave(ngon(x, z, 1.5, 12), BARK); n.box(x, z, 0.03, 0.03, y + 1.42, y + 12.5, iron, open);
      t.sheet(Array.from({ length: 17 }, (_, i) => Array.from({ length: 9 }, (_, j) => { const a = i / 16 * 2 * Math.PI, b = j / 8 * 2 * Math.PI, q = R + r * Math.cos(b); return [Math.cos(a) * q, Math.sin(a) * q, r * Math.sin(b)]; })), iron, { flags: PLAIN | k.F.ROUND, out: [0, 0, 0] }); }
  }

  k.home(-34, 56); campusGate(k);

  // ---- William L. Harkness Hall: the battlemented corner tower, a tall bay of five lights to Sterling, a crested oriel to the lawn
  k.home(49, -16); const T = rect(22.75, 118.75, 10.1, 13.3); L.prism(T, -1.5, 16.4, grey, { plain: true, roof: lead }); L.band(T, 15.95, 0.45, 0.3, lime); L.parapet(offset(T, 0.3), 16.4, 1, grey, { th: 0.45, crenel: 1.5, merlon: 0.7 }); L.spire(offset(T, -1), 16.5, 20.8, lead);
  const side = (x, z, deg, w) => { const f = L.at(x, z, deg), n = Math.round(w / 0.95); for (let i = 0; i < n; i++) f.near.box((i + 0.5) * w / n - w / 2, 0.13, 0.32, 0.26, 15.5, 16, lime, open); f.near.box(0, 0.03, w, 0.12, 3.1, 3.3, cope, { plain: true, roof: cope }); return f; }; // corbels under the parapet, a string course
  const W = side(22.75, 112.1, 180, 10.1), O = side(17.7, 118.75, 270, 13.3); side(22.75, 125.4, 0, 10.1); side(27.8, 118.75, 90, 13.3);
  for (const [f, x] of [[W, -4.5], [W, 4.5], [O, -6.1], [O, 6.1]]) f.buttress(x, 0, -1.5, 15.4, 1.15, 0.8, grey, { steps: [[3.4, 0.8], [10.4, 0.6], [15.4, 0.38]] });
  W.box(0, 0.35, 3.7, 0.7, -1.5, 10, grey, { plain: true, sides: i => i ? null : false }); W.wall([-1.85, 0.7], [1.85, 0.7], -1.5, 10, five, { bays: 1, foot: 0 }); W.box(0, 0.5, 4.7, 1, 10, 10.5, lime, plain); W.cap(rect(0, 0.5, 4.7, 1), 10, lime, { up: false }); W.near.parapet(rect(0, 0.5, 4.7, 1), 10.5, 0.3, lime, { th: 0.25, crenel: 0.62, merlon: 0.3 });
  lights(W, 0, 11.8, 3.05, 1.5); for (const x of [-2.7, 0.1, 2.9]) { W.near.box(x, 0.09, 0.6, 0.18, 14.3, 14.9, lime, plain); W.near.loft(rect(x, 0.09, 0.14, 0.12), 13.75, rect(x, 0.09, 0.6, 0.18), 14.3, lime, { flags: PLAIN }); } // three shields
  O.box(-1.2, 0.2, 3.1, 0.4, -1.5, 9.1, grey, plain); bay(O, -1.2, 2.3, 0.85, 0.55, 9.6, 14.6, grey, null, [10.1], 3.9); O.open(-1.2, 10.1, 0.85, 1.95, 3.9, tall, { m: 0.12, proud: 0.06 }); for (let i = -3; i <= 3; i++) O.near.box(-1.2 + i * 0.36, 0.78, 0.24, 0.2, 14.6, 15.05 + (i % 2 ? 0 : 0.25), cope, plain);
  // the ranges: a stepped buttress with a gabled head between every two windows
  for (const [x, z, deg, n] of [[20.1, 139.36, 270, 7], [42.95, 112.1, 180, 8]]) { const f = L.at(x, z, deg); for (let i = 0; i <= n; i++) buttress(f, (i - n / 2) * 3.6, 0.72, [[3.4, 0.95], [7.9, 0.6]], grey); }
  for (const [x, z, deg] of LUCARNES) { const f = L.at(x, z, deg).at(0, 0.55), m = f.near; f.box(0, -0.9, 1.25, 1.8, 11.9, 13.5, grey, open); f.at(0, -0.9, 90).gable(0, 0, 1.8, 1.25, 13.5, 0.95, lead, { ov: 0.1, ends: grey }); m.open(0, 12.45, 0, 0.6, 1.15, pane, { rise: 0.35, m: 0.1, proud: 0.05 }); m.box(0, -0.1, 0.16, 0.16, 14.4, 14.85, lime, plain); } // little stone dormers behind the parapet
  { // the end block at College Street: a coped gable with a finial over a canted bay
    const g = L.at(16.02, 159.3, 270), m = g.near; gable(g, 12.4, [10, 10.2], 0, 19, grey); g.pinnacle(0, -0.25, 19.4, 0.34, 2.3, cope); m.box(0, 0.03, 11.6, 0.16, 4, 4.3, cope, { plain: true, roof: cope }); lights(m, 0, 0.7, 2.15, 2.3); for (const x of [-3.3, 3.3]) m.open(x, 0.9, 0, 0.6, 2, pane, { m: 0.16, proud: 0.08 });
    bay(g, 0, 2.5, 0.95, 0.95, 4.9, 12.4, grey, null, [5.7], 5.6); g.open(0, 5.7, 0.95, 1.9, 5.6, tall, { m: 0.12, proud: 0.06 }); lights(m, 0, 13.4, 1.9, 1.7); for (const t of SIDES) buttress(g, t * 5.5, 1.15, [[4.2, 1], [8.6, 0.7], [10.6, 0.4]], grey);
    for (const [z, deg] of [[165.69, 0], [152.95, 180]]) { const f = L.at(18.36, z, deg), o = { plain: true, roof: cope }; f.box(0, -0.3, 4.1, 0.6, 9.35, 11.4, grey, o); for (const i of [-1, 0, 1]) f.box(i * 1.6, -0.3, 0.9, 0.6, 11.4, 12, grey, o); f.near.box(0, 0.02, 4.1, 0.14, 9.3, 9.5, cope, plain); f.near.cap(rect(0, -0.25, 4.1, 0.65), 9.3, cope, { up: false }); } // battlements round its corners
  }

  // ---- Sprague Hall is the measured building in brick, under a limestone cornice and a parapet; before its front on College Street, broad
  // steps, and the long low stone that bears its name
  k.home(76, -20); { const r = offset([[38.39, 166.97], [39.29, 166.97], [39.28, 168.18], [58.49, 168.19], [58.51, 126.74], [52.43, 126.75], [52.43, 124.96], [51.11, 124.96], [51.11, 126.16], [41.46, 126.19], [41.46, 127.33], [38.39, 127.33]], 0.07);
    const c = [[38.38, 166.6], [38.38, 166.97], [39.29, 166.97], [39.28, 168.18]]; c.slice(1).forEach((b, i) => L.wall(c[i], b, -1.5, 13, brick, { plain: true, foot: -0.3 })); L.cap([...c.slice(1), [44.9, 167.4], [39.7, 167.5], [39.7, 163.5], [39.3, 159.9]], 13.58, brick); // the corner by Harkness Hall
    L.parapet(r, 12.4, 2.2, brick); L.near.band(r, 14.4, 0.2, 0.09, white); L.near.band(r, 12, 0.5, 0.1, white); L.band(r, 12.5, 0.42, 0.42, white, { slope: 0.2 }); }
  { const f = L.at(48.95, 168.2, 0, -0.95), m = f.near, sill = 0.6; for (let i = 0; i < 4; i++) f.box(0, 1.6 - i * 0.18, 17.5 - i * 0.72, 3.6 - i * 0.36, -1, 0.15 + i * 0.15, slab, { plain: true, roof: slab });
    for (const t of SIDES) { m.box(t * 4.3, 0.09, 0.86, 0.16, sill + 1.2, sill + 2.35, white, plain); m.open(t * 4.3, sill + 1.32, 0.17, 0.6, 0.8, pane, { m: 0.02, proud: 0.03 }); for (const q of SIDES) m.face([[t * 4.3 + q * 0.5, sill + 2.35, 0.2], [t * 4.3 + q * 0.12, sill + 2.35, 0.2], [t * 4.3 + q * 0.12, sill + 2.62, 0.2]], white, { out: [0, 0, 1] }); } // the notice boards under their broken pediments
    f.box(-9.25, 2.55, 3.9, 0.36, -0.6, 0.72, slab, { plain: true, roof: slab }); f.box(-9.25, 2.55, 3.8, 0.3, 0.72, 1.74, lime, { plain: true, roof: lime });
    const pen = (str, x, y, h, w) => [...str].forEach((c, i) => PEN[c]?.split(' ').forEach(l => { for (let j = 0; j + 3 < l.length; j += 2) { const [p, q] = [j, j + 2].map(o => [x + i * w + l[o] * w * 0.17, y + l[o + 1] * h / 6]), d = 0.05 * h / Math.hypot(q[0] - p[0], q[1] - p[1]), u = (p[1] - q[1]) * d, v = (q[0] - p[0]) * d; m.face([[p[0] - u, p[1] - v, 2.73], [q[0] - u, q[1] - v, 2.73], [q[0] + u, q[1] + v, 2.73], [p[0] + u, p[1] + v, 2.73]], deep, { out: [0, 0, 1] }); } }));
    pen('SPRAGUE HALL', -10.75, 1.28, 0.22, 0.25); pen('YALE SCHOOL OF MUSIC', -10.72, 0.98, 0.12, 0.148);
  }
}
