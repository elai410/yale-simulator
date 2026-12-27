// Saybrook's two gates on Elm Street, off the restoring architects' photographs (cwarchitectsllc.com, "Yale Saybrook Gates"): the West Gate
// from the street, the East Gate from inside. Sizes are read off the pictures against the width of the opening.
import { headAt, ngon } from '../landmark-kit.js';
import { archRing, block, onLand, portal } from './college-parts.js';
import { ring, stroke } from './carving.js';

const mats = k => { const m = (wall, o) => k.style('limestone', { wall, mat: 'plain', trim: wall, roof: wall, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' }, ...o }); return { oak: m('#6b412f'), strap: m('#4a4541'), bronze: m('#7d6c58'), gilt: m('#c9a24e'), dark: m('#23262a') }; };

// The West Gate: a round arch, a plain stone disc in either corner, dark oak leaves barred with iron and bound with iron straps, a band of
// grapes, ring handles, and the college's name over them. The leaves stand open, so that you can walk in.
export function westGate(f, x, z, turn, lime) {
  const q = onLand(f, x, z, turn), k = f.k, n = q.near, { oak, strap, bronze, gilt } = mats(k), PL = k.F.PLAIN, R = 1, SP = 2.4, ZT = -0.12;
  portal(q, 2 * R, SP, R, lime, { W: 3.9, H: 4.3, orders: 2, step: 0.1, arms: 0, gates: false });
  q.arches([-1.34, 0.02], [1.34, 0.02], -1, 3.5, lime, { w: 2 * R, spring: SP + 1, rise: R, depth: 0.05 }); // (the passage behind is wider than the arch)
  for (const t of [-1, 1]) { n.face(ngon(t * 1.1, 3.52, 0.2, 16).map(([a, b]) => [a, b, 0.5]), lime, { flags: PL, out: [0, 0, 1] }); archRing(n, t * 1.1, 0.48, 0.4, 3.52, 3.52, 0.2, 0.04, 0.06, lime, { jambs: false }); }
  // over the leaves: a fixed head of oak with three straps and the name
  const Y0 = 2.65, head = [[-R, Y0], [R, Y0], ...Array.from({ length: 13 }, (_, i) => { const a = Math.asin(0.25) + i / 12 * (Math.PI - 2 * Math.asin(0.25)); return [Math.cos(a) * R, SP + Math.sin(a) * R]; })];
  for (const s of [-1, 1]) q.face(head.map(([a, b]) => [a, b, ZT + s * 0.035]), oak, { flags: PL, out: [0, 0, s] });
  for (const [a, b] of [[2.67, 2.82], [2.89, 2.98], [3.08, 3.15]]) block(n, 0, ZT, 2 * Math.sqrt(R * R - (b - SP) ** 2) - 0.02, 0.1, a, b, strap, 'fbu');
  block(n, 0, ZT + 0.05, 0.47, 0.06, 2.69, 3.26, strap, 'flrtu');
  // the leaves, each 0.99 m wide: u runs from the hinge
  for (const t of [-1, 1]) {
    const g = n.at(t * R, ZT, -t * 72), bar = (u0, u1, y0, y1, d, s, sides = 'fbtu') => block(g, -t * (u0 + u1) / 2, 0, u1 - u0, d, y0, y1, s, sides);
    bar(0, 0.99, 0.02, 0.56, 0.06, oak, 'fblr'); bar(0, 0.2, 0.56, 2.63, 0.06, oak, 'fblr'); bar(0.81, 0.99, 0.56, 2.63, 0.06, oak, 'fblr'); bar(0.2, 0.81, 2.48, 2.63, 0.06, oak, 'fbtu');
    for (const u of [0.355, 0.505, 0.655]) bar(u - 0.013, u + 0.013, 0.56, 2.48, 0.026, bronze, 'fblr');
    for (const [a, b] of [[0.02, 0.19], [0.29, 0.38], [0.45, 0.55], [0.79, 0.91], [1.26, 1.36], [1.36, 1.54], [1.54, 1.66], [1.9, 2.02], [2.27, 2.38], [2.5, 2.59]]) { bar(0, 0.99, a, b, a === 1.36 ? 0.075 : 0.1, strap); if (a !== 1.36) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.face([[-1, 0], [0, -1], [1, 0], [0, 1]].map(([p, r]) => [-t * (0.1 + i * 0.198) + p * 0.022, (a + b) / 2 + r * 0.022, s * 0.054]), bronze, { flags: PL, out: [0, 0, s] }); }
    for (const s of [-1, 1]) { stroke(g, Array.from({ length: 17 }, (_, i) => [-t * (0.06 + i * 0.0545), 1.45 + Math.sin(i * Math.PI / 4) * 0.045]), s * 0.045, 0.02, bronze, true); for (let i = 0; i < 4; i++) g.face(ngon(-t * (0.17 + i * 0.218), 1.45 + (i % 2 ? 0.02 : -0.02), 0.04, 6).map(([a, b]) => [a, b, s * 0.047]), bronze, { flags: PL, out: [0, 0, s] }); stroke(g, ring(-t * 0.74, 1.2, 0.1, 10), s * 0.075, 0.035, strap, true); }
  }
}

// The East Gate stays shut: an oak grid, two square holes wide a leaf, an iron bar up the middle of each, one broad iron band.
export function eastGate(f, x, z, turn, lime, door) {
  const q = onLand(f, x, z, turn), n = q.near, k = f.k, { strap, bronze, dark } = mats(k), w = 2.1, SP = 1.95, R = 1.3, PL = { flags: k.F.PLAIN, out: [0, 0, 1] };
  portal(q, w, SP, R, lime, { gates: false, W: 4.3, H: 3.9 }); n.open(0, 0, 0.02, w + 0.06, SP + R + 0.03, door, { rise: R + 0.03, m: 0, proud: 0.03 });
  const hole = (a, b, c, d, z, s) => n.face([[a, c, z], [b, c, z], [b, d, z], [a, d, z]], s, PL);
  hole(-0.012, 0.012, 0, SP + R, 0.062, dark);
  for (const t of [-1, 1]) for (const c of [0.329, 0.711]) { const u = t * (1.05 - c); // the two columns of a leaf, from the hinge
    for (const y of [0.08, 0.456, ...Array.from({ length: 4 }, (_, i) => 0.99 + i * 0.378)]) { if (y + 0.33 > SP + headAt(Math.abs(u) + 0.14, w / 2, R)) continue; hole(u - 0.138, u + 0.138, y, y + 0.274, 0.06, dark); hole(u - 0.016, u + 0.016, y, y + 0.274, 0.066, strap); }
    stroke(n, ring(t * 0.53, 1.17, 0.1, 10), 0.09, 0.03, strap); }
  for (const t of [-1, 1]) { block(n, t * 0.53, 0.07, 1.02, 0.03, 0.745, 0.955, strap, 'ftu'); for (const u of [0.12, 0.53, 0.94]) stroke(n, [[t * u - 0.05, 0.85], [t * u + 0.05, 0.85]], 0.088, 0.018, bronze); }
}
