// Harkness Tower (James Gamble Rogers, 1917-21), Branford College, High Street: the first crown tower built since the Middle Ages,
// after the Boston Stump. A square tower with stepped buttresses at the corners rises in stages (a great window, louvred pairs, the
// clock stage) to a double octagonal crown. Heights and plan are off the 2023 laser scan: the finials reach 69 m.
import { chamfer, ngon, rect } from '../landmark-kit.js';

export const name = 'Harkness Tower';
export function build(k) {
  k.home(-173, 122); const f = k.at(-173.2, 122.3, 61.57, 2), A = 4.55, SIDES = [0, 90, 180, 270]; // +z looks across High Street at Old Campus
  const base = { wall: '#b7a382', trim: '#d3c6ab', glass: '#30353f', roof: '#8f8571', doorCol: '#4b4740', win: { type: 'none' }, base: null, crenel: 0 };
  const stone = k.style('gothic', base), lime = k.style('gothic', { ...base, wall: '#c3b496', mat: 'ashlar' }), win = type => ({ win: { type, w: 2, h: 5, sp: 9, sill: 1 } });
  const tracery = k.style('gothic', { ...base, wall: '#c3b496', ...win('tracery') }), louvre = k.style('gothic', { ...base, ...win('louvre') }), clock = k.style('gothic', { ...base, glass: '#2f343c', doorCol: '#7fb5a4', ...win('clock') }), niche = k.style('gothic', { ...base, doorCol: '#8b7d65', ...win('door') });

  // the shaft, a little narrower at each stage
  f.box(0, 0, A * 2, A * 2, -1.5, 36.4, stone, { plain: true, top: false }); f.box(0, 0, A * 2 - 0.5, A * 2 - 0.5, 36.4, 51.6, lime, { plain: true });
  for (const [y, h, o] of [[2.2, 0.35, 0.3], [15.6, 0.3, 0.22], [22, 0.3, 0.22], [34.9, 0.4, 0.35]]) f.near.band(rect(0, 0, A * 2, A * 2), y, h, o, lime, { slope: 0.25 });
  for (const a of SIDES) {
    const s = f.at(0, 0, a), n = s.near;
    for (const t of [-1, 1]) { // angle buttresses, two to a corner, each ending in a pinnacle that stands clear of the clock stage
      s.buttress(t * (A - 0.62), A - 0.3, -1.5, 47, 1.75, 1.9, stone, { steps: [[13.5, 1.95], [26.5, 1.55], [37.5, 1.2], [47.5, 0.85]] }); s.pinnacle(t * (A - 0.62), A - 0.02, 46.6, 0.95, 7.6, lime);
      n.pinnacle(t * (A - 0.62), A + 0.62, 36.6, 0.62, 5.2, lime);
    }
    if (!a) s.open(0, 3.2, A, 4.3, 10.6, tracery, { rise: 4, m: 0.4, proud: 0.14 }); // the great window on the street
    for (const x of [-1.95, -0.65, 0.65, 1.95]) n.open(x, 17.2, A, 0.82, 3, niche, { rise: 0.72, m: 0.16, proud: 0.12 }); // Yale's worthies, in their niches
    for (const x of [-1.38, 1.38]) {
      s.open(x, 25, A, 1.55, 8.6, louvre, { rise: 1.45, m: 0.3, proud: 0.12 }); n.box(x, A + 0.4, 2, 0.8, 23.9, 24.8, lime, { plain: true }); n.loft(rect(x, A + 0.2, 1, 0.4), 22.6, rect(x, A + 0.4, 2, 0.8), 23.9, lime, { flags: k.F.PLAIN }); // a corbelled balcony under each
      s.open(x, 37.6, A - 0.25, 1.95, 12.4, tracery, { rise: 1.9, m: 0.26, proud: 0.12 }); // the bells hang behind these
    }
    s.open(0, 42, A + 0.3, 4, 4, clock, { m: 0, proud: 0.1 }); // openwork copper, green with age
    for (const [y, z] of [[35.3, A + 0.3], [51.7, A - 0.1]]) { n.box(0, z - 0.12, 6.2, 0.26, y + 1, y + 1.22, lime, { plain: true }); for (let i = -5; i <= 5; i++) n.box(i * 0.58, z - 0.12, 0.17, 0.2, y, y + 1, lime, { plain: true, top: false }); }
  }
  for (const [x, z] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) f.pinnacle(x * (A - 0.75), z * (A - 0.75), 51.4, 1.35, 7, lime); // the corners' own spirelets

  // the crown: a tall octagon of open lights, and a smaller one inside it, each corner carried up into a finial
  const R1 = 3.72, R2 = 2.75, c1 = Math.cos(Math.PI / 8);
  f.prism(ngon(0, 0, R1 / c1, 8), 51.6, 61.6, lime, { plain: true }); f.prism(ngon(0, 0, R2 / c1, 8), 61.6, 65.2, lime, { plain: true });
  for (const [r, y, o] of [[R1, 53, 0.16], [R1, 61.3, 0.24], [R2, 64.9, 0.2]]) f.near.band(ngon(0, 0, r / c1, 8), y, 0.32, o, lime, { slope: 0.2 });
  for (let i = 0; i < 8; i++) {
    const s = f.at(0, 0, i * 45), v = f.at(0, 0, i * 45 + 22.5);
    s.open(0, 53.8, R1, 1.75, 7, tracery, { rise: 1.6, m: 0.2, proud: 0.08 }); s.near.open(0, 62.2, R2, 1.2, 2.5, tracery, { rise: 0.9, m: 0.14 });
    v.prism(chamfer(0, R1 / c1, 0.8, 0.8, 0.2), 50.5, 61.8, lime, { plain: true, top: false }); v.pinnacle(0, R1 / c1, 61.6, 0.62, 4.4, lime); v.pinnacle(0, R2 / c1, 63.4, 0.56, 5.9, lime, { shaft: 0.36 });
    s.near.pinnacle(0, R2 + 0.05, 65, 0.34, 2.5, lime);
  }
  f.light(0, 0, 0, 13, 72, 0.7); // floodlit
}
