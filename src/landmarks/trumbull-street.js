// Trumbull Street between Whitney Avenue and Orange Street: numbers 38 to 66 on the south side, 45 to 65 on the north. Outlines and heights from the scan, fronts after street
// photographs of December 2024 (a grey day: colours lightened to daylight). Most houses keep their measured walls and wear their front on them; 65 and 66 are drawn anew,
// for the scan had squared off the round bay of the one and lost the gable of the other. Walls no photograph shows are plain.
import { rect } from '../landmark-kit.js';
import { hood, ledge, mould, pierced, plate, rail, slab, stuff } from './arts-parts.js';

export const name = 'Trumbull Street houses';
export const replaces = ['w225021017', 'w210634439'];
const bare = { base: null, cornice: null, eave: 0, parapet: 0, door: 0, ground: null, win: { type: 'none' } }, house = (wall, o = {}) => ['georgian', { ...bare, wall, trim: wall, roofMat: 'shingle', roof: '#6f6d6e', ...o }];
const PLUM = '#a87563', ROW = '#a4604f', RED = '#b2604e', GREEN = '#93a697', ROSE = '#ad5a4d', SALMON = '#c98e73', SNOW = '#f0efea', BLUE = '#abb1bd', BAY65 = '#c28a74', TWIN = '#c9775d', LEMON = '#f0e7ba', DUSK = '#87695f', PALE = '#dfdcd2', BLUSH = '#b87465';
const clap = { mat: 'clapboard' }, WHITE = '#f1eee5';
export const styles = {
  w225020999: house(PLUM, { roof: '#77736c', roofMat: 'flat' }), w225021009: house(RED, { base: { h: 1.15, col: '#8f7466' }, roof: '#636064', roofMat: 'slate' }), w225021000: house(GREEN, { ...clap, trim: WHITE, eave: 0.25 }),
  w211017512: house(ROSE, { trim: WHITE }), w211017514: house(SALMON, { base: { h: 1.3, col: '#8a7a72' }, trim: '#8d7a68', roof: '#8b6a59' }), w211017513: house(SNOW, { ...clap, trim: SNOW, eave: 0.3 }),
  w225021012: house(ROW, { base: { h: 2, col: '#7e685f' }, roofMat: 'flat', roof: '#77736c' }), w225020994: house(BLUE, { ...clap, trim: WHITE, eave: 0.6 }), m1348: house(BLUE, { ...clap, trim: WHITE, roofMat: 'flat', roof: '#8d8f92', eave: 0.15 }),
  w210634425: house(TWIN, { trim: '#75665b', roof: '#5f5c5e' }), w210634420: house(LEMON, { ...clap, trim: WHITE, roofMat: 'flat', roof: '#8d8a84' }), w210634437: house(DUSK, { roof: '#7f8780', roofMat: 'slate', trim: '#79ae93', eave: 0.3 }),
  w210634440: house(PALE, { ...clap, trim: WHITE, base: { h: 0.75, col: '#9a7a6c' }, roofMat: 'flat', roof: '#8d8a84' }), w209916991: house(BLUSH, { trim: '#7d5a50', roof: '#6b6264', eave: 0.3 }),
};
// what the scan has as solid blocks and the photographs as open porches: 60-62, 54 and 52; two square dormers of 60-62, the crooked gable of 54, a gable of 51 behind its chimney and its west dormer, two dormers of 52, the two of 59-61
const cut = (X, Z, deg, x, z, w, d) => { const C = Math.cos(deg * Math.PI / 180), S = Math.sin(deg * Math.PI / 180); return rect(x, z, w, d).map(([a, b]) => [X + a * C + b * S, Z - a * S + b * C]); };
export const cuts = [cut(519.65, -233.18, -26.97, 0, -11.6, 5.4, 1.8), ...[[3, -8.6], [-3.1, -8.9]].map(([x, z]) => cut(519.65, -233.18, -26.97, x, z, 0.3, 0.3)), cut(587.08, -255.27, -29.64, -4, 9.2, 0.3, 0.3), cut(587.08, -255.27, -29.64, -7.8, 4.9, 0.3, 0.3), cut(556.52, -216.96, -26.81, 1.3, -6.3, 0.3, 0.3), cut(556.52, -216.96, -26.81, 1.7, -8.9, 8, 1.5), cut(569.28, -206.39, -24.12, 1, -14.6, 3.4, 2.2), ...[[2.9, -11.6], [-2.4, -11.5]].map(([x, z]) => cut(569.28, -206.39, -24.12, x, z, 0.2, 0.2)), ...[[4.6, 13.7], [-5.1, 13.8]].map(([x, z]) => cut(558.06, -272.91, -26.91, x, z, 0.2, 0.2))];

