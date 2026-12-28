// York Street between the University Theatre and Davenport, off two photographs of August 2024: the low stone gatehouse under a hipped slate
// roof, the stone piers and iron gate of the walk beside it, a low wall with a stone ball at the pavement. The gate is shut in the pictures;
// here its leaves stand open, for the walk behind it is the way to Pierson. The blue signs are left out.
import { rect } from '../landmark-kit.js';
import { block, gardenWall, iron, ironGate, onLand } from './college-parts.js';

export const name = 'York Street: walls and gatehouse';
export const cuts = [rect(-295.87, 69.21, 0.6, 0.6), rect(-296.59, 66.6, 0.6, 0.6)]; // the two slopes the scan has of the gatehouse's roof

export function build(k) {
  k.home(-295, 70); const F = k.F, plain = { plain: true }, st = (o, win) => k.style('gothic', { wall: '#b0a084', trim: '#cbbea2', roof: '#6b7078', glass: '#3f4650', base: null, crenel: 0, cornice: null, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  const stone = st({}), lime = st({ wall: '#cdc0a6', mat: 'ashlar' }), leaded = st({}, 'tudor'), door = st({ doorCol: '#4a3a30' }, 'door');

  // the gatehouse: x along it to its end on York Street, z toward the theatre
  { const f = k.at(-301.2, 68.4, -27.84, 2), n = f.near, W = 10.1, D = 4.4; f.at(W / 2 - 1.5, -D / 2).gable(0, 0, W + 3, D, 3.05, 1.95, stone, { hip: 2.2, ov: 0.4 });
    for (const [x, z, a, w] of [[W / 2, 0, 0, W / 2], [W, -D / 2, 90, D / 2], [W / 2, -D, 180, W / 2]]) f.at(x, z, a).wall([-w, 0], [w, 0], -1.5, 3.05, stone, plain);
    f.open(8.7, 0, 0.02, 1.05, 2, door, { rise: 0.45, m: 0.18 }); const e = f.at(W, -D / 2, 90); for (const x of [-0.05, 0.6]) e.near.open(x, 1.15, 0.02, 0.45, 1, leaded, { m: 0.12 }); block(n, W / 2, 0.06, W, 0.12, 0.35, 0.5, lime, 'ftu'); }

  // the walk's gate, x to the north from the gatehouse's corner, z toward the street
  { const g = onLand(k.at(-290.38, 69.42, 61.12, 2), 3.5, 0), n = g.near; for (const x of [-1.95, 1.88]) { g.box(x, 0, 0.95, 0.95, -1, 3.75, stone, { ...plain, roof: lime }); n.box(x, 0, 1.12, 1.12, 3.75, 3.95, lime, plain); n.loft(rect(x, 0, 0.8, 0.8), 3.95, rect(x, 0, 0.3, 0.3), 4.4, lime, { flags: F.PLAIN, top: true }); n.ball(x, 0, 4.72, 0.26, lime, { n: 8, m: 5 }); }
    ironGate(g, 2.85, 2.6, 0, {}); block(n, -0.03, 0, 2.9, 0.06, 2.95, 3.3, iron(k), 'fbu'); // a panel of iron over the leaves
    g.box(-3.1, 0, 1.4, 0.4, -1, 2.95, stone, { ...plain, roof: lime }); for (let i = 0; i < 5; i++) block(n, -3.6 + i * 0.22, 0.23, 0.05, 0.05, 1.1, 2.55, iron(k)); n.box(-3.16, 0.21, 1.15, 0.03, 1.05, 2.6, st({ wall: '#33343a', mat: 'plain' }), plain); // the barred opening in the wall
    g.box(-3.2, 0.75, 1.7, 0.5, -0.6, 0.45, lime, plain); // a stone seat under it
    g.box(-4.1, 4.4, 0.9, 0.9, -1, 2.15, lime, plain); n.box(-4.1, 4.4, 1.05, 1.05, 2.15, 2.28, lime, plain); n.ball(-4.1, 4.4, 2.6, 0.32, lime, { n: 9, m: 6 }); g.box(-4.1, 2.5, 0.4, 3, -1, 1.25, stone, { ...plain, roof: lime }); }

  // the stone wall from the house toward the theatre
  gardenWall(k.at(-305.6, 76.7, 62.1, 2), [[-7.2, 0], [0, 0]], 2.4, stone, lime);
}
