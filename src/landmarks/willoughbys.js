// Willoughby's Coffee & Tea, 258 Church Street on the corner of Grove Street: the Abby Salisbury House of about 1850, stuccoed tan under a
// low red hip roof. Two glazed shop bays stand out on Church Street; on Grove Street the café has a front of its own, with a porch set across the
// corner. Heights and widths measured off photographs, the plan and the roof are the scan's.
import { offset } from '../landmark-kit.js';
import { mould, pane, rail, ribbon, slab, stuff, text } from './arts-parts.js';
import { blocks, corinthian } from './classical-parts.js';

export const name = 'Willoughby\'s', replaces = ['w216544054'];

const PL = { plain: true }, NT = { plain: true, top: false };

export function build(k) {
  k.home(376, 9); const f = k.at(368.17, 22.64, -28.76, -4.1), n = f.near, F = k.F, T = { flags: F.TRIM }; // +x is Church Street, -z Grove Street
  const TAN = '#c9b48c', CREAM = '#e4d8bb', RED = '#6b4643', INK = '#2d2f34';
  const sash = { type: 'sash', w: 1.08, h: 1.8, sp: 3.4, sill: 0.95 }, walls = k.style('sandstone', { wall: TAN, mat: 'plain', trim: CREAM, roof: RED, roofMat: 'shingle', glass: '#46505c', win: sash, floorH: 3.9, base: null, cornice: null, eave: 0, parapet: 0, crenel: 0, door: 0 });
  const tan = stuff(k, TAN), cream = stuff(k, CREAM), white = stuff(k, '#eee7d6'), roof = stuff(k, RED, { roofMat: 'shingle' }), cheek = stuff(k, '#704844', { mat: 'clapboard' }), brown = stuff(k, '#7b5541'), tile = stuff(k, INK, { mat: 'ashlar' }), black = stuff(k, INK), green = stuff(k, '#5f7f6b'), tread = stuff(k, '#a39a8b'), grain = stuff(k, '#c5aa9d'), tar = stuff(k, '#8a7f72');
  const glass = ribbon(k, INK, '#3f4c50', 2.3, 1.4, 0, { doorCol: '#ffcf87' }), panes = k.style('sandstone', { wall: CREAM, mat: 'plain', trim: CREAM, glass: '#46505c', win: sash, base: null, cornice: null, door: 0 }), lamp = stuff(k, '#f3d9a0', { doorCol: '#ffd48c' });
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: [0, 0, 1] });

  // ---- the house: stucco on a foot of black tile, its long eaves on brackets, the hip roof cut off flat on top
  const X0 = -11.6, W = -2.8, E = 9.45, N = -22.2, S = -9.55, FOOT = 0.52, eave = [[W - 1, S + 0.9], [E + 0.95, S + 0.9], [E + 0.95, N - 0.95], [W - 1, N - 0.95]], deck = [[0.5, -12.4], [5.7, -12.4], [5.7, -18.5], [0.5, -18.5]];
  f.prism([[W, S], [E, S], [E, N], [W, N]], -1.5, 7.55, walls, { top: false, foot: FOOT, sides: i => i === 1 || i === 2 ? PL : null });
  mould(n, [[E, S], [E, N], [0.72, N]], [[0.05, -1.5], [0.05, FOOT], [0, FOOT + 0.02]], tile, { flags: F.PLAIN });
  f.cap(eave, 7.48, cream, { up: false, flags: F.PLAIN }); mould(f, eave, [[0, 7.48], [0, 7.68], [0.08, 7.74], [0.08, 7.84]], cream, { loop: true });
  f.loft(offset(eave, 0.08), 7.84, deck, 12.1, roof); f.cap(deck, 12.1, tar);
  blocks(n, [E, S - 0.2], [E, N], 7.26, 0.22, 0.13, 0.82, 0.62, cream); blocks(n, [E, N], [W, N], 7.26, 0.22, 0.13, 0.82, 0.62, cream);
  // dormers: a white sash each, their cheeks clad like the roof
  const dormer = (x, z, turn, w, two) => { const g = f.at(x, z, turn), a = w / 2, lights = two ? [-0.52, 0.52] : [0]; // z = 0 is the front, the roof slopes up behind it
    g.box(0, -1.05, w, 2.1, 8.55, 10.18, cheek, { ...NT, sides: i => i === 2 ? false : i === 0 ? { s: cream, plain: true } : null }); for (const c of lights) g.open(c, 8.92, 0, 0.84, 1.1, panes, { m: 0.08, proud: 0.05 });
    g.face([[-a - 0.14, 10.16, 0.16], [a + 0.14, 10.16, 0.16], [a + 0.14, 10.44, -2.3], [-a - 0.14, 10.44, -2.3]], roof, { flags: F.ROOF, out: [0, 1, 0] }); mould(g.near, [[-a, -2.1], [-a, 0], [a, 0], [a, -2.1]], [[0, 10.02], [0.14, 10.08], [0.14, 10.2]], cream, { ends: false }); };
  dormer(9.25, -19.1, 90, 1.4); dormer(9.25, -15.3, 90, 2.1, true); dormer(9.25, -11.5, 90, 1.4); dormer(6, -22.05, 180, 1.4); dormer(0.2, -22.05, 180, 1.4);
  const window = (g, x, y = 4.82, w = 1.06, h = 1.74) => { g.open(x, y, 0, w, h, panes, { m: 0.12, proud: 0.05 }); slab(g.near, x - w / 2 - 0.2, x + w / 2 + 0.2, y - 0.24, y - 0.12, 0, 0.14, brown, T); };
  const church = f.at(E, 0, 90), grove = f.at(0, N, 180); for (const z of [-19.9, -16.3, -12.6]) window(church, -z); for (const x of [7, 3.5, -0.4]) window(grove, -x);
  for (const [y0, y1, s] of [[0.56, 7.3, brown], [-0.42, 0.56, white]]) n.box(E - 0.16, N - 0.1, 0.1, 0.1, y0, y1, s, { ...T, top: false }); // the downpipe on the corner

  f.pave([[X0, N - 3], [E + 3.2, N - 3], [E + 3.2, S], [X0, S]]); // no lawn towards either street

  // ---- the parts behind: the wing on Grove Street with its oriel and side door, the block over the yard, a low kitchen
  const X = X0, Z = -21.9; f.prism([[X, -11.5], [W, -11.5], [W, Z], [X, Z]], -1.5, 7.8, walls, { top: false, foot: FOOT, sides: i => i === 1 ? false : i === 2 ? PL : null });
  f.loft([[X - 0.6, -10.95], [W + 0.4, -10.95], [W + 0.4, Z - 0.55], [X - 0.6, Z - 0.55]], 7.8, [[-8.7, -14.9], [W + 0.4, -14.9], [W + 0.4, -18.3], [-8.7, -18.3]], 10.4, roof, { top: true }); mould(f, [[W, Z - 0.55], [X - 0.6, Z - 0.55], [X - 0.6, -10.95], [W, -10.95]], [[-0.6, 7.6], [0, 7.6], [0.06, 7.84]], cream);
  const wing = f.at(0, Z, 180); wing.box(7.9, 0.45, 2.3, 0.9, 5.3, 7.7, cream, { ...NT, sides: i => i === 2 ? false : null }); for (const x of [7.4, 8.4]) wing.open(x, 5.95, 0.9, 0.74, 1.5, panes, { m: 0.08, proud: 0.04 }); for (const t of [-1, 1]) wing.open(7.9 + t * 1.15, 5.95, 0.45, 0.5, 1.5, panes, { turn: t * 90, m: 0.06, proud: 0.04 });
  window(wing, 4.3, 4.75, 0.8, 1); window(wing, 10.4, 4.88); slab(wing, 6.2, 8.2, -1.5, 0.32, 0, 1.1, tread, PL); wing.at(7.2, 1.1, 0, -0.24).steps(0, 0, 1.4, 2, tread, { rise: 0.18 });
  slab(wing.near, 6.55, 7.85, 0.32, 2.7, 0, 0.12, cream, PL); slab(wing.near, 6.78, 7.62, 0.32, 2.42, 0.12, 0.02, stuff(k, '#78333a'), PL); slab(wing.near, 6.4, 8, 2.7, 2.85, 0, 0.35, cream, PL);
  f.box(3, -8.7, 9.2, 1.75, -1.5, 10.2, walls, { foot: FOOT, roof: tar, sides: i => i === 2 ? false : null }); f.box(-4.7, -8.95, 6, 5.1, -1.5, 4.25, walls, { foot: FOOT, roof: tar });

  // ---- the two shop bays on Church Street: glass on three sides, a thin green canopy, a stuccoed parapet
  const bay = (z0, z1) => { const x = 11.8, ring = [[E, z1], [x, z1], [x, z0], [E, z0]], own = i => i === 3 ? false : null, w = x - E, d = z1 - z0; // z0: its side towards Grove Street
    f.prism(ring, -1.5, -0.02, tile, { ...PL, sides: own, top: false }); f.prism(ring, -0.02, 2.12, black, { ...PL, sides: own, top: false }); f.prism(ring, 2.2, 3.35, tan, { ...PL, sides: own, roof: tar, under: false });
    for (const [a, b, turn, L] of [[x, (z0 + z1) / 2, 90, d], [(E + x) / 2, z0, 180, w], [(E + x) / 2, z1, 0, w]]) pane(f.at(a, b, turn), 0, 0.02, 0, L - 0.1, 2.04, glass, { cols: 2, proud: 0.02 });
    const line = [[E, z1], [x, z1], [x, z0], [E, z0]]; mould(f, line, [[0, 2.1], [0.24, 2.1], [0.24, 2.22], [0, 2.26]], green, { ends: false }); mould(n, line, [[0, 3.23], [0.05, 3.25], [0.05, 3.37], [0, 3.39]], brown, { ends: false }); for (const z of [z0, z1]) n.box(x, z, 0.09, 0.09, -0.02, 2.1, cream, { ...T, top: false }); };
  bay(-21, -18.6); bay(-13.35, -11);
  church.open(17.55, -0.36, 0, 1, 2.1, stuff(k, INK, { doorCol: '#4b4e53', win: { type: 'door', w: 1, h: 2.1, sp: 9, sill: 1 } }), { m: 0.1, proud: 0.05 }); slab(church, 14.2, 16.4, -0.6, 0.05, 0, 0.4, brown, PL); slab(church.near, 14.3, 16.3, 0.05, 0.36, 0.06, 0.28, stuff(k, '#4f6a45'), PL); // the way in, and a planter between the bays

  // ---- the café's front on Grove Street: three great panes under a strip of old coloured glass, on a wall of black tile
  const A = 0.72, B = 6.5, D = -24.6, cafe = f.at(0, D, 180), c = cafe.near, C = [9.05, N], plan = [[A, N], C, [B, D], [A, D]], TOP = 3.9, HEAD = 3.28; // C: where the porch meets the house
  f.prism(plan, -1.5, FOOT, tile, { ...PL, roof: tread, sides: i => i === 0 ? false : null }); f.wall([A, D], [A, N], FOOT, HEAD, tan, PL); f.wall([B - 0.3, D], [A, D], FOOT, HEAD, black, PL); f.wall([B - 0.3, -23.4], [B - 0.3, D], FOOT, HEAD, black, PL);
  f.cap(plan, HEAD, cream, { up: false, flags: F.PLAIN }); f.cap(offset(plan, 0.1), TOP, tar); mould(f, [C, [B, D], [A, D], [A, N]], [[0, HEAD], [0.03, HEAD + 0.02], [0.03, HEAD + 0.4], [0.16, HEAD + 0.5], [0.2, TOP - 0.06], [0.1, TOP]], cream);
  const cuts = [-6.1, -4.45, -2.75, -1.05]; for (let i = 0; i < 3; i++) { const a = cuts[i] + 0.06, b = cuts[i + 1] - 0.06, m = (a + b) / 2, q = 8, w = (b - a) / q; pane(cafe, m, 0.6, 0, b - a, 2.04, glass, { proud: 0.03 });
    for (let j = 0; j < q; j++) quad(c, a + j * w + 0.012, a + (j + 1) * w - 0.012, 2.74, 3.2, 0.035, stuff(k, ['#8a5a37', '#a87643', '#6d4a35', '#94663c'][(j * 3 + i) % 4], { doorCol: '#e09a4c' }), F.PLAIN | F.GLOW); // the coloured strip
    for (const [u, y] of [[-0.42, 2.36], [0.38, 2.24]]) c.face([[m + u - 0.2, y, 0.05], [m + u, y - 0.09, 0.05], [m + u + 0.2, y, 0.05], [m + u + 0.05, y + 0.11, 0.05], [m + u - 0.05, y + 0.11, 0.05]], lamp, { flags: F.PLAIN | F.GLOW, out: [0, 0, 1] }); // the hanging lamps inside
    quad(c, m - 0.32, m + 0.32, -0.1, 0.2, 0.012, grain); }
  for (const x of cuts) slab(c, x - 0.05, x + 0.05, 0.56, 3.26, 0, 0.07, black, T); for (const [x, w] of [[-0.86, 0.28], [-6.34, 0.3]]) slab(cafe, x - w / 2, x + w / 2, FOOT, HEAD, 0, 0.08, cream, PL); slab(c, -6.1, -1.05, 0.52, 0.6, 0, 0.09, tread, T);
  const word = (v, x, y, h) => { text(v, 'WILLOUGHBYS', x, y, 0.05, h, white, { center: true }); quad(v, x + h * 3.7, x + h * 3.8, y + h * 0.78, y + h * 1.12, 0.05, white); }; word(c, -3.6, 1.62, 0.17); text(c, 'COFFEE AND TEA', -3.6, 1.42, 0.05, 0.095, white, { center: true });

  // ---- the porch across the corner: two columns, a pair of glass doors, five steps between iron rails
  const across = (a, b) => f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI), g = across(C, [B, D]), p = g.near, d = across([7.55, N], [B - 0.3, -23.4]), q = d.near; // both face the crossing
  for (const x of [-1.42, 1.46]) corinthian(g, x, -0.24, FOOT, HEAD, 0.145, white, white, { n: 12 });
  d.wall([-0.91, 0], [0.91, 0], FOOT, HEAD, black, PL); for (const x of [-0.41, 0.41]) { pane(d, x, 0.92, 0, 0.66, 1.7, glass, { proud: 0.03 }); slab(q, x - 0.33, x + 0.33, 1.5, 1.54, 0.03, 0.05, white, T); } pane(d, 0, 2.76, 0, 1.56, 0.44, glass, { proud: 0.03 });
  word(q, 0, 2.9, 0.15);
  for (let i = 1; i < 5; i++) { const w = i === 4 ? 2.2 : 1.9; g.box(-0.05, (i - 0.5) * 0.31, w, 0.31, -0.9, FOOT - i * 0.19, tile, { ...PL, roof: tread, sides: j => j === 2 ? false : null }); } g.lathe(1.05, 1.085, [[0.155, -0.9], [0.155, FOOT - 0.76]], tile, { n: 10 }); g.cap(Array.from({ length: 10 }, (_, i) => [1.05 + 0.155 * Math.cos(i * Math.PI / 5), 1.085 + 0.155 * Math.sin(i * Math.PI / 5)]), FOOT - 0.76, tread);
  for (const x of [-0.95, 0.85]) { const at = (z, y) => [x, y, z]; rail(p, at(0.05, FOOT), at(1.1, FOOT - 0.72), black, { n: 7, t: 0.03 }); } rail(p, [-0.95, FOOT, 0.02], [-1.25, FOOT, 0.02], black, { n: 2, t: 0.03 }); rail(p, [0.85, FOOT, 0.02], [1.3, FOOT, 0.02], black, { n: 3, t: 0.03 });
  p.lathe(-1.12, -0.75, [[0.1, FOOT], [0.08, FOOT + 0.06], [0.2, FOOT + 0.2], [0.21, FOOT + 0.4], [0, FOOT + 0.4]], white, { n: 8, ...T }); p.ball(-1.12, -0.75, FOOT + 0.62, 0.25, stuff(k, '#4f6a45'), { n: 7, m: 4 }); // a shrub in an urn
}
