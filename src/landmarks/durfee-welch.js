// Welch Hall (Bruce Price, 1891), on the Old Campus beside Phelps Gate: the gabled ends and the row of dormers face both the lawn and the
// Green. Plan and ridge off the 2023 laser scan, all else after photographs from 1900 to today. (Durfee Hall: durfee.js)
import { ngon, rect } from '../landmark-kit.js';
import { arc, flat, hall } from './old-campus-parts.js';

export const name = 'Welch Hall', replaces = ['w230503538'];
export function build(k) {
  const { PLAIN, ROOF, TRIM } = k.F, { S, slate, plate, glass, sash, bar, bay, runs, dormer, mansard, gabled, cope, stack } = hall(k, { frame: '#50463f' });
  const pale = S(flat('#b7ac9d')), dim = S(flat('#8f8579')), red = S(flat('#97604f', 'brick')), shade = S(flat('#47413d')), copper = S(flat('#83aea0')), oak = S({ trim: '#5e4030', doorCol: '#8f5c3c' }, 'door');

  // ---- Welch Hall ----
  { k.home(-78, 259); const f = k.at(-78.24, 258.36, -27.98, 1.1), A = -25.4, B = 25.9, G = 20.2, stone = S({ wall: '#a78d7f', mat: 'ashlar', trim: '#b9a294', roof: '#6d7480' }), trim = S(flat('#b9a294')), carved = S(flat('#98806f'));
    const frame = (s, x, y, z, w, h, q = 0) => plate(s, x, y - 0.12, z + 0.05, arc(w + 0.3, h + 0.27, q ? q + 0.15 : 0), trim);
    const one = (s, x, y, z, w, h, q = 0) => { frame(s, x, y, z, w, h, q); sash(s, x, y, z + 0.1, w, h, q); }, two = (s, x, y, z, w, h) => { frame(s, x, y, z, w, h); for (const q of [-1, 1]) sash(s, x + q * w / 4 + q * 0.03, y, z + 0.1, w / 2 - 0.12, h); };
    const round = (s, x, y, z, e = 0.52) => { for (const q of [-1, 1]) one(s, x + q * e, y, z, 0.72, 2.2, 0.36); s.near.cyl(x, z + 0.12, 0.09, y, y + 1.75, trim, { n: 6 }); }; // a pair of round-headed lights with a colonnette between
    const great = (s, x, y, z, w, h) => { frame(s, x, y, z, w, h + w * 0.45, w * 0.45); plate(s, x, y + h, z + 0.09, arc(w, w * 0.45, w * 0.44, 3), carved); for (const q of [-1, 1]) sash(s, x + q * w / 4 + q * 0.03, y, z + 0.1, w / 2 - 0.14, h - 0.1); }; // two lights under a carved round arch
    const dorm = (s, x, z, w, rise) => { dormer(s, x, z, w, 12.85, 14.75, rise, 3, { m: stone, edge: trim }); two(s, x, 13.15, z, w - 0.6, 1.35); };
    mansard(f.at(0, 0, -90), A, B, -6.2, 7.2, 12.9, 16.3, 19.8, 3.3, stone); for (const x of [-4.4, 0, 4.4]) { for (const [y, h] of [[1.45, 1.9], [5.5, 1.8]]) two(f, x, y, B, 1.6, h); round(f, x, 9.2, B); if (!x) two(f, x, 14.2, B, 1.6, 1.6); } bar(f.near, -7.2, 6.2, B, 8.4, 0.3, 0.14, trim); bar(f.near, -7.2, 6.2, B, 1, 0.2, 0.14, trim); bar(f.near, -7.2, 6.2, B, 12.7, 0.25, 0.14, trim);
    for (const lawn of [true, false]) { const s = f.at(0, 0, lawn ? -90 : 90), n = s.near, z = lawn ? 7.2 : 6.2, Z = z + 0.45, [a, b] = lawn ? [A, B] : [-B, -A], DOORS = [-16.1, 0, 16.1];
      s.wall([a, z], [b, z], -2.5, 12.9, stone, { plain: true }); runs(a, b, lawn ? DOORS : [0], 1.6, (u, v) => { for (const [p, q, e] of [[Math.max(u, -G + 5.5), Math.min(v, G - 5.5), z], [u, Math.min(v, -G + 5.5), Z], [Math.max(u, G - 5.5), v, Z]]) if (q - p > 0.2) { bar(n, p, q, e, -2.5, 3.5, 0.12, carved); bar(n, p, q, e, 1, 0.2, 0.18, trim); } });
      bar(n, -14.7, 14.7, z, 8.4, 0.3, 0.16, trim); bar(s, -14.7, 14.7, z, 12.35, 0.4, 0.28, trim); bar(s, -14.7, 14.7, z, 12.75, 0.18, 0.42, copper);
      for (const x of [-12.5, -8.6, -4.7, 4.7, 8.6, 12.5]) { Math.abs(x) === 8.6 ? great(s, x, 1.45, z, 1.9, 1.95) : two(s, x, 1.45, z, 1.75, 1.9); two(s, x, 5.5, z, 1.75, 1.8); round(s, x, 9.2, z); dorm(s, x, z, 2.2, 1.35); }
      // the gabled ends
      for (const t of [-1, 1]) { const x = t * G, d = -t * 4.1; bay(s, x, 11, z, Z, -2.5, 12.9, stone); dormer(s, x, Z, 11, 12.9, 13.3, 5.45, 6.9, { m: stone, edge: trim, ov: 0.12, th: 0.32 }); bar(n, x - 5.5, x + 5.5, Z, 8.4, 0.3, 0.16, trim); for (const [y, h, q] of [[5.5, 1.8, 0], [9.2, 2.1, 0.45]]) for (const e of [-d * 0.9, d]) one(s, x + e, y, Z, 0.95, h, q); one(s, x - d * 0.9, 1.45, Z, 0.95, 1.9); for (const q of [-1, 1]) one(s, x + q * 3.2, 13.2, Z, 0.8, 1.15);
        great(s, x, 13.4, Z, 1.8, 1.7); n.lathe(x, Z, [[0.2, 18.8], [0.12, 19.1], [0.24, 19.4], [0, 19.8]], trim, { n: 6 });
        if (lawn) { great(s, x, 1.45, Z, 2.2, 1.95); two(s, x, 5.5, Z, 2.2, 1.8); two(s, x, 9.2, Z, 2.2, 2); } else { // on the street a shallow oriel on a corbel
          great(s, x, 1.45, Z, 2, 1.95); one(s, x + d, 1.45, Z, 0.95, 1.9); const r = (w, o) => [[x - w / 2, Z], [x + w / 2, Z], [x + w / 2, Z + o], [x - w / 2, Z + o]]; s.loft(r(2, 0.05), 4.75, r(3.1, 0.5), 5.3, trim, { flags: PLAIN }); bay(s, x, 3.1, Z, Z + 0.5, 5.3, 11.7, stone); bar(s, x - 1.7, x + 1.7, Z, 11.6, 0.35, 0.68, trim); bar(n, x - 1.6, x + 1.6, Z, 8.4, 0.3, 0.6, trim); for (const y of [5.6, 9.1]) for (const q of [-1, 0, 1]) one(s, x + q * 0.93, y, Z + 0.5, 0.62, 1.95); } }
      if (lawn) { for (const x of DOORS) { const e = x ? Z : z, g = x ? 0 : 0.5; // oak doors under low gabled hoods
          s.arches([x - 1.5, e + 0.5], [x + 1.5, e + 0.5], -1.5, 3.9, stone, { w: 1.9, spring: 4.45, rise: 0, depth: 0.5, back: false, trim }); for (const q of [-1, 1]) s.wall(q < 0 ? [x - 1.5, e] : [x + 1.5, e + 0.5], q < 0 ? [x - 1.5, e + 0.5] : [x + 1.5, e], -1.5, 3.9, stone, { plain: true }); s.open(x, 0.15, e, 1.7, 2.7, oak, { m: 0.1, proud: 0.06 }); s.box(x, e + 0.35, 1.9, 0.7, -1.5, 0.15, trim, { plain: true }); bar(n, x - 1.65, x + 1.65, e, 3.2, 0.22, 0.62, trim);
          s.face([[x - 1.5, 3.9, e + 0.5], [x + 1.5, 3.9, e + 0.5], [x, 5.75 + g, e + 0.5]], stone, { out: [0, 0, 1] }); cope(s, x, e, 0.5, 3, 3.9, 5.75 + g, 0.24, carved); for (const q of x ? [0] : [-1, 0, 1]) plate(n, x + q * 0.45, 4.2, e + 0.56, arc(x ? 0.2 : 0.3, x ? 0.75 : q ? 0.6 : 0.95, 0.12), shade); }
        two(s, 0, 6.75, z, 1.5, 1.2); round(s, 0, 9.2, z); dorm(s, 0, z, 4.2, 2.3);
      } else { // the door on the street: a deep round arch under a balcony, three round-headed lights above
        bay(s, 0, 5, z, z + 0.4, -2.5, 8.6, stone); plate(s, 0, 0.35, z + 0.46, arc(2.7, 3.55, 1.35, 3), trim); plate(s, 0, 0.35, z + 0.51, arc(2.1, 3.2, 1.05, 3), carved); s.open(0, 0.35, z + 0.51, 1.5, 2.8, oak, { rise: 0.75, m: 0.05, proud: 0.06 }); s.at(0, z + 0.4, 0, -0.3).steps(0, 0, 2.6, 4, trim, { rise: 0.16, run: 0.32 }); bar(s, -2.6, 2.6, z, 4.75, 0.35, 1, trim); bar(s, -2.6, 2.6, z, 8.2, 0.5, 0.65, trim); two(s, 0, 5.6, z + 0.4, 2, 1.8); for (const q of [-1, 1]) n.cyl(q * 1.45, z + 0.55, 0.13, 5.1, 8.2, trim, { n: 8 }); for (const q of [-1, 0, 1]) one(s, q * 1.05, 9.2, z, 0.72, 2.2, 0.36); dorm(s, 0, z, 3, 1.6); } }
    for (const [x, w] of [[-20.3, 1.7], [-10.2, 1.9], [-6.2, 1.9], [6.2, 1.9], [10.2, 1.9], [20.3, 1.7]]) stack(f.at(0, 0, -90), x, x * x > 400 ? 1.2 : 2.2, w, 0.95, 16.8, 22.9, red, trim); }
}
