// Henry R. Luce Hall, the MacMillan Center (Edward Larrabee Barnes, 1994), set back behind a lawn on Hillhouse Avenue: tan brick between two
// belts of limestone, two great half-round windows over a curved bronze canopy, and a long glass vault on the roof. Plan off the laser scan and the
// state's aerial photos (they lean: the one of 2019 shows the rear, that of 2023 the north end), the front measured from photographs.
// Nobody has photographed the south end or the rear's ground floor: they stay plain. The glass in the two end slots is a guess from its roof.
import { stuff, text } from './arts-parts.js';
import { archivolt, block } from './hillhouse-parts.js';

export const name = 'Luce Hall', replaces = ['w363329574', 'm6243']; // (m6243: the canopy as the laser saw it, a box in front of the doors)
const FRONT = 11.95, WING = 14.4, REAR = -14.6, END = 17.2, SLOT = 3.65; // the planes of the walls, and the middle of the slots in the ends
const BASE = 2.2, BELT = 8.95, BELT1 = 10.8, ROOF = 12.2, TOP = 12.6;
const half = [[WING, 9.75], [WING, END], [SLOT + 1.65, END], [SLOT + 1.65, END - 2], [SLOT - 1.65, END - 2], [SLOT - 1.65, END], [-7.1, END], [-7.1, 9.75], [-6.7, 9.75], [-6.7, 7.15], [REAR, 7.15]];
const PLAN = [[11.3, 7.2], [11.3, 9.75], ...half, ...half.map(([x, z]) => [x, -z]).reverse(), [11.3, -9.75], [11.3, -7.2], [FRONT, -7.2], [FRONT, 7.2]];

