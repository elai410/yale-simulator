// Berkeley College along Elm Street, after street photographs of August 2024 and June 2025;
// places on the ground off the state's aerial photograph of March 2023 (called by berkeley-wlh.js, whose tools come in as h).
import { archRing, block, gardenWall, ironGate } from './college-parts.js';

const SIDES = [-1, 1];
const row = (f, x, y, z, gap, w, hgt, s, rise = w * 0.8) => { for (const i of [-1, 0, 1]) f.open(x + i * gap, y, z, w, hgt, Array.isArray(s) ? s[i + 1] : s, { rise, m: 0.13, proud: 0.05 }); }; // three pointed lights
const quatrefoil = (m, y, { lime, dark }) => { const disc = (x, y, r, z, s, n) => m.face(Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * Math.PI; return [x + Math.sin(a) * r, y + Math.cos(a) * r, z]; }), s, { out: [0, 0, 1] }); disc(0, y, 0.68, 0.06, lime, 16); for (const u of SIDES) for (const v of SIDES) disc(u * 0.22, y + v * 0.22, 0.21, 0.1, dark, 8); };
// what the two gables have in common: a bay (rows: the sills of its storeys, top: its roof), four lights in front, between flat lights in the wall, and high up a window of four lights
const upper = (g, h, rows, top) => { const m = g.near; h.bay(g, 0, 2.5, 0.6, 0.5, 5.6, top, h.lime, null, rows, 1.5); h.lights(m, 0, 12.2, 3.3, 1.05); m.box(0, 0.05, 0.3, 0.14, 11.9, 13.4, h.lime, { plain: true, top: false }); for (const y of rows) for (const t of SIDES) { h.lights(m.at(0, 0.6), t * 0.62, y, 1.05, 1.5, { m: 0.1 }); m.open(t * 2.12, y, 0, 0.46, 1.5, h.pane, { rise: 0.2, m: 0.13, proud: 0.1 }); } };

// The gable at High Street: under the bay a storey that stands forward, with a deep traceried window, a stone for the college's arms and the gate, its leaves open into the passage to the court (in the pictures they are shut)
export function highGable(g, h) {
  const { rubble, lime, cope, dark, slab, trac, k } = h, m = g.near, Z = 0.45;
  h.gable(g, 11, [13.1, 13.1], 0, 18, rubble, 4.85); for (const [p, q] of [[[-5.5, -0.6], [-5.5, 0]], [[-5.5, 0], [1.25, 0]], [[3.97, 0], [5.5, 0]], [[5.5, 0], [5.5, -0.6]]]) g.wall(p, q, -1.5, 4.85, rubble, { plain: true }); // (left open: the gate)
  quatrefoil(m, 15, h); upper(g, h, [6.15, 9.15], 11.9); m.box(0, 0.04, 10.9, 0.12, 13.42, 13.54, cope, { plain: true });
  g.wall([-5.5, Z], [-4.35, Z], -1.5, 4.9, rubble, { plain: true }); g.arches([-4.35, Z], [-0.85, Z], -1.5, 4.9, rubble, { w: 2.7, spring: 4, rise: 1.7, depth: Z, back: false, trim: lime }); archRing(m, -2.6, Z, 2.72, 1.6, 2.5, 1.72, 0.2, 0.08, lime);
  g.open(-2.6, 1.95, 0.02, 2.25, 2.1, trac, { rise: 1.6, m: 0.12, proud: 0.05 }); m.box(-2.6, 0.2, 2.68, 0.4, -1.5, 1.84, lime, { plain: true, roof: lime });
  g.box(0.02, Z / 2, 1.8, Z, -1.5, 4.9, rubble, { plain: true, top: false }); g.box(-0.1, Z + 0.1, 1.6, 0.2, -1.5, 3.5, rubble, { plain: true, roof: lime }); h.ledge(m.at(-0.1, Z), -0.85, 0.85, 0.26, 3.5, 0.14); block(m, -0.1, Z + 0.05, 1.6, 0.1, 3.6, 4.9, lime, 'flr');
  g.arches([0.92, Z + 0.05], [4.3, Z + 0.05], -1.5, 4.9, lime, { w: 2.75, spring: 4, rise: 1.6, depth: 0.25, back: false }); g.arches([0.95, 0.25], [4.25, 0.25], -1.5, 4.8, lime, { w: 2.2, spring: 4, rise: 1.3, depth: 0.25, back: false });
  archRing(m, 2.61, Z + 0.05, 2.8, 2.3, 2.5, 1.63, 0.15, 0.1, lime, { jambs: false }); for (const x of [1.04, 4.18]) { block(m, x, Z + 0.12, 0.16, 0.16, 1.4, 4.1, lime, 'flr'); m.pinnacle(x, Z + 0.12, 4.1, 0.2, 0.7, lime); }
  ironGate(g.at(2.61, 0, 0, 1.38), 2.2, 1.9, -0.08); m.box(2.61, 0.55, 2.7, 1.1, -1.5, 1.38, slab, { plain: true, roof: slab });
  h.ledge(g, -5.5, 4.35, 0.55, 4.9, 0.35); block(m, 0, 0.6, 3.6, 0.3, 4.95, 5.3, lime, 'flrtu');
  h.prop(g, -5.07, 0.86, 0.95, 5.3, 0.6); h.prop(g, 4.9, 1.05, 1, 6.2, 0.35); h.buttress(g, 4.9, 0.95, [[9.3, 0.62], [11.9, 0.38]]);
  bed(g, [[-5.4, 1.75], [0.1, 1.75], [0.55, 1.45], [0.6, 0.7]], [[-5.4, 0.45], [-5.4, 1.75], [0.1, 1.75], [0.55, 1.45], [0.6, 0.45]], slab);
}
const bed = (g, line, area, slab) => { gardenWall(g.near, line, 0.3, slab, slab, { th: 0.24 }); g.pave(area, '#4f7345'); }; // a low planted border behind a stone curb

