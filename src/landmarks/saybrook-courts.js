// The two courts of Saybrook College: Saybrook Court towards York Street, its paths crossing in a round of flagstones beside a raised terrace,
// and Killingworth Court towards High Street, a lawn that lies lower than the walks above it, behind walls of rubble. After photographs of
// 2010 to 2025, the state's aerial photos of 2019 and 2023 and its laser scan. The walls round them are in branford-saybrook.js (what stands
// out from them on the courts' side is here), whose Saybrook frame this is: x towards High Street, z away from Elm Street, y = 0 at 1.9 m. Trees and lamps stand in the packs.
import { ngon, offset, rect } from '../landmark-kit.js';
import { inRing } from '../util.js';
import { block, doorway, downpipe, iron, lantern, onLand, oriel, shield } from './college-parts.js';

export const name = 'Courts of Saybrook';
const FLAG = '#c3beb2', SLABS = ['#cfcabd', '#c8c4b9', '#d3cdbf', '#c5c2b9', '#cbc5b6'], MULCH = '#7b6553';
const some = i => (i * 0.6180339887 + 0.137) % 1, box = (x0, z0, x1, z1) => rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0);

const ROUND = [-21.8, 1.2, 2.35];
const LAWNS = [[[-27.1, -5], [-15.5, -5], [-15.2, -4.5], [-20.3, -1.1], [-23.1, -1], [-27.2, -4.4]], [[-30, -3.8], [-23.2, 0.9], [-30.1, 6.1]], [[-13.6, -3.2], [-13.6, 6.5], [-20.1, 1.5]], [[-27.3, 6.4], [-23.7, 3.8], [-20.5, 3.8], [-16.6, 6.9], [-21.4, 7.5]], box(14.4, -4.9, 29.4, 5.6)]; // as the survey has them
const BEDS = [ // earth: Saybrook Court's, then Killingworth's
  [[-30.4, -7.2], [-30.4, -15], [-14.2, -14.2], [-11.4, -11.6], [-14.3, -7.1]], [[-41, -10.6], [-33.6, -10.6], [-33.9, -5.2], [-41, -5.1]], box(-41, -2.2, -35.5, 4), box(-35.1, -4, -33.6, 6), ngon(-10.9, -4.3, 1.15, 14), box(-11.3, 2.6, -9.9, 8.3), [[-29.6, 10.9], [-17.4, 11.2], [-17.3, 9.9], [-13.9, 10], [-14.2, 12], [-16.4, 14.6], [-29.6, 14.6]],
  [[15.6, -8], [15.6, -13.5], [31.8, -13.5], [31.8, -8]], box(5.5, -5.4, 11.5, -0.9), [[5.5, 2.3], [11, 2.3], [10.8, 6.8], [5.5, 12.2]], [[29.6, -5], [31.3, -5], [32.3, -4], [32.3, 4.6], [31.3, 5.6], [29.6, 5.6]], [[15.4, 8.8], [32.2, 9.1], [31.9, 15.8], [27.3, 15.8], [27.1, 11.7], [20.5, 11.9], [16.2, 12.8]], [[36.6, -13.6], [42, -13.6], [42, -5.5], [36.6, -4.2]]];
const TERRACE = [[-9.75, -7], [-5.95, -7], [-5.95, -4.75], [-4.25, -4.75], [-4.25, 8.3], [-9.75, 8.3]], PATIO = box(36.2, -1.2, 41.6, 7), UP = 1.2; // raised floors, off the scan

