// Sheffield-Sterling-Strathcona Hall (Zantzinger, Borie & Medary, 1930-32), Grove and Prospect Streets: "SSS". Two long limestone
// wings meet in a tower set cornerwise to the crossing. Octagonal turrets at its corners reach 52 m; between them, on every face, a
// pair of very tall traceried windows. The measured wings stay; the tower and its porch are modelled here.
import { ngon, offset, rect } from '../landmark-kit.js';
import { archRing, lantern, oriel, shield } from './college-parts.js';

export const name = 'Sheffield-Sterling-Strathcona Hall';
const LIME = { wall: '#c2b9a5', mat: 'ashlar', trim: '#d2cab8', roof: '#74818d', glass: '#434c59', crenel: 0 }, HALL = ['gothic', { ...LIME, win: { type: 'tudor', w: 2, h: 2.2, sp: 3.7, sill: 1.25 }, floorH: 3.95, door: 0 }];
export const styles = { w217270625: HALL, m6347: HALL };
export const cuts = [[[177.4, -158.7], [182.5, -155.1], [183.9, -150.4], [178, -146], [173.3, -147.7], [171.2, -154.9]], [[166.2, -151.5], [170.2, -153.7], [173, -146.8], [169.1, -145]],
  [[174.3, -186.2], [175.5, -186.2], [175.5, -185], [174.3, -185]], [[213.9, -129.7], [214.6, -129.4], [214.4, -128.7], [213.6, -129.0]]]; // the tower, the porch, a roof on Prospect Street that ran on past its ridge, a block on the east gable

