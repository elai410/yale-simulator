// The bridges' sides, parapets and piers, and the railway in its cut: rails, and the gantries that carry the wires. The road on top is
// drawn with the ground (../bridges.js); every deck, column and gantry was measured in the laser scan (tools/bridges.py).
import { along, DECKS, deckTop, joined, reach, stations } from '../bridges.js';
import { FILL, GANTRIES, PIERS, RIMS, TRACKS } from '../bridges-data.js';
import { splitAD } from '../heights.js';
import { REACH } from '../start.js';

const beyond = (x, z) => Math.hypot(x - REACH.x, z - REACH.z) - REACH.r; // metres past the walls round the world: nobody sees what stands out there from any nearer
// Which points of a line (rows of numbers) it needs to pass within tol of all the others: a straight stretch is one piece.
const lean = (P, tol) => {
  const keep = new Set([0, P.length - 1]), cut = (a, b) => { let m = 0, w = tol; const V = P[b].map((v, q) => v - P[a][q]), L = V.reduce((s, v) => s + v * v, 0) || 1; for (let i = a + 1; i < b; i++) { const W = P[i].map((v, q) => v - P[a][q]), t = W.reduce((s, v, q) => s + v * V[q], 0) / L, d = Math.hypot(...W.map((v, q) => v - V[q] * t)); if (d > w) { w = d; m = i; } } if (m) { keep.add(m); cut(a, m); cut(m, b); } };
  cut(0, P.length - 1); return [...keep].sort((a, b) => a - b);
};

