// First and Summerfield Methodist Church on the corner of College and Elm Streets, and three fronts on Church Street and one on Elm:
// the Quinnipiack Club (221), the small brick bank (215), the bank with four pilasters (209) and the Bullard Building (59 Elm Street).
// Outlines and heights from the laser scan, the fronts after photographs; walls no photograph shows are left plain.
import { ngon, rect } from '../landmark-kit.js';
import { hood, slab, stuff, text } from './arts-parts.js';
import { blocks, flag, handrail, pole, run } from './classical-parts.js';
import { pediment } from './green-churches.js';

export const name = 'Church and Elm Street fronts', replaces = ['w139759956', 'w216882332'];
const bare = { base: null, cornice: null, eave: 0, parapet: 0, door: 0, roof: '#a19b91', roofMat: 'flat', win: { type: 'none' } };
export const styles = { // these keep their measured walls; the fronts below hang on them
  w216882326: ['georgian', { ...bare, wall: '#a1543f' }], w216882334: ['georgian', { ...bare, wall: '#a5543f' }],
  w216882331: ['georgian', { ...bare, wall: '#c9ae82', back: { ...bare, wall: '#96594a' } }], m6353: ['georgian', { ...bare, wall: '#c9ae82' }], // (m6353: a strip of the same building's Orange Street wall)
};
const PL = { plain: true }, NT = { plain: true, top: false }, UP = [0, 1, 0], OUT = [0, 0, 1];

