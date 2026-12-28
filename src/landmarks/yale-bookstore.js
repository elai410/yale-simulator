// The Yale Bookstore, 77 Broadway: Eero Saarinen's co-op of 1961-62, of the same rubble concrete as Morse and Stiles behind it, great plain blocks jutting out over
// its shop windows; and the glass corner of 2011 under tan stucco, with the door, toward Apple. After photographs of 2007 to 2023 and the inventory form of 1980. The
// wall's line and the heights are the survey's. No photograph shows the back or the roof: they stay plain. The names are in plain lettering.
import { offset } from '../landmark-kit.js';
import { ledge, pane, slab, stuff, text } from './arts-parts.js';
import { bar } from './bicentennial-parts.js';

export const name = 'Yale Bookstore';
export const replaces = ['w213227600'];
const ROCK = '#af9a82', CONC = '#c6baa6'; // (as in morse-stiles.js)
export const styles = { w213227600: ['concrete', { wall: ROCK, mat: 'granite', trim: CONC, roof: '#aca392', win: { type: 'none' }, base: null, cornice: null, door: 0, parapet: 0 }] };

// The frame is tools/plan.py's: Broadway lies toward -x, Apple toward +z, Stiles toward +x.
const TOP = 6.5, LOW = 2.3, HEM = 3.6, CORNER = 5.8, DEEP = 0.7; // the roof; the blocks' undersides; the stucco's lower edge; the corner's own roof; how far the shop windows stand back
// The blocks along Broadway, from Apple's end: from z, to z, how far out the block and the wall under it stand, and the ends of the shop window.
// (Google Street View, August 2024, shows three windows and, at the far end, a way in: the ends of a recess again.)
const BLOCKS = [[18.2, 14.6, 15.5, 14.1, 17.8, 15], [8.5, 4.9, 15, 13.5, 8.1, 5.3], [1, -3.1, 14, 12.5, 0.6, -2.7], [-7.6, -11.7, 13.2, 11.8, -7.95, -11.35]];
const REST = [[-11.8, -15.6], [-7.5, -15.7], [-6.6, -16.6], [-6.7, -20.2], [-8.6, -20.2], [-8.7, -27.5], [-4.1, -27.6], [-4.2, -28.6], [6.2, -28.8], [6.2, -32.9], [14.8, -33], [14.9, -25.2], [15.9, -25.2], [16, -14], [15, -13.9], [15.1, -4.7], [14, -4.7], [14, -2.1], [13.2, -2.1], [13.2, 1.1],
  [12.7, 1.1], [12.3, 6.4], [11.9, 6.4], [10.4, 24.4], [10.5, 29], [11.8, 29.2], [11.8, 30.5], [8.8, 30.5], [8.8, 32.95], [-1.1, 32.95], [-1.1, 32.15], [-8.3, 32.15], [-8.3, 21.9], [-14.1, 21.9]];
const GLASS_CORNER = [[-14.1, 21.9], [-14.1, 28.6], [-12, 32.2], [-8.3, 32.2], [-8.3, 21.9]];

