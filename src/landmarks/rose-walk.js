// Alexander Walk (Wall Street until 2021) from College Street to York Street, and Rose Walk (High Street) where it crosses it: tan pavers, planted beds
// inside granite kerbs, granite benches, and the bluestone court before the Law School's door. Laid out from the state's aerial photograph of March 2023.
export const name = 'Rose Walk';
const TAN = '#cdbca4', BLUESTONE = '#a3aaab', MULCH = '#7d6353';

// x along the walk towards College Street, z across it towards Sterling. A bed is a strip of [x, its north edge, its south edge]; kerb: which of its sides have one
const BEDS = [
  { p: [[10.4, 43.8, 45.8], [17.4, 44.2, 46.2]], kerb: 'swe', high: true },
  { p: [[-54, 52, 55.4], [-40, 52.6, 56], [-24.5, 53.4, 56.8]], kerb: 'new' },
  { p: [[-55, 43.6, 46.2], [-40, 43.9, 46.8], [-26, 44.2, 47.3]], kerb: 'sew' }, { p: [[-22, 45.1, 47.7], [-8, 45.4, 47.9], [5.4, 45.9, 48.3]], kerb: 'sew' },
  { p: [[-21.5, 54, 57], [-6, 54.6, 57.2]], kerb: 'new' }, { p: [[15.4, 55.6, 58.4], [32, 56.4, 59.2], [48.8, 57.4, 59.8]], kerb: 'new' },
  { p: [[27.9, 43.6, 45.2], [29.6, 43.6, 47.4], [34.8, 43.6, 47.6]], kerb: 'sew', high: true }, { p: [[36.9, 42.8, 51.8], [51.4, 43.5, 52.3], [55.4, 43.7, 48.6]], kerb: 'sew' },
  { p: [[72.4, 51.2, 53.2], [98, 52.3, 54.3], [126, 53.6, 55.7]], kerb: 'sew' }, { p: [[65.2, 60, 63.3], [78.8, 60.2, 63.7]], kerb: 'new' }, { p: [[96.4, 61.2, 65.4], [119.6, 62.4, 66]], kerb: 'new' },
  { p: [[131, 64.4, 69.4], [145, 65, 69.8]], kerb: 'new' }, { p: [[146.4, 54.2, 58.6], [160, 55, 59]], kerb: 'sew' }, { p: [[163, 56.2, 59.2], [181, 56.9, 59.9], [199, 57.6, 60.7]], kerb: 'sew' },
];
const UP = [[-48, 43, 50.4, 55.6], [-48, 47, 63, 66.6], [62, 78, 47.8, 51.8], [93, 103, 47.8, 51.4], [64, 86, 59.4, 62.6]]; // Rose Walk's beds: [from z, to z, from x, to x]

