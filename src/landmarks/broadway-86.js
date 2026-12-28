// 86 Broadway, west of Christ Church: a low brick building under a wide flat roof, a brick garden wall with an iron gate beside it and a planted bed in front. After Google Street View,
// June 2025; outline and heights are the survey's. No picture shows its other sides, so they stay plain.
import { block, onLand, place } from './college-parts.js';
import { pane, stuff } from './arts-parts.js';

export const name = '86 Broadway';
const AT = [-405.42, -152.23, -36.02], BRICK = '#96594b', plan = place(...AT);
export const cuts = [plan([[-15.7, -23.3], [0.3, -23.3], [0.3, -15.65], [-15.7, -15.65]])]; // the front part, drawn here with its eaves
export const styles = { w215305012: ['georgian', { wall: BRICK, mat: 'brick', trim: '#6d675f', roof: '#8d8f8e', roofMat: 'flat', door: 0, base: null, cornice: null, parapet: 0, eave: 0.12, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }] };

export function build(k) {
  k.home(-397, -172); const F = k.F, o = k.at(...AT, k.ground(-398, -171)), f = o.at(0, 0, 180), n = f.near, paint = (c, m) => stuff(k, c, m), plain = { plain: true }; // f: x to the right and z towards the street, as you face the front
  const brick = paint(BRICK, { mat: 'brick' }), dark = paint('#4b4038'), roof = paint('#8d8f8e'), cream = paint('#ddd6c2'), iron = paint('#26282b'), cap = paint('#7d6156'), kerb = paint('#8b857a'), ivy = paint('#4b7034'), leaf = paint('#648c44'), straw = paint('#b3a765'), glass = stuff(k, '#ddd6c2', { glass: '#8b968f', win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0 } });

  // ---- the front under its flat roof: brick, one window of three lights over cream panels, a cooler in the wall
  const Z = 21.9; f.prism([[1.8, 15.2], [1.8, Z], [14.4, Z], [14.4, 15.2]], -1, 2.6, brick, { plain: true, top: false }); f.box(7.7, 19.1, 15.3, 7.7, 2.58, 2.86, dark, { plain: true, roof });
  f.box(8.9, Z + 0.03, 3.8, 0.06, 0.02, 2.58, cream, { plain: true, top: false }); for (const i of [-1, 0, 1]) { const x = 8.9 + i * 1.25; pane(f, x, 1.08, Z + 0.06, 1.08, 0.86, glass, { proud: 0.02 }); pane(f, x, 2.02, Z + 0.06, 1.08, 0.46, glass, { proud: 0.02 }); }
  block(n, 11.65, Z + 0.15, 0.8, 0.3, 0.6, 1.1, cream, 'flrtu');

  // ---- ivy all over the taller part behind it
  for (const [x, w, y] of [[1.6, 6.4, 5.5], [7.2, 5.2, 5.62]]) f.box(x, 15.65, w, 0.3, 2.7, y, ivy, plain);

  // ---- the garden wall on the pavement, its gate and its cap
  { const wall = (a, b, z) => { f.box((a + b) / 2, z, b - a, 0.36, -0.8, 2.12, brick, { plain: true, top: false }); f.box((a + b) / 2, z, b - a + 0.1, 0.46, 2.12, 2.24, cap, plain); }; wall(-0.3, 4.9, 26.1); wall(-6, -2.4, 26.1); f.box(4.72, 24.2, 0.36, 3.5, -0.8, 2.12, brick, { plain: true, top: false }); f.box(4.72, 24.2, 0.46, 3.5, 2.12, 2.24, cap, plain);
    for (const y of [0.25, 1.95]) block(n, -1.35, 26.1, 2.1, 0.05, y, y + 0.06, iron, 'fbtu'); for (let i = 0; i <= 14; i++) block(n, -2.35 + i * 2 / 14, 26.1, 0.035, 0.035, 0.1, 2.12, iron); }

  // ---- the bed behind its low kerb
  o.pave([[-5, -25.9], [-16.6, -25.9], [-16.6, -21.9], [-1.8, -21.9], [-1.8, -22.6], [-5, -22.6]], '#4c6340'); f.box(10.8, 26, 11.8, 0.24, -0.6, 0.1, kerb, plain); f.box(16.6, 24.2, 0.24, 3.6, -0.6, 0.1, kerb, plain);
  for (const [x, z, r, h, s] of [[12.6, 23.3, 0.8, 1.5, straw], [13.4, 24, 0.6, 0.9, leaf], [10, 23.6, 0.6, 0.6, leaf], [15.4, 23.6, 0.75, 0.8, ivy], [8, 24.2, 0.55, 0.45, ivy], [6.4, 24.4, 0.5, 0.4, ivy]]) { const g = onLand(n, x, z); g.lathe(0, 0, [[r * 0.6, -0.2], [r, h * 0.55], [r * 0.6, h * 0.9], [0, h]], s, { n: 7, soft: true }); }
}
