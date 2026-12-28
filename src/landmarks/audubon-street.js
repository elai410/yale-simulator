// Audubon Street from Whitney Avenue to Orange Street: the brick mill and the old shop beside it, the Neighborhood Music School, the ribbed block of number 80, the Community Foundation, the
// flats at 360 Orange Street, the two brick rows of shops with bays and small gables, and the Educational Center for the Arts, once a synagogue, with its corner towers.
// Outlines and roofs from the scan; the fronts read off street photographs of December 2024 and March 2025 with a camera fitted to the scan. Those were grey days: the colours are lightened to daylight.
import { ngon, rect } from '../landmark-kit.js';
import { hood, ledge, mould, pane, pierced, rail, ribbon, slab, stuff, text } from './arts-parts.js';

export const name = 'Audubon Street';
export const replaces = ['w225014377', 'm5964', 'w225011548']; // the arts centre (the scan has no towers) and the Community Foundation (it stands on columns)

const turn = (f, x, z) => { const a = f[2] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [f[0] + x * c + z * s, f[1] - x * s + z * c]; };
const WEST = [502.06, -122.51, -28.43, -3.6], EAST = [552.24, -96.65, -28.09, -4.2], BLOCK = [501.82, -63.52, -29.42, -4.2];
const spot = (f, x, z) => rect(x, z, 0.5, 0.5).map(p => turn(f, ...p));
export const cuts = [spot(WEST, 29.5, 5.2), spot(WEST, -5.2, 6.5), spot(EAST, -13.3, 6.3), spot(EAST, 6.6, 5.5), spot(BLOCK, 2.7, -3.7)]; // corner bays, terraces and the block's front half, drawn anew

const BARE = { base: null, cornice: null, eave: 0, parapet: 0, door: 0, win: { type: 'none' } };
const ROW = '#94635a', MILL = '#97645a', SHOP = '#94625a', SCHOOL = '#7e6157', BLOCKS = '#ada59a', FLATS = '#8c6a60';
export const styles = { // the walls that stay, bare: what windows the photographs show are hung on them below
  w225014385: ['georgian', { ...BARE, wall: ROW, trim: '#d8cfc7', roof: '#66645f', roofMat: 'slate' }],
  w225021003: ['georgian', { ...BARE, wall: ROW, trim: '#d8cfc7', roof: '#66645f', roofMat: 'slate' }],
  w225011547: ['georgian', { ...BARE, wall: MILL, trim: '#7e5247', roof: '#6d6963', roofMat: 'flat' }],
  w225011545: ['georgian', { ...BARE, wall: SHOP, trim: '#ddd6c8', roof: '#6d6963', roofMat: 'flat' }],
  w225011539: ['brownBrick', { ...BARE, wall: SCHOOL, trim: '#b8ad9c', roof: '#77736c' }],
  w225011538: ['concrete', { ...BARE, wall: BLOCKS, mat: 'ashlar', trim: '#bdb6aa', roof: '#8d8a83' }],
  w225011546: ['brownBrick', { ...BARE, wall: FLATS, trim: '#d3cbbf', roof: '#77736c' }],
  m5995: ['brownBrick', { ...BARE, wall: FLATS, trim: '#d3cbbf', roof: '#77736c' }], // its lower corners
};