const OUT = [0, 0, 1], UP = [0, 1, 0], DEG = 180 / Math.PI;
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, open = (trim, type = 'sash', o = {}) => stuff(k, trim, { win: { type }, ...o });
  const white = stuff(k, WHITE), sash = open(WHITE), dark = stuff(k, '#4a4142'), iron = stuff(k, '#35373a'), brown = stuff(k, '#86685c'), grey = stuff(k, '#a5a09a'), shingle = stuff(k, '#6f6d6e', { roofMat: 'shingle' }), slate = stuff(k, '#636064', { roofMat: 'slate' }), clay = c => stuff(k, c, { mat: 'brick' }), wood = c => stuff(k, c, clap);
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  // the frame of the wall that runs from a to b (left to right as seen from outside), its middle at x = 0
  const wall = (f, a, b) => f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * DEG);
  // a window; sill, lintel: styles of the flat stones under and over it (lh high); shut: shutters
  const win = (g, x, y, w, h, s = sash, { m = 0.1, sill = null, lintel = null, lh = 0.24, shut = null, rise = 0 } = {}) => { const n = g.near; g.open(x, y, 0, w, h, s, { m, rise, proud: 0.05 });
    if (sill) slab(n, x - w / 2 - 0.18, x + w / 2 + 0.18, y - m - 0.13, y - m, 0, 0.1, sill, T); if (lintel) quad(n, x - w / 2 - 0.18, x + w / 2 + 0.18, y + h + m, y + h + m + lh, 0.05, lintel); if (shut) for (const t of [-1, 1]) quad(n, x + t * (w / 2 + m + 0.21) - 0.2, x + t * (w / 2 + m + 0.21) + 0.2, y - 0.04, y + h + 0.05, 0.04, shut); };
  // steps up to a floor h high whose edge is at z, w wide about x
  const steps = (g, x, z, w, h, s, { run = 0.29, cheeks = null } = {}) => { const n = Math.max(1, Math.round(h / 0.19) - 1), e = g.near, r = h / (n + 1); for (let i = 0; i < n; i++) e.box(x, z + (i + 0.5) * run, w, run, -0.7, h - (i + 1) * r, s, { ...PL, roof: s, under: false, sides: j => j === 2 ? false : null });
    if (cheeks) for (const t of [-1, 1]) for (const o of [-1, 1]) { const X = x + t * (w / 2 + (o + 1) * 0.12), L = n * run; e.face([[X, -0.7, z], [X, -0.7, z + L], [X, 0.35, z + L], [X, h + 0.1, z]], cheeks, { out: [t * o, 0, 0] }); if (o > 0) { const Y = X - t * 0.24; e.face([[X, h + 0.1, z], [X, 0.35, z + L], [Y, 0.35, z + L], [Y, h + 0.1, z]], cheeks, { ...T, out: UP }); e.face([[X, -0.7, z + L], [Y, -0.7, z + L], [Y, 0.35, z + L], [X, 0.35, z + L]], cheeks, { ...T, out: OUT }); } } return z + n * run; };
  // a gable roof running back from the wall, w wide, its foot at y
  const gable = (g, x, w, y, rise, depth, roof, ends, ov = 0.3, z = 0) => g.at(x, z - depth / 2, 90).gable(0, 0, depth, w, y, rise, roof, { ov, ends });
  // boards along the edges of a gable on the wall at z
  const barge = (g, x, w, y, rise, z, b, s) => { for (const t of [-1, 1]) g.near.face([[x + t * w / 2, y, z], [x, y + rise, z], [x, y + rise - b * 1.2, z], [x + t * w / 2, y - b * 1.2, z]], s, { ...T, out: OUT }); };
  // an angled bay w wide at the wall, v wide in front, d deep; returns the frames of its three faces
  const bay = (g, x, w, v, d, y0, y1, s, roof = s) => { const P = [[x - w / 2, 0], [x - v / 2, d], [x + v / 2, d], [x + w / 2, 0]]; g.prism(P, y0, y1, s, { ...PL, roof, sides: i => i === 3 ? false : null }); return [0, 1, 2].map(i => wall(g, P[i], P[i + 1])); };
  // a small pediment standing out d from the wall on two posts
  const portico = (g, x, w, d, y0, y1, rise, roof, s, { r = 0.13, face = s } = {}) => { for (const t of [-1, 1]) { g.near.lathe(x + t * (w / 2 - r * 1.6), d - r * 1.8, [[r * 1.3, y0], [r * 1.3, y0 + 0.12], [r, y0 + 0.14], [r * 0.85, y1]], s, { n: 8, ...T }); slab(g, x + t * (w / 2 - r * 1.6) - r * 1.5, x + t * (w / 2 - r * 1.6) + r * 1.5, y1, y1 + 0.2, 0, d, s, T); } gable(g, x, w, y1 + 0.2, rise, d, roof, face, 0.16, d); };

  // ================================================================ the south side; every front looks north
  sixtysix(); sixtyfour(); sixty(); fiftyeight(); fiftyfour(); fiftytwo(); fifty(); row(); thirtyeight();
  // ================================================================ the north side
  sixtyfive(); twins(); fiftyfive(); fiftyone(); fortyseven(); fortyfive();

  // ---- 66: a gabled front of brown brick, slate over the attic; bare red brick to the west with two hoardings
  function sixtysix() {
    k.home(496, -249); const f = k.at(496.25, -249.5, -13.25, -3), front = clay('#a3897a'), red = clay('#ab6a59'), stone = stuff(k, '#7f7068');
    const P = [[-7.3, 7.6], [-5.5, 10.9], [3.4, 11.1], [5.2, 7.9]], X = 3.2; f.prism(rect(0, -1.05, 2 * X, 12.5), -1.2, 7.6, red, { ...PL, top: false }); f.box(-0.75, 6.85, 4.9, 3.3, -1.2, 7.2, red, PL);
    for (const t of [-1, 1]) { f.face(P.map(([z, y]) => [t * X, y, z]).concat([[t * X, 7.6, 5.2]]), red, { out: [t, 0, 0] }); for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[i + 1]], q = (o, h) => [[t * (X - o), a[1] + h, a[0]], [t * (X - o), b[1] + h, b[0]]], [c, d] = q(0, 0.1), [e, g] = q(0.3, 0.1); f.near.face([c, d, g, e], grey, { ...T, out: [0, 1, i - 1] }); } } // (its coping)
    for (let i = 0; i < 3; i++) { const [a, b] = [P[i], P[i + 1]]; f.face([[-X, a[1], a[0]], [X, a[1], a[0]], [X, b[1], b[0]], [-X, b[1], b[0]]], slate, { flags: F.ROOF, out: [0, 1, i - 1] }); } f.box(-2.75, -4.6, 0.85, 1.5, 9.5, 12.4, red, PL);
    f.box(0.6, -7.8, 5.2, 1.4, -1.2, 7.6, front, { ...PL, top: false }); const g = f.at(0.6, -8.5, 180), n = g.near; gable(g, 0, 5.2, 7.6, 3.3, 4, slate, slate, 0.35); barge(g, 0, 5.9, 7.15, 3.75, 0.24, 0.3, stuff(k, '#a39789')); slab(g, -2.65, 2.65, -1.2, 1, 0, 0.08, stone); slab(n, -2.6, 2.6, 4.45, 4.65, 0, 0.06, stone, T);
    for (const x of [-0.65, 0.7]) { win(g, x - 0.2, 1.75, 0.85, 2.05, sash, { sill: stone }); win(g, x, 5, 0.8, 1.75, sash, { sill: stone, lintel: stone }); } quad(g, -0.85, 0.85, 7.85, 8.75, 0.02, stone); for (const x of [-0.42, 0.42]) win(g, x, 7.95, 0.62, 0.65, sash, { m: 0.06 });
    // the hoardings: advertisements change, so plain fields in their colours
    const w = f.at(-X, 0, -90); for (const [a, b, c] of [[-6.2, -0.6, '#4f7f9c'], [-0.2, 3.9, '#dcdad6']]) { slab(w, a, b, 2.5, 5.4, 0, 0.28, iron); quad(w, a + 0.12, b - 0.12, 2.62, 5.28, 0.3, stuff(k, c)); } slab(w.near, -6.3, 4, 2.36, 2.46, 0, 0.7, grey, T);
    const e = f.at(X, 0, 90); for (const z of [-0.4, 1.6, 4.2]) win(e, z, 1.3, 0.85, 1.9); for (const z of [1.2, 3.9]) win(e, z, 4.9, 0.85, 1.75); for (const z of [-1.4, 1.3, 2.5]) win(e, z, 8.2, 0.8, 1.4);
    { const m = e.near, land = (a, b, y) => { m.box((a + b) / 2, 0.5, b - a, 0.95, y - 0.07, y, iron, T); rail(m, [a, y, 0.95], [b, y, 0.95], iron); }; land(0.5, 3.2, 8.05); land(-2.4, 0.2, 4.7); for (const z of [0.25, 0.85]) m.face([[-1.6, 4.7, z], [-1.6, 4.9, z], [0.7, 8.05, z], [0.7, 7.85, z]], iron, { ...T, out: OUT }); for (let i = 1; i < 12; i++) m.face([[-1.6 + i * 0.19, 4.8 + i * 0.262, 0.25], [-1.35 + i * 0.19, 4.8 + i * 0.262, 0.25], [-1.35 + i * 0.19, 4.8 + i * 0.262, 0.85], [-1.6 + i * 0.19, 4.8 + i * 0.262, 0.85]], iron, { ...T, out: UP }); } // the fire escape
  }

  // ---- 64: a plain flat-roofed brick house, windows in pairs, a deep porch round its right corner
  function sixtyfour() {
    k.home(506, -240); const f = k.at(505.88, -239.64, -22.2, -3.3), g = f.at(0, -9.5, 180), n = g.near, frame = open('#6f4a42'), post = stuff(k, '#b08377'), stone = stuff(k, '#876b60');
    for (const [y, h] of [[1.75, 2.1], [5.35, 1.75]]) { for (const x of [-3.55, -2.6]) win(g, x, y, 0.78, h, frame, { m: 0.08 }); slab(n, -4.15, -2, y - 0.22, y - 0.08, 0, 0.1, stone, T); slab(n, -4.15, -2, y + h + 0.08, y + h + 0.3, 0, 0.06, stone, T); } win(g, 0.85, 5.35, 0.78, 1.75, frame, { m: 0.08, sill: stone, lintel: stone });
    slab(n, -5.8, 3, 8.95, 9.2, 0, 0.16, stone, T); g.box(1.9, 0.8, 4.6, 1.6, -1, 0.85, stone, { ...PL, sides: i => i === 2 ? false : null }); ledge(g, -0.65, 4.4, 4, 4.32, 0, 1.95, stone); quad(g, 1.4, 2.5, 0.85, 3.2, 0.03, dark); steps(g, 2, 1.6, 2, 0.85, stone); for (const x of [-0.2, 1, 2.9, 4]) { n.box(x, 1.42, 0.2, 0.2, 0.85, 4, post, T); quad(n, x - 0.19, x + 0.19, 3.7, 4, 1.54, post); }
  }

  // ---- 60 and 62: a pair of brick houses under two slated gables; one porch for both doors
  function sixty() {
    k.home(520, -233); const f = k.at(519.65, -233.18, -26.97, -3.4), g = f.at(0, -10.8, 180), n = g.near, stone = stuff(k, '#8d6f62'), trim = stuff(k, '#5d5153'), frame = open('#9a8a80'), pale = open('#d8d3c8');
    for (const t of [-1, 1]) { gable(g, t * 4.6, 5.3, 8.55, 3.4, 4.6, slate, slate, 0.35, 0.12); barge(g, t * 4.6, 6, 8.1, 3.85, 0.37, 0.32, trim); slab(n, t * 4.6 - 2.65, t * 4.6 + 2.65, 8.1, 8.56, 0, 0.2, trim, T); for (const e of [-0.42, 0.42]) win(g.at(0, 0.12), t * 4.6 + e, 8.85, 0.7, 1.1, pale, { m: 0.08 });
      for (const x of [3.6, 5.9]) { win(g, t * x, 1.85, 0.95, 2.05, frame, { sill: stone, lintel: stone }); win(g, t * x, 5.35, 0.95, 1.85, frame, { sill: stone, lintel: stone }); } }
    const c = g.at(0, -0.7), m = c.near; for (const x of [-1.1, 1.1]) win(c, x, 5.75, 1.05, 1.5, pale, { sill: stone, lintel: stone }); c.box(0, -1.2, 2.1, 2.7, 8.2, 10.15, slate, { ...PL, top: false }); gable(c, 0, 2.1, 10.15, 1.4, 2.7, slate, slate, 0.2, 0.15); for (const x of [-0.45, 0.45]) win(c.at(0, 0.15), x, 8.95, 0.5, 0.85, sash, { m: 0.06 });
    // the porch
    g.box(0, 0.55, 5.8, 2.5, -1, 1.25, stone, PL); ledge(g, -3.1, 3.1, 4.55, 4.9, -0.7, 2.75, trim); for (const t of [-1, 1]) { quad(c, t * 1.12 - 0.8, t * 1.12 + 0.8, 1.25, 4.15, 0.03, dark); quad(m, t * 1.12 - 0.62, t * 1.12 + 0.62, 3.6, 3.95, 0.05, stuff(k, '#b79a62')); quad(m, t * 1.12 - 0.72, t * 1.12 + 0.72, 1.27, 1.42, 0.05, stuff(k, '#c4ab6d')); for (let j = 0; j < 2; j++) quad(m, t * 1.12 + (j ? 0.06 : -0.68), t * 1.12 + (j ? 0.68 : -0.06), 1.55, 3.45, 0.05, stuff(k, '#574c4e')); }
    for (const x of [-2.75, 0, 2.75]) { n.box(x, 1.6, 0.18, 0.18, 1.25, 4.55, trim, T); for (const t of x ? [-Math.sign(x)] : [-1, 1]) n.face([[x + t * 0.08, 3.85, 1.6], [x + t * 0.75, 4.55, 1.6], [x + t * 0.08, 4.55, 1.6]], trim, { ...T, out: OUT }); } const z = steps(g, 0, 1.8, 5.2, 1.25, stone); for (const x of [-2.5, 0, 2.5]) rail(n, [x, 1.25, 1.85], [x, 0.05, z + 0.1], white, { h: 0.95, t: 0.08, n: 1 });
  }

  // ---- 58: an old house of grey-green clapboards, five bays, a small white door-case, two chimneys on the ridge
  function fiftyeight() {
    k.home(536, -225); const f = k.at(536.16, -224.56, -27.68, -3.3), g = wall(f, [8.4, -10.4], [-5, -10.4]), n = g.near;
    for (const x of [-5.3, -3.25, 0, 3.25, 5.3]) { win(g, x, 4.25, 0.92, 1.65, sash, { m: 0.15 }); if (x) win(g, x, 1, 0.95, 1.8, sash, { m: 0.15 }); } for (const x of [-6.6, 6.6]) quad(n, x - 0.1, x + 0.1, 0, 6.5, 0.03, white); quad(n, -6.7, 6.7, 6.25, 6.55, 0.04, white); quad(n, -6.7, 6.7, 0.1, 0.32, 0.04, white);
    quad(g, -1.2, 1.2, 0.25, 3, 0.03, white); quad(g, -0.45, 0.45, 0.3, 2.4, 0.05, stuff(k, '#8f3f40')); g.box(0, 0.55, 2.6, 1.1, -0.7, 0.25, brown, PL); portico(g, 0, 2.5, 1, 0.25, 2.75, 0.75, shingle, white);
    for (const x of [-2.4, 3.6]) { f.box(1.7 - x, -5, 0.95, 0.8, 9.6, 11.3, grey, PL); f.near.box(1.7 - x, -5, 1.1, 0.95, 11.15, 11.32, grey, PL); }
    const w = wall(f, [-5, -8.5], [-9.6, -8.5]); for (const x of [-1, 1.2]) { win(w, x, 1, 0.95, 1.7, sash, { m: 0.15 }); win(w, x, 4.1, 0.9, 1.5, sash, { m: 0.15 }); }
    const e = f.at(8.4, -8.7, 90), b = f.at(9.6, -4.75, 90); win(e, 0, 1, 0.9, 1.7, sash, { m: 0.13 }); win(e, 0, 4.2, 0.9, 1.6, sash, { m: 0.13 }); win(b, 0.9, 4.1, 0.75, 1.3, sash, { m: 0.12 }); win(b, 0.9, 1.4, 0.7, 0.9, sash, { m: 0.12 });
  }

  // ---- 54: red brick, white blocks over the windows, a sharp gable in the middle, a white porch across the front, a cream bay to the west
  function fiftyfour() {
    k.home(557, -217); const f = k.at(556.52, -216.96, -26.81, -3.6), g = wall(f, [8.5, -8.75], [-5.3, -8.75]), n = g.near, rose = clay(ROSE), shut = stuff(k, '#4c4a50'), cream = stuff(k, '#e6dfca'), L = 6.9, floor = stuff(k, '#7c7a80');
    slab(g, -L, L, -1, 7.62, -1.2, 1.2, rose); for (const [a, b] of [[-L - 0.2, -1.95], [2.45, L + 0.2]]) { ledge(g, a, b, 7.5, 7.75, -0.3, 0.75, white); g.face([[a, 7.75, 0.45], [b, 7.75, 0.45], [b, 8.2, -0.6], [a, 8.2, -0.6]], shingle, { flags: F.ROOF, out: [0, 1, 1] }); } // (the gable breaks the cornice)
    { const X = 0.25; g.face([[X - 1.95, 7.6, 0.02], [X + 1.95, 7.6, 0.02], [X, 10.5, 0.02]], rose, { out: OUT }); gable(g, X, 3.9, 7.65, 2.9, 4, shingle, rose, 0.4, 0.05); barge(g, X, 4.75, 7.05, 3.5, 0.32, 0.42, white); win(g.at(0, 0.06), X, 7.15, 0.85, 1.3, sash, { sill: white }); }
    for (const x of [-3.9, 0.1, 3.95]) { win(g, x, 4.55, 0.95, 1.55, sash, { sill: white, lintel: white, lh: 0.42, shut }); if (x !== 0.1) win(g, x, 1.35, 1, 1.75, sash, { shut }); } quad(g, -0.5, 0.7, 0.62, 3, 0.03, shut); for (const t of [-1, 1]) quad(n, t * (L - 0.12) - 0.08, t * (L - 0.12) + 0.08, 0, 7.5, 0.04, white);
    // the porch
    const A = -4.95, B = 4.75, D = 1.75; g.box((A + B) / 2, D / 2, B - A, D, -1, 0.6, floor, PL); ledge(g, A - 0.15, B + 0.15, 3.35, 3.6, 0, D + 0.15, white); g.face([[A - 0.2, 3.6, D + 0.2], [B + 0.2, 3.6, D + 0.2], [B - 0.8, 4.4, 0], [A + 0.8, 4.4, 0]], shingle, { flags: F.ROOF, out: [0, 1, 1] }); for (const [x, u] of [[A - 0.2, A + 0.8], [B + 0.2, B - 0.8]]) g.face([[x, 3.6, D + 0.2], [x, 3.6, 0], [u, 4.4, 0]], shingle, { flags: F.ROOF, out: [x, 1, 0] });
    for (const x of [A + 0.12, A + 0.42, -1.15, -0.87, 1.05, 1.33, B - 0.42, B - 0.12]) n.box(x, D - 0.12, 0.13, 0.13, 0.6, 3.35, white, T); const bars = (e, a, b) => { for (const y of [0.72, 1.3]) e.box((a + b) / 2, 0, b - a, 0.07, y, y + 0.07, white, T); for (let x = a + 0.12; x < b; x += 0.2) quad(e, x - 0.03, x + 0.03, 0.79, 1.3, 0, white); }; bars(n.at(0, D - 0.12), A + 0.5, -1.2); bars(n.at(0, D - 0.12), 1.4, B - 0.5); steps(g, 0.1, D, 1.9, 0.6, floor);
    const w = f.at(-5.25, -5, -90), [, c] = bay(w, 0, 2.6, 1.5, 0.95, -1, 6.6, cream); win(c, 0, 1.4, 0.8, 1.75); win(c, 0, 4.4, 0.8, 1.6); c.near.box(0, -0.45, 2.7, 1.2, 6.55, 6.75, white, T); c.near.box(0, -0.45, 2.5, 1.05, 3.7, 3.85, shingle, T);
  }

  // ---- 52: salmon brick on a dark stone foot, three cream dormers, a cream porch, a wide arched window
  function fiftytwo() {
    k.home(569, -206); const f = k.at(569.28, -206.39, -24.12, -3.7), g = wall(f, [7.2, -13.45], [-6.2, -14.15]), n = g.near, brick = clay(SALMON), cream = stuff(k, '#e8dbb6'), tile = stuff(k, '#8b6a59', { roofMat: 'shingle' }), foot = stuff(k, '#8a7a72'), frame = open('#e3d8b9'), sill = stuff(k, '#8d5f4c');
    slab(g, -5.6, 1.6, -1, 8, -1.6, 1.62, brick); slab(g, -5.6, 1.6, -1, 1.32, 0, 0.08, foot); for (const x of [-4.7, -1.6, 1.45, 4.5]) win(g.at(0, 0.03), x, 5.55, 0.85, 1.6, frame, { sill, m: 0.07 }); mould(g, [[-6.72, -5.5], [-6.72, 0.03], [6.72, 0.03], [6.72, -5.5]], [[0, 7.72], [0.12, 7.75], [0.7, 7.95], [0.78, 8.2], [0, 8.4]], stuff(k, '#a08c76')); g.face([[-0.9, 8.3, 0], [2, 8.3, 0], [2, 9.75, -1.6], [-0.9, 9.75, -1.6]], tile, { flags: F.ROOF, out: [0, 1, 1] });
    for (const x of [-2.4, 0.4, 3]) { const d = g.at(x, -1.05); d.box(0, -1.05, 1.9, 2.1, 8.7, 10.8, cream, { ...PL, top: false, sides: i => i === 2 ? false : null }); gable(d, 0, 1.9, 10.8, 1.05, 2.6, tile, cream, 0.22); win(d, 0, 9.35, 0.72, 1.25, open('#efe6cb'), { m: 0.09 }); }
    // the arched window: three lights and a blind head
    { const x = 2.95; quad(g, x - 1.35, x + 1.35, 2.05, 3.62, 0.05, cream); for (const [u, w] of [[0, 1.05], [-0.98, 0.42], [0.98, 0.42]]) win(g.at(0, 0.02), x + u, 2.2, w, 1.25, frame, { m: 0.06 }); slab(n, x - 1.6, x + 1.6, 1.88, 2.05, 0, 0.12, sill, T); slab(n, x - 1.5, x + 1.5, 3.62, 3.76, 0, 0.12, cream, T); plate(g, Array.from({ length: 9 }, (_, i) => [x + 1.25 * Math.cos(i / 8 * Math.PI), 3.76 + 0.78 * Math.sin(i / 8 * Math.PI)]), 0, 0.05, stuff(k, '#b59f86')); slab(n, x - 0.12, x + 0.12, 4.5, 4.85, 0, 0.14, sill, T); }
    // the porch
    const A = -4.6, B = 0.6, D = 2.1, m = (A + B) / 2; g.box(m, D / 2, B - A, D, -1, 1.32, foot, PL); ledge(g, A - 0.2, B + 0.2, 4, 4.4, 0, D + 0.2, cream); slab(n, A - 0.35, B + 0.35, 4.4, 4.52, 0, D + 0.35, tile, T); quad(g, -1.5, -0.35, 1.32, 3.7, 0.04, dark); win(g.at(0, 0.03), -3.4, 2.1, 0.95, 1.5, frame, { m: 0.12 });
    for (const x of [A + 0.25, B - 1.3, B - 0.25]) { n.box(x, D - 0.25, 0.5, 0.5, 1.32, 2.15, cream, PL); n.lathe(x, D - 0.25, [[0.2, 2.15], [0.17, 2.3], [0.14, 3.85], [0.24, 4]], cream, { n: 9, ...T }); } steps(g, -2.7, D, 2.2, 1.32, stuff(k, '#7d5346'), { cheeks: foot });
    n.box(1.35, 1.5, 1.05, 0.08, 1.2, 1.8, white, T); n.box(1.35, 1.5, 0.95, 0.12, 1.25, 1.75, iron, T); for (const t of [-0.4, 0.4]) n.box(1.35 + t, 1.5, 0.06, 0.06, -0.4, 1.2, iron, T);
  }

  // ---- 50, at the corner of Lincoln Street: white clapboards, grey shutters, a bow window of five lights, a pediment on two columns
  function fifty() {
    k.home(582, -203); const f = k.at(582.18, -203.37, -26.27, -3.8), g = wall(f, [6.3, -9.05], [-6.2, -8.95]), n = g.near, shut = stuff(k, '#8a8a90');
    for (const x of [-4.65, -2.5, 2.65, 4.95]) win(g, x, 4, 0.95, 1.45, sash, { shut }); win(g, 0.35, 4, 0.85, 1.4); for (const t of [-1, 1]) win(g, 0.35 + t * 0.88, 4, 0.34, 1.4); for (const x of [2.75, 4.95]) win(g, x, 1.05, 0.95, 1.6, sash, { shut }); quad(n, -6.25, 6.25, 5.7, 5.9, 0.04, white); quad(n, -1.32, -1.2, 0, 5.7, 0.05, white);
    { const [l, c, r] = bay(g, -3.5, 3.7, 3.3, 0.3, 1.15, 2.95, white); for (let i = 0; i < 5; i++) win(c, -1.28 + i * 0.64, 1.42, 0.44, 1.2, sash, { m: 0.06 }); slab(n, -5.45, -1.55, 1.02, 1.16, 0, 0.42, white, T); slab(n, -5.45, -1.55, 2.95, 3.07, 0, 0.42, white, T); }
    quad(g, -0.8, 1.6, 0.3, 2.75, 0.03, white); quad(g, -0.1, 0.9, 0.35, 2.45, 0.05, dark); for (const x of [-0.42, 1.22]) quad(n, x - 0.1, x + 0.1, 1.1, 2.4, 0.05, stuff(k, '#5a6068')); g.box(0.4, 0.75, 3.3, 1.5, -0.7, 0.3, grey, PL); steps(g, 0.4, 1.5, 3, 0.3, grey, { run: 0.35 }); portico(g, 0.4, 3.3, 1.35, 0.3, 2.65, 0.85, shingle, white, { r: 0.17, face: wood(SNOW) });
    f.box(-3.6, -4.9, 1.5, 0.8, 8, 10, clay('#8c5d52'), PL);
    // the gable over Lincoln Street, with a half-round window
    const e = f.at(6.4, 0, 90), m = e.near; plate(e, Array.from({ length: 9 }, (_, i) => [5.05 + 0.72 * Math.cos(i / 8 * Math.PI), 6.75 + 0.62 * Math.sin(i / 8 * Math.PI)]), 0, 0.04, white); m.face(Array.from({ length: 9 }, (_, i) => [5.05 + 0.6 * Math.cos(i / 8 * Math.PI), 6.81 + 0.5 * Math.sin(i / 8 * Math.PI), 0.06]), stuff(k, '#5a6068'), { ...T, out: OUT }); mould(e, [[1.2, 0], [9.1, 0]], [[0, 5.7], [0.24, 5.8], [0.24, 5.95], [0, 6.05]], white);
    win(e, 5.6, 4, 0.95, 1.45); for (const x of [2.9, 0.3]) win(e, x, 4, 0.9, 1.4, sash, { shut }); win(e, -2, 4.3, 0.6, 1); for (const x of [7.4, 4.8]) win(e, x, 1.05, 0.95, 1.6, sash, { shut }); for (const x of [0.3, -1.8]) win(e, x, 1.05, 0.7, 1.5);
  }

  // ---- 40 to 48: five brick houses in a row, high stoops, dark hoods over the doors and one long bracketed cornice; the second from the east is painted red, with a fire escape
  function row() {
    k.home(619, -190); const f = k.at(618.94, -190.5, -27.68, -4.1), g = f.at(0, -6.4, 180), n = g.near, S = 33.6 / 15, at = i => -16.8 + (i - 0.5) * S, frame = open('#6b5650'), pale = open('#d9d3c8'), stone = stuff(k, '#7e5f55'), cap = stuff(k, '#51464a'), hoodS = stuff(k, '#544547'), doors = [3, 6, 9, 10, 13], step = stuff(k, '#8b6a5e');
    slab(g, at(4) - S / 2, at(7) - S / 2, 2, 11.6, 0, 0.05, clay('#c0665f')); slab(g, at(4) - S / 2, at(7) - S / 2, -1, 2, 0, 0.09, grey);
    for (let i = 1; i <= 15; i++) { const red = i > 3 && i < 7, s = red ? pale : frame, h = red ? g.at(0, 0.05) : g, o = { m: 0.08, sill: stone, lintel: stone }; win(h, at(i), 9.05, 0.98, 1.65, s, o); win(h, at(i), 6.05, 0.98, 1.85, s, o); if (!doors.includes(i)) { win(h, at(i), 2.85, 1, 2.1, s, o); if (![1, 2].includes(i)) win(g.at(0, 0.08), at(i), 0.55, 0.95, 1, s, { m: 0.08 }); } }
    mould(g, [[-16.8, -0.5], [-16.8, 0], [16.8, 0], [16.8, -0.5]], [[0.02, 11.55], [0.12, 11.65], [0.12, 12.35], [0.62, 12.6], [0.72, 12.98], [0, 13.05]], cap); for (let i = 0; i <= 30; i++) n.box(-16.65 + i * 1.11, 0.33, 0.16, 0.44, 11.95, 12.55, cap, T);
    for (const i of doors) { const x = at(i), h = g.at(x, 0.05), m = h.near; quad(h, -0.72, 0.72, 2, 4.75, 0.02, dark); quad(m, -0.55, 0.55, 4.05, 4.5, 0.04, stuff(k, '#7c705f')); for (const t of [-1, 1]) slab(m, t * 0.84 - 0.12, t * 0.84 + 0.12, 2, 4.8, 0, 0.16, hoodS, T); ledge(h, -1.08, 1.08, 4.8, 5.05, 0, 0.85, hoodS); plate(m, Array.from({ length: 7 }, (_, j) => [1.08 * Math.cos(j / 6 * Math.PI), 5.05 + 0.42 * Math.sin(j / 6 * Math.PI)]), 0, 0.85, hoodS);
      g.box(x, 0.45, 1.9, 0.9, -1, 2, step, { ...PL, sides: j => j === 2 ? false : null }); const z = steps(g, x, 0.9, 1.6, 2, step); for (const t of [-0.88, 0.88]) rail(n, [x + t, 2, 0.95], [x + t, 0.05, z], iron, { n: 3 }); }
    { const a = at(4), b = at(6), flat = (x0, x1, y) => { n.box((x0 + x1) / 2, 0.55, x1 - x0, 0.9, y - 0.07, y, iron, T); rail(n, [x0, y, 0.98], [x1, y, 0.98], iron); }; flat(b - 1, b + 0.6, 8.8); flat(a - 1, a + 0.7, 5.8); const run = (x0, y0, x1, y1) => { for (const z of [0.4, 0.95]) for (const o of [-1, 1]) n.face([[x0, y0 - 0.2, z], [x1, y1 - 0.2, z], [x1, y1, z], [x0, y0, z]], iron, { ...T, out: [0, 0, o] }); for (let i = 1; i < 12; i++) { const x = x0 + (x1 - x0) * i / 12, y = y0 + (y1 - y0) * i / 12 - 0.05; n.face([[x - 0.12, y, 0.4], [x + 0.12, y, 0.4], [x + 0.12, y, 0.95], [x - 0.12, y, 0.95]], iron, { ...T, out: UP }); } }; run(a + 0.6, 5.8, b - 0.9, 8.8); run(a + 0.6, 5.8, at(5) + 1.1, 2.4); }
  }

  // ---- 38, at the corner of Orange Street: blue-grey clapboards under wide white eaves, a gable to either street
  function thirtyeight() {
    k.home(650, -176); const f = k.at(650.25, -176.35, -31.67, -3.8), g = wall(f, [3.9, -6.55], [-10.4, -6.5]), n = g.near, blue = wood(BLUE), roof = stuff(k, '#a3a4a6', { roofMat: 'shingle' }), W = { m: 0.14 };
    barge(g, 0.65, 8.6, 7.11, 2.79, 0.65, 0.34, white); g.face([[-3.1, 7.45, 0.02], [4.4, 7.45, 0.02], [0.65, 9.9, 0.02]], blue, { out: OUT }); gable(g, 0.65, 7.4, 7.5, 2.4, 1.5, roof, blue, 0.6, 0.03);
    for (const [x, w, y, h] of [[0.65, 0.62, 7.6, 1.15], [-0.15, 0.45, 7.6, 0.85], [1.45, 0.45, 7.6, 0.85]]) win(g.at(0, 0.04), x, y, w, h, sash, W); for (const y of [1.75, 4.55]) for (const x of [-5.2, -4.35]) win(g, x, y, 0.72, 1.75, sash, W); win(g, 3.1, 2.3, 0.9, 1.3, sash, W); win(g, 3.1, 5.4, 0.9, 1.3, sash, W); for (const x of [-1, -0.1, 0.8]) win(g, x, 1.75, 0.72, 1.85, sash, W);
    { const F3 = bay(g, 0.05, 3.5, 2, 0.75, 4.35, 6.75, white); win(F3[1], 0, 4.85, 1.35, 1.5, sash, W); for (const i of [0, 2]) win(F3[i], 0, 4.85, 0.6, 1.5, sash, W); slab(n, -1.75, 1.85, 4.2, 4.36, 0, 0.8, white, T); }
    slab(g, -7.15, 7.15, -1, 0.85, 0, 0.04, clay('#8f6257')); const l = wall(f, [9.8, -5.35], [3.95, -5.35]); for (const x of [1.35, 1.95]) win(l, x, 4.6, 0.48, 1.35, sash, W); quad(l, -0.1, 1.05, 0.5, 2.8, 0.03, dark); l.box(0.48, 0.6, 2.1, 1.2, -1, 0.5, grey, PL); steps(l, 0.48, 1.2, 1.5, 0.5, grey); portico(l, 0.48, 2.1, 1.1, 0.5, 2.85, 0.6, roof, white, { r: 0.1 });
    // over Orange Street; the chimney behind it
    f.box(6, 4, 0.85, 0.85, 6, 11.2, clay('#9a6a5c'), PL);
    f.box(9.6, -0.45, 1.9, 9.7, -1, 7.5, blue, { ...PL, top: false }); const o = f.at(10.55, -0.45, 90), m = o.near; gable(o, 0, 5.6, 7.5, 2.2, 3, roof, blue, 0.55); barge(o, 0, 6.7, 7.07, 2.63, 0.62, 0.48, white); for (const t of [-1, 1]) ledge(o, t > 0 ? 2.8 : -5.3, t > 0 ? 5.3 : -2.8, 7.42, 7.62, -1.4, 2, white);
    for (const x of [-3, 0, 3]) { win(o, x, 4.25, 0.95, 1.85, sash, W); win(o, x, 1, 0.95, 1.95, sash, W); } win(o, 0, 7.35, 0.75, 1.15, sash, W);
    const s = f.at(10.62, 6.2, 90); win(s, -0.95, 1.3, 0.8, 1.3, sash, W); quad(s, 0.35, 1.25, 0.5, 2.6, 0.03, stuff(k, '#6a3f3a')); s.box(0.8, 0.5, 1.8, 1, -1, 0.5, grey, PL); steps(s, 0.8, 1, 1.3, 0.5, grey); for (const t of [-0.78, 0.78]) s.near.box(0.8 + t, 0.9, 0.14, 0.14, 0.5, 2.7, white, T); hood(s, 0.8, 2.55, 0, 0.72, 0.95, 1, white, { n: 7, flat: 0.2 });
  }

  // ---- 65: salmon brick with a round bay, a low hipped roof with wide eaves and long low dormers; green doors
  function sixtyfive() {
    k.home(528, -282); const f = k.at(528.5, -281.8, -28.22, -3.1), n = f.near, brick = clay(BAY65), foot = clay('#8c6a60'), roof = stuff(k, '#927a66', { roofMat: 'shingle' }), cream = stuff(k, '#eee2bd'), frame = open('#eee2bd'), teal = stuff(k, '#6fa393'), belt = stuff(k, '#8f6457'), E = 7.3;
    f.prism(rect(-0.3, -0.9, 13.8, 18.6), -1.2, E, brick, { ...PL, top: false }); f.at(-0.3, -0.9, 90).gable(0, 0, 18.6, 13.8, E, 4.6, roof, { ov: 0.8, hip: 6.9 }); f.prism(rect(7.05, -0.6, 0.9, 5.8), -1.2, E, brick, { ...PL, top: false }); f.at(6.4, -0.6).gable(0, 0, 2.2, 5.8, E, 1.9, roof, { ov: 0.7, hip: 1 });
    const g = f.at(0, 8.4), m = g.near; slab(g, -0.6, 6.65, -1.2, 1.3, 0, 0.08, foot); for (const y of [1.78, 4.6]) slab(m, -0.6, 6.6, y, y + 0.14, 0, 0.07, belt, T); slab(m, -0.6, 6.6, 6.95, 7.25, 0, 0.1, belt, T);
    // the round bay
    const X = -2.95, Z = 7.5, R = 2.7, arc = { from: -120, to: 105, n: 14 }; f.lathe(X, Z, [[R, -1.2], [R, E]], brick, arc); f.lathe(X, Z, [[R + 0.08, -1.2], [R + 0.08, 1.3], [R, 1.32]], foot, { ...arc, ...T }); for (const [y, h] of [[1.78, 0.14], [4.6, 0.14], [6.95, 0.3]]) n.lathe(X, Z, [[R, y], [R + 0.08, y], [R + 0.08, y + h], [R, y + h]], belt, { ...arc, ...T }); f.lathe(X, Z, [[R, E - 0.15], [R + 0.8, E - 0.15], [R + 0.8, E], [0, E + 1.75]], roof, { n: 18, flags: F.ROOF });
    for (const [a, w] of [[-52, 1.05], [-2, 1.4], [47, 1.05]]) { const c = f.at(X, Z, a).at(0, R - 0.03); c.open(0, 2.05, 0, w, 1.9, frame, { m: 0.1, proud: 0.12 }); c.open(0, 4.85, 0, w, 1.65, open('#eee2bd'), { m: 0.1, proud: 0.12 }); }
    // the wide arch, the little one over the porch, the pair
    { const x = 4.35, o = open('#eee2bd', 'punched'); hood(g, x, 2.95, 0, 1.3, 1.75, 0.05, belt, { sides: 'out', n: 10 }); g.face([[x - 1.3, 2, 0.04], [x + 1.3, 2, 0.04], ...Array.from({ length: 11 }, (_, i) => [x + 1.3 * Math.cos(i / 10 * Math.PI), 2.95 + 1.3 * Math.sin(i / 10 * Math.PI), 0.04])], cream, { out: OUT }); for (const t of [-1, 1]) win(g.at(0, 0.03), x + t * 0.6, 2.05, 0.95, 0.85, o, { m: 0.04 }); g.near.face(Array.from({ length: 11 }, (_, i) => [x + 1.12 * Math.cos(i / 10 * Math.PI), 3.05 + 1.05 * Math.sin(i / 10 * Math.PI), 0.07]), stuff(k, '#596069'), { ...T, out: OUT });
      win(g, 1.2, 4.8, 0.75, 1.45, open('#eee2bd', 'arched'), { rise: 0.375, m: 0.08 }); hood(m, 1.2, 5.88, 0, 0.5, 0.85, 0.05, belt, { sides: 'out', n: 8 }); for (const t of [-0.55, 0.55]) win(g, x + t, 4.85, 0.95, 1.65, open(WHITE)); }
    // the porch: pairs of square cream posts on blocks, doors of pale green
    { const x = 1.15, w = 4.4, D = 2.2, s = stuff(k, '#7d5650'); g.box(x, D / 2, w, D, -1.2, 1.35, s, PL); ledge(g, x - w / 2 - 0.35, x + w / 2 + 0.35, 3.85, 4.05, 0, D + 0.35, cream); g.face([[x - w / 2 - 0.35, 4.05, D + 0.35], [x + w / 2 + 0.35, 4.05, D + 0.35], [x + 1.4, 4.68, 0], [x - 1.4, 4.68, 0]], roof, { flags: F.ROOF, out: [0, 1, 1] }); for (const t of [-1, 1]) g.face([[x + t * (w / 2 + 0.35), 4.05, D + 0.35], [x + t * (w / 2 + 0.35), 4.05, 0], [x + t * 1.4, 4.68, 0]], roof, { flags: F.ROOF, out: [t, 1, 0] });
      quad(g, x - 0.95, x + 0.75, 1.35, 3.65, 0.03, teal); for (const u of [-0.5, 0.3]) quad(m, x + u - 0.24, x + u + 0.24, 2.4, 3.35, 0.05, stuff(k, '#46565f')); quad(m, x - 0.12, x - 0.08, 1.35, 3.65, 0.05, dark); for (const t of [-1, 1]) { m.box(x + t * 1.75, D - 0.3, 0.75, 0.5, 1.35, 2.15, cream, PL); for (const u of [-0.19, 0.19]) m.box(x + t * 1.75 + u, D - 0.3, 0.24, 0.24, 2.15, 3.85, cream, T); } steps(g, x, D, 2.8, 1.35, s, { cheeks: brown }); }
    // dormers
    const dormer = d => { d.box(0, -1.2, 2.7, 2.4, 7.9, 9.15, cream, { ...PL, top: false, sides: i => i === 2 ? false : null }); quad(d, -1, 1, 8.5, 8.95, 0.03, stuff(k, '#5b6168')); for (let i = 1; i < 8; i++) quad(d.near, -1.02 + i * 0.255, -0.98 + i * 0.255, 8.5, 8.95, 0.045, cream); d.at(0, -1.3).gable(0, 0, 2.7, 2.6, 9.15, 0.5, roof, { ov: 0.6, hip: 1.2 }); }; dormer(f.at(1.5, 7.2)); dormer(f.at(5.4, 4.2, 90));
    // the side towards the car park, with its own green door
    const e = f.at(6.6, 0, 90), q = e.near; slab(e, -8.4, -2.3, -1.2, 1.3, 0, 0.07, foot); for (const y of [4.6]) slab(q, -8.4, -2.3, y, y + 0.14, 0, 0.07, belt, T); win(e, -7, 1.95, 0.95, 1.85, frame); win(e, -6.2, 4.85, 0.95, 1.65); win(e, -3, 4.75, 0.45, 1.6); quad(e, -4.1, -2.9, 1.1, 3.4, 0.03, teal); e.box(-3.5, 0.45, 1.6, 0.9, -1.2, 1.1, foot, PL); for (let i = 0; i < 5; i++) q.box(-4.44 - i * 0.28, 0.45, 0.28, 0.9, -1.2, 0.92 - i * 0.18, grey, PL); e.at(-3.4, 0.1).gable(0, 0, 2, 1.9, 3.6, 0.5, roof, { ov: 0.15, hip: 0.8 });
    { const x = 5.75, z = 12.3; for (const t of [-1, 1]) n.box(x + t * 0.85, z, 0.12, 0.12, -0.5, 2, stuff(k, '#40564a'), T); n.box(x, z, 1.6, 0.08, 0.6, 1.75, cream, T); n.box(x, z, 1.3, 0.12, 0.72, 1.4, iron, T); } // the board by the walk
  }

  // ---- 59 and 61: a pair of painted brick houses, mirrored: carved bargeboards over the doors, two bays of two storeys between them
  function twins() {
    k.home(558, -273); const f = k.at(558.06, -272.91, -26.91, -3.2), g = wall(f, [-9.9, 14.9], [9.6, 14.95]), n = g.near, brick = clay(TWIN), belt = stuff(k, '#8b6a5e'), tan = stuff(k, '#cdb79b'), board = stuff(k, '#d9cfba'), trim = stuff(k, '#75665b'), roof = stuff(k, '#5f5c5e', { roofMat: 'slate' }), arched = open(WHITE, 'arched');
    slab(g, -9.75, 9.75, -1, 0.85, 0, 0.07, stuff(k, '#a5715f')); slab(n, -9.75, 9.75, 4.95, 5.12, 0, 0.08, belt, T); slab(n, -9.75, 9.75, 8.05, 8.2, 0, 0.05, stuff(k, '#b56a52'), T); for (const [a, b] of [[-9.95, -6.8], [-3.4, 3.4], [6.8, 9.95]]) ledge(g, a, b, 8.95, 9.25, -0.2, 0.7, trim); // the eave, broken by the gables
    for (const t of [-1, 1]) { const X = t * 5.1, B = t * 2.15; win(g, t * 8.4, 1.25, 1, 2.7, sash, { sill: belt, lintel: belt }); win(g, t * 8.4, 5.3, 0.9, 2, sash, { rise: 0.18, m: 0.09 }); slab(n, t * 8.4 - 0.65, t * 8.4 + 0.65, 7.45, 7.6, 0, 0.08, belt, T); win(g, t * 8.4, 8.4, 0.85, 0.5, sash, { m: 0.07 }); win(g, B - t * 0.1, 8.4, 0.85, 0.5, sash, { m: 0.07 });
      // the gable: a wall dormer flush with the front
      g.face([[X - 1.5, 9.1, 0.02], [X + 1.5, 9.1, 0.02], [X, 11.2, 0.02]], brick, { out: OUT }); slab(g, X - 1.5, X + 1.5, 8.7, 9.15, -0.4, 0.42, brick); gable(g, X, 3, 9.15, 2.05, 3.3, roof, brick, 0.45, 0.04); barge(g, X, 4, 8.6, 2.75, 0.34, 0.4, board); win(g.at(0, 0.05), X, 8.35, 0.95, 1.45, sash, { rise: 0.2, m: 0.08 });
      // an arch walled up over the door
      hood(n, X, 6.65, 0, 0.6, 0.78, 0.06, belt, { from: 20, to: 160, n: 5, sides: 'out', flat: 0.2 });
      // the bay
      const Q = bay(g, B, 3.5, 2.1, 0.85, -1, 7.7, brick); for (const [i, c] of Q.entries()) { const w = i === 1 ? 1.25 : 0.5; win(c, 0, 1.25, w, 2.5); win(c, 0, 5.4, w, 1.95, sash, { rise: i === 1 ? 0.15 : 0 }); for (const [y, h, d] of [[4.35, 0.2, 0.12], [4.95, 0.17, 0.12], [0.95, 0.15, 0.1]]) slab(c.near, i === 1 ? -1.1 : -0.58, i === 1 ? 1.1 : 0.58, y, y + h, 0, d, belt, T); }
      const P = [[B - 1.75, 0], [B - 1.05, 0.85], [B + 1.05, 0.85], [B + 1.75, 0]]; mould(g, P, [[0, 7.5], [0.35, 7.62], [0.42, 7.8], [0, 7.95]], trim, { ends: false }); }
    // the west porch, tan; the east one, dark
    const porch = (X, s, r, door, w) => { g.box(X, 0.8, w, 1.6, -1, 0.95, belt, PL); quad(g, X - 0.85, X + 0.85, 0.95, 3.1, 0.03, door); quad(g, X - 0.85, X + 0.85, 3.15, 3.95, 0.03, stuff(k, '#565b60')); quad(n, X - 0.02, X + 0.02, 0.95, 3.1, 0.05, belt); for (const t of [-1, 1]) { n.box(X + t * (w / 2 - 0.18), 1.42, 0.34, 0.34, 0.95, 1.75, s, PL); n.box(X + t * (w / 2 - 0.18), 1.42, 0.18, 0.18, 1.75, 4.05, s, T); slab(n, X + t * (w / 2 - 0.18) - 0.12, X + t * (w / 2 - 0.18) + 0.12, 3.95, 4.15, 0, 1.6, s, T); } gable(g, X, w, 4.1, 1.15, 1.65, r, false, 0.25, 1.65); barge(g, X, w + 0.4, 3.95, 1.3, 1.78, 0.28, s); const z = steps(g, X, 1.6, w - 0.5, 0.95, belt); return z; };
    porch(-5.1, tan, roof, stuff(k, '#bda086'), 2.9); { const s = stuff(k, '#4d4543'), z = porch(5.1, s, roof, s, 3.1); for (const t of [-1.2, 1.2]) rail(n, [5.1 + t, 0.95, 1.65], [5.1 + t, 0.05, z], s, { n: 4 }); }
    f.box(-0.3, 9.1, 1.1, 0.8, 12, 14.2, brick, PL); f.near.box(-0.3, 9.1, 1.3, 1, 14, 14.25, white, PL); quad(n, 0.1, 0.24, 0, 9, 0.09, white); quad(n, -9.72, -9.58, 0, 9, 0.05, white); quad(n, 9.58, 9.72, 0, 9, 0.05, white);
    const w = f.at(-9.9, 10.6, -90), cream = stuff(k, '#e0d3b2'), [, c] = bay(w, 0, 2.4, 1.4, 0.75, 0.7, 7.9, cream); win(c, 0, 1.6, 0.8, 2, open('#e0d3b2')); win(c, 0, 5.3, 0.8, 1.7, open('#e0d3b2'));
  }

  // ---- 55: pale yellow clapboards, three storeys, white boards over every window, a white porch with a balcony at the left corner
  function fiftyfive() {
    k.home(568, -263); const f = k.at(568.19, -262.82, -27.03, -3.2), wd = wood(LEMON), g = f.at(0, 11.75), n = g.near, blind = stuff(k, '#ddcfae'); f.box(0.05, 11, 8.1, 1.5, -1, 9.1, wd, { ...PL, roof: stuff(k, '#8d8a84') }); slab(g, -4, 4.1, -1, 0.45, 0, 0.05, clay('#96685a')); ledge(g, -4.6, 4.7, 8.98, 9.28, -4, 4.7, white); quad(n, -4, 4.1, 8.55, 8.98, 0.05, white);
    for (const x of [-2.55, -0.1, 2.5]) { win(g, x, 7.15, 0.95, 1.2, sash, { m: 0.13 }); quad(g, x - 0.62, x + 0.62, 6.25, 6.8, 0.045, white); slab(n, x - 0.78, x + 0.78, 6.8, 6.92, 0, 0.1, white, T); win(g, x, x < -1 ? 4.35 : 4.6, 0.95, x < -1 ? 1.9 : 1.65, sash, { m: 0.13 }); }
    quad(g, -0.75, 3.15, 0.95, 3.75, 0.03, white); slab(n, -0.85, 3.25, 0.82, 0.96, 0, 0.14, white, T); slab(n, -0.85, 3.25, 3.75, 3.88, 0, 0.12, white, T); win(g.at(0, 0.02), 1.2, 1.15, 1.1, 2, sash, { m: 0.12 }); for (const x of [-0.05, 2.45]) quad(g, x - 0.32, x + 0.32, 1.1, 3.25, 0.045, blind);
    // the part set back on the right
    const r = wall(f, [4.1, 10.8], [7.3, 10.8]); ledge(r, -1.6, 1.9, 6.85, 7.1, -3, 3.3, white); win(r, 0, 4.4, 1, 1.7, sash, { m: 0.13 }); quad(r, -0.65, 0.65, 6.1, 6.5, 0.045, white); quad(r, -1.1, 1.1, 0.9, 3.75, 0.03, white); quad(r, -0.88, 0.88, 1.05, 3.2, 0.05, blind);
    // the porch
    const A = -7, B = -1.7, D = 1.5; g.box((A + B) / 2, -0.3, B - A, 3.6, -1, 0.85, grey, PL); ledge(g, A - 0.2, B + 0.2, 3.6, 4.1, -2.1, D + 2.3, white); quad(g, -3.6, -1.95, 0.85, 3.45, 0.03, white); quad(g, -3.2, -2.3, 0.88, 3.05, 0.05, stuff(k, '#d8d6cf')); for (const [x, z] of [[A + 0.3, 1.2], [B - 0.3, 1.2], [A + 0.3, -1.7]]) n.lathe(x, z, [[0.24, 0.85], [0.24, 1], [0.19, 1.05], [0.16, 3.45], [0.24, 3.6]], white, { n: 10, ...T });
    const bars = (e, a, b, y, h) => { for (const v of [y + 0.08, y + h]) e.box((a + b) / 2, 0, b - a, 0.06, v, v + 0.06, white, T); for (let x = a; x <= b + 0.01; x += (b - a) / Math.round((b - a) / 0.22)) quad(e, x - 0.025, x + 0.025, y, y + h, 0, white); }; bars(n.at(0, 0.9), A + 0.4, B - 0.2, 4.1, 1); bars(n.at(A + 0.4, -0.5, -90), -1.4, 1.4, 4.1, 1); const z = steps(g, -4.35, D, 2.6, 0.85, grey); for (const x of [-5.6, -3.1]) rail(n, [x, 0.85, D], [x, 0.05, z], white, { n: 5 });
  }

  // ---- 51: dark brick with stone windows, three shaped gables, copper gutters, a round-arched door; its great chimney was painted pink and violet in December 2024
  function fiftyone() {
    k.home(587, -255); const f = k.at(587.08, -255.27, -29.64, -3.3), g = f.at(-1.25, 11.6), n = g.near, brick = clay(DUSK), stone = stuff(k, '#d3c8b2'), frame = open('#d3c8b2', 'tudor'), roof = stuff(k, '#7f8780', { roofMat: 'slate' }), copper = stuff(k, '#79ae93'), L = 8.05, cx = x => x + 1.25;
    // the front wall with the arch of the door cut into it
    const D = cx(-1.75); pierced(g, -L, L, -1, 8.5, 0, brick, [{ x: D, w: 2, sill: 1.1, spring: 2.65 }], { depth: 1.1, trim: stone }); for (const t of [-1, 1]) g.face([[t * L, -1, 0], [t * L, 8.5, 0], [t * L, 8.5, -1.9], [t * L, -1, -1.9]], brick, { out: [t, 0, 0] }); g.face([[-L, 8.5, 0], [L, 8.5, 0], [L, 8.5, -1.5], [-L, 8.5, -1.5]], roof, { flags: F.ROOF, out: UP }); quad(g, D - 1.05, D + 1.05, 1.1, 3.7, -1.05, stuff(k, '#6b463c')); g.face([[D - 1, 1.1, 0], [D + 1, 1.1, 0], [D + 1, 1.1, -1.1], [D - 1, 1.1, -1.1]], stone, { out: UP }); hood(g, D, 2.65, 0, 1, 1.4, 0.08, stone, { n: 10 }); for (const t of [-1, 1]) slab(g, D + t * 1.2 - 0.2, D + t * 1.2 + 0.2, 0.9, 2.65, 0, 0.08, stone, T); steps(g, D, 0, 2.6, 1.1, brown, { cheeks: brown });
    // gables: a steep triangle with a rounded head
    for (const [x, kind] of [[-7.05, 1], [-0.95, 3], [3.3, 1]]) { const X = cx(x), Y = 8.5, H = 3.6, r = 0.5, w = 2.1; g.face([[X - w, Y, 0], [X + w, Y, 0], [X + r, Y + H, 0], [X - r, Y + H, 0]], brick, { out: OUT }); plate(g, [[X - r, Y + H], [X + r, Y + H], [X + r, Y + H + 0.35], ...Array.from({ length: 5 }, (_, i) => [X + r * Math.cos((i + 1) / 6 * Math.PI), Y + H + 0.35 + r * Math.sin((i + 1) / 6 * Math.PI)]), [X - r, Y + H + 0.35]], -0.4, 0.4, brick);
      for (const t of [-1, 1]) { g.face([[X + t * w, Y, 0], [X + t * r, Y + H, 0], [X + t * r, Y + H, -0.4], [X + t * w, Y, -0.4]], stone, { ...T, out: [t, 1, 0] }); } gable(g, X, 2 * w - 0.3, Y, H - 0.35, 5, roof, brick, 0, -0.35);
      win(g, X, Y + 0.75, 0.55, kind === 3 ? 1.35 : 1.15, open('#d3c8b2', 'arched'), { rise: 0.27, m: 0.16 }); if (kind === 3) for (const t of [-0.75, 0.75]) win(g, X + t, Y + 0.75, 0.42, 0.95, open('#d3c8b2', 'arched'), { rise: 0.21, m: 0.14 }); }
    for (const [x, y, w, h] of [[-7.15, 5.2, 2.3, 2.2], [-7.15, 1.5, 2.2, 2.2], [-1.3, 5.2, 2.2, 2.2], [3.3, 5.2, 1.6, 2.4], [3.3, 1.5, 2.4, 2.4], [6.05, 5.2, 0.7, 2.2], [6.05, 1.5, 0.7, 2.3]]) { win(g, cx(x), y, w, h, frame, { m: 0.22 }); slab(n, cx(x) - w / 2 - 0.45, cx(x) + w / 2 + 0.45, y + h + 0.16, y + h + 0.42, 0, 0.09, stone, T); }
    // the great chimney and the slender one
    { const X = cx(-4.3), W = 2, D0 = 1.15; g.box(X, D0 / 2 - 0.4, W, D0 + 0.8, -1, 14.2, brick, PL); const p = g.at(0, D0 + 0.02), q = p.near, col = (c, a, b) => quad(p, X - W / 2, X + W / 2, a, b, 0, stuff(k, c)); col('#d58fb0', 0, 2.6); col('#8c6aa5', 2.6, 8.6); col('#7fb5c0', 8.6, 9.6); col('#e2a5bf', 9.6, 14.2); q.face([[X - 0.95, 2.7, 0.015], [X + 0.2, 2.65, 0.015], [X + 0.75, 4.4, 0.015], [X + 0.35, 7.3, 0.015], [X - 0.45, 6.6, 0.015]], stuff(k, '#a57fbc'), { ...T, out: OUT }); q.face([[X + 0.35, 7.3, 0.02], [X + 0.95, 6.1, 0.02], [X + 0.95, 8.3, 0.02]], stuff(k, '#5f93b5'), { ...T, out: OUT }); g.box(cx(1.2), 0.05, 0.85, 0.85, 8, 13.1, brick, PL); n.box(cx(1.2), 0.05, 1.05, 1.05, 12.7, 13.15, brown, PL); }
    const s = wall(f, [-10.5, 5.8], [-9.3, 5.8]); f.box(-9.9, 4.6, 1.2, 2.4, -1, 7, brick, { ...PL, roof }); f.near.box(-10.1, 4.6, 1.9, 2.9, 6.95, 7.2, copper, T); win(s, 0, 5.4, 0.6, 0.8, frame, { m: 0.15 }); win(s, 0, 1.6, 0.65, 1.8, frame, { m: 0.15 });
  }

  // ---- 47: pale grey clapboards under a flat roof with very wide eaves, caps over the windows, a square porch at the right
  function fortyseven() {
    k.home(603, -245); const f = k.at(603.16, -244.68, -25.36, -3.6), g = f.at(-0.3, 10.1), n = g.near, ring = [[6.2, 8.5], [4.7, 8.5], [4.7, 10.1], [-5.3, 10.1], [-5.3, 4.9], [-6.2, 4.9], [-6.2, -2.4], [3, -2.5], [6.2, -1.7]], o = { m: 0.14 };
    f.band(ring, 8.95, 0.3, 1, white); const W = (q, x, y, w, h) => { win(q, x, y, w, h, sash, o); slab(q.near, x - w / 2 - 0.35, x + w / 2 + 0.35, y + h + 0.24, y + h + 0.38, 0, 0.2, white, T); slab(q.near, x - w / 2 - 0.25, x + w / 2 + 0.25, y - 0.25, y - 0.13, 0, 0.12, white, T); };
    for (const x of [-2.75, 0.2, 3.15]) W(g, x, 5.3, 0.95, 1.75); for (const x of [-2.75, 0.2]) W(g, x, 1.4, 1, 2.35); for (const x of [-4.9, 4.9]) quad(n, x - 0.08, x + 0.08, 0.7, 8.9, 0.04, white);
    const l = f.at(-5.3, 0, -90); W(l, 7.6, 1.4, 0.95, 2.35); W(l, 7.6, 5.3, 0.95, 1.75); const c = f.at(-5.75, 4.9); for (const [y, h] of [[1.4, 2.2], [5.3, 1.5]]) win(c, 0, y, 0.5, h, sash, { m: 0.12 });
    const A = 1.7, B = 5.2, D = 1.9, m = (A + B) / 2; g.box(m, D / 2, B - A, D, -1, 0.95, stuff(k, '#b9b8b2'), PL); ledge(g, A - 0.35, B + 0.35, 4.25, 4.45, 0, D + 0.4, white); slab(g, A, B, 3.75, 4.25, 0, D, white); for (let i = 0; i < 9; i++) n.box(A + 0.15 + i * (B - A - 0.3) / 8, D + 0.15, 0.1, 0.3, 4.05, 4.25, white, T); quad(g, 2.55, 3.75, 0.95, 3.5, 0.03, white); quad(g, 2.7, 3.6, 0.95, 3.3, 0.05, stuff(k, '#8fa3ab')); for (const x of [A + 0.2, B - 0.2]) { n.box(x, D - 0.2, 0.32, 0.32, 0.95, 3.75, white, T); n.box(x, 0.12, 0.3, 0.2, 0.95, 3.75, white, T); }
    const z = steps(g, m, D, 2.4, 0.95, stuff(k, '#b9b8b2')); for (const x of [m - 1.25, m + 1.25]) rail(n, [x, 0.95, D], [x, 0.05, z], white, { h: 0.95, t: 0.07, n: 2 });
  }

  // ---- 45, at the corner of Lincoln Street: rosy brick, a tall gable with four little arches, a bay of two storeys, a porch behind one broad arch
  function fortyfive() {
    k.home(629, -233); const f = k.at(628.7, -233.07, -28.46, -3.8), g = f.at(-0.5, 10.7), n = g.near, brick = clay(BLUSH), belt = stuff(k, '#8f5a4f'), plain = open('#7b5149', 'punched'), arched = open('#7b5149', 'arched'), roof = stuff(k, '#6b6264', { roofMat: 'slate' });
    g.face([[-3.8, 8.1, 0.03], [3.8, 8.1, 0.03], [0, 12.05, 0.03]], brick, { out: OUT }); barge(g, 0, 8.4, 7.95, 4.35, 0.12, 0.24, belt); for (let i = 0; i < 4; i++) win(g.at(0, 0.04), -1.2 + i * 0.8, 8.7, 0.45, 0.95, arched, { rise: 0.22, m: 0.07 });
    const [a, b, c] = bay(g, -1.55, 4.1, 2.1, 1.2, -1, 7.95, brick, roof); win(b, 0, 1.6, 1.45, 2.6, plain, { rise: 0.25, m: 0.07 }); win(a, 0.1, 1.6, 0.85, 2.6, plain, { rise: 0.2, m: 0.07 }); for (const q of [a, b, c]) win(q, 0, 5.35, q === b ? 1.45 : 0.8, 1.75, plain, { m: 0.07 }); mould(g, [[-3.6, 0], [-2.6, 1.2], [-0.5, 1.2], [0.5, 0]], [[0, 7.7], [0.2, 7.85], [0.2, 8.05], [0, 8.1]], belt, { ends: false }); mould(g, [[-3.6, 0], [-2.6, 1.2], [-0.5, 1.2], [0.5, 0]], [[0, 4.95], [0.1, 5], [0.1, 5.15], [0, 5.2]], belt, { ends: false });
    win(g, 2.35, 5.2, 1.2, 1.75, open('#7b5149', 'arched'), { rise: 0.6, m: 0.12 });
    // the porch
    const A = 0.45, B = 4.7, D = 1.7, p = g.at(0, D); pierced(p, A, B, 1.05, 4.75, 0, brick, [{ x: 2.05, w: 2.3, sill: 1.6, spring: 2.65 }], { depth: 0.4 }); for (const [x, t] of [[B, 1], [A, -1]]) g.face([[x, -1, 0], [x, -1, D], [x, 4.75, D], [x, 4.75, 0]], brick, { out: [t, 0, 0] }); g.box((A + B) / 2, D / 2, B - A, D, -1, 1.05, brick, PL); g.box((A + B) / 2, D / 2, B - A, D, 4.4, 4.75, brick, { ...PL, sides: () => false }); slab(p.near, A - 0.05, B + 0.05, 4.7, 4.88, -0.1, 0.18, belt, T); quad(g, A, B, 1.05, 4.4, 0.05, stuff(k, '#7a5249'), F.PLAIN); hood(p, 2.05, 2.65, 0, 1.15, 1.45, 0.05, belt, { n: 10, sides: 'out' });
    for (const [z, h] of [[7.2, 14], [0.4, 13.6]]) { f.box(-4.2, z, 0.75, 1.5, -1, h, brick, PL); f.near.box(-4.2, z, 0.95, 1.7, h - 0.5, h - 0.2, belt, PL); }
  }
}