export function build(k) {
  const f = k.at(-62.59, -178.96, -25.48, 1.5), n = f.near, land = (x, z) => { const [a, , b] = f.pt([x, 0, z]); return k.ground(a, b) - 1.5; }, home = (x, z) => { const P = f.pt([x, 0, z]); k.home(P[0], P[2]); };
  const st = (wall, o = {}) => k.style('concrete', { wall, trim: wall, roof: wall, mat: 'plain', base: null, win: { type: 'none' }, ...o }), granite = st('#c3c0b9'), dark = st('#3b3a38');
  const LEAF = ['#688f54', '#5b8249', '#7a9c58'].map(c => st(c)), WHITE = st('#efece0'), YELLOW = st('#e8c24a'), flat = { plain: true }, UPW = [0, 1, 0];
  const lerp = (a, b, t) => a + (b - a) * t; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // ---- the paving, from the survey's walk outwards: pavers first, then what lies in them
  f.pave([[-56, 46], [-26, 47.2], [-26, 43.4], [-22, 43.6], [-22, 47.6], [6, 48.2], [27, 49], [51.5, 52.3], [55.6, 48.4], [55.6, -48], [63, -48], [63, 48], [66, 53], [72, 53.2], [126, 55.6], [146, 58.4], [163, 59], [201, 60.6], [201, 69.4], [163, 68.6], [145, 66], [131, 64.6], [119.6, 64.6], [96, 64.6], [79, 63.8], [79, 60.2], [61.6, 59.4], [59.4, 61.4], [59.4, 90], [58.4, 104], [51.4, 104], [51.8, 60], [48.8, 60], [15.2, 58.6], [-24, 57.4], [-56, 56]], TAN, 'pavers');
  f.pave([[6, 45.4], [27.8, 45.4], [27.8, 47.4], [29.6, 47.7], [35, 47.9], [35, 43], [36.8, 43], [36.8, 51], [27, 50.6], [6, 50]], BLUESTONE, 'slabs'); f.pave([[6.4, 43], [10.4, 43], [10.4, 45.6], [6.4, 45.6]], BLUESTONE, 'slabs');

  const kerb = (a, b, w = 0.16, h = 0.13) => { // a granite kerb on the land from a to b
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 7)), nx = (a[1] - b[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2, at = i => { const x = lerp(a[0], b[0], i / m), z = lerp(a[1], b[1], i / m); return [x, land(x, z), z]; };
    for (let i = 0; i < m; i++) { const [p, q] = [at(i), at(i + 1)], v = ([x, y, z], s, u) => [x + s * nx, y + u, z + s * nz]; n.face([v(p, -1, h), v(q, -1, h), v(q, 1, h), v(p, 1, h)], granite, { out: UPW }); for (const s of [-1, 1]) n.face([v(p, s, -0.2), v(q, s, -0.2), v(q, s, h), v(p, s, h)], granite, { out: [s * nx, 0, s * nz] }); }
  };
  const shrub = (x, z, r, h, s) => n.lathe(x, z, [[r * 0.9, land(x, z) - 0.1], [r, land(x, z) + h * 0.5], [r * 0.6, land(x, z) + h * 0.92], [0, land(x, z) + h]], s, { ...flat, n: h < 0.3 ? 5 : 6, soft: true });
  const clump = (x, z, s) => { const y = land(x, z); shrub(x, z, 0.42, 0.24, LEAF[0]); for (let i = 0; i < 5; i++) { const a = i * 2.4 + x, r = 0.1 + 0.07 * i; n.spire([[-0.08, -0.08], [0.08, -0.08], [0.08, 0.08], [-0.08, 0.08]].map(([u, v]) => [x + r * Math.cos(a) + u, z + r * Math.sin(a) + v]), y + 0.24, y + 0.36, s, { flags: k.F.TRIM }); } }; // daffodils
  const bed = ({ p, kerb: sides, high = false }) => {
    const m = p.length - 1; f.pave([...p.map(q => [q[0], q[1]]), ...p.slice().reverse().map(q => [q[0], q[2]])], MULCH); const w = high ? 0.3 : 0.16, h = high ? 0.5 : 0.13;
    home((p[0][0] + p[m][0]) / 2, p[0][1]);
    for (let i = 0; i < m; i++) { if (sides.includes('n')) kerb([p[i][0], p[i][1]], [p[i + 1][0], p[i + 1][1]], w, h); if (sides.includes('s')) kerb([p[i][0], p[i][2]], [p[i + 1][0], p[i + 1][2]], w, h); }
    if (sides.includes('w')) kerb([p[0][0], p[0][1]], [p[0][0], p[0][2]], w, h); if (sides.includes('e')) kerb([p[m][0], p[m][1]], [p[m][0], p[m][2]], w, h);
    for (let i = 0; i < m; i++) { const L = p[i + 1][0] - p[i][0], c = Math.round(L / 1.9); for (let j = 0; j < c; j++) { const t = (j + 0.5) / c, x = lerp(p[i][0], p[i + 1][0], t), a = lerp(p[i][1], p[i + 1][1], t), b = lerp(p[i][2], p[i + 1][2], t), back = sides.includes('n') ? b : a, fore = back === a ? b : a, d = Math.abs(b - a), q = rnd(), s = fore > back ? 1 : -1;
      if (d < 1) continue; for (let r = 0; r < d - 1.6 && r < 7; r += 2.2) { const g = rnd(); if (g > 0.14) shrub(x + 0.9 * (rnd() - 0.5), back + s * (0.7 + r + 0.4 * g), 0.38 + 0.34 * g, 0.4 + 0.5 * rnd(), LEAF[Math.floor(rnd() * 3)]); } if (d > 2.2 && j % 3 !== 1) clump(x + 0.5, fore - s * 0.6, j % 2 ? YELLOW : WHITE); } }
  };
  for (const b of BEDS) bed(b);
  for (const [z0, z1, x0, x1] of UP) { // the beds along Rose Walk run the other way
    f.pave([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], MULCH); const e = x0 < 56 ? x1 : x0, s = x0 < 56 ? -1 : 1;
    for (let z = z0; z < z1 - 1; z += (z1 - z0) / 4) { const to = z + (z1 - z0) / 4; home(e, (z + to) / 2); kerb([e, z], [e, to]); for (let q = z + 1; q < to; q += 2.1) { const r = rnd(); shrub(e + s * (1.6 + 1.3 * r), q + rnd() * 0.8, 0.38 + 0.34 * rnd(), 0.4 + 0.5 * rnd(), LEAF[Math.floor(r * 3)]); if (r > 0.45) clump(e + s * 0.55, q + 0.7, r > 0.7 ? YELLOW : WHITE); } } kerb([x0, z1], [x1, z1]);
  }

  // ---- granite benches, and pots of flowers by the Law School's steps
  for (const [x, z, t] of [[39.2, 51.3, 1.5], [78.2, 53.7, 1.5], [94, 54.4, 1.5], [153, 59.2, 1.5]]) { home(x, z); const y = land(x, z), b = n.at(x, z, -t, y); for (const q of [-0.8, 0.8]) b.box(q, 0, 0.3, 0.42, -0.2, 0.36, granite, flat); b.box(0, 0, 2.3, 0.52, 0.36, 0.5, granite, flat); }
  home(23, 47); for (const [x, z] of [[17.4, 47.2], [28.6, 48.4]]) { const y = land(x, z); n.lathe(x, z, [[0.24, y - 0.1], [0.36, y + 0.55], [0.4, y + 0.58], [0, y + 0.58]], dark, { n: 10 }); n.dome(x, z, 0.4, y + 0.55, 0.32, LEAF[0], { n: 7, m: 2 }); for (let i = 0; i < 6; i++) n.ball(x + 0.27 * Math.cos(i * 1.05), z + 0.27 * Math.sin(i * 1.05), y + 0.8, 0.09, i % 2 ? st('#a2506f') : st('#7a5a94'), { n: 5, m: 3 }); }
}
