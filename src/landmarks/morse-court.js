// The court of Morse College, as it has been since 2010: the dining hall's seven tall bays, a wooden deck with tables in front of them, broad
// shallow steps of bluestone that water runs down to it, planters with birches, and the walls that hold up the walk along the north wing. A
// flight of steps goes up beside the hall. (The walls and towers are in morse-stiles.js, whose frame this shares; heights are over its ground.)
export const name = 'Morse College courtyard';
const AT = [-262.28, -243.04, 39.47];

export function build(k) {
  const f = k.at(...AT, 2.5), plain = { plain: true }, st = (o = {}) => k.style('concrete', { wall: '#af9a82', mat: 'granite', trim: '#c6baa6', roof: '#c6baa6', base: null, ...o }), flat = (wall, roof = wall) => st({ wall, roof, mat: 'plain' });
  const rock = st(), conc = flat('#c6baa6'), dark = flat('#4e4a46'), steel = st({ trim: '#4e4a46', glass: '#3b444e', win: { type: 'grid', w: 1, h: 2, sp: 9, sill: 1 } }), stone = flat('#87918c', '#9aa5a0'), soil = flat('#6f5a47'), wood = flat('#80573f', '#9a6d50'), teak = flat('#c2965f', '#cfa56d'), leaf = flat('#64863f'), carved = flat('#bfa683', '#cbb492');
  const flags = ['#a4ada7', '#97a19d', '#b0b3a6'].map(c => flat(c)), wet = ['#5f7780', '#6b838a', '#64797c'].map(c => flat('#4f5f62', c)), W = (F, x, z) => { const p = F.pt([x, 0, z]); return [p[0], p[2]]; }, home = (F, x, z) => k.home(...W(F, x, z)), land = (F, x, z) => k.ground(...W(F, x, z)) - 2.5;
  const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };

  // ---- the hall's front: x runs along it from its south end, z out into the court
  const A = [6.5, 31.2], B = [12, 9], L = Math.hypot(B[0] - A[0], B[1] - A[1]), h = f.at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.atan2(A[1] - B[1], B[0] - A[0]) * 180 / Math.PI), N = 7, sp = L / N, DECK = -1.4; home(h, 0, 1);
  f.prism([A, B, [9.9, 9.3], [8.4, 14.9], [7.2, 17.3], [5.8, 19.8], [4.4, 24.1], [4.4, 31]], -2.6, 6.55, rock, { ...plain, roof: conc }); h.wall([-L / 2, 0.05], [L / 2, 0.05], -2.4, 6.3, conc, plain);
  for (let i = 0; i < N; i++) { const x = (i + 0.5 - N / 2) * sp, w = (sp - 0.95) / 2 - 0.05; for (const q of [-1, 1]) h.open(x + q * (w / 2 + 0.05), DECK + 0.1, 0.05, w, 7, steel, { m: 0, proud: 0.07 });
    if (i % 2) { h.near.box(x, 0.16, sp - 0.95, 0.12, DECK + 2.35, DECK + 2.5, dark, plain); h.near.box(x, 0.16, 0.12, 0.12, DECK, DECK + 2.35, dark, plain); } } // (doors in every other bay)
  for (let i = 0; i <= N; i++) h.box((i - N / 2) * sp, 0.55, 0.85, 1.1, -2.6, i % 7 ? 6.85 : 7.05, rock, { ...plain, roof: conc });

  // ---- the deck, its tables, and the low rail along the water
  h.box(-1.6, 2.4, 15, 4, -2.4, DECK, wood, plain); for (let i = 1; i < 10; i++) h.near.face([[-9.1, DECK + 0.01, 0.4 + i * 0.4], [5.9, DECK + 0.01, 0.4 + i * 0.4], [5.9, DECK + 0.01, 0.43 + i * 0.4], [-9.1, DECK + 0.01, 0.43 + i * 0.4]], wood, { out: [0, 1, 0] });
  const chair = (F, y) => { const c = F.near; c.box(0, 0, 0.5, 0.48, y + 0.4, y + 0.46, teak, plain); c.box(0, 0.24, 0.5, 0.06, y + 0.46, y + 0.92, teak, plain); for (const q of [-1, 1]) c.box(q * 0.22, 0, 0.06, 0.48, y, y + 0.64, teak, plain); };
  for (const [x, z, t] of [[-3.6, 2.6, 10], [-0.7, 2.8, 40], [2, 2.5, 5]]) { const s = h.at(x, z, t); s.near.cyl(0, 0, 0.55, DECK + 0.7, DECK + 0.76, teak, { n: 10 }); s.near.box(0, 0, 0.12, 0.12, DECK, DECK + 0.7, teak, plain); for (let i = 0; i < 4; i++) chair(s.at(Math.sin(i * Math.PI / 2) * 0.85, Math.cos(i * Math.PI / 2) * 0.85, i * 90), DECK); }
  const rail = (F, pts, up = 0.9) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(...d), n = [-d[1] / l * 0.03, d[0] / l * 0.03]; F.near.box(a[0], a[2], 0.06, 0.06, a[1], a[1] + up, dark, plain);
    for (const [y, o] of [[0, [0, 1, 0]], [0, [n[0], 0, n[1]]], [0, [-n[0], 0, -n[1]]]]) { const s = o[1] ? null : Math.sign(o[0] * n[0] + o[2] * n[1]), P = (p, q, v) => [p[0] + n[0] * q, p[1] + up + v, p[2] + n[1] * q]; F.near.face(s === null ? [P(a, -1, 0.06), P(b, -1, 0.06), P(b, 1, 0.06), P(a, 1, 0.06)] : [P(a, s, 0), P(b, s, 0), P(b, s, 0.06), P(a, s, 0.06)], dark, { out: o }); } } const e = pts.at(-1); F.near.box(e[0], e[2], 0.06, 0.06, e[1], e[1] + up, dark, plain); };
  rail(h, [-8, -5.5, -3, -0.5, 2].map(x => [x, DECK, 4.3]), 0.24);

  // ---- the water: five broad steps from the kerb down to the deck, each its own row of slabs
  home(h, -3, 7); for (let i = 0; i < 5; i++) { const z0 = 4.4 + i * 0.92, y = -1.52 + i * 0.125; h.box(-3, z0 + 0.46, 10.4, 0.92, -2.6, y, wet[i % 3], plain); for (let j = 1; j < 5; j++) { const x = -8.2 + (j + (rnd(i * 5 + j) - 0.5) * 0.7) * 2.08; h.near.face([[x, y + 0.01, z0], [x + 0.03, y + 0.01, z0], [x + 0.03, y + 0.01, z0 + 0.92], [x, y + 0.01, z0 + 0.92]], stone, { out: [0, 1, 0] }); } }
  const KERB = -0.62; h.box(-3, 9.28, 11.4, 0.56, -2.6, KERB, conc, { ...plain, top: false }); h.box(-3, 9.28, 11.5, 0.66, KERB - 0.01, KERB + 0.09, stone, plain); h.box(-8.45, 6.7, 0.5, 4.6, -2.6, KERB, conc, { ...plain, top: false }); h.box(-8.45, 6.7, 0.6, 4.7, KERB - 0.01, KERB + 0.09, stone, plain);

  // ---- planters: the two birches at the north end stand in them, and a small tree on the deck
  const bush = (F, x, z, y, r) => F.near.ball(x, z, y + r * 0.55, r, leaf, { n: 7, m: 4 }), bed = (F, x, z, w, d, y) => { F.box(x, z, w, d, -2.6, y - 0.12, stone, { ...plain, roof: soil }); for (const [X, Z, w1, d1] of [[x, z - d / 2 + 0.11, w, 0.22], [x, z + d / 2 - 0.11, w, 0.22], [x - w / 2 + 0.11, z, 0.22, d - 0.44], [x + w / 2 - 0.11, z, 0.22, d - 0.44]]) F.box(X, Z, w1, d1, y - 0.14, y, stone, plain); };
  home(h, 4, 6); bed(h, 3.9, 6, 3, 3.2, -0.95); bed(h, 4.3, 8.6, 3.8, 1.9, -0.7); bed(h, -6.7, 1.75, 1.3, 1.2, DECK + 0.4); for (const [x, z, r] of [[3.1, 6.8, 0.45], [4.8, 5.2, 0.5], [4.7, 6.9, 0.4]]) bush(h, x, z, -1.05, r); for (const [x, r] of [[3, 0.42], [5.7, 0.5]]) bush(h, x, 8.6, -0.8, r);

  // ---- irregular flagstones, laid on the land as it lies
  const crazy = (F, x0, z0, nx, nz, s, seed) => { const p = (i, j) => { const x = x0 + (i + (rnd(seed + i * 13 + j * 71) - 0.5) * 0.55) * s, z = z0 + (j + (rnd(seed + 9 + i * 37 + j * 17) - 0.5) * 0.55) * s; return [x, land(F, x, z) + 0.06, z]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { home(F, x0 + i * s, z0 + j * s); const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], o = { flags: k.F.ROOF | k.F.FLAT, out: [0, 1, 0] }, c = flags[Math.floor(rnd(seed + i * 5 + j * 3) * 3)]; F.near.face([q[0], q[1], q[2]], c, o); F.near.face([q[0], q[2], q[3]], c, o); } };
  crazy(h, -9, 9.7, 11, 2, 1.35, 1);

  // ---- up beside the hall to the terrace behind it: steps between stone walls, and a boulder of carved blocks on its plinth
  home(f, 7, 33); f.prism([[-2.9, 32.2], [5.2, 31.2], [5.2, 35.4], [3.1, 35.2], [-0.5, 35.3], [-2, 33.9]], -2.5, 1.4, rock, { ...plain, roof: flags[0] });
  for (let i = 0; i < 14; i++) { const low = i > 9; f.near.box(5.36 + i * 0.32 + (low ? 1.6 : 0), 33.3, 0.32, 3.2, -2.4, 1.24 - i * 0.16, flags[i % 3], plain); } f.box(9.2, 33.3, 1.92, 3.2, -2.4, -0.2, flags[1], plain); f.box(6.9, 31.5, 3.4, 0.4, -2.4, 1.05, rock, { ...plain, roof: conc }); f.box(7, 35.1, 3.6, 0.4, -2.4, 1.5, rock, { ...plain, roof: conc });
  for (const z of [31.85, 34.75]) rail(f, [[5.3, 1.4, z], [8.4, -0.2, z]]);
  { f.box(11.4, 30.6, 2.2, 1.9, -2.4, 0.2, rock, { ...plain, roof: conc }); const b = f.at(11.4, 30.6, 20).near; for (const [y0, y1, a, c] of [[0.2, 0.85, 0.62, 0.95], [0.85, 1.5, 0.95, 1.05], [1.5, 2.1, 1.05, 0.55]]) { const r = m => [[1.05, 0.2], [0.55, 0.85], [-0.45, 0.8], [-1.1, 0.25], [-0.75, -0.7], [0.5, -0.8]].map(p => [p[0] * m, p[1] * m]); b.loft(r(a), y0, r(c), y1, carved, { flags: k.F.PLAIN, top: y1 > 2 }); } }

  // ---- the walk along the north wing is a storey above the court: its wall, with the door of the rooms below it under a slab of carved blocks
  home(f, 18, 11); const top = 1.24; f.prism([[12.1, 8.6], [31, 8.6], [31, 12.4], [24.4, 12.4], [12.1, 12.4]], -2.4, top, rock, { ...plain, roof: flags[0] }); f.box(18.2, 12.55, 12.4, 0.42, -2.4, top + 0.75, rock, { ...plain, roof: conc });
  home(f, 28, 13); f.box(27.7, 13.8, 6.6, 2.9, -2.4, 2.15, rock, { ...plain, roof: conc }); const d = f.at(27.7, 15.25, 0), g = land(f, 27.7, 16.4) + 0.08; d.wall([-1.75, 0.06], [1.75, 0.06], -2.4, g + 2.4, conc, plain); for (const q of [-1, 1]) { d.open(q * 0.68, g, 0.06, 1.2, 2.25, steel, { m: 0, proud: 0.07 }); d.box(q * 1.6, 0.25, 0.3, 0.5, -2.4, g + 2.35, conc, plain); }
  d.box(0, 0.8, 3.6, 1.5, -2.4, g + 0.03, flags[2], plain); d.box(0, 0.3, 3.9, 0.6, g + 2.35, 2.35, conc, plain); for (const [x, y, w, e] of [[-1.2, 0.14, 0.9, 0.3], [-0.75, 0.5, 0.42, 0.34], [0.1, 0.2, 0.5, 0.62], [0.62, 0.42, 0.5, 0.24], [1.3, 0.1, 0.36, 0.7]]) d.near.box(x, 0.66, w, 0.12, g + 2.4 + y * 0.8, g + 2.4 + y * 0.8 + e * 0.8, carved, plain);
  home(f, 36, 11); f.prism([[31, 12.2], [31, 11.7], [42.5, 9.9], [42.5, 10.4]], -2, 1.45, rock, { ...plain, roof: conc });
  for (const [x, z, w] of [[18.4, 13.5, 11.4], [36, 13, 0]]) if (w) { f.box(x, z, w, 1.5, -2.4, -0.65, stone, { ...plain, roof: soil }); for (let i = 0; i < 6; i++) bush(f, x - w / 2 + 1 + i * 1.85, z + (i % 2 ? 0.2 : -0.2), -0.7, 0.45 + rnd(i) * 0.2); }

  // ---- the door at the end of the south wing, in its concrete frame
  home(f, 16, 42); { const s = f.at(15.85, 42, 90), y = land(f, 17, 42); s.wall([-1.3, 0.1], [1.3, 0.1], y - 0.6, y + 2.75, conc, plain); s.open(0, y + 0.05, 0.1, 1.5, 2.3, steel, { m: 0, proud: 0.07 }); s.box(0, 0.4, 3, 0.8, y + 2.6, y + 2.85, conc, plain); }

  // ---- loungers on the lawn
  const curve = [[-1, 0.44], [-0.5, 0.2], [0.05, 0.36], [0.42, 0.28], [1.05, 0.95]], green = flat('#9fc79a'), orange = flat('#dd7a42');
  for (const [x, z, t, s] of [[29, 24, 60, orange], [30.4, 26.3, 75, orange], [31, 28.7, 100, orange], [28, 21.4, 40, green], [24.6, 27.5, 120, green], [23.6, 23.4, 95, green]]) { home(f, x, z); const F = f.at(x, z, t, land(f, x, z)).near; for (let i = 0; i < 4; i++) { const [a, b] = [curve[i], curve[i + 1]]; for (const q of [1, -1]) F.face([[a[0], a[1] + q * 0.03, -0.32], [b[0], b[1] + q * 0.03, -0.32], [b[0], b[1] + q * 0.03, 0.32], [a[0], a[1] + q * 0.03, 0.32]], s, { out: [0, q, 0] }); for (const q of [1, -1]) F.face([[a[0], a[1] - 0.03, q * 0.32], [b[0], b[1] - 0.03, q * 0.32], [b[0], b[1] + 0.03, q * 0.32], [a[0], a[1] + 0.03, q * 0.32]], s, { out: [0, 0, q] }); } F.box(-0.25, 0, 0.9, 0.5, -0.05, 0.2, s, plain); }
}
