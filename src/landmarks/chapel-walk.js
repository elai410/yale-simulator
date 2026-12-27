// What stands on the pavement of Chapel Street from College to High Street, after street pictures of June 2025: the green posts with five lanterns, tubs of flowers, the bicycle
// stand that is a sculpture, the map by the corner, two bins, a cabinet and a few parking meters. Places are read off those pictures, right to half a metre or so. (The trees and
// the wider pavement at either end are in the packs: tools/place.mjs, tools/pack_paving.py.)
import { slab, stuff } from './arts-parts.js';

export const name = 'Chapel Street pavement';

export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, f = k.at(-197.48, 353.75, 151.22, 0), green = stuff(k, '#2c3d38'), cap = stuff(k, '#4a6a5f'), glow = stuff(k, '#e9e2cf', { doorCol: '#ffd694' }), black = stuff(k, '#303335'), leaf = stuff(k, '#567a42'), steel = stuff(k, '#8f9498'), pink = stuff(k, '#c4557a'), red = stuff(k, '#b8442f');
  const at = (x, z) => { const p = f.pt([x, 0, z]); k.home(p[0], p[2]); return f.at(x, z, 0, k.ground(p[0], p[2])).near; };
  const lantern = (g, x, z, y) => { g.lathe(x, z, [[0.07, y], [0.17, y + 0.42]], glow, { n: 6, flags: F.PLAIN | F.GLOW }); g.lathe(x, z, [[0.22, y + 0.42], [0.1, y + 0.62], [0.02, y + 0.72]], cap, { n: 6, ...T }); };
  // the post, and its lanterns on arms: four round a higher one; the one before Warner Hall has two
  for (const [x, z, two] of [[-67.9, 33.6], [-51.5, 33], [-33, 32.8], [-21.5, 33.5], [-2.4, 35], [14.7, 35.2, true]]) { const g = at(x, z);
    g.lathe(0, 0, [[0.24, 0], [0.22, 0.22], [0.13, 0.35], [0.12, 0.95], [0.075, 1.1], [0.055, 3.4], [0.09, 3.5], [0.04, 3.7]], green, { n: 8 }); g.light(0, 3.9, 0, 15, 8, 0.6);
    for (const [a, b] of two ? [[1, 0], [-1, 0]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.box(a * 0.28, b * 0.28, a ? 0.56 : 0.05, a ? 0.05 : 0.56, 3.45, 3.5, green, T); lantern(g, a * 0.56, b * 0.56, 3.5); } if (!two) lantern(g, 0, 0, 3.75); }
  // black tubs with flowers
  for (const [x, z] of [[-68.6, 32.3], [-52.7, 32.6], [-37.8, 32.4], [-31.5, 32.2], [-20.3, 34.7], [-0.6, 34.6], [6.7, 34.7], [17, 34.7]]) { const g = at(x, z); g.lathe(0, 0, [[0.28, 0], [0.42, 0.62], [0.45, 0.62], [0.45, 0.7]], black, { n: 10 }); g.lathe(0, 0, [[0.46, 0.68], [0.4, 0.92], [0.12, 1.08], [0, 1.1]], leaf, { n: 7 }); for (const [a, b, c] of [[0.2, 0.12, pink], [-0.22, 0.05, red], [0.03, -0.24, pink], [-0.05, 0.26, red]]) g.box(a, b, 0.13, 0.13, 0.95, 1.07, c, T); }
  // the bicycle stand by Claire's: a bent orange pipe and a yellow one
  { const g = at(-66.1, 33.4), pipe = (P, c) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [d, e] = P[i], L = Math.hypot(d - a, e - b), u = (b - e) / L * 0.045, v = (d - a) / L * 0.045; for (const s of [1, -1]) g.face([[a - u, b - v, s * 0.045], [d - u, e - v, s * 0.045], [d + u, e + v, s * 0.045], [a + u, b + v, s * 0.045]], c, { ...T, out: [0, 0, s] }); for (const s of [1, -1]) g.face([[a + s * u, b + s * v, 0.045], [d + s * u, e + s * v, 0.045], [d + s * u, e + s * v, -0.045], [a + s * u, b + s * v, -0.045]], c, { ...T, out: [s * u, s * v, 0] }); } };
    pipe([[-0.2, 0], [0.3, 0.75], [-0.35, 0.72], [0.35, 0.3], [0.1, 0], [0.35, 0.55]], stuff(k, '#c2703a')); pipe([[0.12, 0.35], [0.36, 0.6], [0.46, 0.9], [0.38, 1.25]], stuff(k, '#d3b24c')); }
  // the map by the corner, two bins, the cabinet, the meters
  { const g = at(-67.6, 32.6); g.box(0, 0, 0.62, 0.14, 0, 2.05, stuff(k, '#23413f'), { plain: true }); for (const s of [1, -1]) g.face([[-0.24, 0.75, s * 0.075], [0.24, 0.75, s * 0.075], [0.24, 1.75, s * 0.075], [-0.24, 1.75, s * 0.075]], stuff(k, '#7fa08c'), { ...T, out: [0, 0, s] }); }
  for (const [x, z] of [[-63.6, 33.3], [66.5, 32.4]]) { const g = at(x, z), pale = stuff(k, '#d5dbd8'); g.box(0, 0, 0.72, 0.72, 0, 1.3, pale, { plain: true, roof: black }); for (const [d, o] of [[0, [0, 0.37]], [90, [0.37, 0]], [180, [0, -0.37]], [-90, [-0.37, 0]]]) { const q = g.at(o[0], o[1], d); q.face([[-0.33, 0.12, 0], [0.33, 0.12, 0], [0.33, 0.5, 0], [-0.33, 0.5, 0]], stuff(k, '#5f86bd'), { ...T, out: [0, 0, 1] }); q.face([[-0.33, 0.5, 0], [0.33, 0.5, 0], [0.33, 0.85, 0], [-0.33, 0.85, 0]], stuff(k, '#5fae58'), { ...T, out: [0, 0, 1] }); } }
  { const g = at(-59.1, 33); g.box(0, 0, 1.75, 0.95, -0.1, 0.1, stuff(k, '#a5a39c'), { plain: true }); g.box(0, 0, 1.5, 0.75, 0.1, 1.65, stuff(k, '#24352f'), { plain: true }); slab(g, -0.01, 0.01, 0.15, 1.6, 0.375, 0.02, black, T); }
  for (const [x, z] of [[-34.3, 32.9], [-29.9, 33.2], [39.5, 32.7], [46.4, 32.7]]) { const g = at(x, z); g.box(0, 0, 0.07, 0.07, 0, 1.15, black, T); for (const s of x === -34.3 ? [0] : [-0.13, 0.13]) g.box(s, 0, 0.2, 0.14, 1.15, 1.5, steel, T); }
}
