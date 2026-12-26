// Watson Center, 60 Sachem Street (Gordon Bunshaft of Skidmore, Owings & Merrill, 1961, as Yale's computer center; the low wing on the
// court by Edward Larrabee Barnes, 1978): a long box of dark glass and grey-green steel that floats over a bed of ivy, a bridge from the
// sidewalk to its door, and at either end a square pavilion whose pyramid roof has an upright skylight to the street. The scan took the
// trees behind it for a building of four storeys, so all of it is made here, from the scan's heights, aerial photographs and pictures
// of its street side (2012, 2023, 2025); the walls to the court, which none shows, follow the street side or stay plain.
import { offset, rect } from '../landmark-kit.js';
import { place } from './college-parts.js';

export const name = 'Watson Center', replaces = ['w238532528'];
const AT = [303.2, -589, 164.53], here = place(...AT); // +x runs west, +z faces Sachem Street; heights are the map's own
export const cuts = [here(rect(24.2, 7.2, 12, 12.8)), here(rect(16.8, -12.7, 4, 5))]; // the western pavilion and the stair, which the scan counts as Founders Hall
const FLOOR = 1.55, UNDER = 0.75, BAR = [-15.2, 13.45, -10.1, 6.45], BAY = (BAR[1] - BAR[0]) / 19;