const OUT = [0, 0, 1], deg = 180 / Math.PI;
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, on3 = { sides: i => i === 2 ? false : null }, brick = c => stuff(k, c, { mat: 'brick' });
  const white = stuff(k, '#ebe8e0'), stone = stuff(k, '#d8cfc7'), dark = stuff(k, '#35373a'), slate = stuff(k, '#66645f'), tar = stuff(k, '#77736c');
  const shopGlass = ribbon(k, '#4a4442', '#47525a', 2, 1.4), whiteGlass = ribbon(k, '#ebe8e0', '#66767f', 2, 1.4), darkGlass = ribbon(k, '#3d3b3b', '#56646e', 2, 1.4);
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  const span = (f, a, b) => [f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * deg), Math.hypot(b[0] - a[0], b[1] - a[1])]; // a frame along a wall from a to b, left to right from outside
  const ledgeTop = (g, x0, x1, y, d, s) => g.face([[x0, y, 0], [x1, y, 0], [x1, y, -d], [x0, y, -d]], s, { ...T, out: [0, 1, 0] }); // the sill of a sunken window
  const flat = (g, P, z, s, flags = F.PLAIN) => g.face(P.map(p => [...p, z]), s, { flags, out: OUT });

  arts(); rows(); mill(); shop(); school(); block(); foundation(); flats();

  // ================================================================ the Educational Center for the Arts
  function arts() {
    k.home(588, -81); const h = k.at(588.37, -81.47, -29.41, -4.4), n = h.near, red = brick('#955d52'), terra = stuff(k, '#80594f'), copper = stuff(k, '#86b3a0'), roof = stuff(k, '#6a625d'), arched = stuff(k, '#6f4a40', { win: { type: 'arched' } }), tall = ribbon(k, '#6b5149', '#59676c', 3, 1.4), green = ribbon(k, '#54756a', '#5d716c', 3, 1.4), blind = stuff(k, '#58727a');
    const W = -19.8, E = 18.9, N = -12, S = 8.4, FR = 9.6, X = -12.4, C = -16.1, EV = 13.9, RZ = -1.8, RY = 19;
    // the walls: a hall under one long roof, its west end stepping forward under a gable of its own
    h.wall([W, N], [W, FR], -1.3, EV, red, PL); h.wall([X, FR], [X, S], -1.3, 15.2, red, PL); h.wall([X, S], [13.9, S], -1.3, EV, red, PL); h.wall([14, N], [W, N], -1.3, EV, red, PL); h.wall([E, 3.6], [E, -6.4], -1.3, EV, red, PL);
    for (const [x, t] of [[W, -1], [E, 1]]) h.face([[x, EV, S], [x, EV, N], [x, RY, RZ]], red, { out: [t, 0, 0] });
    for (const [z, t] of [[S + 0.35, 1], [N - 0.35, -1]]) h.face([[W - 0.15, EV, z], [E + 0.15, EV, z], [E + 0.15, RY + 0.1, RZ], [W - 0.15, RY + 0.1, RZ]], roof, { flags: F.ROOF, out: [0, 1, t] });
    mould(h, [[X, S], [13.9, S]], [[0, 13.3], [0.14, 13.4], [0.14, 13.6], [0.36, 13.8], [0.36, 14.02], [0, 14.06]], terra);
    // the west gable
    { const g = h.at(C, FR), H = 3.7; flat(g, [[-H, -1.3], [H, -1.3], [H, 15], [0, 17.4], [-H, 15]], 0, red); for (const t of [-1, 1]) { h.face([[C, 17.5, FR + 0.12], [C, 17.5, 1], [C + t * 3.85, 14.9, 6.2], [C + t * 3.85, 14.9, FR + 0.12]], roof, { flags: F.ROOF, out: [t, 1, 0] }); g.face([[t * H, 14.75, 0.14], [0, 17.15, 0.14], [0, 17.5, 0.14], [t * 3.85, 15, 0.14]], terra, { ...T, out: OUT });
        slab(g, t * 3.2 - 0.52, t * 3.2 + 0.52, 5.6, 14.7, 0, 0.26, red, PL); g.box(t * 3.2, -0.2, 1.3, 1.2, 14.7, 14.95, terra, T); g.spire(rect(t * 3.2, -0.2, 1, 1), 14.95, 16.3, terra, { flags: F.TRIM }); g.near.ball(t * 3.2, -0.2, 16.35, 0.14, terra, { n: 6, m: 4 }); }
      h.wall([W, 6.2], [W, FR], EV, 15, red, PL); // (its flank over the hall's eave)
      const round = (q, x, y, r) => { q.face(Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i / 6 * Math.PI), y + r * Math.sin(i / 6 * Math.PI), 0.03]), blind, { ...T, out: OUT }); hood(q.near, x, y, 0, r, r + 0.17, 0.08, terra, { to: 360, n: 12, sides: 'out' }); };
      round(g, 0, 14, 0.42); for (const x of [-1.35, 0, 1.35]) { g.open(x, 9.4, 0, 0.82, 1.75, arched, { rise: 0.41, m: 0.14, proud: 0.05 }); g.open(x, 6.9, 0, 0.82, 1.25, arched, { rise: 0.24, m: 0.14, proud: 0.05 }); slab(n.at(C, FR), x - 0.6, x + 0.6, 9.1, 9.24, 0, 0.12, terra, T); }
      // ---- the hall's south wall: three stretches between piers, two tall arched windows in each and a small round one over them
      const w = h.at(0, S); for (const x of [-4, 5]) { slab(w, x - 0.6, x + 0.6, 2.8, 14.15, 0, 0.3, red, PL); slab(w, x - 0.72, x + 0.72, 14.15, 14.45, -0.5, 0.86, terra, T); w.dome(x, 0, 0.56, 14.45, 0.95, terra, { n: 6, m: 2, flags: F.TRIM }); }
      for (const c of [-8.3, 0.5, 9.7]) { round(w, c, 12.65, 0.36); for (const t of [-2, 2]) { const x = c + t; w.open(x, 3.4, 0, 2, 7.4, tall, { rise: 1, m: 0.12, proud: 0.05 }); hood(w.near, x, 9.8, 0, 1.12, 1.45, 0.13, terra, { n: 10, sides: 'out' }); hood(w.near, x, 9.75, 0.06, 0.86, 0.94, 0.02, terra, { to: 360, n: 14, sides: 'none' }); for (const y of [5.2, 7, 8.8]) quad(w.near, x - 1, x + 1, y - 0.04, y + 0.04, 0.075, terra); } }
      for (const [a, b] of [[X, -11.75], [-8.85, -7.75], [-4.85, -4.6], [-3.4, -2.95], [-0.05, 1.05], [3.95, 4.4], [5.6, 6.25], [9.15, 10.25], [13.15, 13.8]]) slab(w.near, a, b, 9.62, 9.82, 0, 0.1, terra, T); }
    // ---- glazed arches along the pavement under little copper vaults; c0 to c1 between its piers, springing at y, rising by r
    const bay = (c0, c1, y, r, z0, z1, glaze, m = 8) => {
      const c = (c0 + c1) / 2, a = (c1 - c0) / 2, R = (a * a + r * r) / (2 * r), arc = (d, e = 0) => Array.from({ length: m + 1 }, (_, i) => { const x = -a - e + (a + e) * 2 * i / m; return [c + x, y + d + Math.sqrt(Math.max(0, R * R - (x * a / (a + e)) ** 2)) - R + r]; }), lo = arc(0), up = arc(0.24, 0.3), H = y + r + 1.3;
      h.sheet([z0, z1].map(z => up.map(p => [p[0], p[1], z])), copper, { out: [0, 1, 0], both: true });
      for (let i = 0; i < m; i++) h.face([[...lo[i], z1], [...lo[i + 1], z1], [...up[i + 1], z1], [...up[i], z1]], terra, { ...T, out: OUT });
      const P = [[c0, -1.3], [c1, -1.3], ...lo.slice().reverse()]; h.face(P.map(p => [...p, z1 - 0.28]), glaze, { flags: F.ONE, out: OUT, uv: P.map(p => [c - p[0], p[1] + 1.3, H, 2 * a]) }); for (const v of [0.75, 1.4]) quad(n.at(0, z1 - 0.28), c0, c1, v - 0.05, v + 0.05, 0.03, copper);
    };
    const Z = 12; for (const [a, b] of [[-11.9, -4.45], [-3.5, 4.5], [5.45, 13.55]]) bay(a, b, 2, 1.05, S, Z, green); bay(14.5, 18.7, 2, 0.85, 9.4, Z, green);
    for (const x of [-3.97, 4.97, 14.02]) slab(h, x - 0.48, x + 0.48, -1.3, 2.15, Z - 0.5, 0.55, red, PL); slab(h, 18.7, 19.75, -1.3, 2.3, Z - 0.6, 0.65, red, PL);
    { const e = h.at(19.7, 10.75, 90); pierced(e, -1.3, 1.3, -1.3, 2.95, 0, red, [{ x: 0.1, w: 1.9, sill: -0.35, spring: 1.75, rise: 0.75 }], { depth: 0.3, n: 6 }); quad(e, -0.85, 1.05, -0.4, 2.5, -0.29, stuff(k, '#4b4358')); } // the arched door at the corner
    // the great arch in the west end, and the school's sign across it
    { const V = 11.95, a = -19.2, b = -12.95; bay(a, b, 3.9, 1.65, FR, V, ribbon(k, '#55524f', '#3f484c', 3, 1.4), 10); for (const x of [W, X - 0.55]) slab(h, x, x + (x === W ? 0.6 : 0.55), -1.3, 4.1, V - 0.6, 0.65, red, PL); h.wall([W, FR], [W, V], -1.3, 4, red, PL); h.wall([X, V], [X, FR], -1.3, 4, red, PL);
      const g = h.at(C, V - 0.24); slab(g, -3.12, 3.12, 2, 2.75, 0, 0.1, stuff(k, '#34508a'), T); text(g.near, 'ACES', -2.85, 2.2, 0.115, 0.34, white, { bold: 0.17 }); text(g.near, 'ECA', 1.9, 2.2, 0.115, 0.34, white, { bold: 0.17 }); for (const y of [1, 3.4, 4.1]) quad(g.near, -2.95, 2.95, y - 0.04, y + 0.04, 0, dark); g.light(0, 1.8, 1.5, 6, 3, 0.35); }
    // ---- the towers: a square shaft, a heavy cornice on blocks, an open octagon and a copper dome
    const tower = (x0, x1, z0, z1, seen) => {
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, q = h.at(x, z), w = (x1 - x0) / 2, d = (z1 - z0) / 2, R = rect(0, 0, 2 * w, 2 * d); q.prism(R, -1.3, 17.6, red, { ...PL, top: false }); mould(q, R, [[0, 17.3], [0.16, 17.45], [0.16, 18.25], [0.62, 18.6], [0.7, 19.1], [-1, 19.25]], terra, { loop: true }); mould(q.near, R, [[0, 7], [0.12, 7.05], [0.12, 7.2], [0, 7.28]], terra, { loop: true }); q.cap(rect(0, 0, 2 * w - 1.5, 2 * d - 1.5), 19.24, tar);
      for (const [a, L] of [[0, w], [90, d]]) { const g = q.at(a ? w : 0, a ? 0 : d, a); for (let i = 0; i < 9; i++) slab(g.near, -L + (i + 0.5) * 2 * L / 9 - 0.13, -L + (i + 0.5) * 2 * L / 9 + 0.13, 17.95, 18.35, 0.15, 0.3, terra, T); // (blocks, and windows, on the sides a photograph shows)
        if (!seen) continue; g.open(0, 13.7, 0, 0.72, 1.55, arched, { m: 0.13, proud: 0.05 }); flat(g.near, [[-0.62, 15.4], [0.62, 15.4], [0, 16.05]], 0.09, terra, F.TRIM); for (const t of [-0.85, 0.85]) { g.open(t, 9, 0, 0.66, 1.65, arched, { rise: 0.33, m: 0.15, proud: 0.05 }); hood(g.near, t, 10.3, 0, 0.5, 0.64, 0.12, terra, { n: 6, sides: 'out' }); g.open(t, 4.1, 0, 0.72, 1.35, arched, { m: 0.13, proud: 0.05 }); } }
      for (const s of [-1, 1]) for (const t of [-1, 1]) { const a = s * (w - 0.15), b = t * (d - 0.15); q.box(a, b, 0.8, 0.8, 19.15, 19.95, terra, { ...T, top: false }); q.spire(rect(a, b, 0.8, 0.8), 19.95, 21.2, terra, { flags: F.TRIM }); }
      const O = ngon(0, 0, 2.25, 8); q.prism(O, 19.2, 23.6, terra, { ...PL, top: false }); const M = 2.25 * Math.cos(Math.PI / 8); for (let i = 0; i < 8; i++) q.at(Math.sin(i * Math.PI / 4) * M, Math.cos(i * Math.PI / 4) * M, i * 45).open(0, 20.3, 0, 0.86, 2.35, stuff(k, '#80594f', { win: { type: 'louvre' }, doorCol: '#4a3a36' }), { rise: 0.43, m: 0.12, proud: 0.05 });
      mould(q, O, [[0, 23.3], [0.5, 23.8], [0.5, 24.15], [-0.2, 24.25]], terra, { loop: true }); q.lathe(0, 0, [[2.3, 24.15], [2.12, 24.9], [1.6, 25.7], [0.85, 26.2], [0.16, 26.35]], copper, { n: 12, soft: true, flags: F.ROOF }); q.near.lathe(0, 0, [[0.2, 26.3], [0.2, 26.65], [0, 27.4]], copper, { n: 6, flags: F.TRIM });
    };
    tower(13.8, 19.6, 3.6, 9.4, true); tower(13.9, 19.9, -12.3, -6.4, false);
    // the Orange Street end between the towers: tall arched windows, darker openings below a string course
    { const e = h.at(E, RZ, 90); for (const x of [-3.4, -0.4, 2.6]) { e.open(x, 8, 0, 1.75, 5, tall, { rise: 0.87, m: 0.2, proud: 0.05 }); e.open(x, 2.4, 0, 1.6, 3.4, darkGlass, { m: 0.14, proud: 0.05 }); } slab(e, -5.4, 4.6, 7, 7.28, 0, 0.12, terra, T); for (const t of [-1, 1]) e.face([[t * 5, 16.3, 0.2], [t * 5, 16.7, 0.2], [0, 19.3, 0.2], [0, 18.8, 0.2]], terra, { ...T, out: OUT }); }
  }

  // ================================================================ the two brick rows
  // Both are made of the same parts, on a frame g whose z = 0 is the upper wall; a terrace over the shops stands P in front of it.
  function rows() {
    const clay = brick(ROW), P = 1, gutter = stuff(k, '#8d8377'), panel = stuff(k, '#a19c96');
    const win = (g, xs, y, w, ht) => { for (const x of xs) { pane(g, x, y, 0, w, ht, whiteGlass, { cols: w > 1.2 || (w > 0.9 && ht < 1.2) ? 2 : 1, rows: ht > 1.2 ? 2 : 1 }); quad(g.near, x - w / 2 - 0.14, x + w / 2 + 0.14, y - 0.24, y - 0.07, 0.07, stone); } const a = Math.min(...xs) - w / 2 - 0.3, b = Math.max(...xs) + w / 2 + 0.3; quad(g, a, b, y + ht + 0.1, y + ht + 0.32, 0.06, stone); };
    // a shallow bay with slanting cheeks between x0 and x1, from the terrace up to its own little roof
    const bay = (g, x0, x1, L) => { const c = 0.92, R = [[x0, 0], [x0 + c, P], [x1 - c, P], [x1, 0]], m = (x0 + x1) / 2; g.prism(R, L.band, L.bay, clay, { ...PL, under: false, roof: stone, sides: i => i === 3 ? false : null }); mould(g, R, [[0, L.bay - 0.2], [0.07, L.bay - 0.2], [0.07, L.bay + 0.03], [0, L.bay + 0.03]], stone); win(g.at(m, P), [-0.6, 0.6], L.first, 0.95, 1.85); for (const t of [-1, 1]) win(g.at(m + t * ((x1 - x0) / 2 - c / 2), P / 2, t * 45 + (t > 0 ? 2 : -2)), [0], L.first, 0.62, 1.6); };
    // one house: x0 its left edge, U wide; kind 'bay' or 'flat'; its upper windows are turned about in the one with a bay
    const house = (g, x0, U, kind, L) => { const b = kind === 'bay', at = u => x0 + (b ? 1 - u : u) * U;
      win(g, [at(0.265)], 7.4, 0.95, 0.92); win(g, b ? [at(0.62), at(0.81)] : [at(0.62), at(0.81)], b ? 7.25 : 6.65, 0.76, b ? 1.05 : 1.65); if (b) bay(g, x0 + 0.03, x0 + U - 0.03, L);
      else { const m = x0 + 0.53 * U; pane(g, m, L.cop + 0.15, 0.04, 2, 1.75, whiteGlass, { cols: 2, proud: 0.02 }); quad(g, m - 1.15, m + 1.15, L.cop + 1.95, L.cop + 2.15, 0.06, stone); quad(g, m - 1, m + 1, L.cop - 0.18, L.cop + 0.02, P + 0.03, stone); for (const [a, c] of [[x0, m - 1], [m + 1, x0 + U]]) { slab(g, a, c, L.cop, L.cop + 0.75, P - 0.3, 0.3, clay, { ...PL, sides: null, roof: stone }); quad(g, a, c, L.cop + 0.57, L.cop + 0.77, P + 0.03, stone); } rail(g.near, [m - 1, L.cop, P - 0.1], [m + 1, L.cop, P - 0.1], dark, { h: 0.8, n: 2 }); }
      const d = x0 + 0.53 * U, Y = 11.42; win(g, [d - 0.46, d + 0.46], 9.8, 0.74, 1.5); quad(g, d - 1, d + 1, 11.3, Y, 0.09, white); flat(g, [[d - 1.05, Y], [d + 1.05, Y], [d, 12.5]], 0.1, white, F.TRIM); flat(g, [[d - 0.62, 11.56], [d + 0.62, 11.56], [d, 12.2]], 0.12, panel, F.TRIM); for (const t of [-1, 1]) g.face([[d, 12.55, 0.2], [d, 12.55, -1.3], [d + t * 1.12, 11.38, -0.1], [d + t * 1.12, 11.38, 0.2]], slate, { flags: F.ROOF, out: [t, 1, 0] });
      quad(g, x0 - 0.05, x0 + 0.07, L.cop, 11.3, 0.08, gutter); };
    // a cross gable: a row of small windows under the peak, a ring in it; m: which way round its second floor is (1: the pair on the left); foot: 'bay' or none
    const gable = (g, c, H, top, m, L, foot, z = 0.12) => { const e = top - H, q = g.at(c, z); flat(q, [[-H, L.cop - 0.5], [H, L.cop - 0.5], [H, e], [0, top], [-H, e]], 0, clay); for (const t of [-1, 1]) { q.wall(t < 0 ? [-H, -1] : [H, 0], t < 0 ? [-H, 0] : [H, -1], L.cop - 0.5, e, clay, PL); q.face([[t * H, e, 0], [0, top, 0], [0, top, -1.2], [t * H, e, -1.2]], stone, { ...T, out: [t, 1, 0] }); slab(q, t * H - 0.22, t * H + 0.22, e - 0.15, e + 0.45, -0.3, 0.38, stone, T); }
      win(q, [0], 9.95, 1.45, 1.6); win(q, [-1.2, 1.2], 9.95, 0.6, 1.6); hood(q.near, 0, top - 1.75, 0, 0.3, 0.43, 0.05, stone, { to: 360, n: 12, sides: 'none' }); if (foot !== 'corner') win(q, [-1.1 * m, -0.12 * m], 6.95, 0.82, 1.7); win(q, [1.75 * m], 7.4, 0.8, 0.95); if (foot === 'bay') bay(q, -H + 0.02, H - 0.02, L); };
    // the shops: brick piers and stone lintels from x0 on, `at` the openings [x0, x1, door?], deep in shade
    const shops = (g, x0, x1, L, at, ground) => { const f = g.at(0, P), D = 0.55; pierced(f, x0, x1, -1.4, L.band, 0, clay, at.map(([a, b, door]) => ({ x: (a + b) / 2, w: b - a, sill: door ? ground((a + b) / 2) - 0.05 : ground((a + b) / 2) + 0.72, spring: L.band - 0.32, rise: 0 })), { depth: D }); quad(f, x0, x1, L.band, L.cop, 0, clay, F.PLAIN);
      for (const [a, b, door] of at) { const y = ground((a + b) / 2) + (door ? -0.05 : 0.72); pane(f, (a + b) / 2, y, -D, b - a, L.band - 0.32 - y, shopGlass, { cols: 2, proud: 0 }); if (!door) ledgeTop(f, a, b, y, D, stone); quad(f, a - 0.06, b + 0.06, L.band - 0.32, L.band, 0.05, stone); }
      f.face([[x0, L.cop, 0], [x1, L.cop, 0], [x1, L.cop, -P - 0.4], [x0, L.cop, -P - 0.4]], tar, { flags: F.ROOF | F.FLAT, out: [0, 1, 0] }); };
    const globes = (g, xs, y) => { for (const x of xs) { g.near.box(x, P + 0.3, 0.12, 0.6, y - 0.45, y - 0.33, stuff(k, '#4f6157'), T); g.near.ball(x, P + 0.55, y, 0.2, stuff(k, '#e9e6da', { doorCol: '#ffe2ad' }), { n: 8, m: 5, flags: F.GLOW }); } };
    // a corner bay of two storeys on the terrace's end: S its front, then a slanting side with one window, then the end wall; t: 1 at the right end, -1 at the left (that one's outer side no photograph shows)
    const corner = (h, R, y0, y1, L) => { h.prism(R, L.band, y1, clay, { ...PL, under: false, roof: stone }); mould(h, R, [[0, y1 - 0.22], [0.08, y1 - 0.22], [0.08, y1 + 0.04], [0, y1 + 0.04]], stone); };

    { k.home(502, -122); const h = k.at(...WEST), L = { band: 2.7, cop: 3.5, first: 3.68, bay: 6.5 }, slope = x => -0.36 - 0.0108 * x, b = h.at(0, 5.95), a = h.at(-2.7, 6.3, 0.72), off = 2.7, G = x => slope(x), A = x => slope(x - off);
      quad(a, -28.7, 0, 3, 11.35, 0, clay, F.PLAIN); quad(b, -2.7, 30, 3, 11.35, 0, clay, F.PLAIN); for (const [g, x0, x1] of [[a, -28.7, -0.8], [b, 1.8, 24]]) slab(g, x0, x1, 11.28, 11.42, -0.75, 0.92, gutter, T); h.wall([30, 5.95], [30, 5.2], 2.4, 11, clay, PL);
      const U = 15.8 / 3; ['flat', 'bay', 'flat'].forEach((d, i) => house(a, -16.8 + i * U, U, d, L)); ['flat', 'bay', 'flat', 'bay'].forEach((d, i) => house(b, 2.1 + i * 5.33, 5.33, d, L));
      gable(a, -20.2, 3.35, 14.45, -1, L, 'bay'); gable(b, -0.85, 2.92, 14.45, -1, L, 'bay', 0.5); gable(b, 26.65, 3.3, 14.45, -1, L, 'corner');
      const hole = i => [-19.5 + 2.7 * i, -17.05 + 2.7 * i, i === 1 || i === 12 || i === 15]; shops(a, -28.7, -1.6, L, [0, 1, 2, 3, 4, 5].map(hole).map(([p, q, d]) => [p + off, q + off, d]), A); // (what the first shops west of these look like no photograph shows)
      const R = [[25.5, 5.95 + P], [29.2, 5.95 + P], [31.4, 4.9], [31.4, 2.4], [29.6, 2.4]]; shops(b, -4.3, 29.2, L, [-1.75, ...Array.from({ length: 9 }, (_, i) => 1.95 + 2.7 * i)].map((x, i) => [x, x + 2.45, i === 5 || i === 8]).concat([[26.35, 28.7]]), G);
      corner(h, R, 3, 9, L); const g1 = h.at(27.6, 5.95 + P), [g2, l2] = span(h, R[1], R[2]), [g3, l3] = span(h, R[2], R[3]); for (const [y, ht] of [[3.75, 1.7], [6.35, 1.95]]) { win(g1, [-0.6, 0.6], y, 0.85, ht); win(g2, [l2 / 2], y, 0.95, ht); win(g3, [l3 / 2 - 0.5, l3 / 2 + 0.5], y, 0.72, ht); }
      for (const [g, l] of [[g2, l2], [g3, l3]]) { quad(g, 0, l, -1.6, L.band, 0, clay, F.PLAIN); quad(g, l / 2 - 1, l / 2 + 1, L.band - 0.32, L.band, 0.05, stone); } quad(g3, l3 / 2 - 0.65, l3 / 2 + 0.65, -0.2, 2.35, 0.03, dark); h.wall([31.4, 2.4], [29.9, 2.4], -1.6, 9, clay, PL); globes(b, [9.9, 13.1, 19.4, 23.9], 4.15); globes(a, [-10.8, -7.6], 4.15);
      // the stairs up to the court behind, between brick walls
      const s = h.at(32.5, 2.6, 0, -0.65), m = 24; for (let i = 0; i < m; i++) { const y = 4.2 * (i + 1) / m, z = -9.1 * i / m, q = i < 14 ? s : s.near; q.face([[-1, y - 4.2 / m, z], [1, y - 4.2 / m, z], [1, y, z], [-1, y, z]], stone, { ...T, out: OUT }); q.face([[-1, y, z], [1, y, z], [1, y, z - 9.1 / m], [-1, y, z - 9.1 / m]], stone, { ...T, out: [0, 1, 0] }); }
      for (const t of [-1, 1]) { const x = t * 1.15, V = [[0.4, 0.95], [-8.6, 5.1]]; for (const e of [-0.15, 0.15]) s.face([[x + e, -1, V[0][0]], [x + e, V[0][1], V[0][0]], [x + e, V[1][1], V[1][0]], [x + e, -1, V[1][0]]], clay, { out: [e, 0, 0] }); s.face([[x - 0.2, V[0][1], 0.4], [x + 0.2, V[0][1], 0.4], [x + 0.2, V[1][1], -8.6], [x - 0.2, V[1][1], -8.6]], stone, { ...T, out: [0, 1, 0] }); quad(s, x - 0.15, x + 0.15, -1, 0.95, 0.4, clay, F.PLAIN); } }

    { k.home(552, -97); const h = k.at(...EAST), L = { band: 3.05, cop: 3.85, first: 4.1, bay: 6.75 }, g = h.at(0, 5.4), G = x => -0.08 - 0.006 * Math.max(0, x + 5); quad(g, -6.5, 8.8, 3.3, 11.4, 0, clay, F.PLAIN); slab(g, -6.4, 8.9, 11.33, 11.47, -0.75, 0.92, gutter, T);
      const U = 15.2 / 3; ['flat', 'bay', 'flat'].forEach((d, i) => house(g, -6.4 + i * U, U, d, L)); gable(g, 11.85, 3.05, 15, 1, L, 'bay'); shops(g, -6.85, 14.95, L, Array.from({ length: 8 }, (_, i) => [-6.6 + 2.7 * i, -4.2 + 2.7 * i, i === 3]), G); h.wall([14.95, 6.4], [14.95, 4.9], -1.5, 3.85, clay, PL);
      const w = h.at(0, 7.1); gable(w, -10.15, 3.6, 15, -1, L, 'corner', 0.05); h.wall([-6.55, 7.1], [-6.55, 5.3], 3.3, 11.4, clay, PL); win(w.at(-7.7, 0.06), [0], 4.45, 0.8, 1); // the west gable, forward of the rest
      const R = [[-15, 3.7], [-15, 8.5], [-12.35, 8.5], [-10.85, 7.1], [-10.85, 6.5]]; corner(h, R, 3, 9.5, L); const [g2, l2] = span(h, R[1], R[2]), [g3, l3] = span(h, R[2], R[3]); for (const [y, ht] of [[4.05, 1.65], [6.5, 1.9]]) { win(g2, [l2 / 2 - 0.5, l2 / 2 + 0.5], y, 0.78, ht); win(g3, [l3 / 2], y, 0.85, ht); }
      const q = h.at(0, 7.5); shops(q, -15, -6.85, L, [[-14.55, -12.1], [-11.65, -9.95], [-9.5, -7.35]], () => -0.75); h.wall([-6.85, 8.5], [-6.85, 6.3], -1.5, 3.85, clay, PL); h.wall([-15, 3.7], [-15, 8.5], -1.5, 3.85, clay, PL); globes(g, [2.4, 10.1, 13.4], 4.45); g.light(4, 2.4, 2, 8, 3, 0.35); }
  }

  // ================================================================ the mill on the corner of Whitney Avenue
  function mill() {
    k.home(440, -108); const f = k.at(444.06, -109.52, -15.13, -3.4), wall = brick(MILL), trim = stuff(k, '#7e5247'), panes = stuff(k, '#4c4644', { win: { type: 'sash' }, glass: '#7b8a90' }), iron = stuff(k, '#303234');
    const win = (g, x, y, w, ht) => { g.open(x, y, 0, w, ht, panes, { m: 0.04, proud: 0.05 }); quad(g.near, x - w / 2 - 0.14, x + w / 2 + 0.14, y - 0.2, y - 0.04, 0.09, trim); };
    { const g = k.at(444.06, -109.52, -101.83, -3.4).at(0, 5.9), xs = [0, 3.4, 6.1, 8.7, 11.2, 13.65, 16.1]; quad(g, -17.7, 17.1, -1, 13.25, 0, wall, F.PLAIN); // Whitney Avenue
      for (const [a, b, y] of [[-17.75, -5.3, 13.3], [-5.3, -3.1, 14.2], [-3.1, 3.1, 15.1], [3.1, 5.3, 14.2], [5.3, 17.15, 13.3]]) { slab(g, a, b, Math.min(y - 0.9, 13), y, -0.45, 0.45, wall, { sides: null, plain: true, roof: trim }); slab(g, a, b, y - 0.16, y + 0.06, -0.45, 0.68, trim, T); slab(g.near, a, b, y - 0.62, y - 0.42, 0, 0.12, trim, T); }
      for (const x of xs) for (const t of x ? [-1, 1] : [1]) { win(g, t * x, 10, 1.4, 2.3); win(g, t * x, 6.7, 1.4, 2.5); if (x) { win(g, t * x, 2.1, 1.4, 3.2); win(g, t * x, t * x > 8 ? 0.85 : 0.45, 1.25, t * x > 8 ? 0.6 : 0.9); } } for (const [a, b] of [[-17.7, -2.05], [2.35, 17.1]]) slab(g, a, b, 1.45, 1.6, 0, 0.1, trim, T);
      const D = 0.12; g.open(0.12, 0.3, 0, 3.9, 5.05, ribbon(k, '#4a3f3b', '#3f474c', 3, 1.4), { rise: 0.55, m: 0.05, proud: 0.05 }); ledge(g, -2.1, 2.5, 2.9, 3.2, 0, 0.9, stuff(k, '#5a4640'), T); for (const x of [-1.05, 0.12, 1.3]) quad(g.near, x - 0.05, x + 0.05, 0.35, 2.9, D, dark); g.light(0.1, 2.6, 1.5, 5, 3, 0.3); }
    { const [g, l] = span(f, [6.2, -14.3], [-6.7, -17.3]); for (let i = 0; i < 5; i++) { const x = (i + 0.75) * l / 5.5; win(g, x, 10, 1.2, 2.3); win(g, x, 6.7, 1.2, 2.5); win(g, x, 2.1, 1.2, 3.2); } } // Audubon Street
    { const [g, l] = span(f, [-4.8, 17.3], [6.7, 15.3]), n = g.near; for (const x of [1.9, 5.3]) { win(g, x, 10, 1.3, 2.2); win(g, x, 6.7, 1.3, 2.4); win(g, x, 2.3, 1.3, 2.6); } for (const y of [6.5, 9.8]) { quad(g, 7.7, 8.8, y + 0.05, y + 2.3, 0.05, dark); g.box(9.2, 0.75, 4.2, 1.5, y - 0.12, y, iron, T); for (const [a, b] of [[[7.1, y, 1.45], [11.3, y, 1.45]], [[11.3, y, 0.1], [11.3, y, 1.45]]]) rail(n, a, b, iron, { h: 1 }); } // the black fire stair at the south end
      for (const [a, b] of [[[7.6, 6.5], [11, 9.8]], [[11, 3.2], [7.6, 6.5]]]) for (const z of [0.85, 1.4]) g.face([[a[0], a[1] - 0.2, z], [b[0], b[1] - 0.2, z], [b[0], b[1], z], [a[0], a[1], z]], iron, { ...T, out: OUT }); for (const x of [7.2, 11.2]) g.box(x, 1.4, 0.1, 0.1, -1, 9.8, iron, { ...T, top: false }); }
  }

  // ================================================================ the old brick shop between the mill and the music school
  function shop() {
    k.home(460, -115); const g = k.at(459.67, -114.77, 152.56, -3.7).at(0, 5.14), white2 = ribbon(k, '#e6e2d8', '#56646e', 2, 1.4), one = (x, y, w, ht, r) => { g.open(x, y, 0, w, ht, white2, { rise: r, m: 0.06, proud: 0.05 }); quad(g.near, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.18, y - 0.06, 0.08, stuff(k, '#7e5247')); };
    for (let i = 0; i < 7; i++) one(-7.15 + i * 1.78, 7.45, 0.82, 1.7, 0.14); for (const x of [-7, -5.3, 0.2, 2]) one(x, 4.5, 0.82, 1.75, 0.14); one(-2.4, 4.5, 1.65, 1.8, 0.2); slab(g, -8.25, 5.45, 9.95, 10.25, -0.2, 0.42, white, T);
    g.open(-7.05, -0.2, 0, 1.3, 3.4, darkGlass, { rise: 0.62, m: 0.1, proud: 0.05 }); for (const [x, y0, y1] of [[-7.7, 3.7, 6.9], [3.4, 3.5, 6.4]]) g.box(x, 0.45, 0.07, 0.8, y0, y1, white, T); // two white banners
  }

  // ================================================================ the Neighborhood Music School
  function school() {
    k.home(479, -97); const f = k.at(479.36, -93.90, 153.08, -4), g = f.at(0, 13.35), n = g.near, clay = brick(SCHOOL), pier = brick('#745449'), conc = stuff(k, '#b8ad9c'), soot = stuff(k, '#4d4a47'), A = -20.85, B = 18.95, D = 0.42, m = 15, w = (B - A) / m; // (just before the scan's stepped wall, so the top floor's glass lies shallower than it is)
    f.wall([A, 11.9], [A, 13.35], -1.2, 11.6, clay, PL); f.wall([B, 13.35], [B, 11.3], -1.2, 11.6, clay, PL);
    const low = [[-18.1, 4.2, 0.85, 3.45], [-12.75, 4.5, 0.85, 3.45], [-5.65, 0.95, 0.55, 3.6], [-1.4, 2.8, 1.2, 3.6], [12.9, 0.8, 0.6, 3.25], [14.5, 0.8, 0.6, 3.25]], up = [[-20.1, -15.9], [-14.8, -10.4], [-9.6, -5.2], [-4.4, -0.1], [0.8, 8.1], [8.95, 13.2], [14.1, 18.3]];
    pierced(g, A, B, -1.2, 4.6, 0, clay, low.map(([x, W, a, b]) => ({ x, w: W, sill: a, spring: b, rise: 0 })), { depth: 0.2 }); pierced(g, A, B, 4.6, 9.05, 0, clay, up.map(([a, b]) => ({ x: (a + b) / 2, w: b - a, sill: 5.35, spring: 7.15, rise: 0 })), { depth: 0.2 });
    for (const [x, W, a, b] of low) { pane(g, x, a, -0.2, W, b - a, darkGlass, { cols: W > 2 ? 3 : 1, proud: 0 }); ledgeTop(g, x - W / 2, x + W / 2, a, 0.2, conc); } for (const [a, b] of up) pane(g, (a + b) / 2, 5.35, -0.2, b - a, 1.8, darkGlass, { cols: b - a > 5 ? 4 : 2, proud: 0 }); for (const x of [-20.55, -15.35, -10, -4.8, 0.35, 8.52, 13.65, 18.65]) slab(g, x - 0.3, x + 0.3, -1.2, 9.05, 0, 0.08, pier, PL);
    // the top storey: glass leaning back between concrete fins, a beam over it
    slab(g, A, B, 9.05, 9.3, -D, D + 0.1, conc, T); g.box((A + B) / 2, -D / 2 - 0.3, B - A, D + 0.6, 11.25, 11.62, conc, { ...T, roof: conc }); quad(g, A, B, 9.3, 11.25, -D, soot); g.face([[A, 9.3, -0.3], [B, 9.3, -0.3], [B, 11.25, -D + 0.04], [A, 11.25, -D + 0.04]], ribbon(k, '#8d857a', '#54616a', 2, 1.4), { flags: F.ONE, out: OUT, uv: [[A, 0], [B, 0], [B, 1], [A, 1]].map(([x, v]) => [-(x - (A + B) / 2), v * 2.1, 2.1, B - A]) });
    for (let i = 0; i <= m; i++) { const x = Math.min(B - 0.18, Math.max(A + 0.18, A + i * w)); g.box(x, -D / 2 + 0.06, 0.34, D + 0.12, 9.3, 11.68, conc, { ...T, sides: j => j === 2 ? false : null }); }
    // the round sign in a window with what they teach, the grey porch, the ramp's rail, two benches
    { const e = g.at(-13.6, -0.17), disc = stuff(k, '#7fc3c4'); e.face(Array.from({ length: 14 }, (_, i) => [-0.65 + 0.62 * Math.cos(i / 7 * Math.PI), 2.1 + 0.62 * Math.sin(i / 7 * Math.PI), 0]), disc, { ...T, out: OUT }); ['MUSIC', 'DANCE', 'DRAMA', 'MORE'].forEach((l, i) => text(e.near, l, 0.15, 2.5 - i * 0.34, 0, 0.23, i === 1 ? stuff(k, '#c8544a') : white, { bold: 0.17 })); }
    g.box(17.3, 0.9, 3.7, 1.8, -1, 3.7, stuff(k, '#8b8d8d'), PL); quad(g, 16.6, 17.9, 0.9, 2.6, 1.83, stuff(k, '#c48d74')); rail(n, [4.5, 0.05, 1.7], [12.2, 0.5, 1.7], stuff(k, '#b9bbbb'), { n: 5 }); for (const x of [-7.6, -3]) { n.box(x, 0.75, 2, 0.45, 0.4, 0.47, stuff(k, '#a87d55'), T); n.box(x, 0.52, 2, 0.06, 0.55, 0.95, stuff(k, '#a87d55'), T); for (const t of [-0.8, 0.8]) n.box(x + t, 0.72, 0.08, 0.45, -0.2, 0.4, dark, T); }
  }

  // ================================================================ 80 Audubon Street: ribbed blocks, a slanting window sunk into the corner that is cut off
  function block() {
    k.home(505, -72); const h = k.at(...BLOCK), grey = stuff(k, BLOCKS, { mat: 'ashlar' }), lint = stuff(k, '#c3bcb1'), H = 11.6, R = [[-9.5, 1], [-9.5, -10.5], [-7.6, -10.5], [-7.6, -28.2], [-3, -28.2], [7.9, -17.2], [8, -4.3], [9.6, -4.3], [9.6, -2.9], [9.1, -2.9], [9.1, 4.1], [8, 4.1], [7.4, 5.2], [6, 6.3], [5.3, 6.3], [5, 5], [5, 1.2]];
    h.prism(R, -1.2, H, grey, { ...PL, roof: tar, sides: i => i === 4 ? false : null }); const [g, l] = span(h, R[5], R[4]), a = 5.3, b = l - 0.12, Y = 5.7, D = 2.4; // seen from the street: the opening from a to b, its glass flush at the left and D deep at the right
    pierced(g, 0, l, -1.2, H, 0, grey, [{ x: (a + b) / 2, w: b - a, sill: -0.3, spring: Y, rise: 0 }], { depth: 0 }); g.face([[b, -0.3, 0], [b, -0.3, -D], [b, Y, -D], [b, Y, 0]], grey, { out: [-1, 0, 0] }); g.face([[a, Y, 0], [b, Y, 0], [b, Y, -D], [a, Y, -0.2]], lint, { out: [0, -1, 0] }); g.face([[a, 0.35, 0], [b, 0.35, 0], [b, 0.35, -D], [a, 0.35, -0.2]], lint, { out: [0, 1, 0] }); quad(g, a, b, -1, 0.35, 0, lint);
    const [q, m] = span(g, [a, -0.2], [b, -D]), frame = ribbon(k, '#ebe8e0', '#5a676d', 3, 1.4); for (const [y, t] of [[0.35, 0.75], [1.1, 2.25], [3.35, 2.35]]) pane(q, m / 2, y, 0, m, t, frame, { cols: 6, proud: 0 });
    slab(g, a - 0.1, l, Y, Y + 0.85, 0, 0.1, lint, PL); const [e] = span(h, R[4], R[3]); slab(e, 0, 2.6, Y, Y + 0.85, 0, 0.1, lint, PL); // the lintel, bent round the corner
    const s = stuff(k, '#a58a63'); for (let i = 0; i < 3; i++) slab(g, a - 1, l - 0.4, -1, 0.3 - i * 0.14, i * 0.42, 0.42, i % 2 ? lint : s, T); g.light((a + b) / 2, 3, 1, 7, 4, 0.3);
  }

  // ================================================================ the Community Foundation: a white frame of glass on columns, a tower of brown blocks
  function foundation() {
    k.home(532, -58); const f = k.at(531.90, -57.48, 151.11, -4.5), frost = stuff(k, '#eceae5'), blocks = stuff(k, '#ab9086', { mat: 'ashlar' }), glass = ribbon(k, '#54595c', '#6f8089', 2.6, 1.3), low = ribbon(k, '#c9c8c4', '#48535a', 3, 2), n = f.near;
    const A = -21.2, M = 7.4, Z = 7.4, B = -6.9, C = [-18.7, -13.48, -8.26, -3.04, 2.18, 7.4], FL = [4.7, 8.2, 11.6, 14.95], HI = 2.5, top = 18.1, NX = -5.4;
    f.prism([[A, Z - 0.25], [NX, Z - 0.25], [NX, 3.4], [M, 3.4], [M, B], [A, B]], 4, 11, frost, { ...PL, top: false }); f.prism([[A, Z - 0.25], [M, Z - 0.25], [M, B], [A, B]], 11, top, frost, { ...PL, roof: tar }); f.cap([[NX, Z - 0.25], [M, Z - 0.25], [M, 3.4], [NX, 3.4]], 11, frost, { up: false }); // the glazed floors; the two lower ones stop short of the entrance
    f.prism([[A + 2.6, 2.8], [M, 2.8], [M, B], [A + 2.6, B]], -1.2, 4, frost, { ...PL, top: false, }); pane(f, (A + 2.6 + NX) / 2, 0.45, 2.84, NX - A - 2.8, 3.4, low, { cols: 7, rows: 1, proud: 0 }); // set back below
    const g = f.at(0, Z - 0.25), bay = (x0, x1, y, cols) => pane(g, (x0 + x1) / 2, y, 0.02, x1 - x0, HI, glass, { cols, proud: 0 }); FL.forEach((y, i) => { bay(A + 0.2, C[0] - 0.2, y, 2); for (let j = 0; j + 1 < C.length; j++) if (i > 1 || j < 2) bay(C[j] + 0.25, C[j + 1] - 0.25, y, 4); else if (j === 2) bay(C[2] + 0.25, NX - 0.1, y, 2); });
    for (const [y, t, x1] of [[4, 0.62, NX], [7.25, 0.9, NX], [10.75, 0.8, M], [14.15, 0.75, M], [17.5, 0.75, M]]) slab(g, A, x1, y, y + t, 0, 0.18, frost, T); slab(g, NX, M, 10.05, 10.3, -0.1, 0.2, frost, T);
    for (const x of C) { f.cyl(x, Z, 0.24, -1.2, top, frost, { n: 8, cap: false, flags: F.TRIM }); } f.cyl(A + 1.6, 2.6, 0.24, -1.2, 4, frost, { n: 8, cap: false });
    const e = f.at(A, 0, -90); for (const y of FL) for (const [a, b] of [[-6.6, -2.3], [-2, 2.3], [2.6, 6.9]]) pane(e, (a + b) / 2, y, 0.03, b - a, HI, glass, { cols: 3, proud: 0 }); // (the frame goes round the corner)
    pane(f, 1, -0.2, 3.44, 12.6, 9.8, low, { cols: 6, rows: 3, proud: 0 }); slab(f, NX, M, 4, 4.4, 3.42, 0.3, frost, T); [['#6f7fb0', -2.4], ['#8c86b4', -1.6], ['#7c93c4', -0.8], ['#c9cf62', 0.6], ['#c9675f', 1.7], ['#7db39a', 2.6]].forEach(([c, x]) => quad(f, x, x + 0.62, 4.6, 9.4, 5.4, stuff(k, c))); // banners in the entrance
    { const x0 = -16.2, W = 9.9, y0 = -1.2, x1 = -4.6, s = [x0 - 2.1, W - 5.6]; f.prism([[x0, W], [x1, W], [x1, W - 0.35], [x0, W - 0.35]], y0, 1.35, blocks, PL); f.face([[s[0], y0, s[1]], [x0, y0, W], [x0, 1.35, W], [s[0], 3.4, s[1]]], blocks, { out: [-1, 0, 0.3] }); } // the low wall of the ramp
    // the tower: higher towards the offices, a slant to the west, white bands and a round emblem
    { const T0 = 4.9, T1 = 9.7, S = 11.2, c = 1.7, y0 = 24.6, y1 = 21.6, R = [[T0, 4], [T0, S], [T1 - c, S], [T1, S - c], [T1, 4]]; f.prism(R, -1.2, y1, blocks, { ...PL, top: false }); const X = 7.6; for (const [z, o] of [[S, 1], [4, -1]]) f.face([[T0, y1, z], [z === S ? T1 - c : T1, y1, z], [X, y0, z], [T0, y0, z]], blocks, { out: [0, 0, o] }); f.face([[T0, y1, 4], [T0, y1, S], [T0, y0, S], [T0, y0, 4]], blocks, { out: [-1, 0, 0] }); f.face([[T0, y0, 4], [T0, y0, S], [X, y0, S], [X, y0, 4]], tar, { flags: F.ROOF, out: [0, 1, 0] }); f.face([[X, y0, S], [X, y0, 4], [T1, y1, 4], [T1, y1, S - c], [T1 - c, y1, S]], blocks, { flags: F.ROOF, out: [1, 0.8, 0] });
      for (const y of [4.1, 7.5, 10.9, 14.3, 17.7]) mould(f, R, [[0.05, y], [0.05, y + 0.4]], frost, { ends: false }); const q = f.at(6.3, S); hood(q.near, 0, 21.2, 0, 0.62, 0.75, 0.06, frost, { to: 360, n: 14, sides: 'none' }); quad(q.near, -0.14, 0.14, 20.8, 21.3, 0.05, frost); flat(q.near, [[-0.4, 21.25], [0.4, 21.25], [0.2, 21.65], [-0.2, 21.65]], 0.05, frost, F.TRIM); }
    // west of the tower, one storey lower: two glazed floors on tall columns
    { const a = 9.7, b = 21.2, t = 14.75, D = [10.2, 15.7, 21]; f.prism([[a, Z - 0.6], [b, Z - 0.6], [b, -5], [21.2, -7.9], [a, -7.9]], 7.6, t, frost, { ...PL, roof: tar }); f.prism([[a, 3.6], [b - 0.3, 3.6], [b - 0.3, -7.9], [a, -7.9]], -1.2, 7.6, frost, { ...PL, top: false }); const q = f.at(0, Z - 0.6); for (const y of [8.2, 11.6]) for (let i = 0; i < 2; i++) pane(q, (D[i] + D[i + 1]) / 2, y, 0.02, D[i + 1] - D[i] - 0.5, HI, glass, { cols: 4, proud: 0 }); for (const y of [7.6, 10.8, 14.1]) slab(q, a, b, y, y + 0.65, 0, 0.15, frost, T); for (const x of D) f.cyl(x, Z - 0.4, 0.22, -1.2, t, frost, { n: 8, cap: false, flags: F.TRIM }); slab(f, a, b, 4, 4.35, 3.6, 0.3, frost, T); pane(f, 15.3, -0.2, 3.63, 10.6, 7.6, low, { cols: 5, rows: 2, proud: 0 }); }
    f.box(3, -1, 7, 8.5, top, 21.2, frost, { ...PL, roof: tar }); n.light(1, 3, 6, 8, 5, 0.4);
  }

  // ================================================================ 360 Orange Street: brick with a pale band at every floor, balconies one over the other
  function flats() {
    k.home(560, -27); const f = k.at(559.51, -27.41, 0.68, -5), pale = stuff(k, '#c6beb4'), rails = stuff(k, '#a09a90'), soffit = stuff(k, '#85756e'), n = f.near, Y = [10.4, 13, 15.6, 18.2, 20.8, 23.4, 26], N = [[-6.1, -20.6], [-3.8, -22.9], [-4.4, -23.6], [-1.8, -26.2], [-2.5, -26.8], [1.4, -30.7], [2.5, -29.6], [3.6, -30.7], [5.5, -28.8], [5.3, -28.6], [10.5, -23.4], [9.6, -22.5], [10, -22.2]], low = [[13.3, -18.9], [13.9, -19.5], [17.4, -16.1]], S = [[17.4, -12.7], [17.5, 17.1], [15.5, 19.1], [16.2, 19.7], [11, 26.2], [8.4, 28.8], [8.5, 30.7]], high = [[9.3, -21.3], [9.5, -19], [11.1, -15.8], [16.5, -12.6]], E = [[17.4, -12.7], [17.4, 14], [16.7, 14.1], [16.7, 14.6], [15.9, 14.7], [15.9, 15.6], [15.6, 15.6], [13.3, 19.8], [13, 22.2], [10.4, 25.5], [9.6, 27.6], [8.4, 28.8], [8.5, 30.7]];
    for (const y of [3.6, 7, ...Y]) mould(f, [...N, ...(y > 17 ? high : low), ...(y > 22 ? E : S)].reverse(), [[0.1, y], [0.1, y + 0.28]], pale, { ends: false }); mould(f, [...N, ...high, ...E.slice(0, 8)].reverse(), [[0.12, 28.2], [0.09, 28.55]], pale, { ends: false });
    // a stack of balconies about x on a wall: a slab with cut corners, a railing, the window behind
    const stack = (g, x, w, d, ys) => { for (const y of ys) { const a = x - w / 2, b = x + w / 2, c = 0.95, R = [[a, 0], [a + c, d], [b - c, d], [b, 0]]; g.prism(R, y, y + 0.28, pale, { ...T, roof: pale, under: false, sides: i => i === 3 ? false : null }); g.cap(R, y, soffit, { ...T, up: false }); for (let i = 0; i < 3; i++) for (const t of [1, -1]) { const p = R[i], q = R[i + 1]; g.near.face([[p[0], y + 0.4, p[1]], [q[0], y + 0.4, q[1]], [q[0], y + 1.25, q[1]], [p[0], y + 1.25, p[1]]], rails, { ...T, out: [t * (p[1] - q[1]), 0, t * (q[0] - p[0])] }); } pane(g, x, y + 0.3, 0.03, 2.3, 1.95, darkGlass, { cols: 2, proud: 0 }); } };
    const e = f.at(17.4, 0, 90), T6 = Y.slice(0, 7); for (const x of [-10.9, -5.55, -0.2, 5.15, 10.5]) stack(e, x, 3.9, 1.5, T6); { const [e2] = span(f, [10.5, -23.4], [5.5, -28.6]); stack(e2, 5, 3.6, 1.35, T6); const [w, l] = span(f, N[3], N[2]); for (const y of T6) pane(w, l / 2, y + 0.75, 0.04, 1.7, 1.45, darkGlass, { cols: 2, proud: 0 }); }
    // the slanting corner to the south (the scan keeps it as a piece of its own): the housing authority's name over the way in, a glazed floor, balconies
    { const [g, l] = span(f, [11, 26.2], [16.2, 19.7]), n = g.near; pane(g, l / 2, 7.95, 0.04, l - 0.6, 2.2, darkGlass, { cols: 6, proud: 0 }); pane(g, l / 2 + 0.6, 0.05, 0.05, 5.4, 3.2, darkGlass, { cols: 4, proud: 0 }); text(n, 'HOUSING AUTHORITY', 1.2, 5.75, 0.05, 0.3, pale); text(n, 'OF THE CITY OF NEW HAVEN', 1.2, 5.2, 0.05, 0.3, pale); stack(g, 2, 3.4, 1.35, T6.slice(0, 5)); stack(e, -15.4, 3.2, 1.35, T6.slice(0, 5)); }
    // two floors of ribbon windows and the glazed ground floor on Orange Street
    for (const y of [4.55, 7.95]) pane(e, -2.3, y, 0.04, 29, 2.2, darkGlass, { cols: 20, proud: 0 }); for (const [a, b] of [[-13.4, -8.6], [-7.7, -2.2], [-1.3, 4.2], [5.1, 12]]) pane(e, (a + b) / 2, 0.05, 0.05, b - a, 3.2, darkGlass, { proud: 0, cols: Math.round((b - a) / 1.3) });
    { const [g, l] = span(f, N[5], N[4]); pane(g, l / 2 - 0.4, 0.1, 0.04, l - 1.6, 3.1, darkGlass, { cols: 3, proud: 0 }); pane(g, l / 2, 4.6, 0.04, 2.9, 1.9, darkGlass, { cols: 3, proud: 0 }); } n.light(18.5, 2.6, 0, 7, 3, 0.3);
  }
}
