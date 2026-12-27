// Morse College and Ezra Stiles College (Eero Saarinen, 1958-62): an Italian hill town of big buff stones in rough concrete, all corners
// and hardly a right angle, with glass only in tall slots where one wall steps behind the next. A stepped street runs down between the
// two dining halls. The scan has every wall and both towers in place; what is added is what the eye goes to.
import { offset } from '../landmark-kit.js';
import { text } from './arts-parts.js';
import { ironGate } from './college-parts.js';

export const name = 'Morse and Ezra Stiles Colleges', measured = true; // (measured: it reads the surveyed outlines, k.find)
const AT = [-262.28, -243.04, 39.47], C = Math.cos(AT[2] * Math.PI / 180), S = Math.sin(AT[2] * Math.PI / 180), local = ([X, Z]) => [(X - AT[0]) * C - (Z - AT[1]) * S, (X - AT[0]) * S + (Z - AT[1]) * C];
const ROCK = '#af9a82', CONC = '#c6baa6', walls = ['concrete', { wall: ROCK, mat: 'granite', trim: CONC, roof: '#aca392', win: { type: 'none' }, base: null, parapet: 0.45, crenel: 0 }];
export const replaces = ['m6438'], styles = { r5463394: walls, r5463395: walls, m4892: walls };

export function build(k) {
  const f = k.at(...AT, 2.5), plain = { plain: true }, front = { plain: true, sides: j => j === 2 ? false : null }, st = (o = {}) => k.style('concrete', { wall: ROCK, mat: 'granite', trim: CONC, roof: CONC, base: null, ...o });
  const rock = st(), slab = st({ wall: '#b3a692', mat: 'plain' }), conc = st({ wall: CONC, mat: 'plain' }), glass = [0, 1, 2].map(i => st({ trim: '#4e4a46', glass: '#3b444' + 'def'[i], win: { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 1 } })), steel = st({ trim: '#4e4a46', glass: '#3b444e', win: { type: 'grid', w: 1, h: 2, sp: 9, sill: 1 } }), flag = st({ wall: '#b3a78f', roof: '#c3b79e', mat: 'plain' }), lamp = st({ wall: '#e8d6ac', mat: 'plain', doorCol: '#ffd08a' });
  const home = (x, z) => k.home(...f.pt([x, 0, z]).filter((_, i) => i !== 1)), land = (x, z) => { const p = f.pt([x, 0, z]); return k.ground(p[0], p[2]) - 2.5; };

  // one storey of glass in dark steel: two lights over a low one (three glasses, so that the storeys light up apart)
  const bar = st({ wall: '#4e4a46', roof: '#4f4b45', mat: 'plain' }), pane = (s, y, w, h, i) => { const c = y + h * 0.31, z = 0.18; s.open(0, y, 0.06, w, h, glass[i % 3], { m: 0, proud: 0.07 });
    for (const [a, b, u, v] of [[-w / 2, w / 2, c, c + 0.08], [-0.04, 0.04, c + 0.08, y + h]]) s.near.face([[a, u, z], [b, u, z], [b, v, z], [a, v, z]], bar, { out: [0, 0, 1] }); };

  // ---- the slots: a storey-high pane between concrete slabs, over and over. One beside every inward corner of the measured walls, and more
  // along the long walls, where the real ones have small jogs that the scan smooths away.
  const top = (x, z) => x < -50 && z < -48 ? 7.2 : x < -50 && z < -34 ? 28.4 : x > 59 && x < 73 && z < 0 ? 36.7 : x > 50 && z > 14 ? z > 33 ? 3.4 : 7.2 : 12.4; // how high the wall there is
  const hall = (x, z) => x > -31 && x < -10.5 && z > -5 && z < 23 || x > -13 && x < 11 && z > 3 && z < 31.6 || x > -50.5 && x < -45.5 && z > 21 && z < 32.5; // the dining halls have windows of their own, and the walk through Stiles (a gateway of the map) stays open
  const slot = (x, z, N, w) => { // N: the way it looks
    const H = top(x - N[0] * 0.5, z - N[1] * 0.5), g = land(x + N[0] * 0.6, z + N[1] * 0.6), s = f.at(x, z, Math.atan2(N[0], N[1]) * 180 / Math.PI), fl = H < 4 ? 3 : 3.1; let y = H - fl; while (y - fl > g - 0.6) y -= fl; const y0 = Math.max(y + 0.2, g - 0.2); home(x, z);
    s.wall([-w / 2 - 0.12, 0.06], [w / 2 + 0.12, 0.06], y0, H - 0.12, slab, plain); for (; y < H - 1; y += fl) if (y + 0.38 > g) pane(s, y + 0.38, w, fl - 0.62, Math.round((y + x) / fl) + 60);
    for (const q of [-1, 1]) s.near.box(q * (w / 2 + 0.1), 0.13, 0.14, 0.26, y0, H - 0.1, slab, front); if (y0 > g + 0.3) s.near.box(0, 0.14, w + 0.36, 0.28, y0 - 0.14, y0 + 0.08, slab, plain);
    if (y0 > g + 0.95) { const W = w / 2 + 0.18, t = y0 - 0.14, b = [0, Math.max(t - 0.9, g + 0.15), 0.02]; s.near.face([[-W, t, 0.28], [W, t, 0.28], b], slab, { out: [0, -0.3, 1] }); for (const q of [-1, 1]) s.near.face([[q * W, t, 0], [q * W, t, 0.28], b], slab, { out: [q, -1, 0] }); } // one that stops above the ground stands on a point
    return [s, g, H]; };
  for (const id of ['r5463395', 'r5463394']) for (const R of k.find(id)?.rings ?? []) {
    const r = R.map(local), n = r.length; let area = 0; for (let i = 0, j = n - 1; i < n; j = i++) area += r[j][0] * r[i][1] - r[i][0] * r[j][1]; const way = Math.sign(area), taken = r.map(() => [0, 0]); // (metres used at each end of an edge)
    for (let i = 0; i < n; i++) {
      const a = r[(i + n - 1) % n], b = r[i], c = r[(i + 1) % n], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
      if ((u[0] * v[1] - u[1] * v[0]) * way < 0.4 * lu * lv || hall(...b)) continue; // (not a corner that turns inward)
      const on = lu > lv ? 0 : 1, L = on ? lv : lu, d = (on ? v : u).map(t => t / L), e = taken[on ? i : (i + n - 1) % n]; if (L < 1.9 || e[0] + e[1] > 0 && L < 5) continue;
      const w = Math.min(top(...b) > 20 ? 1.8 : 1.35, L - 0.7), at = w / 2 + 0.25; e[on ? 0 : 1] = w + 0.5; slot(b[0] + d[0] * at, b[1] + d[1] * at, on ? [d[1] * way, -d[0] * way] : [-d[1] * way, d[0] * way], w);
    }
    for (let i = 0; i < n; i++) { const a = r[i], b = r[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [d[1] * way, -d[0] * way], [p, q] = taken[i], free = L - p - q, m = Math.ceil(free / 5) - 1, h = top((a[0] + b[0]) / 2 - N[0], (a[1] + b[1]) / 2 - N[1]);
      if (m < 1 || h < 7 || h > 13 || hall((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue; const st = free / (m + 1), turn = Math.atan2(N[0], N[1]) * 180 / Math.PI;
      for (let j = 0; j < m; j++) { const t = p + st * (j + 1), P = [a[0] + d[0] * t, a[1] + d[1] * t], [, g, H] = slot(P[0], P[1], N, 1.2); if (j % 2 === 0) { const c = t + 0.72 + (st - 1.44) / 2, W = st - 1.44; if (c + W / 2 < L - q - 0.2) f.at(a[0] + d[0] * c, a[1] + d[1] * c, turn).box(0, 0.22, W, 0.44, g - 1, H + 0.42, rock, { ...front, roof: conc }); } } }
  }

  // ---- the street between them: a deck over the kitchens the two colleges share. Up broad steps from Broadway, on in long low treads
  // (each its own row of flagstones) to a little square, and down a flight to Tower Parkway. The scan has it as a block with walls.
  home(-10, 10); const stones = ['#c2b59d', '#b7aa93', '#c9bda7'].map(roof => st({ wall: '#a99c86', roof, mat: 'plain' })), rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const tread = (l0, r0, l1, r1, y, id) => { // l0-r0: its lower edge, l1-r1: the upper one, both left to right as you climb; about a metre a slab
    f.wall(l0, r0, y - 1.2, y, stones[1], plain); const deep = Math.max(1, Math.round(Math.abs(l1[1] - l0[1]) / 1.15)), n = Math.round((r0[0] - l0[0]) / 1.25), cut = (i, j) => j === 0 || j === n ? j / n : (j + (rnd(id * 31 + i * 7 + j) - 0.5) * 0.6) / n;
    for (let i = 0; i < deep; i++) { const [L0, R0, L1, R1] = [[l0, l1, i], [r0, r1, i], [l0, l1, i + 1], [r0, r1, i + 1]].map(([p, q, t]) => mix(p, q, t / deep)); for (let j = 0; j < n; j++) f.near.face([mix(L0, R0, cut(i, j)), mix(L0, R0, cut(i, j + 1)), mix(L1, R1, cut(i + 1, j + 1)), mix(L1, R1, cut(i + 1, j))].map(p => [p[0], y, p[1]]), stones[Math.floor(rnd(id * 17 + i * 5 + j * 3) * 3)], { flags: k.F.ROOF | k.F.FLAT, out: [0, 1, 0] }); }
    f.far.cap([l0, r0, r1, l1], y - 0.12, stones[0]); };
  const rows = [[38.2, 0.46, -21.3, -14.3], [37.4, 0.62, -21.3, -14.3], [36.6, 0.78, -21.3, -14.3], [35.8, 0.94, -21.3, -14.3], [35, 1.1, -21.3, -14.3], [31.8, 1.1, -20, -13.4], [28.6, 1.26, -20.2, -12], [26.2, 1.42, -23.6, -12], [23.6, 1.42, -22.4, -11.4], [21.6, 1.58, -19, -10.6], [18.4, 1.58, -17.6, -9], [15.4, 1.58, -16.4, -8.6], [12.6, 1.74, -14.4, -7.8], [9.4, 1.74, -15.4, -6.6], [6.8, 1.9, -13.6, -5.6], [4.2, 2.06, -13.2, -4.8], [2.6, 2.06, -12.6, -4.8]];
  for (let i = 0; i + 1 < rows.length; i++) { const [z, y, l, r] = rows[i], [z1, , l1, r1] = rows[i + 1]; tread([l, z], [r, z], [l1, z1], [r1, z1], y, i); }
  const square = [[-13.2, 2.6], [-12.9, -0.3], [-14.6, -2], [-12.4, -3.6], [-11.2, -3.2], [-7.2, -7.2], [-3.9, -4.1], [-1.9, -5.7], [2.3, -2.5], [5.6, -0.4], [4.8, 3.6], [-5, 3.6], [-6.4, 2.6]]; f.prism(square, 1, 2.22, stones[0], plain);
  const down = f.at(0.1, -4.1, 139.5); for (let i = 0; i < 10; i++) down.near.box(0, 0.23 + i * 0.46, 6.4, 0.46, -1.2, 2.06 - i * 0.16, stones[i % 3], front); // ten steps down
  const fore = [[2.6, -7.2], [1.4, -9.2], [-2, -10.6], [-5.2, -14.1], [-3.9, -15.7], [-7.4, -19.1], [-5.6, -21.7], [-1.4, -23], [8.9, -22.6], [9.3, -17.6], [12.3, -15.6], [13.6, -9.4], [15.4, -5.4], [9.4, -5.5], [6.6, -8.3], [4.7, -6.5]]; f.prism(fore, -2, 0.46, stones[0], plain);
  const well = [[7.8, -11], [9.8, -13.7], [11.8, -12.3], [11.4, -7.2], [8.3, -7.4], [7.3, -8.8]]; f.cap(well, 0.6, bar); f.parapet(offset(well, 0.1), 0.3, 0.8, rock, { th: 0.4 }); // the light court of the rooms below, under its grating
  for (const [x, z, w, d, y] of [[-21.55, 36.6, 0.5, 3.6, 1.35], [-14.9, 40.4, 0.5, 4.6, 0.95]]) { f.box(x, z, w, d, -1.5, y, rock, { plain: true, roof: conc }); }
  // what the scan leaves out beside it: Morse's low entrance hall, with its glass doors on the square, the tall block over it and the porch
  // of the dining hall. Then the terrace in Stiles' court with its stair, the one behind Morse's hall, and a lodge by the towers.
  f.prism([[-6.5, 4.4], [-5.9, 3.4], [3, 3.4], [3, 8.9], [3.6, 11], [0.8, 11]], -3.5, 6.1, rock, { plain: true, roof: conc }); f.prism([[2.6, 2.6], [10.1, 2.6], [10.1, 7.6], [2.6, 7.6]], -2, 15, rock, { plain: true, roof: conc });
  const doors = (x, z, turn, y, n, w, h) => { const s = f.at(x, z, turn, y); s.wall([-n * w / 2 - 0.35, 0.05], [n * w / 2 + 0.35, 0.05], -0.6, h + 0.45, conc, plain); for (let i = 0; i < n; i++) s.open((i + 0.5 - n / 2) * w, 0.04, 0.05, w - 0.16, h, glass[0], { m: 0, proud: 0.07 }); s.near.box(0, 0.5, n * w + 0.9, 1, h + 0.45, h + 0.65, conc, plain); };
  doors(-1.2, 3.4, 180, 2.22, 4, 1.35, 2.5); f.prism([[-6.2, 13], [-7, 19.4], [-10.2, 19.1], [-9.3, 15.4], [-8.8, 12.8]], -1.5, 5.2, rock, { plain: true, roof: conc }); doors(-9.75, 17.25, 256.3, 1.58, 2, 1.3, 2.4); doors(6.4, 7.6, 0, land(6.4, 9), 2, 1.3, 2.4);
  home(-22, -8); f.prism([[-28.2, -8.4], [-26.6, -11.1], [-24.1, -10.6], [-17.9, -4.8], [-18.5, -4.1], [-24.1, -2.7], [-24.8, -3.3], [-26.5, -6.6]], -3, 1, rock, { plain: true, roof: stones[0] }); f.parapet([[-26.5, -6.6], [-24.8, -3.3], [-24.5, -3.45], [-26.2, -6.75]], 1, 1, rock, { th: 0.14 });
  home(0, 30); f.prism([[4.8, 31.1], [4.8, 32], [-5.6, 32.4], [-5.6, 30.3], [-3.7, 30.4], [-3.6, 29], [1.2, 29.3], [3.4, 28.5]], -2.5, 1.4, rock, { plain: true, roof: conc }); home(-19, -62); f.prism([[-21.7, -65.7], [-21.1, -66.8], [-15.5, -66.1], [-15.4, -62.4], [-16.4, -59.2], [-21.5, -59]], -1.5, 3.6, rock, { plain: true, roof: conc });

  // ---- the white openwork column in the forecourt towards Broadway
  { const c = f.at(...local([-264, -191.3]), 0), y0 = land(...local([-264, -191.3])), white = st({ wall: '#e6e1d5', mat: 'plain' }), P = (i, j) => { const a = i / 9 * 2 * Math.PI, r = 0.72 + 0.06 * Math.sin(j * 1.3); return [Math.sin(a) * r, y0 + j * 0.5, Math.cos(a) * r]; }; k.home(-264, -191.3);
    for (let j = 0; j < 10; j++) for (let i = 0; i < 9; i++) for (const q of [0, 1]) { const a = P(i + q, j), b = P(i + 1 - q, j + 1), w = 0.17, L = [[a[0], a[1], a[2]], [a[0], a[1] + w, a[2]], [b[0], b[1] + w, b[2]], [b[0], b[1], b[2]]], o = [a[0] + b[0], 0, a[2] + b[2]]; c.near.face(L, white, { out: o }); c.near.face(L, white, { out: [-o[0], 0, -o[2]] }); }
    c.near.cyl(0, 0, 1, y0 - 0.5, y0 + 0.12, conc, { n: 12 }); }

  // ---- lanterns: concrete boxes that hang on the walls along the street
  for (const [x, z, turn, y] of [[-15.7, 17.5, 66, 4.1], [-12.7, 5.8, 90, 4.7], [-8.95, 13.6, 256.3, 4.2], [-21.4, 23.9, 47, 4], [-19.1, 31, 90, 3.7], [-13.9, 33.6, 270, 3.7]]) { home(x, z); const s = f.at(x, z, turn).near; s.box(0, 0.35, 0.5, 0.42, y, y + 0.42, lamp, { flags: k.F.GLOW }); s.box(0, 0.3, 0.66, 0.62, y + 0.42, y + 0.56, conc, plain); s.box(0, 0.1, 0.24, 0.4, y - 0.1, y + 0.42, conc, plain); }

  // ---- Stiles' gate beside the Bookstore (Historic Resources Inventory, 2016): iron bars in the covered way, a jutting block of concrete over it, a black post with a blue light
  { const [x, z] = [-281.8, -190.8]; k.home(x, z); const s = k.at(x, z, 37.7, k.ground(x, z)).at(0, 2.15), n = s.near, black = st({ wall: '#26282b', roof: '#26282b', trim: '#26282b', mat: 'plain' }); ironGate(s, 2.7, 2.35, -0.3); for (let i = -6; i <= 6; i++) n.box(i * 0.2, -0.3, 0.035, 0.035, 2.45, 3.4 - i * i * 0.024, black, plain); n.box(0, -0.3, 2.7, 0.06, 2.42, 2.5, black, plain); text(n, 'EZRA STILES COLLEGE', -3.85, 4.05, 0.34, 0.2, black, { center: true });
    const J = [[[-1.05, 0.02], [-0.55, 0.55], [0.1, 0.4], [0.6, 0.75], [1.1, 0.02]], [[-0.8, 0.02], [-0.3, 0.3], [0.2, 0.62], [0.55, 0.3], [0.85, 0.02]]]; s.loft(J[1], 3.45, J[0], 3.85, conc, plain); s.prism(J[0], 3.85, 4.2, conc, plain); s.loft(J[0], 4.2, J[1], 4.6, conc, { ...plain, top: true });
    n.box(-1.75, 0.4, 0.2, 0.2, -0.2, 3.1, black, plain); n.box(-1.75, 0.4, 0.3, 0.3, -0.2, 0.15, black, plain); n.ball(-1.75, 0.4, 3.22, 0.12, st({ wall: '#5a7df0', doorCol: '#7fa0ff', mat: 'plain' }), { n: 8, m: 5, flags: k.F.GLOW }); }
  // ---- Stiles' gate on Tower Parkway (Historic Resources Inventory, 2016): two leaves of iron bars between the end of the wing and the wall, the wing's number, a small blue sign and a lamp
  { const x = -340.9, z = -265.14, y0 = k.ground(x, z), black = st({ wall: '#26282b', roof: '#26282b', trim: '#26282b', mat: 'plain' }), white = st({ wall: '#f2f1ec', mat: 'plain' }); k.home(x, z); const g = k.at(x, z, 212.9, y0);
    for (const t of [-1, 1]) { const m = g.at(t * 1.62, 0, t * 50).near; for (let i = 0; i <= 10; i++) m.box(-t * (0.05 + i * 0.152), 0, 0.03, 0.03, 0.06, 2.35, black, plain); for (const y of [0.14, 1.95]) m.box(-t * 0.81, 0, 1.58, 0.04, y, y + 0.06, black, plain); } // (it was shut that day: here the leaves stand ajar, so that one can walk in)
    const n = k.at(-339.71, -269, 221, y0).near; text(n, '19', 0.35, 3.1, 0.12, 0.3, black, { center: true }); n.box(0.35, 0.1, 0.62, 0.05, 1.55, 1.9, st({ wall: '#24406e', mat: 'plain' }), plain); text(n, 'EZRA STILES', 0.35, 1.75, 0.14, 0.07, white, { center: true }); text(n, 'COLLEGE', 0.35, 1.61, 0.14, 0.07, white, { center: true });
    const s = k.at(-339.17, -265.78, -48.5, y0).near; s.box(0, 0.35, 0.5, 0.42, 4, 4.42, lamp, { flags: k.F.GLOW }); s.box(0, 0.3, 0.66, 0.62, 4.42, 4.56, conc, plain); s.box(0, 0.1, 0.24, 0.4, 3.9, 4.42, conc, plain); }
}
