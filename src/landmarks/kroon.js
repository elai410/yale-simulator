// Kroon Hall (Hopkins Architects, 2009), the School of the Environment: a long barn of pale sandstone under one timber vault. Its two
// ends are glass behind a great screen of brown louvres; the long walls have windows of three narrow lights, two round stair drums
// on the north, a lower storey opening on the south, and the southern half of the roof is covered with solar panels. The scan lost
// half of the vault, so the whole house is made here.
import { rect } from '../landmark-kit.js';

export const name = 'Kroon Hall', replaces = ['w217341970'];
const END = 33.3, WALL = 7.95, PIER = 7.1, EAVE = 9.85, STONE = 8.6; // half length, half width, inner face of the end piers; heights of the eaves and the stone walls
const VAULT = [[0, 17.2], [1.8, 16.97], [3.5, 16.2], [5, 15.05], [6.2, 13.75], [7.1, 12.5], [7.8, 11.3], [8.2, 10.3]]; // half the vault's section: [out from the ridge, height]
const inset = d => VAULT.map((p, i) => { const a = VAULT[Math.max(0, i - 1)], b = VAULT[Math.min(VAULT.length - 1, i + 1)], x = i ? b[0] - a[0] : 1, y = i ? b[1] - a[1] : 0, L = Math.hypot(x, y); return [p[0] + y / L * d, p[1] - x / L * d]; }); // the same curve, d further in
const whole = c => [...c.slice(1).reverse().map(([x, y]) => [-x, y]), ...c], INNER = inset(0.95);
const level = (c, x) => { x = Math.abs(x); for (let i = 1; i < c.length; i++) { const [a, p] = c[i - 1], [b, q] = c[i]; if (x <= b) return p + (q - p) * (x - a) / (b - a); } return c.at(-1)[1]; }, under = x => level(INNER, x); // how high a curve is at x from the middle; the louvred gable reaches up to INNER
const across = y => { for (let i = 1; i < INNER.length; i++) { const [a, p] = INNER[i - 1], [b, q] = INNER[i]; if (y >= q) return y >= p ? a : a + (b - a) * (p - y) / (p - q); } return PIER; }; // and half its width at a height