// The dining hall: tall windows with a transom between shallow buttresses, under a corbelled eave; at its west end a wall with two rows of
// three small lights. The gateway at its other end (local x 10.9 to 15.36) stays as berkeley-wlh.js has it: trees hide that spot in the pictures.
export function diningHall(g, h) {
  const { rubble, lime, cope, dark, trac, pane, slab, T } = h, m = g.near, E = 10.3, W = -11, blind = h.of({ wall: '#cfc2a6', glass: '#a39a86', mat: 'plain' }, { type: 'arched', w: 1, h: 2, sp: 9, sill: 1 });
  g.wall([-15.65, 0], [10.9, 0], -1.5, T, rubble, { plain: true }); h.ledge(m, W, E, 0.2, 3.75, 0.22);
  for (const u of [-9.05, -4.95, -0.85, 3.3, 7.45]) { g.open(u, 4.2, 0, 2, 4.45, trac, { rise: 1.6, m: 0.24, proud: 0.1 }); block(m, u, 0.13, 2, 0.08, 5.35, 5.5, lime, 'ftu'); archRing(m, u, 0.08, 2.5, 6.95, 7.05, 1.88, 0.12, 0.1, lime, { jambs: false }); }
  for (const u of [-11, -7, -2.9, 1.2, 5.4, 9.5]) { h.prop(g, u, 1.05, 0.5, 7, 0.16); h.prop(g, u, 1.05, 0.3, 7.9, 0.2); }
  const eave = h.of({ wall: '#5c636a', trim: '#5c636a', roof: '#5c636a', mat: 'plain', roofMat: 'plain' }); block(m, 1.55, 0.06, 34.5, 0.5, T - 0.06, T + 0.14, eave, 'flrtu'); block(m, 1.55, 0.05, 34.4, 0.1, T - 0.24, T - 0.06, lime, 'fu'); for (let x = W + 0.6; x < 18.6; x += 0.86) block(m, x, 0.09, 0.2, 0.18, T - 0.44, T - 0.24, lime, 'flru');
  for (let i = 0; i < 12; i++) m.face([[-15.4 + i * 0.35, T - 0.24, 0.07], [-15.05 + i * 0.35, T - 0.24, 0.07], [-15.225 + i * 0.35, T - 0.5, 0.07]], lime, { out: [0, 0, 1] }); // the carved frieze over the west end
  g.box(-13.6, 0.2, 4.1, 0.4, -1.5, 5.3, rubble, { plain: true, top: false }); h.ledge(g, -15.65, -11.5, 0.46, 5.3, 0.45); row(m, -13.45, 6, 0, 0.78, 0.5, 1.55, [pane, blind, blind]); row(m, -13.25, 3.05, 0.4, 0.7, 0.46, 1.6, pane);
  for (const [r, z, s] of [[1, 0.06, lime], [0.62, 0.1, dark]]) m.face([[0, 0.48], [0.2, 0.2], [0.24, 0], [0.2, -0.2], [0, -0.48], [-0.2, -0.2], [-0.24, 0], [-0.2, 0.2]].map(([x, y]) => [-13.45 + x * r, 8.65 + y * r, z]), s, { out: [0, 0, 1] }); // the almond-shaped window
  for (let i = 0; i < 12; i++) if ((i + (i / 6 | 0)) % 2 === 0) block(m, -14.4 + i % 6 * 0.4, 0.41, 0.4, 0.02, 2.2 + (i / 6 | 0) * 0.3, 2.5 + (i / 6 | 0) * 0.3, lime, 'f'); // a chequer of pale stones
  row(m, 16.6, 3.05, 0, 0.7, 0.46, 1.6, pane); h.ledge(g, 15.4, 17.8, 0.3, 5.9, 0.3); block(m, 16.4, 0.05, 0.1, 0.04, 8.5, 9.1, dark, 'f'); block(m, 16.4, 0.05, 0.3, 0.04, 8.8, 8.9, dark, 'f'); h.prop(g, 18.3, 1, 0.7, 6.2, 0.35); h.prop(g, 18.3, 0.9, 0.4, 10.2, 0.4);
  bed(g, [[-15.4, 1.6], [E, 1.6]], [[-15.4, 0.4], [-15.4, 1.6], [E, 1.6], [E, 0]], slab);
}

// The next gable, towards Cross Campus: the bay's lower storey over a plain stone panel, between two rows of three small lights. What stands
// over that storey is behind a tree in every picture: plain wall
export function campusGable(g, h) {
  const { rubble, lime, cope, pane } = h, m = g.near; h.gable(g, 10.7, [12.74, 12.3], -0.2, 17.3); quatrefoil(m, 14.6, h); upper(g, h, [6.15], 8.05);
  g.box(0, 0.15, 10.7, 0.3, -1.5, 4.9, rubble, { plain: true, top: false }); h.ledge(g, -5.35, 5.35, 0.36, 4.9, 0.35); block(m, 0, 0.45, 3.5, 0.6, 5.05, 5.3, lime, 'flrtu'); block(m, 0, 0.36, 1.35, 0.14, 3.75, 4.9, lime, 'flr'); h.ledge(m.at(0, 0.3), -0.72, 0.72, 0.2, 3.6, 0.15);
  for (const t of SIDES) row(m, t * 2.85, 2.6, 0.3, 0.74, 0.46, 1.5, pane); block(m, 0, 0.33, 10.7, 0.08, 1.75, 1.9, cope, 'ftu');
}
