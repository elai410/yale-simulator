// Trinity Church on the Green (Ithiel Town, 1814-16), one of the first Gothic Revival churches in America: walls of orange-brown trap
// rock, a tower dressed in brownstone (its top of 1870), pointed portals with red doors. Plan and heights from the scan, the rest from photographs.
import { rect } from '../landmark-kit.js';

export const name = 'Trinity Church on the Green', replaces = ['w49989228'];
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16, OUT = { out: [0, 0, 1] };

export function build(k) {
  const none = { type: 'none' }, bare = { win: none, base: null, cornice: null }, stone = { ...bare, wall: '#93786d', trim: '#9c8377', roof: '#8d7469', roofMat: 'flat', glass: '#465058' }, flat = c => k.style('brownstone', { ...stone, mat: 'plain', wall: c, trim: c, roof: c });
  const rock = k.style('gothic', { ...bare, wall: '#917454', trim: '#8f776a', roof: '#8b9094' }), brown = k.style('brownstone', stone), glass = k.style('brownstone', { ...stone, win: { type: 'tracery', w: 3, h: 6 } }), lancet = k.style('brownstone', { ...stone, win: { type: 'lancet', w: 1, h: 3 } });
  const red = k.style('brownstone', { ...stone, win: { type: 'door', w: 2.4, h: 2.7 }, doorCol: '#9d3a3a' }), step = k.style('brownstone', { ...stone, wall: '#8a5f55', trim: '#94685d', roof: '#8f6459' }), slat = flat('#a5746b'), wood = flat('#74503f'), pale = flat('#dcd3c2'), dark = flat('#463a38');
  k.home(10, 386);
  const f = k.at(9.61, 386.12, 62.22, -2.3), n = f.near, H = 12.05, Z0 = -14.3, Z1 = 18.2, F = 0.42, P0 = -0.3; // +z looks across Temple Street; F: the church's floor, P0: top of its plinth
  const wide = (g, a, b, z, y0, y1, s) => g.wall([Math.min(a, b), z], [Math.max(a, b), z], y0, y1, s, PL);

  // ---- nave: five tall windows a side, a gable at each end
  f.box(0, 1.95, 2 * H + 0.3, Z1 - Z0 + 0.3, -1.5, P0, brown, PL);
  for (const e of [-1, 1]) {
    const g = f.at(0, 0, e * 90), m = g.near; wide(g, -e * Z0, -e * Z1, H, P0, 11.8, rock); g.box(-e * 1.95, H + 0.3, Z1 - Z0 + 0.9, 0.62, 11.35, 11.85, wood, PL);
    for (const z of [Z1 - 0.4, Z0 + 0.4]) g.box(-e * z, H + 0.06, 0.95, 0.24, P0, 11.35, brown, NT);
    for (let i = 0; i < 6; i++) { if (i < 5) g.open(-e * (12.2 - i * 5.6), 0.95, H, 1.7, 8.5, glass, { rise: 2, m: 0.32, proud: 0.14 }); m.box(-e * [16, 9.4, 3.8, -1.8, -7.4, -12.1][i], H + 0.03, [2.5, 3.2, 3.2, 3.2, 3.2, 2.3][i], 0.18, 6.9, 7.12, brown, PL); }
  }
  wide(f, -H, H, Z1 - 0.55, 10, 11.8, rock); f.at(0, 0, 180).wall([-H, -Z0], [H, -Z0], P0, 11.8, rock, PL); f.at(0, 1.95, 90).gable(0, 0, Z1 - Z0, 2 * H, 11.8, 7.05, rock, { ov: 0.75 });
  for (const [g, z] of [[f, Z1], [f.at(0, 0, 180), -Z0]]) for (const e of [-1, 1]) for (const [d, o, t] of [[0, 0.62, 0.4], [0.4, 0.4, 0.5]]) { // the raking cornices: brown wood on little blocks
    const q = x => 18.95 - 0.585 * x - d, R = (x0, x1, a, b, w) => [[x0, q(x0) - a], [x1, q(x1) - a], [x1, q(x1) - b], [x0, q(x0) - b]].map(([x, y]) => [e * x, y, z + w]); g.face(R(0, 12.9, 0, t, o), wood, OUT); const r = R(0, 12.9, t, t, 0), s = R(0, 12.9, t, t, o); g.face([r[0], r[1], s[1], s[0]], wood, { out: [0, -1, 0] });
    if (d) for (let x = 0.7; x < 12.6; x += 0.86) g.near.face(R(x, x + 0.5, 0.2, 0.42, o + 0.04), dark, OUT); }
  n.cyl(0, -3, 0.5, 18.4, 19.7, pale, { n: 10, cap: false }); n.lathe(0, -3, [[0.75, 19.6], [0, 20.3]], pale, { n: 10 });
  for (const e of [-1, 1]) { // the side portals: a pointed window over a red door, all in one stone frame
    const x = e * 8.35; f.arches([x - 3.7, Z1], [x + 3.7, Z1], P0, 11.8, rock, { w: 2.8, spring: 6.82, rise: 2.7, depth: 0.55, back: false, trim: brown }); wide(f, e * H, x + e * 3.7 - e * 0.01, Z1 - 0.02, P0, 11.8, rock); f.face([[x - 1.4, F, Z1 - 0.52], [x + 1.4, F, Z1 - 0.52], [x + 1.4, 10, Z1 - 0.52], [x - 1.4, 10, Z1 - 0.52]], brown, OUT);
    f.open(x, 3.6, Z1 - 0.5, 2.5, 5.45, glass, { rise: 2.5, m: 0.2, proud: 0.05 }); f.open(x, F, Z1 - 0.5, 2.5, 2.7, red, { m: 0.2, proud: 0.05 }); n.box(x, Z1 - 0.4, 2.8, 0.3, 3.2, 3.55, brown, PL);
    frame(n, x, 6.52, Z1, 1.4, 2.7, F, 0.42, 0.16, brown); f.box(e * 11.66, Z1 + 0.06, 0.95, 0.24, P0, 11.9, brown, PL); for (let i = 0; i < 9; i++) f.box(x, Z1 + 0.55 + i * 0.15, 3.6 + i * 0.12, 1.1 + i * 0.3, -1.8, F - i * 0.16, step, PL);
  }

  // ---- chancel, with its steep roof, between two low vestries
  const c = 0.7, w = 6.3, B = -20.9; f.box(c, (B + Z0) / 2, 2 * w, Z0 - B, -1.5, 9.5, rock, NT); f.at(c, (B + Z0) / 2, 90).gable(0, 0, Z0 - B, 2 * w, 9.5, 8.4, rock, { ov: 0.35 });
  const back = f.at(c, 0, 180), v = back.near; back.open(0, 6.3, -B, 3.9, 8, glass, { rise: 3.6, m: 0.4, proud: 0.14 }); v.box(0, -B + 0.06, 12.6, 0.24, 5.2, 5.5, brown, PL);
  for (const e of [-1, 1]) {
    back.box(e * 5.85, -B + 0.2, 1, 0.9, -1.5, 10.3, brown, PL); back.pinnacle(e * 5.85, -B + 0.2, 10.3, 0.85, 2.4, brown, { shaft: 0.5 }); const [a, b] = e < 0 ? [-w - 5, -w] : [w, w + 4.6], r = rect((a + b) / 2, -(B + Z0) / 2, b - a, Z0 - B - 0.4); back.prism(r, -1.5, 9.3, rock, PL);
    back.band(r, 9.15, 0.35, 0.3, brown); v.band(r, 6.7, 0.25, 0.1, brown); v.band(r, P0, 0.25, 0.12, brown); for (const x of [-1.1, 1.1]) back.open((a + b) / 2 + x, 2, -B - 0.2, 0.8, 3, lancet, { rise: 0.75, m: 0.18, proud: 0.1 });
  }

  // ---- the tower: corner piers all the way up, a portal, a slit, three tall belfry openings a side, a pierced parapet, pinnacles
  const T = 17.15, R = 4.3, I = R - 0.28, W = R - 1; f.box(0, T, 2 * R + 0.3, 2 * R + 0.3, -1.5, P0, brown, PL); f.cap(rect(0, T, 8, 8), 35.2, brown);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const x = a * (R - 0.7), z = T + b * (R - 0.7); f.box(x, z, 1.4, 1.4, -1.5, 36.9, brown, PL); f.pinnacle(x, z, 36.9, 1.12, 3.1, brown, { shaft: 0.12 }); n.box(x, z, 0.12, 0.12, 39.7, 40.6, brown, PL); n.box(x, z, 0.46, 0.13, 40.12, 40.3, brown, PL);
    for (const [y, h] of [[12.9, 0.35], [30.3, 0.2]]) n.box(x, z, 1.62, 1.62, y, y + h, brown, PL);
  }
  for (const [y, h, o] of [[21.5, 0.42, 0.3], [33.5, 0.26, 0.16], [35.35, 0.4, 0.42]]) f.band(rect(0, T, 2 * R, 2 * R), y, h, o, brown, { slope: 0.12 });
  for (const a of [0, 90, 180, 270]) {
    const t = f.at(0, T, a), m = t.near, Q = R - 0.12, deep = Q - 0.7; if (a) wide(t, -W, W, I, P0, 21.6, rock); wide(t, -W, W, I, a ? 21.6 : 12, 23.2, brown); wide(t, -W, W, I, 33.4, 36.7, brown); t.wall([W, I - 0.4], [-W, I - 0.4], 35.2, 36.7, brown, PL);
    t.arches([-2.9, Q], [2.9, Q], 23.2, 33.5, brown, { n: 3, w: 1.24, spring: 7.3, rise: 1.7, depth: 0.7, back: false }); t.wall([-W, deep], [W, deep], 23.2, 33.5, dark, PL); slab(m, 0, Q - 0.33, 5.8, 0.9, 22.9, 23.65, brown);
    for (const x of [-1.9333, 0, 1.9333]) {
      for (let i = 0; i < 5; i++) { const y = 24 + i * 1.24; t.face([[x - 0.62, y, deep + 0.52], [x + 0.62, y, deep + 0.52], [x + 0.62, y + 0.98, deep + 0.08], [x - 0.62, y + 0.98, deep + 0.08]], slat, OUT); } // the bell louvres
      m.face([[x + 0.62, 30.35, deep + 0.4], ...arc(x, 30.5, 0.62, 1.7, 5).map(p => [...p, deep + 0.4]), [x - 0.62, 30.35, deep + 0.4]], brown, OUT); m.face(ring8(x, 31.05, 0.36, deep + 0.45), dark, OUT); hood(m, x, 30.5, Q, 0.62, 1.7, 0.2, 0.14, brown); // tracery in the heads
    }
    for (const x of [-2.73, -0.967, 0.967, 2.73]) m.box(x, Q - 0.02, Math.abs(x) > 2 ? 0.34 : 0.7, 0.3, 30.3, 30.5, brown, PL);
    for (const e of [-1, 1]) { for (let i = 0; i < 3; i++) { m.face(arc(e * (1.12 + i * 0.62), 34.35, 0.19, 0.42, 4).concat([[e * (1.12 + i * 0.62) - 0.19, 33.95], [e * (1.12 + i * 0.62) + 0.19, 33.95]]).map(p => [...p, I + 0.05]), dark, OUT); m.box(e * (1.43 + i * 0.62), I + 0.05, 0.12, 0.2, 33.8, 34.5, brown, PL); } for (let i = 0; i < 4; i++) m.face(ring8(e * (0.86 + i * 0.52), 36.22, 0.19, I + 0.06), dark, OUT); }
    t.box(0, R - 0.2, 0.9, 0.55, 33.2, 37.1, brown, PL); slab(m, 0, R - 0.08, 0.66, 0.5, 32.85, 33.5, brown); m.box(0, R - 0.2, 0.24, 0.24, 37.1, 39.1, brown, PL); m.box(0, R - 0.2, 1.3, 0.24, 38.05, 38.33, brown, PL); for (const [x, y] of [[0, 38.95], [0.62, 38.19], [-0.62, 38.19]]) slab(m, x, R - 0.2, 0.42, 0.3, y - 0.21, y + 0.21, brown); // a cross on each side
  }
  for (const x of [-2.55, -0.76, 0.76, 2.55]) n.box(x, T + I + 0.06, Math.abs(x) > 1 ? 0.7 : 0.62, 0.16, 13.6, 21.4, brown, PL); for (const x of [-1.62, 0, 1.62]) for (const i of [-1, 0, 1]) n.box(x + i * 0.26, T + I + 0.06, 0.15, 0.16, 20.75, 21.05, dark, PL); // three sunk panels and a slit
  n.face([[-0.2, 14.3], [0.2, 14.3], ...arc(0, 19.2, 0.2, 0.6, 4)].map(p => [...p, T + I + 0.05]), dark, OUT);
  const D = T + R - 0.1; f.arches([-R + 1, D], [R - 1, D], P0, 12.1, brown, { w: 3.2, spring: 7.12, rise: 3.5, depth: 0.75, back: false }); wide(f, -2, 2, D - 0.75, P0, 11, brown); f.open(0, 4, D - 0.7, 2.8, 6.1, glass, { rise: 3.1, m: 0.25, proud: 0.05 }); f.open(0, F, D - 0.7, 2.4, 2.75, red, { m: 0.3, proud: 0.05 });
  frame(n, 0, 6.82, D, 1.6, 3.5, F, 0.55, 0.2, brown); const O = arc(0, 6.82, 2.1, 4.2).slice(0, 8); // the carved spandrels over the arch
  for (const e of [-1, 1]) {
    for (let i = 0; i + 1 < O.length; i++) n.face([[e * 2.5, 11.35], [e * O[i][0], O[i][1]], [e * O[i + 1][0], O[i + 1][1]]].map(q => [...q, D + 0.05]), dark, OUT);
    for (const [x, y, r] of [[1.95, 10.75, 0.42], [2.12, 9.75, 0.26], [1.18, 11.05, 0.22]]) { const a = ring8(e * x, y, r, D + 0.11), b = ring8(e * x, y, r * 0.6, D + 0.11); for (let i = 0; i < 8; i++) n.face([a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i]], brown, OUT); }
    n.box(e * 3.1, D + 0.5, 1.15, 0.16, 1.2, 3.6, dark, PL); n.box(e * 3.1, D + 0.6, 0.95, 0.05, 1.35, 3.4, pale, PL); n.face([[e * 3.1 - 0.62, 3.6, D + 0.59], [e * 3.1 + 0.62, 3.6, D + 0.59], [e * 3.1, 4, D + 0.59]], dark, OUT); // the notice boards
  }
  n.box(0, D + 0.06, 5.2, 0.2, 11.4, 11.62, brown, PL); for (let i = 0; i < 9; i++) f.box(0, D + 0.6 + i * 0.15, 5.6 + i * 0.6, 1.2 + i * 0.3, -1.8, F - i * 0.16, step, PL);
}