export function build(k) {
  k.home(-321, -193); const f = k.at(-321.06, -192.81, 40.63, 2.1), F = k.F, T = { flags: F.TRIM }, solid = { plain: true, foot: 0, under: false };
  const g = f.at(0, 0, -90), n = g.near; // Broadway: x is the frame's z, z the way out over the sidewalk
  const rock = k.style(...styles.w213227600), conc = stuff(k, CONC), shade = stuff(k, '#85776a'), stucco = stuff(k, '#cbb18e'), cream = stuff(k, '#ddd0b8'), navy = stuff(k, '#28324a'), blue = stuff(k, '#2c3c63'), white = stuff(k, '#f1ede3'), steel = stuff(k, '#b9b6ae');
  const glazed = (frame, glass) => stuff(k, frame, { glass, win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0 } }), shop = glazed('#28324a', '#4b5b69'), dark = glazed('#3d3a36', '#36414b');

  // ---- Saarinen's building: the walls below, with the shop windows set back in them, and the blocks above
  const low = [], up = []; BLOCKS.forEach(([a, b, out, wall, c, d], i) => { const z = -wall, on = BLOCKS[i + 1] ? [[z, BLOCKS[i + 1][0]]] : [], joined = j => BLOCKS[j]?.[j < i ? 1 : 0] === (j < i ? a : b);
    low.push([z, a], ...(c === undefined ? [] : [[z, c], [z + DEEP, c], [z + DEEP, d], [z, d]]), [z, b], ...(joined(i + 1) ? [] : on)); up.push(...(joined(i - 1) ? [] : [[z, a]]), [-out, a], [-out, b], ...(joined(i + 1) ? [] : [[z, b], ...on]));
    const back = c === undefined ? z : z + DEEP; f.face([[-out, LOW, a], [-out, LOW, b], [back, LOW, b], [back, LOW, a]], shade, { out: [0, -1, 0] });
    if (c !== undefined) { const y = i === 3 ? 0.03 : 0.3; pane(g, (c + d) / 2, y, wall - DEEP, c - d, LOW - y, dark, { cols: 3 }); } });
  f.prism([...low, ...REST], -1.5, LOW, rock, { ...solid, top: false }); f.prism([...up, ...REST], LOW, TOP, rock, solid);
  f.prism(offset([...up, ...REST], 0.12), TOP, TOP + 0.2, conc, solid); f.box(9, 24.9, 2.6, 1.3, TOP, 7.6, conc, { plain: true }); // a thin slab of concrete along the top
  { const q = f.at(-6.65, -18.4, -90); pane(q, 0, 0.35, 0, 3.4, 2.95, dark, { cols: 4 }); q.box(0, 0.9, 3.6, 1.8, 3.35, 3.95, conc, { plain: true }); } // the glass between the shop and the low wing, under a beam of concrete

  // ---- the corner: stucco on dark blue steel and glass, the door in its slanting side
  const G = offset(GLASS_CORNER, -0.25), door = f.at(-13.05, 30.4, -59.74), D = -0.25; // door: a frame on the slanting side, 4.17 m long
  f.prism(GLASS_CORNER, HEM, CORNER, stucco, solid); f.cap(GLASS_CORNER, HEM, stucco, { flags: F.PLAIN, up: false }); f.prism(G, -1.5, HEM, navy, { ...solid, top: false });
  const windows = (q, a, b, z, cols) => { slab(q, a, b, -1.5, 0.42, z, 0.17, cream); for (const [y, h] of [[0.48, 1.97], [2.51, 0.5], [3.07, 0.47]]) pane(q, (a + b) / 2, y, z, b - a, h, shop, { cols }); };
  windows(g, 22.2, 28.2, 13.85, 4); windows(f, -11.6, -8.5, 31.95, 2);
  for (const x of [-1.84, 1.84]) door.box(x, -0.21, 0.4, 0.34, -1.5, HEM, navy, { plain: true, top: false });
  for (const q of [-1, 1]) { pane(door, q * 0.5, 0.12, D, 0.86, 2.16, shop); pane(door, q * 1.28, 0.12, D, 0.5, 2.16, shop); door.near.box(q * 0.14, D + 0.12, 0.035, 0.05, 0.85, 1.35, steel, { plain: true }); }
  pane(door, 0, 2.45, D, 3.1, 1.05, shop, { cols: 3 });

  // ---- the awning before the door, on steel rods
  const sign = 'THE YALE BOOKSTORE';
  slab(door, -2.3, 1, 2.42, 2.82, -0.05, 1.15, blue); door.face([[-2.3, 2.415, 1.1], [1, 2.415, 1.1], [1, 2.415, -0.05], [-2.3, 2.415, -0.05]], stuff(k, '#b89468'), { out: [0, -1, 0] });
  text(door.near, sign, -0.65, 2.535, 1.112, 0.17, white, { center: true, bold: 0.14 }); for (const x of [-1.2, 0.8]) bar(door.near, [x, 2.82, 0.95], [x, 3.4, -0.05], 0.035, steel);

  // ---- the names: raised capitals on the stucco, a rail above them, and the banner on the stone pier
  const B = 0.5, x0 = 25.1 - 5.72 * B, amp = [[4, 0, 1, 4.6], [1, 4.6, 2, 6], [2, 6, 3, 4.8], [3, 4.8, 0, 1.6], [0, 1.6, 1.2, 0], [1.2, 0, 4, 2.4]];
  for (const [z, s, w] of [[14.13, navy, 0.26], [14.22, white, 0.2]]) { text(n, 'BARNES', x0, 4.35, z, B, s, { bold: w }); text(n, 'NOBLE', x0 + 7.36 * B, 4.35, z, B, s, { bold: w });
    for (const [a, b, c, d] of amp) { const u = B / 6, X = x0 + 5.87 * B, L = Math.hypot(c - a, d - b), p = -(d - b) / L * B * w / 2, q = (c - a) / L * B * w / 2; n.face([[X + a * u + p, 4.35 + b * u + q, z], [X + c * u + p, 4.35 + d * u + q, z], [X + c * u - p, 4.35 + d * u - q, z], [X + a * u - p, 4.35 + b * u - q, z]], s, { ...T, out: [0, 0, 1] }); } }
  bar(n, [22, 5.95, 14.7], [28.6, 5.95, 14.7], 0.07, steel); for (const x of [22.6, 25.3, 28]) bar(n, [x, 5.78, 14.05], [x, 5.95, 14.7], 0.04, steel);
  f.box(-14.62, 21.2, 0.7, 0.08, 2.75, 5.75, blue, { plain: true }); for (const y of [2.95, 5.55]) f.near.box(-14.2, 21.2, 0.2, 0.05, y, y + 0.05, steel, { plain: true });
  for (const [z, t] of [[21.2, 0], [21.2, 180]]) { const h = f.near.at(-14.62, z, t), down = { k, face: (P, s, o) => h.face(P.map(([a, b, c]) => [b, 4.25 - a, c]), s, o) }; text(down, 'BARNES', -0.72, -0.17, 0.05, 0.34, white, { center: true, bold: 0.2 }); text(down, 'NOBLE', 0.83, -0.17, 0.05, 0.34, white, { center: true, bold: 0.2 });
    for (const [a, b, c, d] of amp) { const u = 0.3 / 6, L = Math.hypot(c - a, d - b), p = -(d - b) / L * 0.03, q = (c - a) / L * 0.03, X = 0, Y = -0.15; down.face([[X + a * u + p, Y + b * u + q, 0.05], [X + c * u + p, Y + d * u + q, 0.05], [X + c * u - p, Y + d * u - q, 0.05], [X + a * u - p, Y + b * u - q, 0.05]], white, { ...T, out: [0, 0, 1] }); } }

  // ---- the passage to Apple: glass in dark blue steel under the stucco
  for (const [a, b, z, cols] of [[-8.3, -1.1, 32.15, 5], [-1.1, 8.8, 32.95, 7]]) { ledge(f, a, b, HEM, TOP, z, 0.25, stucco); slab(f, a, b, 0.4, HEM, z, 0.05, navy); slab(f, a, b, -1.5, 0.42, z, 0.2, cream); for (const [y, h] of [[0.48, 1.97], [2.51, 0.99]]) pane(f, (a + b) / 2, y, z + 0.05, b - a - 0.2, h, shop, { cols }); }
}
