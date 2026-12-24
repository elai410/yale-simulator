// New Haven County Courthouse, Elm and Church Streets (Allen & Williams, 1914): white marble, a temple front of six Ionic columns between
// two seated statues, and a second colonnade along Church Street. Plan and heights from the scan, the fronts off photographs.
import { chamfer, ngon, offset, rect } from '../landmark-kit.js';
import { pediment } from './green-churches.js';
import { slab } from './trinity-green.js';

export const name = 'New Haven County Courthouse', replaces = ['w114670805'];
const PL = { plain: true }, NT = { plain: true, top: false }, OUT = { out: [0, 0, 1] }, TRIM = 16, open3 = { plain: true, sides: j => j === 2 ? false : null }, bare3 = { ...open3, top: false };

export function build(k) {
  const none = { type: 'none' }, marble = { wall: '#dedcd6', trim: '#e6e4de', roof: '#d3d0c8', roofMat: 'flat', win: none, base: null, cornice: null, glass: '#465059' }, S = o => k.style('limestone', { ...marble, ...o }), flat = (c, o) => S({ mat: 'plain', wall: c, trim: c, roof: c, ...o });
  const M = S({}), T = flat('#e6e4de'), shade = flat('#c8c5bc'), relief = flat('#a9a69e'), roof = S({ roof: '#b4b0a7' }), glass = S({ trim: '#b3a488', win: { type: 'curtain_wall', w: 1.4, h: 2.3 } }), bar = flat('#b3a488');
  const bronze = flat('#413433'), bglass = flat('#413433', { win: { type: 'curtain_wall', w: 1.4, h: 2.3 }, glass: '#56626b' }), figure = flat('#6b6c6b'), chair = flat('#4f5051'), lamp = flat('#34383a', { doorCol: '#f3e6c8' }), globe = flat('#ebe7dc', { doorCol: '#ffe9bd' }), step = flat('#c2baab');
  k.home(270, 182);
  const f = k.at(271.54, 182.65, -28.54, -3.6), n = f.near; // +z looks over Elm Street to the Green, x = 0 is the axis of the portico
  const B = 2.3, F = 2.4, C = 16.25, E = 18.9, HW = 16.1, Z1 = 36.5, Z0 = 18.9, ZC = -1.9, ZR = -22.7, ZB = -40.3, EX = 18.5, WX = 21.3; // base, floor, foot of the entablature and of the cornice; the body's half width, its front and back; the middle block's centre; the rear part; the middle block's sides

  // ---- the parts every side is made of
  const win = (g, x, y, z, w, h, t = 0.68) => { g.open(x, y, z, w, h, glass, { m: 0.14, proud: 0.1 }); g.near.box(x, z + 0.13, 0.09, 0.1, y, y + h, bar, { ...NT, sides: j => j === 2 ? false : null }); g.near.box(x, z + 0.12, w, 0.1, y + h * t, y + h * t + 0.09, bar, open3); };
  const trio = (g, x, z, hood = true) => { // the three windows of a bay
    const m = g.near; win(g, x, 12.4, z, 1.35, 2.15); win(g, x, 7.95, z, 1.35, 2.3); win(g, x, 3.6, z, 1.5, 2.3); m.box(x, z + 0.09, 2.5, 0.18, 7.2, 7.42, T, PL); m.box(x, z + 0.05, 2.3, 0.1, 6.35, 6.95, shade, PL); for (let i = 0; i < 5; i++) m.box(x + (i - 2) * 0.44, z + 0.12, 0.26, 0.08, 6.5, 6.8, T, open3);
    if (hood) { m.box(x, z + 0.18, 2.2, 0.4, 10.75, 10.98, T, PL); m.face([[x - 1.1, 10.98, z + 0.36], [x + 1.1, 10.98, z + 0.36], [x, 11.6, z + 0.36]], T, OUT); for (const e of [-1, 1]) m.face([[x + e * 1.2, 10.98, z + 0.42], [x, 11.66, z + 0.42], [x, 11.66, z], [x + e * 1.2, 10.98, z]], T, { flags: TRIM, out: [e, 1, 0] }); }
  };
  const pilaster = (g, x, z, w = 1.25) => { g.box(x, z + 0.14, w, 0.28, 2.9, 15.7, M, bare3); const m = g.near; m.box(x, z + 0.2, w + 0.34, 0.44, B, 2.75, T, open3); m.box(x, z + 0.17, w + 0.16, 0.36, 2.75, 2.95, T, open3); m.box(x, z + 0.17, w + 0.14, 0.36, 15.65, 15.85, T, open3); m.box(x, z + 0.2, w + 0.34, 0.44, 16.05, C + 0.02, T, open3); };
  const wall = (g, a, b, z, i = 1, j = 1) => { const u = a - 0.24 * i, v = b + 0.24 * j; g.wall([a, z], [b, z], B, E, M, PL); g.wall([u, z + 0.24], [v, z + 0.24], -1.5, B, M, PL); g.face([[a, B, z], [b, B, z], [v, B, z + 0.24], [u, B, z + 0.24]], T, { out: [0, 1, 0] }); }; // i, j: the wider foot goes round an outer corner at that end (1), into an inner one (-1), or simply on (0)
  const crown = (ring, y = E) => { f.band(ring, C + 0.95, 0.22, 0.14, T); f.band(ring, y - 0.2, 0.3, 0.3, T); f.band(ring, y + 0.1, 0.45, 0.72, T); f.band(ring, y + 0.55, 0.35, 0.86, T, { slope: 0.06 }); };
  const ionic = (g, x, z, y0, y1, r, N = 14) => { // a column on a high plinth, its capital with four scrolls
    g.box(x, z, r * 3.1, r * 3.1, y0, y0 + 0.7, T, PL); g.lathe(x, z, [[r * 1.42, y0 + 0.7], [r * 1.42, y0 + 0.88], [r * 1.16, y0 + 0.96], [r * 1.2, y0 + 1.12], [r, y0 + 1.22], [r * 0.99, y0 + 5], [r * 0.87, y1 - 0.98], [r * 1.08, y1 - 0.7], [r * 1.08, y1 - 0.45]], M, { n: N, flags: TRIM }); g.box(x, z, r * 2.7, r * 2.1, y1 - 0.5, y1 - 0.2, T, { flags: TRIM, top: false }); g.box(x, z, r * 2.6, r * 2.3, y1 - 0.2, y1, T, { flags: TRIM, top: false });
    for (const e of [-1, 1]) for (const [t, m] of [[0, 0.98], [180, 0.98]]) { const v = g.near.at(x + e * r * 1.14, z, t), O = ngon(0, 0, r * 0.58, 9), I = ngon(0, 0, r * 0.3, 6), Y = y1 - 0.14 - r * 0.52; v.face(O.map(([a, b]) => [a, Y + b, r * m]), T, OUT); v.face(I.map(([a, b]) => [a, Y + b, r * m + 0.05]), shade, OUT); if (!t) for (let i = 0; i < 9; i++) { const [a, b] = [O[i], O[(i + 1) % 9]]; v.face([[a[0], Y + a[1], r * 0.98], [b[0], Y + b[1], r * 0.98], [b[0], Y + b[1], -r * 0.98], [a[0], Y + a[1], -r * 0.98]], T, { out: [a[0] + b[0], a[1] + b[1], 0] }); } }
  };

  // ---- the front pavilion: four bays deep, one bay either side of the portico
  const body = rect(0, (Z0 + Z1) / 2, 2 * HW, Z1 - Z0); wall(f, -HW, HW, Z1); for (const e of [-1, 1]) { pilaster(f, e * 15.15, Z1, 1.8); trio(f, e * 12.6, Z1); }
  for (const t of [90, -90]) { const g = f.at(0, 0, t), s = t / 90, x = z => -s * z; wall(g, Math.min(x(Z0), x(Z1)), Math.max(x(Z0), x(Z1)), HW, s, -s); pilaster(g, x(Z1 - 0.95), HW, 1.8); for (let i = 0; i < 4; i++) { const z = 33.35 - i * 4.05; trio(g, x(z), HW); pilaster(g, x(z - 2.02), HW); g.near.open(x(z), 0.35, HW + 0.24, 1.2, 1.2, glass, { m: 0.1, proud: 0.05 }); } }
  crown(body); f.cap(offset(body, 0.3), 19.25, roof); f.parapet(rect(0, (Z0 + Z1) / 2, 2 * HW + 1.4, Z1 - Z0 + 1.4), 19.2, 0.62, T, { th: 0.5 }); f.at(0.1, 29.3).gable(0, 0, 12.3, 6.2, 19.1, 3.7, roof, { ov: 0.1 });

  // ---- the portico
  const ZE = 40.85, px = [-10.28, -6.17, -2.06, 2.06, 6.17, 10.28]; for (const x of px) { ionic(f, x, 40.1, 1.6, C, 0.75, 16); pilaster(f, x, Z1); }
  slab(f, 0, 40.1, 22.06, 1.5, C, E, M); for (const e of [-1, 1]) slab(f, e * 10.28, 37.9, 1.5, 2.9, C, E, M); f.cap(rect(0, 37.9, 19.1, 2.9), 17.3, shade, { flags: 4, up: false }); for (const x of px.slice(1, 5)) slab(n, x, 37.9, 1.2, 2.9, 16.7, 17.35, T);
  const por = [[-11.03, Z1], [-11.03, ZE], [11.03, ZE], [11.03, Z1]]; for (const [y, h, o, g] of [[C + 0.4, 0.05, 0.05, n], [C + 0.95, 0.24, 0.14, f], [18.5, 0.25, 0.3, f], [18.75, 0.45, 0.8, f]]) g.band(por, y, h, o, T); for (let i = 0; i < 40; i++) n.box((i - 19.5) * 0.56, ZE + 0.24, 0.3, 0.3, 18.32, 18.52, T, bare3);
  pediment(f, 0, ZE, 19.2, 11.9, 3.3, 0.62, 0.9, T, relief); for (const e of [-1, 1]) f.face([[0, 22.58, ZE + 0.85], [e * 11.9, 19.3, ZE + 0.85], [e * 11.9, 19.3, 35.6], [0, 22.58, 35.6]], roof, { flags: 1, out: [e * 0.2, 1, 0] });
  f.box(0.35, 35.2, 19.5, 1.7, 19.1, 22, M, PL); n.band(rect(0.35, 35.2, 19.5, 1.7), 21.6, 0.42, 0.12, T); // the attic behind it
  const palm = (g, x, y, z, s, a, b, h) => { const P = [], c = [x, y + h * 0.25]; if (b > 9) P.push([x + 0.5 * h, y]); P.unshift([x, y]); for (let i = b; i >= a; i--) { const t = (i / 10 - 0.5) * 2.4, r = i % 2 ? 0.76 : 1; P.push([c[0] + Math.sin(t) * r * h * 0.66, c[1] + Math.cos(t) * r * h * 0.75]); } if (a < 1) P.push([x - 0.5 * h, y]);
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; for (const o of [1, -1]) g.face([[...c, z + 0.2 * o], [...p, z + 0.1 * o], [...q, z + 0.1 * o]], s, { out: [0, 0, o] }); g.face([[...p, z + 0.1], [...q, z + 0.1], [...q, z - 0.1], [...p, z - 0.1]], s, { out: [q[1] - p[1], p[0] - q[0], 0].map(v => -v) }); } }; // a palm-leaf on the corner of a gable
  palm(f, 0, 22.55, ZE + 0.45, shade, 0, 10, 1.5); palm(f, -11.4, 19.6, ZE + 0.45, shade, 0, 5, 1.25); palm(f, 11.4, 19.6, ZE + 0.45, shade, 5, 10, 1.25);
  { // figures in the gable: one enthroned, others standing and sitting beside her, the last ones lying in the corners
    const z = ZE + 0.1, ring = (x, z, w, d) => ngon(0, 0, 0.5, 7).map(([a, b]) => [x + a * w, z + b * d]), body = (x, w, h, lean = 0) => { n.loft(ring(x, z + 0.3, w, 0.62), 19.24, ring(x + lean, z + 0.24, w * 0.78, 0.5), 19.24 + h * 0.5, T, { flags: TRIM, top: true }); n.loft(ring(x + lean, z + 0.22, w * 0.6, 0.4), 19.24 + h * 0.45, ring(x + lean, z + 0.22, w * 0.5, 0.36), 19.24 + h * 0.82, T, { flags: TRIM, top: true }); n.ball(x + lean, z + 0.26, 19.24 + h * 0.92, h * 0.08 + 0.06, T, { n: 6, m: 4, flags: TRIM }); };
    body(0, 1.3, 2.2); n.box(0, z + 0.06, 1.5, 0.24, 19.24, 21.1, shade, PL); for (const [x, w, h] of [[-1.35, 0.62, 1.95], [-2.45, 1.1, 1.72], [1.35, 0.62, 1.95], [2.45, 1.1, 1.72], [-3.45, 0.66, 1.45], [3.45, 0.66, 1.45]]) body(x, w, h);
    for (const [x, L, h, e] of [[-5, 2.2, 1.15, 1], [5, 2.2, 1.15, -1], [-7.1, 1.9, 0.85, 1], [7.1, 1.9, 0.85, -1]]) { n.loft(ring(x - e * L * 0.12, z + 0.3, L, 0.62), 19.24, ring(x - e * L * 0.05, z + 0.24, L * 0.62, 0.42), 19.24 + h * 0.42, T, { flags: TRIM, top: true }); n.loft(ring(x + e * L * 0.22, z + 0.26, L * 0.36, 0.5), 19.24, ring(x + e * L * 0.26, z + 0.24, L * 0.24, 0.38), 19.24 + h * 0.78, T, { flags: TRIM, top: true }); n.ball(x + e * L * 0.28, z + 0.26, 19.24 + h * 0.93, 0.16, T, { n: 6, m: 4, flags: TRIM }); }
  }
  for (const x of [-8.22, -4.11, 0, 4.11, 8.22]) { win(f, x, 12.4, Z1, 2.05, 3.95, 0.78); if (x) { win(f, x, 3.6, Z1, 1.5, 2.3); n.box(x, Z1 + 0.09, 2.7, 0.18, 7.2, 7.42, T, PL); n.box(x, Z1 + 0.05, 2.5, 0.1, 6.35, 6.95, shade, PL); } if (Math.abs(x) > 5) win(f, x, 7.95, Z1, 1.35, 2.3); }
  // the door: bronze under a hood on two brackets, a lantern either side
  f.box(0, Z1 + 0.12, 4.6, 0.24, B, 11.3, T, PL); f.open(0, 8.1, Z1 + 0.24, 2.6, 2.2, bglass, { m: 0.14, proud: 0.1 }); for (const e of [-1, 1]) n.box(e * 0.5, Z1 + 0.38, 0.16, 0.12, 8.1, 10.3, bronze, bare3); f.box(0, Z1 + 0.34, 2.88, 0.24, 5.85, 7.98, bronze, PL); for (const e of [-1, 1]) n.box(e * 0.66, Z1 + 0.49, 0.95, 0.08, 6.3, 7.5, bglass, PL);
  f.open(0, F + 0.02, Z1 + 0.24, 2.6, 3.4, bglass, { m: 0.14, proud: 0.1 }); for (const x of [-0.65, 0, 0.65]) n.box(x, Z1 + 0.38, x ? 0.08 : 0.16, 0.1, F + 0.02, F + 3.4, bronze, bare3); slab(f, 0, Z1 + 0.42, 7.5, 0.84, 11.88, 12.2, T); slab(f, 0, Z1 + 0.36, 7.1, 0.6, 11.6, 11.88, T); for (const e of [-1, 1]) { n.box(e * 3.42, Z1 + 0.28, 0.36, 0.5, 10.1, 11.6, shade, PL); n.box(e * 3.42, Z1 + 0.2, 0.3, 0.3, 9.7, 10.1, shade, PL); }
  for (const x of [-4.11, 4.11]) { n.box(x, Z1 + 0.35, 0.08, 0.7, 9.75, 9.85, lamp, PL); n.lathe(x, Z1 + 0.68, [[0.05, 7.95], [0.2, 8.15], [0.3, 8.3]], lamp, { n: 6 }); n.lathe(x, Z1 + 0.68, [[0.26, 8.3], [0.3, 9.3]], globe, { n: 6, flags: k.F.GLOW }); n.lathe(x, Z1 + 0.68, [[0.38, 9.3], [0.34, 9.45], [0.12, 9.7], [0.05, 10.05]], lamp, { n: 6 }); }

  // ---- steps the whole width of the front, two bronze figures on pedestals, a cluster of lamps at either end
  for (let i = 0; i < 8; i++) f.box(0, 41 + (4.36 + (7 - i) * 0.42) / 2, 2 * HW + 0.5 + (7 - i) * 0.42, 4.36 + (7 - i) * 0.42, -1.5, i * 0.16 - 0.16, step, { ...PL, sides: j => j === 2 ? false : null });
  for (let i = 0; i < 4; i++) f.box(0, 39 + (2.6 + (3 - i) * 0.42) / 2, 2 * HW - 2.9, 2.6 + (3 - i) * 0.42, 0.9, 1.12 + i * 0.16, step, { ...PL, sides: j => j === 2 ? false : null }); f.box(0, 38.2, 2 * HW - 2.9, 3.4, -1.5, 1.6, step, PL);
  for (let i = 0; i < 5; i++) f.box(0, 36.7 + (2.3 + (4 - i) * 0.36) / 2, 21.6, 2.3 + (4 - i) * 0.36, 1.4, 1.76 + i * 0.16, step, { ...PL, sides: j => j === 2 ? false : null });
  const standard = (x, z, y) => { const c = f.at(x, z), m = c.near; m.lathe(0, 0, [[0.42, y], [0.42, y + 0.12], [0.2, y + 0.3], [0.16, y + 1.3], [0.34, y + 1.55], [0.34, y + 1.68], [0.12, y + 1.8]], lamp, { n: 6 }); for (let i = 0; i < 3; i++) { const v = m.at(0, 0, i * 120); v.box(0, 0.3, 0.1, 0.12, y + 0.1, y + 1.6, lamp, PL); } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; m.ball(Math.sin(a) * 0.36, Math.cos(a) * 0.36, y + 1.92, 0.2, globe, { n: 7, m: 4, flags: k.F.GLOW }); } m.ball(0, 0, y + 2.3, 0.22, globe, { n: 7, m: 4, flags: k.F.GLOW }); };
  for (const e of [-1, 1]) {
    f.box(e * 16.6, 39.2, 3, 3.6, -1.5, 2, M, PL); n.box(e * 16.6, 39.2, 3.2, 3.8, 1.85, 2.15, T, PL); standard(e * 16.6, 39.6, 2.15);
    const x = e * 7.9, z = 43.1; f.box(x, z, 2.5, 2.4, -1.5, 1.56, T, PL); f.box(x, z, 2.1, 2, 1.56, 2.8, T, PL); slab(f, x, z, 2.45, 2.35, 2.8, 3.05, T); n.box(x, z, 1.75, 1.75, 3.05, 3.2, figure, PL); seated(n.at(x, z, e * -6), figure);
  }
  function seated(n, s) { // a robed figure in a chair, 2.3 m tall, looking out over the Green
    const q = (x, z, w, d, c, y, x1, z1, w1, d1, c1, y1, top) => n.loft(chamfer(x, z, w, d, c), y, chamfer(x1, z1, w1, d1, c1), y1, s, { flags: TRIM, top }); n.box(0, -0.42, 1.3, 1, 3.2, 4.1, chair, PL); n.box(0, -0.84, 1.36, 0.16, 4.1, 5.05, chair, PL);
    q(0, 0.5, 1.2, 0.86, 0.3, 3.2, 0, 0.36, 0.98, 0.66, 0.24, 4.16, true); q(0, 0, 1, 1.3, 0.2, 4.1, 0, -0.1, 0.8, 1, 0.2, 4.36, true); q(0, -0.34, 0.86, 0.66, 0.2, 4.2, 0, -0.32, 1.02, 0.52, 0.18, 5); q(0, -0.32, 1.02, 0.52, 0.18, 5, 0, -0.28, 0.3, 0.28, 0.08, 5.22, true); // robe, lap, body, shoulders
    n.lathe(0, -0.24, [[0.1, 5.15], [0.19, 5.32], [0.2, 5.48], [0.12, 5.62], [0, 5.66]], s, { n: 7, soft: true, flags: TRIM }); for (const e of [-1, 1]) { q(e * 0.55, -0.16, 0.26, 0.36, 0.08, 4.44, e * 0.5, -0.3, 0.26, 0.34, 0.08, 5.02); q(e * 0.5, 0.12, 0.24, 0.78, 0.08, 4.36, e * 0.48, 0.1, 0.18, 0.7, 0.06, 4.6, true); }
    for (const x of [-0.26, 0.26]) q(x, 0.86, 0.3, 0.3, 0.08, 3.2, x * 0.9, 0.62, 0.34, 0.34, 0.1, 4.2, true); // the knees under the cloth
  }

  // ---- the middle block: along Church Street six columns stand in a recess between two bays with tall hooded windows
  for (const [t, X] of [[90, EX], [-90, WX]]) {
    const g = f.at(0, ZC, t), m = g.near, L = 20.8, R = 12.9, D = X - 2.3, col = t > 0; for (const e of [-1, 1]) {
      const [a, b] = e < 0 ? [-L, -R] : [R, L], x = (a + b) / 2; wall(g, a, b, X, +(e < 0), +(e > 0)); win(g, x, 13, X, 1.5, 1.5); win(g, x, 7.95, X, 1.5, 2.6); win(g, x, 3.6, X, 1.5, 2.3); for (const s of [-1, 1]) { m.box(x + s * 1.35, X + 0.12, 0.5, 0.24, B, 11.3, T, open3); m.box(x + s * 1.35, X + 0.3, 0.4, 0.5, 10.7, 11.7, shade, PL); } slab(m, x, X + 0.45, 3.9, 0.9, 11.95, 12.35, T); slab(m, x, X + 0.35, 3.5, 0.7, 11.7, 11.95, T); m.box(x, X + 0.09, 2.2, 0.18, 6.4, 7.4, shade, PL);
    }
    g.wall([-R, X], [R, X], C, E, M, PL); if (!col) { g.wall([-R, X - 0.4], [R, X - 0.4], B, C, M, PL); g.face([[-R, C, X - 0.4], [R, C, X - 0.4], [R, C, X], [-R, C, X]], shade, { out: [0, -1, 0] }); } g.wall([-R, X + 0.24], [R, X + 0.24], -1.5, B, M, PL);
    const q = col ? D : X - 0.4; g.face([[-R, B, q], [R, B, q], [R, B, X + 0.24], [-R, B, X + 0.24]], T, { out: [0, 1, 0] }); for (const e of [-1, 1]) g.face([[e * R, B, q], [e * R, B, X], [e * R, C, X], [e * R, C, q]], M, { flags: 4, out: [-e, 0, 0] });
    if (col) { g.wall([-R, D], [R, D], B, C, M, PL); g.face([[-R, C, D], [R, C, D], [R, C, X], [-R, C, X]], shade, { out: [0, -1, 0] }); }
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 4.13; if (col) ionic(g, x, X - 0.95, B, C, 0.7, 12); else pilaster(g, x, X - 0.4); if (i < 5) { win(g, x + 2.065, 7.95, q, 1.7, 5.6, 0.75); win(g, x + 2.065, 3.6, q, 1.7, 2.3); } }
    if (col) for (let i = 0; i < 5; i++) { const z = (i - 2) * 8.3; g.box(z, X + 0.85, 1.5, 1.3, -1.5, 1.6, M, PL); m.box(z, X + 0.85, 1.7, 1.5, 1.5, 1.75, T, PL); const p = f.at(X + 0.9, ZC - z); standard(X + 0.9, ZC - z, 1.75); }
  }
  const mid = [[-WX, ZR], [-WX, Z0], [EX, Z0], [EX, ZR]]; crown(mid); for (const [z, t, c, h] of [[Z0, 0, 0, HW], [ZR, 180, 0.7, 16.4]]) for (const e of [-1, 1]) { const g = f.at(0, 0, t), s = t ? -1 : 1, a = s * (c + e * h), b = s * (e < 0 ? -WX : EX); wall(g, Math.min(a, b), Math.max(a, b), s * z, -s * e, s * e); }
  const at = (WX - EX) / 2, w = WX + EX, cx = -at; f.prism(rect(cx, ZC, w - 0.5, 41.1), 19.4, 21, M, NT); f.parapet(rect(cx, ZC, w - 0.5, 41.1), 21, 1, M, { th: 0.5 }); f.cap(rect(cx, ZC, w - 1, 40.6), 20.9, roof); f.band(rect(cx, ZC, w - 0.5, 41.1), 21.62, 0.4, 0.14, T);
  f.box(0.45, -2.1, 15.7, 40.3, 20.8, 26.8, M, NT); f.band(rect(0.45, -2.1, 15.7, 40.3), 26.35, 0.45, 0.35, T); f.at(0.45, -2.1, 90).gable(0, 0, 40.3, 15.7, 26.75, 1.65, S({ roof: '#aaa79f' }), { ov: 0.3, ends: M }); for (const [z, t] of [[18.1, 0], [-22.3, 180]]) palm(f, 0.45, 28.35, z, shade, 0, 10, 1);

  // ---- the rear part
  { const c = 0.7, h = 16.4, back = rect(c, (ZB + ZR) / 2, 2 * h, ZR - ZB), g = f.at(c, 0, 180); wall(g, -h, h, -ZB); for (let i = 0; i < 7; i++) { trio(g, (i - 3) * 4.3, -ZB); if (i) pilaster(g, (i - 3.5) * 4.3, -ZB); } for (const e of [-1, 1]) pilaster(g, e * (h - 0.95), -ZB, 1.8);
    for (const t of [90, -90]) { const g = f.at(c, 0, t), s = t / 90, x = z => -s * z; wall(g, Math.min(x(ZB), x(ZR)), Math.max(x(ZB), x(ZR)), h, -s, s); pilaster(g, x(ZB + 0.95), h, 1.8); for (let i = 0; i < 4; i++) { const z = ZB + 3.1 + i * 4.05; trio(g, x(z), h); pilaster(g, x(z + 2.02), h); } }
    crown(back); f.cap(offset(back, 0.3), 19.25, roof); f.parapet(rect(c, (ZB + ZR) / 2, 2 * h + 1.4, ZR - ZB + 1.4), 19.2, 0.62, T, { th: 0.5 }); f.box(c, ZB + 0.9, 19.4, 1.6, 19.1, 22, M, PL); f.at(0.8, -31.7).gable(0, 0, 10.1, 6.4, 19.1, 3.8, roof, { ov: 0.1 }); }
  f.light(0, 10, 42, 13, 18, 0.35);
}