export const slab = (f, x, z, w, d, y0, y1, s) => { f.box(x, z, w, d, y0, y1, s, PL); f.cap(rect(x, z, w, d), y0, s, { flags: 4, up: false }); }; // a block seen from below too
const ring8 = (x, y, r, z) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4) * r, y + Math.sin(i * Math.PI / 4) * r, z]);
// the outline of a pointed arch 2r wide and q high over (x, y), from right to left
export const arc = (x, y, r, q, N = 7) => Array.from({ length: 2 * N + 1 }, (_, i) => { const t = r * Math.sin((0.5 - i / (2 * N)) * Math.PI), R = (r * r + q * q) / (2 * r), d = Math.abs(t) + R - r; return [x + t, y + Math.sqrt(Math.max(R * R - d * d, 0))]; });
// a moulding round such an arch: b broad, standing d proud of the wall at z
export function hood(n, x, y, z, r, q, b, d, s) {
  const I = arc(x, y, r, q), O = arc(x, y, r + b, q + b * 1.35); for (let i = 0; i + 1 < I.length; i++) { const u = O[i], v = O[i + 1], a = I[i], c = I[i + 1]; n.face([a, c, v, u].map(p => [...p, z + d]), s, OUT);
    n.face([[...u, z], [...v, z], [...v, z + d], [...u, z + d]], s, { flags: TRIM, out: [u[0] + v[0] - 2 * x, 1, 0] }); n.face([[...a, z], [...c, z], [...c, z + d], [...a, z + d]], s, { flags: TRIM, out: [2 * x - a[0] - c[0], -1, 0] }); }
}
// the same with jambs down to y0
export function frame(n, x, y, z, r, q, y0, b, d, s) { hood(n, x, y, z, r, q, b, d, s); for (const e of [-1, 1]) n.box(x + e * (r + b / 2), z + d / 2, b, d, y0, y, s, PL); }