export const name = 'Bridges and railway';
export function build(k) {
  const none = { type: 'none' }, flat = { mat: 'plain', eave: 0, parapet: 0, base: null, win: none }, w = k.at(0, 0, 0, 0), n = w.near, UP = [0, 1, 0], DOWN = [0, -1, 0], g = k.ground;
  const conc = k.style('concrete', { ...flat, wall: '#b0a798', trim: '#8f887c', roof: '#beb5a6' }), grey = k.style('concrete', { ...flat, wall: '#aaa69d', trim: '#85827b', roof: '#b9b5ac' }), iron = k.style('concrete', { ...flat, wall: '#3c4245', trim: '#3c4245', roof: '#464c4f' });
  const stone = k.style('concrete', { ...flat, wall: '#8f897e', trim: '#8f897e', roof: '#8f897e' }), steel = k.style('concrete', { ...flat, wall: '#6d6a63', trim: '#6d6a63', roof: '#7b7871' }), rust = k.style('concrete', { ...flat, wall: '#75695f', trim: '#75695f', roof: '#a9a59d' });
  const box = (f, a, b, t, h, s, roof = s) => { // a level or sloping bar between two points: t wide, h high, resting on them
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, x = -dz / L * t / 2, z = dx / L * t / 2, P = (p, e, y) => [p[0] + x * e, p[1] + y, p[2] + z * e];
    for (const e of [-1, 1]) f.face([P(a, e, 0), P(b, e, 0), P(b, e, h), P(a, e, h)], s, { out: [x * e, 0, z * e] });
    f.face([P(a, -1, h), P(b, -1, h), P(b, 1, h), P(a, 1, h)], roof, { flags: k.F.ROOF | k.F.FLAT, out: UP });
  };
  // By kind of deck (street, highway, footbridge): how thick it is, how wide its parapet is at the foot and on top, how high, and the iron railing on that.
  const FORM = [{ T: 1.15, W: 0.3, W1: 0.3, H: 0.72, rail: 0.52, s: conc }, { T: 1.7, W: 0.34, W1: 0.2, H: 0.85, rail: 0, s: grey }, { T: 0.55, W: 0.14, W1: 0.14, H: 0.1, rail: 1, s: conc }];
  const turn = (dx, dz) => Math.atan2(-dz, dx) * 180 / Math.PI; // the bearing of a frame whose x runs that way
  // One stretch of a deck's edge, from a to b (on the top, at the very edge; out: away from the deck): its side and the parapet on it. foot: on the bank,
  // where the street is no longer in the air but the land beside it is still lower: a retaining wall down to it. Far out only what shows from here is made.
  const edge = (a, b, out, kind, foot = false) => {
    const { T, W, W1, H, rail, s } = FORM[kind], back = out.map(v => -v), L = Math.hypot(b[0] - a[0], b[2] - a[2]), P = (p, d, y) => [p[0] - out[0] * d, p[1] + y, p[2] - out[2] * d], at = (t, d, y) => P(a.map((v, i) => v + (b[i] - v) * t), d, y), x = (a[0] + b[0]) / 2, z = (a[2] + b[2]) / 2, far = beyond(x, z);
    k.home(x, z);
    const low = p => foot ? Math.min(-T, g(p[0] + out[0] * 0.3, p[2] + out[2] * 0.3) - p[1] - 0.6) : -T; w.face([P(a, 0, low(a)), P(b, 0, low(b)), P(b, 0, H), P(a, 0, H)], s, { out }); if (far > 300) return; w.face([P(a, W, -0.1), P(b, W, -0.1), P(b, W1, H), P(a, W1, H)], s, { out: back }); w.face([P(a, 0, H), P(b, 0, H), P(b, W1, H), P(a, W1, H)], s, { flags: k.F.ROOF | k.F.FLAT, out: UP });
    if (far < 150) { n.face([P(a, -0.09, -0.32), P(b, -0.09, -0.32), P(b, -0.09, 0), P(a, -0.09, 0)], s, { flags: k.F.TRIM, out }); if (rail) n.face([P(a, -0.09, 0), P(b, -0.09, 0), P(b, 0, 0), P(a, 0, 0)], s, { flags: k.F.TRIM, out: UP }); n.face([P(a, -0.09, -0.32), P(b, -0.09, -0.32), P(b, 0, -0.32), P(a, 0, -0.32)], s, { flags: k.F.TRIM, out: DOWN }); } // a drip course along the deck
    if (!rail) return; const tx = (b[0] - a[0]) / L, tz = (b[2] - a[2]) / L, c = Math.max(1, Math.round(L / 2)), m = Math.max(1, Math.round(L / 0.5)); // an iron railing over it
    box(n, P(a, W / 2, H + rail), P(b, W / 2, H + rail), 0.09, 0.07, iron); box(n, P(a, W / 2, H + 0.12), P(b, W / 2, H + 0.12), 0.05, 0.05, iron);
    for (let j = 0; j < c; j++) { const q = at((j + 0.5) / c, W / 2, H); n.at(q[0], q[2], turn(tx, tz), q[1]).box(0, 0, 0.09, 0.09, 0, rail + 0.04, iron, { plain: true, top: false }); }
    if (far < 40) for (let j = 0; j < m; j++) { const q = at((j + 0.5) / m, W / 2, H + 0.14), r = [q[0] + tx * 0.03, q[1], q[2] + tz * 0.03]; for (const o of [out, back]) n.face([q, r, [r[0], q[1] + rail - 0.12, r[2]], [q[0], q[1] + rail - 0.12, q[2]]], iron, { out: o }); }
  };

  // The land under a street's deck, in broken stone: the ground there is painted as the street above it (the two share one paint). The drawn triangles
  // (terrain.js: two over each 4 m square) are cut to the deck, a hand's breadth beyond its sides and up to just below the road, and laid 5 cm higher.
  const clip = (P, f) => P.flatMap((p, j) => { const q = P[(j + 1) % P.length], u = f(p), v = f(q); return [...(u >= 0 ? [p] : []), ...(u * v < 0 ? [p.map((c, n) => c + (q[n] - c) * u / (u - v))] : [])]; }); // the part of a face where f is not below nought
  const bed = (D, S, top) => {
    const ends = u => { const [l, r] = reach(D, u); return [l + 0.4, -r - 0.4].map(d => { const [x, , z] = along(D, u, d); return [x, z]; }); }, L = lean(S.map(u => ends(u).flat()), 0.15).map(i => S[i]);
    for (let i = 0; i + 1 < L.length; i++) {
      const [a, b] = ends(L[i]), [d, c] = ends(L[i + 1]), Q = [a, b, c, d], X = Q.map(q => q[0]), Z = Q.map(q => q[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, dx = (c[0] + d[0]) / 2 - mx, dz = (c[1] + d[1]) / 2 - mz;
      const under = p => { const u = L[i] + (L[i + 1] - L[i]) * Math.min(1, Math.max(0, ((p[0] - mx) * dx + (p[2] - mz) * dz) / (dx * dx + dz * dz))), [x, , z, tx, tz] = along(D, u); return top(u, (p[0] - x) * tz - (p[2] - z) * tx) - 0.5 - p[1]; };
      const cut = t => Q.reduce((P, [ax, az], e) => { const [bx, bz] = Q[(e + 1) % 4], f = (x, z) => (bx - ax) * (z - az) - (bz - az) * (x - ax), sg = Math.sign(f(...Q[(e + 2) % 4])); return clip(P, p => f(p[0], p[2]) * sg); }, t);
      for (let x = Math.floor(Math.min(...X) / 4) * 4; x < Math.max(...X); x += 4) for (let z = Math.floor(Math.min(...Z) / 4) * 4; z < Math.max(...Z); z += 4) {
        const v = (i, j) => [x + i * 4, g(x + i * 4, z + j * 4) + 0.05, z + j * 4], [A, B, C, E] = [v(0, 0), v(1, 0), v(0, 1), v(1, 1)];
        for (const t of splitAD(A[1], B[1], C[1], E[1]) ? [[A, C, E], [A, E, B]] : [[A, C, B], [B, C, E]]) { const P = clip(cut(t), under); if (P.length < 3) continue; k.home(P[0][0], P[0][2]); n.face(P, stone, { flags: k.F.ROOF | k.F.FLAT, out: UP }); }
      }
    }
  };
  for (const D of DECKS) {
    if (D.kind === 3) continue; // (canal-trail.js)
    const S = stations(D, [6, 12, 2.5][D.kind]), { T, s } = FORM[D.kind], far = Math.min(...D.p.map(p => beyond(p[0], p[2]))), top = (u, d) => deckTop(D, g, u, d);
    const clear = (u, d) => { const [x, , z] = along(D, u, d); return top(u, d) - g(x, z); };
    const low = u => { const [l, r] = reach(D, u); return [l, -r].map(d => { const [x, , z] = along(D, u, d); return [x, top(u, d) - T, z]; }); }, K = lean(S.map(u => low(u).flat()), D.kind === 1 ? 0.05 + Math.max(0, far) / 2500 : 0.03).map(i => S[i]); // the lower corners of its sides, and where along it they need one
    if (far < 300) for (let i = 0; i + 1 < K.length; i++) { // underneath
      const a = K[i], b = K[i + 1], [A, B] = [low(a), low(b)]; if (Math.max(...S.filter(u => u >= a && u <= b).flatMap(u => { const [l, r] = reach(D, u); return [clear(u, 0), clear(u, l), clear(u, -r)]; })) < T * 0.6) continue;
      k.home((A[0][0] + B[1][0]) / 2, (A[0][2] + B[1][2]) / 2); w.face([A[1], B[1], B[0], A[0]], s, { flags: k.F.TRIM, out: DOWN });
    }
    if (D.kind !== 1) bed(D, S, top);
    if (D.kind === 2) { const Q = stations(D, 9), row = u => { const [l, r] = reach(D, u); return [l, (l - r) / 2, -r].map(d => { const [x, , z] = along(D, u, d); return [x, top(u, d) + 0.015, z]; }); }; // a footbridge has a floor of its own over the shared paint, which down there is a street or a lawn (cut as deckTops cuts it)
      for (let i = 0; i + 1 < Q.length; i++) { const a = row(Q[i]), b = row(Q[i + 1]); k.home(a[1][0], a[1][2]); for (const e of [0, 1]) n.face([a[e], b[e], b[e + 1], a[e + 1]], conc, { flags: k.F.ROOF | k.F.FLAT, out: UP }); } }
    // where the street leaves the ground and where it comes back to it, and the wall across under it there
    let on = 0, off = D.len; if (D.kind !== 1) { while (on < D.len / 2 && clear(on, 0) < 2.2) on += 0.5; while (off > D.len / 2 && clear(off, 0) < 2.2) off -= 0.5; if (on >= off || on === 0) on = 0; if (on >= off || off === D.len) off = D.len;
      for (const [u, sg] of [[on, 1], [off, -1]]) { if (u === 0 || u === D.len) continue; const [l0, r0] = reach(D, u), c = Math.ceil((l0 + r0) / 4), [x, , z, tx, tz] = along(D, u); k.home(x, z); const p = (d, e) => { const [X, , Z] = along(D, u, d); return [X, e ? top(u, d) - T + 0.05 : Math.min(g(X, Z), g(X + tx * sg * 1.5, Z + tz * sg * 1.5)) - 0.5, Z]; };
        for (let j = 0; j < c; j++) { const a = -r0 + (l0 + r0) * j / c, b = -r0 + (l0 + r0) * (j + 1) / c; w.face([p(a, 0), p(b, 0), p(b, 1), p(a, 1)], s, { out: [tx * sg, 0, tz * sg] }); } } }
    const near = D.kind === 2 ? 0.25 : 1.2; // (closer than this another street's deck carries on)
    for (const sg of [1, -1]) {
      const E = u => sg * reach(D, u)[sg > 0 ? 0 : 1], open = S.filter(u => clear(u, E(u)) > 0.75); if (open.length < 2) continue;
      const s0 = Math.max(0, open[0] - 2), s1 = Math.min(D.len, open.at(-1) + 2), U = [...new Set([s0, ...S.filter(u => u > s0 + 0.5 && u < s1 - 0.5 && Math.abs(u - on) > 0.4 && Math.abs(u - off) > 0.4), ...[on, off].filter(u => u > s0 && u < s1), s1])].sort((a, b) => a - b), at = u => { const [x, , z] = along(D, u, E(u)); return [x, top(u, E(u)), z]; }, out = (a, b) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[2] - a[2]) / L * sg, 0, -(b[0] - a[0]) / L * sg]; };
      const way = U.slice(1).map((v, i) => { const a = at(U[i]), b = at(v), o = out(a, b); return D.kind !== 1 && joined(D, (a[0] + b[0]) / 2 + o[0] * near, (a[2] + b[2]) / 2 + o[2] * near) ? 0 : v <= on || U[i] >= off ? 2 : 1; }), V = U.map((u, i) => i).filter(i => way[i] !== way[i - 1] || way[i] === 2 || K.includes(U[i])); // each stretch: 0 another deck carries on there, 1 in the air, 2 on the bank
      for (let i = 0; i + 1 < V.length; i++) if (way[V[i]]) { const a = at(U[V[i]]), b = at(U[V[i + 1]]); edge(a, b, out(a, b), D.kind, way[V[i]] === 2); }
      if (far < 300) for (const u of [s0, s1]) { const [x, , z, tx, tz] = along(D, u, E(u) - sg * 0.2), y = top(u, E(u)); if (D.kind !== 1 && joined(D, x + tz * sg * (near + 0.3), z - tx * sg * (near + 0.3))) continue; k.home(x, z); const f = w.at(x, z, turn(tx, tz), y), [b, d, h] = [[0.7, 0.62, 1.3], [0.7, 0.5, 1], [0.34, 0.34, 1.2]][D.kind]; f.box(0, 0, b, d, Math.min(-T, g(x, z) - y - 0.5), h, s, { plain: true }); if (D.kind !== 1) f.near.box(0, 0, b + 0.12, d + 0.12, h, h + 0.12, s, { plain: true }); } // a post at each end
    }
  }
  for (const t of FILL) { const p = [0, 3, 6].map(i => [t[i] / 10, t[i + 1] / 10 - FORM[0].T, t[i + 2] / 10]); k.home(p[0][0], p[0][2]); w.face(p, conc, { flags: k.F.TRIM, out: DOWN }); }
  for (const R of RIMS) for (let i = 0, n = R.length / 3; i < n; i++) { // the open edges of what joins two decks
    const P = j => [R[j * 3] / 10, R[j * 3 + 1] / 10, R[j * 3 + 2] / 10], a = P(i), b = P((i + 1) % n), L = Math.hypot(b[0] - a[0], b[2] - a[2]), c = Math.ceil(L / 4), out = [(b[2] - a[2]) / L, 0, -(b[0] - a[0]) / L], m = t => a.map((v, q) => v + (b[q] - v) * t);
    for (let j = 0; j < c; j++) { const p = m(j / c), q = m((j + 1) / c), h = m((j + 0.5) / c); if (h[1] - g(h[0] + out[0], h[2] + out[2]) > 0.75 && !joined(null, h[0] + out[0] * 1.2, h[2] + out[2] * 1.2)) edge(p, q, out, 0); }
  }

  // piers: a row of columns under a beam
  for (const [y, ...v] of PIERS) {
    const p = []; for (let i = 0; i < v.length; i += 2) p.push([v[i] / 10, v[i + 1] / 10]); const a = p[0], b = p.at(-1), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), under = y / 10 - 1.1, far = beyond(x, z); k.home(x, z);
    const f = w.at(x, z, turn((b[0] - a[0]) / L, (b[1] - a[1]) / L), 0); f.box(0, 0, L + 1.7, 1.2, under - 1.15, under, grey, { plain: true, top: false }); if (far < 300) f.cap([[-L / 2 - 0.85, -0.6], [L / 2 + 0.85, -0.6], [L / 2 + 0.85, 0.6], [-L / 2 - 0.85, 0.6]], under - 1.15, grey, { up: false, flags: k.F.TRIM });
    for (const [X, Z] of p) { const e = (X - x) * (b[0] - a[0]) / L + (Z - z) * (b[1] - a[1]) / L; f.cyl(e, 0, 0.5, g(X, Z) - 0.4, under - 1.1, grey, { n: far < 60 ? 9 : far < 300 ? 7 : 5, cap: false }); }
  }

  // the rails (the ties under them are paint: ../ground.js)
  for (const T of TRACKS) {
    const p = []; for (let i = 0; i < T.length; i += 2) p.push([T[i] / 10, T[i + 1] / 10]);
    const r = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.ceil(L / 12); for (let j = 1; j <= c; j++) r.push([a[0] + (b[0] - a[0]) * j / c, a[1] + (b[1] - a[1]) * j / c]); }
    const q = lean(r.map(([x, z]) => [x, g(x, z), z]), 0.04).map(i => r[i]);
    const N = q.map((_, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }), Y = q.map(([x, z]) => g(x, z) - 0.03);
    for (let i = 0; i + 1 < q.length; i++) { const x = (q[i][0] + q[i + 1][0]) / 2, z = (q[i][1] + q[i + 1][1]) / 2; if (beyond(x, z) > 160) continue; k.home(x, z); for (const o of [-0.7175, 0.7175]) { const P = j => [q[j][0] + N[j][0] * o, Y[j], q[j][1] + N[j][1] * o]; box(n, P(i), P(i + 1), 0.075, 0.21, rust, rust); } }
  }

  // the gantries: two masts and a lattice beam across the tracks, an insulator over each
  for (const [x0, z0, x1, z1, h] of GANTRIES.map(v => v.map(c => c / 10))) {
    const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, X = (x0 + x1) / 2, Z = (z0 + z1) / 2; k.home(X, Z); const f = n.at(X, Z, turn(dx, dz), 0), c = Math.max(4, Math.round(L / 1.6)), y0 = h - 0.95;
    for (const e of [-1, 1]) { const X1 = X + dx * L / 2 * e, Z1 = Z + dz * L / 2 * e; f.box(L / 2 * e, 0, 0.32, 0.32, g(X1, Z1) - 0.3, h + 0.35, steel, { plain: true }); }
    for (const y of [y0, h - 0.12]) f.box(0, 0, L, 0.16, y, y + 0.12, steel, { plain: true, sides: i => i % 2 ? false : null });
    if (beyond(X, Z) < 150) for (let i = 0; i < c; i++) { const a = -L / 2 + L * i / c, b = a + L / c, [u, v] = i % 2 ? [h - 0.06, y0 + 0.06] : [y0 + 0.06, h - 0.06]; for (const o of [1, -1]) f.face([[a, u - 0.05, 0], [b, v - 0.05, 0], [b, v + 0.05, 0], [a, u + 0.05, 0]], steel, { out: [0, 0, o] }); }
  }
}
