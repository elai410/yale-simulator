// Richard C. Lee United States Courthouse, Church Street (James Gamble Rogers, 1919), built as post office and courthouse: Tennessee
// marble, a temple front of ten Corinthian columns before bronze screens. Plan and heights from the scan, the fronts off photographs.
import { rect } from '../landmark-kit.js';
import { block3, blocks, corinthian, flag, flatCorinthian, handrail, letters, planter, pole, run } from './classical-parts.js';
import { pediment } from './green-churches.js';
import { arc, frame, slab } from './trinity-green.js';

export const name = 'Federal Courthouse', replaces = ['w218096767'];
export const styles = { m4820: ['limestone', { wall: '#cdc8c1', trim: '#d6d1ca', roof: '#5b5c60', roofMat: 'flat', win: { type: 'none' }, base: null, cornice: null, door: 0 }] }; // the low passage along the back
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16;

export function build(k) {
  const none = { type: 'none' }, marble = { wall: '#cdc8c1', trim: '#d6d1ca', roof: '#c9c4bd', roofMat: 'flat', win: none, base: null, cornice: null, glass: '#4a525b' }, S = o => k.style('limestone', { ...marble, ...o }), flat = (c, o) => S({ mat: 'plain', wall: c, trim: c, roof: c, ...o }), panes = { type: 'curtain_wall', w: 1.4, h: 2.4 };
  const M = S({}), T = flat('#d6d1ca'), shade = flat('#b5afa7'), cut = flat('#9d968e'), step = flat('#bdb4a8'), roof = S({ roof: '#a5a19a' }), glass = S({ trim: '#c3bdb5', win: panes }), bar = flat('#5d5349'), court = S({ win: { type: 'punched', w: 1.5, h: 2.2, sp: 3.15, sill: 1.1 }, floorH: 4.6 }), sky = S({ roof: '#8d9ea1' });
  const bronze = flat('#51463b'), relief = flat('#75675a'), grille = flat('#51463b', { doorCol: '#41382f', win: { type: 'louvre', w: 1.9, h: 6 } }), upper = flat('#51463b', { glass: '#47525c', win: panes }), door = flat('#51463b', { doorCol: '#3f362e', win: { type: 'door', w: 1.5, h: 2.7 } }), green = flat('#6d8250'), white = flat('#e4e1da');
  k.home(223, 432);
  const f = k.at(222.81, 432.06, -118.14, -4.5), n = f.near; // +z looks over Church Street to the Green, x = 0 is the axis of the portico
  const F = 0.6, C = 12.2, K = 15.3, A = 19.15, HW = 22, SW = 21.35, Z1 = 30.2, Z0 = 19.2, ZB = -32.3, PX = 14.9, ZE = 32.17, B = 3.19; // floor, foot of the entablature, top of the cornice and of the attic; half widths; front, rear part, back; the portico's half width and front; one bay

  // ---- the walls: a front pavilion with blank ends, and a long body behind it round a court
  const body = [[-PX, ZE], [PX, ZE], [PX, Z1], [HW, Z1], [HW, Z0], [SW, Z0], [SW, ZB], [-SW, ZB], [-SW, Z0], [-HW, Z0], [-HW, Z1], [-PX, Z1]], open = [...body.slice(2), body[11]], walls = body.slice(2);
  for (let i = 0; i + 1 < walls.length; i++) f.wall(walls[i], walls[i + 1], -1.5, K, M, PL); for (const e of [-1, 1]) f.wall([e * 14.3 - 0.55, Z1], [e * 14.3 + 0.55, Z1], -1.5, C, M, PL);
  run(f, walls, [[0.26, -1.5], [0.26, F], [0.14, F + 0.14], [0.14, F + 0.55], [0, F + 0.65]], T);
  run(f, body, [[0, C], [0.07, C], [0.07, C + 0.42], [0.13, C + 0.42], [0.13, C + 0.84], [0.24, C + 0.92], [0.24, C + 1.02], [0, C + 1.04]], T, { closed: true }); run(f, body, [[0, 13.95], [0.2, 14.12], [0.2, 14.44], [0.94, 14.44], [0.94, 14.72], [1, 14.76], [0, 14.8]], T, { closed: true });
  run(f, [[PX, Z1], ...walls.slice(1, -1), [-PX, Z1]], [[1, 14.76], [1.14, K], [-0.4, K + 0.06]], T);
  body.forEach((a, i) => { const b = body[(i + 1) % body.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 1.5) blocks(n, a, b, 14.2, 0.25, 0.3, 0.86, L > 40 ? 0.86 : 0.62, T); });
  const attic = [[-21.7, 29.9], [-14.6, 29.9], [-14.6, 29.55], [14.6, 29.55], [14.6, 29.9], [21.7, 29.9], [21.7, 19], [21.05, 19], [21.05, -32], [-21.05, -32], [-21.05, 19], [-21.7, 19]];
  f.prism(attic, K - 0.1, A, M, NT); run(f, attic, [[0.1, K], [0.1, K + 0.45], [0, K + 0.5]], T, { closed: true }); run(f, attic, [[0, 18.45], [0.1, 18.52], [0.1, 18.7], [0.34, 18.95], [0.34, A], [-0.35, A + 0.04], [-0.35, 18.9]], T, { closed: true });
  for (const [x, z, w, d] of [[0, 18.65, 43, 21.5], [0, -24.8, 42, 14.2], [15.2, -4.9, 11.6, 25.8], [-15.2, -4.9, 11.6, 25.8]]) f.cap(rect(x, z, w, d), 18.95, roof); f.box(15.55, -23.2, 5.4, 17.2, 18.9, 21.7, shade, { ...PL, roof });
  const q = [[-9.45, 8.1], [9.45, 8.1], [9.45, -17.8], [-9.45, -17.8]]; q.forEach((a, i) => f.wall(q[(i + 1) % 4], a, 9.3, 19.1, court)); f.at(0, -4.85, 90).gable(0, 0, 25.9, 18.9, 9.6, 3.9, sky, { ov: 0, hip: 9.4 }); // the court: a glass roof over the old mail room

  // ---- the long sides and the back: tall windows between pilasters, small ones under the cornice and in the attic
  const win = (g, x, y, z, w, h, cuts) => { g.open(x, y, z, w, h, glass, { m: 0.16, proud: 0.08 }); const m = g.near; m.box(x, z + 0.11, 0.1, 0.08, y, y + h, bar, { ...NT, sides: j => j === 2 ? false : null }); for (const t of cuts) m.box(x, z + 0.1, w - 0.2, 0.08, y + h * t, y + h * t + 0.1, bar, { ...NT, sides: j => j ? false : null }); };
  const bay = (g, x, z, za, tall = true) => { if (tall) { win(g, x, 1.95, z, 1.55, 5.1, [0.27, 0.54, 0.8]); g.near.box(x, z + 0.1, 2.1, 0.2, 1.65, 1.8, T, PL); } win(g, x, 9.25, z, 1.55, 2.05, [0.5]); win(g, x, 16.25, za, 1.35, 1.55, []); };
  const pilaster = (g, x, z, w, lite) => { g.box(x, z + 0.12, w, 0.24, F + 0.6, C - w * 1.05, M, { ...NT, sides: j => j === 2 ? false : null }); g.near.box(x, z + 0.18, w + 0.26, 0.36, F + 0.12, F + 0.5, T, { ...NT, sides: j => j === 2 ? false : null }); g.near.box(x, z + 0.15, w + 0.14, 0.3, F + 0.5, F + 0.68, T, { ...PL, sides: j => j === 2 ? false : null }); flatCorinthian(g, x, z, C, w, 0.24, T, { lite }); };
  for (const s of [-1, 1]) { const g = f.at(0, 0, s * 90), st = (Z0 - ZB) / 12, u = z => -s * z; for (let i = 0; i < 12; i++) bay(g, u(Z0 - (i + 0.5) * st), SW, 21.05); for (let i = 1; i < 13; i++) pilaster(g, u(Z0 - i * st + (i === 12 ? 0.7 : 0)), SW, 1.1, true); for (const z of [29.35, 20.1]) pilaster(g, u(z), HW, 1.25); }
  { const g = f.at(0, 0, 180); for (let i = 0; i < 9; i++) bay(g, (i - 4) * 4.5, -ZB, 32, i % 8 === 0); } // a low brick annex hides the rest of the tall ones

  // ---- the portico
  for (let i = 0; i < 10; i++) corinthian(f, (i - 4.5) * B, 31.62, F, C, 0.58, M, T);
  for (const e of [-1, 1]) { pilaster(f, e * 14.9, Z1, 1.7); pilaster(f, e * 21.05, Z1, 1.25); f.wall([e * 13.75, e < 0 ? Z1 : 27.4], [e * 13.75, e < 0 ? 27.4 : Z1], F, 13, M, PL); f.wall([e * PX, e < 0 ? Z1 : ZE], [e * PX, e < 0 ? ZE : Z1], C, K - 0.6, M, PL);
    n.face(arc(e * 18, F + 2.75, 0.8, 0.8, 8).concat([[e * 18 - 0.8, F + 0.65], [e * 18 + 0.8, F + 0.65]]).map(p => [p[0], p[1], Z1 + 0.04]), shade, { out: [0, 0, 1] }); frame(n, e * 18, F + 2.75, Z1, 0.8, 0.8, F + 0.65, 0.2, 0.12, T); } // blind doors in the flanks
  f.wall([-PX, ZE], [PX, ZE], C, K - 0.5, M, PL); slab(f, 0, 31.6, 2 * PX - 0.12, 0.98, C + 0.01, C + 1, T); f.cap(rect(0, 29.3, 27.6, 3.9), 12.95, shade, { flags: 4, up: false }); f.box(0, 30.35, 2 * PX, 5.9, -1.5, F, step, PL);
  f.wall([-13.75, 27.4], [13.75, 27.4], F, 13, M, PL); for (let i = 0; i < 10; i++) n.box((i - 4.5) * B, 27.47, 1.34, 0.14, 11.3, 11.6, T, { ...NT, sides: j => j === 2 ? false : null });
  for (let i = 0; i < 9; i++) { const x = (i - 4) * B, way = i % 2 === 0 && i > 1 && i < 8; // bronze screens as high as the hall behind, a carved band, and a window above it
    f.open(x, F, 27.4, 1.86, 6.9, grille, { m: 0.1, proud: 0.07 }); f.box(x, 27.47, 2.06, 0.15, F + 6.95, F + 7.85, relief, { ...NT, sides: j => j ? false : null }); f.open(x, F + 7.9, 27.4, 1.86, 2.6, upper, { m: 0.1, proud: 0.07 }); n.box(x, 27.52, 0.1, 0.08, F + 7.9, F + 10.5, bronze, { ...NT, sides: j => j === 2 ? false : null });
    for (const e of [-1.5, -0.5, 0.5, 1.5]) n.box(x + e * 0.37, 27.52, 0.07, 0.1, F, F + 6.9, relief, { ...NT, sides: j => j === 2 ? false : null }); for (const y of [2.72, 4.1, 5.5]) n.box(x, 27.51, 1.7, 0.1, F + y, F + y + 0.12, relief, { ...NT, sides: j => j ? false : null }); n.box(x, 27.57, 0.62, 0.1, F + 7.15, F + 7.65, bronze, { ...NT, sides: j => j ? false : null });
    if (way) { n.open(x, F, 27.4, 1.5, 2.62, door, { m: 0.12, proud: 0.27 }); } }
  letters(n, 'UNITED STATES POST OFFICE AND COURT HOUSE', 0, 13.36, ZE + 0.02, 0.46, cut); letters(n, 'T·EATON', -18.2, 13.36, Z1 + 0.02, 0.46, cut); letters(n, 'NEWMAN', 18.2, 13.36, Z1 + 0.02, 0.46, cut);
  pediment(f, 0, ZE, 14.77, 15.9, 4.62, 0.62, 1, T, M); f.at(0, 31.35, 90).gable(0, 0, 3.65, 31.8, 14.77, 4.62, roof, { ov: 0, ends: false });
  for (const e of [-1, 1]) for (let i = 0; i < 21; i++) { const x = 0.33 + i * 0.66; block3(n, e * x, ZE, 0.28, 0.72, 14.77 + 4.62 * (1 - x / 15.9) - 0.98, 0.24, T); }

  // ---- the crest of the attic: palmettes along the front, taller ones at the corners and on the pediment
  const palm = (x, y, z, h, turn = 0) => { const g = n.at(x, z, turn, y); g.box(0, 0, h * 0.62, h * 0.24, 0, h * 0.2, T, PL); for (const e of [-1, 1]) for (const a of [-62, -31, 0, 31, 62]) { const c = Math.cos(a / 57.3), t = Math.sin(a / 57.3), l = h * (0.8 - Math.abs(a) / 210), w = h * 0.13, P = (u, v) => [u * c + v * t, h * 0.18 - u * t + v * c, e * 0.05 * h]; g.face([P(0, 0), P(w, l * 0.6), P(0, l), P(-w, l * 0.6)], T, { flags: TRIM, out: [0, 0, e] }); } };
  const crest = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.29578), m = Math.round(L / 0.9), h = [[-0.4, 0], [0.4, 0], [0.4, 0.14], [0.2, 0.3], [0, 0.46], [-0.2, 0.3], [-0.4, 0.14]]; g.box(0, 0, L, 0.16, A, A + 0.2, T, PL); for (let i = 0; i < m; i++) for (const e of [-1, 1]) g.near.face(h.map(([u, v]) => [(i + 0.5 - m / 2) * L / m + u, A + 0.2 + v, e * 0.05]), T, { flags: TRIM, out: [0, 0, e] }); };
  crest([-21.6, 30], [-14.5, 30]); crest([-14.5, 29.65], [14.5, 29.65]); crest([14.5, 30], [21.6, 30]); crest([21.8, 29.9], [21.8, 19]); crest([-21.8, 19], [-21.8, 29.9]);
  for (const e of [-1, 1]) { palm(e * 21.7, A, 30, 1.25, e * 45); palm(e * 14.6, A, 30, 1.05); palm(e * 21.8, A, 19.2, 1, 90); } palm(0, 19.36, 32.7, 1.5);

  // ---- the ground: steps down to Church Street, the ends' planted beds, a flag
  for (let i = 0; i < 5; i++) f.box(0, 33.47 + i * 0.34, 2 * PX, 0.34, -1.5, F - 0.16 * (i + 1), step, { ...PL, roof: step, sides: j => j ? false : null });
  for (const e of [-1, 1]) { f.box(e * 15.4, 32.7, 1.1, 4.9, -1.5, F + 0.07, T, PL); planter(f, e * 19.25, 32.7, 6.5, 4.3, -1.5, 0.32, T, green, [[e * 17.6, 33.9, 0.62], [e * 19, 34, 0.7], [e * 20.6, 33.8, 0.6]]); }
  for (const x of [-9.57, -3.19, 3.19, 9.57]) for (const e of [-1, 1]) handrail(f, [x + e * 0.62, F, 33.25], [x + e * 0.62, -0.32, 34.9], bar);
  pole(f, -21.6, 34.2, 0.3, 14.6, 0.09, white, flat('#b89a52')); flag(f, -21.6, 12.9, 34.2, 2.5, 1.5, 205, [flat('#a4423f'), white, flat('#3f4b6e')]);
  f.light(0, 0.8, 38, 19, 15, 0.38); f.pave(rect(0, 34.5, 46, 6.5));
}
