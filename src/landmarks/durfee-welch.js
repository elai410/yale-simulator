// Two stone halls on the Old Campus. Durfee (Russell Sturgis, 1871), along Elm Street: rough brownstone under a steep roof between
// cross-gables, with five entries on the lawn, a traceried stair window over each, and tall brick chimneys in pairs. Welch (Bruce
// Price, 1891), beside Phelps Gate: the gabled ends and the row of dormers face both the lawn and the Green. Plans and ridges off the
// 2023 laser scan, all else after photographs from 1900 to today.
import { ngon, rect } from '../landmark-kit.js';
import { arc, flat, hall } from './old-campus-parts.js';

export const name = 'Durfee Hall', replaces = ['w139759934'];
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

}
