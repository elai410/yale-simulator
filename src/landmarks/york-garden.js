// York Street south of the corner shop, off photographs of August 2024: the building the scan still has here is gone. In its place an open lot
// behind a black fence, the shop's bare grey side wall held by a steel frame, and the narrow shop itself: black below, white above.
// Its name on the awning is left out, and so is what the trees hide: a fifth window at the left of the top floor.
import { rect } from '../landmark-kit.js';
import { pane, rail, slab, stuff } from './arts-parts.js';

export const name = 'York Street: the garden beside 268';
export const cuts = [rect(-249.4, -8.3, 1.2, 1.2)]; // the one tall block over the whole lot

export function build(k) {
  k.home(-243, 0); const f = k.at(-240.5, -6.8, 63.05, 1.88), n = f.near, W = 6.62, OUT = [0, 0, 1], F = k.F, plain = { plain: true };
  const glazed = (c, glass, win = {}) => stuff(k, c, { glass, win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0, ...win } });
  const white = stuff(k, '#e6e4dc'), black = stuff(k, '#2e2d2f'), canvas = stuff(k, '#56555a'), grey = stuff(k, '#8f9194'), steel = stuff(k, '#b9b2a4'), brick = stuff(k, '#96594a', { mat: 'brick' }), light = glazed('#e6e4dc', '#59656f'), dark = glazed('#2e2d2f', '#434c54');

  // ---- the shop's front: a wall of three storeys a hand before the scan's
  { const z = 0.16; f.wall([0, z], [W, z], -1.5, 10.2, white, plain); f.wall([0, -0.3], [0, z], -1.5, 10.2, white, plain); f.wall([W, z], [W, -0.3], -1.5, 10.2, white, plain); slab(f, 0, W, 9.95, 10.4, z, 0.22, white);
    for (const x of [1.73, 2.88, 3.99, 5.15]) pane(n, x, 8.2, z, 0.68, 1.3, light, { cols: 2, rows: 2 });
    slab(f, -0.05, W + 0.1, 7.6, 7.95, z, 0.65, white); slab(f, -0.05, W + 0.1, 6.95, 7.6, z, 0.5, white); slab(f, -0.05, W + 0.1, 4.35, 4.7, z, 0.6, white); // the balcony storey between two white bands
    f.box(3.55, z + 0.24, 4.1, 0.48, 4.7, 6.95, white, plain); pane(f, 3.55, 4.78, z + 0.48, 3.95, 2.1, light, { cols: 7, rows: 3 }); // the wide bay window
    pane(n, 0.75, 4.75, z, 1.15, 2, light, { cols: 2 }); pane(n, 6.1, 4.75, z, 0.72, 2, dark); for (const [a, b] of [[0.05, 1.45], [5.65, 6.6]]) rail(n, [a, 4.7, z + 0.54], [b, 4.7, z + 0.54], black, { h: 0.85, n: 5 });
    slab(f, 0.32, W, -1.5, 4.35, z, 0.06, black); slab(n, 0.35, 4.75, -1.5, 0.45, z + 0.06, 0.1, white); pane(f, 2.55, 0.45, z + 0.08, 4.3, 2.4, dark, { cols: 4 }); pane(n, 5.75, 0.1, z + 0.08, 0.95, 2.2, dark);
    const q = [[0.3, 3.35, z + 0.08], [4.9, 3.35, z + 0.08], [4.9, 2.35, z + 1], [0.3, 2.35, z + 1]]; for (const [g, o] of [[f, [0, 1, 1]], [n, [0, -1, -1]]]) g.face(q.map(([x, y, d]) => [x, y - (o[1] < 0 ? 0.03 : 0), d]), canvas, { flags: F.PLAIN, out: o });
    for (const [x, t] of [[0.3, -1], [4.9, 1]]) n.face([[x, 3.35, z + 0.08], [x, 2.35, z + 1], [x, 2.35, z + 0.08]], canvas, { out: [t, 0, 0] }); }

  // ---- its side toward the lot: bare and grey, a steel frame before it
  { const [ax, az] = [-241.7, -6.4], [bx, bz] = [-249.9, -10.5], L = Math.hypot(bx - ax, bz - az), s = k.at(bx, bz, Math.atan2(bz - az, ax - bx) * 180 / Math.PI, 1.88), m = s.near;
    s.wall([0, 0.12], [L, 0.12], -1.5, [11.55, 10.45], grey, plain); s.wall([L, 0.12], [L, -0.9], -1.5, 10.45, brick, plain);
    for (let i = 0; i < 5; i++) { const x = 0.5 + i * (L - 1) / 4; m.box(x, 1.5, 0.22, 0.22, -0.5, 9, steel, plain); for (const y of [2.4, 5.4, 8.6]) m.box(x, 0.8, 0.14, 1.4, y, y + 0.16, steel, plain); }
    for (const y of [2.4, 5.4, 8.6]) m.box(L / 2, 1.5, L - 0.8, 0.16, y, y + 0.2, steel, plain); }

  // ---- the black fence along the walk, to the bushes before Davenport
  { const L = 15.6, z = 0.05, h = 1.7; f.box(-L / 2, z, L, 0.05, -0.4, h, black, plain); for (let i = 0; i <= 6; i++) n.box(-i * L / 6, z, 0.12, 0.12, -0.4, h + 0.1, black, plain); for (const y of [0.25, h - 0.14]) n.box(-L / 2, z, L, 0.1, y, y + 0.07, black, plain); }
}
