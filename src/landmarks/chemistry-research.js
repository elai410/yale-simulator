// Class of 1954 Chemistry Research Building (Bohlin Cywinski Jackson, 2005), after photographs of its north side, its court and its Prospect
// Street end. The scan had roofed its court over with splinters: here the court is open again, with its lawns, its walk to the door and the
// gateway from Prospect Street. No photograph shows the east end or the service block behind it: they are left plain.
import { rect } from '../landmark-kit.js';
import { slab, stuff } from './arts-parts.js';

export const name = 'Class of 1954 Chemistry', replaces = ['w363820904', 'w363820906', 'w363820907', 'm6304'];
const BRICK = { mat: 'brick', trim: '#a07664', roof: '#8d8983' }, plain = { plain: true }, FOOT = -2.5, TOP = 14.2;

export function build(k) {
  k.home(400, -962); const f = k.at(399.39, -966.17, -16.39, 20.2), brick = stuff(k, '#7f5b4f', BRICK), stone = stuff(k, '#a07664'), zinc = stuff(k, '#a9afb2', { mat: 'clapboard' }), iron = stuff(k, '#2b2d30');
  const pane = stuff(k, '#343a40', { glass: '#4a5966', win: { type: 'grid', w: 1.15, h: 2.5, sp: 3 } }), door = stuff(k, '#343a40', { glass: '#3d4a55', win: { type: 'curtain_wall', w: 1, h: 3, sp: 1, sill: 0 } });
  const strip = stuff(k, '#454b51', { glass: '#4a5966', floorH: 4.1, win: { type: 'ribbon', w: 1.4, h: 2.75, sp: 1.55, sill: 0.35 } });
  // the body and its corners: a low tower at either end of the north side, one at each end of the court, metal housings on the roof
  f.prism([[-42.9, 4], [-19, 4], [-19, 5.3], [-7.7, 5.3], [-7.7, 2.3], [32.7, 2.3], [43.4, 2.3], [43.4, -17.4], [-42.9, -17.4]], FOOT, TOP, brick, plain); f.prism([[-41, 1], [42, 1], [42, -16], [-41, -16]], TOP, 15.1, zinc, { ...plain, roof: brick });
  const tower = (r, y) => { f.prism(r, FOOT, y, brick, plain); f.band(r, y - 2.7, 0.4, 0.07, stone); f.band(r, y - 0.25, 0.25, 0.05, stone); }; tower([[-45.1, -16.4], [-35, -16.4], [-35, -20.5], [-45.1, -20.5]], 18.9); tower([[35.4, -16.6], [45.5, -16.6], [45.5, -20.6], [35.4, -20.6]], 19); tower([[32.7, 4.2], [40.8, 4.2], [40.8, -3.7], [32.7, -3.7]], 18.3);
  for (const [x, w] of [[-6.8, 7.6], [19, 7]]) f.box(x, -12, w, 10, 15.1, 18.9, zinc, { ...plain, roof: brick });
  // a pier that leans back as it rises, W wide at x: D deep at the foot, d at the top; with its stone cap
  const pier = (g, x, W, D, d, y1) => { const a = x - W / 2, b = x + W / 2; g.face([[a, FOOT, D], [b, FOOT, D], [b, y1, d], [a, y1, d]], brick, { out: [0, 0, 1] }); for (const [X, o] of [[a, -1], [b, 1]]) g.face([[X, FOOT, 0], [X, FOOT, D], [X, y1, d], [X, y1, 0]], brick, { out: [o, 0, 0] }); g.box(x, d / 2, W + 0.1, d + 0.1, y1 - 0.02, y1 + 0.28, stone, plain); };
  // the north side: thirteen bays between leaning piers, each a strip of glass two storeys high under a zinc hood; an arched door in the second
  { const g = f.at(0, -17.4, 180), n = 13, P = 70 / n; for (let i = 0; i <= n; i++) pier(g, -35 + Math.min(69.4, Math.max(0.6, i * P)), 1.15, 2.1, 0.75, 13.9);
    for (let i = 0; i < n; i++) { const x = -35 + (i + 0.5) * P; g.wall([x - 1.55, 0.09], [x + 1.55, 0.09], 4.9, 13, strip, { bays: 2 }); slab(g.near, x - 1.8, x + 1.8, 4.65, 4.9, 0, 0.2, stone); slab(g, x - 2, x + 2, 13, 13.9, 0, 0.4, zinc);
      if (i === 1) { g.open(x, 0, 0, 3.3, 3.1, door, { rise: 0.8, m: 0.1 }); slab(g.near, x - 2.1, x + 2.1, 3.3, 3.75, 0, 0.12, stone); } else if (i > 1) { for (const t of [-0.7, 0.7]) g.open(x + t, 0.8, 0, 1.15, 2.3, pane, { m: 0.05 }); slab(g.near, x - 1.6, x + 1.6, 3.2, 3.55, 0, 0.12, stone); } } }
  // the court: seven bays with windows in pairs, sunshades over the upper ones, stone panels between, zinc hoods; the door in the middle
  { const n = 7, P = 40.4 / n, g = f.at(-7.7, 2.3); for (let i = 1; i < n; i++) { pier(g, i * P, 2.3, 0.95, 0.6, TOP); slab(g, i * P - 0.95, i * P - 0.55, FOOT, 6.6, 0.8, 0.5, brick); }
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * P, near = g.near;
      for (const t of [-0.92, 0.92]) for (const y of [5.2, 9.6]) { g.open(x + t, y, 0, 1.2, 2.5, pane, { m: 0.05 }); near.box(x + t, 0.35, 1.35, 0.7, y + 2.12, y + 2.18, iron, plain); } for (const y of [5, 9.4]) slab(near, x - 1.65, x + 1.65, y - 0.05, y + 0.12, 0, 0.12, stone); for (const t of [-0.92, 0.92]) slab(near, x + t - 0.6, x + t + 0.6, 8, 9.3, 0, 0.06, stone);
      if (i === 3) { g.open(x, 0.05, 0, 3, 3.2, door, { m: 0.1 }); g.box(x, 0.12, 3.6, 0.24, 3.35, 3.7, stone, plain); } else { for (const t of [-0.62, 0.62]) g.open(x + t, 0.75, 0, 1.1, 2.4, pane, { m: 0.05 }); slab(near, x - 1.4, x + 1.4, 3.2, 3.5, 0, 0.12, stone); }
      g.face([[x - 1.75, 12.55, 1.3], [x + 1.75, 12.55, 1.3], [x + 1.75, 13.9, 0.1], [x - 1.75, 13.9, 0.1]], zinc, { out: [0, 1, 1] }); g.face([[x - 1.75, 12.5, 0], [x + 1.75, 12.5, 0], [x + 1.75, 12.5, 1.3], [x - 1.75, 12.5, 1.3]], zinc, { out: [0, -1, 0] }); } }
  // three lights side by side between stone mullions: on the towers of the court
  const three = (g, x, y, h) => { for (const t of [-1.05, 0, 1.05]) g.open(x + t, y, 0, 0.85, h, pane, { m: 0.04 }); slab(g.near, x - 1.7, x + 1.7, y - 0.35, y - 0.05, 0, 0.12, stone); slab(g.near, x - 1.7, x + 1.7, y + h + 0.05, y + h + 0.4, 0, 0.12, stone); };
  three(f.at(37.2, 4.2), 0, 5.2, 3.3); three(f.at(37.2, 4.2), 0, 10, 4.6); three(f.at(-12.9, 5.3), 0, 9.6, 2.7);
  // the end on Prospect Street: a bay of glass between two walls that stand out like blades, and north of it a plain wall with one column of windows
  { const g = f.at(-42.9, 0.2, -90), S = 15.4; for (const t of [-1, 1]) { const r = rect(t * 3, 0.8, 0.8, 3.6); g.prism(r, FOOT, S, brick, plain); g.band(r, 12.6, 0.35, 0.06, stone); g.band(r, S - 0.2, 0.2, 0.05, stone); g.band(r, FOOT, 3.3, 0.12, stone); }
    g.box(0, 0.5, 5.2, 1, FOOT, 4.6, brick, plain); g.face([[-2.6, 4.6, 1], [2.6, 4.6, 1], [2.6, 5.2, 0.5], [-2.6, 5.2, 0.5]], stone, { out: [0, 1, 1] }); g.box(0, 0.25, 5.2, 0.5, 4.6, 13.7, stone, plain);
    for (const y of [5.3, 9.9]) for (const [x, w] of [[-1.72, 1.25], [0, 1.6], [1.72, 1.25]]) g.open(x, y, 0.5, w, 2.95, pane, { m: 0.03 }); for (const t of [-0.93, 0.93]) g.box(t, 0.65, 0.16, 0.5, 5.1, 14.2, stone, plain);
    for (const t of [-0.6, 0.6]) g.open(t, 1, 1, 1, 2.5, pane, { m: 0.05 }); g.box(0, 1.05, 2.9, 0.2, 3.55, 4, stone, plain);
    const w = f.at(-42.9, -10.6, -90); for (const y of [5.4, 9.9]) for (const t of [-0.45, 0.45]) w.open(t, y, 0, 0.75, 2.3, pane, { m: 0.12 }); slab(w, -1, 1, 7.85, 9.75, 0, 0.1, stone); slab(w.near, -1.1, 1.1, 5, 5.3, 0, 0.15, stone); for (const t of [-0.45, 0.45]) w.open(t, 1.2, 0, 0.5, 1.1, pane, { m: 0.04 }); slab(w, -5.7, 6, 12.1, 12.45, 0, 0.08, stone); slab(w, -5.7, 6, 13.95, 14.3, 0, 0.08, stone); }
  // the gateway between it and Kline Chemistry: a room with a row of windows over a flattened arch, its iron gates standing open
  { const L = 11.7, y0 = 4.7, W = [[-28.2, 4], [-28.2, 15.7]], E = [[-17.8, 15.7], [-17.8, 4]]; for (const [a, b] of [W, E]) f.arches(a, b, FOOT, y0 + 0.1, brick, { n: 1, w: 6.2, spring: 5.2, rise: 1.5, depth: 0.7, trim: stone });
    f.prism([[-28.2, 15.7], [-17.8, 15.7], [-17.8, 4], [-28.2, 4]], y0, 9.2, brick, { ...plain, under: true }); f.cap([[-28.2, 15.7], [-17.8, 15.7], [-17.8, 4], [-28.2, 4]], y0, stone, { up: false }); f.box(-23.2, 9.85, 12.2, 11.7, 9.2, 9.45, zinc, plain); f.cap(rect(-23.2, 9.85, 12.2, 11.7), 9.19, stone, { up: false });
    for (const z of [4.95, 14.75]) for (const t of [-1, 1]) f.wall(t < 0 ? [-18.4, z + (z < 9 ? 1.75 : -1.75)] : [-27.6, z + (z < 9 ? 1.75 : -1.75)], t < 0 ? [-27.6, z + (z < 9 ? 1.75 : -1.75)] : [-18.4, z + (z < 9 ? 1.75 : -1.75)], FOOT, y0, brick, plain);
    const g = f.at(-28.2, 9.85, -90); for (let i = 0; i < 7; i++) g.open((i - 3) * 1.55, 7.3, 0, 1.25, 1.35, pane, { m: 0.05 }); slab(g.near, -5.8, 5.8, 6.95, 7.2, 0, 0.12, stone); for (const [a, b, c, d] of [[-3.75, -3.1, FOOT, 3], [3.1, 3.75, FOOT, 3]]) slab(g, a, b, c, d, 0, 0.08, stone); slab(g, -3.75, 3.75, 4.25, 5.1, 0, 0.1, stone);
    for (const z of [6.95, 12.75]) { const q = f.at(-25.6, z, 0).near; for (const y of [0.15, 1.9, 3]) q.box(0, 0, 3, 0.06, y, y + 0.07, iron, plain); for (let i = 0; i <= 12; i++) q.box(-1.5 + i * 0.25, 0, 0.04, 0.04, 0.1, 3.1, iron, plain); } }
  // the low passage on the court's east side with a glass door under a zinc edge, and the service block behind (plain)
  { f.prism([[32, 29.4], [44.6, 29.4], [44.6, 2], [32, 2]], FOOT, 4.4, brick, plain); const g = f.at(32, 0, -90); slab(g, 3, 29, 3.5, 4.5, 0, 0.7, zinc); g.open(8.5, 0, 0, 3, 3, door, { m: 0.12 }); g.open(4.9, 0.8, 0, 0.8, 2, pane, { m: 0.05 });
    f.prism([[52.4, -1.8], [60.6, -1.8], [66.5, 13.3], [66.5, 30.2], [54.8, 30.2], [54.7, 25.1], [44.6, 25.1], [44.6, 21.5], [53.5, 21.4], [53.3, 8], [52.4, 8]], FOOT, 4.1, brick, plain); f.box(62.6, 7.8, 7.9, 11.6, 4.1, 8, brick, plain); f.box(65.9, 26.6, 3.8, 7.2, FOOT, 7.3, brick, plain); }
  // the ground of the court: slabs along the building with strips of brick, two lawns, the walk to the door between brick edges
  const R = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], SLAB = '#c9c6bf', RED = '#a8705a', X = 12.5; f.pave(R(-28, 32, 2, 31), SLAB); f.pave(R(-11, X - 3.7, 13, 29.5), '#6b9457'); f.pave(R(X + 3.7, 30.5, 15, 29.5), '#6b9457');
  for (const x of [X - 3.7, X + 2.9]) f.pave(R(x, x + 0.8, 3.4, 29.5), RED); for (const x of [-1.9, 3.9, 21.1, 26.9]) f.pave(R(x - 0.25, x + 0.25, 3.4, x < X ? 13 : 15), RED);
}
