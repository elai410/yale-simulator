// The two landmarks among the sculptures in the Art Gallery's garden (weir-hall.js makes the garden), after photographs of 2023 to 2026.
// Claes Oldenburg's Lipstick (Ascending) on Caterpillar Tracks (1969) stood in Morse College until 2025 and came to the terrace before Louis
// Kahn's glass in April 2026, freshly painted; Alexander Calder's Gallows and Lollipops (1960) came from Beinecke Plaza in the autumn of 2023.
// Its mobile turns in the wind: here it hangs as it did on 14 April 2026.
import { triangulate } from '../city-mesh.js';
import { ngon } from '../landmark-kit.js';
import { plate, stuff } from './arts-parts.js';

export const name = 'Lipstick, Gallows and Lollipops';
const TERRACE = 7.2, COURT = 6.6, RAD = Math.PI / 180; // (as weir-hall.js has them)

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t), unit = v => { const L = Math.hypot(...v) || 1; return v.map(w => w / L); };
// a flat sheet of any shape, holes and all: rings of [u, v], at(u, v) puts them into the frame; seen from the side `out`, or from both
function cut(f, rings, at, s, out, both = false) {
  const o = at(0, 0), n = unit(cross(add(at(1, 0), o, -1), add(at(0, 1), o, -1))), sg = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1, uv = rings.flat(); let i = 0; const ids = rings.map(r => r.map(() => i++)), U = uv.map(p => p[0]), V = uv.map(p => p[1]);
  for (const t of both ? [1, -1] : [1]) { const N = f.dir(n.map(v => v * sg * t)), q = f.part.face(N[0], N[1], N[2], s, f.k.F.TRIM), id = uv.map(p => { const P = f.pt(at(...p)); return q.v(P[0], P[1], P[2], 0, 9, 9); }); triangulate(ids, U, V, (a, b, c) => q.facing(id[a], id[b], id[c])); }
}
// a round bar between two points
function bar(f, a, b, r, s, n = 6) {
  const d = unit(add(b, a, -1)), u = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u), P = (o, i) => { const t = i / n * 2 * Math.PI; return add(add(o, u, Math.cos(t) * r), v, Math.sin(t) * r); };
  for (let i = 0; i < n; i++) f.face([P(a, i), P(a, i + 1), P(b, i + 1), P(b, i)], s, { flags: f.k.F.TRIM, out: P([0, 0, 0], i + 0.5) });
}
// a round drum lit smoothly; its foot and its head are any heights round the turn: y(sin, cos)
function drum(f, r, y0, y1, s, n = 24) {
  const q = f.part, id = []; for (let j = 0; j <= n; j++) { const a = j / n * 2 * Math.PI, sa = Math.sin(a), ca = Math.cos(a), D = f.dir([sa, 0, ca]); q.face(D[0], D[1], D[2], s, f.k.F.PLAIN | f.k.F.ROUND); for (const y of [y0, y1]) { const h = y(sa, ca), P = f.pt([sa * r, h, ca * r]); id.push(q.v(P[0], P[1], P[2], -a * r, h, 99, 0)); } }
  for (let j = 0; j < n; j++) { const [a, b, c, d] = [0, 1, 2, 3].map(e => id[j * 2 + e]); q.tri(a, c, d); q.tri(a, d, b); }
}
const disc = (r, n = 14, u = 0, v = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [u + Math.cos(a) * r, v + Math.sin(a) * r]; });

