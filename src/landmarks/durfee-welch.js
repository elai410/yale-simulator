// Two stone halls on the Old Campus. Durfee (Russell Sturgis, 1871), along Elm Street: rough brownstone under a steep roof between
// cross-gables, with five entries on the lawn, a traceried stair window over each, and tall brick chimneys in pairs. Welch (Bruce
// Price, 1891), beside Phelps Gate: the gabled ends and the row of dormers face both the lawn and the Green. Plans and ridges off the
// 2023 laser scan, all else after photographs from 1900 to today.
import { ngon, rect } from '../landmark-kit.js';
import { arc, flat, hall } from './old-campus-parts.js';

export const name = 'Durfee and Welch Halls', replaces = ['w139759934', 'w230503538'];
export function build(k) {
  const { PLAIN, ROOF, TRIM } = k.F, { S, slate, plate, glass, sash, bar, bay, runs, dormer, mansard, gabled, cope, stack } = hall(k, { frame: '#50463f' });
  const pale = S(flat('#b7ac9d')), dim = S(flat('#8f8579')), red = S(flat('#97604f', 'brick')), shade = S(flat('#47413d')), copper = S(flat('#83aea0')), oak = S({ trim: '#5e4030', doorCol: '#8f5c3c' }, 'door');

  // ---- Durfee Hall ----
  { k.home(-57, 93); const f = k.at(-56.81, 93.16, -28.49, 1.6), A = -27.4, B = 27.8, ENTRY = [-21.5, -10.6, 0, 10.6, 21.5], BAY = [-24.7, -18.2, -13.85, -7.35, -3.25, 3.25, 7.35, 13.85, 18.2, 24.7], stone = S({ wall: '#a08a7e', mat: 'granite', trim: '#b7ac9d', roof: '#6d7480' });
    const two = (s, x, y, z, h) => { plate(s, x, y + h, z + 0.07, arc(1.9, 0.2), pale); plate(s, x, y + h + 0.2, z + 0.05, arc(1.76, 0.42, 0.4), red); plate(s.near, x, y, z + 0.13, arc(0.14, h), pale); for (const q of [-1, 1]) sash(s, x + q * 0.45, y, z + 0.08, 0.78, h); }; // two lights under a flat stone and a brick arch
    const attic = (s, x, z, m = red) => { for (const q of [-1, 1]) sash(s, x + q * 0.5, 13.05, z + 0.08, 0.7, 1.4); plate(s, x, 14.45, z + 0.07, arc(1.9, 0.2), pale); if (m) plate(s, x, 14.65, z + 0.06, arc(1.5, 1, 0.95), m); };
    mansard(f, A, B, -5.8, 6.1, 12.8, 16.6, 22, 1.25, stone); { const s = f.at(0, 0, -90); for (const x of [-2.9, 3.1]) { two(s, x, 2.65, -A, 2.35); two(s, x, 6.5, -A, 2.1); two(s, x, 9.9, -A, 1.7); two(s, x, 13.05, -A, 1.4); } for (const [y, h] of [[2.35, 0.26], [6.2, 0.3], [9.6, 0.24], [12.5, 0.3]]) bar(s.near, -5.8, 6.1, -A, y, h, 0.1, pale); }
    for (const lawn of [true, false]) { const s = lawn ? f : f.at(0, 0, 180), n = s.near, z = lawn ? 6.1 : 5.8, Z = z + 0.6, [a, b] = lawn ? [A, B] : [-B, -A];
      s.wall([a, z], [b, z], -2.5, 12.8, stone, { plain: true });
      for (const t of [-1, 1]) { const x = t * 21.6; bay(s, x, 11.4, z, Z, -2.5, 12.9, stone); dormer(s, x, Z, 11.4, 12.9, 15.2, 6.15, 6.6, { m: stone, edge: pale, ov: 0.1, th: 0.3 }); bar(n, x - 5.5, x + 5.5, Z, 15.3, 0.24, 0.1, pale); bar(n, x - 2.9, x + 2.9, Z, 18, 0.2, 0.08, pale); for (const q of [-1, 1]) sash(s, x + q * 0.8, 16.25, Z + 0.07, 0.72, 1.6);
        if (!lawn) { s.box(x, Z - 0.4, 0.9, 0.86, 20.6, 22.6, stone, { plain: true, roof: dim }); n.box(x, Z - 0.4, 1.1, 1, 22.5, 22.7, dim, { plain: true }); } }
      // courses of pale stone: they stop at the porches and step round the gables
      for (const [y, h, o] of [[-2.5, 4.85, 0.1], [2.35, 0.26, 0.2], [6.2, 0.3, 0.1], [9.6, 0.24, 0.1]]) { runs(a, b, lawn && y < 6 ? ENTRY : [], 1.45, (u, v) => { for (const [p, q, e] of [[Math.max(u, -15.9), Math.min(v, 15.9), z], [u, Math.min(v, -15.9), Z], [Math.max(u, 15.9), v, Z]]) if (q - p > 0.2) bar(n, p, q, e, y, h, o, h > 1 ? stone : pale); }); }
      bar(s, -15.9, 15.9, z, 12.3, 0.55, 0.34, pale); for (const t of [-1, 1]) bar(s, t * 21.6 - 5.8, t * 21.6 + 5.8, Z, 12.3, 0.55, 0.3, pale);
      for (const x of BAY) { const e = Math.abs(x) > 16 ? Z : z; two(s, x, 2.65, e, 2.35); two(s, x, 6.5, e, 2.1); for (const q of [-1, 1]) sash(s, x + q * 0.78, 9.9, e + 0.07, 0.64, 1.7, 0.2, 1); if (e === z) dormer(s, x, z, 2.5, 12.7, 15.3, 2.35, 3.4, { m: stone, edge: pale }); attic(s, x, e, lawn || e === z ? red : null); if (!lawn) plate(n, x, -0.6, e + 0.15, arc(1.2, 1.5), shade); }
      if (lawn) for (const x of ENTRY) { const e = Math.abs(x) > 16 ? Z : z;
        // the porch: a steep pale gable round a pointed arch with a glazed head, up a few steps
        gabled(s, x, e, 0.55, 2.9, 1.86, -1.5, 3.6, 1.75, 4.5, 6.35, pale); cope(s, x, e, 0.55, 2.9, 4.5, 6.35, 0.2, pale); s.open(x, 0.75, e, 1.72, 2.72, oak, { m: 0.05, proud: 0.06 }); bar(n, x - 0.93, x + 0.93, e, 3.5, 0.3, 0.2, pale); glass(s, x, 3.8, e + 0.07, arc(1.8, 1.5, 1.45, 3)); s.box(x, e + 0.28, 1.86, 0.56, -1.5, 0.75, dim, { plain: true }); s.at(x, e + 0.55, 0, 0.07).steps(0, 0, 2.7, 4, dim, { rise: 0.17, run: 0.32 });
        // the stair window over it: four lights, blind tracery between, two pointed lights in the head
        plate(s, x, 6.5, e + 0.12, arc(1.94, 4.5, 1.25), pale); for (const q of [-1, 1]) { glass(s, x + q * 0.42, 6.62, e + 0.17, arc(0.66, 0.78)); plate(n, x + q * 0.42, 7.6, e + 0.16, arc(0.56, 0.5, 0.3), dim); glass(s, x + q * 0.42, 8.5, e + 0.17, arc(0.66, 1.15)); glass(s, x + q * 0.42, 9.82, e + 0.17, arc(0.6, 0.62, 0.55, 1)); } for (const y of [8.12, 10.42]) plate(n, x, y, e + 0.16, ngon(0, 0, 0.19, 8), dim); bar(n, x - 0.97, x + 0.97, e, 8.36, 0.1, 0.2, pale); bar(n, x - 0.97, x + 0.97, e, 9.68, 0.1, 0.2, pale);
        const G = Math.abs(x) > 16; if (G) { sash(s, x, 13.05, e + 0.07, 0.8, 1.35); plate(n, x, 14.5, e + 0.06, arc(1, 0.75), pale); } for (const q of [-1, 1]) stack(f, x + q * 1.2, G ? 5.4 : 3.6, 0.82, 0.82, G ? 18.6 : 17, G ? 23.9 : 24.7, red, pale); }
      else { const c = n.at(27.4 * -1, Z - 0.1); c.lathe(0, 0, [[0.05, 12.2], [0.46, 12.95], [0.46, 13.15], [0.36, 13.2], [0.36, 17.2], [0.45, 17.3], [0.45, 17.45], [0.38, 17.5], [0.06, 19], [0.14, 19.1], [0, 19.45]], pale, { n: 10 }); } // a little round turret on the corner over the gate
    } }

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
