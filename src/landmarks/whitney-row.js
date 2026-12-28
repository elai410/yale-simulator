// The Whitney Avenue side of the brick terrace north of Grove Street: one house, eight times. whitney-grove.js draws the row itself, from its courtyard, and leaves this side plain;
// here is only what stands on that wall. Each upper front is turned a little from the street and stands 1.56 m further back than the one before; shops and mezzanine keep to the
// pavement's line, so that the ledge on top of them is a wedge. Outlines from the scan, the fronts after photographs of December 2024 and September 2025.
import { mould, pane, ribbon, slab, stuff } from './arts-parts.js';

export const name = 'Whitney Avenue brick terrace';
const HOUSES = 8; // south to north
const AWNING = [1, 5, 6, 7]; // the houses whose green awnings a photograph shows; trees and a lorry hide the shops of the others

const Y = -3.2, W = 6.86, STEP = 1.557, LIP = 0.25, LEDGE = 7.2, EAVE = 13, ROOF = 15.85, RUN = 3.3, UP = 0.45, SKIN = 2, OUT = [0, 0, 1], PL = { plain: true };
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, brick = stuff(k, '#8f5545', { mat: 'brick' }), block = stuff(k, '#dccbb0'), cream = stuff(k, '#ebe2cf'), tan = stuff(k, '#c9b697'), cope = stuff(k, '#8f9294'), slate = stuff(k, '#5e6667', { roofMat: 'slate', roof: '#5e6667' }), dark = stuff(k, '#3a3533'), green = stuff(k, '#2f5a49'), wood = stuff(k, '#6d4a3a'), louvre = stuff(k, '#54382f');
  const glass = c => ribbon(k, c, '#7d8a90', 2, 1.4), plain = glass('#75695e'), bay = glass('#ebe2cf'), shop = ribbon(k, '#3a3533', '#56636a', 2, 1.4);
  // glass flat on a wall, with a small pale stone at every corner
  const quad = (g, x0, x1, y0, y1, z, s) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { ...T, out: OUT });
  const window = (g, x, y, w, h, s = plain, o = { cols: 2 }) => { if (s) pane(g, x, y, 0, w, h, s, { proud: 0.03, ...o }); for (const a of [-1, 1]) for (const b of [y - 0.13, y + h + 0.13]) { const c = x + a * (w / 2 + 0.13); quad(g.near, c - 0.12, c + 0.12, b - 0.12, b + 0.12, 0.03, block); } };
  for (let i = 0; i < HOUSES; i++) house(i);

  function house(i) {
    const s = 239.9 + W * i, n = 334.46 - STEP * i, x = s * 0.4462 + n * 0.8949, z = n * 0.4462 - s * 0.8949; k.home(x, z);
    const f = k.at(x, z, 63.5, Y), up = UP, e = EAVE + up, r = ROOF + up, u = f.at(0, 0, 0, up), g = f.at(0, STEP + LIP, Math.atan2(STEP, W) * 180 / Math.PI), L = Math.hypot(W, STEP), q = g.pt([L / 2, 0, 1]), land = Math.max(-0.2, k.ground(q[0], q[2]) - Y) * 0.6;
    // ---- brick up to the eaves, as deep as the step to the next house, and the slate slope: both a hand's breadth outside the row's own
    f.box(W / 2, -SKIN / 2, W, SKIN, -1.5, e, brick, { ...PL, top: false, sides: j => j === 2 ? false : null });
    f.face([[0, e - 0.1, 0.12], [W, e - 0.1, 0.12], [W, r, -RUN], [0, r, -RUN]], slate, { flags: F.ROOF, out: [0, 1, 1] }); for (const [x, t] of [[0, -1], [W, 1]]) f.face([[x, e, 0], [x, e, -RUN], [x, r, -RUN]], brick, { out: [t, 0, 0] });
    slab(f, 0, W, e - 0.22, e - 0.08, 0, 0.14, dark, T); f.box(W - 0.24, -0.45, 0.48, 1.1, LEDGE, e + 0.95, brick, { ...PL, under: false }); slab(f.near, 0.1, 0.2, LEDGE, e - 0.2, 0, 0.1, dark, T);
    // ---- its dormer, flush with the wall, under a white gable
    { const a = 2, b = 4.35, m = (a + b) / 2, h = 15.05, t = 16.3; u.box(m, -RUN / 2 + 0.02, b - a, RUN, EAVE - 0.3, h, brick, { ...PL, top: false, under: false, sides: j => j === 2 ? false : null }); u.face([[a - 0.1, h - 0.05, 0.1], [b + 0.1, h - 0.05, 0.1], [m, t, 0.1]], cream, { ...T, out: OUT });
      for (const [c, o] of [[a - 0.15, -1], [b + 0.15, 1]]) u.face([[c, h - 0.1, 0.18], [m, t + 0.05, 0.18], [m, t + 0.05, -RUN - 0.6], [c, h - 0.1, -RUN - 0.6]], slate, { flags: F.ROOF, out: [o, 1, 0] }); pane(u, m, 13, 0.02, 1.7, 1.9, plain, { cols: 2, proud: 0.03 }); }
    window(u, 1.65, 10.3, 1.6, 1.95); window(f, 1.65, LEDGE + 0.1, 1.6, 1.85); window(u, 5.3, 11.1, 0.62, 0.72, plain, { cols: 1 });
    // ---- shops and mezzanine on the pavement's line, and the ledge over them
    g.wall([0, 0], [L, 0], -1.5, LEDGE, brick, PL); f.cap([[0, 0], [0, STEP + LIP], [W, LIP], [W, 0]], LEDGE, cope); slab(g, 0, L, LEDGE - 0.16, LEDGE + 0.05, 0, 0.07, cope, T);
    if (i === HOUSES - 1) f.wall([W, LIP], [W, 0], -1.5, LEDGE, brick, PL);
    if (!i) { const d = f.at(0, 0, -90); d.wall([0, 0], [STEP + LIP, 0], -1.5, LEDGE, brick, PL); slab(d, 0, STEP + LIP, LEDGE - 0.16, LEDGE + 0.05, 0, 0.07, cope, T); quad(d, 0.45, 1.35, 0, 2.5, 0.03, wood); window(d, 0.9, 0.05, 0.9, 2.45, null); d.box(0.9, 0.5, 1.4, 1, -1, 0.05, block, PL); } // the south end: a door up a step
    const sill = 0.75 + land, top = 3 + land; window(g, 1.95, sill, 2.1, top - sill, shop); window(g, 5.05, sill, 1.7, top - sill, shop); window(g, 5, 4.75, 1.6, 1.7);
    for (const x of [1.72, 2.18]) for (const y of [5.6, 6.06]) quad(g, x - 0.19, x + 0.19, y, y + 0.39, 0.03, louvre); g.pave([[0, -0.5], [L, -0.5], [L, 2.5], [0, 2.5]], null);
    if (AWNING.includes(i)) { const y = top + 0.2, D = 0.95, c = [1.95, y + 1.55]; for (const o of [-1, 1]) { const a = 1.95 + o * 1.5; g.face([[a, y, 0], [a, y, D], [...c, D], [...c, 0]], green, { ...T, out: [o, 1, 0] }); g.face([[a, y, 0], [a, y, D], [...c, D], [...c, 0]], green, { ...T, out: [-o, -1, 0] }); } g.face([[0.45, y, D], [3.45, y, D], [...c, D]], green, { ...T, out: OUT }); }
    // ---- the bay window over the ledge: a tan side to the south, cream frames, a skirt that draws in below
    { const R = [[3.5, -1.2], [3.5, 0.05], [4.2, 0.75], [5.75, 0.75], [6.45, 0.05], [6.45, -0.7]], S = [[3.75, -0.1], [3.75, 0], [4.3, 0.5], [5.65, 0.5], [6.2, 0], [6.2, -0.1]], y0 = LEDGE - 0.1, y1 = y0 + 3;
      g.prism(R, y0, y1, cream, { ...PL, under: false, sides: j => j === 5 ? false : j === 0 ? { s: tan } : null }); g.loft(S, y0 - 0.5, R, y0, cream, { flags: F.TRIM }); g.cap(S, y0 - 0.5, cream, { flags: F.TRIM, up: false }); mould(g.near, R, [[0, y1 - 0.2], [0.1, y1 - 0.12], [0.1, y1 + 0.04], [0, y1 + 0.06]], cream); mould(g.near, R.slice(1, 5), [[0, y0 + 0.02], [0.06, y0 + 0.08], [0.06, y0 + 0.2], [0, y0 + 0.24]], cream);
      for (const [a, b] of [[1, 2], [2, 3], [3, 4]]) { const [p, v] = [R[a], R[b]], w = Math.hypot(v[0] - p[0], v[1] - p[1]); pane(g.at((p[0] + v[0]) / 2, (p[1] + v[1]) / 2, Math.atan2(p[1] - v[1], v[0] - p[0]) * 180 / Math.PI), 0, y0 + 0.55, 0, w - 0.2, 2.1, bay, { rows: 2, proud: 0.02 }); } }
  }
}