export function build(k) {
  k.home(303, -589); const f = k.at(AT[0], AT[1], AT[2], 0), n = f.near, plain = { plain: true }, open = { plain: true, top: false };
  const S = (o, win = { type: 'none' }) => k.style('glassy', { ground: 'same', parapet: 0, mat: 'plain', ...o, win }), flat = (wall, o) => S({ wall, trim: wall, roof: wall, ...o });
  const steel = flat('#505d59', { roof: '#a59f91' }), edge = flat('#7f8f8b'), black = flat('#343d3b'), cabinet = flat('#a3b1a8'), dark = flat('#262b2c'), rail = flat('#34393a'), stone = flat('#b7afa1'), deck = flat('#bcb7ac'), planted = flat('#505d59', { roof: '#7c8a50' }), low = flat('#b3aa9a', { roof: '#7c8a50' }), metal = flat('#6b7d79', { roofMat: 'metal' }), box = flat('#c9ccc2'), blue = flat('#2f5f9e');
  const glazed = (sp, h, seam) => S({ glass: seam ? '#0c0b0a' : '#12110f', wall: '#505d59', trim: seam ? '#39423f' : '#7f8c8b', floorH: 9 }, { type: 'ribbon', w: sp - 0.3, h: h - 0.02, sp, sill: 0.02 }); // (a sill of nothing would leave the glass out)
  const R = ([x0, x1, z0, z1]) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

  // one wall of glass from a to b (left to right from outside), a mullion between bays and on both ends; near by the mullions stand out (seam: sheets butted together, no mullions). bar: a rail across, so high over the floor
  const glass = (a, b, bays, y0, y1, { bar = 0, seam = false } = {}) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), sp = L / bays, s = glazed(sp, y1 - y0, seam), q = g.part, N = g.dir([0, 0, 1]); q.face(N[0], N[1], N[2], s, 0, 0, 0);
    const v = (x, y) => { const P = g.pt([x, y, 0]); return q.v(P[0], P[1], P[2], L - x + sp / 2, y - y0, y1 - y0 + 1, L + sp); }, a0 = v(0, y0), b0 = v(L, y0), a1 = v(0, y1), b1 = v(L, y1); q.facing(b0, a0, a1); q.facing(b0, a1, b1);
    if (!seam) for (let i = 0; i <= bays; i++) g.near.box(Math.min(Math.max(i * sp, 0.05), L - 0.05), 0.05, 0.09, 0.1, y0, y1, edge, { ...open, sides: j => j === 2 ? false : null });
    if (bar) g.near.box(L / 2, 0.03, L, 0.06, y0 + bar, y0 + bar + 0.08, edge, { ...plain, sides: j => j ? false : null });
  };
  // a storey between two bands of steel over a dark foot set far back. walls: [from corner, to corner, bays, bar]
  const storey = (r, top, fascia, walls, roof, s = steel, seam = false) => {
    f.prism(offset(r, 0.1), UNDER, FLOOR, s, plain); f.prism(offset(r, -1.5), -1.5, UNDER, dark, open); f.prism(offset(r, 0.1), top - fascia, top, roof, plain); n.band(offset(r, 0.1), top - 0.09, 0.09, 0.05, edge);
    for (const [a, b, bays, bar] of walls) glass(a, b, bays, FLOOR, top - fascia, { bar, seam });
  };

  // --- the long box: nineteen bays to the street and to the court, the door in the tenth from the west
  const [X0, X1, Z0, Z1] = BAR;
  storey(R(BAR), 5.2, 0.65, [[[X0, Z1], [X1, Z1], 19], [[X1, Z0], [X0, Z0], 19], [[X1, Z1], [X1, 1.4], 3, 0.62], [[X0, 1.9], [X0, Z1], 3, 0.62]], steel);
  { const x = X1 - 9.5 * BAY, g = n.at(x, Z1 + 0.04); g.box(0, 0.03, BAY, 0.1, FLOOR + 2.15, FLOOR + 2.27, edge, plain); g.box(0, 0.03, 0.08, 0.08, FLOOR, FLOOR + 2.15, edge, open); for (const t of [-1, 1]) g.box(t * 0.14, 0.1, 0.04, 0.05, FLOOR + 0.75, FLOOR + 1.35, box, plain); g.box(BAY, 0.05, 0.42, 0.05, FLOOR + 1.1, FLOOR + 1.75, blue, plain); }
  for (const [x, z, w, d, h] of [[-0.7, -0.7, 1, 1, 0.45], [-5.3, 0.3, 0.9, 0.9, 0.45], [-2.1, -5, 1.2, 2, 0.8]]) f.box(x, z, w, d, 5.2, 5.2 + h, box, plain); // on its roof

  // --- the links, set back, with planting on their roofs
  for (const [x0, x1, z0, z1, a, b] of [[X1, 18.9, Z0, 1.4, X1, 18.9], [-20.3, X0, Z0, 1.9, -20.3, X0]]) storey(R([x0, x1, z0, z1]), 4.9, 0.55, [[[a, z1], [b, z1], 2, 0.62], [[b, z0], [a, z0], 2, 0.62], ...(x0 > 0 ? [[[x1, z1], [x1, z0], 4, 0.62]] : [[[x0, z0], [x0, z1], 4, 0.62]])], planted);

  // --- the pavilions, darker, their glass in broad sheets without mullions; the roof runs up to a short ridge and is cut off upright towards the street, in glass
  for (const [x, z] of [[24.1, 7.55], [-25.7, 7.75]]) {
    const g = f.at(x, z), h = 5.35, r = rect(x, z, h * 2 - 0.2, h * 2 - 0.2), Y = 4.85, T = 10.3, B = 7.3, w = 2.92, zs = 2.95, zr = -0.25, c = offset(r, 0.1), P = f.k.F.ROOF;
    storey(r, Y, 0.6, c.map((p, i) => { const q = offset(r, 0)[i], e = offset(r, 0)[(i + 1) % 4]; return [q, e, 4]; }), black, black, true);
    g.face([[-h, Y, -h], [h, Y, -h], [0, T, zr]], metal, { flags: P, out: [0, 1, -1] }); for (const t of [-1, 1]) g.face([[t * h, Y, -h], [t * h, Y, h], [t * w, B, zs], [0, T, zs], [0, T, zr]], metal, { flags: P, out: [t, 1, 0] });
    g.face([[-h, Y, h], [h, Y, h], [w, B, zs], [-w, B, zs]], metal, { flags: P, out: [0, 1, 1] }); g.face([[-w, B, zs], [w, B, zs], [0, T, zs]], dark, { out: [0, 0, 1] });
    for (const u of [-1.46, 0, 1.46]) g.near.box(u, zs + 0.03, 0.07, 0.06, B, T - Math.abs(u) * (T - B) / w - 0.04, edge, open);
  }

  // --- before it: ivy, the bridge, and along the sidewalk a curb with a rail that turns in along the bridge
  const walk = x => 1.5 - x * 0.02, ZW = 14.45, BR = [-3.4, 1.35]; // the sidewalk climbs to the east
  f.pave([[-20.2, -1], [-20.2, ZW], [18.6, ZW], [18.6, -1]], '#527a44');
  for (const [a, b] of [[-10.9, 2.2], [-32.1, -15.8]]) f.pave([[-20.9, a], [-20.9, b], [-30.2, b], [-30.2, a]], '#74a04f'); // the lawn on the east, which the survey counts as paved, being under its building
  f.box((BR[0] + BR[1]) / 2, (Z1 + ZW + 0.3) / 2, BR[1] - BR[0], ZW + 0.3 - Z1, 1.24, FLOOR, steel, plain);
  { const zy = [[Z1, FLOOR + 0.03], [ZW + 0.3, FLOOR + 0.2], [ZW + 1.5, FLOOR - 0.1]]; // its deck climbs a little, clear of the old drive in the ground, and runs out on the sidewalk
    for (let i = 0; i < 2; i++) { const [[za, ya], [zb, yb]] = [zy[i], zy[i + 1]]; f.face([[BR[0], ya, za], [BR[1], ya, za], [BR[1], yb, zb], [BR[0], yb, zb]], deck, { out: [0, 1, 0] }); for (const [x, t] of [[BR[0], -1], [BR[1], 1]]) f.face([[x, 1.24, za], [x, 1.24, zb], [x, yb, zb], [x, ya, za]], steel, { out: [t, 0, 0] }); } }
  f.near.box((BR[0] + BR[1]) / 2, 10.4, 0.4, 0.4, -0.5, 1.24, stone, open);
  const railing = (a, b, ya, yb) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 1.75)), g = n.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), y = x => ya + (yb - ya) * x / L;
    for (let i = 0; i <= m; i++) g.box(L * i / m, 0, 0.055, 0.055, y(L * i / m), y(L * i / m) + 0.93, rail, open);
    for (const u of [0.45, 0.9]) { for (const t of [-1, 1]) g.face([[0, ya + u, t * 0.03], [L, yb + u, t * 0.03], [L, yb + u + 0.06, t * 0.03], [0, ya + u + 0.06, t * 0.03]], rail, { out: [0, 0, t] }); g.face([[0, ya + u + 0.06, -0.03], [L, yb + u + 0.06, -0.03], [L, yb + u + 0.06, 0.03], [0, ya + u + 0.06, 0.03]], rail, { out: [0, 1, 0] }); } };
  for (const [a, b] of [[-20.1, BR[0]], [BR[1], 18.5]]) { const y = x => walk(x) + 0.13, z = ZW;
    for (const t of [-1, 1]) f.face([[a, -0.6, z + t * 0.22], [b, -0.6, z + t * 0.22], [b, y(b), z + t * 0.22], [a, y(a), z + t * 0.22]], stone, { out: [0, 0, t] }); f.face([[a, y(a), z - 0.22], [b, y(b), z - 0.22], [b, y(b), z + 0.22], [a, y(a), z + 0.22]], stone, { out: [0, 1, 0] });
    railing([a, z], [b, z], y(a), y(b)); }
  for (const x of BR) railing([x, Z1 + 0.2], [x, ZW], FLOOR, FLOOR + 0.17);
  f.box(-12, 11.3, 1.9, 1.3, -0.3, 1.45, cabinet, plain); f.box(-16.7, 10.4, 1, 0.9, -0.3, 1.2, cabinet, plain); // two cabinets in the ivy

  // --- the court: the low wing, dug in, its planted roof level with the lawn behind it, and a stair at either end of the terrace
  const wing = [[-15.6, -15.6], [-15.6, -42.8], [-30, -42.8], [-30, -32.3], [-20.8, -32.3], [-20.8, -15.6]];
  f.prism(wing, -0.6, 4.75, low, plain); n.band(wing, 4.5, 0.27, 0.06, stone);
  for (const [x, z, turn, w, y, N] of [[13.3, -13.1, -90, 3.8, 4.85, 22], [-15.2, -13.1, 90, 4, 4.3, 19]]) { // up to Founders Hall's terrace, and up to the lawn on the east
    const g = f.at(x, z, turn), rise = (y - 0.85) / N, run = 0.27; g.at(0, -N * run, 0, 0.85).steps(0, 0, w, N, deck, { rise, run }); g.box(0, -N * run - 2, w, 4, 2, y, deck, plain); }
}
