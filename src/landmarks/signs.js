// Signs and murals close to the real ones: flat shapes on a wall, drawn only near you like all fine detail. They are made out of the drawings in
// tools/signs/ (tools/signs.py), a great mural in two versions: light here, in full near by. Each belongs to somebody (tools/places.json says to whom, and whether they have agreed).
import { triangulate } from '../city-mesh.js';
import { stuff, text } from './arts-parts.js';
import { SHAPES } from './sign-shapes.js';

// Before the game goes public: true. Then every sign whose owner has not agreed yet becomes plain lettering, and a mural an empty wall.
export const PLAIN = true;

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', VAL = new Map([...B64].map((c, i) => [c, i]));
const numbers = t => { const out = []; let v = 0, b = 0; for (const c of t) { const d = VAL.get(c); v |= (d & 31) << b; if (d & 32) b += 5; else { out.push(v & 1 ? -(v + 1) / 2 : v / 2); v = b = 0; } } return out; }; // (tools/signs.py: text)

// The sign `id` on a wall that faces +z at depth z: x is its middle, y its foot. lit: it shines at night. ink: the colour of its plain lettering.
export function sign(f, id, x, y, z, { scale = 1, lit = false, ink = '#e9e2d3' } = {}) {
  const S = SHAPES[id], k = f.k, n = f.near, flags = k.F.PLAIN | (lit ? k.F.GLOW : 0); if (!S) throw new Error(`no drawing of the sign "${id}" (tools/signs.py)`);
  if (PLAIN && !S.cleared) { if (S.plain) { const h = Math.min(S.h * scale * 0.6, S.w * scale / (S.plain.length * 0.82)); text(n, S.plain, x, y + (S.h * scale - h) / 2, z, h, stuff(k, ink), { center: true }); } return; }
  const N = n.dir([0, 0, 1]), m = scale * S.g / 1000, row = c => stuff(k, c, { doorCol: c });
  for (const [colour, told] of S.parts) {
    const q = n.part.face(N[0], N[1], N[2], row(colour), flags), v = numbers(told); let i = 0, a = 0, b = 0;
    while (i < v.length) {
      const X = [], Y = [], at = [], R = Array.from({ length: v[i++] }, () => Array.from({ length: v[i++] }, () => { a += v[i++]; b += v[i++]; const P = n.pt([x + a * m, y + b * m, z]); X.push(a); Y.push(b); at.push(q.v(P[0], P[1], P[2], 0, 9, 9)); return X.length - 1; }));
      triangulate(R, X, Y, (c, d, e) => q.facing(at[c], at[d], at[e]));
    }
  }
  if (S.near) { // the mural in full, for whoever comes close: a centimetre in front of this light one (src/murals.js)
    const w = S.w * scale, h = S.h * scale; k.murals.push({ id, at: n.pt([x, y, z + 0.012]), u: n.dir([1, 0, 0]), n: N, m: scale * S.near.g / 1000, mid: n.pt([x, y + h / 2, z]), r: Math.hypot(w, h) / 2, rows: S.near.colours.map(row), flags });
  }
}
