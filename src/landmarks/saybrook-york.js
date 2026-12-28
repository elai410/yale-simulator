// Saybrook on York Street by Wrexham Tower, off photographs of 19 April 2020 (the whole front, bare trees) and 4 July 2023 (the gable straight
// on): a gable with a round bay of three storeys on a corbel, then the hall with its tall windows. Smooth faces stand a hand before the
// measured walls, so the scan's stock windows go under them. North of the gable and south of z = 43.2 nothing is drawn: trees hide it.
import { block, downpipe } from './college-parts.js';
import { gable } from './quad-fronts.js';

export const name = 'Saybrook on York Street';

export function build(k) {
  const st = (o, win) => k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', roof: '#7a7168', glass: '#3c4552', doorCol: '#96592f', base: null, crenel: 0, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  k.home(-225, 10); saybrookYork(k.at(-182.71, 38.68, -28.42, 1.9), { stone: st({}), lime: st({ wall: '#cbbea4', mat: 'ashlar' }), tudor: st({}, 'tudor'), leaded: st({}, 'arched') });
}

function saybrookYork(Y, s) {
  const { stone, lime, tudor, leaded } = s;
  // the gable before the tower
  { const g = Y.at(-52.4, 18.83, -90), n = g.near, z = 0.3; gable(g, 3.96, 3.96, 12.6, 12.6, 18, 3, [[7.4, 0.8], [10.8, 0.5]], s);
    const bow = (w, d) => { const R = (w * w / 4 + d * d) / (2 * d), A = Math.asin(w / 2 / R); return Array.from({ length: 7 }, (_, i) => { const a = (i / 3 - 1) * A; return [Math.sin(a) * R, z + Math.cos(a) * R - R + d]; }); }, r = bow(4.3, 0.85);
    g.prism(r, 4.75, 13.3, stone, { plain: true, sides: j => j === 6 ? false : null }); g.loft(bow(3.5, 0.2), 3.75, r, 4.75, lime, { flags: g.k.F.PLAIN });
    for (const [y, h] of [[4.65, 0.2], [6.75, 0.14], [7.85, 0.14], [9.9, 0.16], [10.75, 0.14], [12.45, 0.16], [13.2, 0.16]]) n.band(r, y, h, 0.08, lime);
    for (const [y, h] of [[4.95, 1.6], [8.1, 1.6], [10.95, 1.4]]) for (let i = 0; i < 6; i++) { const [p, q] = [r[i], r[i + 1]]; n.open((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, 0.52, h, leaded, { rise: 0.16, m: 0.1, proud: 0.05, turn: Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI }); }
    for (const x of [-1.15, 0, 1.15]) n.open(x, 13.7, z, 0.5, 1.15, leaded, { m: 0.12 });
    for (const t of [-1, 1]) for (const e of [-0.33, 0.33]) n.open(t * 1.05 + e, 1.2, z, 0.4, 1.5, leaded, { rise: 0.3, m: 0.12 }); }
  // south of it: a stretch of flat lights, a gable over the hall's first tall window, then the second
  { const f = Y.at(-50.62, 0, -90), n = f.near, z = 0.14, TRIM = { flags: f.k.F.TRIM }, tall = (x, w) => { f.open(x, 4.9, z, w, 4.3, tudor, { m: 0.22, proud: 0.09 }); for (const y of [6.3, 7.75]) block(n, x, z + 0.12, w, 0.08, y, y + 0.13, lime, 'fbtu'); };
    const wall = (a, b, y) => f.wall([a, z], [b, z], -1.5, y, stone, { plain: true }); wall(22.8, 28.9, 10.55); wall(35.3, 43.2, 10.55);
    { const g = f.at(32.1, -0.12); gable(g, 3.2, 3.2, 11.4, 11.4, 16.1, 2.6, null, s); }
    n.box(25.85, z + 0.05, 6.1, 0.14, 3.45, 3.62, lime, TRIM); n.box(32.1, z + 0.08, 6.4, 0.14, 4.5, 4.68, lime, TRIM); n.box(39.25, z + 0.05, 7.9, 0.14, 4.5, 4.68, lime, TRIM);
    for (const x of [24.95, 27.3]) f.open(x, 1.1, z, 1.05, 1.8, leaded, { rise: 0.5, m: 0.18 });
    for (const y of [3.85, 6.4]) f.open(26.3, y, z, 2.2, 1.4, tudor, { m: 0.16 }); for (const x of [25, 25.95, 27, 28]) n.open(x, 8.7, z, 0.36, 1.3, leaded, { m: 0.12 });
    { const g = f.at(0, 0.04); g.open(32.1, 11.1, z, 2.4, 1.2, tudor, { m: 0.16 }); for (const x of [30.7, 33.6]) g.open(x, 1.4, z, 1.4, 1.7, tudor, { m: 0.16 }); }
    tall(32.1, 2.9); tall(39.4, 3); for (const x of [38.3, 42]) f.open(x, 1.4, z, 1.4, 1.7, tudor, { m: 0.16 }); downpipe(f.at(24.1, z), 0, 0, 0, 10.4); downpipe(f.at(36.2, z), 0, 0, 0, 10.4); }
}
