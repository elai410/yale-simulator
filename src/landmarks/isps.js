// The Institution for Social and Policy Studies, 77 Prospect Street. On the corner of Trumbull Street the old hall of Wolf's Head (McKim, Mead
// & White, 1884): rough brownstone under a green slate roof between two stepped gables, with an open porch behind two round arches. North of
// it the entrance of 2006 (Charney): red brick, tall windows in cedar frames, a glazed lantern where it meets the old wall, and a terrace over
// the sunken court. Plan and heights are off the 2023 laser scan, windows and steps off the architects' elevation and photographs of 2018 to 2026.
// No photograph shows the east walls whole: they stay plain but for the windows seen from the court.

export const name = 'Institution for Social and Policy Studies', replaces = ['w225487555', 'm6242-2'], gone = ['m6242-2']; // (the second: the terrace, taken for a building)
const LOW = -3, FLOOR = 1.35, SILL = 2.2, STRING = 4.62, SILL2 = 6.3, HEAD = 8.72, CORNICE = 9.2, EAVE = 9.45, RIDGE = 15.4, BRICK = 5.9, DOOR = 1.5;
const W = -13.4, E = -1.8, N = -0.5, S = 17, MID = (W + E) / 2;

export function build(k) {
  k.home(224, -385); const f = k.at(233.09, -391.82, -16.65, -0.4), n = f.near, F = k.F; // looks out to Trumbull Street; Prospect Street is on its left
  const st = (wall, o = {}, win = { type: 'none' }) => k.style('brownstone', { wall, trim: wall, roof: wall, roofMat: 'flat', base: null, eave: 0, parapet: 0, door: 0, ...o, win });
  const pane = { type: 'grid', w: 1, h: 2, sp: 9, sill: 0 }, plain = { plain: true }, TR = { flags: F.TRIM };
  const stone = st('#876e67'), smooth = st('#755b54', { mat: 'plain' }), pale = st('#9a8078', { mat: 'plain' }), leaded = st('#876e67', { trim: '#695049', glass: '#454d57' }, pane), slate = st('#66736e', { roofMat: 'slate', trim: '#93b3a3' }), copper = st('#93b3a3', { mat: 'plain' });
  const brick = st('#8e6054', { mat: 'brick', trim: '#8a7268' }), cedar = st('#96593c', { mat: 'plain', glass: '#54626e' }, pane), door = st('#96593c', { doorCol: '#96593c' }, { type: 'door' }), oak = st('#3d3029', { doorCol: '#3d3029' }, { type: 'door' }), bronze = st('#4a4140', { mat: 'plain' }), deck = st('#8d8780', { mat: 'plain' }), iron = st('#3a3a3d', { mat: 'plain' }), rail = st('#5d6a78', { mat: 'plain' }), glass = st('#7f909c', { mat: 'plain' }), lamp = st('#ffd9a0', { mat: 'plain', doorCol: '#ffd9a0' }), ivy = st('#5a7547', { mat: 'plain' });
  // a wall's own frame: x along it from a to b (left to right from outside), z outward
  const side = (a, b, h = f) => h.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);
  const course = (g, x0, x1, y, h = 0.16, o = 0.09, s = smooth) => { g.face([[x0, y, o], [x1, y, o], [x1, y + h, o], [x0, y + h, o]], s, { ...TR, out: [0, 0, 1] }); g.face([[x0, y + h, o], [x1, y + h, o], [x1, y + h + 0.04, 0], [x0, y + h + 0.04, 0]], s, { ...TR, out: [0, 1, 0] }); g.face([[x0, y, 0], [x1, y, 0], [x1, y, o], [x0, y, o]], s, { ...TR, out: [0, -1, 0] }); };
  const lights = (g, x, y, h, count, step = 0.72) => { for (let i = 0; i < count; i++) g.open(x + (i - (count - 1) / 2) * step, y, 0, 0.48, h, leaded, { m: 0.07, proud: 0.03 }); }; // narrow lights side by side

  hall(); wing(); grounds();

  // ================================================================ the hall of 1884
  function hall() {
    const L = S - N, ARCH = 4.4, south = side([W, S], [E, S]), west = side([W, N], [W, S]), north = side([E, N], [W, N]), east = side([E, S], [E, N]);
    // the walls, open where the porch is
    f.wall([W + ARCH, S], [E, S], LOW, EAVE, stone, plain); f.wall([W, S], [W + ARCH, S], 5.3, EAVE, stone, { ...plain, foot: LOW }); f.wall([W, N], [W, S - ARCH], LOW, EAVE, stone, plain); f.wall([W, S - ARCH], [W, S], 5.3, EAVE, stone, { ...plain, foot: LOW });
    f.wall([E, N], [W, N], LOW, EAVE, stone, plain); f.wall([E, S], [E, N], LOW, EAVE, stone, plain);
    for (const [g, x0, x1, a0, a1] of [[south, 0, 11.6, 0, ARCH], [west, 0, L, L - ARCH, L], [north, 0, 11.6], [east, 0, L]]) {
      course(g, x0 - 0.2, x1 + 0.2, CORNICE, 0.25, 0.24); course(g.near, x0 - 0.05, x1 + 0.05, HEAD, 0.14, 0.07); course(g.near, x0 - 0.06, x1 + 0.06, SILL2 - 0.18);
      for (const [p, q] of a1 ? [[x0, a0], [a1, x1]] : [[x0, x1]]) if (q - p > 0.1) for (const y of [FLOOR - 0.2, SILL - 0.16, STRING]) course(g.near, p, q, y);
    }
    for (const [x, y, h] of [[2.19, SILL2, 2.4], [5.87, SILL2, 2.4], [9.18, SILL2, 2.4], [5.87, SILL, 1.95], [9.18, SILL, 1.95]]) lights(south, x, y, h, 3);
    for (const x of [L - 13.5, L - 6.8]) { lights(west, x, SILL2, 2.4, 5, 0.68); lights(west, x, SILL, 1.95, 5, 0.68); } lights(west, L - 2.1, SILL2, 2.4, 3);
    lights(north, 8.6, SILL, 1.95, 3); for (const x of [L - 1.3, L - 4.6]) lights(east, x, SILL, 1.95, 3);
    // the roof between the gables, with a copper ridge and a stub of wall across its middle
    for (const t of [-1, 1]) f.face([[MID + t * 6, EAVE - 0.22, N + 0.3], [MID + t * 6, EAVE - 0.22, S - 0.3], [MID, RIDGE, S - 0.3], [MID, RIDGE, N + 0.3]], slate, { flags: F.ROOF, out: [t, 1, 0] });
    n.box(MID, (N + S) / 2, 0.24, L - 1, RIDGE - 0.1, RIDGE + 0.06, copper, TR); f.box(MID, 7.1, 2.1, 0.75, 13.9, 15.95, stone, plain); n.box(MID, 7.1, 2.35, 1, 15.95, 16.12, smooth, TR);
    // the stepped gables: [how far each step reaches from the middle, its top]
    const STEPS = [[5.8, 10.4], [5.3, 11.35], [4.3, 12.27], [3.42, 13.18], [2.57, 14.1], [1.73, 15], [0.92, 16.1]];
    for (const [z, g] of [[S - 0.35, south], [N + 0.35, north]]) {
      STEPS.forEach(([a, y], i) => { const b = STEPS[i + 1]?.[0] ?? 0; f.box(MID, z, a * 2, 0.7, i ? STEPS[i - 1][1] : EAVE, y, stone, { ...plain, top: false, under: false, foot: LOW }); // its coping, on the part that shows
        for (const t of b ? [-1, 1] : [0]) f.box(MID + t * (a + b + 0.1) / 2, z, b ? a - b + 0.14 : a * 2 + 0.28, 0.96, y - 0.02, y + 0.16, smooth, TR); });
      const o = g.at(5.8, 0, 0, 11.9), disc = r => Array.from({ length: 24 }, (_, i) => [r * Math.cos(i * Math.PI / 12), r * Math.sin(i * Math.PI / 12)]), out = [0, 0, 1], R = disc(0.86), Q = disc(0.62); // the round window
      o.face(Q.map(([x, y]) => [x, y, 0.03]), glass, { ...TR, out }); R.forEach((p, i) => { const j = (i + 1) % 24; o.face([[...p, 0.09], [...R[j], 0.09], [...Q[j], 0.06], [...Q[i], 0.06]], smooth, { ...TR, out }); });
      for (const t of [-1, 1]) course(o.near, t < 0 ? -4.3 : 0.9, t < 0 ? -0.9 : 4.3, 0.3, 0.13, 0.08);
    }
    // the porch: two arches with banded voussoirs that meet on the corner pier, an iron grille in each, a floor three steps up
    const X1 = W + ARCH, Z1 = S - ARCH, bands = [pale, smooth];
    for (const [a, b] of [[[W, S], [X1, S]], [[W, Z1], [W, S]]]) {
      f.arches(a, b, FLOOR, 5.3, stone, { w: 3, spring: 2.12, rise: 1.5, depth: 0.7, trim: pale }); const g = side(a, b).at(ARCH / 2, 0, 0, FLOOR), q = g.near, out = [0, 0, 1], P = (r, i, m, z) => [r * Math.cos(Math.PI * i / m), 2.12 + r * Math.sin(Math.PI * i / m), z];
      for (let i = 0; i < 15; i++) { g.face([P(1.5, i, 15, 0.05), P(2.15, i, 15, 0.05), P(2.15, i + 1, 15, 0.05), P(1.5, i + 1, 15, 0.05)], bands[i % 2], { ...TR, out }); q.face([P(2.15, i, 15, 0.12), P(2.28, i, 15, 0.12), P(2.28, i + 1, 15, 0.12), P(2.15, i + 1, 15, 0.12)], smooth, { ...TR, out }); }
      for (const t of [-1, 1]) { const x = t * 1.85; for (let i = 0; i < 4; i++) g.face([[x - 0.35, i * 0.48, 0.04], [x + 0.35, i * 0.48, 0.04], [x + 0.35, i * 0.48 + 0.48, 0.04], [x - 0.35, i * 0.48 + 0.48, 0.04]], bands[(i + 1) % 2], { ...TR, out }); q.box(x, -0.3, 0.86, 0.86, 1.92, 2.12, smooth, TR); q.box(x, -0.3, 0.86, 0.86, 0, 0.22, smooth, TR); }
      for (let i = -4; i <= 4; i++) q.box(i * 0.33, -0.35, 0.045, 0.045, 0.08, 2.05 + 0.16 * ((i + 4) % 2), iron, TR); for (let i = 0; i < 6; i++) q.box(0, -0.35, 2.96, 0.04, 0.3 + i * 0.32, 0.345 + i * 0.32, iron, TR);
    }
    f.wall([W + 0.7, Z1], [X1, Z1], FLOOR, 5.3, stone, plain); f.wall([X1, Z1], [X1, S - 0.7], FLOOR, 5.3, stone, { ...plain }); f.wall([X1, S - 0.7], [X1, Z1], FLOOR, 5.3, stone, plain); f.cap([[W, Z1], [X1, Z1], [X1, S], [W, S]], 5.2, bronze, { up: false, flags: F.PLAIN });
    lights(f.at(W + 2.4, Z1), 0, SILL, 1.95, 2); f.at(X1, Z1 + 2, -90).open(0, FLOOR, 0, 1.5, 2.75, oak, { rise: 0.75, m: 0.3, proud: 0.05 }); n.box(W + 2.2, Z1 + 2.2, 0.2, 0.2, 4.2, 4.5, lamp, { flags: F.GLOW });
    f.box(W + ARCH / 2, S - ARCH / 2, ARCH, ARCH, LOW, FLOOR, smooth, { ...plain, roof: pale });
    for (const [o, y] of [[0.35, 1.2], [0.7, 1.05]]) f.box(W + ARCH / 2 - o / 2, S - ARCH / 2 + o / 2, ARCH + o, ARCH + o, 0, y, smooth, { ...plain, roof: pale });
    // ivy on the north wall
    { const m = 30, bump = (i, q) => 0.5 + 0.5 * Math.sin(i * 1.3 + q * 6) * Math.cos(i * 0.5 - q * 8), top = t => (4 + 0.3 * Math.sin(t * 9) + 0.16 * Math.sin(t * 25 + 1)) * (1 - Math.abs(2 * t - 0.9) ** 3 * 0.5), row = q => Array.from({ length: m + 1 }, (_, i) => { const t = i / m, e = Math.min(1, i / 2, (m - i) / 2, q * 5, (1 - q) * 6); return [5.1 + 6.1 * t, 0.2 + (top(t) - 0.2) * q, 0.02 + e * (0.06 + 0.16 * bump(i, q))]; }); north.near.sheet([1, 0.9, 0.72, 0.54, 0.36, 0.18, 0].map(row), ivy, { flags: F.TRIM | F.ROUND, out: [0, 0, 1] }); }
  }

  // ================================================================ the wing of 2006
  function wing() {
    const X0 = -6.8, X1 = 13.3, Z0 = -14.5, Z1 = -2.9, BASE = FLOOR - 0.1, ROOF = 5.35;
    // brick over a brownstone foot, a parapet round a flat roof; pale stone courses
    const block = (ring, top, skip = []) => { const no = i => skip.includes(i) ? false : null; f.prism(ring, LOW, BASE, stone, { ...plain, top: false, sides: no }); f.prism(ring, BASE, top, brick, { ...plain, top: false, under: false, sides: no }); f.cap(ring, top - 0.5, deck); f.parapet(ring, top - 0.5, 0.5, brick, { th: 0.3 }); n.band(ring, top - 0.06, 0.12, 0.07, bronze); for (const y of [BASE, 2.7, 4.2]) n.band(ring, y, 0.09, 0.04, smooth); };
    block([[X0, Z0], [X1, Z0], [X1, 0.7], [8.4, 0.7], [8.4, Z1], [X0, Z1]], BRICK); block([[-2.7, -17.5], [8.2, -17.5], [8.2, Z0], [-2.7, Z0]], 5.2, []);
    side([8.2, -17.5], [-2.7, -17.5]).open(4.6, 2, 0, 4.2, 2.6, cedar, { m: 0.12, proud: 0.08 }); side([-2.7, -17.5], [-2.7, Z0]).open(1.75, FLOOR, 0, 2, 3.2, cedar, { m: 0.12, proud: 0.08 }); // the reading room's windows to the north
    // the entrance: tall windows in cedar, a strip of small ones above, copper over all, the doors under a flat canopy
    const g = side([X0, Z0], [X0, -5.7]), q = g.near, H = 4.25;
    g.box(5, 0.03, 7.6, 0.06, DOOR, 5, cedar, plain); for (const x of [2.1, 3.75, 5.4]) g.open(x, DOOR + 0.12, 0.06, 1.5, H - DOOR - 0.22, cedar, { m: 0.05, proud: 0.03 }); for (let i = 0; i < 5; i++) g.open(1.95 + i * 1.5, H + 0.2, 0.06, 1.36, 0.46, cedar, { m: 0.05, proud: 0.03 });
    g.box(5, 0.09, 7.6, 0.18, 5, BRICK + 0.04, bronze, plain); q.box(5, 0.08, 7.6, 0.16, H - 0.06, H + 0.12, bronze, TR);
    for (const x of [7, 7.85]) { g.open(x, DOOR, 0.06, 0.8, 2.3, door, { m: 0.04, proud: 0.04 }); for (const y of [1.15, 1.75]) for (const t of [-0.17, 0.17]) q.face([[x + t - 0.1, DOOR + y, 0.12], [x + t + 0.1, DOOR + y, 0.12], [x + t + 0.1, DOOR + y + 0.4, 0.12], [x + t - 0.1, DOOR + y + 0.4, 0.12]], iron, { ...TR, out: [0, 0, 1] }); } g.open(6.37, DOOR, 0.06, 0.3, 2.6, cedar, { m: 0.04, proud: 0.03 }); g.open(8.5, DOOR, 0.06, 0.3, 2.6, cedar, { m: 0.04, proud: 0.03 });
    g.box(7.1, 0.85, 4, 1.7, H - 0.02, H + 0.26, bronze, plain); n.cyl(X0 - 1.5, -8.9, 0.05, DOOR, H, bronze, { n: 8, cap: false });
    // the lantern where it meets the old hall: brick below, a band of glass under a flat roof
    const R = [[X0, -5.7], [-2, -5.7], [-2, N], [X0, N]]; f.prism(R, LOW, 6.2, brick, { ...plain, top: false }); f.prism(R, 6.2, 7.85, cedar, { ...plain, top: false }); f.box(-4.4, -3.2, 5.7, 5.9, 7.85, 8.15, bronze, plain);
    for (const [a, b, L] of [[[X0, -5.7], [X0, N], 5.2], [[-2, -5.7], [X0, -5.7], 4.8], [[-2, N], [-2, -5.7], 5.2]]) { const h = side(a, b); for (let i = 0; i < 4; i++) h.open((i + 0.5) * L / 4, 6.35, 0, L / 4 - 0.24, 1.4, cedar, { m: 0.05, proud: 0.03 }); }
    // the front to the sunken court: glass between brick piers over a terrace of brownstone, more glass and doors below
    const c = side([-2, Z1], [8.4, Z1]), D = 4.9;
    for (const [x0, x1] of [[0.05, 1.27], [1.82, 5.2], [5.75, 9.17], [9.72, 10.35]]) c.open((x0 + x1) / 2, FLOOR + 0.05, 0, x1 - x0, 3.25, cedar, { m: 0.04, proud: 0.04 }); for (const x of [1.54, 5.47, 9.44]) c.box(x, 0.12, 0.55, 0.24, FLOOR, BRICK + 0.25, brick, { ...plain, roof: smooth });
    c.near.box(5.2, 0.45, 10.4, 0.9, 4.72, 4.8, bronze, TR);
    const t = c.at(0, D); c.box(5.3, D / 2, 10.2, D, LOW, FLOOR - 0.05, stone, { ...plain, roof: deck }); course(t.near, 0.2, 10.4, FLOOR - 0.2, 0.2, 0.1);
    for (const x of [0.6, 3.9, 7.2, 10.1]) t.box(x, 0, 0.62, 0.5, LOW, FLOOR + 0.35, stone, { ...plain, roof: smooth }); for (const x of [2.25, 5.55, 8.65]) { for (const s of [-1, 1]) t.open(x + s * 0.92, -2.15, 0, 0.9, 2.35, cedar, { m: 0.04, proud: 0.03 }); t.open(x, -2.15, 0, 0.88, 2.35, door, { m: 0.04, proud: 0.04 }); }
    for (const [x0, x1] of [[0.9, 3.6], [4.2, 6.9], [7.5, 9.8]]) fence(t.near, x0, x1, -0.12, FLOOR - 0.02, iron);
  }

  // an iron railing along x
  function fence(g, x0, x1, z, y, s, gap = 0.16) { const m = Math.round((x1 - x0) / gap); for (const h of [0.12, 0.98]) g.box((x0 + x1) / 2, z, x1 - x0, 0.04, y + h, y + h + 0.045, s, TR); for (let i = 0; i <= m; i++) g.box(x0 + (x1 - x0) * i / m, z, 0.03, 0.03, y, y + 1, s, { ...TR, top: false }); }

  // ================================================================ steps to the door, and the low wall along Trumbull Street
  function grounds() {
    f.box(-8.8, -8.7, 4, 5.8, LOW, DOOR, smooth, { ...plain, roof: pale }); f.at(-10.8, -8.7, -90, 0.4).steps(0, 0, 5.8, 5, pale, { rise: 0.183, run: 0.36 });
    for (const z of [-11.75, -5.65]) { f.box(-10.75, z, 3.9, 0.34, LOW, 0.98, stone, { ...plain, roof: smooth }); f.box(-9.6, z, 1.9, 0.34, 0.98, DOOR + 0.06, stone, { ...plain, roof: smooth }); }
    for (const z of [-11.5, -5.9]) { const g = n.at(-10.8, z, -90); for (const h of [0.5, 0.95]) for (const t of [-1, 1]) g.face([[0, DOOR + h, 0], [0, DOOR + h + 0.05, 0], [0, 0.6 + h, 1.8], [0, 0.55 + h, 1.8]], rail, { ...TR, out: [t, 0, 0] }); for (const d of [0, 1.8]) g.box(0, d, 0.05, 0.05, d ? 0.4 : DOOR, (d ? 0.6 : DOOR) + 0.98, rail, TR); }
    f.pave([[-20, -14], [-10.8, -14], [-10.8, -4.6], [-20, -4.6]], '#c3bcb2'); f.pave([[1, 4], [7, 4], [7, 13], [1, 13]], '#c3bcb2'); // the forecourt; the middle of the sunken court
    f.box(0.2, 19.2, 17.6, 0.4, LOW, 1.25, stone, { ...plain, top: false }); f.box(0.2, 19.2, 17.7, 0.5, 1.25, 1.4, smooth, TR); fence(n, -1.5, 8.9, 19.2, 1.38, iron);
  }
}