export function build(k) {
  k.home(339.6, -698.5); const f = k.at(339.58, -698.54, -14.35, 6.5), F = k.F, plain = { plain: true }, S = (o, win = { type: 'none' }) => k.style('sandstone', { base: null, door: 0, eave: 0, glass: '#34393d', ...o, win }); // +x runs east, +z faces Osborn
  const stone = S({ wall: '#cbb998' }), pale = S({ wall: '#d9cdb4', trim: '#d9cdb4', roof: '#d3c8b1' }), slab = S({ wall: '#b9ae9b', trim: '#b9ae9b', roof: '#bdb29f', mat: 'plain' }), wood = o => S({ mat: 'plain', trim: o.wall, roof: o.wall, ...o });
  const slat = wood({ wall: '#7d583f' }), rib = wood({ wall: '#a4673f' }), soffit = wood({ wall: '#b57544' }), boards = wood({ wall: '#bd8149', mat: 'clapboard' }), steel = wood({ wall: '#5b646b' }), eave = wood({ wall: '#474b50' }), metal = S({ wall: '#969fa5', trim: '#7e868b', mat: 'ribs' }), solar = wood({ wall: '#3f4854' }), gate = wood({ wall: '#b08254', mat: 'ribs' });
  const panel = S({ trim: '#57534c', glass: '#262c33' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 }), back = wood({ wall: '#41372f' }), dim = S({ trim: '#3d3833', glass: '#2f3235' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 }), clear = S({ trim: '#6b5a4c', glass: '#6f7f88' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 });
  const glass = S({ trim: '#4a4f52', wall: '#4a4f52' }, { type: 'curtain_wall', w: 1.2, h: 3, sp: 1.2, sill: 0 }), pane = S({ trim: '#57534c' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 });
  const bays = Array.from({ length: 17 }, (_, i) => (i - 8) * 3.7), lights = Array.from({ length: 18 }, (_, i) => (i - 8.5) * 3.7), side = (a, b) => f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);

  // --- the long walls. A row of deep openings between two heights: [from, to] along the wall; fins: stone uprights standing in each.
  const row = (g, L, y0, y1, holes, { depth = 0.35, fins = 2, fill = null, face = stone } = {}) => {
    let x = 0; for (const [a, b] of [...holes, [L, L]]) { if (a > x) g.wall([x, 0], [a, 0], y0, y1, face, plain); x = b; }
    for (const [a, b] of holes) { if (fill) g.wall([a, -depth], [b, -depth], y0, y1, fill, plain); else g.open((a + b) / 2, y0, -depth, b - a, y1 - y0, pane, { m: 0, proud: 0.01 });
      for (const [x, o] of [[a, 1], [b, -1]]) g.face([[x, y0, 0], [x, y0, -depth], [x, y1, -depth], [x, y1, 0]], pale, { out: [o, 0, 0] }); for (const [y, o] of [[y0, 1], [y1, -1]]) g.face([[a, y, 0], [b, y, 0], [b, y, -depth], [a, y, -depth]], pale, { out: [0, o, 0] });
      for (let i = 1; i <= fins && b - a > 1; i++) g.near.box(a + (b - a) * i / (fins + 1), -0.16, 0.17, 0.3, y0, y1, pale, { ...plain, top: false, sides: j => j === 2 ? false : null }); } };
  const L = END * 2, at = (c, w = 2.4) => [c + END - w / 2, c + END + w / 2];
  for (const south of [0, 1]) { const g = south ? side([-END, WALL], [END, WALL]) : side([END, -WALL], [-END, -WALL]), low = south ? -0.15 : -1.5, groups = lights.filter(c => Math.abs(Math.abs(c) - (south ? 14.8 : 13)) > 3.6), solar = south ? [-14.8, 14.8] : [], slots = solar.flatMap(c => [c - 2.75, c + 2.75]), holes = w => [...groups.map(c => at(c, 2.4 + w)), ...slots.map(c => at(c, 0.6 + w))].sort((p, q) => p[0] - q[0]); // on the south two dark panels heat water, a narrow light at either side
    if (south) { row(g, L, -4.5, low, [...holes(0.2), ...solar.map(c => at(c, 2.6))].sort((p, q) => p[0] - q[0]), { depth: 0.9, fins: 0, fill: gate, face: pale }); for (const c of [-29.6, -18.5, -11.1, 0, 11.1, 18.5, 29.6]) g.near.box(c + END, 0.07, 0.13, 0.13, low, STONE - 0.2, steel, { ...plain, top: false }); g.near.box(L / 2, 0, L, 0.12, low - 0.05, low + 0.2, pale, { flags: F.TRIM }); }
    let y = low; for (const [a, b] of [[1.5, 3.4], [4.9, 6.9]]) { g.wall([0, 0], [L, 0], y, a, stone, plain); row(g, L, a, b, holes(0)); y = b; for (const c of solar) g.open(c + END, a - 0.15, 0, 2.3, 2.3, panel, { m: 0.1, proud: 0.07 }); }
    g.wall([0, 0], [L, 0], y, STONE, stone, plain); g.near.box(L / 2, -0.1, L, 0.32, STONE - 0.2, STONE + 0.04, pale, { ...plain, roof: pale }); g.wall([0, -0.45], [L, -0.45], STONE, EAVE, glass); // the clerestory, timber posts, and the broad dark eaves
    for (const c of [-31.5, ...bays, 31.5]) for (const t of [-0.62, 0.62]) g.near.box(c + END + t, -0.28, 0.16, 0.3, STONE, EAVE, rib, { ...plain, top: false, sides: j => j === 2 ? false : null }); g.box(L / 2, 0.45, L + 0.4, 1.7, EAVE, EAVE + 0.17, eave, { ...plain, roof: metal }); g.cap(rect(L / 2, 0.45, L + 0.4, 1.7), EAVE, eave, { up: false });
    for (const c of bays) g.near.box(c + END + 1.85, 0.42, 0.14, 1.5, EAVE - 0.2, EAVE, eave, { ...plain, top: false }); }
  for (const x of [-13, 13]) { f.lathe(x, -WALL, [[2.4, -1.5], [2.4, STONE - 0.2]], stone, { n: 12, from: 90, to: 270 }); f.lathe(x, -WALL, [[2.5, STONE - 0.2], [2.5, STONE + 0.12], [0, STONE + 0.12]], pale, { n: 12, from: 90, to: 270 }); }

  // --- the vault: seamed metal, the panels on its sunny side, and at each end a thick lip of timber
  const V = whole(VAULT), q = f.part, n0 = q.n; f.sheet([-END, 0, END].map(x => V.map(([z, y]) => [x, y, z])), metal, { flags: F.PLAIN | F.ROUND }); for (let i = 0; i < 3 * V.length; i++) q.W[(n0 + i) * 4] = (Math.floor(i / V.length) - 1) * END * 45 / 0.6;
  const lift = inset(-0.14).slice(1, 7), strip = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]; f.sheet([-END + 1.2, END - 1.2].map(x => lift.map(([z, y]) => [x, y, z])), solar, { flags: F.PLAIN | F.ROUND, out: [0, 1, 1] });
  for (const [i, j] of strip.slice(1)) { const [z, y] = lift[i]; f.near.box(0, z, L - 2.4, 0.07, y - 0.02, y + 0.05, metal, { ...plain, top: true }); } for (let x = -END + 1.2; x < END; x += 3.09) for (const [i, j] of strip) { const [a, p] = lift[i], [b, r] = lift[j]; f.near.face([[x - 0.05, p + 0.05, a + 0.02], [x + 0.05, p + 0.05, a + 0.02], [x + 0.05, r + 0.05, b + 0.02], [x - 0.05, r + 0.05, b + 0.02]], metal, { out: [0, 1, 1] }); }

  for (const t of [-1, 1]) { const g = f.at(0, 0, t * 90), A = inset(0.32), B = inset(0.9), C = inset(1.2), D = 31.9; // a gable, seen from outside: x to the right, z outward
    const lip = (a, z0, b, z1, s, out) => { const P = whole(a), Q = whole(b); for (let i = 0; i + 1 < P.length; i++) g.face([[P[i][0], P[i][1], z0], [P[i + 1][0], P[i + 1][1], z0], [Q[i + 1][0], Q[i + 1][1], z1], [Q[i][0], Q[i][1], z1]], s, { flags: F.TRIM, out }); };
    lip(VAULT, END, A, END, metal, [0, 0, 1]); g.sheet([whole(A).map(([x, y]) => [x, y, END]), whole(B).map(([x, y]) => [x, y, D + 0.2])], soffit, { flags: F.PLAIN | F.ROUND, out: [0, -1, 1] }); lip(B, D + 0.2, C, D + 0.2, rib, [0, 0, 1]);
    for (const s of [-1, 1]) { g.wall(s < 0 ? [-WALL, END - 0.1] : [PIER, END - 0.1], s < 0 ? [-PIER, END - 0.1] : [WALL, END - 0.1], -4.5, STONE + 0.15, pale, plain); g.wall(s < 0 ? [-PIER, END - 0.1] : [PIER, D - 0.5], s < 0 ? [-PIER, D - 0.5] : [PIER, END - 0.1], -4.5, STONE + 0.15, pale, plain); g.cap(rect(s * (WALL + PIER) / 2, END - 0.9, WALL - PIER, 1.6), STONE + 0.15, pale);
      g.box(s * 7.5, END - 0.75, 0.62, 0.75, STONE + 0.1, 10.5, rib, { ...plain, top: false }); g.face([[s * WALL, 10.45, END], [s * WALL, 10.45, -1], [s * B.at(-1)[0], B.at(-1)[1], -1], [s * B.at(-1)[0], B.at(-1)[1], END]], soffit, { out: [0, -1, 0] }); }
    const X = Array.from({ length: 13 }, (_, i) => -PIER + i * PIER / 6), lid = x => level(VAULT, x) - 0.12, fill = VAULT.slice(0, 6).map(([x]) => x); [...fill.slice(1).reverse().map(x => -x), ...fill].forEach((x, i, a) => i && g.wall([a[i - 1], D - 0.35], [x, D - 0.35], 3.2, [lid(a[i - 1]), lid(x)], back, plain));
    for (let i = 0; i < 12; i++) { const c = (X[i] + X[i + 1]) / 2, top = Math.min(under(X[i]), under(X[i + 1])) - 0.05; g.open(c, 3.4, D - 0.35, 1.06, 4.4, dim, { m: 0, proud: 0.05 }); g.open(c, 7.92, D - 0.35, 1.06, 2.02, clear, { m: 0, proud: 0.05 }); if (top > 10.8) g.open(c, 10.05, D - 0.35, 1.06, top - 10.05, dim, { m: 0, proud: 0.05 }); } // glass behind the louvres, and a band of it left clear
    X.forEach((x, i) => g.box(x + (i ? i < 12 ? 0 : -0.1 : 0.1), D + 0.1, 0.15, 0.24, 3.3, under(x) + 0.1, rib, { ...plain, top: false, sides: j => j === 2 ? false : null }));
    for (let y = 3.62; y < 16.1; y += 0.37) if (y < 7.72 || y > 10) { const w = Math.min(across(y + 0.15), PIER) - 0.02; g.near.box(0, D - 0.08, w * 2, 0.16, y, y + 0.15, slat, { ...plain, roof: slat, sides: j => j ? false : null }); g.near.cap(rect(0, D - 0.08, w * 2, 0.16), y, slat, { up: false }); }
    g.box(0, D + 0.15, PIER * 2, 0.9, 3.12, 3.36, steel, { ...plain, roof: steel }); g.cap(rect(0, D + 0.15, PIER * 2, 0.9), 3.12, steel, { up: false });
    g.wall([-PIER, D - 0.4], [PIER, D - 0.4], -1.5, 3.2, boards, plain); g.box(0, D - 0.32, 4.7, 0.2, -1.5, 3.12, steel, { ...plain, top: false }); for (const x of [-1.72, -0.58, 0.58, 1.72]) g.open(x, 0.68, D - 0.22, 1.05, 2.35, pane, { m: 0.05, proud: 0.05 }); for (const x of [-0.12, 0.12]) g.near.box(x, D - 0.1, 0.04, 0.07, 1.5, 2.1, pale, { flags: F.TRIM }); // timber below, glass doors in the middle
    g.box(0, D + 0.6, PIER * 2, 2.6, -4.5, 0.62, slab, { ...plain, roof: slab }); if (t < 0) for (let i = 0; i < 4; i++) g.box(0.2, 34.3 + i * 0.2, 15.6 - i, 2.6 + i * 0.4, -4.5, 0.62 - i * 0.16, slab, { ...plain, roof: slab }); } // (the forecourt on Prospect Street, down to the paving)

  // --- the grounds, laid out from the state's aerial photo of March 2023: sandstone walls with pale copings: [from, to, top at either end]
  const wall = (a, b, h0, h1 = h0) => {
    const g = side(a, b), n = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [z, u, v] of [[0.24, 0, n], [-0.24, n, 0]]) g.wall([u, z], [v, z], -4.5, u ? [h1, h0] : [h0, h1], stone, plain); for (const [x, h] of [[0, h0], [n, h1]]) g.box(x, 0, 0.62, 0.62, -4.5, h + 0.14, pale, { ...plain, roof: pale });
    for (const t of [-1, 1]) { g.face([[0, h0 - 0.03, t * 0.31], [n, h1 - 0.03, t * 0.31], [n, h1 + 0.13, t * 0.31], [0, h0 + 0.13, t * 0.31]], pale, { out: [0, 0, t] }); g.near.face([[0, h0 - 0.03, t * 0.31], [n, h1 - 0.03, t * 0.31], [n, h1 - 0.03, t * 0.2], [0, h0 - 0.03, t * 0.2]], pale, { out: [0, -1, 0] }); } g.face([[0, h0 + 0.13, 0.31], [n, h1 + 0.13, 0.31], [n, h1 + 0.13, -0.31], [0, h0 + 0.13, -0.31]], pale, { out: [0, 1, 0] }); };
  const run = (h, ...P) => P.slice(1).forEach((p, i) => wall(P[i], p, h)), soil = wood({ wall: '#6f5a48' }), grey = wood({ wall: '#8b979c' }), dish = S({ mat: 'plain', wall: '#ccd2c6', trim: '#ccd2c6', doorCol: '#ffe9b8' });
  const rail = (a, b, h0, h1) => { const g = side(a, b).near, n = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(n / 1.8)), y = u => h0 + (h1 - h0) * u / n; for (let i = 0; i <= m; i++) { const u = n * i / m; g.box(u, 0, 0.05, 0.05, y(u), y(u) + 0.92, grey, { ...plain, top: false }); } for (const z of [-1, 1]) g.face([[0, h0 + 0.9, z * 0.03], [n, h1 + 0.9, z * 0.03], [n, h1 + 0.96, z * 0.03], [0, h0 + 0.96, z * 0.03]], grey, { out: [0, 0, z] }); g.face([[0, h0 + 0.96, -0.03], [n, h1 + 0.96, -0.03], [n, h1 + 0.96, 0.03], [0, h0 + 0.96, 0.03]], grey, { out: [0, 1, 0] }); };
  const lamp = (x, z, y) => { const g = f.at(x, z, 0, y).near; g.lathe(0, 0, [[0.08, -0.6], [0.05, 4.7]], grey, { n: 6 }); g.lathe(0, 0, [[0.09, 4.62], [0.62, 4.95]], dish, { n: 12, flags: F.GLOW }); g.lathe(0, 0, [[0.62, 4.95], [0.64, 5], [0, 5.08]], dish, { n: 12 }); }; // the tall lamps with a dish for a shade
  const flight = (x, z, deg, w, n, y, rise, run) => f.at(x, z, deg, y - n * rise).steps(0, 0, w, n, pale, { rise, run }); // from its top edge down

  // Prospect Street: two angled planters round the forecourt, a small one by the house, and the steps up between two walls
  wall([-53.2, -8], [-53.2, 5.6], 0.4); wall([-53.2, -8], [-46, -8], 0.4, 0.9); run(0.9, [-46, -8], [-46, -4.7], [-50, -4.7], [-50, 5.6]); wall([-53.2, 5.6], [-42.3, 5.6], 0.4, 1.1);
  run(1.1, [-42.9, -8], [-37.2, -8], [-37.2, -2.3], [-39.3, -2.3], [-39.3, -5], [-42.9, -5], [-42.9, -8]); run(0.95, [-39.4, 7.7], [-39.4, 2.9], [-37.3, 2.9], [-37.3, 7.7]);
  wall([-55, 8], [-53.6, 8], -0.9); wall([-53.6, 8], [-44.5, 8], -0.9, 1.15); wall([-44.5, 8], [-33.4, 8], 1.15, 1.3);
  for (const [r, y] of [[[[-53.2, -8], [-46, -8], [-46, -4.7], [-50, -4.7], [-50, 5.6], [-53.2, 5.6]], 0.1], [[[-42.9, -8], [-37.2, -8], [-37.2, -2.3], [-39.3, -2.3], [-39.3, -5], [-42.9, -5]], 0.75], [rect(-38.35, 5.3, 2.1, 4.8), 0.6]]) f.cap(r, y, soil);
  f.pave([[-60, 5.8], [-60, 8.2], [-53.4, 8.2], [-53.4, 5.8]]); flight(-44.5, 6.8, -90, 2.2, 13, 0.02, 0.15, 0.68); f.face([[-44.6, 0.02, 7.8], [-34.4, 0.34, 7.8], [-34.4, 0.34, 2.4], [-44.6, 0.02, 2.4]], pale, { out: [0, 1, 0] }); rail([-53.3, 5.98], [-44.6, 5.98], -1.9, 0.02);
  for (const [x, z, y] of [[-52, -2.8, 0.1], [-52, 4.4, 0.1], [-38.3, -3, 0.75], [-38.4, 4.1, 0.6], [-18, -15.5, 0.5], [-11.3, -15.5, 0.6], [10, -15.5, 0.5]]) lamp(x, z, y);

  // Sachem's Wood: the terrace's walls with the way in between them, the steps down to the lower court, and the pond that cleans the rain
  wall([41.7, -8.3], [41.7, -1.7], 1.1); wall([41.7, 0.8], [41.7, 8], 1.1); wall([33.3, 7.9], [39.2, 7.9], 1.5); wall([33.4, 10], [41.6, 10], -2.1, 1.05); wall([41.6, 10], [41.6, 35.6], 1.05, -2); run(-2.25, [41.6, 35.6], [33.4, 35.6], [33.4, 10]);
  flight(40.3, 9, -90, 1.7, 19, 0.36, 0.151, 0.385); rail([33.2, 9.6], [40.3, 9.6], -2.4, 0.36);
  f.cap(rect(37.5, 22.8, 8.2, 25.6), -2.5, wood({ wall: '#4d5c58' })); const reeds = ['#7d8a4c', '#93955a', '#6a7d48'].map(c => wood({ wall: c }));
  for (let i = 0; i < 110; i++) { const x = 34.4 + (i * 0.618034 % 1) * 6.2, z = 11.1 + (i + 0.5) / 110 * 23.4, h = 0.55 + (i * 0.381966 % 1) * 0.7; // tufts of five bent blades
    for (let j = 0; j < 5; j++) { const v = (i * 1.7 + j * 1.2566), c = Math.cos(v), s = Math.sin(v), B = [[x - s * 0.13, -2.55, z + c * 0.13], [x + s * 0.13, -2.55, z - c * 0.13], [x + c * h * 0.55, -2.5 + h * (0.75 + j % 3 * 0.12), z + s * h * 0.55]]; for (const o of [1, -1]) f.near.face(B, reeds[(i + j) % 3], { out: [c * o, -0.6 * o, s * o] }); } }

  // the lower court's corner towards Osborn: steps through the planted bank, its low walls, and the glass roofs over the bicycles
  flight(-15.4, 38.1, -45, 3, 14, -2.84, 0.155, 0.45); { const c = Math.SQRT1_2, P = (u, v) => [-15.4 - c * u - c * v, 38.1 + c * u - c * v]; for (const v of [-1.72, 1.72]) { wall(P(0, v), P(6.3, v), -2.6, -4.8); rail(P(6.2, v * 0.81), P(0, v * 0.81), -5, -2.84); } }
  wall([-33.4, 15.9], [-21, 15.9], -3.3, -2.3); wall([-28.8, 15.9], [-28.8, 28.4], -4.1); for (let i = 0; i < 5; i++) { f.near.box(-31.1, 18.6 + i * 2.2, 2.3, 2.05, -2.95, -2.88, grey, { ...plain, roof: grey }); for (const x of [-32.1, -30.1]) f.near.box(x, 17.7 + i * 2.2, 0.07, 0.07, -6.4, -2.95, grey, { ...plain, top: false }); }
}
