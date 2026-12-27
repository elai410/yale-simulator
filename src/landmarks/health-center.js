// Yale Health Center, 55 Lock Street (Mack Scogin Merrill Elam, 2010): a three-cornered block of dark iron-spot brick laid in ridged courses, its
// walls leaning and cut into, with windows of every width. Plan and heights off the laser scan; every opening measured on the architects' photographs
// (Timothy Hursley, 2010) and their pictures of the finished brickwork, straightened to elevations. No photograph shows the north
// front, the north wing's back and garage side or the roof from above: they stay plain.
import { pane, stuff } from './arts-parts.js';

export const name = 'Yale Health Center', replaces = ['w217340232', 'm6244']; // (m6244: terrace, canopy and the wing's overhang, as the laser saw them)
const TOP = 19.7, LOW = 14.8, FOOT = -4.5; // over the scan's ground, 1 m below the map's zero; the land here lies at about 0.8

export function build(k) {
  k.home(-15, -577); const F = k.F, f = k.at(-14.71, -577.49, 21.8, -1), P = { flags: F.PLAIN }, T = { flags: F.TRIM };
  const brick = stuff(k, '#4b5259', { mat: 'clapboard', roof: '#8b8a86' }), dark = stuff(k, '#24272a'), metal = stuff(k, '#3a3d40', { roof: '#77777a' }), soffit = stuff(k, '#2e3134'), slat = stuff(k, '#34373a');
  const glass = stuff(k, '#2a2d30', { glass: '#5f7a80', win: { type: 'ribbon' } });

  // A wall as a sheet between a line at its foot (y = 0) and one at its top, so it may lean and twist: at(u, y, out) is the point u metres along the top line
  const sheet = (a, b, A = a, B = b) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), N = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], mix = (p, q, t) => p + (q - p) * t;
    const at = (u, y, o = 0) => { const t = u / L, h = y / TOP; return [mix(mix(a[0], b[0], t), mix(A[0], B[0], t), h) + N[0] * o, y, mix(mix(a[1], b[1], t), mix(A[1], B[1], t), h) + N[1] * o]; };
    // a piece of it, corners [u, y] in order; and an opening u0..u1, y0..y1: a dark reveal, and the glass set to its right, as the deep jambs show; lean: how far its top is pushed along
    const uv = p => p.map(([u, y]) => [-u, y, 99, 0]), piece = (p, s = brick, o = 0) => f.face(p.map(([u, y]) => at(u, y, o)), s, { ...P, out: [N[0], 0, N[1]], uv: uv(p) });
    const win = (u0, u1, y0, y1, { lean = 0, cols = Math.max(1, Math.round((u1 - u0) / 1.25)), jamb = Math.min(0.22, (u1 - u0) * 0.2) } = {}) => { const q = [[u0, y0], [u1, y0], [u1 + lean, y1], [u0 + lean, y1]]; piece(q, dark, 0.03);
      const g = [[u0 + jamb, y0 + 0.05], [u1 - 0.05, y0 + 0.05], [u1 + lean - 0.05, y1 - 0.12], [u0 + lean + jamb, y1 - 0.12]], W = Math.max(0.6, cols - 0.1) * 1.4, H = Math.min(3, y1 - y0); f.face(g.map(([u, y]) => at(u, y, 0.06)), glass, { flags: F.ONE, out: [N[0], 0, N[1]], uv: [[W / 2, 0, H, W], [-W / 2, 0, H, W], [-W / 2, H, H, W], [W / 2, H, H, W]] }); };
    return { at, piece, win, L, N }; };
  const level = (ring, y, s = metal, up = true) => f.cap(ring, y, s, { flags: up ? F.ROOF | F.FLAT : F.PLAIN, up });
  const rows = (w, y0, y1, list) => { for (const [a, b] of list) w.win(a, b, y0, y1); };

  // ---- Lock Street, opposite the cemetery wall: a long leaning block, a dark cleft, a taller-looking square one
  const W = [-32.9, 8.2], S = [24.1, 48.2], d = [0.8186, 0.5744], on = (u, back = 0) => [W[0] + d[0] * u + d[1] * back, W[1] + d[1] * u - d[0] * back];
  const A = sheet(W, S), E = A.L; // u = 0 at the western corner, which leans out over its own foot
  A.piece([[3.98, 4], [28, 4], [28, TOP], [0, TOP]]); A.piece([[28, 4], [49.2, 4], [49.2, TOP], [28, TOP]]); A.piece([[49.2, 4], [51.5, 4], [51.5, 10.5], [49.2, 10.5]]);
  A.piece([[55.3, FOOT], [E, FOOT], [E, TOP], [55.3, TOP]]); A.piece([[53.6, 13.1], [55.3, 13.1], [55.3, TOP], [53.6, TOP]]);
  { const g = sheet(on(4.8, 1.4), on(51.5, 1.4)); g.piece([[0, FOOT], [g.L, FOOT], [g.L, 4], [0, 4]]); level([on(3.98), on(51.5), on(51.5, 1.4), on(3.98, 1.4)], 4, soffit, false); for (const [a, b] of [[4.2, 5.6], [9.2, 10.8]]) g.win(a, b, 0.9, 3.7); }
  A.win(5.3, 8, 14.5, 17.4); A.win(10, 17.4, 14.6, 17.3, { cols: 6 }); A.piece([[10.2, 13.5], [17.4, 13.5], [17.4, 14.6], [10.1, 14.6]], metal, 0.05); A.win(10.4, 17.4, 11.3, 13.5, { cols: 6 });
  A.win(20.7, 22.1, 14.6, 17.3); A.win(20.8, 21.7, 6.9, 14.5, { cols: 1, lean: -0.3 }); A.win(25, 49.15, 15.2, 17.2, { cols: 14 }); A.win(2.35, 7.8, 11.1, 12.7, { cols: 4, jamb: 0.05, lean: 0 });
  rows(A, 10, 13, [[19, 19.8], [27.5, 28.9], [29.3, 29.9], [32.2, 32.9], [40.4, 41]]); rows(A, 5.5, 8.3, [[5.7, 6.5], [8.5, 9.6], [10, 10.5], [12.8, 13.4], [15.7, 16.9], [17.3, 17.8], [28, 28.6], [31, 32.1], [32.7, 33.2], [38.6, 40], [40.4, 41]]);
  for (const [u0, u1, lean] of [[23.4, 25.9, -0.7], [36, 37.8, -0.4]]) { A.win(u0, u1, 10, 13.2, { lean, cols: 2 }); A.piece([[u0 + 0.2, 8.9], [u1 + 0.2, 8.9], [u1, 10], [u0, 10]], dark, 0.05); A.win(u0 + 0.3, u1 + 0.3, 6.1, 8.9, { lean: -0.2, cols: 2 }); }
  A.win(43.7, 49.15, 10, 12.9, { cols: 4 }); A.piece([[43.8, 8.8], [48, 8.8], [48, 10], [43.8, 10]], metal, 0.05); A.win(43.9, 48, 6.2, 8.8, { cols: 3 });
  rows(A, 14.6, 17.4, [[56.2, 57.5], [58, 59.4], [61.7, 63], [65.4, 66.8]]); rows(A, 10, 12.9, [[57.4, 58.3], [58.8, 59.7], [63, 63.8], [65.5, 66.3], [66.9, 67.8]]); rows(A, 5.2, 8.1, [[57.4, 58.3], [58.8, 59.7], [61.5, 62.4], [65.5, 66.3], [66.9, 67.8]]); rows(A, 0.9, 3.6, [[57.4, 58.3], [58.8, 59.7], [62.2, 63.2], [64.6, 65.6], [66.8, 67.8]]);
  // the cleft: its two sides, a glazed back with dark spandrels, the lower block's terrace
  { const l = sheet(on(49.2), on(49.2, 6)), r = sheet(on(53.6, 6), on(53.6)), b = sheet(on(49.2, 6), on(55.3, 6)), q = sheet(on(51.5), on(51.5, 6)), r2 = sheet(on(55.3, 6), on(55.3));
    l.piece([[0, 10.5], [6, 10.5], [6, TOP], [0, TOP]]); q.piece([[0, FOOT], [6, FOOT], [6, 10.5], [0, 10.5]]); r.piece([[0, 13.1], [6, 13.1], [6, TOP], [0, TOP]]); r2.piece([[0, FOOT], [6, FOOT], [6, 13.1], [0, 13.1]]); level([on(53.6), on(55.3), on(55.3, 6), on(53.6, 6)], 13.1, soffit, false); level([on(49.2), on(51.5), on(51.5, 6), on(49.2, 6)], 10.5);
    b.piece([[0, FOOT], [6.1, FOOT], [6.1, TOP], [0, TOP]], dark); b.win(2.4, 5.9, 13.6, 17.2, { cols: 3 }); b.win(2.4, 5.9, 9.4, 11.8, { cols: 3 }); }

  // ---- the corner by Canal Street: a face three storeys of balconies break out of, each to a point of its own
  const C = [32.9, 36.1], B = sheet(S, C), Q = B.L / 14.9; { B.piece([[0, FOOT], [B.L, FOOT], [B.L, TOP], [0, TOP]]);
    B.piece([[2.5, 16.6], [8.7, 16.2], [8.4, TOP - 0.15], [2.9, TOP - 0.15]].map(([u, y]) => [u * Q, y]), dark, 0.03); B.win(2.8 * Q, 8.5 * Q, 16.9, TOP - 0.2, { cols: 4, jamb: 0.05 });
    const bay = (u0, un, u1, y0, y1, out, top = y1) => { const p = [[u0, 0], [u0 + 0.05, out * 0.75], [un, out], [u1, 0]].map(([u, o]) => (y => B.at(u * Q, y, o))); // from the wall out to its nose and back
      for (let i = 0; i < 3; i++) { const a = p[i](0), b = p[i + 1](0), L = Math.hypot(b[0] - a[0], b[2] - a[2]), t = i === 2 ? y1 : top; f.face([p[i](y0), p[i + 1](y0), p[i + 1](i === 2 ? y1 - 0.25 : t), p[i](t)], brick, { ...P, out: [-(b[2] - a[2]), 0, b[0] - a[0]], uv: [[0, y0, 99, 0], [-L, y0, 99, 0], [-L, y1, 99, 0], [0, y1, 99, 0]] }); }
      for (const [y, s, up] of [[y0, soffit, -1], [y1 - 0.3, metal, 1]]) f.face(p.map(q => q(y)), s, { ...P, out: [0, up, 0] }); };
    bay(1.8, 6, 9.1, 14, 16.9, 1.6); bay(4.2, 7.4, 10.8, 9.7, 12.2, 1.6); bay(0.02, 4.2, 11, 4.9, 7.4, 1.3);
    for (const [u0, u1, u2, y0, y1] of [[4.3, 7.6, 10.7, 12.2, 13.95], [4.2, 7.3, 11, 7.45, 9.65]]) { B.win(u0 * Q, u1 * Q, y0, y1, { cols: 3, jamb: 0.05 }); B.piece([[u1, y0], [u2, y0], [u2, y1], [u1, y1]].map(([u, y]) => [u * Q, y]), dark, 0.03); for (let y = y0 + 0.1; y < y1; y += 0.2) B.piece([[u1, y], [u2, y], [u2, y + 0.09], [u1, y + 0.09]].map(([u, v]) => [u * Q, v]), slat, 0.12); } // glass, and louvres beside it
    for (const [a, b, y0, y1] of [[13, 14.3, 15, 17.4], [12.2, 13.2, 10.6, 13.3], [12.2, 13.2, 6.2, 8.9], [12.2, 13.2, 1.9, 4.6], [4.2, 5.7, 1.8, 4.5], [7.7, 8.7, 1.8, 4.5], [9.2, 10.3, 1.8, 4.5]]) B.win(a * Q, b * Q, y0, y1, { cols: 1 }); }

  // ---- Canal Street: four rows of windows, a deep two-storey balcony, and an end that leans back under its top storey
  const N0 = [29.2, -8.1], D = sheet(C, N0), Z = D.L, e = Z - 3.2, u4 = Z - 0.6; for (const p of [[[0, FOOT], [12, FOOT], [12, TOP], [0, TOP]], [[12, FOOT], [28, FOOT], [28, 6.7], [12, 6.7]], [[12, 9.3], [17.3, 9.3], [17.3, TOP], [12, TOP]], [[17.3, 14], [25, 14], [25, TOP], [17.3, TOP]], [[25, 9.3], [28, 9.3], [28, TOP], [25, TOP]], [[28, FOOT], [e, FOOT], [e, TOP], [28, TOP]], [[e, FOOT], [Z, FOOT], [Z, 6.2], [e, 6.2]], [[e, 6.2], [u4, 13.9], [e, 13.9]], [[e, 13.9], [Z, 13.9], [Z, TOP], [e, TOP]]]) D.piece(p);
  rows(D, 15, 17.7, [[6.4, 7.3], [10.6, 11.4], [12.5, 13.3], [16.5, 17], [19.3, 20.4], [24.3, 25.3], [29.3, 29.7], [30.3, 31], [38.2, 39.3], [41.1, 41.9]]); D.win(26.9, 28.4, 15, 17.7, { cols: 1 }); D.win(34, 36.4, 15, 17.7);
  rows(D, 10.7, 13.5, [[4.3, 5], [6.5, 7.2], [7.7, 8.7], [13.3, 14], [14.5, 15.2], [26, 26.9], [31.2, 32.2], [34.1, 35.3], [35.7, 36.8], [37.9, 39]]); rows(D, 6.3, 9, [[4, 4.7], [6.4, 7], [8.3, 9.2], [29.7, 30.7], [37, 38]]); rows(D, 1.9, 4.6, [[4, 4.5], [12.9, 13.6], [14.2, 14.9], [17, 17.6], [18, 18.7]]); D.win(6.2, 7.7, 1.9, 4.6);
  { const h = 3.4, p = (u, y, o) => D.at(u, y, -o), wall = (u0, u1, y0, y1, o0, o1, s, out) => f.face([p(u0, y0, o0), p(u1, y0, o1), p(u1, y1, o1), p(u0, y1, o0)], s, { ...P, out }), n = [D.N[0], 0, D.N[1]], al = [(N0[0] - C[0]) / Z, 0, (N0[1] - C[1]) / Z], back = al.map(v => -v);
    wall(12, 28, 6.2, 14, h, h, metal, n); 
    const pan = sheet([D.at(12, 0, -h)[0], D.at(12, 0, -h)[2]], [D.at(28, 0, -h)[0], D.at(28, 0, -h)[2]]); pan.win(0.2, 15.8, 6.8, 9.2, { cols: 10, jamb: 0.05 }); pan.win(5.6, 12.7, 9.5, 13.8, { cols: 5, jamb: 0.05 });
    f.face([p(12, 6.2, 0), p(28, 6.2, 0), p(28, 6.2, h), p(12, 6.2, h)], metal, { ...P, out: [0, 1, 0] }); f.face([p(12, 6.7, 0.3), p(28, 6.7, 0.3), p(28, 6.2, 0.3), p(12, 6.2, 0.3)], brick, { ...P, out: back.map((v, i) => i === 1 ? 0 : -n[i]) }); f.face([p(12, 6.7, 0), p(28, 6.7, 0), p(28, 6.7, 0.3), p(12, 6.7, 0.3)], brick, { ...T, out: [0, 1, 0] });
    for (const [u0, u1, y] of [[12, 17.3, 9.3], [17.3, 25, 14], [25, 28, 9.3]]) f.face([p(u0, y, 0), p(u1, y, 0), p(u1, y, h), p(u0, y, h)], soffit, { ...P, out: [0, -1, 0] }); wall(12, 12, 6.2, 9.3, 0, h, brick, al); wall(28, 28, 6.2, 9.3, 0, h, brick, back); wall(17.3, 17.3, 9.3, 14, 0, h, brick, al); wall(25, 25, 9.3, 14, 0, h, brick, back);
    for (const y of [7.15, 7.6]) f.near.face([p(12, y, 0.12), p(28, y, 0.12), p(28, y + 0.05, 0.12), p(12, y + 0.05, 0.12)], metal, { ...T, out: n }); }
  // the end over the cleft, and the cleft's terrace behind one storey of wall
  const I = [4.8, -6.6], n0 = [28.1, -13.7], n1 = [27.1, -33.7], w0 = [7, -10.2]; { const s = 3.2, u = [0, 0, -1], v = (q, y, o) => [q[0], y, q[1] + o];
    f.face([v(N0, 6.2, s), v(I, 6.2, s), v(I, 13.9, 0.6), v(N0, 13.9, 0.6)], brick, { ...P, out: u }); f.face([v(N0, 13.9, 0), v(I, 13.9, 0), v(I, TOP, 0), v(N0, TOP, 0)], brick, { ...P, out: u }); f.face([v(N0, 13.9, 0), v(I, 13.9, 0), v(I, 13.9, 0.6), v(N0, 13.9, 0.6)], soffit, { ...P, out: [0, -1, 0] });
    const g = sheet(N0, n0); g.piece([[0, FOOT], [g.L, FOOT], [g.L, 6.2], [0, 6.2]]); level([[N0[0], N0[1] + s], N0, n0, w0, I, [I[0], I[1] + s]], 6.05); }

  // ---- the lower north block: only its Canal Street side and the glass corner by the cleft are on photographs
  const M = sheet(n0, n1), X = [1.3, -31.6], Y = sheet(n1, X), V = sheet(w0, n0); M.piece([[0, FOOT], [M.L, FOOT], [M.L, LOW], [0, LOW]]); Y.piece([[0, FOOT], [Y.L, FOOT], [Y.L, LOW], [0, LOW]]); V.piece([[0, 6], [V.L, 6], [V.L, LOW], [0, LOW]]);
  rows(M, 10, 12.9, [[3.2, 4.1], [6.6, 7.6]]); M.win(10.4, 14.6, 10, 12.9, { cols: 3 }); rows(M, 5.4, 8.1, [[5.1, 5.7], [6.8, 7.7], [9.9, 10.9]]); M.win(0.05, 1.6, 6.3, 8.8, { cols: 1, jamb: 0.05 }); V.win(V.L - 5.2, V.L - 0.05, 6.4, 8.8, { cols: 4, jamb: 0.05 });

  // ---- the way in from Ashmun Street: a hollow curve of glass three storeys high under a band of brick, and a wing on posts you can walk below
  const curve = [[-27.9, -8.6], [-22.8, -10.9], [-18, -13.3], [-13.8, -16.7], [-10.8, -20.2], [-9, -23.8], [-8.6, -27], [-9.8, -31], [-11, -35.6], [-12.4, -41.9]], loop = curve.slice().reverse(); // left to right as seen from the drive
  const U = [0]; for (let i = 1; i < loop.length; i++) U.push(U[i - 1] + Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]));
  loop.slice(1).forEach((b, i) => { const a = loop[i], s = sheet(a, b), box = i < 2, y1 = i < 4 ? LOW : TOP;
    if (box) s.piece([[0, 8.8], [s.L, 8.8], [s.L, LOW], [0, LOW]]); // the wing: brick on posts
    else { s.piece([[0, i < 4 ? 13.9 : 14.2], [s.L, i < 4 ? 13.9 : 14.2], [s.L, y1], [0, y1]]); s.piece([[0, FOOT], [s.L, FOOT], [s.L, 14.2], [0, 14.2]], metal, -0.02); const cols = Math.max(2, Math.round(s.L / 1.1)); for (const [y0, y1] of i < 4 ? [[0.2, 4.2], [5.5, 9.2], [10.5, 13.9]] : [[0.2, 4.65], [4.65, 9.4], [9.4, 14.2]]) s.win(0.02, s.L - 0.02, y0, y1, { cols, jamb: 0.02 }); } });
  { const box = sheet(loop[0], loop[1]); box.win(3.3, 4.2, 9.9, 12.7); const b2 = sheet(loop[1], loop[2]); b2.win(0.6, 1.3, 9.9, 12.7); b2.win(1.8, 2.5, 9.9, 12.7);
    const top = sheet(loop[7], loop[8]); top.win(1.4, top.L - 0.4, 15.4, 17.4, { cols: 3 }); const t5 = sheet(loop[5], loop[6]); t5.win(1.6, 3, 15.4, 17); }
  const c2 = loop[2], end = [-0.9, -42.6], e1 = [0.8, -37], foot = sheet(c2, X); { const a = sheet(end, loop[0]), b = sheet(X, e1), c = sheet(e1, end); for (const s of [a, b, c]) s.piece([[0, 8.8], [s.L, 8.8], [s.L, LOW], [0, LOW]]); level([loop[0], loop[1], c2, X, e1, end], 8.8, soffit, false);
    const g = sheet(X, c2); g.piece([[0, FOOT], [g.L, FOOT], [g.L, 8.8], [0, 8.8]]); for (const [x, z] of [[-10.2, -40.6], [-1.8, -41.2], [-0.4, -36.2]]) f.cyl(x, z, 0.28, FOOT, 8.8, metal, { n: 10, cap: false }); }
  // where the band steps up to the main roof, over the lower one
  { const s = sheet(I, loop[4]); s.piece([[0, LOW - 0.1], [s.L, LOW - 0.1], [s.L, TOP], [0, TOP]]); }
  // the low roof the scan has beside the wing, and the thin canopy before the doors
  f.prism([[-12, -48.1], [0.6, -48.5], [1, -42.8], [-11.5, -42.4]], 5, 5.3, metal, { plain: true }); for (const [x, z] of [[-11, -47.4], [-0.2, -47.7]]) f.cyl(x, z, 0.2, FOOT, 5, metal, { n: 8, cap: false });
  f.prism([[-25.4, -11.4], [-9.1, -27.4], [-8.4, -27.2], [-9.5, -21.4], [-11.4, -18.7], [-18, -13], [-24.7, -10.5]], 3.55, 3.8, metal, { plain: true }); for (const t of [0.08, 0.28, 0.48, 0.68, 0.88]) f.cyl(-24.8 + 15.6 * t, -11.6 - 15.3 * t, 0.09, FOOT, 3.55, metal, { n: 6, cap: false }); // the canopy: outline off the scan, thin posts as photographed

  // ---- the western face, towards Ashmun Street: it leans out as it rises; over it a screen of louvres before an open terrace
  const G = sheet([-26.4, -7.6], [-28.8, 11.05], [-27.9, -8.6], W), v = u => u * G.L / 16, H = 14.8; { const p = q => q.map(([u, y]) => [v(u), y]);
    for (let i = 0; i < 16; i++) for (const [y0, y1] of [[FOOT, 0], [0, 3.6], [3.6, 6.4], [6.4, 9.2], [9.2, 12], [12, H]]) if (i < 12 || y0 > 3) G.piece(p([[i, y0], [i + 1, y0], [i + 1, y1], [i, y1]])); // (a net: the wall twists)
    G.piece(p([[12, FOOT], [12.2, FOOT], [12.2, 3.6], [12, 3.6]])); f.face([[-27.9, FOOT, -8.6], G.at(0, FOOT), [-27.9, TOP, -8.6]], brick, { ...P, out: [-1, 0, -0.6] }); f.face([[-27.9, FOOT, -8.6], G.at(0, FOOT), [-27.9, TOP, -8.6]], brick, { ...P, out: [1, 0, 0.6] }); for (const [a, b, y0, y1, c] of [[3.3, 4.6, 9.8, 12.8], [7, 7.9, 9.8, 12.9], [10, 15.9, 11.1, 12.8, 5], [2.3, 3.6, 4.9, 7.9], [4.1, 4.6, 4.9, 7.9], [6.6, 7.5, 4.9, 7.9], [10.7, 11.8, 4.9, 7.9], [1.5, 2.3, 0.4, 3.2], [2.7, 3.2, 0.4, 3.2], [8.1, 9, 0.4, 3.2]]) G.win(v(a), v(b), y0, y1, c ? { cols: c, jamb: 0.05 } : {});
    const j = G.at(v(12.2), 0), g = sheet([j[0], j[2]], on(4.8, 1.4)); g.piece([[0, FOOT], [g.L, FOOT], [g.L, 4.5], [0, 4.5]]); for (const q of [-1, 1]) f.face([[j[0], FOOT, j[2]], G.at(v(11), FOOT, -0.03), G.at(v(11), 4.5, -0.03), [j[0], 4.5, j[2]]], brick, { ...P, out: [q, 0, q * 0.6] }); f.face([G.at(v(12.2), 3.6), G.at(v(16), 3.6), [...on(3.98)].flatMap((q, i) => i ? [4, q] : [q]), [...on(4.8, 1.4)].flatMap((q, i) => i ? [4, q] : [q])], soffit, { ...P, out: [0, -1, 0] });
    for (let i = 0; i < 17; i++) { const y = H + 0.2 + i * 0.28; for (const o of [0, -0.02]) { const q = [[0, y], [16, y], [16, y + 0.13], [0, y + 0.13]].map(([u, h]) => G.at(v(u), h, o)); f.face(q, slat, { ...T, out: (o ? [-1, 1] : [1, 1]).flatMap((s, m) => m ? [0, G.N[1] * (o ? -1 : 1)] : [G.N[0] * s]) }); } }
    for (let i = 0; i <= 8; i++) { const a = G.at(v(i * 2), H, -0.15), b = G.at(v(i * 2), TOP - 0.1, -0.15), c = 0.08; f.loft([[a[0] - c, a[2] - c], [a[0] + c, a[2] - c], [a[0] + c, a[2] + c], [a[0] - c, a[2] + c]], H, [[b[0] - c, b[2] - c], [b[0] + c, b[2] - c], [b[0] + c, b[2] + c], [b[0] - c, b[2] + c]], TOP - 0.1, slat, T); }
    const t0 = [-22.8, -10.9], t1 = on(8.5), b = sheet(t0, t1); b.piece([[0, H], [b.L, H], [b.L, TOP], [0, TOP]]); level([[-27.6, -8.4], t0, t1, on(1)], H); for (const [p0, p1] of [[t1, on(0)], [[-27.9, -8.6], t0]]) { const s = sheet(p0, p1); s.piece([[0, H], [s.L, H], [s.L, TOP], [0, TOP]], brick, -0.05); }
    // the roof, with the scan's housings on it
    level([t0, t1, on(49.2), on(49.2, 6), on(53.6, 6), on(53.6), S, C, N0, I, ...loop.slice(4, 8)], TOP - 0.02, brick); }
  level([loop[4], loop[3], c2, X, n1, n0, w0, I], LOW - 0.02, brick); f.near.band([n1, X], LOW, 0.01, 0.01, brick);
  for (const [r, y] of [[[[-11.6, 3.7], [-9.3, -0.1], [-4, 0], [0.4, -1], [3.6, 0.5], [7.3, 5], [15.6, 11.1], [19.5, 11.1], [27.3, 21.4], [25.3, 24.4], [21, 30], [16.3, 29.6], [9.8, 26.2], [9.1, 22.3], [-3, 13], [-3.4, 9.5]], 24.6], [[[-18, 4.1], [-12.5, -2.8], [-9.3, -0.1], [-11.6, 3.7], [-4.2, 9.3], [-6, 12.9]], 23], [[[-8.4, -12], [-4.6, -16.5], [-4.9, -24.5], [-0.6, -24.6], [4.8, -14.7], [5.2, 0.4], [0.4, -1], [-9.5, -8.9]], 24.5]]) f.prism(r, LOW, y, metal, { plain: true });
}