export function build(k) {
  k.home(256, -437); const f = k.at(255.64, -437.21, -16.58, -0.4), bare = { plain: true, top: false }; // +x faces Hillhouse Avenue, -x Prospect Street
  const brick = stuff(k, '#c2a481', { mat: 'brick', trim: '#a39d92' }), arch = stuff(k, '#b7997a'), stone = stuff(k, '#cfc8ba', { mat: 'ashlar' }), sill = stuff(k, '#cfc8ba'), bronze = stuff(k, '#4b342b'), roof = stuff(k, '#aeb0b0'), vault = stuff(k, '#d9d6c4'), white = stuff(k, '#e4e4de'), letters = stuff(k, '#d8cdbb');
  const pane = stuff(k, '#4b342b', { glass: '#4d5a66', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 9, sill: 0 } }); // (drawn as one sheet up to 2 m wide, more in lengths of 1.4 m)

  for (const [y0, y1, s] of [[-3, BASE, stone], [BASE, BELT, brick], [BELT, BELT1, stone], [BELT1, ROOF, brick]]) f.prism(PLAN, y0, y1, s, { ...bare, under: false });
  f.cap(PLAN, ROOF, roof); f.parapet(PLAN, ROOF, TOP - ROOF, brick);

  // every wall as a frame that looks outward; a column of windows: square in the belt, a slit in the brick, square at the ground
  const front = f.at(FRONT, 0, 90), rear = f.at(REAR, 0, -90), open = (g, x, y, w, h, s = pane, rise = 0) => g.open(x, y, 0, w, h, s, { rise, m: 0.07, proud: 0.04 });
  const slit = (g, x) => { open(g, x, 4.45, 0.8, 3.1); block(g.near, x, 0, 1.0, 0.1, 4.08, 4.38, sill, 'flru'); }, column = (g, x, ground = true) => { open(g, x, 9.3, 1.35, 1.35); slit(g, x); if (ground) open(g, x, 0.25, 1.4, 1.88); };
  for (const x of [-5.24, -2.62, 0, 2.62, 5.24]) { open(front, x, 9.3, 1.35, 1.35); open(rear, x, 9.3, 1.35, 1.35); }
  for (const x of [-1.3, 1.3]) slit(rear, x);
  for (const t of [-1, 1]) { column(f.at(WING, t * 12, 90), 0); column(f.at(-7.1, t * 12, -90), 0); }
  for (const x of [SLOT - 6.2, SLOT + 6.2]) for (const d of [-2.45, 0, 2.45]) column(f.at(x, -END, 180), d);
  for (const t of [-1, 1]) { const g = f.at(SLOT, t * (END - 1), t > 0 ? 0 : 180); g.wall([-1.65, 0], [1.65, 0], -3, 10.6, bronze, { plain: true }); g.open(0, 0.2, 0, 3.1, 10.2, pane, { m: 0.05, proud: 0.03 }); g.face([[-1.65, 10.6, 0], [1.65, 10.6, 0], [1.65, 11.4, -1], [-1.65, 11.4, -1]], white, { out: [0, 1, 0] }); }

  f.box(SLOT, -END, 3.3, 3.8, -3, 2.7, stone, { plain: true, roof: white }); // the low porch at the foot of the north slot: the scan has its size, no picture its doors
  // the two half-round windows in their rings of brick on end. Drawn like the kit's openings but told they are 2.8 m wide, so that one bar parts them, as in truth
  const lunette = (g, x, y, w, h) => { const q = 2.8 / w, r = w / 2 + 0.07, P = [[-r, -0.07], [r, -0.07], ...Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI; return [Math.cos(a) * r, h - w / 2 + Math.sin(a) * r]; })], N = g.dir([0, 0, 1]); g.part.face(N[0], N[1], N[2], pane, k.F.ONE, 1.4, 0).flat(P.map(([a, b]) => g.pt([x + a, y + b, 0.04])), P.map(([a, b]) => [-a * q, b * q, h * q, 2.8])); };
  for (const x of [-3.37, 3.37]) { lunette(front, x, 4.4, 4.1, 3.0); archivolt(front.near, x, 5.35, 2.12, 0.85, arch, { z: 0.02, n: 12 }); block(front, x, 0, 4.4, 0.12, 4.06, 4.33, sill, 'flrtu'); open(front, x * 1.02, 0.25, 1.4, 1.88); }

  // the entrance: glass doors in bronze between stone piers, under a canopy that ends in a half circle
  open(front, 0, 0, 2.6, 2.1); for (const x of [-0.75, 0, 0.75]) block(front.near, x, 0, 0.12, 0.1, 0, 2.1, stuff(k, '#7a5136'), 'flr'); for (const x of [-1.75, 1.75]) block(front, x, 0, 0.75, 0.5, -1, BASE, stone, 'flr');
  const c = front.at(0, 1), R = 3.2, eave = [[R, -1], ...Array.from({ length: 17 }, (_, i) => { const a = (90 - i * 11.25) * Math.PI / 180; return [Math.sin(a) * R, Math.cos(a) * R]; }), [-R, -1]];
  c.lathe(0, 0, [[R, BASE], [R, 2.9]], bronze, { n: 16, from: -90, to: 90, soft: true }); for (const s of [-1, 1]) c.face([[s * R, BASE, -1], [s * R, BASE, 0], [s * R, 2.9, 0], [s * R, 2.9, -1]], bronze, { out: [s, 0, 0] }); c.cap(eave, 2.9, white); c.cap(eave, BASE, sill, { up: false });
  let at = -1.785; for (const q of 'HENRY R. LUCE HALL') { const w = q === ' ' ? 0.13 : q === '.' ? 0.1 : 0.22, a = (at + w / 2) / R; at += w; const g = c.near.at(Math.sin(a) * R, Math.cos(a) * R, a * 180 / Math.PI); if (q === '.') block(g, -0.05, 0.02, 0.035, 0.01, 2.43, 2.465, letters, 'f'); else text(g, q, 0, 2.44, 0.025, 0.2, letters, { center: true, bold: 0.13 }); }

  // the forecourt: brick-red paving in a border of slate
  f.pave([[11.3, -7.2], [26, -7.2], [26, 7.2], [11.3, 7.2]], '#a9acad'); f.pave([[FRONT, -5.4], [23.4, -5.4], [23.4, 5.4], [FRONT, 5.4]], '#c2a993');

  // on the roof: the vault over the stair hall with its two glazed ends, six small skylights, one vent
  const V = 2.7, L = 7.1, X = 3.1, turn = Array.from({ length: 13 }, (_, i) => i / 12 * Math.PI), rim = turn.map(a => [X + Math.cos(a) * V, ROOF + 0.3 + Math.sin(a) * V]);
  f.sheet([-L, L].map(z => rim.map(([x, y]) => [x, y, z])), vault, { flags: k.F.PLAIN | k.F.ROUND });
  for (const z of [-L, L]) f.face([[X + V, ROOF, z], ...rim.map(([x, y]) => [x, y, z]), [X - V, ROOF, z]], vault, { out: [0, 0, z] }); for (const x of [-V, V]) f.face([[X + x, ROOF, -L], [X + x, ROOF, L], [X + x, ROOF + 0.3, L], [X + x, ROOF + 0.3, -L]], vault, { out: [x, 0, 0] });
  for (let i = 1; i < 9; i++) { const z = -L + i * 2 * L / 9; for (let j = 0; j < 12; j++) { const [a, b] = [rim[j], rim[j + 1]].map(([x, y]) => [X + (x - X) * 1.012, y + 0.03]); f.near.face([[a[0], a[1], z - 0.05], [b[0], b[1], z - 0.05], [b[0], b[1], z + 0.05], [a[0], a[1], z + 0.05]], roof, { out: [a[0] + b[0] - 2 * X, 1, 0] }); } }
  for (const [x, z] of [[-0.6, -12], [7.4, -12], [-0.6, 12], [7.4, 12], [-7.6, -4.3], [-7.6, 4.3]]) f.box(x, z, 1.6, 1.6, ROOF, ROOF + 0.45, white, { plain: true, roof: white });
  f.cyl(-6.05, 0.95, 0.85, ROOF, ROOF + 1.4, white, { n: 12 });
}
