// The corner of College and Wall Streets: Saint Anthony Hall (483 College Street, Charles C. Haight, 1913), a limestone tower with canted corners beside a low gabled
// front, and Stoeckel Hall (469 College Street, 1897, wing of 2008), a Venetian palace in red brick over yellow, with a terracotta window front and cornice. Outlines and
// heights from the scan, fronts after photographs from about 2009 to 2024; sides no photograph shows stay plain.
import { chamfer, ngon, offset, rect } from '../landmark-kit.js';
import { hood, ledge, pierced, plate, slab, stuff } from './arts-parts.js';

export const name = 'College Street halls', replaces = ['w363860236', 'w216863215'];
export function build(k) {
  const T = { flags: k.F.TRIM }, PL = { plain: true }, open = { plain: true, top: false };
  const quad = (g, x0, x1, y0, y1, z, s, o = T) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { ...o, out: [0, 0, 1] });
  anthony(); stoeckel();

  // ================================================================ Saint Anthony Hall; f: +x runs up Wall Street, +z looks out to it; c: the College Street front, +x towards Wall Street
  function anthony() {
    k.home(135, -30); const f = k.at(137.96, -27.97, -28.97, -1.1), LIME = '#cdc5b4', o = { mat: 'ashlar' };
    const lime = stuff(k, LIME, o), trim = stuff(k, '#d9d2c2'), slate = stuff(k, '#6f8078', { roofMat: 'slate' }), brown = stuff(k, '#5d4a40'), glass = { trim: '#cfc7b6', glass: '#3f4854' };
    const lights = stuff(k, LIME, { ...glass, win: { type: 'tudor' } }), single = stuff(k, LIME, { ...glass, win: { type: 'arched' } }), tracery = stuff(k, LIME, { ...glass, win: { type: 'tracery' } }), oak = stuff(k, LIME, { trim: '#d3cbba', doorCol: '#6b3029', win: { type: 'door' } }), iron = stuff(k, '#3d3a38');
    const X = -11.7, N = -7.5, c = f.at(X, 0, -90), pair = (g, x, y, h, w = 0.36, gap = 0.72, z = 0) => { for (const t of [-1, 1]) g.open(x + t * gap / 2, y, z, w, h, single, { rise: w * 0.4, m: 0.07, proud: 0.04 }); slab(g.near, x - 0.75, x + 0.75, y - 0.2, y - 0.08, z, 0.12, trim, T); };

    // the hall along College Street, its slate roof running into the tower
    f.prism([[X, N], [-11.2, N], [-9.6, -9.4], [-7.6, -7.1], [-6.9, -7.1], [-3.9, -5.3], [-3.9, 0.6], [X, 0.6]], -1.5, 14, lime, open);
    const R = p => p.map(([x, z]) => [x, 14 + 4.1 * (1 - Math.abs(x + 7.8) / 3.9), z]), roof = (p, t) => f.face(R(p), slate, { flags: k.F.ROOF, out: [t, 1, 0] });
    roof([[-11.95, N], [-7.8, N], [-7.8, 0.6], [-11.95, 0.6]], -1); roof([[-11.2, N], [-9.6, -9.4], [-7.8, N]], -1); roof([[-7.8, N], [-6.9, -7.1], [-3.9, -5.3], [-3.65, 0.6], [-7.8, 0.6]], 1);
    ledge(c.near, N, 0.8, 13.72, 13.9, 0, 0.26, brown, T);
    for (const y of [5.5, 11.75]) slab(c, N, 0.8, y, y + 0.16, 0, 0.14, trim, T);
    slab(c, N, 0.8, -1.5, 0.95, 0, 0.12, trim, PL);
    for (const x of [-7.4, -1.15]) slab(c.near, x - 0.06, x + 0.06, 0.95, 13.8, 0, 0.16, brown, T); // the rain pipes
    for (const [y, h] of [[12.2, 1.2], [9.1, 1.6], [5.95, 1.65]]) c.open(-6.05, y, 0, 1.35, h, lights, { m: 0.13 }); // the left bay
    c.open(-6.05, 1.35, 0, 2.2, 2.9, tracery, { rise: 0.85, m: 0.2, proud: 0.05 });
    for (const [y, h] of [[12, 1.25], [7, 1.1], [2.05, 1.1]]) pair(c, -0.2, y, h); // between the pipe and the tower

    // the canted bay on its corbel, the gable over it and the door below
    const M = -3, bay = (w, d) => [[M - w, 0], [M - w + d * 0.72, d], [M + w - d * 0.72, d], [M + w, 0]], B = bay(1.62, 0.85), front = i => i === 3 ? false : null;
    c.loft(bay(0.95, 0.2), 4.85, B, 5.5, trim, T); c.prism(B, 5.5, 12.3, lime, { ...PL, sides: front, under: false });
    for (const y of [5.5, 8.35, 11.6]) c.near.band(B, y, 0.17, 0.1, trim);
    for (const y of [5.95, 9]) { for (const t of [-1, 1]) { c.open(M + t * 0.42, y, 0.85, 0.62, 1.7, single, { rise: 0.24, m: 0.1 }); c.open(M + t * 1.314, y, 0.425, 0.5, 1.7, single, { rise: 0.2, m: 0.08, turn: t * 54.2 }); } }
    c.open(M, 12.35, 0.08, 2, 1.25, lights, { m: 0.13 });
    plate(c, [[M - 1.6, 14], [M + 1.6, 14], [M + 1.6, 14.35], [M, 16.55], [M - 1.6, 14.35]], -0.12, 0.24, lime, PL); quad(c.near, M - 0.11, M + 0.11, 14.7, 15.35, 0.14, stuff(k, '#3f4854'));
    c.at(M, -1.2, 90).gable(0, 0, 2.4, 3, 14.1, 2.1, slate, { ov: 0, ends: false });
    c.open(M, 0.5, 0, 1.95, 3.5, oak, { rise: 0.8, m: 0.28, proud: 0.15 });
    for (const x of [-4.55, -1.5]) { c.near.box(x, 0.2, 0.22, 0.22, 2.7, 3.1, iron, T); c.near.box(x, 0.2, 0.3, 0.3, 3.1, 3.16, iron, T); }
    c.box(M, 0.75, 3, 1.5, -1.5, 0.45, trim, { ...PL, sides: front }); c.near.at(0, 1.5, 0, -0.03).steps(M, 0, 3, 3, trim);

    // the tower: canted corners, stepped buttresses at every angle, battlements
    const tx = -8.15, tz = 3.95, H = 4.4, C = 2.1, t = f.at(tx, tz), ring = chamfer(0, 0, H * 2, H * 2, C);
    t.prism(ring, -1.5, 21.2, lime, PL); t.parapet(ring, 21.2, 0.45, lime, { crenel: 1.5, merlon: 0.45, th: 0.4 }); t.band(ring, 20.85, 0.2, 0.14, trim); t.near.band(ring, 16.35, 0.16, 0.12, trim); t.near.band(ring, 13.75, 0.16, 0.12, trim); t.band(ring, -1.5, 2.45, 0.12, trim);
    f.box(-8, 3.9, 1.6, 1.5, 21, 23.2, lime, PL);
    for (const [a, foot] of [[-90, -1.5], [0, -1.5], [180, 14.2]]) { const g = t.at(0, 0, a); // College Street, Wall Street and, above the roofs, the north
      for (const s of [-1, 1]) g.buttress(s * (H - C - 0.38), H, foot, 19.6, 0.76, 0.42, lime, { steps: [[16.6, 0.42], [19.6, 0.24]] });
      g.open(0, 17, H, 1.75, 2.75, tracery, { rise: 0.87, m: 0.26, proud: 0.05 }); g.open(0, 14.35, H, 1.45, 1.35, lights, { m: 0.13 });
      if (foot < 0) for (const y of [11.3, 8.45, 5.6]) pair(g, 0, y, 1.2, 0.36, 0.72, H); }
    pair(t.at(0, 0, -90), 0, 2.1, 1.1, 0.36, 0.72, H); t.open(0, -0.55, H, 1.35, 3.2, oak, { rise: 0.675, m: 0.26, proud: 0.15 }); // the arched door to Wall Street

    // the low ranges behind, up Wall Street: no photograph shows them, so their walls are plain
    f.box(-0.95, -2.75, 5.9, 5.1, -1.5, 14.45, lime, { ...PL, roof: slate });
    f.box(4.55, 4.08, 16.1, 10.5, -1.5, 9.15, lime, open); f.at(4.55, 4.08).gable(0, 0, 16.1, 10.5, 9.15, 5.25, slate, { ov: 0.25, ends: lime, hip: 0 });
    f.box(1.5, 8.6, 1.4, 1.1, 9, 11.2, lime, PL);
  }

  // ================================================================ Stoeckel Hall; f: +x runs up Wall Street; c: the College Street front, +x away from Wall Street; w: the Wall Street front, +x towards College Street
  function stoeckel() {
    k.home(123, 5); const f = k.at(119.32, 2.15, -31.32, -1.4), RED = '#a35d49', BUFF = '#d6bf92', TERRA = '#dfd2b4', DARK = '#33383a', brickOf = c => stuff(k, c, { mat: 'brick' });
    const red = brickOf(RED), buff = brickOf(BUFF), wing = brickOf('#b1745c'), terra = stuff(k, TERRA), shade = stuff(k, '#b9a884'), deep = stuff(k, '#9c8a68'), joint = stuff(k, '#ae9a70'), edge = stuff(k, '#8f4838'), zinc = stuff(k, '#aab3b8'), pipe = stuff(k, '#4a4c4c'), roofing = stuff(k, '#a49c90');
    const black = (type, o = {}) => stuff(k, DARK, { trim: DARK, glass: '#46525a', win: { type }, ...o }), sash = black('sash'), arch = black('arched'), lancet = stuff(k, TERRA, { trim: '#e6dabf', glass: '#3b454c', win: { type: 'arched' } }), tracery = stuff(k, TERRA, { trim: '#e6dabf', glass: '#3b454c', win: { type: 'tracery' } }), pale = stuff(k, '#ddd5c4', { trim: '#ddd5c4', glass: '#5a6a72', win: { type: 'sash' } }), door = black('door', { doorCol: '#2d3133' });
    const X0 = -13.5, X1 = 11.3, Z0 = -10.6, Z1 = 0.05, LX0 = -7.2, LX1 = 5, RING = rect((X0 + X1) / 2, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0), W = Z1 - Z0;
    const c = f.at(X0, (Z0 + Z1) / 2, -90), w = f.at((LX0 + LX1) / 2, Z0, 180), U = u => (LX0 + LX1) / 2 - X0 - u; // u: metres from the corner along Wall Street
    const win = (g, x, y, h, s = sash, ww = 0.95, z = 0) => { g.open(x, y, z, ww, h, s, { m: 0.05, proud: 0.03 }); slab(g.near, x - ww / 2 - 0.12, x + ww / 2 + 0.12, y - 0.2, y - 0.05, z, 0.12, terra, T); };

    // the walls: yellow brick with the loggia cut into it, red brick above, the attic behind its balustrade
    const back = Z0 + 2.2; f.prism([[X0, Z1], [X1, Z1], [X1, Z0], [LX1, Z0], [LX1, back], [LX0, back], [LX0, Z0], [X0, Z0]], -1.5, 5, buff, open);
    f.prism(RING, 5, 11.8, red, open); f.prism(offset(RING, -0.3), 12, 13.8, buff, open);
    f.band(RING, 4.55, 0.45, 0.1, terra); f.band(RING, 10.45, 0.28, 0.1, terra); f.band(RING, 11.2, 0.5, 0.3, shade); f.band(RING, 11.7, 0.35, 0.85, terra); f.parapet(offset(RING, 0.72), 12.05, 0.9, terra, { th: 0.16 }); f.near.band(offset(RING, 0.72), 12.85, 0.12, 0.05, terra);
    const eave = offset(RING, 0.55); f.band(offset(RING, -0.3), 13.75, 0.35, 0.85, terra); f.loft(eave, 14.1, offset(RING, -3.6), 15.2, roofing, { top: true });
    f.box(-9.9, -9.7, 2.7, 1, 14, 15.8, roofing, PL); f.box(10.4, -8.1, 1.8, 1.8, 14, 15.8, roofing, PL);

    // what College and Wall Streets share: brackets, the pierced balustrade, rusticated corners, courses in the yellow brick
    for (const [g, a, b, n] of [[c, -W / 2, W / 2, 9], [w, U(24.8), U(0), 20]]) { const m = g.near, L = b - a;
      for (let i = 0; i < n; i++) { const x = a + 0.2 + (L - 0.4) * i / (n - 1); slab(m, x - 0.14, x + 0.14, 10.5, 11.2, 0, 0.22, terra, { ...T, top: false }); slab(m, x - 0.15, x + 0.15, 11.2, 11.7, 0.3, 0.32, terra, { ...T, top: false }); }
      for (let i = 0; i < n; i++) { const s = (L + 1.3) / n, x = a - 0.65 + (i + 0.5) * s; quad(m, x - s / 2 + 0.09, x + s / 2 - 0.09, 12.2, 12.78, 0.73, deep); for (const t of [-1, 1]) m.face([[x - s / 2 + 0.09, t > 0 ? 12.2 : 12.7, 0.745], [x - s / 2 + 0.09, t > 0 ? 12.28 : 12.78, 0.745], [x + s / 2 - 0.09, t > 0 ? 12.78 : 12.28, 0.745], [x + s / 2 - 0.09, t > 0 ? 12.7 : 12.2, 0.745]], terra, { ...T, out: [0, 0, 1] }); quad(m, x - 0.04, x + 0.04, 12.2, 12.78, 0.75, terra); }
      for (const e of [a, b - 0.75]) for (let i = 0; i < 9; i++) slab(m, e, e + 0.75, 5.12 + i * 0.59, 5.58 + i * 0.59, 0, 0.06, red, open); }
    const courses = (g, a, b) => { for (let y = 1.1; y < 4.5; y += 0.55) quad(g.near, a, b, y, y + 0.05, 0.012, joint); };

    // College Street: five windows over the great window front, two either side of it
    for (const x of [-3.9, -1.75, 0, 1.75, 3.9]) win(c, x, 8.72, 1.55);
    for (const x of [-3.9, 3.9]) { win(c, x, 5.75, 1.8); win(c, x, 1.8, 1.85); }
    for (const t of [-1, 1]) { const e = t * W / 2; for (const [p, q] of [[t * 3.05, t * 3.4], [t * 4.4, e]]) courses(c, Math.min(p, q), Math.max(p, q)); }
    front(c, 3.02, 5, 0.87); slab(c, -3.02, 3.02, -1, 4.55, 0, 0.12, terra, PL);
    for (const x of [-1.75, 0, 1.75]) { c.open(x, 1.75, 0.12, 1.5, 2.4, tracery, { rise: 0.75, m: 0.12, proud: 0.03 }); hood(c.near, x, 3.4, 0.12, 0.83, 0.98, 0.1, terra, { sides: 'out', n: 10 }); quad(c.near, x - 0.75, x + 0.75, 3.18, 3.36, 0.17, terra); }
    for (const x of [-2.62, -0.875, 0.875, 2.62]) { c.near.lathe(x, 0.14, [[0.17, 1.7], [0.13, 1.9], [0.13, 3.1], [0.2, 3.36]], terra, { n: 8, ...T, from: -90, to: 90 }); slab(c.near, x - 0.12, x + 0.12, 4.28, 4.7, 0.12, 0.42, terra, T); }
    for (let i = 0; i < 7; i++) c.open((i - 3) * 1.26, 12.7, -0.3, 0.95, 0.75, arch, { rise: 0.24, m: 0.08, proud: 0.03 });

    // Wall Street: a loggia on columns under a second window front
    for (let i = 0; i < 13; i++) { const x = U(1.64 + 1.77 * i); win(w, x, 8.72, 1.55); w.open(x, 12.7, -0.3, 0.95, 0.75, arch, { rise: 0.24, m: 0.08, proud: 0.03 }); if (i < 3 || i > 9) { win(w, x, 5.75, 1.8); if (i !== 1) win(w, x, 1.8, 1.85); } }
    for (const [p, q] of [[U(4.7), U(2.15)], [U(1.15), U(0)], [U(24.8), U(23.4)]]) courses(w, p, q);
    front(w, 5.1, 9, 0.95); for (const u of [6.05, 18.75]) slab(w.near, U(u) - 0.07, U(u) + 0.07, 0, 10.4, 0, 0.16, pipe, T);
    const P = 2.3, holes = [-2, -1, 0, 1, 2].map(i => ({ x: i * P, w: 1.84, sill: 3.3, spring: 3.3 })); pierced(w, -6.1, 6.1, 3.3, 5, 0.08, terra, holes, { depth: 0.5 });
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * P; w.face([[x - 0.35, 3.3, 0.08], [x + 0.35, 3.3, 0.08], [x + 0.35, 3.3, -0.42], [x - 0.35, 3.3, -0.42]], terra, { out: [0, -1, 0] });
      w.lathe(x, -0.17, [[0.23, 1.35], [0.2, 2.95], [0.32, 3.3]], terra, { n: 10, ...T }); w.box(x, -0.17, 0.6, 0.6, 0, 1.36, terra, PL); slab(w.near, x - 0.12, x + 0.12, 4.32, 4.7, 0.08, 0.42, terra, T); }
    for (const x of [-2 * P, 2 * P]) w.box(x, -0.17, P - 0.6, 0.36, 0, 1.95, terra, PL); // parapets in the end arches; steps between
    w.box(0, -1.1, 12.2, 2.2, -1.5, 1.1, shade, PL); w.at(0, 0, 0, -0.16).steps(0, 0.13, 3 * P - 0.6, 7, shade, { rise: 0.18, run: 0.32 }); w.box(0, 1.24, 3 * P - 0.64, 2.2, -1.5, -0.16, shade, open); // their footing, where the land falls away
    w.face([[-6.1, 4.98, -2.2], [6.1, 4.98, -2.2], [6.1, 4.98, 0], [-6.1, 4.98, 0]], terra, { out: [0, -1, 0] }); // its ceiling
    w.open(P, 1.1, -2.2, 1.5, 2.9, door, { rise: 0.75, m: 0.1 }); for (const x of [0, -P]) w.open(x, 1.9, -2.2, 0.95, 1.8, sash, { m: 0.05 });

    // the wing of 2008: plainer brick with pale lintels and sills, a zinc storey set back above
    const q = f.at(-11.75, 2.72, -90), D = 5.36; f.prism([[-11.75, 0], [-11.75, 5.4], [-4.3, 5.4], [12, 7.2], [11.8, 0]], -1.5, 12.35, wing, { ...PL, roof: roofing });
    f.prism([[-11.3, 0], [-11.3, 5], [-4.3, 5], [11.6, 6.8], [11.4, 0]], 12.35, 13.95, zinc, PL); f.box(-9.9, 2.7, 3.7, 5.9, 13.9, 14.12, zinc, PL);
    slab(q, -D / 2, D / 2, 12.1, 12.4, 0, 0.1, terra, T); slab(q, -D / 2, D / 2, 11.2, 11.4, 0, 0.06, terra, T); slab(q, -D / 2, D / 2, 1.45, 1.7, 0, 0.1, terra, T);
    for (const x of [-1.2, 1.2]) { for (const [y, h] of [[1.75, 2.2], [5.75, 2], [9.3, 1.75]]) { win(q, x, y, h, pale, 1.1); slab(q.near, x - 0.6, x + 0.6, y + h + 0.05, y + h + 0.2, 0, 0.06, terra, T); } q.open(x * 0.75, 12.6, -0.45, 0.8, 1.05, pale, { m: 0.05 }); }
    f.prism([[-4.3, 5.2], [-4.1, 10.9], [0.2, 11.2], [0.2, 9.3], [11.8, 9.3], [12, 7]], -1.5, 4.6, wing, { ...PL, roof: roofing }); f.prism([[-6.6, 5.3], [-6.5, 10.3], [-4.1, 10.9], [-4.3, 5.2]], -1.5, 3.6, wing, { ...PL, roof: roofing }); // low rooms behind

    // A framed terracotta front on the first floor: n pointed lights between shafts, e either side of the middle, and the balcony before them
    function front(g, e, n, step) {
      const m = g.near, r = step * 0.36, half = n * step / 2; slab(g, -e, e, 5, 8.5, 0, 0.12, terra, PL);
      for (const [a, b, lo, hi] of [[-e, e, 8.36, 8.5], [-e, -e + 0.12, 5, 8.36], [e - 0.12, e, 5, 8.36], [-half - 0.1, half + 0.1, 7.78, 7.88]]) slab(m, a, b, lo, hi, 0.12, 0.07, terra, T);
      quad(m, -e + 0.25, e - 0.25, 7.96, 8.28, 0.125, shade); for (const t of [-1, 1]) { const a = t * (half + 0.18), b = t * (e - 0.25); quad(m, Math.min(a, b), Math.max(a, b), 5.9, 7.8, 0.125, shade); }
      for (let i = 0; i < n; i++) g.open((i - (n - 1) / 2) * step, 5.4, 0.12, 2 * r, 2.2, lancet, { rise: r * 2, m: 0.08, proud: 0.03 });
      for (let i = 0; i <= n; i++) m.lathe(i * step - half, 0.14, [[0.08, 5.5], [0.08, 6.75], [0.14, 6.95]], terra, { n: 4, ...T, from: -90, to: 90 });
      const d = 1.05, E = e - 0.2, N = Math.round(2 * E / 0.93), s = 2 * E / N; ledge(g, -E, E, 4.68, 4.98, 0.1, d, terra, PL);
      g.box(0, d, 2 * E, 0.14, 4.98, 5.85, terra, PL); for (const t of [-1, 1]) g.box(t * (E - 0.07), d / 2, 0.14, d - 0.14, 4.98, 5.85, terra, PL);
      for (let i = 0; i < N; i++) { const x = -E + (i + 0.5) * s, z = d + 0.08; quad(m, x - s / 2 + 0.08, x + s / 2 - 0.08, 5.07, 5.75, z, deep); for (const [R, Z, st] of [[0.34, z + 0.01, terra], [0.25, z + 0.015, deep]]) m.face(ngon(0, 0, R, 8).map(([a, b]) => [x + a, 5.41 + b, Z]), st, { ...T, out: [0, 0, 1] }); for (const a of [0, 1]) quad(m, x - (a ? 0.035 : 0.26), x + (a ? 0.035 : 0.26), 5.41 - (a ? 0.26 : 0.035), 5.41 + (a ? 0.26 : 0.035), z + 0.02, terra); }
    }
  }
}
