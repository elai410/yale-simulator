// The courtyards of Pauli Murray College, after the architects' ground plan and their photographs of 2017: the arcade and the gabled west
// range of the main court, and in the middle court the stair behind its drum of carved stone (the "DNA stair") between two gables, and the
// tall west range over the gate. murray-franklin.js has the towers, the gates and the rest. The fronts here hang a hand's breadth before the
// measured walls, whose windows they hide.
import { ngon, rect } from '../landmark-kit.js';
import { archRing, block, downpipe, iron, lamp, place } from './college-parts.js';

export const name = 'Pauli Murray College courtyards';
const BRICK = { wall: '#9d6854', mat: 'brick', trim: '#d0c7b5', roof: '#728488', glass: '#434d5b', crenel: 0, base: null, door: 0, floorH: 3.2 }, LIME = { wall: '#cdc4b2', mat: 'ashlar', trim: '#d8cfbe', roof: '#aaa294', roofMat: 'flat' };
const RAD = Math.PI / 180, LAND = -0.25; // the courts lie level, this far below the frame's zero

export function build(k) {
  const F = k.F, P = { plain: true }, T = { flags: F.TRIM };
  const own = (win, o) => k.style('brickGothic', { ...BRICK, ...o, win: { w: 1, h: 2, sp: 9, sill: 1, type: 'none', ...win } });
  const brick = own(), stone = own({}, LIME), hung = own({}, { wall: '#7c868a', mat: 'clapboard' }), lead = own({ type: 'tudor' }), arch = own({ type: 'arched' }), slot = own({ type: 'door' }, { doorCol: '#4a4c52' }), oak = own({ type: 'door' }, { doorCol: '#6a4a33' }), niche = own({ type: 'door' }, { ...LIME, doorCol: '#b3a995' });
  const leaf = own({}, { wall: '#5f8a45', trim: '#5f8a45', roof: '#5f8a45', mat: 'plain' }), low = own({}, { wall: '#6f9a4e', trim: '#6f9a4e', roof: '#6f9a4e', mat: 'plain' });
  k.home(110, -565); const m = k.at(138.46, -578.11, -6.18, -0.9);
  // a front between two points of the plan, left to right as seen from the court: its frame's zero is the left end
  const front = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), f = m.at(p[0], p[1], -Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD); f.L = L; return f; };
  const course = (f, a, b, z, y, h = 0.22, out = 0.12) => block(f.near, (a + b) / 2, z + out / 2, b - a, out, y, y + h, stone, 'flrtu', F.TRIM); // a string course
  const lights = (f, x, z, w, rows, s = lead) => { for (const [y, h, W = w] of rows) f.near.open(x, y, z, W, h, s, { m: 0.17 }); };
  // a gabled piece standing `out` before the front: middle, half its width, eaves, peak, how far its roof runs back; toothed stones up its corners
  const gable = (f, c, r, out, eave, peak, back, { y0 = -1, teeth = true } = {}) => {
    const n = f.near, z = out, v = (t, d) => [t * d, 0]; f.wall([c - r, z], [c, z], y0, [eave, peak], brick, P); f.wall([c, z], [c + r, z], y0, [peak, eave], brick, P);
    for (const t of [-1, 1]) { const x = c + t * r, u = (peak - eave) / r; if (out > 0.1) f.wall([x, t > 0 ? z : -0.1], [x, t > 0 ? -0.1 : z], y0, eave, brick, P);
      f.face([[x, eave, z], [c, peak, z], [c, peak, -back], [x, eave, -back]], brick, { flags: F.ROOF, out: [t, 1, 0] }); f.face([[x, eave - 0.6, 0], [x, eave, 0], [x, eave, -back], [x, eave - 0.6, -back]], brick, { flags: F.PLAIN, out: [t, 0, 0] });
      const a = [x + t * 0.1, eave - 0.1 * u], e = [c, peak]; n.face([[a[0], a[1] - 0.24, z + 0.11], [a[0], a[1] + 0.22, z + 0.11], [e[0], e[1] + 0.3, z + 0.11], [e[0], e[1] - 0.2, z + 0.11]], stone, { ...T, out: [0, 0, 1] }); n.face([[a[0], a[1] + 0.22, z + 0.11], [e[0], e[1] + 0.3, z + 0.11], [e[0], e[1] + 0.3, z - 0.3], [a[0], a[1] + 0.22, z - 0.3]], stone, { ...T, out: [t, 1, 0] });
      block(n, x - t * 0.16, z + 0.02, 0.56, 0.3, eave - 0.62, eave + 0.24, stone, 'flrtu', F.TRIM);
      if (teeth) for (let i = 0, y = eave - 1.5; y > eave - 4.2; y -= 0.62, i++) block(n, x - t * (i % 2 ? 0.2 : 0.34), z + 0.015, i % 2 ? 0.4 : 0.68, 0.03, y, y + 0.5, stone, 'f', F.TRIM); }
  };
  // a planted bed at the foot of a wall: a low cushion of ground cover with shrubs in it, `d` deep, from x0 to x1
  const bed = (f, x0, x1, z0, d, seed = 0, tall = 0.95) => { const c = Math.max(3, Math.round((x1 - x0) / 0.62)), at = i => x0 + (x1 - x0) * i / c, w = i => Math.abs(Math.sin((i + seed) * 2.17) * Math.sin((i + seed) * 0.83 + 1));
    const row = [[0, 0], [0.1, 0.85], [0.5, 1], [0.86, 0.5], [1, 0]]; f.near.sheet(row.map(([t, u]) => Array.from({ length: c + 1 }, (_, i) => [at(i), LAND - 0.06 + u * (i && i < c ? 0.26 + 0.1 * w(i * 1.7) : 0.05), z0 + d * t])), low, { flags: F.TRIM | F.ROUND });
    for (let i = 1; i < c; i += 2) { const h = tall * (0.55 + 0.6 * w(i)), r = 0.42 + 0.22 * w(i + 3); f.near.lathe(at(i), z0 + d * 0.42, [[r * 0.6, LAND], [r, LAND + h * 0.42], [r * 0.72, LAND + h * 0.82], [0, LAND + h]], leaf, { n: 7, soft: true }); } };

  // ---- the middle court, its north side: slates round the top storey, two gables, and between them the stair
  { const f = front([-4.4, -13.9], [25.7, -11.2]), n = f.near, L = f.L, z = 0.08, C = 15.6, R = 2.2, G = 4.7, top = x => 11.85 + 0.3 * x / L, S1 = 9.75, rows = [[1.3, 1.7], [4.3, 1.7], [7.2, 1.7]];
    const a = C - R, b = C + R; f.wall([0, z], [a - G, z], -1, S1, brick, P); f.wall([a - G, z], [b + G, z], -1, [top(a - G), top(b + G)], brick, P); f.wall([b + G, z], [L, z], -1, S1, brick, P); f.wall([0, z], [a - G, z], S1, [top(0), top(a - G)], hung, P); f.wall([b + G, z], [L, z], S1, [top(b + G), top(L)], hung, P);
    course(f, 0, a - G, z, S1 - 0.12); course(f, b + G, L, z, S1 - 0.12); course(f, 0, C - 2.1, z, 0.85, 0.2, 0.1 + 0); course(f, C + 2.1, L, z, 0.85, 0.2, 0.1);
    for (const c of [a - G / 2, b + G / 2]) { const e = 11.75, zz = 0.42; gable(f, c, G / 2, zz, e, 14.8, 3.6); course(f, c - G / 2, c + G / 2, zz, 0.85, 0.2, 0.1); lights(f, c, zz, 3, rows);
      block(n, c, zz + 0.03, 3.1, 0.06, 9.75, 11.8, stone, 'flrtu', F.TRIM); for (const x of [-0.92, 0, 0.92]) n.open(c + x, 9.98, zz + 0.06, 0.62, 1.6, arch, { rise: 0.31, m: 0.06, proud: 0.03 }); n.open(c, 12.8, zz, 0.36, 0.8, slot, { m: 0.12 }); }
    for (const x of [2, 4.9, 7.3]) lights(f, x, z, 1.55, rows); for (const x of [3.4, 6.6]) lights(f, x, z, 1.6, [[10.1, 1.4]]);
    for (const [x, w] of [[24.6, 1.6], [27.9, 3]]) { lights(f, x, z, w, rows); lights(f, x, z, Math.min(w, 2.2), [[10.1, 1.4]]); }
    for (const x of [a - G - 0.25, b + G + 0.25, a + 0.05, b - 0.05]) downpipe(f, x, z, LAND, 10.6);
    // the stair: a drum of five lights in two tiers over a porch on three columns, a collar of carving under it and battlements on top
    { const d = 1.98, e = q => ngon(C, 0.25, q / Math.cos(15 * RAD), 12), Y0 = 4.15, Y1 = 9.75;
      f.loft(e(1.25), 3.05, e(d + 0.12), 3.75, stone, { flags: F.PLAIN }); f.prism(e(d + 0.12), 3.75, Y0, stone, { ...P, under: false }); n.band(e(d + 0.12), 3.62, 0.16, 0.08, stone); n.band(e(d + 0.12), Y0 - 0.1, 0.14, 0.1, stone); f.prism(e(d), Y0, Y1, stone, { ...P, under: false }); f.cap(e(1.9), 3.05, stone, { flags: F.PLAIN, up: false });
      n.band(e(d), Y1 - 0.42, 0.3, 0.14, stone); f.parapet(e(d + 0.1), Y1, 0.42, stone, { th: 0.26 });
      for (let i = -2; i <= 2; i++) { const g = f.at(C, 0.25, i * 30), q = g.near, w = 0.66; for (const [y, h] of [[4.45, 1.9], [7.0, 2.2]]) q.open(0, y, d, w, h, arch, { rise: 0.42, m: 0.09, proud: 0.05 });
        block(q, 0, d + 0.02, 0.9, 0.05, 6.5, 6.88, stone, 'ftu', F.TRIM); q.open(0, 6.55, d + 0.05, 0.28, 0.28, slot, { rise: 0.14, m: 0.04, proud: 0.02 }); block(q, 0, d + 0.0, 0.55, 0.28, Y1 + 0.42, Y1 + 0.78, stone, 'fblrt', F.TRIM); }
      for (let i = -3; i < 3; i++) { const g = f.at(C, 0.25, i * 30 + 15).near, r = d / Math.cos(15 * RAD); block(g, 0, r + 0.02, 0.15, 0.16, Y0, Y1 - 0.4, stone, 'flr', F.TRIM); g.pinnacle(0, r + 0.05, 8.6, 0.2, 1.35, stone, { shaft: 0.3 }); }
      n.open(C, 10.3, z, 1.5, 1.35, lead, { m: 0.18 });
      // the porch: dark behind, a floor four steps up between curling cheeks
      block(n, C, z + 0.05, 4, 0.1, -0.5, 3.75, stone, 'flr'); for (const x of [-0.95, 0.95]) n.open(C + x, 0.35, z + 0.1, 1.45, 2.6, x < 0 ? oak : slot, { rise: 0.5, m: 0.1, proud: 0.04 });
      f.box(C, 1.2, 3.9, 2.4, -1, 0.35, stone, { ...P, sides: j => j === 2 ? false : null }); for (let i = 0; i < 4; i++) f.box(C, 2.4 + 0.36 * (i + 0.5) , 3.3 + i * 0.24, 0.36, -1, 0.35 - 0.15 * (i + 1), stone, { ...P, sides: j => j === 2 ? false : null });
      for (const t of [-45, 0, 45]) { const x = C + Math.sin(t * RAD) * 1.72, w = 0.25 + Math.cos(t * RAD) * 1.72; f.lathe(x, w, [[0.3, 0.35], [0.3, 0.55], [0.2, 0.65], [0.19, 2.55], [0.27, 2.95], [0.32, 3.12]], stone, { n: 10, flags: F.TRIM }); }
      for (const t of [-1, 1]) { f.box(C + t * 1.92, 1.35, 0.42, 2.1, -1, 2.95, stone, { ...P, sides: j => j === 2 ? false : null }); f.box(C + t * 1.92, 1.35, 0.62, 2.3, 2.95, 3.1, stone, T);
        f.sheet([0, 1].map(o => Array.from({ length: 7 }, (_, i) => { const u = i / 6, x = C + t * (1.98 + 0.75 * u * u + (o ? 0.34 : -0.02)); return [x, 0.62 - 0.55 * u, 2.4 + 1.75 * u]; })), stone, { flags: F.TRIM | F.ROUND }); for (const o of [0, 1]) for (let i = 0; i < 6; i++) { const q = i => { const u = i / 6; return [C + t * (1.98 + 0.75 * u * u + (o ? 0.34 : -0.02)), 0.62 - 0.55 * u, 2.4 + 1.75 * u]; }, A = q(i), B = q(i + 1); f.face([[A[0], -0.6, A[2]], [B[0], -0.6, B[2]], B, A], stone, { flags: F.PLAIN, out: [t * (o ? 1 : -1), 0, 0] }); }
        f.cyl(C + t * 2.9, 4.2, 0.36, -0.6, 0.12, stone, { n: 12 }); }
      for (const x of [-0.8, 0.8]) { const I = iron(k); for (const [w, y, h] of [[2.35, 0.35, 0.95], [3.95, LAND, 0.95]]) block(n, C + x, w, 0.05, 0.05, y, y + h, I); n.face([[C + x - 0.03, 1.32, 2.35], [C + x + 0.03, 1.32, 2.35], [C + x + 0.03, 0.72, 3.95], [C + x - 0.03, 0.72, 3.95]], I, { out: [0, 1, 0.3] }); }
      for (const x of [-2.35, 2.35]) { block(n, C + x, z + 0.12, 0.2, 0.2, 2.2, 2.62, lamp(k), 'flr', F.GLOW); block(n, C + x, z + 0.12, 0.27, 0.26, 2.62, 2.7, iron(k), 'flrtu'); } }
    bed(f, 0.4, a - 0.6, z, 1.15, 1); bed(f, b + 0.7, L - 0.4, z, 1.15, 4); }

  // ---- its west side: five storeys, the great gate under a tall gable
  { const f = front([-9.8, 8.4], [-7.9, -13.6]), n = f.near, L = f.L, z = 0.08, g = 3.62, E = 15.75, S1 = 13.05, rows = [[7.9, 1.5], [10.5, 1.5]];
    f.wall([0, z], [g - 1.6, z], -1, S1, brick, P); f.wall([g + 1.6, z], [L, z], -1, S1, brick, P); f.wall([g - 1.6, z], [g + 1.6, z], 3.6, S1, brick, P); f.arches([g - 1.6, z], [g + 1.6, z], -1.6, 3.6, stone, { w: 2.6, spring: 3.9, rise: 0.94, depth: 0.08, back: false }); f.wall([0, z], [L, z], S1, E, hung, P); course(f, 6.2, L, z, S1 - 0.12); course(f, 6.2, L, z, 4.05, 0.2); course(f, 6.2, L, z, 0.85, 0.2, 0.1);
    gable(f, g, 2.6, 0.3, E - 0.4, 18.7, 3.6, { y0: 6.9 }); lights(f, g, 0.3, 2.4, [[13.6, 1.5]]); lights(f, g + 1.1, 0.3, 1.2, [[11, 1.35]]);
    // the frontispiece: the arch between buttresses, a blind storey of two lights, an attic and a round-headed window
    f.arches([g - 2.6, 0.55], [g + 2.6, 0.55], -1.6, 4.1, stone, { w: 2.62, spring: 3.92, rise: 0.96, depth: 0.5, back: false }); archRing(n, g, 0.55, 2.7, -0.4, 2.3, 0.98, 0.26, 0.12, stone); for (const t of [-1, 1]) { const x = g + t * 2.6; f.wall([x, t > 0 ? 0.55 : -0.1], [x, t > 0 ? -0.1 : 0.55], -1.6, 8.6, stone, P); block(n, g + t * 2.2, 0.68, 0.6, 0.26, -1, 4.05, stone, 'flr'); }
    f.wall([g - 2.6, 0.55], [g + 2.6, 0.55], 4.1, 8.6, stone, P); f.cap(rect(g, 0.2, 5.2, 0.7), 8.6, stone); for (const [y, h] of [[4.05, 0.26], [6.5, 0.24], [8.4, 0.26]]) course(f, g - 2.7, g + 2.7, 0.5, y, h, 0.2);
    for (const x of [-1.15, 1.15]) n.open(g + x, 4.7, 0.55, 0.75, 1.45, lead, { m: 0.12 }); for (const x of [-1.7, 0, 1.7]) block(n, g + x, 0.6, 1.3, 0.08, 6.95, 8.15, stone, 'flrtu', F.TRIM); for (const t of [-1, 1]) block(n, g + t * 2.45, 0.7, 0.26, 0.3, 4.3, 8.4, stone, 'flr', F.TRIM);
    n.open(g, 8.75, 0.3, 2.1, 1.75, arch, { rise: 1.05, m: 0.24 });
    // the storeys beside it, a second gable, and stone round the last bay
    const G = 16.6; gable(f, G, 2, 0.3, E - 0.4, 18.2, 3.4); for (const y of [0.85, 4.05]) course(f, G - 2, G + 2, 0.3, y, 0.2);
    const X = [7.4, 9.7, 12, 14]; X.forEach((x, i) => { if (i < 4) { lights(f, x, z, 1.4, [...rows, [4.65, 2.15]]); lights(f, x, z, 1.35, [[13.75, 1.45]], lead); if (i) lights(f, x, z, 0.62, [[1.45, 1.35]]); } });
    lights(f, G, 0.3, 1.5, rows); lights(f, G, 0.3, 2.2, [[13.55, 1.5]]); for (const [y0, y1] of [[9.6, 10.35], [6.6, 7.75]]) block(n, G, 0.32, 1.85, 0.04, y0, y1, stone, 'f', F.TRIM); lights(f, G, 0.3, 0.7, [[4.8, 1.3]]); lights(f, G, 0.3, 2.3, [[1.45, 1.7]]);
    lights(f, 20.2, z, 1.4, [...rows, [4.65, 1.6]]); block(n, 20.3, z + 0.03, 3, 0.06, 13.4, 15.5, stone, 'flrtu', F.TRIM); for (const x of [-0.9, 0, 0.9]) n.open(20.3 + x, 13.7, z + 0.06, 0.6, 1.5, arch, { rise: 0.3, m: 0.05, proud: 0.03 });
    for (const x of [8.55, 14.35, 18.85]) downpipe(f, x, z, LAND, S1); bed(f, 6.6, L - 1.2, z, 1.2, 9, 1.15); }

  // ---- the main court's west range: two gables with tall windows, slates between them, broad groups of lights
  { const f = front([-58.9, 20.3], [-68, -1.3]), n = f.near, L = f.L, z = 0.1, E = 9.05, rows = [[1.5, 1.45], [4.25, 1.45], [7, 1.45]]; f.wall([0, z], [L, z], -1.6, E, brick, P); course(f, 0, L, z, 0.7, 0.2, 0.1);
    for (const [c, r] of [[6.9, 1.55], [15, 1.7]]) { gable(f, c, r, 0.32, E, 10.9, 3, { y0: -1.6, teeth: false }); n.open(c, 5.6, 0.32, 1.15, 3.3, lead, { m: 0.2 }); block(n, c, 0.36, 1.35, 0.08, 7.15, 7.3, stone, 'ftu', F.TRIM); }
    f.wall([8.45, z + 0.06], [13.3, z + 0.06], 6.85, E, hung, P); course(f, 8.45, 13.3, z, 6.65); for (let i = 0; i < 4; i++) lights(f, 9.2 + i * 1.12, z + 0.06, 0.6, [[7.3, 1.25]]); lights(f, 10.9, z, 2.7, rows.slice(1, 2)); lights(f, 10.9, z, 1.3, [[1.5, 1.45]]);
    for (const [x, w] of [[1.2, 1.35], [4, 2.7], [18.6, 3], [21.9, 1.6]]) lights(f, x, z, w, rows);
    // the door under the first gable, a niche and a pointed light under the second
    n.box(6.9, 0.5, 2.7, 0.36, -1, 2.55, stone, P); n.box(6.9, 0.54, 2.95, 0.5, 2.55, 2.75, stone, T); n.open(7.45, LAND, 0.68, 1.1, 2.3, oak, { rise: 0.35, m: 0.1 }); n.open(6.1, 0.8, 0.68, 0.55, 1.4, lead, { m: 0.08 }); n.open(6.9, 3.3, 0.32, 1, 1, lead, { m: 0.18 });
    for (const [x, s] of [[14.25, stone], [15.75, lead]]) n.open(x, 1.1, 0.32, 0.8, 1.8, s === stone ? arch : lead, { rise: 0.45, m: 0.16 });
    for (const x of [2.55, 8.55, 13.1, 20.4]) downpipe(f, x, z, LAND, E - 0.1); bed(f, 0.5, 5.2, z, 1.3, 2); bed(f, 8.7, 13, z, 1.3, 6); bed(f, 17, L - 1.6, z, 1.3, 11); }

  // ---- the arcade before the dining hall: five bays between pairs of columns, a door at each end, a lantern in every niche, a pierced parapet,
  // and over the middle bay an attic with a pediment, a great stone chimney rising behind it
  { const a = m.at(-38.4, 22.62, -172.2), n = a.near, S = 3.65, X = 10, Z = 0.5, C = Z + 0.34, glow = lamp(k), dark = iron(k), H = 3.25; // C: the columns' middle line
    a.arches([-2.5 * S, Z], [2.5 * S, Z], -1.8, H + 0.1, stone, { n: 5, w: 1.9, spring: 4, rise: 0.94, depth: 0.42, back: false }); for (const q of [-1, 1]) { a.wall(q < 0 ? [-X, Z] : [2.5 * S, Z], q < 0 ? [-2.5 * S, Z] : [X, Z], -1.8, H + 0.1, stone, P); a.wall([q * X, q < 0 ? 0 : Z], [q * X, q < 0 ? Z : 0], -1.8, H, stone, P); }
    a.box(0, 0.45, X * 2 + 0.2, 1.1, H, 3.85, stone, { ...P, sides: j => j === 2 ? false : null }); block(a, 0, 0.55, X * 2 + 0.7, 1.4, 3.85, 4.1, stone, 'flrtu', F.TRIM); a.box(0, 0.45, X * 2 + 0.1, 0.9, 4.1, 5.1, stone, { ...P, sides: j => j === 2 ? false : null }); block(a, 0, 0.5, X * 2 + 0.3, 1.1, 5.1, 5.28, stone, 'fblrt', F.TRIM);
    for (let i = -3; i < 3; i++) { const x = (i + 0.5) * S; block(n, x, C, 1.75, 0.62, -0.8, 0.02, stone, 'flrt'); for (const q of [-1, 1]) { const c = x + q * 0.6; block(n, c, C, 0.54, 0.66, -0.8, 0.5, stone, 'flrt'); a.lathe(c, C, [[0.26, 0.5], [0.26, 0.6], [0.205, 0.68], [0.2, 1.6], [0.175, H - 0.2], [0.25, H - 0.08]], stone, { n: 10, flags: F.TRIM }); block(n, c, C, 0.52, 0.52, H - 0.1, H, stone, 'flr', F.TRIM); block(n, c, 0.93, 0.44, 0.1, 4.12, 5.1, stone, 'flr', F.TRIM); }
      n.open(x, 1.1, Z, 0.56, 1.35, niche, { rise: 0.28, m: 0.05, proud: 0.03 }); block(n, x, Z + 0.17, 0.22, 0.22, 1.5, 1.93, glow, 'flr', F.GLOW); block(n, x, Z + 0.17, 0.3, 0.3, 1.93, 2.02, dark, 'flrtu'); block(n, x, Z + 0.17, 0.27, 0.27, 1.44, 1.5, dark, 'flrtu'); }
    for (let i = -2; i <= 2; i++) { const x = i * S; archRing(n, x, Z, 1.94, 0, 2.2, 0.96, 0.2, 0.07, stone); if (i) for (let j = -2; j <= 2; j++) n.open(x + j * 0.42, 4.4, 0.9, Math.abs(j) > 1 ? 0.24 : 0.32, 0.42, slot, { m: 0, proud: 0.03 });
      if (i) for (let j = -1; j <= 1; j++) for (const t of [-1, 1]) n.face([[-0.16, 0], [-0.1, 0], [0.16, 0.42], [0.1, 0.42]].map(([u, v]) => [x + j * 0.42 + t * u, 4.4 + v, 0.95]), stone, { ...T, out: [0, 0, 1] });
      if (i % 2 || !i) { a.open(x, 0.02, 0.1, 1.94, 3.12, arch, { rise: 0.94, m: 0 }); block(n, x, 0.3, 1.9, 0.4, -1, 0.05, stone, 'ft'); for (const y of [0.62, 2.12]) block(n, x, 0.2, 1.9, 0.12, y, y + 0.11, stone, 'ftu'); } else { a.open(x, -0.25, 0.1, 1.94, 3.39, oak, { rise: 0.94, m: 0 }); } }
    const W = 2.85, z = 0.86; a.box(0, z - 1.6, W * 2, 3.2, 4.1, 6.75, stone, { ...P, sides: j => j === 2 ? false : null }); block(n, 0, z - 0.05, W * 2 + 0.3, 0.5, 6.7, 6.92, stone, 'flrtu', F.TRIM); a.face([[-W - 0.2, 6.9, z + 0.06], [W + 0.2, 6.9, z + 0.06], [0, 8, z + 0.06]], stone, { out: [0, 0, 1] });
    for (const t of [-1, 1]) { const e = t * (W + 0.32); a.face([[e, 6.84, z + 0.24], [0, 8.06, z + 0.24], [0, 8.06, -2.6], [e, 6.84, -2.6]], brick, { flags: F.ROOF, out: [t, 1, 0] }); n.face([[e, 6.84, z + 0.24], [0, 8.06, z + 0.24], [0, 7.84, z + 0.24], [e - t * 0.5, 6.84, z + 0.24]], stone, { ...T, out: [0, 0, 1] }); n.face([[0, 7.84, z + 0.24], [e - t * 0.5, 6.84, z + 0.24], [e - t * 0.5, 6.84, z + 0.05], [0, 7.84, z + 0.05]], stone, { ...T, out: [-t * 0.3, -1, 0] }); }
    for (const x of [-W + 0.16, -1.3, 1.3, W - 0.16]) block(n, x, z + 0.05, 0.3, 0.12, 5.28, 6.7, stone, 'flr', F.TRIM); for (const [x, w] of [[0, 2], [-2, 0.85], [2, 0.85]]) block(n, x, z + 0.02, w, 0.05, 5.5, 6.5, stone, 'flrtu', F.TRIM); n.lathe(0, z + 0.06, [[0, 7.2], [0.3, 7.32], [0.3, 7.5], [0, 7.62]], stone, { n: 8, flags: F.TRIM });
    const s = m.at(-38.1, 29.9, 9.8); s.box(0, 0, 2.5, 1.5, 5, 11.1, stone, { ...P, foot: 5 }); s.near.band(rect(0, 0, 2.5, 1.5), 10.55, 0.2, 0.12, stone); s.near.band(rect(0, 0, 2.5, 1.5), 11, 0.22, 0.2, stone); for (const x of [-1.1, -0.4, 0.4, 1.1]) for (const t of [0, 180]) block(s.at(0, 0, t).near, x, 0.78, 0.2, 0.08, 6, 10.5, stone, 'flr', F.TRIM); }
}
