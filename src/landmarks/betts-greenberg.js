// Betts House (Henry Austin, 1868) and the Greenberg Conference Center (Robert A.M. Stern, 2009), 393 and 391 Prospect Street. Plans and roof
// heights off the laser scan, everything else from four photographs: Betts from the north-west, the west and the air, Greenberg from the west and
// the air. No picture shows the east side of either, so it has walls and eaves but no windows.
import { offset, rect } from '../landmark-kit.js';
import { stuff } from './arts-parts.js';
import { balustrade, belt, block, eaves, edges, gable, pillar, windows } from './hillhouse-parts.js';

export const name = 'Betts House and Greenberg Conference Center', replaces = ['w300588562', 'w300588564'];
const bare = { plain: true, top: false }, solid = { plain: true, under: false }, lerp = (a, b, t) => a + (b - a) * t;
// a mansard's courses from its foot (0) to its top (1): how high each reaches, and whether it is one of the pink ones
const COURSES = [[0.5, 0], [0.555, 1], [0.6, 0], [0.655, 1], [0.8, 0], [0.88, 1], [1, 0]];

export function build(k) { betts(k); greenberg(k); }

function betts(k) {
  k.home(441, -1333); const f = k.at(445.7, -1333.88, -100.3, 35.5), N = f.near; // +z faces the lawn and Prospect Street (west), +x is south
  const wall = stuff(k, '#cab1b3', { mat: 'ashlar' }), dark = stuff(k, '#4b3f3d'), wood = stuff(k, '#6b5956'), stone = stuff(k, '#93746a'), edge = stuff(k, '#a48380'), lead = stuff(k, '#a5a7aa', { roofMat: 'metal' }), deck = stuff(k, '#62646b'), brick = stuff(k, '#96604f', { mat: 'brick' });
  const slate = [0, 1].map(i => stuff(k, i ? '#b27f7b' : '#838a92', { roofMat: 'slate' })), glass = o => stuff(k, '#3f3735', { glass: '#4d5864', ...o, win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 9, sill: 0 } }), pane = glass({ trim: '#a48380' }), dormerPane = glass({ trim: '#4b3f3d' }), door = stuff(k, '#a86f3c');
  const EAVE = 10.7, FOOT = 11, TOP = 14.3;

  // the walls: the main house with its bays, and the lower wing to the north
  const bayW = [[3.2, 9.5], [3.2, 11.3], [6.8, 11.3], [6.8, 9.5]], bayN = [[-9.7, 1.1], [-10.6, 1.1], [-11.6, 2.2], [-11.6, 5.8], [-10.6, 6.9], [-9.7, 6.9]], bayS = [[9.5, 0.4], [11.4, -1.4], [11.4, -3.4], [9.5, -5.2]], back = [[9.5, -8.4], [-2.1, -8.4], [-2.1, -10.2], [-6.3, -10.2], [-6.3, -8.4], [-9.7, -8.4]], south = [[8.2, 9.5], [8.2, 4.3], [9.5, 4.3], ...bayS, ...back];
  const MAIN = [[-9.7, 7.9], [-1.5, 7.9], [-1.5, 8.2], [2, 8.2], [2, 9.5], ...bayW, ...south, ...bayN], ROOF = [[-9.7, 7.9], [2, 7.9], [2, 9.5], ...south], WING = [[-19.4, -1.4], [-16.3, -1.4], [-16.3, -1.65], [-8, -1.65], [-8, -8.4], [-19.4, -8.4]];
  for (const [ring, y] of [[MAIN, EAVE], [WING, 8.8]]) { f.prism(ring, 0.9, y, wall, { ...bare, under: false }); f.prism(offset(ring, 0.09), -2.8, 1, stone, solid); f.prism(offset(ring, 0.07), y - 0.8, y, dark, { ...bare, under: false }); belt(f, ring, y - 0.9, 0.13, 0.13, dark); }
  const long = (ring, but = []) => edges(f, ring).filter(([, L, i]) => L > 1.2 && !but.includes(i)).map(e => e[2]);
  eaves(f, MAIN, EAVE, { out: 0.8, gap: 0.85, w: 0.2, bh: 0.55, trim: dark, on: long(MAIN, [2, 14, 15, 16, 17, 18, 19]) }); eaves(f, WING, 8.8, { out: 0.7, gap: 0.8, w: 0.18, bh: 0.5, trim: dark, on: [0, 2, 5] });
  for (const [x, z, t] of [[-9.45, 7.9, 0], [-5.6, 7.9, 0], [2.4, 9.5, 0], [7.9, 9.5, 0], [8.2, 9.2, 90], [8.2, 4.6, 90]]) { const g = N.at(x, z, t); for (const q of [-0.14, 0.14]) block(g, q, 0, 0.19, 0.42, EAVE - 1.35, EAVE, dark, 'flru'); } // the long consoles at the corners

  // slate in courses, two of them pink; flared a little at the foot
  const mansard = (ring, y0, y1, inset) => { const at = t => offset(ring, 0.12 - (inset + 0.12) * (1 - (1 - t) ** 1.25)); let a = 0; for (const [b, p] of COURSES) { f.loft(at(a), lerp(y0, y1, a), at(b), lerp(y0, y1, b), slate[p]); a = b; } return offset(ring, -inset); };
  const shelf = (ring, out, y) => f.loft(offset(ring, out), y, offset(ring, 0), y + 0.06, lead);
  for (const [ring, out, y0, y1, inset] of [[MAIN, 0.8, FOOT, TOP, 1.05], [WING, 0.7, 9.1, 11.75, 1]]) { shelf(ring, out, y0); const top = mansard(ring === MAIN ? ROOF : WING, y0, y1, inset); f.prism(offset(top, 0.18), y1 - 0.05, y1 + 0.28, dark, { plain: true, roof: deck }); }

  // the tower
  const T = [[-1.5, 8.2], [2.3, 8.2], [2.3, 4.3], [-1.5, 4.3]], C = 0.4, M = 6.25; f.prism(T, EAVE, 16.4, wall, { ...bare, under: false }); f.prism(offset(T, 0.07), 15.5, 16.4, dark, { ...bare, under: false }); belt(f, T, 15.4, 0.13, 0.14, dark);
  eaves(f, T, 16.4, { out: 0.9, h: 0.4, gap: 1.1, w: 0.34, bh: 0.8, trim: dark }); shelf(T, 0.9, 16.8); const cap = mansard(T, 16.8, 20.5, 0.62), rail = offset(cap, -0.05); f.prism(offset(cap, 0.24), 20.45, 20.85, dark, { plain: true, roof: deck });
  for (const [x, z] of rail) f.box(x, z, 0.32, 0.32, 20.85, 22, wood, solid); rail.forEach((p, i) => balustrade(f, p, rail[(i + 1) % 4], 20.85, 0.9, wood, { gap: 0.3, post: 0.1, t: 0.095 }));

  // windows under round heads: mauve surrounds with a keystone, and blocks where the arch springs
  const arched = (g, x, y, w, h, { s = pane, rise = w / 2, m = 0.24, trim = edge, sill = true } = {}) => { windows(g, [x], y, w, h, s, { trim, rise, bars: [2, 2], m, sill }); block(g.near, x, 0, 0.24, 0.17, y + h - 0.02, y + h + m + 0.14, trim, 'flrt'); for (const q of [-1, 1]) block(g.near, x + q * (w / 2 + m * 0.5), 0, m + 0.12, 0.13, y + h - rise - 0.24, y + h - rise, trim, 'flr'); };
  const west = z => f.at(0, z), side = (x, z, t) => f.at(x, z, t * 90), low = (g, x = 0, w = 1, h = 3) => arched(g, x, 1.9, w, h, { rise: w * 0.32 }), high = (g, x = 0, w = 1, h = 2.65) => arched(g, x, 6.55, w, h);
  for (const x of [-7.4, -3.4]) { low(west(7.9), x, 1.05, 2.8); arched(west(7.9), x, 6.4, 1.05, 2.45, { sill: false }); }
  arched(west(8.2), C, 6.8, 1, 2.1, { sill: false }); for (const x of [-0.62, 0.62]) arched(west(8.2), C + x, 11.15, 0.8, 2.4, { m: 0.2, sill: false });
  for (const x of [4.28, 5.72]) { low(west(11.3), x, 0.9); high(west(11.3), x, 0.9); } low(side(6.8, 10.4, 1), 0, 0.8); high(side(6.8, 10.4, 1), 0, 0.8); high(side(3.2, 10.4, -1), 0, 0.8); // (its north side below: behind the porch in every picture)
  for (const z of [8.05, 5.75]) { arched(side(8.2, z, 1), 0, 1.25, 1.05, 3.65, { rise: 0.34 }); high(side(8.2, z, 1)); } for (const z of [2.5, -6.85]) { low(side(9.5, z, 1)); high(side(9.5, z, 1)); }
  const SB = edges(f, bayS), NB = edges(f, bayN), blind = stuff(k, '#cab1b3', { trim: '#a48380', doorCol: '#cab1b3', win: { type: 'door' } });
  for (const i of [0, 2]) { low(SB[i][0]); high(SB[i][0]); } for (const [y, h, r] of [[1.9, 3, 0.3], [6.55, 2.65, 0.48]]) { const g = SB[1][0], q = { rise: r, proud: 0.04 }; g.open(0, y, 0, 0.95, h, edge, { ...q, m: 0.24 }); g.open(0, y, 0, 0.95, h, blind, { ...q, m: 0, proud: 0.07 }); } // walled up in stone
  for (const i of [2, 3]) { low(NB[i][0], 0, i === 3 ? 0.85 : 1); high(NB[i][0], 0, i === 3 ? 0.85 : 1); }
  for (const ring of [[...bayW].reverse(), [...bayN].reverse(), [...bayS].reverse()].map(r => r.reverse())) { belt(f, ring, 6.22, 0.14, 0.16, edge); belt(f, ring, 5.72, 0.12, 0.12, edge); belt(f, ring, 1.52, 0.14, 0.16, edge); }
  for (const x of [-17.8, -14.7, -11.5]) { const g = west(x < -16.3 ? -1.4 : -1.65); windows(g, [x], 1.75, 1.05, 2.6, pane, { trim: edge, bars: [2, 2], m: 0.24 }); if (x < -12) windows(g, [x], 5.5, 1.05, 2.1, pane, { trim: edge, bars: [2, 2], m: 0.24 }); } // (above the third: hidden by a tree)
  const north = side(-19.4, -4.95, -1); for (const x of [-2.25, 2.25]) windows(north, [x], 1.75, 0.95, 2.7, pane, { trim: edge, bars: [2, 2], m: 0.2 }); for (const [y, h] of [[1.75, 2.7], [5.4, 2.5]]) windows(north, [-0.32, 0.32], y, 0.34, h, pane, { trim: edge, m: 0.15 });
  const panel = west(8.27); for (const x of [-0.7, 1.35]) block(panel.near, x, 0, 0.85, 0.05, 10.1, 10.4, edge, 'f'); panel.near.open(C - 0.17, 10.08, 0, 0.34, 0.34, edge, { rise: 0.17, m: 0.02 });

  // dormers: an arched window between posts, under a small gable that breaks out of a flat hood
  const dormer = (x, z, deg, y, { w = 1.55, ww = 0.9, h = 2.05, deep = 1.25 } = {}) => { const g = f.at(x, z, deg, y); g.box(0, -deep / 2, w, deep, 0, h + 0.2, dark, { ...bare, under: false, sides: i => i === 2 ? false : null }); g.open(0, 0.1, 0, ww, h - 0.12, dormerPane, { rise: ww / 2, m: 0.1 }); block(g.near, 0, 0.03, ww, 0.05, 1.02, 1.09, dark, 'f');
    for (const q of [-1, 1]) { block(g.near, q * (w / 2 - 0.13), 0, 0.2, 0.12, 0, h, wood, 'flr'); block(g, q * (w / 2 - 0.02), -deep * 0.8, 0.5, deep * 0.8 + 0.3, h, h + 0.2, dark, 'flrtu'); } gable(g, 0, 0, w * 0.72, h + 0.22, 0.5, deep + 0.35, { ov: 0.33, th: 0.18, trim: dark, roof: lead }); };
  for (const x of [-7.4, -3.4]) dormer(x, 7.85, 0, FOOT); dormer(-9.65, -0.35, -90, FOOT); for (const [x, z] of [[8.15, 6.9], [9.45, 2.4], [9.45, -6.8]]) dormer(x, z, 90, FOOT); for (const [g, L, i] of SB.slice(0, 3)) { const p = g.pt([0, 0, -0.05]), dx = p[0] - f.x, dz = p[2] - f.z; dormer(dx * f.c - dz * f.s, dx * f.s + dz * f.c, [46.5, 90, 133.5][i], FOOT, { w: 1.35, ww: 0.8 }); }
  dormer(-17.7, -1.45, 0, 9.1, { h: 1.75 }); dormer(-19.35, -4.95, -90, 9.1, { h: 1.75 }); for (const [x, z, t] of [[C, 8.15, 0], [-1.45, M, -90], [2.25, M, 90]]) dormer(x, z, t, 16.8, { w: 1.3, ww: 0.72, h: 1.95 });

  // over the two bays: a low metal roof, a balcony, and behind it a window in a steep gable
  const steep = (g, hw, rise, ov, deep) => { let a = 0; const F = k.F, P = (q, t, z) => [q * hw * (1 - t), t * rise, z]; for (const [b, p] of COURSES) { for (const q of [-1, 1]) g.face([P(q, a, ov), P(q, b, ov), P(q, b, -deep), P(q, a, -deep)], slate[p], { flags: F.ROOF, out: [q, 0.5, 0] }); a = b; }
    const i = g.at(0, 0.16); i.face([[-hw, 0, 0], [hw, 0, 0], [0, rise, 0]], wall, { out: [0, 0, 1] }); const th = 0.62; for (const q of [-1, 1]) { const A = [q * hw, 0], B = [0, rise], a2 = [q * (hw - th * 0.75), 0], b2 = [0, rise - th * 1.25]; const at = ([x, y], z) => [x, y, z]; g.face([at(A, ov), at(B, ov), at(b2, ov), at(a2, ov)], dark, { flags: F.TRIM, out: [0, 0, 1] }); g.face([at(a2, ov), at(b2, ov), at(b2, 0), at(a2, 0)], dark, { flags: F.TRIM, out: [-q, -1, 0] }); }
    arched(i, 0, 0.85, 0.9, 1.75, { m: 0.2, sill: false }); };
  steep(f.at(5, 9.5, 0, FOOT), 2.5, 3.95, 0.95, 2.6); steep(f.at(-9.7, 4, -90, FOOT), 2.6, 3.95, 0.95, 2.6);
  for (const [ring, i0, i1] of [[bayW, 0, 2], [bayN, 1, 4]]) { const outer = offset(ring, 0.84), inner = offset(ring, -0.3); f.loft(outer, FOOT, inner, 11.55, lead, { top: true }); for (let i = i0; i <= i1; i++) balustrade(f, inner[i], inner[i + 1], 11.55, 0.75, wood, { gap: 0.3, post: 0.2, t: 0.095 }); }

  // chimneys: pairs of brick shafts under one corbelled head
  for (const [x, z] of [[-5.5, 1.4], [-5.7, -6.6], [4.5, 3.4], [5.3, -4.9]]) { for (const q of [-0.52, 0.52]) f.box(x + q, z, 0.92, 0.9, 14.4, 17.7, brick, { ...bare, under: false }); f.box(x, z, 2.15, 1.1, 17.5, 17.95, brick, solid); belt(f, rect(x, z, 1.96, 0.9), 14.55, 0.25, 0.08, lead); for (const q of [-0.52, 0.52]) N.box(x + q, z, 0.6, 0.6, 17.95, 18.2, dark, solid); }

  // the veranda: three flat arches between slender posts and half ones at the ends, under a metal roof
  const V = [-9.95, -9.2, -6.5, -5, -2.35], vz = 11.45; block(f, -6, 7.8, 8, 3.85, -1, 0.92, dark, 'fl'); block(f, -6, 7.8, 8.15, 3.95, 0.88, 1, wood, 'flt');
  const flat = (a, b, o) => f.at(0, vz + 0.07).arches([a, 0], [b, 0], 4.35, 5.4, wood, { spring: 0, w: b - a - 0.16, rise: Math.min(0.75, (b - a) / 2), depth: 0.14, ...o }); V.forEach((x, i) => { f.box(x, vz, 0.3, 0.3, 1, 1.95, wood, solid); pillar(f, x, vz, 1.95, 4.4, 0.1, wood, { n: 8, order: 'tuscan' }); if (i < 4) { flat(x, V[i + 1]); balustrade(f, [x, vz], [V[i + 1], vz], 1, 0.85, wood, { gap: 0.24, post: 0.1, t: 0.09 }); } });
  balustrade(f, [-9.95, 8], [-9.95, vz], 1, 0.85, wood, { gap: 0.24, post: 0.1, t: 0.09 }); block(f, -6, 7.8, 8.1, 3.8, 5.4, 5.75, dark, 'flu'); { const a = -10.3, b = -1.9, e = 11.95; f.face([[a, 5.8, e], [b, 5.8, e], [b, 6.25, 7.8], [a, 6.25, 7.8]], lead, { flags: k.F.ROOF, out: [0, 1, 0] }); f.face([[a, 5.72, e], [b, 5.72, e], [b, 5.8, e], [a, 5.8, e]], dark, { out: [0, 0, 1] }); f.face([[a, 5.72, e], [b, 5.72, e], [b, 5.72, 7.8], [a, 5.72, 7.8]], dark, { out: [0, -1, 0] }); f.face([[a, 5.72, e], [a, 5.8, e], [a, 6.25, 7.8], [a, 5.72, 7.8]], dark, { out: [-1, 0, 0] }); }

  // the porch: paired columns on pedestals, a balcony above, double doors, brownstone steps
  const px = [-1.52, -0.86, 1.64, 2.3], pz = 12; block(f, C, 7.9, 4.75, 4.55, -1.2, 1, stone, 'flrt'); for (const x of px) { f.box(x, pz, 0.52, 0.52, 1, 1.95, wood, solid); pillar(f, x, pz, 1.95, 5.75, 0.19, wood, { n: 10, order: 'corinthian' }); }
  block(f, C, 7.9, 4.6, 4.45, 5.75, 6.3, dark, 'flru'); block(f, C, 7.9, 5.2, 4.8, 6.3, 6.6, dark, 'flrtu'); const q = [[-1.65, 8.3], [-1.65, 12.1], [2.45, 12.1], [2.45, 8.3]]; for (let i = 0; i < 3; i++) balustrade(f, q[i], q[i + 1], 6.6, 0.9, wood, { gap: 0.3, post: 0.36, t: 0.12 }); for (const x of [-0.9, 1.7]) f.box(x, 12.1, 0.36, 0.36, 6.6, 7.6, wood, solid);
  for (let i = 1; i < 6; i++) { const y = 1 - i * 0.185; block(f, C, 12.45, 2.6, i * 0.33, -0.9, y, stone, 'flrt'); block(N, C, 12.45 + i * 0.33 - 0.3, 2.7, 0.34, y - 0.06, y + 0.01, edge, 'flrt'); }
  const D = west(8.2); block(D, C, 0, 2.5, 0.12, 1, 4.95, dark, 'flrt'); block(D, C, 0.12, 1.5, 0.05, 1, 3.7, door, 'flrt'); D.open(C, 3.85, 0.12, 1.5, 0.75, dormerPane, { rise: 0.3, m: 0.05 }); block(D.near, C, 0.17, 0.05, 0.02, 1, 3.7, dark, 'f'); for (const x of [-0.37, 0.37]) for (const [y, h] of [[1.25, 0.8], [2.25, 1.2]]) block(D.near, C + x, 0.17, 0.45, 0.02, y, y + h, stuff(k, '#bb8450'), 'f');
}

