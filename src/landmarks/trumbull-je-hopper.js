// Three residential colleges by James Gamble Rogers (1925-33): Trumbull on Elm Street, Jonathan Edwards south of the Quadrangle, and
// Hopper (once Calhoun) at the corner of Elm and College. All three show the streets granite and limestone, and their own courts brick.
// The measured walls and roofs stay; brick is hung before them in the courts, and gables, oriels, halls, gates and chimneys are added.
// Beside them, on Park Street: the front and the white steeple of Saint Thomas More.
import { headAt, ngon, offset, rect } from '../landmark-kit.js';
import { BLINDS, COURTS, DORMERS } from './college-roofs.js';
import { archRing, block, brickStack, chimney, copper, doorway, dormers, gardenWall, gatehouse, gateway, gold, grille, iron, ironGate, lantern, onLand, oriel, place, portal, roundel, shield, skin } from './college-parts.js';
import { trumbullStreet } from './elm-trumbull.js';
import { edwardsWalkGate, trumbullNameGate, trumbullTGate } from './college-gates.js';
import { ROOF, courts } from './trumbull-courts.js';
import { BOXES, BRICK_STACKS, drawnHere, hopperCourt } from './hopper-court.js';

const TR = [-148.21, -22.72, -29.02], JE = [-254.75, 174.77, -28.82], HP = [13.31, 56.13, -28.68], SM = [-430.22, -32.71, -30.33];
const T0 = { wall: '#ab9779', roof: ROOF, trim: '#cfc2a6', doorCol: '#8a5631' }, J0 = { wall: '#a99478', roof: '#7a807d', trim: '#cbbea2', doorCol: '#96592f' }, H0 = { wall: '#b69e74', roof: '#78828a', trim: '#d5c8a8', doorCol: '#96592f' }; // graduated grey-green slate; grey-green slate; blue-grey slate
export const name = 'Trumbull, Jonathan Edwards and Hopper';
export const styles = {
  r3634728: ['gothic', T0], m6345: ['gothic', { ...T0, crenel: 0, win: { type: 'none' } }], w363808899: ['gothic', J0], w981830404: ['brickGothic', {}], r2840328: ['gothic', H0], m6338: ['brickGothic', { wall: '#9c5743', base: null }],
  w215319809: ['georgian', {}], w39360789: ['georgian', { wall: '#a2674f', win: { w: 1.2, h: 1.8, sp: 2.9 } }], w215319808: ['brickGothic', { wall: '#a2644c' }], w224973107: ['georgian', { win: { type: 'shutter' }, shut: '#2f4a3c' }], r5463450: ['georgian', { wall: '#a05e49' }], m6324: ['georgian', { wall: '#a05e49' }],
};
// where the scan went astray: a roof of Trumbull's that ran up to a spike; boxes on the roofs of Edwards and Hopper that are gables
const hole = (F, x, z, a = 0.13, b = a) => place(...F)([[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]]);
export const cuts = [hole(TR, 43.51, 11.63), hole(JE, -49.4, 15.8), hole(JE, -51.7, 16.6), hole(JE, -16.4, -30.07), hole(JE, -18.4, -30.6), hole(JE, 41.4, -28.3, 0.4, 1.8), hole(JE, 41.5, -20.4), hole(JE, -40.74, -32.45, 0.3, 0.3), hole(HP, 19.4, 4.5), hole(HP, 19.3, 8.8), ...BOXES.map(b => hole(HP, ...b))];

// [x, z, top] of the chimneys, in each college's own frame
const TRUMBULL = [[-49.5, -17.5, 17.6], [-46.88, -8.7, 17.3], [-49.8, 15.4, 17.6], [-41.62, 15.4, 17.6], [-21.6, -16.9, 20.3], [-24, -8.8, 20.2], [-29.7, 16.2, 21], [-21.5, 15.6, 20.3], [26.2, -6.9, 21.2], [25.6, -1.9, 20.6], [30.5, -3.5, 20.3], [26.3, 6.8, 20.6], [24.3, 12.5, 20.4], [22.7, 17, 20.4], [30.6, 17, 20.6], [-16.4, 11.1, 13.4], [17.28, 11.9, 13.4], [43, 15.6, 18], [50.4, 13.8, 18.8], [48.7, 4.7, 16.9]];
const EDWARDS = [[-47, -22.9, 18.8], [-46.8, -14, 18.8], [-46.3, -2.7, 18.8], [-46.9, 6.6, 18.8], [-46.8, 19.2, 18.8], [-47, 27.2, 18.8], [43, -31.4, 19], [46.5, -31, 19], [43.3, -22.4, 19], [47, -22.2, 19], [44.4, -8.2, 19], [46.5, -0.8, 18.6], [49.4, -34.6, 18], [37.8, 4.5, 16], [30.4, 0.4, 14], [-37.7, -34.8, 14.8], [-26.4, -33, 15.2], [-22.8, -30.5, 14.8], [18.4, -30.9, 13.2], [31.4, -30.1, 13.2]];
const HOPPER = [[-21.1, -28.9, 23], [-24, -24.6, 23], [-19.5, -23, 23], [-25.5, -14.7, 22.4], [-21.4, -13.5, 21.2], [-23.8, -5.4, 21.2], [-25.2, 4.5, 21.2], [-20.7, 4.4, 21.2], [-23.2, 12.5, 20.5], [-26, 17.5, 20.1], [-7.6, -27.2, 21], [-11.5, -24.5, 21], [1.8, -27.3, 21], [2, -22.9, 21], [9, -28.4, 20]], PALE = [[23.2, -19.66, 18.8], [22.9, -13.8, 18.8], [21, -4.8, 18.8], [20.1, 8.2, 18.6], [22.9, 9.1, 18.6], [22.3, 18.4, 18.8], [24.4, 26.4, 18.8], [20.9, 28.6, 18.8], [15.8, 27.4, 20.9], [6.3, 26.4, 20.9], [-28.6, 26.1, 16.8], [1.2, 22.4, 16.8], [-0.2, 27.3, 16.8]], BRICK = [[-23.6, 24.2, 16.8], [-16, 25.7, 16.8], [-6.1, 24.8, 16.8]];

