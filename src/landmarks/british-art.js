// The Yale Center for British Art, Louis Kahn's last building (1974), across Chapel Street from his first. A crisp concrete frame of
// ten bays by six, filled flush with sheets of dull pewter steel and with panes of glass that keep their own rhythm; shops at its
// foot, a dark open porch at the corner of Chapel and High, and a roof that is nothing but skylights.
import { rect } from '../landmark-kit.js';
import { ledge, pane, slab, stuff, text } from './arts-parts.js';

export const name = 'Yale Center for British Art';
export const replaces = ['w139753883', 'm4895']; // (the second is the strip along its south wall that the map leaves out)

const HX = 30.8, HZ = 18.65, COL = 0.6, IN = -0.1; // half its length and depth, the columns, and how far the filling sits behind the frame
const FLOORS = [[4.2, 7.5], [7.84, 11.1], [11.44, 14.7]], WIDE = [0.48, 0.42, 0.36]; // the three gallery storeys; the columns get slimmer as they rise
// What fills each bay, seen from outside, left half and right half, top storey first. Glass: F the whole height, U all but the lowest
// sheet, V two thirds, T a strip at the top; narrow, beside the column: c clear, n; | a slit in the middle. G, H, n: with their oak shutters closed.
const SIDES = {
  chapel: ['F. .. .. .. .F U. .U U. .U U.', 'F. VV VV .F F. TT TT TT .. ..', 'G. .G G. .. .n nn nn nc nH nH', 'oodsdssdsd'],
  high: ['.. .. .F F. .. ..', '.. .. .F F. .. ..', '.. .. .U U. .. ..', 'ppsdoo'],
  south: ['.. .. .U U. .. .. .U U. .c ..', '.. .. .. TT TT .. .. .. .. ..', '.. .U U. .. .U U. .. .U VV ..', 'pprrrrrrpp'],
  court: ['.. .. cc cc .. ..', '.| .| TT TT TT ..', '.n c. nn nn nn ..', 'spppppp'],
};
const TONES = ['aba', 'bac', 'abc', 'bab', 'cab', 'aca', 'bcb']; // the sheets of a bay from the bottom up: no two neighbours the same grey