export function build(k) {
  k.home(185, -150); const f = k.at(192.77, -159.65, -20.59, -2), t = f.at(-12.2, 11.8, -45), F = k.F, A = 4.7, C = 4.25; // t: the tower, +z looking out over the crossing
  const bare = { ...LIME, roof: '#b3aa97', win: { type: 'none' }, base: null, door: 0 }, own = (win, o) => k.style('gothic', { ...bare, ...o, win: { w: 1, h: 2, sp: 9, sill: 1, ...win } });
  const stone = k.style('gothic', bare), light = own({ type: 'tracery' }), small = own({ type: 'arched' }), niche = own({ type: 'door' }, { doorCol: '#94897a' }), oak = own({ type: 'door' }, { doorCol: '#9c5f3e', trim: '#84513a' }), pane = own({ type: 'door' }, { doorCol: '#414a55', trim: '#84513a' }), wood = own({ type: 'door' }, { doorCol: '#74503f' }), tud = own({ type: 'tudor' }), hall = k.style(...HALL), dusk = own({}, { wall: '#aba08c', mat: 'plain' }), blue = own({}, { wall: '#335f8e', mat: 'plain' }), navy = own({}, { wall: '#36456a', mat: 'plain' }), P = { plain: true };
  const oct = (x, z, r) => ngon(x, z, r / Math.cos(Math.PI / 8), 8);

  t.box(0, 0, A * 2, A * 2, -1.5, 42.9, stone, P); t.near.band(rect(0, 0, A * 2, A * 2), 40.8, 0.3, 0.14, stone, { slope: 0.15 });
  for (const x of [-C, C]) for (const z of [-C, C]) { // the corner turrets, slimmer at each stage, under faceted caps
    const o = r => oct(x, z, r), ring = (r0, y0, r1, y1) => t.loft(o(r0), y0, o(r1), y1, stone, { flags: F.TRIM });
    t.prism(o(1.8), -1.5, 23.8, stone, { plain: true, top: false }); ring(1.8, 23.8, 1.55, 24.6); t.prism(o(1.55), 24.6, 40, stone, { plain: true, top: false }); ring(1.55, 40, 1.3, 40.9); t.prism(o(1.3), 40.9, 48.3, stone, { plain: true, top: false }); ring(1.3, 48.3, 1, 49.2);
    t.prism(o(1), 48.8, 50.4, stone, { plain: true, top: false }); t.near.band(o(1), 50.25, 0.2, 0.08, stone); t.spire(o(1.07), 50.4, 52.1, stone, { flags: F.TRIM });
    for (let i = 0; i < 8; i++) { const g = t.near.at(x, z, i * 45), T = { out: [0, 0, 1] }; g.face([[-0.48, 48, 1.36], [0.48, 48, 1.36], [0, 49.5, 1.3]], stone, T); for (const q of [-1, 1]) g.face([[q * 0.48, 48, 1.36], [0, 49.5, 1.3], [0, 49.5, 0.98], [q * 0.4, 48.4, 0.98]], stone, { flags: F.TRIM, out: [q, 0.6, 0] }); }
    for (const q of [0, 90, 180, 270]) t.near.at(x, z, q).box(0, 1.32, 0.5, 0.1, 47, 47.7, stone, { flags: F.TRIM, roof: stone }); // shields
  }
  for (const a of [0, 90, 180, 270]) {
    const s = t.at(0, 0, a), n = s.near;
    for (const x of [-C, C]) { // angle buttresses, two to a corner: a gabled lower stage, then two more, set back
      s.box(x, A + 1.1, 1.85, 2.4, -1.5, 23, stone, { plain: true, top: false }); s.at(x, A + 1.1, 90).gable(0, 0, 2.4, 1.85, 23, 2.4, stone, { ov: 0.07 }); n.band(rect(x, A + 1.1, 1.85, 2.4), 18.1, 0.24, 0.1, stone, { slope: 0.08 });
      s.buttress(x, A, 22, 41, 1.45, 1.75, stone, { steps: [[35.6, 1.75], [40.9, 1.2]] });
    }
    // the windows, deep between piers: a tall light and two pairs under it, twice; a row of four small ones below
    for (const [x, w, d] of [[-2.62, 0.4, 0.5], [0, 0.55, 0.36], [2.62, 0.4, 0.5]]) s.box(x, A + d / 2, w, d, 24.4, 40.5, stone, { plain: true, top: false });
    s.box(0, A + 0.26, 5.64, 0.52, 39.95, 40.6, stone, P); s.loft(rect(0, A + 0.28, 5.7, 0.56), 23.9, rect(0, A + 0.04, 5.7, 0.08), 24.9, stone, { flags: F.TRIM });
    for (const x of [-1.32, 1.32]) { s.open(x, 30.9, A, 1.5, 8.7, light, { rise: 1.9, m: 0.14, proud: 0.1 }); for (const y of [25.2, 28]) for (const q of [-0.4, 0.4]) n.open(x + q, y, A, 0.56, 2, small, { rise: 0.28, m: 0.12, proud: 0.1 }); for (const q of [-0.42, 0.42]) n.open(x + q, 21.7, A, 0.42, 1.6, small, { rise: 0.21, m: 0.1 }); }
    // the crown: tall panelled battlements, and a niche with its own little roof in the middle
    s.box(0, A - 0.2, 6, 0.5, 40.8, 44.1, stone, P); for (const [x, w] of [[-2.42, 1], [-1.24, 1], [1.24, 1], [2.42, 1]]) { s.box(x, A - 0.2, w, 0.5, 44.1, 45.2, stone, P); n.band(rect(x, A - 0.2, w, 0.5), 45.05, 0.15, 0.06, stone); for (const q of [-0.24, 0.24]) n.open(x + q, 41.6, A + 0.05, 0.26, 2.8, niche, { rise: 0.2, m: 0.06 }); }
    s.box(0, A - 0.1, 0.86, 0.8, 40.6, 45.6, stone, P); n.band(rect(0, A - 0.1, 0.86, 0.8), 45.5, 0.16, 0.08, stone); s.spire(rect(0, A - 0.1, 0.9, 0.84), 45.66, 46.7, stone, { flags: F.TRIM }); n.open(0, 42, A + 0.3, 0.42, 2, niche, { rise: 0.3, m: 0.1 });
  }

  // the front: a canted bay three storeys high, and the porch before it with one great moulded arch and Yale's arms
  const n = t.near, B = 6.25, bay = [[-3.1, 4.6], [-2.05, B], [2.05, B], [3.1, 4.6]]; t.prism(bay, -1.5, 18.4, stone, P); n.band(bay, 18.1, 0.34, 0.18, stone, { slope: 0.1 }); t.parapet(offset(bay, 0.1), 18.45, 1.85, stone, { th: 0.28 }); n.band(offset(bay, 0.1), 20.16, 0.16, 0.07, stone);
  for (const [y, h] of [[15.2, 2.7], [11, 2.7], [8, 1.96]]) { for (const x of [-1, 1]) t.open(x, y, B, 1.36, h, light, { m: 0.15, proud: 0.08 }); for (const q of [-1, 1]) t.open(q * 2.575, y, 5.425, 0.56, h, light, { turn: q * 57.5, m: 0.13, proud: 0.08 }); if (h > 2) for (const x of [-1, 1]) n.box(x, B + 0.1, 1.36, 0.08, y + 1.5, y + 1.62, stone, { flags: F.TRIM, sides: j => j ? false : null }); }
  const D = 10, up = 6.8; t.box(0, (B + D) / 2, 6.4, D - B, -1.5, up, stone, { plain: true, sides: j => j === 0 || j === 2 ? false : null }); t.box(0, 7.4, 5.96, 4.8, -1.5, 0.95, stone, P); for (const q of [-1, 1]) t.wall([q * 2.98, q < 0 ? 9.2 : 5], [q * 2.98, q < 0 ? 5 : 9.2], 0.95, up - 0.1, stone, P); // the porch: walls outside and in, floor
  [[2.14, 2.6, 6.4], [1.86, 2.28, 6], [1.6, 1.98, 6], [1.36, 1.7, 6]].forEach(([r, q, w], i) => t.at(0, D - i * 0.26).arches([-w / 2, 0], [w / 2, 0], -1.5, up - 0.05, i % 2 ? dusk : stone, { w: r * 2, spring: 5.35, rise: q, depth: 0.27 })); // the arch steps in, order by order
  archRing(n, 0, D, 4.3, 3.4, 3.85, 2.6, 0.26, 0.17, stone, { jambs: false }); for (const q of [-1, 1]) { n.box(q * 2.28, D + 0.11, 0.38, 0.28, 3.42, 3.85, stone, P); t.box(q * 2.85, D + 0.95, 0.7, 1.9, -1.5, 1, stone, P); }
  t.cap(rect(0, 7.4, 6, 4.8), up - 0.1, stone, { flags: F.PLAIN, up: false }); t.at(0, D, 0, -0.17).steps(0, 0, 4.8, 7, stone); n.box(-2.5, D + 0.03, 0.46, 0.06, 2, 2.56, navy, P); // (the steps, the university's blue board)
  // a screen of oak and glass fills the arch: two doors with three lights each, a transom, lights up into the point
  n.open(0, 0.95, B, 2.42, 4.15, oak, { rise: 1.35, m: 0.08 }); n.box(0, B + 0.1, 2.42, 0.2, 3.36, 3.54, oak, { flags: F.TRIM }); n.open(0, 0.97, B + 0.07, 0.035, 2.36, pane, { m: 0 }); for (const q of [-1, 1]) { for (const x of [0.26, 0.56, 0.86]) n.open(q * x, 2, B + 0.07, 0.2, 1.12, pane, { m: 0 }); for (const [x, h] of [[0.2, 1.22], [0.59, 0.98], [0.92, 0.56]]) n.open(q * x, 3.64, B + 0.07, 0.29, h, pane, { m: 0 }); }
  lantern(n, 0, 4, 8.1, { r: 0.2, h: 0.55, hang: 2.05 }); t.light(0, 1, 9.4, 5, 5.5, 0.5); // the lantern in the porch
  // over the string a parapet in three steps, with blind arches, shields, and Yale's open book on blue in a carved wreath
  n.band(rect(0, 8.1, 6.4, 3.8), up - 0.24, 0.26, 0.13, stone, { slope: 0.1 }); t.parapet(rect(0, 8.15, 6.5, 3.9), up, 1.15, stone, { th: 0.3 }); t.box(0, 9.96, 4.1, 0.36, up, 8.3, stone, P); n.box(0, 9.96, 4.3, 0.5, 8.28, 8.42, stone, P); t.box(0, 9.98, 1.8, 0.44, up, 8.62, stone, P); n.box(0, 9.98, 2, 0.6, 8.6, 8.76, stone, P);
  n.open(0, 6.92, 10.2, 1.2, 1.58, niche, { m: 0.06, proud: 0.04 }); n.box(0, 10.25, 0.86, 0.1, 7.2, 8.2, blue, { plain: true, roof: blue }); for (const x of [-0.14, 0.14]) n.box(x, 10.32, 0.25, 0.06, 7.52, 7.88, stone, P);
  for (const q of [-1, 1]) { const x = q * 3.2; for (const e of [1.12, 1.45, 1.78]) n.open(q * e, 7, 10.14, 0.22, 1.08, niche, { rise: 0.14, m: 0.05 }); n.open(q * 2.56, 6.95, 10.1, 0.62, 0.86, niche, { rise: 0.3, m: 0.05 }); shield(n, q * 2.56, 7.6, 10.14, 0.36, stone); t.box(x, D - 0.25, 0.7, 0.9, -1.5, 6.2, stone, { plain: true, top: false }); t.loft(rect(x, D - 0.25, 0.7, 0.9), 6.2, rect(x, D - 0.4, 0.5, 0.5), 7.3, stone, { flags: F.TRIM }); }

  // the gables the scan cut or stepped at their peaks: both ends of the building, one on Grove Street and one on the court (front, roof and coping drawn anew). g: the
  // foot of the front's middle; X: half its width; ye, ya: eaves and apex; the ridge runs D back into the main roof
  const gable = (g, X, ye, ya, D, z, y0) => { for (const q of [-1, 1]) { const a = [q < 0 ? -X : 0, z], b = [q < 0 ? 0 : X, z]; g.wall(a, b, y0, q < 0 ? [ye, ya] : [ya, ye], stone, P); if (D) g.face([[q * X, ye, z], [0, ya, z], [0, ya, -D]], hall, { flags: F.ROOF, out: [q, 1, 0] });
      const v = (x, y, e) => [x, y, z + e], T = { flags: F.TRIM }, l = [q * (X + 0.05), ye], h = [0, ya]; g.face([v(l[0], l[1] - 0.25, 0.1), v(0, h[1] - 0.25, 0.1), v(0, h[1] + 0.35, 0.1), v(l[0], l[1] + 0.35, 0.1)], stone, { ...T, out: [0, 0, 1] }); g.face([v(l[0], l[1] + 0.35, 0.1), v(0, h[1] + 0.35, 0.1), v(0, h[1] + 0.35, -0.4), v(l[0], l[1] + 0.35, -0.4)], stone, { ...T, out: [q, 1, 0] }); g.face([v(l[0], l[1] - 0.1, -0.4), v(0, h[1] - 0.1, -0.4), v(0, h[1] + 0.35, -0.4), v(l[0], l[1] + 0.35, -0.4)], stone, { ...T, out: [0, 0, -1] });
      g.wall([q * X, q < 0 ? -0.1 : z], [q * X, q < 0 ? z : -0.1], y0, ye, stone, P); g.near.box(q * X, z - 0.15, 0.6, 0.56, ye - 0.7, ye + 0.4, stone, P); } };
  k.home(165, -180); { const g = f.at(-31.53, -16.6, -85.9); g.wall([-6, 0.12], [6, 0.12], -3, 13.9, hall, { foot: 0, low: 99 }); gable(g, 6, 13.9, 21.8, 0, 0.12, 13.9); oriel(g, 0, 0.12, 4.7, 0.85, -1.5, 13.2, [[1.3, 2.3], [5.2, 2.5], [9.2, 2.7]], stone, tud, { foot: 0 }); for (const x of [-5.5, 5.5]) g.buttress(x, 0.12, -1.5, 12.6, 0.9, 0.42, stone);
    g.wall([6, 0.06], [9.52, 0.06], -3, 7.2, hall, { foot: 0, low: 99 }); g.wall([6, 0.12], [6.08, 0.12], 7.2, 13.9, stone, P); g.wall([6.08, 0.12], [6.08, -0.1], 7.2, 13.9, stone, P); const a = f.at(-26.7, -7.12, 0.8); a.open(0, 0.7, 0, 3.2, 4, niche, { rise: 1.5, m: 0.18, proud: 0.05 }); for (const x of [-0.72, 0.72]) a.near.open(x, 1.4, 0.05, 0.95, 2.5, light, { rise: 0.75, m: 0.12, proud: 0.05 });
    for (const q of [-1, 1]) g.wall([q * 6, q < 0 ? -0.1 : 0.12], [q * 6, q < 0 ? 0.12 : -0.1], -3, 13.9, stone, P); g.open(0, 14.9, 0.12, 2, 2.1, light, { m: 0.18, proud: 0.08 });
    f.face([[-31.5, 21.3, -16.8], [-24.2, 14.9, -22.9], [-18.4, 21, -19.1], [-18.3, 21.7, -18.5], [-31.2, 21.7, -16.4]], hall, { flags: F.ROOF, out: [0, 1, -1] }); }
  k.home(205, -140); { const g = f.at(18, 24.09, -7.4), n = g.near; gable(g, 7.2, 13.5, 21.15, 6.5, 0.28, 12.4); g.box(0, 0.16, 14.6, 0.44, 12.1, 12.45, stone, { flags: F.TRIM }); g.open(0, 14, 0.28, 2.9, 2.4, light, { m: 0.18, proud: 0.08 }); n.open(0, 18, 0.28, 0.7, 1.2, light, { m: 0.12 }); }
  k.home(216, -132); { const g = f.at(31.53, 17.8, 86.4); gable(g, 7.6, 14.5, 23.6, 0, 0.28, 12.9); g.box(0, 0.16, 15.4, 0.44, 12.6, 12.95, stone, { flags: F.TRIM }); g.open(0, 14.7, 0.28, 2.9, 2.4, tud, { m: 0.18, proud: 0.08 }); g.near.open(0, 19.6, 0.28, 0.7, 1.3, light, { m: 0.12 }); }
  k.home(210, -144); { const g = f.at(21.8, 8.97, 174.1); gable(g, 2.95, 17, 21.9, 0, 0.3, 12.9); g.open(0, 13.5, 0.3, 1.9, 2.1, tud, { m: 0.16, proud: 0.08 }); g.open(0, 17.5, 0.3, 1.5, 1.6, light, { m: 0.14, proud: 0.08 }); }
  k.home(170, -165); oriel(f.at(-20.62, 6.2, -81.7), 0, 0, 3.5, 0.75, 5.3, 12.2, [[5.9, 2.3], [9.5, 2]], stone, tud, { foot: 1.2 }); // the oriel under the gable beside the tower
  { const g = f.at(-21.36, 1.01, -81.7); g.wall([-8.35, 0.06], [8.3, 0.06], -3, 4.36, hall, { foot: 0, bays: 4 }); g.box(0, 0.06, 16.6, 0.2, 4.3, 4.46, stone, { flags: F.TRIM }); } // its ground floor, under a string course
  t.pave(rect(0.8, 15, 6.4, 5));

  // the great chimneys the scan's roofs leave out
  for (const [x, z, w, d, y0, y1] of [[-20, 2.7, 1.7, 2.8, -1.5, 22.7], [-23.6, -12.6, 3, 1.6, -1.5, 23.3], [-4, 19.9, 1.9, 2.4, -1.5, 22.6], [-11, -18.5, 2, 1.6, 17, 25], [-10.4, -3.2, 2.6, 1.4, 17, 24.5], [24.9, 11.9, 1.6, 3, 19, 24.9], [3.7, 2.8, 2.6, 1.5, -1.5, 24.5]]) {
    f.box(x, z, w, d, y0, y1, stone, P); for (const y of [y1 - 0.35, y1 - 2.2]) f.near.band(rect(x, z, w, d), y, 0.22, 0.12, stone, { slope: 0.1 });
  }
  // four doors, each with its steps: [x, z, the way it faces, the threshold's height, how far that is above the land]
  for (const [x, z, turn, y, h] of [[190.43, -176.79, 76, -2, 1.14], [178.23, -190.26, 167, -2, 0.6], [194.19, -134.43, -28, -2, 0.36], [216.04, -131.97, 65.8, -2, 0]]) {
    k.home(x, z); const d = k.at(x, z, turn, y).near, m = Math.max(1, Math.round(h / 0.16) - 1), g = d.at(0, 0, 0, -h); d.wall([-1.35, 0.05], [1.35, 0.05], -h - 0.3, 3.72, hall, { foot: 0, low: 99 }); d.open(0, 0, 0.05, 1.3, 2.7, wood, { rise: 0.45, m: 0.22, proud: 0.06 }); d.box(0, 0.14, 2, 0.18, 3, 3.16, stone, P);
    if (h) { g.box(0, 0.4, 1.9, 0.7, -0.6, h, stone, { plain: true, roof: stone, sides: j => j === 2 ? false : null }); g.at(0, 0.75).steps(0, 0, 1.9, m, stone, { rise: h / (m + 1) }); }
  }
}
