// Jonathan Edwards on York Street next to Library Walk, off a photograph of 6 July 2023: granite with patches of brick in it, a stone
// balcony, a brick chimney, a gable over a canted turret bay. A smooth face hangs a hand before the measured wall, so the scan's stock
// windows go under it. It ends where the photograph does, at z = -20.2.
import { block, chimney, downpipe } from './college-parts.js';
import { gable } from './quad-fronts.js';

export const name = 'Jonathan Edwards on York Street';

export function build(k) {
  const st = (o, win) => k.style('gothic', { wall: '#a99478', roof: '#7a807d', trim: '#cbbea2', doorCol: '#96592f', base: null, crenel: 0, cornice: null, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  k.home(-300, 160); edwardsYork(k.at(-254.75, 174.77, -28.82, 2), { stone: st({}), lime: st({ wall: '#cfc2a4', mat: 'ashlar' }), tudor: st({}, 'tudor'), leaded: st({}, 'arched') });
}

function edwardsYork(J, s) {
  const { stone, lime, tudor, leaded } = s, f = J.at(-51.35, 0, -90), brick = f.k.style('brickGothic', { wall: '#a67c64', trim: '#d0c3a8', base: null, crenel: 0 }), n = f.near, z = 0.14, TRIM = { flags: f.k.F.TRIM };
  const face = (a, b, y0, y1, q, m) => f.wall([a, q], [b, q], y0, y1, m, { plain: true }), light = (x, y, w, h, q = z) => f.open(x, y, q, w, h, w < 0.8 ? leaded : tudor, { m: 0.14 });
  face(-38.45, -20.2, -1.5, 9.75, z, stone); f.wall([-38.45, -0.3], [-38.45, z], -1.5, 9.75, stone, { plain: true });
  block(f, -32.7, 0.02, 2.4, 0.26, 9.7, 11, stone, 'flr'); n.box(-32.7, 0.02, 2.6, 0.5, 11, 11.1, lime, TRIM); // the wall runs up into the roof over the balcony
  for (const [x0, x1, y0, y1] of [[-36.7, -35.8, 8.8, 9.05], [-33.9, -32.55, 8.55, 9.3], [-33.4, -32.2, 6, 6.4], [-35.65, -34.95, 6.4, 6.7], [-23, -21.4, 6.45, 7.2], [-22.4, -21.4, 8.6, 9.05], [-25.2, -24.7, 5.8, 7.2]]) face(x0, x1, y0, y1, z + 0.015, brick);
  // the gable, the chimney beside it and the turret bay before it
  { const g = f.at(-28.1, -0.1); gable(g, 2.55, 2.55, 11.35, 11.35, 14.2, 2.2, null, s); const patch = (a, b, y0, y1) => g.wall([a, 0.315], [b, 0.315], y0, y1, brick, { plain: true });
    for (const [a, b, y0, y1] of [[-1.1, 1.05, 11.65, 12.75], [-0.45, 0.45, 13, 13.4], [-2.05, -1.05, 10.05, 10.7], [1.05, 2.15, 10.2, 10.85]]) patch(a, b, y0, y1); light(-28.1, 10.05, 1.6, 1.15, 0.2);
    block(f, -30.8, 0.2, 1.7, 0.5, -1.5, 7.1, stone, 'flr'); block(f, -30.8, 0.2, 1.7, 0.5, 7.1, 12.4, brick, 'flrt'); chimney(J, -51.2, -30.8, 0.9, 1.65, 12, 15.2, brick, { top: brick });
    const r = [[-2.3, 0.2], [-1.6, 1.05], [1.6, 1.05], [2.3, 0.2]], low = r.map(([x, q]) => [x * 1.05, q + 0.09]), t = f.at(-27.8, 0), side = j => j === 3 ? false : null;
    t.prism(r, -1.5, 9.75, stone, { plain: true, sides: side }); t.prism(low, -1.5, 3.2, stone, { plain: true, sides: side }); t.near.band(low, 3.12, 0.16, 0.05, lime); t.near.band(r, 8.95, 0.14, 0.07, lime); t.near.band(r, 9.65, 0.14, 0.07, lime);
    for (const [y, h] of [[7.4, 1.35], [4.2, 1.55]]) t.open(0.1, y, 1.05, 1.3, h, tudor, { m: 0.14 }); for (const x of [-0.75, 1]) t.near.open(x, 0.25, 1.14, 0.6, 1.75, leaded, { m: 0.14 }); }
  for (const [y, h] of [[6.7, 1.3], [3.95, 1.45], [0.45, 1.55]]) light(-35.7, y, 0.5, h); for (const [y, h] of [[9.65, 1.15], [6.75, 1.25], [4.1, 1.3], [0.9, 1.1]]) light(-32.7, y, 1.75, h, y > 9 ? 0.16 : z);
  for (const x of [-24, -21]) { light(x, 7.1, 1.4, 1.45); light(x, 4.05, 1.4, 1.5); } light(-23.4, 0.35, 1.9, 1.55); n.box(-22.8, z + 0.04, 5.2, 0.12, 3.35, 3.5, lime, TRIM);
  // the balcony under the second-floor window
  n.box(-33.1, z + 0.3, 3.3, 0.6, 2.95, 3.12, lime, TRIM); n.box(-33.1, z + 0.52, 3.3, 0.16, 3.85, 4, lime, TRIM); for (let i = 0; i < 11; i++) block(n, -34.65 + i * 0.31, z + 0.52, 0.12, 0.12, 3.12, 3.85, lime); downpipe(f.at(-34.95, z), 0, 0, 0, 9.6);
}