export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, Y = k.at(-182.71, 38.68, -28.42, 1.9), n = Y.near, plain = c => k.style('limestone', { wall: c, mat: 'plain', trim: c, roof: c, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' } });
  const stone = k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', roof: '#7a7168', base: null, crenel: 0, win: { type: 'none' } }), lime = k.style('gothic', { wall: '#cbbea4', mat: 'ashlar', trim: '#cbbea4', base: null, crenel: 0, win: { type: 'none' } }), oak = k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', doorCol: '#96592f', base: null, crenel: 0, win: { type: 'door', w: 2, h: 5, sp: 9 } });
  const tudor = k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', glass: '#3c4552', base: null, crenel: 0, win: { type: 'tudor', w: 2, h: 5, sp: 9, sill: 1 } });
  const slab = SLABS.map(plain), cope = plain('#bfb9ab'), kerb = plain('#8d8f8a'), leaf = plain('#5f7f4a'), light = plain('#6f8f52'), ivy = plain('#5d7c40'), white = plain('#eceadb'), teak = plain('#a08c70'), red = plain('#a9573a'), steel = plain('#7f858a'), rope = plain('#ece6d6'), mill = plain('#b9a78c'), I = iron(k), tulips = ['#d9402f', '#ee8ea4', '#f4ecdd'].map(plain);
  const land = (x, z) => { const p = Y.pt([x, 0, z]); return k.ground(p[0], p[2]) - Y.y; }, on = (x, z, turn = 0) => onLand(Y, x, z, turn).near;
  const lie = (ring, s, h = 0.03) => n.face(ring.map(([x, z]) => [x, land(x, z) + h, z]), s, { ...T, out: [0, 1, 0] });

  // ---- the ground: large flagstones in uneven courses, the paths' own along them
  const solid = [...LAWNS, ...BEDS, TERRACE, PATIO]; let c = 0; const free = (x, z) => !solid.some(r => inRing(r, x, z)) && Math.hypot(x - ROUND[0], z - ROUND[1]) > ROUND[2];
  const courses = (x, z, turn, U, V, ok = () => true) => { const f = Y.at(x, z, turn), rows = Math.round(V / 1.05), h = V / rows, back = p => { const w = f.pt([p[0], 0, p[1]]), X = w[0] - Y.x, Z = w[2] - Y.z; return [X * Y.c - Z * Y.s, X * Y.s + Z * Y.c]; };
    for (let r = 0; r < rows; r++) for (let u = 0; u < U - 0.3;) { let w = 0.9 + some(++c) * 1.2; if (U - u - w < 0.8) w = U - u; const g = 0.022, a = u - U / 2, b = r * h - V / 2, P = [[a + g, b + g], [a + w - g, b + g], [a + w - g, b + h - g], [a + g, b + h - g]].map(back); u += w; if ([...P, back([a + w / 2, b + h / 2])].every(p => free(...p) && ok(...p))) lie(P, slab[Math.floor(some(c * 7) * 5)]); } };
  const cross = (x, z) => x > -30.2 && x < -13.4 && z > -5.2 && z < 7.4; // where the lawns and the crossing paths are
  for (const s of [[-38.6, -15, -30.3, 12], [-30.4, -7.2, -13.2, -5.1], [-13.5, -11.4, -4.4, 13.8], [-30.4, 7.6, -13.2, 11], [6.4, -11.2, 14.4, 14], [14.3, -8, 32.4, -4.95], [32.3, -13.4, 41.3, 17.4], [14.3, 5.65, 32.4, 9]]) Y.pave(box(...s), FLAG); // round the lawns, never over them
  Y.pave(ngon(...ROUND, 20), FLAG); for (const r of BEDS) Y.pave(r, MULCH);
  k.home(-203, 30); courses(-21.5, -0.6, 0, 34, 27, (x, z) => !cross(x, z)); for (const [x, z, a] of [[-26.2, -2.05, -36], [-17.3, -2, 34], [-26.4, 4.75, 35], [-17.1, 4.75, -36]]) courses(x, z, a, 6.6, 1.7, cross);
  for (const [r, m, R] of [[0, 6, 1.1], [1.14, 14, 2.3]]) for (let i = 0; i < m; i++) { const p = (q, t) => { const a = (i + t) / m * Math.PI * 2; return [ROUND[0] + Math.sin(a) * q, ROUND[1] + Math.cos(a) * q]; }; lie([p(r, 0.02), p(R, 0.01), p(R, 0.5), p(R, 0.99), ...(r ? [p(r, 0.98)] : [])], slab[Math.floor(some(++c * 7) * 5)]); }
  k.home(-162, 51); courses(23.9, 2, 0, 35, 31);

  // ---- walls of rubble under a broad pale coping, kerbs of dark stone round the beds, planting
  const wall = (p, q, top, th = 0.46, foot = -1.4) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), f = Y.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -Math.atan2(dz, dx) * 180 / Math.PI); block(f, 0, 0, L, th, foot, top - 0.13, stone); block(f, 0, 0, L + 0.1, th + 0.12, top - 0.13, top, cope, 'fblrt', F.TRIM); };
  const edge = (pts, h = 0.11) => pts.slice(1).forEach((q, i) => { const p = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]); block(on((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI), 0, 0, L + 0.1, 0.13, -0.3, h, kerb, 'fbt'); });
  const bush = (x, z, r, h = r * 1.3, s = c++ % 3 ? leaf : light) => on(x, z).lathe(0, 0, [[r * 0.75, -0.25], [r, h * 0.38], [r * 0.8, h * 0.78], [0, h]], s, { n: 7, soft: true });
  const row = (x0, z0, x1, z1, m, r, h) => { for (let i = 0; i < m; i++) { const t = m > 1 ? i / (m - 1) : 0, q = 0.85 + 0.3 * some(i + m); bush(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, r * q, h && h * q); } };
  const hydrangea = (x, z, r = 0.6) => { bush(x, z, r, r * 1.35, light); const g = on(x, z); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.92 * Math.sqrt((i + 0.6) / 9); g.ball(Math.cos(a) * q, Math.sin(a) * q, r * 1.38 - q * q / r * 0.75, 0.12, white, { n: 5, m: 3 }); } };
  const cover = (ring, h = 0.14) => { const L = ring.map(([x, z]) => land(x, z)), y = Math.max(...L); n.loft(ring, Math.min(...L) - 0.1, offset(ring, -0.18), y + h, ivy, { flags: F.PLAIN, top: true }); };
  const bench = (x, z, turn, w = 1.8) => { const f = on(x, z, turn); block(f, 0, 0.02, w, 0.5, 0.4, 0.46, teak, 'fbtlru'); block(f, 0, -0.27, w, 0.05, 0.84, 0.93, teak, 'fbt'); for (let i = 0; i < 7; i++) block(f, (i - 3) * w / 7.4, -0.27, w * 0.07, 0.04, 0.46, 0.84, teak, 'fb'); for (const t of [-1, 1]) { block(f, t * (w / 2 - 0.04), 0, 0.07, 0.56, 0.62, 0.68, teak, 'fblrt'); for (const q of [-0.26, 0.24]) block(f, t * (w / 2 - 0.04), q, 0.07, 0.07, -0.2, q < 0 ? 0.93 : 0.62, teak); } };
  const raised = (ring, s) => { Y.prism(ring, -1.4, UP, stone, { plain: true, top: false }); Y.cap(ring, UP, s, { flags: F.TRIM }); };

  // a battlement of three merlons, and a canted bay window under one
  const battled = (f, x, z, w, d, y) => { block(f, x, z, w, d, y, y + 0.3, lime, 'fblrt', F.TRIM); for (const i of [-1, 0, 1]) block(f, x + i * w * 0.38, z, w * 0.24, d, y + 0.3, y + 0.6, lime, 'fblrt', F.TRIM); };
  const bay = (f, w, d, y0, y1, rows, foot, arms) => { oriel(f, 0, 0, w, d, y0, y1, rows, lime, tudor, { c: d * 0.8, foot }); battled(f, 0, d / 2, w - d * 1.6, d, y1); if (arms) { block(f.near, 0, d + 0.02, 0.84, 0.16, y1, y1 + 0.74, lime, 'fblrt', F.TRIM); shield(f.near, 0, y1 + 0.62, d + 0.1, 0.6, arms); } };

  // ---- Saybrook Court
  k.home(-203, 30);
  edge([[-30.4, -11.4], [-30.4, -7.1], [-14.3, -7.1], [-11.6, -11.3]]); edge([[-38.6, -5.1], [-33.9, -5.2], [-33.6, -10.6], [-38.6, -10.6]]); edge([[-33.55, -4], [-33.55, 6]]); edge([[-29.6, 13.8], [-29.6, 10.9], [-17.4, 11.2], [-17.3, 9.9], [-13.9, 10], [-14.2, 11.8]]);
  row(-28.8, -9, -28.8, -11.3, 2, 0.65); row(-26.6, -8.7, -20.2, -8.7, 5, 0.6); row(-17.6, -10.8, -15, -10.8, 3, 0.65); row(-18.3, -8.8, -15.4, -8.4, 3, 0.5); row(-37.6, -9.6, -34.6, -9.6, 3, 0.65); row(-37.4, -6.4, -34.8, -6.4, 3, 0.55); row(-34.35, -3.4, -34.35, 5.4, 8, 0.5); row(-37.4, -1.6, -36.4, 0.4, 2, 0.5);
  for (const x of [-26.9, -22.6, -21.3, -20]) hydrangea(x, 11.9, 0.55); row(-18.9, 12.3, -18.6, 12.3, 1, 0.6); row(-16.4, 10.7, -14.8, 10.7, 2, 0.45); // (seen by no picture: the gardener names hydrangeas, azaleas and rhododendrons by the dining hall)
  wall([-35.35, 6], [-35.35, -4], 0.6 + land(-35.3, 1)); // guess: how high it is
  for (const x of [-26, -17.7]) { lie(box(x - 1.15, -8, x + 1.15, -7), slab[1], 0.05); bench(x, -7.45, 0); }
  { const [x, z] = [-10.9, -4.3]; cover(ngon(x, z, 1.12, 10), 0.2); }
  // the terrace along the middle range: round tables on it, tulips at its foot, steps up to it beside the way through
  raised(TERRACE, slab[1]); wall([-9.6, 8.3], [-9.6, -7], UP + 0.3); wall([-9.5, -6.85], [-6.1, -6.85], UP + 0.3); wall([-9.5, 8.15], [-4.3, 8.15], UP + 0.3);
  { const N = 8, foot = land(-5.5, -7.2), rise = (UP - foot) / N; n.at(-5.15, -4.75, 180, foot).steps(0, 0, 1.6, N, lime, { rise, run: 0.29 }); }
  for (const z of [-5, -0.5, 5.6]) { const g = n.at(-7.9, z, 20, UP); g.lathe(0, 0, [[0.05, 0], [0.05, 0.7], [0.62, 0.7], [0.62, 0.74], [0, 0.74]], steel, { n: 12 }); for (let i = 0; i < 4; i++) { const s = g.at(0, 0, i * 90); block(s, 0, 1, 0.42, 0.42, 0.4, 0.45, steel, 'fblrtu'); block(s, 0, 1.2, 0.42, 0.04, 0.45, 0.86, steel, 'fbt'); block(s, 0, 1, 0.06, 0.06, 0, 0.4, steel); } }
  edge([[-9.9, 2.55], [-11.35, 2.55], [-11.35, 8.35], [-9.9, 8.35]], 0.3); cover(box(-11.25, 2.65, -9.9, 8.25), 0.26);
  for (let i = 0; i < 60; i++) { const x = -11.1 + some(i * 3) * 1.05, z = 2.9 + i * 0.087, y = 0.34 + some(i * 5) * 0.12, g = on(x, z); g.loft(ngon(0, 0, 0.05, 4), y, ngon(0, 0, 0.08, 4), y + 0.14, tulips[i % 3], { flags: F.PLAIN, top: true }); }

  // on its walls: the bay in the south-west corner, the oriel over the door beside it, the oriel in the south range's gable, lead pipes
  { const f = Y.at(-38.7, 11.2, 90); f.box(0, 0.3, 1.7, 0.6, -1, 6.1, lime, { plain: true, sides: j => j === 2 ? false : null }); battled(f, 0, 0.3, 1.8, 0.7, 6.1); for (const y of [1.25, 4.2]) f.near.open(0, y, 0.6, 1.25, 1.45, tudor, { m: 0.1, proud: 0.05 }); }
  bay(Y.at(-33, 12.1, 180), 2, 0.7, 3.9, 6, [[4.3, 1.4]], 0.7); { const g = onLand(Y, -33, 12.1, 180); doorway(g, 1.15, 1.75, 0.6, lime, oak, { W: 2, H: 2.85, orders: 1, arms: 0 }); }
  bay(Y.at(-14.9, 11.85, 180), 2.8, 0.85, 4.1, 6.7, [[4.5, 1.6]], 0.9);
  for (const [x, z, a, y] of [[-38.7, 7.3, 90, 11.6], [-38.7, -2.95, 90, 11.8], [-12, 11.85, 180, 7]]) downpipe(Y.at(x, z, a), 0, 0, -0.6, y);

  // ---- the great hall's terrace over Branford's Great Court: a planted bed behind a low wall, and at both ends broad steps that spread round
  // the corner of the wing beside them, up to a door. The scan has its floor 0.9 m above the court, its edge at z = 27.5
  k.home(-181, 40); { const H = 0.92, E = 27.4, warm = plain('#bcab90'); Y.prism([[-11.95, 22.35], [-6.7, 22.35], [-6.7, 23.3], [14.65, 23.3], [14.65, E], [-11.95, E]], -1, H, warm, { plain: true, top: false }); Y.cap([[-11.95, 22.35], [-6.7, 22.35], [-6.7, 23.3], [14.65, 23.3], [14.65, E], [-11.95, E]], H, warm, { flags: F.TRIM });
    wall([-7.7, E + 0.1], [10.7, E + 0.1], H + 0.28); cover([[-6.4, 24.1], [10.4, 24.1], [10.4, 27.1], [-6.4, 27.1]], 0.1);
    for (const [a, b] of [[-11.7, -9.1], [12, 14.6]]) for (let i = 1; i < 5; i++) { const d = i * 0.38, r = [[a - d, E - 0.6], [a - d, E + d * 0.45], [a - d * 0.45, E + d], [b + d * 0.45, E + d], [b + d, E + d * 0.45], [b + d, E - 0.6]]; Y.prism(r, -1, H - i * 0.155, warm, { plain: true, top: false }); Y.cap(r, H - i * 0.155, warm, { flags: F.TRIM }); }
    block(Y, -9.99, 21.95, 2.5, 0.8, -0.5, 0.72, warm, 'fbt', F.TRIM); // inside the gate: half-way down to the passage
    const e = Y.at(13.52, 23.72, 0, H); block(e, 0, -0.22, 2.1, 0.42, -0.5, 3.6, stone, 'flrt'); doorway(e, 1.25, 2.05, 0.6, lime, oak, { W: 2.1, H: 3.5 }); } // the east door: in the photographs, not open here

  // ---- Killingworth Court
  k.home(-162, 51); const TOP = 0.12; // the walls' coping, level all along: a seat's height over the walks, waist-high over the lawn
  wall([14.15, -5.2], [29.6, -5.2], TOP, 0.5); wall([29.4, -5.2], [29.4, 5.7], TOP, 0.42); wall([6.4, -5.65], [11.5, -5.65], TOP, 0.5);
  for (const [x, r] of [[30, 0.72], [30.75, 0.62]]) row(x, -4.4 + (x > 30.5) * 0.5, x + 0.1, 4.9, 8, r, 1.05); cover([[31.1, -4.8], [32.2, -3.9], [32.2, 4.5], [31.1, 5.4]], 0.12);
  edge([[29.8, -5.05], [31.3, -5.05], [32.35, -4], [32.35, 4.6], [31.3, 5.65], [29.7, 5.65]]);
  // lilies at the wall's foot, along the lawn
  for (let i = 0; i < 36; i++) { const g = on(14.6 + i * 0.405, -4.6 + 0.14 * some(i)); for (let j = 0; j < 7; j++) { const a = j * 2.4 + i, h = 0.5 + 0.25 * some(i * 7 + j), C = Math.cos(a), D = Math.sin(a), q = [[-D * 0.05, 0, C * 0.05], [D * 0.05, 0, -C * 0.05], [C * 0.3, h, D * 0.3]]; for (const o of [1, -1]) g.face(q, j % 3 ? light : leaf, { flags: F.PLAIN, out: [C * o, 0.2 * o, D * o] }); } }
  // down to the lawn's walk from the High Street side: three broad steps and a rail
  for (let i = 0; i < 3; i++) block(Y, 29.25 + i * 0.45, 7.2, i < 2 ? 0.46 : 0.7, 2.9, -1.2, land(28.6, 7.2) + 0.1 * (i + 1), lime, 'fblrt', F.TRIM);
  { const a = land(28.6, 6), x0 = 28.95, x1 = 30.5; for (const [x, y] of [[x0, a], [x1, a + 0.3]]) block(n, x, 5.95, 0.05, 0.05, y - 0.1, y + 0.9, I); for (const t of [-1, 1]) n.face([[x0, a + 0.86, 5.95 + t * 0.03], [x1, a + 1.16, 5.95 + t * 0.03], [x1, a + 1.22, 5.95 + t * 0.03], [x0, a + 0.92, 5.95 + t * 0.03]], I, { ...T, out: [0, 0, t] }); }
  // the millstone and the stone bench behind it
  { const g = on(12.7, 0.7); g.cyl(0, 0, 0.86, -0.1, 0.05, mill, { n: 18, flags: F.TRIM }); g.cyl(0, 0, 0.17, 0, 0.06, kerb, { n: 8, flags: F.TRIM }); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, p = (r, t) => [Math.sin(a + t) * r, 0.056, Math.cos(a + t) * r]; g.face([p(0.25, -0.05), p(0.8, -0.018), p(0.8, 0.018), p(0.25, 0.05)], kerb, { ...T, out: [0, 1, 0] }); } }
  { const g = on(14.75, 0.7, 90); block(g, 0, 0, 3, 0.5, 0.42, 0.54, lime, 'fblrtu', F.TRIM); for (const x of [-1.2, 0, 1.2]) block(g, x, 0, 0.26, 0.38, -0.2, 0.42, lime); }
  // the door named for Noah Webster, white hydrangeas either side of the path to it
  { const g = onLand(Y, 6.36, 0.7, 90); doorway(g, 1.35, 2.15, 0.55, lime, oak, { W: 3, H: 3.75, over: 0.5, orders: 1, arms: 0.55 }); g.near.at(0, 0.22).steps(0, 0, 2.2, 2, lime, { rise: 0.1, run: 0.34 }); }
  edge([[6.4, -0.85], [10.6, -0.85], [11.55, -1.8], [11.55, -5.4]]); edge([[6.4, 2.3], [10, 2.3], [11.05, 3.2], [10.85, 6.8], [6.5, 11.5]]);
  for (const [x, z] of [[8.7, -1.7], [9.9, -1.9], [10.7, -2.9], [8.6, 3.2], [9.8, 3.5]]) hydrangea(x, z, 0.62); cover([[6.6, -5.2], [6.6, -2.6], [9.6, -3], [10.8, -4], [11.2, -5.2]]); row(7.3, -1.7, 7.3, -1.7, 1, 0.55); row(7.2, 3.4, 7.2, 8.4, 5, 0.75); row(9.3, 5, 9.6, 6.6, 2, 0.6);
  // ---- what stands out from Killingworth's walls. Measured in the photographs of 2010, 2014 and 2017; the bays stand over the windows of the wall,
  // and where those are elsewhere than in truth a skin of the same stone hides them
  const skin = (f, w, y0, y1) => f.box(0, 0.03, w, 0.06, y0, y1, stone, { plain: true, sides: j => j === 2 ? false : null });
  bay(Y.at(9.5, -11.15), 2.9, 0.75, 4.1, 9.5, [[4.5, 1.45], [7.7, 1.45]], 0.85, plain('#4f7393')); bay(Y.at(16.15, -11.15), 3, 0.75, 4.1, 9.5, [[4.5, 1.45], [7.7, 1.45]], 0.85, plain('#c2a052'));
  for (const [x, y] of [[7.85, 12.4], [14.2, 12.5], [17.95, 12.7]]) downpipe(Y.at(x, -11.15), 0, 0, -0.6, y); block(n, 14.2, -11.1, 13.2, 0.16, 10.25, 10.42, lime, 'fbtu', F.TRIM);
  { const g = onLand(Y, 12.4, -11.15); doorway(g, 1.15, 2.2, 0.35, lime, oak, { W: 2.1, H: 3, orders: 1, arms: 0 }); lantern(g, 0, 3.15, 0); }
  // the stair across the corner, its little door under a lantern
  { const r = [[6.4, -9.95], [7.6, -11.15], [6.4, -11.15]]; Y.prism(r, -1, 12.6, stone, { plain: true, sides: j => j ? false : null }); const g = onLand(Y, 7, -10.55, 45); doorway(g, 0.85, 1.75, 0.5, lime, oak, { W: 1.6, H: 2.75, orders: 1, arms: 0 }); lantern(g, 0, 2.95, 0.05); for (const y of [4.6, 7.8, 10.7]) g.near.open(0, y, 0, 0.5, 1.3, tudor, { m: 0.12 }); }
  // the gabled block: buttresses at its corners, one great bay window two storeys high
  { const f = Y.at(25.85, -9); skin(f, 6.1, 7, 13.1); bay(f, 3.2, 1, 7.35, 12.9, [[7.8, 1.5], [11, 1.5]], 1); for (const t of [-1, 1]) { f.buttress(t * 3.2, 0, -1, 11.2, 0.75, 0.75, stone, { steps: [[4, 0.75], [9.3, 0.6], [11.2, 0.4]] }); for (const y of [7.8, 11]) f.near.open(t * 2.2, y, 0.06, 0.5, 1.5, tudor, { m: 0.12 }); } }
  // round Webster's door: two buttresses, each with a beast sitting on its top, and lead pipes
  { const f = Y.at(6.4, 0.7, 90); skin(Y.at(6.4, 0.8, 90), 3.7, 3.4, 10.2); f.near.open(0, 4.1, 0.06, 1.3, 1.35, tudor, { m: 0.14 }); f.near.open(0, 7.8, 0.06, 0.5, 1.4, tudor, { m: 0.12 }); block(n, 6.42, 1.5, 0.2, 22.9, 10.25, 10.42, lime, 'rtu', F.TRIM);
    for (const t of [-1.66, 1.42]) { f.buttress(t, 0, -1, 7.8, 0.55, 0.75, stone, { steps: [[3.4, 0.75], [5.9, 0.6], [7.8, 0.4]] }); const g = f.near.at(t, 0.26); g.loft(rect(0, 0, 0.5, 0.5), 7.8, rect(0, 0, 0.26, 0.24), 8.7, lime, { flags: F.PLAIN, top: true }); g.ball(0, 0.08, 8.85, 0.2, lime, { n: 6, m: 4 }); } }
  for (const [z, y] of [[-1.05, 12.2], [-4.1, 12.4]]) downpipe(Y.at(6.4, z, 90), 0, 0, -0.6, y);
  { const g = Y.at(34.8, 15.12, 180).near; for (const t of [-1, 1]) shield(g, t * 1.3, 4.1, 0.02, 0.55, lime); } // Yale's and Harvard's, left plain
  // the beds under the walls
  edge([[15.6, -11], [15.6, -7.95], [31.85, -7.95], [31.85, -10]]); row(17, -9.9, 20.4, -9.9, 4, 0.6); row(22, -8.6, 29.8, -8.5, 7, 0.36); edge([[36.55, -13.4], [36.55, -4.2], [41.3, -5.45]]); row(37.6, -12.4, 37.6, -5.9, 6, 0.6); row(39.6, -12.4, 39.6, -7.6, 4, 0.75);
  edge([[16.2, 12.6], [15.4, 8.8], [32.2, 9.1], [31.95, 15]]); row(17, 10, 26, 10.2, 8, 0.6); row(28.2, 10.4, 31, 10.4, 3, 0.65); row(28.4, 13, 30.8, 13.2, 3, 0.7);
  // the walled patio of the house on High Street, with its red chairs (private: no way in from the court)
  raised(PATIO, slab[3]); for (const [p, q] of [[[36.35, 7], [36.35, -1.2]], [[36.2, -1.05], [41.4, -1.05]], [[36.2, 6.85], [41.4, 6.85]]]) wall(p, q, UP + 0.45);
  { const g = n.at(38.6, 3, 90, UP); block(g, 0, 0, 2.4, 1, 0.68, 0.75, red, 'fblrtu'); for (const x of [-1, 1]) block(g, x, 0, 0.09, 0.8, 0, 0.68, red); for (const x of [-0.8, 0, 0.8]) for (const t of [0, 180]) { const s = g.at(x, 0, t).at(0, 0.85); block(s, 0, 0, 0.5, 0.48, 0.38, 0.44, red, 'fblrtu'); block(s, 0, 0.24, 0.5, 0.05, 0.44, 0.98, red, 'fblrt'); block(s, 0, 0, 0.4, 0.4, 0, 0.38, red); } }
  // a hammock on the lawn, as every spring
  { const g = on(20.5, -1, 12), N = 8, sag = t => 0.5 + 0.7 * (2 * t - 1) ** 2; g.sheet(Array.from({ length: N + 1 }, (_, i) => { const t = i / N, w = 0.1 + 0.45 * Math.sin(t * Math.PI), x = -1.6 + 3.2 * t; return [[x, sag(t) + 0.06, -w], [x, sag(t), 0], [x, sag(t) + 0.06, w]]; }), rope, { flags: F.PLAIN, both: true }); block(g, 0, 0, 2.8, 0.07, 0.03, 0.1, ivy, 'fbt');
    for (const t of [-1, 1]) { block(g, t * 1.1, 0, 0.07, 1.1, 0.02, 0.09, ivy, 'fblrt'); for (const s of [-0.035, 0.035]) g.face([[t * 1.1, 0.06, s], [t * 1.2, 0.06, s], [t * 1.75, 1.3, s], [t * 1.65, 1.3, s]], ivy, { out: [0, 0, s] }); } }
}