function lipstick(k) { // +x: the drawbar, towards High Street; +z: the gallery's glass
  k.home(-291, 204); const f = k.at(-291.4, 204.4, -26, TERRACE), n = f.near, solid = { plain: true };
  const belt = stuff(k, '#7c4f3c'), deep = stuff(k, '#241a18'), rust = ['#60392a', '#764733', '#875641'].map(c => stuff(k, c)), black = stuff(k, '#29282d'), steel = stuff(k, '#77777c'), gold = stuff(k, '#a98f58'), seam = stuff(k, '#8d7647'), orange = stuff(k, '#e2601a'), drain = stuff(k, '#5c4644');

  // the two tracks: a belt of 32 plates round two flat cheeks, with bites where the plates meet, and a relief of iron plates on the outer side
  const HALF = 1.5, R = 0.6, W = 0.275, loop = r => [...Array.from({ length: 10 }, (_, i) => [HALF - i * 0.3, R + r]), ...Array.from({ length: 6 }, (_, i) => [-HALF - Math.sin(i * 30 * RAD) * r, R + Math.cos(i * 30 * RAD) * r]), ...Array.from({ length: 10 }, (_, i) => [-HALF + i * 0.3, R - r]), ...Array.from({ length: 6 }, (_, i) => [HALF + Math.sin(i * 30 * RAD) * r, R - Math.cos(i * 30 * RAD) * r])];
  const O = loop(R), I = loop(R - 0.045), cheek = loop(R - 0.02).filter((_, i) => i % 16 === 0 || i % 16 >= 10);
  for (const q of [-1, 1]) {
    const z = q * 1.375, at = (p, w) => [p[0], p[1], z + w * W]; for (const e of [-1, 1]) f.face(cheek.map(p => at(p, e * 0.8)), deep, { out: [0, 0, e] });
    O.forEach((a, i) => { const j = (i + 1) % 32, b = O[j], c = I[i], d = I[j], out = [(a[0] + b[0] - c[0] - d[0]), (a[1] + b[1] - c[1] - d[1]), 0], m = t => add(a, add(b, a, -1), t);
      f.face([at(a, -0.8), at(b, -0.8), at(b, 0.8), at(a, 0.8)], belt, { out }); n.face([at(c, -1), at(d, -1), at(d, 1), at(c, 1)], deep, { out: out.map(v => -v) });
      for (const e of [-1, 1]) { n.face([at(a, e * 0.8), at(b, e * 0.8), at(m(0.83), e), at(m(0.17), e)], belt, { out }); n.face([at(m(0.17), e), at(m(0.83), e), at(add(c, add(d, c, -1), 0.83), e), at(add(c, add(d, c, -1), 0.17), e)], rust[2], { out: [0, 0, e] }); } });
    const w = n.at(0, z + q * W * 0.8, q > 0 ? 0 : 180), g = (P, d, t, s) => plate(w, P.map(([x, y]) => [x * q, y]), d, t, s), flat = (P, d, s) => cut(w, [P.map(([x, y]) => [x * q, y])], (u, v) => [u, v, d], s, [0, 0, 1]); // (the two sides mirror each other)
    for (const x of [-1.42, 1.42]) flat(disc(0.5, 14, x, 0.6), 0.004, rust[0]); // a wheel in each round end
    flat([[-1.5, 0.4], [1.4, 0.4], [1.4, 0.69], [0.98, 0.7], [0.58, 0.91], [-1.5, 0.91]], 0.012, rust[1]);
    const lobe = i => -0.76 + i * 0.326; for (let i = 0; i < 5; i++) flat([[lobe(i) - 0.16, 0.26], ...Array.from({ length: 7 }, (_, e) => [lobe(i) - Math.cos(e * 30 * RAD) * 0.16, 0.2 - Math.sin(e * 30 * RAD) * 0.13]), [lobe(i) + 0.16, 0.26]], 0.012, rust[1]);
    flat([[-1.96, 0.56], [-1.9, 0.36], [-1.76, 0.2], [-1.56, 0.1], [-0.93, 0.08], [-0.93, 0.24], [0.71, 0.24], [0.71, 0.08], [1.56, 0.1], [1.76, 0.2], [1.9, 0.36], [1.96, 0.56]], 0.035, rust[1]); w.face([[-1.96, 0.56, 0], [1.96, 0.56, 0], [1.96, 0.56, 0.035], [-1.96, 0.56, 0.035]], belt, { out: [0, 1, 0] });
    for (const x of [-0.58, 0.3]) g([[x - 0.12, 0.5], [x + 0.12, 0.5], [x + 0.12, 0.96], [x + 0.06, 1.0], [x + 0.06, 1.07], [x - 0.06, 1.07], [x - 0.06, 1.0], [x - 0.12, 0.96]], 0, 0.05, rust[1]);
    g(disc(0.2, 12, -1.48, 0.62), 0, 0.08, rust[2]); g([[-0.61, 0.46], [-0.43, 0.62], [-0.11, 0.62], [0.07, 0.46], [-0.11, 0.3], [-0.43, 0.3]], 0, 0.09, rust[2]); g([[1.17, 0.44], [1.63, 0.44], [1.63, 0.68], [1.4, 0.82], [1.17, 0.68]], 0, 0.08, rust[2]);
  }

  // the black box between them, the drawbar on its hinge, the broad tongue behind
  f.box(0, 0, 2.85, 1.9, 0.22, 1.48, black, solid);
  f.face([[1.42, 0.76, -0.92], [1.42, 0.76, 0.92], [2.25, 0.43, 0.92], [2.25, 0.43, -0.92]], black, { out: [0.4, 1, 0] }); bar(n, [2.25, 0.4, -0.95], [2.25, 0.4, 0.95], 0.045, steel, 8);
  const half = [[0, 0.92], [0.2, 0.7], [0.45, 0.5], [0.7, 0.38], [1.02, 0.29], [1.16, 0.23], [1.26, 0.12]], draw = [...half, [1.3, 0], ...half.slice().reverse().map(([u, v]) => [u, -v])], sloped = (x0, y0, x1, y1, t = 0) => { const L = Math.hypot(x1 - x0, y1 - y0); return (u, v) => [x0 + (x1 - x0) * u / L, y0 + (y1 - y0) * u / L + t, v]; };
  cut(f, [draw, disc(0.115, 10, 1.05), [[0.42, -0.24], [0.42, 0.24], [0.54, 0.22], [0.66, 0.13], [0.7, 0], [0.66, -0.13], [0.54, -0.22]]], sloped(2.25, 0.42, 3.5, 0.08), black, [0.3, 1, 0], true); cut(n, [[[0, -0.36], [0, 0.36], [0.5, 0.34], [0.68, 0.22], [0.76, 0], [0.68, -0.22], [0.5, -0.34]]], sloped(2.25, 0.34, 2.96, 0.05), black, [0.3, 1, 0]);
  const tongue = [[0, 0.68], [0.5, 0.67], [0.78, 0.6], [0.98, 0.44], [1.1, 0.23]]; cut(f, [[...tongue, [1.15, 0], ...tongue.slice().reverse().map(([u, v]) => [u, -v])], disc(0.12, 10, 0.84)], sloped(-1.42, 0.46, -2.5, 0.06), black, [-0.3, 1, 0], true);

  // the stick: three sections of gold, their seams aslant, and an orange tip cut like a chisel, its ridge along the whole piece
  const slant = (y, t) => sa => y + sa * 0.58 * t, r = 0.58, tip = (sa, ca) => 7.3 - Math.abs(ca) * 0.74, S = [[1.48, 0], [2.55, 0.2], [3.65, 0.2], [4.8, 0.22]].map(p => slant(...p)); S[0] = () => 1.48;
  for (let i = 0; i < 3; i++) { drum(f, r + 0.026 - i * 0.013, S[i], S[i + 1], gold); if (i) drum(n, r + 0.04 - i * 0.013, sa => S[i](sa) - 0.012, sa => S[i](sa) + 0.012, seam); } drum(f, r, S[3], tip, orange);
  for (const t of [-1, 1]) f.face(Array.from({ length: 13 }, (_, i) => { const a = (90 - i * 15) * RAD; return [Math.sin(a) * r, 7.3 - Math.cos(a) * 0.74, Math.cos(a) * r * t]; }), orange, { flags: k.F.TRIM, out: [0, 1, t] });
  for (const [b, y] of [[32, 4.72], [212, 4.72], [65, 3.75], [162, 3.6], [303, 3.4], [30, 2.5], [122, 2.65], [206, 2.42], [300, 2.3]]) { const g = n.at(0, 0, 206 - b); g.box(0, r + 0.13, 0.2, 0.025, y, y + 0.03, gold, solid); for (const x of [-0.088, 0.088]) g.box(x, r + 0.06, 0.024, 0.13, y, y + 0.03, gold, { ...solid, sides: i => i % 2 ? null : false }); } // the grips
  n.face([[-2.67, 0.02, 0.67], [-2.27, 0.02, 0.67], [-2.27, 0.02, 1.07], [-2.67, 0.02, 1.07]], drain, { flags: k.F.TRIM, out: [0, 1, 0] }); // (in the paving)
}