// [x, z, crown, half width] of the ways through the buildings, where they come out at a wall hung with brick
const GATES = { trumbull: [[-30.73, 11.41, 3.59], [39.47, 14.59, 3.13, 0.8], [21.4, 6.05, 3.3, 1.72], [31, 7.66, 3.2]], edwards: [[-41.78, 15.5, 2.96], [-40.29, -31.9, 3.01]], hopper: [[-15.61, -21.49, 3.52]] };

export function build(k) {
  const F = k.F, plain = { plain: true }, st = (o, win, w = {}) => k.style('gothic', { ...H0, base: null, crenel: 0, cornice: null, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none', ...w } });
  const tudor = st({ glass: '#48525f' }, 'tudor'), leaded = st({ glass: '#48525f' }, 'arched'), panel = st({ doorCol: '#a3977c' }, 'door'), oaken = st({ doorCol: '#b06f38' }, 'door'), dark = iron(k), hedge = st({ wall: '#617a45', mat: 'plain' });
  const lime = st({ wall: '#cfc2a4', mat: 'ashlar' }), sooty = st({ wall: '#8f8672', mat: 'ashlar', trim: '#a39a85' }), white = st({ wall: '#e9e3d4', mat: 'plain', trim: '#e9e3d4', roof: '#e9e3d4', doorCol: '#8b8f90' }, 'louvre'), [TG, JG, SH] = [T0, J0, H0].map(o => st(o));
  const court = o => k.style('brickGothic', { trim: '#d0c3a8', base: null, crenel: 0, doorCol: '#a5673a', ...o }), TB = court({ wall: '#b68c69', roof: T0.roof }), JB = court({ wall: '#a05e49', roof: J0.roof }), JD = court({ wall: '#96584a', roof: J0.roof }), HB = court({ wall: '#a66d53', roof: H0.roof }); // each college's court brick
  const low = { floorH: 2.6, win: { type: 'tudor', w: 2, h: 1.1, sp: 3.7, sill: 0.82 } }, JL = court({ wall: '#96584a', roof: J0.roof, ...low }), JS = court({ wall: J0.wall, mat: 'granite', roof: J0.roof, ...low }); // two low storeys: brick over granite

  // The street end of a wing, a metres to the left and b to the right of its peak: a smooth face before the measured one, coped; a canted
  // limestone bay through two storeys, lancets over it, a slit in the peak, wide arched windows at its foot. back: roof carried back there; from: where the slab starts, on a string course.
  function end(f, a, b, [yl, yr], y, s, { x = 0, w = 2.8, d = 0.8, rows = [[4.5, 1.7], [7.8, 1.7]], top = 10.4, foot = 1, lan = 3, at = 11.4, attic = 0, arch = 0, back = 0, slit = y - 2.3, from = -1.5 } = {}) {
    const n = f.near, z = 0.3, o = 0.07; a += o; b += o; y += o; yl += o; yr += o; f.face([[0, y, z], [-a, yl, z], [-a, from, z], [b, from, z], [b, yr, z]], s, { out: [0, 0, 1] }); if (from > 0) block(f, (b - a) / 2, 0.18, a + b + 0.1, 0.36, from - 0.26, from + 0.02, lime, 'flrtu');
    for (const [t, e, h] of [[-1, a, yl], [1, b, yr]]) {
      f.face([[t * e, from, z], [t * e, h, z], [t * e, h, -back], [t * e, from, -back]], s, { out: [t, 0, 0] }); if (back) f.face([[t * e, h, z], [0, y, z], [0, y, -back], [t * e, h, -back]], s, { flags: F.ROOF, out: [t, 1, 0] });
      const k = (y - h) / e, C = [[t * (e + 0.12), h - 0.12 * k + 0.12], [0, y + 0.14], [0, y - 0.2], [t * (e - 0.12), h + 0.12 * k - 0.3]]; n.face(C.map(p => [...p, z + 0.09]), lime, { flags: F.TRIM, out: [0, 0, 1] }); n.face([[...C[0], z + 0.09], [...C[1], z + 0.09], [...C[1], -0.2], [...C[0], -0.2]], lime, { flags: F.TRIM, out: [t, 1, 0] });
    }
    if (w) oriel(f, x, z, w, d, foot ? rows[0][0] - 0.45 : -1.5, top, rows, lime, tudor, { c: Math.min(0.9, w * 0.24), foot }); for (let i = 0; i < lan; i++) n.open(x + (i - (lan - 1) / 2) * 1.05, at, z, 0.55, 1.4, leaded, { rise: 0.42, m: 0.12 }); if (attic) f.open(x, at, z, attic, 1.25, tudor, { m: 0.2 });
    if (slit) n.open(0, slit, z, 0.2, 0.8, leaded, { m: 0.12 }); if (arch) for (const t of [-1, 1]) f.open(x + t * arch, 0.95, z, 2.5, 2.5, tudor, { rise: 0.85, m: 0.26, proud: 0.09 });
  }
  const inward = (C, s, other) => (x, z, turn) => { const a = turn * Math.PI / 180; return C.some(c => (c[0] - x) * Math.sin(a) + (c[1] - z) * Math.cos(a) > 0.6 * Math.hypot(c[0] - x, c[1] - z) && Math.hypot(c[0] - x, c[1] - z) < (c[2] ?? 60)) ? s : other; }; // gables that look into a court are brick
  const stacks = (f, list, s, o) => { for (const [x, z, y] of list) chimney(f, x, z, 1.1, 1.6, y - 6, y, s, o); };

  // ---- Hopper
  k.home(13, 86); const H = k.at(...HP, 0);
  { // the gate tower on Elm Street: a plain screen round its roof, a two-storey oriel, the gate under a pierced balcony
    const t = H.at(12.55, 31.09), n = t.near, c = -0.19, R = rect(12.2, 25.53, 10.8, 11.26), sill = 0.325; H.parapet(R, 16.28, 2.87, SH, { th: 0.56 }); H.near.band(R, 16.75, 0.26, 0.14, lime); H.near.band(R, 18.95, 0.22, 0.1, lime);
    block(t, 0, 0.15, 9.3, 0.35, 4.3, 16.8, SH, 'flr'); t.arches([c - 4.46, sill], [c + 4.46, sill], -1.5, 4.3, SH, { w: 2.66, spring: 3.64, rise: 0.94, depth: 0.35, back: false, trim: lime }); ironGate(gateway(t, c, sill, 0, lime, { W: 4.5, H: 4.35, orders: 2, dep: 0.2, step: 0.24, arms: 0.55 }), 2.6, 2.1, -0.12, { spring: 2.46, rise: 0.94 }); // (its leaves: photo of July 2023)
    block(t, c, sill + 0.3, 4.8, 0.6, 4.55, 5.35, lime, 'flrt'); for (let i = -2; i <= 2; i++) n.open(c + i * 0.92, 4.7, sill + 0.6, 0.66, 0.5, panel, { m: 0.06, proud: 0.04 }); for (const e of [-1, 1]) t.open(c + e * 1.35, 5.45, sill, 1.85, 1.2, tudor, { m: 0.16 }); shield(n, c, 6.6, sill, 0.6, lime);
    oriel(t, c, sill, 3.9, 1.05, 8.15, 14.3, [[8.6, 1.6], [11.6, 1.75]], lime, tudor, { c: 0.9, foot: 1.05 }); for (let i = -2; i <= 2; i++) block(n, c + i * 0.55, sill + 0.95, 0.3, 0.2, 14.3, 14.75, lime, 'fblrt'); t.open(c, 14.95, sill, 1.95, 0.95, tudor, { m: 0.2 }); n.open(c, 17.8, 0.4, 2.1, 0.75, panel, { m: 0.12 });
    for (const e of [-1, 1]) t.buttress(c + e * 3.35, sill, -1.5, 8.2, 1.05, 0.7, SH, { steps: [[3.4, 0.75], [6.6, 0.55], [8.2, 0.04]] });
    // the stair turret at its corner, with an open traceried crown and a copper cap
    const q = H.at(8.19, 29.85), m = q.near; q.prism(ngon(0, 0, 1.5, 8), 15.9, 20.2, SH, { plain: true, roof: lime }); m.band(ngon(0, 0, 1.5, 8), 20, 0.26, 0.14, lime); q.prism(ngon(0, 0, 1.16, 8), 20.2, 22.3, lime, plain); m.band(ngon(0, 0, 1.16, 8), 22.1, 0.24, 0.16, lime);
    for (let i = 0; i < 8; i++) { const v = m.at(0, 0, i * 45); v.open(0, 20.55, 1.07, 0.5, 1.45, leaded, { rise: 0.4, m: 0.1 }); v.open(0, 17.6, 1.386, 0.42, 1.9, panel, { rise: 0.35, m: 0.08 }); m.at(0, 0, i * 45 + 22.5).pinnacle(0, 1.34, 21.6, 0.2, 1.3, lime); }
    q.dome(0, 0, 1.12, 22.3, 1.25, copper(k), { n: 8, m: 4, flags: F.PLAIN }); q.cyl(0, 0, 0.05, 23.5, 26.4, copper(k), { n: 5 }); m.ball(0, 0, 23.85, 0.2, copper(k), { n: 8, m: 4 }); block(m, 0.35, 0, 0.9, 0.04, 25.4, 25.65, gold(k)); }
  // the great hall: five tall windows under battlements; a gable with a deep limestone bay; past the tower one with two giant pointed recesses
  { const h = H.at(-9.3, 31.4), n = h.near; block(h, 0, 0.15, 16.2, 0.34, -1.5, 8, SH, 'flrt'); H.parapet(rect(-9.3, 31.5, 16.2, 0.45), 8, 0.5, SH, { th: 0.45, crenel: 1.35, merlon: 0.55 }); n.band(rect(0, 0.1, 16.2, 0.46), 7.75, 0.22, 0.1, lime); for (let i = -2; i <= 2; i++) h.open(i * 3.15, 1.6, 0.32, 2.2, 4.8, tudor, { m: 0.24, proud: 0.09 }); }
  end(H.at(3.05, 32.32), 2.12, 4.86, [11.6, 8.04], 14.5, SH, { x: 1.35, w: 5, d: 1.25, rows: [[1.1, 2.4], [4.4, 2.6]], top: 8.1, foot: 0, lan: 0, attic: 3, at: 9 });
  { const g = H.at(21.2, 32.33), n = g.near; end(g, 3.7, 4.4, [9.3, 8.8], 15, SH, { w: 0, lan: 4, at: 11, back: 3 }); for (const e of [-1.2, 1.2]) { g.open(e, 4.5, 0.3, 1.55, 5.1, tudor, { rise: 1.25, m: 0.3, proud: 0.09 }); g.open(e, 1.2, 0.3, 1.5, 1.7, tudor, { m: 0.22 }); } }
  { const q = H.at(17.95, 32.2); q.prism(ngon(0, 0, 1.16, 8), -1.5, 11.6, SH, { plain: true, roof: lime }); q.near.band(ngon(0, 0, 1.16, 8), 11.2, 0.25, 0.12, lime); for (const y of [1.6, 5, 8.6]) q.near.open(0, y, 1.08, 0.6, 1.5, tudor, { m: 0.12 }); }
  // College Street
  end(H.at(28.64, 26.2, 90), 4.9, 3.33, [9.2, 11.3], 15.4, SH, { x: -0.6, w: 3.8, d: 0.75, rows: [[4.6, 1.8], [7.9, 1.8]], top: 10.7, lan: 0, attic: 3, at: 11.5, arch: 1.85 });
  end(H.at(29.58, -16.42, 90), 3.95, 3.99, [10.7, 10.7], 15.5, SH, { w: 3.4, d: 0.75, top: 10.4, lan: 0, attic: 2.6, at: 11.3, back: 2 });
  for (const z of [7.84, -5.77]) oriel(H.at(28.05, z, 90), 0, 0, 2.7, 0.7, 3.9, 9.8, [[4.4, 1.7], [7.7, 1.5]], lime, tudor, { c: 0.62, foot: 1 });
  // Cross Campus: a gable with an oriel, the gate
  end(H.at(4.68, -31.09, 180), 3.99, 4.35, [12.4, 11.9], 17.5, SH, { w: 3.2, rows: [[4.6, 1.7], [7.9, 1.7]], top: 10.6, at: 12.3 }); gateway(H, -14.93, -29.88, 180, lime, { W: 4.2, over: 0.38, orders: 2, dep: 0.18, arms: 0.42, lamps: 2.3 }); gateway(H, -15.61, -21.49, 0, lime, { ring: true }); gateway(H, 12, 19.97, 180, lime, { W: 4.2, orders: 2, dep: 0.18, arms: 0.5, lamps: 2.2 });
  // the court: the hall's cloister of wide arched windows under a brick battlement, its upper windows, an oak door in the gable beside it
  skin(H, [...COURTS.hopper, [17.52, 15.96, 17.52, 19.97, -1.5, 11.2, 12.2]], HB, { plain: true, gates: GATES.hopper, drop: 0.13 }); hopperCourt(H, k, { brick: HB, stone: SH, lime, tudor, oaken, end });
  for (const [x0, x1, z, w] of [[-8.75, -4.1, 13.24, 3.2], [-14.5, -8.7, 17.2, 3.4], [-17.8, -14.85, 15.68, 2.2]]) { const a = H.at((x0 + x1) / 2, z, 180), n = a.near, L = x1 - x0, m = Math.round(L / 1.45); block(a, 0, 0.1, L + 0.22, 0.36, -1.5, 6.15, HB, 'flrt'); a.open(0, 0.9, 0.28, w, 3.7, tudor, { rise: w * 0.42, m: 0.3, proud: 0.09 }); block(n, 0, 0.16, L + 0.28, 0.4, 5.3, 5.47, lime, 'flrtu');
    for (let i = 0; i < m; i++) { const x = (i + 0.5) * L / m - L / 2; block(n, x, 0.1, 0.8, 0.36, 6.15, 6.65, HB); block(n, x, 0.1, 0.9, 0.46, 6.65, 6.79, lime, 'fblrt'); } }
  { const a = H.at(-11.3, 20.51, 180); block(a, 0, 0.06, 14, 0.12, 5.2, 8.5, HB, 'flr'); for (let i = 0; i < 4; i++) a.open((i - 1.5) * 3.3, 6.95, 0.12, 2.3, 1.25, tudor, { m: 0.18 }); }
  gardenWall(H, [[18, 33], [30.05, 33], [30.05, -13]], 0.95, SH, lime); gardenWall(H, [[-26.5, 33.1], [7.2, 33.1]], 0.95, SH, lime);
  stacks(H, HOPPER.filter(c => !BRICK_STACKS.some(b => b[0] === c[0] && b[1] === c[1])), sooty); stacks(H, PALE, lime, { cap: 0.5, out: 0.09 }); for (const [x, z, y] of BRICK) brickStack(H, x, z, 0.62, y - 6, y + 0.2, HB, HB); dormers(H, [...DORMERS.hopper.filter(d => !drawnHere(d)), [19.4, 3.9, -90, 3.8, 3.7, 10.1, 11.4, 14.4, 1], [19.4, 8.8, -90, 5.4, 3.7, 10.1, 11, 14.6, 1]], SH, tudor, { chimneys: [...HOPPER, ...PALE, ...BRICK], blinds: BLINDS.hopper, front: inward([[0, -2]], HB, SH) });

  // ---- Trumbull
  k.home(-148, -23); const T = k.at(...TR, 1.7);
  // Elm Street: four gables with little oriels one over the other, the hall's arcade and tall windows between them, two gates
  end(T.at(-45.57, 21.24), 3.91, 4.44, [12.8, 12.36], 16.1, TG, { w: 2.5, rows: [[4.4, 1.6], [7.7, 1.6]], top: 9.9, at: 10.9 });
  trumbullStreet(T, end, { TG, lime, tudor, leaded, oaken, dark: st({ wall: '#24272b', mat: 'plain', trim: '#24272b' }), gardenWall }); // (pictures of June 2025)
  // the last one's western roof, which the scan ran up to a spike, and the bits of wall under it
  for (const p of [[[43.84, 13.58, -2.09], [41.99, 12.06, -3.49], [41.97, 11.88, 13.38], [46.6, 15.74, 13.38], [46.35, 15.74, -8.29], [45.87, 15.34, -8.32]], [[42.16, 12.03, 14.58], [42.37, 12.13, 21.6], [46.72, 15.74, 21.6], [46.6, 15.74, 13.38], [41.97, 11.88, 13.38], [41.4, 11.4, 13.38], [40.45, 10.6, 14.06], [40.45, 10.6, 14.59]]]) T.face(p.map(q => [q[0], q[1] + 0.07, q[2]]), TG, { flags: F.ROOF, out: [-0.64, 0.77, 0] });
  for (const [a, b, c, d, y, t0, t1] of [[42.16, 14.58, 42.37, 21.6, 6.3, 12.02, 12.12], [40.45, 14.59, 42.16, 14.58, 6.3, 10.6, 12.02], [42.37, 21.6, 43.19, 21.6, -1.5, 12.12, 12.8]]) T.wall([a, b], [c, d], y, [t0, t1], TG); for (const z of [16.4, 19.8]) T.open(42.2, 7.9, z, 1.9, 1.7, tudor, { turn: -90, proud: 0.12 });
  trumbullNameGate(gateway(T, 40.29, 21.6, 0, lime, { W: 4.4, orders: 2, dep: 0.2, arms: 0 }), 2.6, 2.46, 0.94, lime);
  trumbullTGate(gateway(T, -18.66, 23.09, 0, lime, { W: 4.1, H: 3.95, orders: 2, dep: 0.2, arms: 0 }), 2.6, 2.46, 0.94); for (const [x, z, a, w = 2.6] of [[39.47, 14.59, 180, 1.6], [-18.89, 11.96, 180], [-30.73, 11.41, -90], [-21.28, 10.51, 90], [21.4, 6.05, -90, 3.44], [31, 7.66, 90]]) gateway(T, x, z, a, lime, { ring: true, w });
  // the great court's west side: a gable with an oriel over the entryway (its doors, its great window: trumbull-courts.js)
  end(T.at(-21.25, 3.36, 90), 3.3, 3.3, [14.9, 14.9], 18.1, TG, { x: 1.3, w: 2.8, d: 0.75, rows: [[6.7, 1.7], [9.6, 1.5]], top: 11.7, lan: 0, attic: 2.9, at: 12.9, slit: 0, back: 3 }); T.open(-20.95, 4.2, 2.06, 1.3, 1.1, tudor, { turn: 90, m: 0.18 });
  // the potty court's end: a gable over an oak door
  { const e = T.at(-35.29, 14.39, 180), m = e.near, y = 0.12; block(e, 0.91, 0.05, 9.2, 0.1, -1.5, 5.45, TB, 'f'); end(e, 2.05, 2.05, [6, 6], 7.65, TB, { w: 0, lan: 0, slit: 0 }); for (const x of [-3.1, 3.3]) for (const h of [1, 4]) e.open(x, y + h, 0.1, 0.75, 1.45, tudor, { m: 0.2 });
    m.open(0, y + 4.3, 0.3, 0.5, 1, tudor, { m: 0.16 }); block(m, 0, 0.36, 4.3, 0.14, y + 2.55, y + 2.75, lime, 'flrtu'); e.open(0, y, 0.3, 1.15, 2.2, oaken, { m: 0.24, proud: 0.09 }); lantern(e, 0, y + 3.05, 0.3); }
  const SB = court({ wall: '#b39576', roof: T0.roof, win: { type: 'none' } }), SW = court({ wall: '#b39576', roof: T0.roof }); // Stone Court's paler brick, without windows and with
  courts(k, T, { TG, TB, lime, tudor, oaken, dark, hedge, SB });
  // brick in Potty Court and Stone Court only: the Main Court and the head of college's forecourt are granite
  const wall = COURTS.trumbull.filter(r => !(r[0] < 22 && r[0] > 0) && !(r[0] > 0 && Math.max(r[1], r[3]) < -4)), stone = r => r[0] > 30, east = r => r[0] > 41.9 && r[3] > 13, north = r => r[0] > 30 && r[0] < 39.5 && Math.max(r[1], r[3]) < 1.9 && r[1] > 0.8;
  skin(T, wall.filter(east), SB, { gates: GATES.trumbull, drop: 0.13 }); skin(T, wall.filter(r => stone(r) && !east(r) && !north(r)), SW, { gates: GATES.trumbull, drop: 0.13 });
  skin(T, wall.filter(r => !stone(r)), TB, { door: true, gates: GATES.trumbull, drop: 0.13 }); gardenWall(T, [[-50, 23.7], [-22.8, 23.7]], 0.95, TG, lime);
  stacks(T, TRUMBULL, TG, { top: sooty }); dormers(T, DORMERS.trumbull.filter(d => d[0] !== -35.29 && d[0] !== 11.3), TG, tudor, { chimneys: TRUMBULL, blinds: BLINDS.trumbull, front: inward([[-36, 4, 14], [36.5, 8, 9]], TB, TG) });

  // ---- Jonathan Edwards
  k.home(-255, 175); const J = k.at(...JE, 2);
  end(J.at(-52.58, -9.25, -90), 4.5, 4, [9.7, 10.3], 15.8, JG, { w: 3, d: 0.75, rows: [[4.4, 1.7], [7.7, 1.7]], top: 10.2, lan: 0, attic: 2.2, at: 11.2 }); end(J.at(-52.02, 35.37, -90), 3.9, 3.9, [10.5, 10.5], 15.8, JG, { w: 3, d: 0.75, rows: [[4.4, 1.7], [7.7, 1.7]], top: 10.2, lan: 0, attic: 2.2, at: 11.2 });
  end(J.at(-46.82, 41.1), 3.67, 4.5, [10.8, 9.7], 15.8, JG, { w: 0, lan: 0, slit: 0 }); { const g = J.at(-46.82, 41.4).near; g.open(0, 9.2, 0, 2.6, 4, tudor, { rise: 1.6, m: 0.3 }); for (const x of [-1.3, 1.3]) for (const y of [1, 4.4]) g.open(x, y, 0, 1.3, 1.7, tudor, { m: 0.2 }); }
  block(J, -52.13, 31.06, 0.3, 0.8, -1.5, 8.8, JG, 'fblt'); block(J, -52.13, 18.86, 0.24, 1.5, -1.5, 8.8, JG, 'fblt'); { const g = J.at(-52.02, 14.51, -90); end(g, 4.15, 4.15, [11.7, 11.9], 15.8, JD, { w: 0, lan: 0, back: 5, from: 4 }); for (const x of [-1.75, 1.75]) for (const y of [4.5, 7.75, 10.9]) g.open(x, y, 0.3, 1.5, 1.7, tudor); } // (brick: photograph of August 2023) // a gable over the gate, where the scan saw boxes
  ironGate(gateway(J, -52, 15.96, -90, lime, { W: 4.4, orders: 2, dep: 0.2 }), 2.6, 2.2, -0.12, { spring: 2.46, rise: 0.94 }); gateway(J, -40.73, -37.52, 180, lime, { W: 4.2, orders: 2, dep: 0.2, lamps: 2.2 }); for (const [x, z, a] of [[-41.78, 15.5, 90], [-40.29, -31.9, 0], [38.68, -33.64, 0]]) gateway(J, x, z, a, lime, { ring: true });
  // the gate on Library Walk, its gable half lost in the scan: a carved band and a four-light window over the arch, whose head is shut with iron; low walls along the walk
  { const g = gatehouse(J, 37.96, -41.1, 180, 2.6, 1.85, 1.6, JG, lime, { c: -0.28, a: 2.87, b: 2.45, y: 9.7, el: 6.15, er: 6.6, back: 5.6, gap: 0.4, dep: 0.13, bw: [0.95, 0.5], tops: [5.8, 5.4] }), { Z, up } = g, n = g.near; const head = (x, y, r) => y + headAt(x, 1.31, r); for (let i = -5; i < 5; i++) { const [p, q] = [i, i + 1].map(v => 1.31 * Math.sin(v * Math.PI / 10)); n.face([[p, head(p, 1.68, 0.77), 0.4], [q, head(q, 1.68, 0.77), 0.4], [q, head(q, 1.88, 1.62), 0.4], [p, head(p, 1.88, 1.62), 0.4]], dark, { out: [0, 0, 1] }); } lantern(g, 0, 2.62, 0.56, { r: 0.15, h: 0.42, hang: 0.3 });
    edwardsWalkGate(g, 2.6, Z, 4.1 + up, lime); g.open(-0.1, 4.85 + up, Z, 2.16, 1.65, tudor, { m: 0.2, proud: 0.09 }); block(n, -0.28, Z + 0.06, 4.15, 0.12, 7.02 + up, 7.18 + up, lime, 'flrtu'); n.open(-0.28, 7.7 + up, Z, 0.24, 0.8, leaded, { m: 0.12 }); }
  for (const [a, b] of [[35.6, 29.1], [25.9, 12.8], [9.8, -38.2]]) gardenWall(J, [[a, -42.5], [b, -42.5]], 0.9, JG, lime);
  // the great court's north side: two granite gables, one with a limestone bay, one with a round window over the door; then a long low range, brick over granite
  const row = r => r[1] < -29 && r[3] < -29 && r[0] > -14, long = COURTS.edwards.filter(row), hall = r => r[0] > 14 && r[2] > 14 && r[1] > -8.7 && r[1] < -5.9;
  skin(J, COURTS.edwards.filter(hall), k.style('gothic', { ...J0, wall: '#9c8c72', mat: 'ashlar', base: { h: 0.7, col: '#85765f' }, crenel: 0, cornice: null, floorH: 8, win: { type: 'tudor', w: 2.7, h: 2.5, sp: 3.4, sill: 0.95 } }), { drop: 0.05 }); // the dining hall: brown stone, wide windows
  skin(J, [...COURTS.edwards.filter(r => !row(r) && !hall(r)), [40.23, -7.86, 40.34, -6.73, 3.7, 11.8], [40.34, -6.73, 40.36, -2.09, 3.7, 11.86], [40.36, -2.09, 40.37, -0.33, 3.6, 10.44], [40.37, -0.33, 22.75, -0.29, 3.6, 7.34], [22.75, -0.29, 22.75, 3.15, 3.9, 7.34, 9.56]], JD, { door: true, gates: GATES.edwards, drop: 0.13 }); skin(J, long.map(r => [...r.slice(0, 4), -1.5, 2.55]), JS, { door: true }); skin(J, long.map(r => [...r.slice(0, 4), 2.55, ...r.slice(5)]), JL, { drop: 0.1 }); block(J, 2, -29, 30.8, 0.3, 2.45, 2.62, lime, 'ftu');
  { const g = J.at(-20.9, -27.6), n = g.near; end(g, 2.68, 3.48, [6.5, 5], 9.9, JG, { x: 0.2, w: 2.6, d: 0.55, rows: [[3.75, 1.75]], top: 6.2, foot: 0.6, lan: 0, slit: 7.3 }); g.open(0.2, 0.85, 0.3, 2.3, 1.5, tudor); n.pinnacle(0, 0.2, 9.9, 0.24, 1.2, lime);
    const h = J.at(-15.4, -29.11), m = h.near; end(h, 2, 2, [6.6, 6.6], 10.2, JG, { w: 0, lan: 0, slit: 0, back: 4.9 }); roundel(m, 0, 6.9, 0.3, 0.42, lime, { ring: 0.26, bars: false }); h.open(0, 3.6, 0.3, 1.7, 1.8, tudor); h.open(-0.4, -0.2, 0.3, 1.25, 2.4, oaken, { m: 0.24, proud: 0.09 }); m.pinnacle(0, 0.2, 10.2, 0.24, 1.2, lime); J.face([[-17.45, 5.26, -28.3], [-18.5, 6.62, -28.3], [-18.5, 6.62, -29], [-17.75, 5.61, -31.6], [-17.45, 5.26, -32.3]], JG, { flags: F.ROOF, out: [1, 1, 0] }); }
 gardenWall(J, [[-53.9, -38], [-53.9, 13.4]], 0.9, JG, lime); gardenWall(J, [[-53.9, 18.6], [-53.9, 41]], 0.9, JG, lime); gardenWall(J, [[52.6, -1.5], [52.6, -42.5], [40.1, -42.5]], 0.9, JG, lime);
  stacks(J, EDWARDS, JG, { top: sooty }); dormers(J, [...DORMERS.edwards.filter(d => d[0] !== 16.7), [41.8, -28.2, -90, 5.6, 3.2, 10.2, 11.3, 14.6, 1], [41.8, -20.4, -90, 5.2, 3.2, 10.2, 11.3, 14.4, 1]], JG, tudor, { chimneys: EDWARDS, blinds: BLINDS.edwards, front: inward([[0, -16]], JD, JG) });

  // ---- Saint Thomas More's chapel: a broad brick gable, a white baroque door with the saint over it, two round windows, a slim white steeple
  k.home(-420, -29); { const M = k.at(...SM, 1.7), f = M.at(11.86, -25.71, 90), n = f.near; f.face([[0, 12.66, 0.14], [-5.6, 10.42, 0.14], [-5.6, -1.5, 0.14], [6.05, -1.5, 0.14], [6.05, 10.18, 0.14]], JB, { out: [0, 0, 1] }); for (const [t, w, y] of [[-1, 5.75, 10.4], [1, 6.2, 10.16]]) f.face([[t * w, y - 0.1, 0.32], [0, 12.72, 0.32], [0, 12.72, -0.2], [t * w, y - 0.1, -0.2]], JG, { flags: F.ROOF, out: [t, 1, 0] });
    for (const t of [-1, 1]) { roundel(n, t * 3.3, 2.1, 0.14, 0.56, white, { ring: 0.22 }); shield(n, t * 2.9, 9.3, 0.14, 1.05, sooty); block(n, t * 1.42, 0.34, 0.5, 0.42, -0.5, 3.5, white, 'flr'); n.face([[t * 1.3, 4.5, 0.5], [t * 2.05, 4.1, 0.5], [t * 0.72, 4.1, 0.5], [t * 0.62, 5.05, 0.5], [t * 0.95, 4.95, 0.5]], white, { out: [0, 0, 1] }); n.face([[t * 2.05, 4.1, 0.5], [t * 1.3, 4.5, 0.5], [t * 1.3, 4.5, 0.14], [t * 2.05, 4.1, 0.14]], white, { flags: F.TRIM, out: [t, 1, 0] }); }
    block(n, 0, 0.3, 2.3, 0.32, 2.75, 3.5, white, 'fu'); block(n, 0, 0.4, 3.9, 0.62, 3.5, 4.1, white, 'flrtu'); block(n, 0, 0.18, 2.3, 0.08, -0.3, 2.75, dark, 'f'); block(n, 0, 0.4, 0.5, 0.45, 4.1, 5, white, 'flrt'); n.lathe(0, 0.4, [[0.22, 5], [0.3, 5.25], [0.17, 6.2], [0.08, 6.3], [0.15, 6.5], [0, 6.72]], white, { n: 6 }); block(f, 0, 0.9, 3.5, 1.3, -1.5, -0.18, lime, 'flrt'); block(f, 0, 1.7, 3.9, 0.4, -1.5, -0.32, lime, 'flrt');
    const s = M.at(9.2, -25.71, 90), m = s.near, r = (w, d = w) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]]; s.loft(r(2.6), 11.4, r(1.9), 13.6, white, { flags: F.PLAIN }); s.prism(r(1.9), 13.6, 17.3, white, { plain: true, top: false }); block(s, 0, 0, 2.3, 2.3, 17.3, 17.6, white, 'fblrtu'); m.band(r(1.9), 14, 0.2, 0.12, white); for (let i = 0; i < 4; i++) { m.at(0, 0, i * 90).open(0, 14.5, 0.95, 0.85, 2.3, white, { m: 0.14, proud: 0.05 }); m.at(0, 0, i * 90 + 45).spire([[-0.12, 1.5], [0.12, 1.5], [0.12, 1.26], [-0.12, 1.26]], 17.6, 19.1, white, { flags: F.PLAIN }); }
    s.spire(ngon(0, 0, 0.72, 8), 17.6, 25.4, white, { flags: F.PLAIN }); m.band(ngon(0, 0, 0.4, 8), 24.5, 0.08, 0.07, white); block(s, 0, 0, 0.09, 0.09, 25, 27.3, white, 'fblrt'); block(m, 0, 0, 1, 0.08, 26.4, 26.5, white, 'fbtu'); }
}