export function build(k) {
  k.home(-291, 290);
  const f = k.at(-291.05, 289.73, 151.42, 1.1), F = k.F, W = HX * 2, D = HZ * 2; // +z: Chapel Street, -x: High Street, +x: the sunken court
  const conc = stuff(k, '#b2ab9f'), dim = stuff(k, '#7b746c'), dark = stuff(k, '#3d3b3b'), skirt = stuff(k, '#989fa3', { roofMat: 'metal' }), roof = stuff(k, '#a5a9a8'), sky = stuff(k, '#c2c9cb'), floor = stuff(k, '#968b7e');
  const steel = { a: stuff(k, '#696565'), b: stuff(k, '#767170'), c: stuff(k, '#86817d') };
  const clear = stuff(k, '#35373a', { glass: '#a9b9bb', win: { type: 'ribbon' } }), oak = stuff(k, '#7d6a45', { glass: '#d0b272', win: { type: 'ribbon' } }), shop = stuff(k, '#35373a', { glass: '#8e9896', win: { type: 'ribbon' } }), white = stuff(k, '#e6e0d3');

  // Sheets of steel one above the other, a dark joint beside them.
  const sheets = (g, x0, x1, y0, y1, n, T) => { for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n; g.face([[x0, a, IN], [x1, a, IN], [x1, b, IN], [x0, b, IN]], steel[T[i % 3]], { out: [0, 0, 1] }); } };
  const glass = (g, x0, x1, y0, y1, s, cols = 1) => pane(g, (x0 + x1) / 2, y0, IN - 0.05, x1 - x0, y1 - y0, s, { cols });
  // Half a bay, x0..x1, filled as its letter says; t: on which side of it the column stands (-1 left, 1 right).
  const half = (g, x0, x1, y0, y1, c, t, T) => { const H = y1 - y0, at = q => y0 + H * q, m = 1.25, [a, b] = t < 0 ? [x0, x0 + m] : [x1 - m, x1];
    if (c === '.') return sheets(g, x0, x1, y0, y1, 3, T);
    if (c === 'F' || c === 'G') { const s = c === 'G' ? oak : clear, n = c === 'G' ? 3 : 1; glass(g, x0, x1, y0, at(0.25), s, n); return glass(g, x0, x1, at(0.28), y1, s, n); }
    if ('UVTH'.includes(c)) { const q = { U: 0.27, V: 0.37, T: 0.62, H: 0.27 }[c]; sheets(g, x0, x1, y0, at(q) - 0.02, c === 'T' ? 2 : 1, T); return glass(g, x0, x1, at(q) + 0.02, y1, c === 'H' ? oak : clear, c === 'H' ? 3 : 1); }
    if (c === '|') { glass(g, x0, x0 + 0.5, y0, y1, clear); return sheets(g, x0 + 0.54, x1, y0, y1, 3, T); }
    glass(g, a, b, at(0.27), y1, c === 'n' ? oak : clear); sheets(g, a, b, y0, at(0.27) - 0.04, 1, T); sheets(g, t < 0 ? b + 0.04 : x0, t < 0 ? x1 : a - 0.04, y0, y1, 3, T); };

  // One side of the building: n bays along g, which faces +z.
  const side = (key, g, n, L, { deep = true, foot = -1.5 } = {}) => {
    const P = (L - COL) / n, X = i => -L / 2 + COL / 2 + i * P, [top, mid, low, ground] = SIDES[key], rows = [low, mid, top].map(r => r.split(' ')), beam = deep ? 3 : 3.86;
    g.face([[-L / 2 + 0.3, beam, -0.24], [L / 2 - 0.3, beam, -0.24], [L / 2 - 0.3, 15, -0.24], [-L / 2 + 0.3, 15, -0.24]], dark, { out: [0, 0, 1] }); // the dark behind the joints
    for (let i = 0; i <= n; i++) FLOORS.forEach(([, y1], s) => { const w = WIDE[s] / 2, e = i === 0 ? -1 : i === n ? 1 : 0, x = X(i), a = e < 0 ? -L / 2 : x - w, b = e > 0 ? L / 2 : x + w; // the columns (at a corner each side makes its own face)
      g.box((a + b) / 2, -0.12, b - a, 0.24, s ? FLOORS[s - 1][1] : beam, y1 + (s < 2 ? 0 : 0.08), conc, { plain: true, top: false, sides: j => j === 2 || (j === 3 && e < 0) || (j === 1 && e > 0) ? false : null }); });
    ledge(g, -L / 2 + 0.05, L / 2 - 0.05, beam, 4.2, deep ? -0.82 : -0.24, deep ? 0.78 : 0.2, conc); for (const y of [7.5, 11.1, 14.7]) ledge(g, -L / 2 + 0.05, L / 2 - 0.05, y, y + 0.34, -0.24, 0.2, y > 14 ? dark : conc); // the beams
    for (let i = 0; i < n; i++) FLOORS.forEach(([y0, y1], s) => { const w = WIDE[s] / 2 + 0.05, x0 = i ? X(i) + w : -L / 2 + WIDE[s] + 0.05, x1 = i < n - 1 ? X(i + 1) - w : L / 2 - WIDE[s] - 0.05, m = (X(i) + X(i + 1)) / 2, c = rows[s][i], T = TONES[(i * 5 + s * 3 + L * 7 | 0) % 7];
      half(g, x0, m - 0.03, y0 + 0.12, y1 - 0.04, c[0], -1, T); half(g, m + 0.03, x1, y0 + 0.12, y1 - 0.04, c[1], 1, T); ledge(g.near, x0, x1, y0, y0 + 0.11, -0.24, 0.32, dark, { flags: F.TRIM }); }); // the lip that throws the rain clear of the beam
    // the ground floor: o the open porch, s a shop window and d one with a door, p steel, r steel with a strip of windows
    for (let i = 0; i < n; i++) { const x0 = X(i) + COL / 2 + 0.04, x1 = X(i + 1) - COL / 2 - 0.04, m = (x0 + x1) / 2, c = ground[i], Z = deep ? -0.86 : -0.2;
      if (c === 'p' || c === 'r') { const t = beam - 0.04; g.face([[x0 - 0.1, foot, -0.24], [x1 + 0.1, foot, -0.24], [x1 + 0.1, beam, -0.24], [x0 - 0.1, beam, -0.24]], dark, { out: [0, 0, 1] }); slab(g, x0 - 0.05, x1 + 0.05, foot, 0.2, -0.24, 0.17, conc);
        for (const [a, b] of [[x0, m - 0.02], [m + 0.02, x1]]) { sheets(g, a, b, 0.24, c === 'r' ? 1.86 : t, c === 'r' ? 2 : 3, TONES[i % 7]); if (c === 'r') glass(g, a, b, 1.9, t, clear); } }
      if (c === 's' || c === 'd') { const d = c === 'd' ? 1.15 : 0, a = X(i) + 0.1, b = X(i + 1) - 0.1; g.face([[X(i), -0.6, Z], [X(i + 1), -0.6, Z], [X(i + 1), beam + 0.05, Z], [X(i), beam + 0.05, Z]], dark, { out: [0, 0, 1] });
        pane(g, (a + d + b) / 2, 0.55, Z, b - a - d, 2, shop, { cols: d ? 2 : 3 }); if (d) { pane(g, a + 0.62, 0.14, Z, 1, 2.41, shop); g.near.box(a + 1, Z + 0.11, 0.04, 0.1, 0.95, 1.35, white, { flags: F.TRIM }); } } }
    return X;
  };
  const chapel = f.at(0, HZ), high = f.at(-HX, 0, 270), court = f.at(HX, 0, 90), X = side('chapel', chapel, 10, W); side('high', high, 6, D); side('south', f.at(0, -HZ, 180), 10, W); side('court', court, 6, D, { deep: false, foot: -5.2 });
  const px = i => X(i), pz = i => HZ - COL / 2 - i * (D - COL) / 6; // the grid of columns, counted from the corner of Chapel and High
  for (let i = 0; i <= 10; i++) for (const z of [pz(0), pz(6)]) f.box(px(i), z, COL, COL, i === 10 ? -5.2 : -1.5, 3.9, conc, { plain: true, top: false });
  for (let j = 1; j < 6; j++) for (const x of [px(0), px(10)]) f.box(x, pz(j), COL, COL, x > 0 ? -5.2 : -1.5, 3.9, conc, { plain: true, top: false });
  text(chapel.near, 'ATTICUS', X(2) + 2.1, 2.66, -0.8, 0.24, white, { bold: 0.14, gap: 0.4 });

  // The porch: two bays by two, open to both streets, low and dark; the way in is at the back.
  const xb = px(2) - 0.1, zb = pz(2) - 0.1, inner = { flags: F.PLAIN | F.TUNNEL }, lit = [[0, 1.4], [1, 1.4], [1, 2.6], [0, 2.6]];
  f.box(px(1), pz(1), COL, COL, -1.5, 3.1, conc, { plain: true, top: false }); f.box((-HX + xb) / 2 + 0.1, (HZ + zb) / 2 - 0.1, xb + HX, HZ - zb, -1.5, 0.12, floor, { plain: true });
  f.face([[-HX + 0.8, 3.06, HZ - 0.8], [xb, 3.06, HZ - 0.8], [xb, 3.06, zb], [-HX + 0.8, 3.06, zb]], dim, { ...inner, out: [0, -1, 0], uv: lit });
  const back = f.at((px(0) + xb) / 2, zb), left = f.at(xb, (pz(0) + zb) / 2, 270), wall = (g, w) => g.face([[-w, -0.5, 0], [w, -0.5, 0], [w, 3.1, 0], [-w, 3.1, 0]], steel.a, { ...inner, out: [0, 0, 1], uv: lit });
  wall(back, 6.2); wall(left, 6.2); pane(back, 3, 0.16, 0.02, 5, 2.3, shop, { cols: 4 }); pane(back, 3, 2.52, 0.02, 5, 0.44, shop, { cols: 4 }); pane(back, -3.1, 0.7, 0.02, 4.6, 1.8, shop, { cols: 2 }); pane(left, 0.5, 0.6, 0.02, 9.6, 1.9, shop, { cols: 4 });
  for (const t of [-1, 1]) back.near.box(3 + t * 0.14, 0.14, 0.05, 0.1, 0.9, 1.5, white, { flags: F.TRIM }); text(back.near, 'YALE CENTER FOR BRITISH ART', -5.3, 2.66, 0.08, 0.19, white, { bold: 0.13 });

  // The step along the shops, and the lower floor that looks into the sunken court.
  f.box((xb + HX) / 2, HZ - 0.5, HX - xb - 0.1, 0.9, -1.5, 0.1, floor, { plain: true }); f.box(-HX + 0.5, (zb + pz(4)) / 2, 0.9, zb - pz(4), -1.5, 0.1, floor, { plain: true });
  for (const j of [2, 3]) { const x = -(pz(j) + pz(j + 1)) / 2; court.face([[x - 2.7, -3.7, -0.02], [x + 2.7, -3.7, -0.02], [x + 2.7, -0.5, -0.02], [x - 2.7, -0.5, -0.02]], dark, { out: [0, 0, 1] }); pane(court, x, -3.4, 0, 5.2, 2.7, shop, { cols: 4 }); }

  // The sunken court on that side, as the laser scan has it: from Chapel Street a stair in two flights goes down along a strip of pavement, and concrete
  // walls hold the street, the yard next door and the car park behind. The ground itself is level with the court's floor there (tools/pack_terrain.py),
  // and runs up to its real height hidden under what stands here.
  { const low = -4.4, up = 0.16, park = -0.73, x0 = 35.2, x1 = 42.4, back = -5.62, street = 19.9, m = (x0 + x1) / 2, w = x1 - x0, run = 0.35, rise = (up - low) / 28, rest = up - 14 * rise, top = 16.5, half = top - 13 * run, foot = half - 1.6;
    const walk = stuff(k, '#cdc6b8'), tar = stuff(k, '#62666f'), box = (a, b, c, d, y0, y1, o) => f.box((a + b) / 2, (c + d) / 2, b - a, d - c, y0, y1, conc, { plain: true, under: false, ...o });
    const slab = (a, b, c, d, y, s) => box(a, b, c, d, low - 0.3, y, { roof: s }), wall = (a, b, c, d, y) => box(a, b, c, d, y - 0.1, y + 0.9);
    const lip = (y, s, ...p) => { for (let i = 1; i < p.length; i++) { const [a, b, c, d] = p[i - 1], [e, g, h, j] = p[i]; f.face([[a, y, b], [e, y, g], [h, y - 0.13, j], [c, y - 0.13, d]], s, { out: [0, 1, 0] }); } }; // where the ground runs on, a few centimetres lower: a gentle slope down into it, no edge
    slab(HX, x0, 9.8, street, up, walk); slab(x0, x1, top, street, up, walk); slab(x0, x1, foot, half, rest, walk); slab(x1, 47.9, -6.2, street, up, walk); slab(HX, 45, -11.2, back, park, tar);
    lip(up, walk, [HX, HZ, HX - 0.8, HZ], [HX, street, HX - 0.8, street + 0.8], [47.9, street, 48.7, street + 0.8], [47.9, -6.2, 48.7, -6.2]); lip(park, tar, [45, -6.2, 45.8, -6.2], [45, -11.2, 45.8, -12], [HX, -11.2, HX, -12]);
    f.at(m, top, 180, rest).steps(0, 0, w, 13, walk, { rise, run }); f.at(m, foot, 180, low).steps(0, 0, w, 13, walk, { rise, run });
    wall(x0 - 0.3, x0, 9.8, top, up); wall(HX, x0 - 0.3, 9.8, 10.1, up); wall(x1, x1 + 0.3, back - 0.3, top, up); wall(HX, x1, back - 0.3, back, park); }

  // The roof: a sloping metal skirt, and two by two skylights over every bay.
  const ring = d => rect(0, 0, W - 2 * d, D - 2 * d); f.band(ring(0), 14.72, 0.26, 0.07, dark, { flags: F.PLAIN });
  f.loft(ring(-0.05), 14.98, ring(1.6), 16.35, skirt); f.cap(ring(1.6), 16.35, roof);
  const sx = (W - 3.4) / 10, sz = (D - 3.4) / 6; for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = (i - 4.5) * sx + a * 1.33, z = (j - 2.5) * sz + b * 1.31; f.loft(rect(x, z, 2.46, 2.42), 16.35, rect(x, z, 1.8, 1.76), 17.2, sky, { top: true, flags: F.PLAIN }); }
}