function calder(k) {
  k.home(-277, 185); const f = k.at(-277.4, 185.5, 0, COURT), n = f.near, red = stuff(k, '#d4372b'), rod = stuff(k, '#8a8a8c'), ink = stuff(k, '#1d1c22'), bark = stuff(k, '#977059'), rim = stuff(k, '#5a463f');
  f.prism(ngon(0, 0, 2.74, 28), -0.1, 0.03, rim, { plain: true }); f.cap(ngon(0, 0, 2.66, 28), 0.055, bark); // a round bed of bark with a thin black edge

  // three fins of red steel that meet at the mast, with a flange down the outer edge of each
  const edge = [[1.28, 0], [1.06, 0.45], [0.82, 1.02], [0.6, 1.5], [0.42, 1.98], [0.28, 2.4], [0.17, 2.75], [0.1, 3.08], [0.06, 3.38]], arch = [[0, 0.81], [0.22, 0.77], [0.46, 0.66], [0.74, 0.42], [0.95, 0.2], [1.15, 0]];
  for (const b of [48, 168, 288]) { const g = f.at(0, 0, 180 - b, 0.04); for (const e of [-1, 1]) cut(g, [[...edge, [0, 3.38], ...arch]], (u, v) => [e * 0.014, v, u], red, [e, 0, 0]);
    edge.slice(1).forEach((p, i) => { const q = edge[i], w = j => 0.075 - j * 0.005; for (const t of [0, -0.02]) g.face([[-w(i), q[1], q[0] + t], [w(i), q[1], q[0] + t], [w(i + 1), p[1], p[0] + t], [-w(i + 1), p[1], p[0] + t]], red, { flags: k.F.TRIM, out: t ? [0, -0.4, -1] : [0, 0.4, 1] }); }); }
  bar(f, [0, 3.2, 0], [0, 4.5, 0], 0.042, red, 8); for (const x of [-0.05, 0.05]) n.box(x, 0, 0.03, 0.11, 4.34, 4.7, red, { plain: true });

  // the mobile: a rod through the fork, a cross-rod at either end, and from their ends four long rods, each with a lollipop below and a dark shape above
  const m = f.at(0, 0, 180), A = [0.82, 4.68, 0], B = [-0.78, 4.44, 0]; bar(n, A, B, 0.016, rod, 5);
  const flat = (o, turn, tilt, P, s) => { const g = m.at(o[0], o[2], turn, o[1]), c = Math.cos(tilt * RAD), a = Math.sin(tilt * RAD); cut(g, [P], (u, v) => [u, v * c, v * a], s, [0, 0, 1], true); }; // a thin shape, upright, turned and tilted
  const kite = [[-0.2, 0.92], [0.17, 0.42], [0.02, 0.28], [0.24, -0.1], [-0.1, 0.04], [-0.07, 0.24]], crown = [[0, -0.1], [-0.2, 0.16], [-0.42, 0.4], [-0.13, 0.27], [0, 0.56], [0.13, 0.27], [0.4, 0.42], [0.2, 0.14]], egg = [[0, -0.08], [-0.1, 0.02], [-0.15, 0.14], [-0.1, 0.24], [0.02, 0.27], [0.12, 0.22], [0.15, 0.12], [0.09, 0]], wedge = [[-0.05, -0.06], [-0.34, 0.36], [0.36, 0.06]];
  const round = disc(0.275, 16), pick = [[-0.26, 0.12], [-0.17, 0.21], [0, 0.24], [0.17, 0.21], [0.26, 0.12], [0.2, -0.1], [0.09, -0.24], [-0.09, -0.24], [-0.2, -0.1]];
  for (const [E, z, colour, low, dark, lean, spin] of [[A, 0.95, '#1e1f45', round, kite, 0.3, 24], [A, -0.95, '#e0ba2e', round, crown, 0.2, -18], [B, 0.95, '#e2491c', pick, egg, 0.2, 14], [B, -0.95, '#f0f0ee', round, wedge, 0.18, -30]]) {
    const t = Math.sign(z), P = [E[0], E[1] + t * 0.02, z], lo = [P[0], 3.28, z - t * lean * 1.25], hi = [P[0], 5.16, z + t * lean * 0.62]; bar(n, E, P, 0.012, rod, 4); bar(n, lo, hi, 0.011, rod, 4);
    flat([lo[0], lo[1] - 0.24, lo[2] - t * 0.04], 90 + spin, 12, low, stuff(k, colour)); flat(hi, 90 + spin * 0.6, 0, dark, ink);
  }
}

export function build(k) { lipstick(k); calder(k); }