function greenberg(k) {
  k.home(458, -1295); const f = k.at(456.7, -1289.88, -68.6, 34.5), N = f.near, F = k.F, FLOOR = 1.85; // +z faces the drive (west), +x is south
  const wall = stuff(k, '#b5958a', { mat: 'ashlar' }), base = stuff(k, '#a48279', { mat: 'ashlar' }), dark = stuff(k, '#51463f'), roof = stuff(k, '#bcc3cb', { roofMat: 'metal' }), pale = stuff(k, '#ccd1d6'), step = stuff(k, '#8f9290'), oak = stuff(k, '#c08a45', { trim: '#c08a45', glass: '#5d6468', win: { type: 'sash' } });
  const pane = stuff(k, '#51463f', { glass: '#59626a', win: { type: 'sash' } }), sheet = stuff(k, '#51463f', { glass: '#59626a', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 9, sill: 0 } });
  const body = (ring, y0, y1, s = wall) => f.prism(ring, y0, y1, s, { ...bare, under: false }), coping = (ring, y, h = 0.14, out = 0.12) => f.prism(offset(ring, out), y, y + h, pale, { plain: true, roof: pale });

  // the tall hall: a ledge, a second parapet set back, a hipped roof
  const HALL = [[-4.9, 6.9], [5.3, 6.9], [5.3, -11.3], [-4.9, -11.3]], UP = offset(HALL, -0.35); body(HALL, -4, 9.3); f.prism(offset(HALL, 0.06), -4, 2.3, base, { ...bare, under: false }); belt(f, HALL, 2.24, 0.06, 0.06, base, 't'); coping(HALL, 9.3); body(UP, 9.44, 10.15); coping(UP, 10.15);
  f.at(0.2, -2.2, 90).gable(0, 0, 17, 9, 10.2, 1.35, roof, { hip: 4.4, ov: 0 });
  // its bay window, dark metal in three tiers on a stone foot
  const P = [[-2.75, 6.8], [-2.75, 7.1], [-1.9, 7.1], [-1.1, 7.95], [1.1, 7.95], [1.9, 7.1], [2.75, 7.1], [2.75, 6.8]], X = 0.2, shift = r => r.map(([x, z]) => [x + X, z]), bay = shift(P); f.prism(shift([[-2, 6.8], [-2, 7.1], [-1.15, 8.02], [1.15, 8.02], [2, 7.1], [2, 6.8]]), -3, 1.75, base, solid);
  f.prism(bay, 1.75, 7.6, dark, bare); f.prism(offset(bay, 0.3), 7.6, 8.1, dark, bare); f.loft(offset(bay, 0.36), 8.1, offset(bay, 0.05), 8.35, pale, { top: true });
  for (const [g, L, i] of edges(f, bay)) if (i > 0 && i < 6) for (const [y, h] of [[1.95, 2.5], [4.7, 0.85], [5.8, 1.65]]) for (const [x, w] of i === 3 ? [[-0.55, 0.86], [0.55, 0.86]] : [[0, L - 0.3]]) g.open(x, y, 0, w, h, pane, { m: 0, proud: 0.03 });
  const south = f.at(5.3, 0, 90); for (const z of [-0.8, -4.6, -8.4]) south.open(-z, 7.6, 0, 0.6, 1.1, sheet, { m: 0.06 }); south.open(-4.3, FLOOR + 0.05, 0, 0.9, 2.7, sheet, { m: 0.08 });

  // the low part behind it: a hipped roof along the middle, flat ones to the east
  const MID = [[-21.3, -1], [-4.9, -1], [-4.9, -8.1], [-21.3, -8.1]], EAST = [[-18.9, -8], [-0.7, -8], [-0.7, -19.7], [-18.9, -19.7]], UPPER = [[-13.8, -8], [-4.5, -8], [-4.5, -15], [-13.8, -15]], FRONT = [[-14.1, 3.9], [-4.9, 3.9], [-4.9, -1], [-14.1, -1]];
  body(MID, -1.5, 6.4); f.prism(offset(MID, 0.3), 6.4, 6.62, pale, bare); f.at(-13.1, -4.55).gable(0, 0, 17.4, 7.75, 6.62, 1.35, roof, { hip: 3.4, ov: 0 });
  for (const [ring, y] of [[EAST, 4.75], [UPPER, 6], [FRONT, 6.2]]) { body(ring, ring === EAST ? -5 : ring === FRONT ? 0 : 4, y); f.cap(ring, y - 0.3, pale); f.parapet(ring, y - 0.05, 0.35, wall); belt(f.far, ring, y + 0.3, 0.12, 0.08, pale, ''); }
  const lights = (g, x, w, y, h, n) => { block(g, x, 0, w + 0.24, 0.1, y - 0.1, y + h + 0.14, dark, 'flrt'); for (let i = 0; i < n; i++) g.open(x + ((i + 0.5) / n - 0.5) * w, y, 0.1, w / n - 0.12, h, pane, { m: 0, proud: 0.02 }); };
  lights(f.at(-18.8, -1), 0, 2.7, FLOOR + 0.05, 3.1, 3);

  // the porch round its corner: latticed posts and frieze, a wide flat arch before the doors, a skirt of metal roof
  const Z = 5.9, E = 6.4, W0 = -16.2, y1 = 5.05, y2 = 5.65; f.prism([[-16.4, 6.2], [-4.9, 6.2], [-4.9, 3.8], [-14, 3.8], [-14, -1], [-16.4, -1]], -0.5, FLOOR, base, { plain: true, top: true, roof: step, under: false });
  block(f, (W0 - 0.3 - 4.9) / 2, Z - 0.3, -4.9 - W0 + 0.3, 0.6, y1, y2, dark, 'fbu'); { const g = f.at(W0, 2.45, -90); block(g, 0, -0.3, 6.9, 0.6, y1, y2, dark, 'fbu'); }
  const eave = [[-16.95, E], [-4.9, E]], up = 6.15, ey = 5.72; f.face([[-16.95, ey, E], [-4.9, ey, E], [-4.9, up, 3.9], [-14.1, up, 3.9]], roof, { flags: F.ROOF, out: [0, 1, 0] }); f.face([[-16.95, ey, E], [-14.1, up, 3.9], [-14.1, up, -1], [-16.95, ey, -1]], roof, { flags: F.ROOF, out: [0, 1, 0] });
  f.prism([...eave, [-4.9, 3.9], [-14.1, 3.9], [-14.1, -1], [-16.95, -1]], y2 - 0.05, ey, pale, bare);
  const screen = (g, x0, x1, a, b) => { const w = x1 - x0, h = b - a, n = Math.max(1, Math.round(h / (w > h ? h : w) / 0.9)), c = w > h ? Math.max(1, Math.round(w / h)) : 1, t = 0.035, bar = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [-(q[1] - p[1]) / L * t, (q[0] - p[0]) / L * t]; for (const s of [1, -1]) g.near.face([[p[0] - u[0], p[1] - u[1], 0], [q[0] - u[0], q[1] - u[1], 0], [q[0] + u[0], q[1] + u[1], 0], [p[0] + u[0], p[1] + u[1], 0]], dark, { out: [0, 0, s] }); };
    for (let i = 0; i < c; i++) for (let j = 0; j < n; j++) { const l = x0 + i / c * w, r = x0 + (i + 1) / c * w, d = a + j / n * h, e = a + (j + 1) / n * h; bar([l, d], [r, e]); bar([l, e], [r, d]); } };
  const stile = (g, x, y = FLOOR, top = y1) => g.box(x, 0, 0.13, 0.2, y, top, dark, { ...bare, under: false }), post = (g, x, w = 0.8, top = y1) => { stile(g, x - w / 2 + 0.06, FLOOR, top); stile(g, x + w / 2 - 0.06, FLOOR, top); screen(g, x - w / 2 + 0.12, x + w / 2 - 0.12, FLOOR + 0.05, top); }, frieze = (g, a, b, top = y1) => { block(g, (a + b) / 2, -0.06, b - a, 0.12, top - 0.62, top - 0.54, dark, 'fbtu'); screen(g, a, b, top - 0.54, top); };
  const g = f.at(0, Z), h = f.at(W0, 0, -90), px = [-15.9, -13.1, -7.95, -5.35]; for (const x of px) post(g, x); frieze(g, -15.5, -13.5); frieze(g, -7.55, -5.75); g.at(0, 0.09).arches([-12.7, 0], [-8.35, 0], 4.25, y1, dark, { spring: 0, w: 4.3, rise: 0.72, depth: 0.18 });
  post(h, Z - 0.35); post(h, 1.2); frieze(h, 1.6, Z - 0.75);
  const D = f.at(-9.7, 3.9); block(D, 0, 0, 2.5, 0.12, FLOOR, 4.75, dark, 'flrt'); for (const x of [-0.46, 0.46]) D.open(x, FLOOR + 0.1, 0.12, 0.7, 2.45, oak, { m: 0.1, proud: 0.04 });

  // broad steps between low walls
  for (let i = 0; i < 7; i++) { const z = 6.2 + (i + 1) * 0.5, l = -14.3 - i * 0.7, r = -9 + Math.max(0, i - 2) * 0.55; f.prism([[l, z], [r, z], [r, 6.1], [l, 6.1]], 0, FLOOR - (i + 0.6) * 0.13, step, solid); block(N, (l + r) / 2, z - 0.1, r - l + 0.06, 0.13, FLOOR - (i + 0.6) * 0.13 - 0.04, FLOOR - (i + 0.6) * 0.13 + 0.01, pale, 'flrt'); }
  block(f, -6.95, 6.1, 4.1, 1.55, -0.6, 2.6, base, 'flrt'); block(f, -17.2, 6.15, 4.4, 0.4, 0, 2.55, base, 'flrtb'); for (const [a, b] of [[-19.3, -15.1], [-8.9, -5]]) balustrade(N, [a, a < -15 ? 6.35 : 7.5], [b, a < -15 ? 6.35 : 7.5], 2.58, 0.5, dark, { gap: 0.3, post: 0.05, t: 0.035 });
  f.pave([[-18.5, 9.7], [-6.8, 9.7], [-9, 6.2], [-14.3, 6.2]], null); // no grass through the steps

  // the second porch, on the south side: a terrace on a stone base, a hipped metal roof on latticed posts
  f.prism([[5.3, 6.6], [8.9, 6.6], [8.9, -11.3], [5.3, -11.3]], -4.5, FLOOR - 0.1, base, { plain: true, roof: step }); f.prism([[5.2, 6.6], [8.9, 6.6], [8.9, 6.25], [5.2, 6.25]], FLOOR - 0.1, FLOOR + 0.1, base, solid);
  const s0 = 2.6, s1 = -11.6, sx = 9.1, sy = 6.6; f.face([[sx, ey, s0], [sx, ey, s1], [5.3, sy, s1 + 2.6], [5.3, sy, s0 - 2.6]], roof, { flags: F.ROOF, out: [1, 1, 0] }); f.face([[5.3, ey, s0], [sx, ey, s0], [5.3, sy, s0 - 2.6]], roof, { flags: F.ROOF, out: [0, 1, 1] }); f.face([[5.3, ey, s1], [sx, ey, s1], [5.3, sy, s1 + 2.6]], roof, { flags: F.ROOF, out: [0, 1, -1] });
  f.prism([[5.3, s0], [sx, s0], [sx, s1], [5.3, s1]], ey - 0.07, ey, pale, { ...bare, under: false }); f.prism([[5.3, 2.2], [8.85, 2.2], [8.85, -11.2], [5.3, -11.2]], y1, y2, dark, bare);
  const sw = f.at(0, 2), ss = f.at(8.65, 0, 90); post(sw, 8.35); frieze(sw, 5.35, 7.95); post(ss, -1.65); for (const z of [-2.4, -6.7, -10.9]) f.box(8.6, z, 0.3, 0.3, FLOOR - 0.1, y1, dark, solid);
  balustrade(N, [8.8, 6.4], [8.8, -11.2], FLOOR - 0.1, 1, dark, { gap: 0.45, post: 0.06, t: 0.04 }); balustrade(N, [5.35, 6.4], [8.8, 6.4], FLOOR + 0.1, 0.8, dark, { gap: 0.45, post: 0.06, t: 0.04 });

  // the glazed passage that bends round to Betts House
  const court = [[-41.6, -17.6], [-35, -12.6], [-31.3, -10], [-27.6, -8.1], [-24.5, -7.3], [-21.2, -7]], rear = [[-19, -10.8], [-26.5, -11.6], [-30.8, -14], [-34.2, -16.2], [-39.1, -20.2]], LINK = [...court, ...rear]; f.prism(LINK, -2.5, 4.5, base, { ...bare, under: false }); f.prism(offset(LINK, 0.35), 4.5, 4.78, pale, { plain: true, roof });
  for (const [e, L, i] of edges(f, LINK)) if (i < 5) { if (i < 4) lights(e, 0, L - 0.7, FLOOR + 0.05, 2.35, Math.round(L / 1.1)); else lights(e, 0, 2.3, FLOOR + 0.05, 2.35, 3); }
}
