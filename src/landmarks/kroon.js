// Kroon Hall (Hopkins Architects, 2009), the School of the Environment: a long barn of pale sandstone under one timber vault. Its two
// ends are glass behind a great screen of brown louvres; the long walls have narrow windows between stone fins, two round stair drums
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
  const stone = S({ wall: '#c2b6a0' }), pale = S({ wall: '#cdc5b6', trim: '#cdc5b6', roof: '#c8c0b0' }), slab = S({ wall: '#b9ae9b', trim: '#b9ae9b', roof: '#bdb29f', mat: 'plain' }), wood = o => S({ mat: 'plain', trim: o.wall, roof: o.wall, ...o });
  const slat = wood({ wall: '#5f4c42' }), rib = wood({ wall: '#8c664c' }), soffit = wood({ wall: '#8f624a' }), boards = wood({ wall: '#9e795a', mat: 'clapboard' }), steel = wood({ wall: '#5b646b' }), eave = wood({ wall: '#474b50' }), metal = S({ wall: '#969fa5', trim: '#7e868b', mat: 'ribs' }), solar = wood({ wall: '#3f4854' }), gate = wood({ wall: '#a8957a', mat: 'ribs' });
  const back = wood({ wall: '#41372f' }), dim = S({ trim: '#3d3833', glass: '#2f3235' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 }), clear = S({ trim: '#6b5a4c', glass: '#6f7f88' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 });
  const glass = S({ trim: '#4a4f52', wall: '#4a4f52' }, { type: 'curtain_wall', w: 1.2, h: 3, sp: 1.2, sill: 0 }), pane = S({ trim: '#57534c' }, { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 0 });
  const bays = Array.from({ length: 17 }, (_, i) => (i - 8) * 3.7), side = (a, b) => f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI);

  // --- the long walls. A row of deep openings between two heights: [from, to] along the wall; fins: stone uprights standing in each.
  const row = (g, L, y0, y1, holes, { depth = 0.35, fins = 3, fill = null } = {}) => {
    let x = 0; for (const [a, b] of [...holes, [L, L]]) { if (a > x) g.wall([x, 0], [a, 0], y0, y1, stone, plain); x = b; }
    for (const [a, b] of holes) { if (fill) g.wall([a, -depth], [b, -depth], y0, y1, fill, plain); else g.open((a + b) / 2, y0, -depth, b - a, y1 - y0, pane, { m: 0, proud: 0.01 });
      for (const [x, o] of [[a, 1], [b, -1]]) g.face([[x, y0, 0], [x, y0, -depth], [x, y1, -depth], [x, y1, 0]], pale, { out: [o, 0, 0] }); for (const [y, o] of [[y0, 1], [y1, -1]]) g.face([[a, y, 0], [b, y, 0], [b, y, -depth], [a, y, -depth]], pale, { out: [0, o, 0] });
      for (let i = 1; i <= fins; i++) g.near.box(a + (b - a) * i / (fins + 1), -0.16, 0.17, 0.3, y0, y1, pale, { ...plain, top: false, sides: j => j === 2 ? false : null }); } };
  const L = END * 2, at = (c, w = 2.5) => [c + END - w / 2, c + END + w / 2];
  for (const south of [0, 1]) { const g = south ? side([-END, WALL], [END, WALL]) : side([END, -WALL], [-END, -WALL]), low = south ? -0.15 : -1.5, groups = bays.filter(c => Math.abs(Math.abs(c) - 13) > (south ? 2.5 : 3.6)), one = south ? [-14.8, 14.8] : [];
    if (south) { row(g, L, -4.5, low, bays.map(c => at(c, 3)), { depth: 0.7, fins: 0, fill: gate }); g.near.box(L / 2, 0, L, 0.12, low - 0.05, low + 0.2, pale, { flags: F.TRIM }); }
    let y = low; for (const [a, b] of [[1.5, 3.4], [4.9, 6.9]]) { g.wall([0, 0], [L, 0], y, a, stone, plain); row(g, L, a, b, [...groups.map(c => at(c)), ...one.map(c => at(c, 1.05))].sort((p, q) => p[0] - q[0]).filter(h => h[1] - h[0] > 2), { }); y = b; for (const c of one) g.open(c + END, a - 0.15, 0, 1.05, 2.3, pane, { m: 0.1, proud: 0.07 }); }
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
    for (let y = 3.62; y < 16.1; y += 0.44) if (y < 7.75 || y > 10) { const w = Math.min(across(y + 0.17), PIER) - 0.02; g.near.box(0, D - 0.08, w * 2, 0.16, y, y + 0.17, slat, { ...plain, roof: slat, sides: j => j ? false : null }); g.near.cap(rect(0, D - 0.08, w * 2, 0.16), y, slat, { up: false }); }
    g.box(0, D + 0.15, PIER * 2, 0.9, 3.12, 3.36, steel, { ...plain, roof: steel }); g.cap(rect(0, D + 0.15, PIER * 2, 0.9), 3.12, steel, { up: false });
    g.wall([-PIER, D - 0.4], [PIER, D - 0.4], -1.5, 3.2, boards, plain); g.box(0, D - 0.32, 4.7, 0.2, -1.5, 3.12, steel, { ...plain, top: false }); for (const x of [-1.72, -0.58, 0.58, 1.72]) g.open(x, 0.68, D - 0.22, 1.05, 2.35, pane, { m: 0.05, proud: 0.05 }); for (const x of [-0.12, 0.12]) g.near.box(x, D - 0.1, 0.04, 0.07, 1.5, 2.1, pale, { flags: F.TRIM }); // timber below, glass doors in the middle
    g.box(0, D + 0.6, PIER * 2, 2.6, -4.5, 0.62, slab, { ...plain, roof: slab }); if (t < 0) for (let i = 0; i < 4; i++) g.box(0.2, 34.3 + i * 0.2, 15.6 - i, 2.6 + i * 0.4, -4.5, 0.62 - i * 0.16, slab, { ...plain, roof: slab }); } // (the forecourt on Prospect Street, down to the paving)

  // the sandstone terrace walls on Prospect Street, with pale copings: [from, to, top at either end]
  for (const [a, b, h0, h1] of [[[-33.4, 8.3], [-46, 7], 1.45, 1.2], [[-46, 7], [-53.6, 6], 1.2, -0.65], [[-53.6, 6], [-55, 5.8], -0.65, -0.65], [[-54, 3.2], [-52.6, -5.4], 0.6, 0.6], [[-54, 3.2], [-47.6, 2.4], 0.6, 0.85], [[-47.6, 2.4], [-46.4, -5.4], 1.4, 1.4], [[-52.6, -5.4], [-46.4, -5.4], 0.6, 0.6]]) {
    const g = side(a, b), n = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [z, u, v] of [[0.24, 0, n], [-0.24, n, 0]]) g.wall([u, z], [v, z], -4.5, u ? [h1, h0] : [h0, h1], stone, plain); for (const [x, h] of [[0, h0], [n, h1]]) g.box(x, 0, 0.62, 0.62, -4.5, h + 0.14, pale, { ...plain, roof: pale });
    for (const t of [-1, 1]) { g.face([[0, h0 - 0.03, t * 0.31], [n, h1 - 0.03, t * 0.31], [n, h1 + 0.13, t * 0.31], [0, h0 + 0.13, t * 0.31]], pale, { out: [0, 0, t] }); g.near.face([[0, h0 - 0.03, t * 0.31], [n, h1 - 0.03, t * 0.31], [n, h1 - 0.03, t * 0.2], [0, h0 - 0.03, t * 0.2]], pale, { out: [0, -1, 0] }); } g.face([[0, h0 + 0.13, 0.31], [n, h1 + 0.13, 0.31], [n, h1 + 0.13, -0.31], [0, h0 + 0.13, -0.31]], pale, { out: [0, 1, 0] }); }
  f.cap([[-54, 3.2], [-47.6, 2.4], [-46.4, -5.4], [-52.6, -5.4]], 0.3, wood({ wall: '#8d7863' })); // a planting bed between them
  // the flight of steps between the walls, from the pavement up to the level forecourt
  const foot = (x, t) => t ? 6 + (x + 53.6) * 0.132 : 3.2 - (x + 54) * 0.125; for (let i = 0; i < 12; i++) { const a = -55.05 + i * 0.45, b = a + 0.46; f.prism([[a, foot(a, 1)], [b, foot(b, 1)], [b, foot(b, 0)], [a, foot(a, 0)]], -3, -1.9 + i * 0.165, pale, { ...plain, sides: j => j === 3 || (j === 2 && i < 3) ? null : false }); }
  f.cap([[-49.8, 6.5], [-46, 7], [-35.5, 8.08], [-35.5, 5.7], [-38.5, 5], [-41, 4.6], [-43, 2.95], [-44.6, 1.7], [-47.4, 1.7], [-47.6, 2.4], [-49.8, 2.67]], -0.085, pale); f.pave([[-60, 2.9], [-60, 6], [-54.4, 6], [-54.4, 2.9]]);
}
