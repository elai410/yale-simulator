// Signs and murals close to the real ones: flat shapes on a wall, drawn only near you like all fine detail. They are made out of the drawings in
// tools/signs/ (tools/signs.py), and each belongs to somebody (tools/places.json says to whom, and whether they have agreed).
import { triangulate } from '../city-mesh.js';
import { stuff, text } from './arts-parts.js';
import { SHAPES } from './sign-shapes.js';

// Before the game goes public: true. Then every sign whose owner has not agreed yet becomes plain lettering, and a mural an empty wall.
export const PLAIN = false;

// The sign `id` on a wall that faces +z at depth z: x is its middle, y its foot. lit: it shines at night. ink: the colour of its plain lettering.
export function sign(f, id, x, y, z, { scale = 1, lit = false, ink = '#e9e2d3' } = {}) {
  const S = SHAPES[id], k = f.k, n = f.near, m = scale / 1000, flags = k.F.PLAIN | (lit ? k.F.GLOW : 0); if (!S) throw new Error(`no drawing of the sign "${id}" (tools/signs.py)`);
  if (PLAIN && !S.cleared) { if (S.plain) { const h = Math.min(S.h * scale * 0.6, S.w * scale / (S.plain.length * 0.82)); text(n, S.plain, x, y + (S.h * scale - h) / 2, z, h, stuff(k, ink), { center: true }); } return; }
  const N = n.dir([0, 0, 1]);
  for (const [colour, shapes] of S.parts) {
    const q = n.part.face(N[0], N[1], N[2], stuff(k, colour, { doorCol: colour }), flags);
    for (const rings of shapes) {
      const X = [], Y = [], at = [], R = rings.map(r => { const ids = []; for (let i = 0; i < r.length; i += 2) { const a = x + r[i] * m, b = y + r[i + 1] * m, P = n.pt([a, b, z]); ids.push(X.length); X.push(a); Y.push(b); at.push(q.v(P[0], P[1], P[2], 0, 9, 9)); } return ids; });
      triangulate(R, X, Y, (a, b, c) => q.facing(at[a], at[b], at[c]));
    }
  }
}