export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, brick = (c, o) => stuff(k, c, { mat: 'brick', ...o }), glazed = (c, type, glass = '#4a5361', o = {}) => stuff(k, c, { glass, win: { type, w: 1, h: 2, sp: 3 }, ...o });
  const white = stuff(k, '#efece4'), dark = stuff(k, '#33363a'), sash = glazed('#efece4', 'sash');
  // iron pickets from x0 to x1 on a wall or kerb at z: h high, one every `gap`
  const pickets = (f, x0, x1, y, z, h, gap = 0.2, t = 0.03) => { const n = f.near, m = Math.round((x1 - x0) / gap); for (const v of [0.08, h - 0.16]) for (const e of [-1, 1]) n.face([[x0, y + v, z + e * t / 2], [x1, y + v, z + e * t / 2], [x1, y + v + 0.05, z + e * t / 2], [x0, y + v + 0.05, z + e * t / 2]], dark, { ...T, out: [0, 0, e] });
    for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m; for (const e of [-1, 1]) n.face([[x - t / 2, y, z + e * t], [x + t / 2, y, z + e * t], [x + t / 2, y + h, z + e * t], [x - t / 2, y + h, z + e * t]], dark, { ...T, out: [0, 0, e] }); } };
  // a round-topped canvas canopy out from a wall at z = 0: d deep, w wide, from y up to y + h, its curtain hanging v below y
  const canopy = (f, x, y, w, h, d, v, s) => { const m = 8, P = Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI; return [x - Math.cos(a) * w / 2, y + Math.sin(a) * h]; }); P.unshift([x - w / 2, y - v]); P.push([x + w / 2, y - v]); f.face([...P.map(q => [...q, d])], s, { out: OUT });
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], o = [a[1] - b[1], b[0] - a[0], 0]; for (const e of [1, -1]) f.face([[...a, 0], [...b, 0], [...b, d], [...a, d]], s, { out: o.map(c => c * e) }); } };
  const ground = (f, x, z) => { const [a, , b] = f.pt([x, 0, z]); return k.ground(a, b) - f.y; };
  methodist(); quinnipiack(); bank215(); bank209(); bullard();

  // ================================================================ First and Summerfield Methodist Church: the portico looks over Elm Street to the Green
  function methodist() {
    k.home(65, 95); const f = k.at(65.26, 95.07, -27.1, -1.9), n = f.near, X = -2.4, H = 10.7, Z0 = -11.6, Z1 = 15, FL = 1.4; // the hall: X its middle, H half its width
    const red = brick('#a9563d'), stone = stuff(k, '#7d5648'), slate = stuff(k, '#7b7d80', { roofMat: 'slate' }), arched = glazed('#efece4', 'arched', '#6d7f78'), fan = glazed('#efece4', 'sash'), louvre = glazed('#efece4', 'louvre', '#4a5361', { doorCol: '#8f9291' }), copper = stuff(k, '#7c9a94'), bronze = stuff(k, '#4b4138'), green = stuff(k, '#6fa090');
    // ---- the hall and the parish house behind it
    const mid = (Z0 + Z1) / 2, L = Z1 - Z0; f.box(X, mid, 2 * H, L, -1.2, 11.3, red, NT); n.band(rect(X, mid, 2 * H, L), -1.2, 2.5, 0.06, stone, { flags: F.PLAIN });
    run(f, [[X - H, Z0], [X - H, Z1], [X + H, Z1], [X + H, Z0]], [[0, 10], [0.08, 10], [0.08, 11.15], [0.35, 11.3], [0.6, 11.45], [0.6, 11.8], [0, 11.8]], white);
    f.at(X, mid, 90).gable(0, 0, L + 0.1, 2 * H + 1.2, 11.8, 6.2, slate, { ov: 0, ends: red }); pediment(f, X, Z1 + 0.05, 11.8, H + 0.6, 6.2, 0.5, 0.4, white, red);
    f.box(3.7, -16, 20.2, 8.8, -1.2, 12.5, red, { ...PL, roof: stuff(k, '#a19b91') }); f.box(-10, -15.5, 7.2, 7.8, -1.2, 11.6, red, { ...PL, roof: stuff(k, '#a19b91') }); f.box(10.6, -9.95, 5, 4.2, -1.2, 15.3, red, PL);
    const w = f.at(X - H, 0, -90); for (let i = 0; i < 5; i++) w.open(9 - i * 4.4, 2.2, 0, 1.15, 7.2, sash, { m: 0.13, proud: 0.1 }); // College Street: five tall windows
    const p = f.at(-13.6, 0, -90); for (const x of [-14.1, -16.6]) for (const y of [2.2, 6.4]) p.open(x, y, 0, 1.05, 2, sash, { m: 0.12, proud: 0.1 });
    // ---- the front wall: flat pilasters, three doors, three windows over them
    const g = f.at(X, Z1), q = g.near;
    for (const [x, v] of [[2.2, 1.15], [3.55, 1.15], [6.05, 1], [8.95, 0.9]]) for (const e of [-1, 1]) { slab(g, e * x - v / 2, e * x + v / 2, FL, 9.6, 0, 0.16, white); slab(g, e * x - v / 2 - 0.08, e * x + v / 2 + 0.08, 9.6, 10, 0, 0.26, white); slab(q, e * x - v / 2 - 0.07, e * x + v / 2 + 0.07, FL, FL + 0.35, 0, 0.24, stone); }
    for (const [x, v, u] of [[0, 1.55, 3.3], [-7.35, 1.3, 3], [7.35, 1.3, 3]]) { g.open(x, 6.4, 0, v, u, arched, { rise: v / 2, m: 0.13, proud: 0.1 }); g.open(x, FL + 0.05, 0, v + 0.1, x ? 3 : 3.4, fan, { rise: v / 2 + 0.05, m: 0.2, proud: 0.12 }); q.box(x, 0.1, v + 0.4, 0.2, 6.2, 6.33, stone, PL); }
    // ---- the portico: six Ionic columns across, one more behind each corner
    const A = 8.9, C = 4.3, S = 19.8 - Z1; const col = (x, z) => { const r = 0.45, Y = 9.62, m = g.near; g.lathe(x, z, [[r, FL + 0.5], [r * 0.98, FL + 3.2], [r * 0.85, 9.45]], white, { n: 12, soft: true, flags: F.TRIM }); g.box(x, z, 1.3, 1.3, FL, FL + 0.32, stone, PL);
      m.lathe(x, z, [[r * 1.36, FL + 0.32], [r * 1.36, FL + 0.46], [r * 1.05, FL + 0.62]], stone, { n: 12, ...T }); g.box(x, z, 1.2, 0.95, 9.72, 10, white, { ...T, top: false });
      for (const e of [-1, 1]) { const O = ngon(0, 0, 0.27, 8).map(([a, b]) => [x + e * 0.5 + a, Y + b]); for (const t of [-1, 1]) m.face(O.map(o => [...o, z + t * 0.46]), white, { ...T, out: [0, 0, t] }); O.forEach((a, i) => { const b = O[(i + 1) % 8]; m.face([[...a, z - 0.46], [...b, z - 0.46], [...b, z + 0.46], [...a, z + 0.46]], white, { ...T, out: [(a[0] + b[0]) / 2 - x - e * 0.5, (a[1] + b[1]) / 2 - Y, 0] }); }); } };
    for (let i = 0; i < 6; i++) col((i - 2.5) * 2 * A / 5, C); for (const e of [-1, 1]) col(e * A, 2.15);
    const B = A + 0.5; run(g, [[-B, 0], [-B, S], [B, S], [B, 0]], [[0, 10], [0, 10.35], [0.07, 10.35], [0.07, 11.05], [0.3, 11.12], [0.6, 11.3], [0.6, 11.55], [0.7, 11.8], [0, 11.9]], white); g.cap(rect(0, S / 2, 2 * B, S), 10, white, { up: false, flags: F.TRIM });
    for (const x of [-7.12, -3.56, 0, 3.56, 7.12]) q.box(x, S / 2, 0.35, S - 1, 9.85, 10, white, { ...T, top: false }); // the beams of its ceiling
    blocks(q, [-B - 0.1, S + 0.07], [B + 0.1, S + 0.07], 11.02, 0.25, 0.28, 0.48, 0.8, white); for (const e of [-1, 1]) blocks(q, e < 0 ? [-B - 0.07, 0.4] : [B + 0.07, S], e < 0 ? [-B - 0.07, S] : [B + 0.07, 0.4], 11.02, 0.25, 0.28, 0.48, 0.8, white);
    const a = B + 0.7, y = 11.85, R = 5.55; pediment(g, 0, S, y, a, R, 0.5, 0.7, white); for (const e of [-1, 1]) g.face([[0, y + R, S + 0.7], [e * a, y, S + 0.7], [e * a, y, 0], [0, y + R, 0]], slate, { flags: F.ROOF, out: UP });
    for (const e of [-1, 1]) for (let i = 0; i < 12; i++) { const x = e * (0.55 + i * 0.77), v = y + R - 0.85 - Math.abs(x) * R / a, V = (o, u, z) => [x + o, v + u - o * e * R / a, z]; q.face([V(-0.14, 0, S + 0.55), V(0.14, 0, S + 0.55), V(0.14, 0.24, S + 0.55), V(-0.14, 0.24, S + 0.55)], white, { ...T, out: OUT }); q.face([V(-0.14, 0, S), V(0.14, 0, S), V(0.14, 0, S + 0.55), V(-0.14, 0, S + 0.55)], white, { ...T, out: [0, -1, 0] }); }
    const eye = r => ngon(0, 0, r, 16).map(([u, v]) => [u, y + 2.3 + v]); g.face(eye(0.98).map(v => [...v, S + 0.06]), white, { ...T, out: OUT }); g.face(eye(0.7).map(v => [...v, S + 0.09]), stuff(k, '#5b6c74'), { ...T, out: OUT });
    // ---- eight brownstone steps round three sides, a fence along the top one, two notice cases
    const E = C + 1; for (let i = 0; i < 8; i++) { const o = i * 0.34, h = FL - i * 0.175; g.box(0, (E + o) / 2, 2 * (A + 0.95 + o), E + o, i === 7 ? -0.9 : h - 0.3, h, stone, { plain: true, roof: stone, under: false, sides: j => j === 2 ? false : null }); }
    f.pave([[X - 12.6, Z1], [X - 12.6, Z1 + E + 2.7], [X + 12.6, Z1 + E + 2.7], [X + 12.6, Z1]], null);
    const zf = E - 0.12; for (const [u, v] of [[-A - 0.8, -8.1], [-5.6, 5.6], [8.1, A + 0.8]]) pickets(g, u, v, FL, zf, 1.15); for (const e of [-1, 1]) pickets(g.at(e * (A + 0.8), 0, e * 90), e < 0 ? 0.2 : -zf, e < 0 ? zf : -0.2, FL, 0, 1.15);
    for (const x of [-8, -5.7, 8]) handrail(g, [x, FL, E + 0.1], [x, 0.17, E + 2.5], dark);
    for (const [x, words] of [[-A - 0.1, true], [-2.85, false]]) { const z = zf + 0.12, c = g.at(x, z, 0, FL), m = c.near; c.box(0, 0, 1.3, 0.2, 0.15, 1.75, dark, PL); m.face([[-0.55, 0.3, 0.11], [0.55, 0.3, 0.11], [0.55, 1.42, 0.11], [-0.55, 1.42, 0.11]], stuff(k, '#a9a68f'), { ...T, out: OUT }); m.face([[-0.75, 1.75, 0.12], [0.75, 1.75, 0.12], [0, 2.02, 0.12]], dark, { ...T, out: OUT }); m.face([[-0.75, 1.75, -0.12], [0.75, 1.75, -0.12], [0, 2.02, -0.12]], dark, { ...T, out: [0, 0, -1] }); for (const e of [-1, 1]) m.face([[e * 0.75, 1.75, -0.12], [e * 0.75, 1.75, 0.12], [0, 2.02, 0.12], [0, 2.02, -0.12]], dark, { ...T, out: [e, 1, 0] });
      if (words) { text(m, 'FIRST', 0, 1.65, 0.125, 0.085, white, { center: true }); text(m, 'METHODIST CHURCH', 0, 1.5, 0.125, 0.085, white, { center: true }); } }
    // ---- the tower: brick, then white wood: a columned belfry, an octagon, a ribbed dome with a dark lantern
    const t = f.at(X, 13.05), tn = t.near, sq = (r, y0, y1, s, o = PL) => t.box(0, 0, 2 * r, 2 * r, y0, y1, s, o), O = r => ngon(0, 0, r / Math.cos(Math.PI / 8), 8), round = (r, P) => run(t, rect(0, 0, 2 * r, 2 * r), P, white, { closed: true });
    sq(2.9, 11.5, 21.1, red, NT); round(2.9, [[0, 20.95], [0.1, 20.95], [0.1, 21.2], [0.45, 21.4], [0.55, 21.9], [-0.4, 22.05]]); sq(2.5, 21.9, 23.05, white); round(2.5, [[0, 22.85], [0.1, 22.95], [0.1, 23.08], [-0.7, 23.1]]);
    sq(1.8, 23.05, 26.2, white, NT); sq(2.25, 26.1, 27, white, NT); t.cap(rect(0, 0, 4.5, 4.5), 26.1, white, { up: false, flags: F.TRIM }); round(2.25, [[0, 26.9], [0.3, 27.15], [0.38, 27.55], [-1, 27.75]]);
    for (const deg of [0, 90, 180, 270]) { const s = t.at(0, 0, deg), m = s.near; s.open(0, 23.2, 1.8, 0.95, 2.35, louvre, { rise: 0.475, m: 0.16, proud: 0.08 }); for (const x of [-1.95, -1.4, 1.4, 1.95]) s.lathe(x, 2.02, [[0.17, 23.1], [0.145, 26.1]], white, { n: 6, ...T }); blocks(m, [-2.9, 2.99], [2.9, 2.99], 21.2, 0.18, 0.2, 0.3, 0.52, white);
      if (deg % 180 === 0 && deg || deg === 90) continue; hood(m, 0, 18.1, 2.9, 1.6, 1.8, 0.05, red, { n: 10, sides: 'out' }); s.open(0, 17.35, 2.9, 1.45, 1.5, fan, { rise: 0.72, m: 0.1, proud: 0.05 }); } // (the arch is seen on the two street sides)
    t.prism(O(1.75), 27.5, 29.7, white, NT); run(t, O(1.75), [[0, 29.5], [0.3, 29.75], [0.36, 30.15], [0.08, 30.25], [0.08, 31.2], [-0.35, 31.3]], white, { closed: true }); for (let i = 0; i < 8; i++) t.at(0, 0, i * 45).open(0, 28, 1.75, 0.62, 1.25, louvre, { m: 0.09, proud: 0.05 });
    t.lathe(0, 0, [[1.5, 31.25], [1.42, 31.75], [1.15, 32.35], [0.72, 32.8], [0.55, 32.95]], copper, { n: 8, flags: F.TRIM }); t.lathe(0, 0, [[0.6, 32.9], [0.42, 33.1], [0.42, 34.2], [0.62, 34.4], [0.62, 34.5]], bronze, { n: 8, ...T }); t.lathe(0, 0, [[0.62, 34.5], [0.3, 34.85], [0.16, 35.45], [0, 35.5]], copper, { n: 8, ...T });
    t.cyl(0, 0, 0.035, 35.4, 37.1, bronze, { n: 5 }); tn.box(0.05, 0, 0.75, 0.03, 36.45, 36.75, green, PL); tn.ball(0, 0, 35.65, 0.13, bronze, { n: 6, m: 4 });
  }

  // ================================================================ 221 Church Street, the Quinnipiack Club
  function quinnipiack() {
    k.home(335, 175); const f = k.at(347.66, 181.7, -28.39, -3.2), g = f.at(-20.1, 0, -90), n = g.near, y0 = ground(g, 0, 3), Y = y0 + 0.65; // g looks out to Church Street; Y: the terrace
    const red = brick('#83503f'), lime = stuff(k, '#d8cdb8'), cream = stuff(k, '#e4dcc4'), slate = stuff(k, '#7d7672', { roofMat: 'slate' }), pane = glazed('#e4dcc4', 'sash'), round = glazed('#e4dcc4', 'arched'), tar = stuff(k, '#a19b91');
    // ---- the house, and the plain wings behind it round a light court
    f.box(-12.25, 0, 15.7, 19.8, -1.5, 14.4, red, NT); f.box(-11, 0, 13.2, 19.8, 14.4, 19.2, red, { ...PL, roof: tar, sides: i => i === 3 ? false : null }); f.box(-7.8, -5.3, 6.7, 6.4, 19.2, 20.1, red, { ...PL, roof: tar });
    f.box(7.1, -5.95, 23, 7.9, -1.5, 13.8, red, { ...PL, roof: tar }); f.box(12, 3.95, 13.2, 11.9, -1.5, 13.8, red, { ...PL, roof: tar }); f.box(0.5, 0.25, 9.8, 4.5, -1.5, 7.5, red, { ...PL, roof: tar }); f.box(0.5, 6.2, 9.8, 7.4, -1.5, 3.1, red, { ...PL, roof: tar });
    // ---- roof between two raked gables, each with a tall chimney
    g.face([[-9.5, 14.6, -0.05], [9.5, 14.6, -0.05], [9.5, 19.25, -2.5], [-9.5, 19.25, -2.5]], slate, { flags: F.ROOF, out: [0, 1, 1] });
    for (const e of [-1, 1]) { const x = e * 9.6, a = 0.32; for (const t of [-1, 1]) g.face([[x + t * a, 14.4, 0], [x + t * a, 14.95, 0], [x + t * a, 19.75, -2.55], [x + t * a, 14.4, -2.55]], red, { out: [t, 0, 0] }); g.face([[x - a - 0.06, 14.95, 0.05], [x + a + 0.06, 14.95, 0.05], [x + a + 0.06, 19.75, -2.5], [x - a - 0.06, 19.75, -2.5]], lime, { ...T, out: [0, 1, 1] }); g.face([[x - a, 14.4, 0.05], [x + a, 14.4, 0.05], [x + a, 14.95, 0.05], [x - a, 14.95, 0.05]], lime, { ...T, out: OUT });
      g.box(e * 9.45, -4.1, 0.95, 3.1, 19, 22, red, { ...PL, roof: stuff(k, '#8d8478') }); }
    for (let i = -2; i < 3; i++) g.open(i * 3.53, 15.35, -1.6, 1.05, 1.35, round, { rise: 0.5, m: 0.2, proud: 1.25 });
    // ---- the front: limestone below, brick above with a belt course, a stone cornice
    slab(g, -9.9, 9.9, -1.5, y0 + 4.2, 0, 0.12, lime); slab(n, -9.9, 9.9, y0 + 4.05, y0 + 4.25, 0.12, 0.07, lime); slab(g, -9.9, 9.9, 11.55, 11.8, 0, 0.07, lime);
    run(g, [[-9.9, -1], [-9.9, 0], [9.9, 0], [9.9, -1]], [[0, 13.8], [0.08, 13.8], [0.12, 14.05], [0.35, 14.2], [0.42, 14.5], [0, 14.6]], lime); blocks(n, [-9.8, 0.1], [9.8, 0.1], 14.03, 0.13, 0.16, 0.18, 0.4, lime);
    for (let i = -2; i < 3; i++) { const x = i * 3.53;
      for (const [y, h] of [[8.8, 1.65], [11.95, 1.3]]) { g.open(x, y, 0, 1.08, h, pane, { m: 0.13, proud: 0.07 }); if (y > 10) slab(n, x - 0.12, x + 0.12, y + h + 0.13, 13.8, 0, 0.09, cream); }
      if (i) { slab(g, x - 0.92, x + 0.92, y0 + 4.25, 7.05, 0, 0.1, cream); g.open(x, y0 + 4.4, 0.1, 1.2, 2.5, pane, { m: 0.06, proud: 0.05 }); slab(n, x - 0.14, x + 0.14, 7.05, 7.5, 0, 0.12, cream); pickets(g, x - 0.95, x + 0.95, y0 + 4.3, 0.3, 0.95, 0.16); }
      if (i % 2 === 0) { slab(n, x - 0.78, x + 0.78, Y + 0.85, Y + 2.65, 0.12, 0.05, cream); g.open(x, Y + 1.05, 0.17, 1.2, 1.4, pane, { m: 0.05, proud: 0.04 }); }
      else { g.face([[x - 0.85, Y, 0.14], [x + 0.85, Y, 0.14], [x + 0.85, Y + 2.35, 0.14], [x - 0.85, Y + 2.35, 0.14]], stuff(k, '#cfc4a0'), { out: OUT }); g.face([[x - 0.3, Y + 0.05, 0.17], [x + 0.65, Y + 0.05, 0.17], [x + 0.65, Y + 2.2, 0.17], [x - 0.3, Y + 2.2, 0.17]], dark, { ...T, out: OUT });
        n.face([[x, Y + 1.4, 0.19], [x + 0.35, Y + 1.4, 0.19], [x + 0.35, Y + 1.85, 0.19], [x, Y + 1.85, 0.19]], pane, { ...T, out: OUT }); slab(n, x - 1.1, x + 1.1, Y + 2.72, Y + 2.78, 0.2, 0.05, dark); n.box(x, 0.55, 0.2, 0.2, Y + 2.5, Y + 2.95, dark, PL); slab(n, x - 0.03, x + 0.03, Y + 2.92, Y + 2.98, 0.12, 0.45, dark); } }
    slab(g, -1.1, 1.1, y0 + 4.25, 7.75, 0, 0.14, lime); n.face(Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI / 8; return [Math.cos(a) * 1.1, 7.75 + Math.sin(a) * 0.48, 0.14]; }), lime, { ...T, out: OUT }); g.open(0, y0 + 4.4, 0.14, 1.2, 2.5, pane, { m: 0.08, proud: 0.05 }); n.box(0, 0.45, 2.9, 0.9, y0 + 4.15, y0 + 4.25, dark, PL); pickets(g, -1.45, 1.45, y0 + 4.25, 0.88, 0.95, 0.16); for (const e of [-1, 1]) pickets(g.at(e * 1.45, 0, e * 90), e < 0 ? 0 : -0.88, e < 0 ? 0.88 : 0, y0 + 4.25, 0, 0.95, 0.22);
    text(n, '221', 1.95, Y + 1.9, 0.13, 0.26, stuff(k, '#b8954a'), { center: true });
    // ---- terrace, steps before the two doors, iron fences between brick ends
    const D = 2.2; g.box(0, D / 2, 20.6, D, -1.5, Y, lime, { plain: true, roof: lime, sides: i => i === 2 ? false : null }); for (const e of [-1, 1]) { for (let i = 0; i < 3; i++) g.box(e * 4, D + 0.17 + i * 0.34, 3.9, 0.34, -1.5, Y - (i + 1) * 0.16, lime, { plain: true, roof: lime, sides: j => j === 2 ? false : null }); handrail(g, [e * 4 - 0.6, Y, D - 0.1], [e * 4 - 0.6, y0 + 0.17, D + 0.95], dark);
      pickets(g, e < 0 ? -9.7 : 5.95, e < 0 ? -5.95 : 9.7, Y, D - 0.12, 1.15, 0.16); g.box(e * 10, D / 2 + 0.05, 0.55, D + 0.1, -1.5, Y + 1.25, red, { plain: true, roof: lime }); g.box(e * 10, D / 2 + 0.05, 0.65, D + 0.2, Y + 1.25, Y + 1.35, lime, PL); }
    n.at(0, 0).face([[-0.04, 10.7, 0], [0.04, 10.7, 0], [0.04, 13, 1.5], [-0.04, 13, 1.5]], white, { ...T, out: [0, -1, 1] }); flag(g, 0, 10.9, 0.25, 1.7, 1.2, -90, [stuff(k, '#b5403c'), white, stuff(k, '#3a4670')]);
    const s = f.at(0, 9.9); for (const [y, h] of [[11.95, 1.3], [8.8, 1.65], [y0 + 4.4, 2.5]]) s.open(-17.3, y, 0, 1.08, h, pane, { m: 0.13, proud: 0.07 }); slab(s, -20.1, -4.4, 11.55, 11.8, 0, 0.07, lime); // the side over the driveway
  }

  // ================================================================ 215 Church Street: two storeys behind a white balustrade
  function bank215() {
    k.home(320, 189); const f = k.at(334.59, 197.2, -30.12, -3.2), g = f.at(-17.1, 0, -90), n = g.near, side = f.at(0, 7.5), y0 = ground(g, 0, 1), W = 7.5;
    const red = brick('#a1543f'), base = stuff(k, '#7d4f47'), pane = glazed('#efece4', 'sash'), shade = stuff(k, '#cfcac0'), door = glazed('#8a6242', 'door', '#4a5361', { doorCol: '#8a6242' });
    // ---- foot, belt, cornice and balustrade, round the front and the two sides
    const line = [[-W, -18.2], [-W, 0], [W, 0], [W, -18.2]]; run(g, line, [[0.05, -1.2], [0.05, 0.62], [0, 0.62]], base, { flags: F.PLAIN }); run(g, line, [[0, 0.62], [0.1, 0.62], [0.1, 0.76], [0, 0.8]], white); run(g, line, [[0, 3.68], [0.04, 3.68], [0.04, 3.82], [0, 3.82]], white);
    run(g, line, [[0, 8.55], [0.06, 8.55], [0.06, 9.12], [0.3, 9.2], [0.5, 9.32], [0.5, 9.45], [0.58, 9.6], [-0.3, 9.62]], white); for (const [a, b] of [[line[0], line[1]], [line[1], line[2]], [line[2], line[3]]]) blocks(n, a, b, 9.06, 0.16, 0.2, 0.4, 0.62, white);
    g.parapet([[-W, -18.2], [-W, 0], [W, 0], [W, -18.2]], 9.6, 0.9, white, { th: 0.3 }); run(n, line, [[0, 10.38], [0.07, 10.38], [0.07, 10.52], [0, 10.52]], white);
    const rails = (q, x) => { q.face([[x - 0.62, 9.82, 0.02], [x + 0.62, 9.82, 0.02], [x + 0.62, 10.32, 0.02], [x - 0.62, 10.32, 0.02]], shade, { ...T, out: OUT }); for (let i = -2; i < 3; i++) slab(q, x + i * 0.25 - 0.06, x + i * 0.25 + 0.06, 9.82, 10.32, 0.02, 0.05, white, { top: false }); };
    // ---- white sash above, wide arched windows below, each with its keystone
    const upper = (q, x) => { q.open(x, 6.15, 0, 1.12, 1.9, pane, { m: 0.12, proud: 0.07 }); slab(q.near, x - 0.75, x + 0.75, 5.93, 6.03, 0, 0.14, white); slab(q.near, x - 0.09, x + 0.09, 8.17, 8.55, 0, 0.08, white); rails(q.near, x); }, arch = (q, x) => { const m = q.near; q.open(x, 1.85, 0, 1.56, 2.72, pane, { rise: 0.78, m: 0.13, proud: 0.07 }); slab(m, x - 0.07, x + 0.07, 1.85, 3.75, 0.07, 0.04, white); slab(m, x - 0.78, x + 0.78, 3.72, 3.84, 0.07, 0.04, white); slab(m, x - 1, x + 1, 1.62, 1.72, 0, 0.14, white); slab(m, x - 0.1, x + 0.1, 4.7, 5.05, 0, 0.1, white); };
    for (let i = -2; i < 3; i++) { upper(g, i * 2.73); if (i > -2) arch(g, i * 2.77 + 0.05); } for (const t of [1.9, 5, 9, 12, 15]) { upper(side, t - 17.1); arch(side, t - 17.1); }
    // ---- the door: two columns, a broken pediment with scrolls, four steps
    const d = g.at(-5.6, 0), q = d.near, Y = y0 + 0.62; slab(d, -1.5, 1.5, Y - 0.2, 3.3, 0, 0.12, white); d.open(0, Y, 0.12, 1.5, 2.05, door, { m: 0.05, proud: 0.03 }); q.open(0, Y + 2.2, 0.12, 1.5, 0.55, pane, { m: 0.05, proud: 0.03 });
    for (const e of [-1, 1]) { q.lathe(e * 1.2, 0.3, [[0.2, Y], [0.17, Y + 0.12], [0.145, 3.1]], white, { n: 8, ...T }); q.box(e * 1.2, 0.3, 0.42, 0.42, 3.08, 3.25, white, PL); d.face([[e * 1.75, 3.85, 0.5], [e * 0.32, 4.55, 0.5], [e * 0.32, 4.3, 0.5], [e * 1.2, 3.85, 0.5]], white, { ...T, out: OUT }); d.face([[e * 1.75, 3.85, 0], [e * 1.75, 3.85, 0.5], [e * 0.32, 4.55, 0.5], [e * 0.32, 4.55, 0]], white, { ...T, out: [e, 2, 0] }); q.face(ngon(0, 0, 0.2, 10).map(([a, b]) => [e * 0.3 + a, 4.36 + b, 0.52]), white, { ...T, out: OUT }); handrail(d, [e * 1.35, Y, 0.95], [e * 1.35, y0 + 0.12, 1.9], dark); }
    slab(d, -1.5, 1.5, 3.25, 3.7, 0, 0.42, white, { top: false }); d.box(0, 0.29, 3.5, 0.58, 3.7, 3.85, white, PL); d.face([[-1.2, 3.85, 0.2], [1.2, 3.85, 0.2], [0.3, 4.4, 0.2], [-0.3, 4.4, 0.2]], white, { out: OUT });
    d.box(0, 0.5, 3.1, 1, -1.2, Y, stuff(k, '#b9b2a5'), { ...PL, sides: j => j === 2 ? false : null }); for (let i = 0; i < 3; i++) d.box(0, 1.15 + i * 0.3, 3.1, 0.3, -1.2, Y - (i + 1) * 0.155, stuff(k, '#b9b2a5'), { ...PL, sides: j => j === 2 ? false : null });
    // ---- the clock on its bracket, the flagpole on the roof
    const c = n.at(1.45, 0); slab(c, -0.1, 0.1, 3, 4.85, 0, 0.14, dark); slab(c, -0.05, 0.05, 4.35, 4.45, 0.14, 0.6, dark); for (const e of [-1, 1]) { const v = c.at(e * 0.14, 0.72, e * 90), O = r => ngon(0, 0, r, 8).map(([a, b]) => [a, 3.85 + b]); v.face(O(0.5).map(p => [...p, 0]), dark, { ...T, out: OUT }); v.face(O(0.4).map(p => [...p, 0.01]), white, { ...T, out: OUT }); for (const [a, h] of [[-60, 0.2], [50, 0.29]]) { const s = Math.sin(a * Math.PI / 180), o = Math.cos(a * Math.PI / 180); v.face([[-o * 0.025, 3.85 + s * 0.025, 0.02], [o * 0.025, 3.85 - s * 0.025, 0.02], [s * h, 3.85 + o * h, 0.02]], dark, { ...T, out: OUT }); } }
    { const O = ngon(0, 0, 0.5, 8); O.forEach((a, i) => { const b = O[(i + 1) % 8]; c.face([[-0.14, 3.85 + a[1], 0.72 + a[0]], [0.14, 3.85 + a[1], 0.72 + a[0]], [0.14, 3.85 + b[1], 0.72 + b[0]], [-0.14, 3.85 + b[1], 0.72 + b[0]]], dark, { ...T, out: [0, a[1] + b[1], a[0] + b[0]] }); }); }
    pole(g, 0, -5, 9.9, 16.8, 0.08, stuff(k, '#8d8f90'));
  }

  // ================================================================ 209 Church Street: four limestone pilasters
  function bank209() {
    k.home(309, 206); const f = k.at(321.13, 212.85, -28.01, -3.7), g = f.at(-14.8, 0, -90), n = g.near, y0 = ground(g, 0, 1), W = 7, B = -19.2;
    const lime = stuff(k, '#ddd3bf'), pane = glazed('#ddd3bf', 'sash'), green = stuff(k, '#2f9c74'), glass = glazed('#33363a', 'ribbon'), worn = stuff(k, '#c3bbaa');
    const line = [[-W, B], [-W, 0], [W, 0], [W, B]]; run(g, line, [[0, -1.2], [0.14, -1.2], [0.14, y0 + 0.3], [0, y0 + 0.36]], lime);
    run(g, line, [[0, 10.4], [0.16, 10.4], [0.16, 10.75], [0.2, 10.75], [0.2, 11.55], [0.32, 11.62], [0.32, 11.8], [0.7, 11.95], [0.78, 12.2], [0, 12.3]], lime); blocks(n, [-W, 0.32], [W, 0.32], 11.64, 0.13, 0.12, 0.12, 0.24, lime);
    g.parapet([[-W, B], [-W, 0], [W, 0], [W, B]], 12.2, 1.45, worn, { th: 0.4 }); g.box(-0.05, -0.17, 6, 0.5, 12.2, 14, worn, PL); g.wall([W, B], [-W, B], 11, 13.65, stuff(k, '#a5543f'), PL); // (the parapet rises in the middle)
    for (const e of [-1, 1]) { n.face(ngon(e * 6.4, 12.92, 0.48, 12).map(p => [...p, 0.03]), lime, { ...T, out: OUT }); n.face(ngon(e * 6.4, 12.92, 0.16, 8).map(p => [...p, 0.06]), worn, { ...T, out: OUT }); }
    for (const x of [-6.42, -2.42, 2.42, 6.42]) { slab(g, x - 0.57, x + 0.57, y0, 10.4, 0, 0.22, lime, { top: false }); slab(n, x - 0.68, x + 0.68, y0, y0 + 0.4, 0, 0.36, lime); slab(n, x - 0.63, x + 0.63, 9.9, 9.98, 0, 0.27, lime); slab(n, x - 0.7, x + 0.7, 10.15, 10.4, 0, 0.36, lime); }
    for (const x of [-4.42, 4.42]) { g.open(x, y0 + 7.4, 0, 1.7, 2.5, pane, { m: 0.12, proud: 0.07 }); slab(n, x - 1.05, x + 1.05, y0 + 7.12, y0 + 7.3, 0, 0.2, lime); g.open(x, y0 + 1.9, 0, 1.7, 3.65, pane, { m: 0.12, proud: 0.07 }); slab(n, x - 0.85, x + 0.85, y0 + 0.4, y0 + 1.8, 0, 0.05, lime); pickets(g, x - 0.9, x + 0.9, y0 + 0.36, 0.16, 1.55, 0.17); n.face([[x - 0.17, y0 + 5.72, 0.1], [x + 0.17, y0 + 5.72, 0.1], [x + 0.25, y0 + 6.4, 0.1], [x - 0.25, y0 + 6.4, 0.1]], lime, { ...T, out: OUT }); }
    // ---- the door between fluted columns, a balcony over it, a carved panel up to the middle window
    slab(g, -1.7, 1.7, y0, y0 + 3.7, 0, 0.1, lime); g.face([[-0.8, y0, 0.14], [0.8, y0, 0.14], [0.8, y0 + 2.6, 0.14], [-0.8, y0 + 2.6, 0.14]], dark, { ...T, out: OUT }); for (const e of [-1, 1]) n.face([[e * 0.12, y0 + 0.25, 0.16], [e * 0.68, y0 + 0.25, 0.16], [e * 0.68, y0 + 2.4, 0.16], [e * 0.12, y0 + 2.4, 0.16]], glass, { ...T, out: OUT });
    for (const e of [-1, 1]) { g.lathe(e * 1.35, 0.3, [[0.26, y0 + 0.3], [0.22, y0 + 3.4]], lime, { n: 8, ...T }); n.box(e * 1.35, 0.3, 0.66, 0.6, y0, y0 + 0.3, lime, PL); n.box(e * 1.35, 0.3, 0.74, 0.5, y0 + 3.4, y0 + 3.7, lime, PL); }
    slab(g, -1.75, 1.75, y0 + 3.7, y0 + 4.4, 0, 0.58, lime); g.box(0, 0.45, 4, 0.9, y0 + 4.4, y0 + 4.62, worn, PL); slab(g, -1.65, 1.65, y0 + 4.62, y0 + 5.6, 0, 0.3, lime); slab(n, -0.62, 0.62, y0 + 4.62, y0 + 5.62, 0.3, 0.32, lime); for (const e of [-1, 1]) { slab(n, e * 1.5 - 0.17, e * 1.5 + 0.17, y0 + 4.62, y0 + 5.62, 0.3, 0.32, lime); for (const x of [0.82, 1.1]) n.lathe(e * x, 0.45, [[0.07, y0 + 4.75], [0.12, y0 + 5], [0.06, y0 + 5.4]], lime, { n: 6, ...T }); } slab(g, -1.67, 1.67, y0 + 5.5, y0 + 5.64, 0.3, 0.34, lime);
    slab(g, -1.05, 1.05, y0 + 5.6, y0 + 7.2, 0, 0.1, lime); hood(n, 0, y0 + 6.45, 0.1, 0.46, 0.58, 0.06, lime, { from: 0, to: 360, n: 14, sides: 'out' }); for (const e of [-1, 1]) n.face([[e * 1.05, y0 + 5.6, 0.12], [e * 1.55, y0 + 5.6, 0.12], [e * 1.5, y0 + 6, 0.12], [e * 1.2, y0 + 6.5, 0.12], [e * 1.12, y0 + 7.2, 0.12], [e * 1.05, y0 + 7.2, 0.12]], lime, { ...T, out: OUT });
    slab(g, -1.1, 1.1, y0 + 7.2, 10.4, 0, 0.1, lime); g.open(0, y0 + 7.45, 0.1, 1.5, 2.45, pane, { m: 0.05, proud: 0.05 }); slab(n, -1.12, 1.12, y0 + 7.15, y0 + 7.32, 0.1, 0.16, lime);
    canopy(g, 0, y0 + 2.75, 2.4, 0.95, 2.6, 0.25, green); for (const e of [-1, 1]) { const x = e * 2.42; n.box(x, 0.42, 0.2, 0.2, y0 + 2.6, y0 + 3, dark, PL); slab(n, x - 0.04, x + 0.04, y0 + 2.45, y0 + 2.55, 0.22, 0.22, dark); }
    // ---- the sides: tall stone strips between brick piers, a window above and below in each (four seen to the south, three to the north)
    for (const [e, m] of [[1, 4], [-1, 3]]) { const s = g.at(e * W, 0, e * 90); for (let i = 0; i < m; i++) { const u = e > 0 ? 2.7 + i * 4.2 : -(2.7 + i * 4.2); slab(s, u - 1.02, u + 1.02, y0 + 0.3, 10.4, 0, 0.05, lime); s.open(u, y0 + 1.9, 0.05, 1.6, 3.65, pane, { m: 0.05, proud: 0.05 }); s.open(u, y0 + 7.4, 0.05, 1.6, 2.5, pane, { m: 0.05, proud: 0.05 }); } }
  }

  // ================================================================ 59 Elm Street, the Bullard Building on the corner of Orange Street
  function bullard() {
    k.home(395, 285); const f = k.at(390.58, 270.17, -28.9, -4.1), buff = brick('#c9ae82'), band = stuff(k, '#d9c8a2'), rough = stuff(k, '#b99f76'), pier = brick('#bd9c74'), pane = glazed('#f0ede6', 'punched', '#454b52'), black = stuff(k, '#2e2f31');
    // a front of bays [middle, width, windows across, what stands at the ground] between piers
    const front = (g, x0, x1, bays, piers, base) => { const n = g.near; slab(g, x0, x1, -1.5, 23.3, 0, 0.12, buff); slab(g, x0, x1, 9.95, 10.12, 0.12, 0.08, band); slab(g, x0, x1, 23.2, 23.4, 0.1, 0.12, band); slab(g, x0, x1, -1.5, base + 0.75, 0.12, 0.06, band);
      for (const x of piers) { slab(g, x - 0.5, x + 0.5, -1.5, 24.1, 0.12, 0.36, pier); slab(n, x - 0.62, x + 0.62, 24.1, 24.4, 0, 0.62, band); }
      for (const [c, w, m] of bays) { const a = w / 2, d = 0.75, sp = (w - 1.2) / m; slab(n, c - a, c + a, 8.6, 8.72, 0.12, 0.08, pier); slab(n, c - a, c + a, 4.95, 5.1, 0.12, 0.05, band);
        g.face([[c - a, 12.05, 0.13], [c + a, 12.05, 0.13], [c + a, 13.6, d], [c - a, 13.6, d]], rough, { out: [0, -1, 1] }); for (const e of [-1, 1]) g.face([[c + e * a, 12.05, 0.12], [c + e * a, 13.6, d], [c + e * a, 13.6, 0.12]], buff, { out: [e, 0, 0] }); slab(g, c - a, c + a, 13.6, 21.1, 0.12, d - 0.12, buff); slab(n, c - a, c + a, 13.55, 13.72, d, 0.07, band); slab(n, c - a, c + a, 20.95, 21.15, d, 0.07, band);
        for (let i = 0; i < m; i++) { const x = c + (i - (m - 1) / 2) * sp; for (const y of [14.1, 18.35]) g.open(x, y, d, 1, 1.7, pane, { m: 0.06, proud: 0.04 }); g.open(x, 10.2, 0.12, 1.1, 1.2, pane, { rise: 0.55, m: 0.08, proud: 0.04 }); }
        for (let i = 0; i < Math.round(w / 0.95); i++) hood(n, c - a + 0.48 + i * 0.95, 21.75, 0.12, 0.28, 0.42, 0.1, band, { n: 4, sides: 'in' }); } };
    const arch = (g, x) => { g.open(x, 5.55, 0.12, 2.2, 2.3, pane, { rise: 1.1, m: 0.1, proud: 0.05 }); slab(g.near, x - 0.16, x + 0.16, 7.9, 8.35, 0.12, 0.12, band); };
    // ---- Elm Street: three bays, two arches in the outer ones, the great arch in the middle one
    const e = f.at(5.65, 30.6), X = 15.95, g0 = ground(e, 0, 1); front(e, -X, X, [[-10.4, 8.6, 5], [0, 8.6, 5], [10.4, 8.6, 5]], [-X + 0.5, -5.2, 5.2, X - 0.5], g0);
    for (const c of [-10.4, 10.4]) for (const t of [-2.05, 2.05]) { const x = c + t; arch(e, x); e.open(x, g0 + 0.15, 0.12, 2.4, 3.1, pane, { m: 0.08, proud: 0.05 }); // black awnings
      const P = [[0.18, 5], [1.25, 3.35], [1.25, 3.1]], u = 1.5; for (let i = 0; i < 2; i++) for (const s of [1, -1]) e.face([[x - u, g0 + P[i][1], P[i][0]], [x + u, g0 + P[i][1], P[i][0]], [x + u, g0 + P[i + 1][1], P[i + 1][0]], [x - u, g0 + P[i + 1][1], P[i + 1][0]]], black, { out: [0, 0.6 * s, s] }); for (const q of [-1, 1]) for (const s of [1, -1]) e.face([[x + q * u, g0 + 5, 0.18], [x + q * u, g0 + 3.35, 1.25], [x + q * u, g0 + 3.1, 1.25], [x + q * u, g0 + 3.1, 0.18]], black, { out: [q * s, 0, 0] }); }
    e.open(0, g0, 0.12, 4.3, 8.05, pane, { rise: 2.15, m: 0.12, proud: 0.05 }); hood(e.near, 0, g0 + 5.9, 0.12, 2.35, 2.75, 0.08, band, { sides: 'out' }); slab(e.near, -0.28, 0.28, g0 + 8, g0 + 9, 0.12, 0.4, band);
    { const n = e.near; hood(n, 0, g0 + 5.9, 0.16, 1.35, 1.52, 0.04, white, { sides: 'out' }); for (const q of [-1, 1]) slab(n, q * 1.43 - 0.08, q * 1.43 + 0.08, g0, g0 + 5.9, 0.16, 0.05, white); canopy(e, -0.35, g0 + 3.3, 2.9, 1.35, 3.1, 0.35, black); for (const q of [-1, 1]) n.box(-0.35 + q * 1.35, 3, 0.06, 0.06, g0, g0 + 3, dark, PL); text(n.at(1.1, 0, 90), '59', -2.4, g0 + 3.05, 0.02, 0.34, white, { center: true }); }
    // ---- Orange Street: the four bays the photographs show, a glazed door in the first; the rest stays plain
    const o = f.at(21.6, 17.1, 90), g1 = ground(o, 0, 1), S = 6.75; front(o, -13.5, 13.5, [-1.5, -0.5, 0.5, 1.5].map(i => [i * S, 5.2, 3]), [-12.95, -S, 0, S, 13], g1); for (const i of [-1.5, -0.5, 0.5, 1.5]) arch(o, i * S);
    o.open(-1.5 * S, ground(o, -1.5 * S, 1), 0.12, 2.5, 3, pane, { m: 0.08, proud: 0.05 });
  }
}
