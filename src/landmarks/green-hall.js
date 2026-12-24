// Chapel Street west of York: Green Hall, the School of Art (Louis Kahn and Jacob Weinstein's Jewish Community Center of 1954, made over in 2000):
// grey metal piers, sheets of glass and slabs of veined marble over a broad stair; and the Blackman Building, 1883, red brick with white bays.
import { offset } from '../landmark-kit.js';
import { ledge, pane, rail, slab, stuff, text } from './arts-parts.js';

export const name = 'Green Hall';
const flat = { base: null, cornice: null, crenel: 0, door: 0, eave: 0, parapet: 0.3 };
export const styles = {
  w224973110: ['brownBrick', { ...flat, wall: '#8d6252', trim: '#8a857b', win: { type: 'punched', w: 1.5, h: 1.7, sp: 4.2, sill: 1.1 }, floorH: 4.4 }],
  w224973084: ['brownBrick', { ...flat, parapet: 0.4, wall: '#a65a43', trim: '#a39178', glass: '#3f454e', win: { type: 'sash', w: 1.1, h: 2.05, sp: 2.5, sill: 0.75 }, floorH: 3.35, first: 4.1, ground: 'storefront', cornice: { h: 0.7, col: '#e3ddcf' } }],
};

export function build(k) {
  k.home(-460, 215);
  const F = k.F, TR = { flags: F.TRIM }, G = k.at(-460.1, 211.71, 160.15, 0.7), n = G.near; // the front on Chapel Street, +x to the west
  const marble = stuff(k, '#d3d1cb'), vein = stuff(k, '#b3b2b0'), pier = stuff(k, '#85806f'), metal = stuff(k, '#b4b7b6'), zinc = stuff(k, '#8d9593'), granite = stuff(k, '#a3a19c'), brick = stuff(k, '#93604f', { mat: 'brick' }), lime = stuff(k, '#cfc6b2'), ink = stuff(k, '#4b4c4d'), letter = stuff(k, '#eceae2');
  const glass = stuff(k, '#85806f', { glass: '#46525a', win: { type: 'ribbon' } }), W = 14.45, N = 11, w = 2 * W / N, FL = 2.1;

  // ---- the front: eleven bays of glass, marble, glass
  slab(G, -W - 0.05, W + 0.05, -1.5, 9.5, 0, 0.25, marble); ledge(G, -W - 0.4, W + 0.4, 9.45, 9.95, 0, 0.75, metal, TR);
  for (let i = 0; i <= N; i++) slab(G, -W + i * w - 0.17, -W + i * w + 0.17, -0.6, 9.5, 0.25, 0.28, pier, TR);
  for (let i = 0; i < N; i++) { const x = -W + (i + 0.5) * w, a = w / 2 - 0.17; pane(G, x, FL, 0.25, 2 * a, 3.3, glass, { cols: 2, rows: 2 }); pane(G, x - a + 0.42, 7.05, 0.25, 0.84, 2.36, glass, { cols: 1, rows: 3 }); pane(G, x + 0.42, 7.05, 0.25, 2 * a - 0.84, 2.36, glass);
    for (let j = 0; j < 4; j++) { const u = x - a + 2 * a * (j + 0.3 + 0.4 * ((i * 7 + j * 5) % 9) / 9) / 4, d = 0.1 * ((i * 5 + j * 3) % 7 / 3 - 1), b = 0.02 + 0.02 * ((i + j) % 3); n.face([[u - b, 5.46, 0.31], [u + b, 5.46, 0.31], [u + d + b, 7.02, 0.31], [u + d - b, 7.02, 0.31]], vein, { ...TR, out: [0, 0, 1] }); } }
  // the way in, in the third bay from the end, with the names on the glass
  const D = -W + 8.5 * w; for (const t of [-1, 1]) { const x = D + t * 0.52; slab(n, x - 0.5, x + 0.5, FL, FL + 2.42, 0.3, 0.1, metal, TR); pane(n, x, FL + 0.12, 0.4, 0.8, 2.18, glass); slab(n, x - t * 0.3 - 0.03, x - t * 0.3 + 0.03, FL + 0.85, FL + 1.45, 0.45, 0.08, metal, TR); }
  text(n, 'YALE SCHOOL OF ART', D, 4.86, 0.36, 0.14, letter, { center: true, bold: 0.13 }); text(n, '11SG CHAPEL', D - w, 4.86, 0.36, 0.14, letter, { center: true, bold: 0.13 }); text(n, 'ISEMAN THEATER', D - 2 * w, 4.86, 0.36, 0.14, letter, { center: true, bold: 0.13 }); // (S and G do for 5 and 6)

  // ---- the stair: twelve steps of granite and three galvanised rails
  const X = 6.6, H = 3.7; G.box(X, 2.05, 2 * H, 3.6, -1.5, FL, granite, { plain: true, sides: i => i === 2 ? false : null }); G.at(X, 3.85, 0, 0.06).steps(0, 0, 2 * H, 12, granite, { rise: 0.17, run: 0.3 });
  const panel = (a, b, y0 = 0.14, y1 = 0.92, s = zinc) => { for (const t of [-1, 1]) { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), o = [(b[2] - a[2]) / L * 0.03 * t, -(b[0] - a[0]) / L * 0.03 * t], p = (q, y) => [q[0] + o[0], q[1] + y, q[2] + o[1]]; n.face([p(a, y0), p(b, y0), p(b, y1), p(a, y1)], s, { ...TR, out: [o[0], 0, o[1]] }); } };
  for (const x of [X - H + 0.15, X, X + H - 0.15]) { const a = [x, FL, 3.7], b = [x, 0.06, 7.45]; panel(a, b, 0.16, 0.8); rail(n, a, b, metal, { h: 0.95, t: 0.07, n: 4 }); }
  // ---- the ramp beside it, there and back behind galvanised panels, and the brick wall with the school's name
  const ramp = (x0, y0, x1, y1, z, d) => { const q = (x, y, v) => [x, y, v], a = Math.min(z, z + d), b = Math.max(z, z + d); G.face([q(x0, y0, a), q(x1, y1, a), q(x1, y1, b), q(x0, y0, b)], granite, { out: [0, 1, 0] }); G.face([q(x0, -1.5, b), q(x1, -1.5, b), q(x1, y1, b), q(x0, y0, b)], marble, { out: [0, 0, 1] }); panel(q(x0, y0, b - 0.06), q(x1, y1, b - 0.06), 0.08, 0.98); rail(n, q(x0, y0, b - 0.06), q(x1, y1, b - 0.06), metal, { h: 1, t: 0.06, n: 7 }); };
  ramp(2.9, FL, -11.4, 1.2, 0.55, 1.75); ramp(1.4, 0.25, -11.4, 1.2, 2.6, 1.75); G.box(-12.5, 2.45, 2.2, 3.8, -1.5, 1.2, granite, { plain: true }); panel([-13.55, 1.2, 0.6], [-13.55, 1.2, 4.3], 0.08, 0.98); panel([-13.55, 1.2, 4.3], [-11.4, 1.2, 4.3], 0.08, 0.98); rail(n, [-13.55, 1.2, 0.6], [-13.55, 1.2, 4.3], metal, { h: 1, t: 0.06, n: 2 }); rail(n, [-13.55, 1.2, 4.3], [-11.4, 1.2, 4.3], metal, { h: 1, t: 0.06, n: 1 });
  G.box(-3.1, 6.2, 10.6, 0.4, -1.5, 1.42, brick, { plain: true, roof: lime }); slab(G, -8.4, 2.2, 0.82, 1.24, 6.4, 0.07, lime, TR); text(n, 'SCHOOL OF ART', -3.1, 0.92, 6.5, 0.22, ink, { center: true });
  G.box(12.45, 1.1, 4.2, 1.6, -1.5, 1.9, brick, { plain: true, roof: lime, sides: i => i === 2 ? false : null });

  // ==== the Blackman Building at the corner of York: white bays with dark sashes, stone lines, and a dark green shopfront along both streets
  k.home(-384, 236);
  const Q = k.at(-383.92, 235.31, -20.3, 1.4), white = stuff(k, '#e3ddcf'), green = stuff(k, '#36423e'), sash = stuff(k, '#3f4247', { glass: '#454c57', win: { type: 'sash' } }), stone = stuff(k, '#a39178');
  const parts = [[11.06, -9.24, -3.16], [10.12, -3.11, 2.95], [9.23, 2.93, 5.97], [8.02, 5.98, 11.45]]; // York Street steps back as it goes: [x, from, to]
  for (const [x, z0, z1] of parts) { const g = Q.at(x, (z0 + z1) / 2, 90), h = (z1 - z0) / 2; ledge(g, -h, h, 3.62, 4.05, 0, 0.34, green, TR); ledge(g, -h, h, 4.05, 4.25, 0, 0.5, green, TR); slab(g, -h, h, 10.45, 10.62, 0, 0.08, stone, TR); ledge(g, -h, h, 13.72, 14.25, 0, 0.4, white, TR); }
  { const g = Q.at(3.45, -9.23, 180), h = 7.6; ledge(g, -h, h, 3.62, 4.05, 0, 0.34, green, TR); ledge(g, -h, h, 4.05, 4.25, 0, 0.5, green, TR); slab(g, -h, h, 10.45, 10.62, 0, 0.08, stone, TR); ledge(g, -h, h, 13.72, 14.25, 0, 0.4, white, TR); }
  for (const [x, z] of [[10.12, 1.48], [8.02, 9.4]]) { // a bay of three storeys, with a dentilled lip over each
    const g = Q.at(x, z, 90), a = 1.42, c = 0.6, d = 0.86, R = [[-a, 0], [-a + c, d], [a - c, d], [a, 0]], q = R.concat([]); g.prism(q, 4.25, 13.7, white, { plain: true, top: false, sides: i => i === 3 ? false : null }); g.cap(q, 4.25, white, { up: false });
    for (let i = 0; i < 3; i++) { const y = 4.25 + i * 3.15; g.near.band(q, y, 0.16, 0.1, white); g.near.band(q, y + 2.72, 0.3, 0.12, white); g.open(0, y + 0.72, d, 1.2, 1.92, sash, { m: 0.07 }); for (const t of [-1, 1]) g.open(t * (a - c / 2), y + 0.72, d / 2, 0.62, 1.92, sash, { m: 0.07, turn: t * Math.atan2(d, c) * 180 / Math.PI }); }
    g.prism(offset(q, 0.2), 13.68, 14.3, white, { ...TR });
  }
}
