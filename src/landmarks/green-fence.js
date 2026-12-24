// The fence round the New Haven Green: grey granite posts, and between them black iron rails with crossed bars. Its lines are
// OpenStreetMap's, open at the corners and wherever a path comes in; it follows the land.
export const name = 'The Green: fence';
const LINES = [[[252.5, 258.2], [188.2, 376.3]], [[184.7, 383.2], [147.5, 451.6]], [[172.1, 210.1], [249.4, 253.3]], [[112.3, 460.1], [56.3, 428.4]], [[28.9, 419.3], [-12.1, 396]], [[35, 133.3], [118.4, 179.7], [116.5, 183.1], [124.2, 187.4], [126.1, 184], [148.4, 196.3]],
  [[-14.5, 394.6], [-54.6, 371.8], [-53, 369.3], [-82.3, 353.1]], [[-39.5, 258.6], [28.5, 136.5]], [[-84.5, 346.3], [-87.6, 343.9], [-41.6, 262.7]]], BAY = 6.4, UP = { flags: 16, out: [0, 1, 0] };

export function build(k) {
  const S = wall => k.style('limestone', { wall, trim: wall, roof: wall, roofMat: 'flat', mat: 'plain', win: { type: 'none' }, base: null, cornice: null }), stone = S('#9b9b9a'), iron = S('#3a3a3b'), w = k.at(0, 0, 0, 0).near; // (world coordinates)
  for (const line of LINES) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], n = 2 * Math.max(1, Math.round(L / BAY)), last = i + 2 === line.length;
    const at = t => { const x = a[0] + u[0] * t, z = a[1] + u[1] * t; return [x, k.ground(x, z), z]; }, sq = (p, r) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([c, d]) => [p[0] + (u[0] * c + v[0] * d) * r, p[2] + (u[1] * c + v[1] * d) * r]);
    // a flat bar from height y0 at p to y1 at q, h high, between d0 and d1 across the fence, seen from both sides
    const bar = (p, y0, q, y1, h, d0, d1) => { for (const [d, e] of [[d0, -1], [d1, 1]]) { const P = (c, y) => [c[0] + v[0] * d, c[1] + y, c[2] + v[1] * d]; w.face([P(p, y0), P(q, y1), P(q, y1 + h), P(p, y0 + h)], iron, { flags: 16, out: [v[0] * e, 0, v[1] * e] }); } };
    for (let j = 0; j <= n; j++) {
      const p = at(j / n * L); k.home(p[0], p[2]); if (j === n && !last) break;
      if (j % 2) w.prism(sq(p, 0.032), p[1] - 0.4, p[1] + 0.94, iron, { plain: true }); else { w.prism(sq(p, 0.15), p[1] - 0.6, p[1] + 1, stone, { plain: true, top: false }); w.loft(sq(p, 0.15), p[1] + 1, sq(p, 0.07), p[1] + 1.1, stone, { flags: 16, top: true }); }
      if (j === n) break; const q = at((j + 1) / n * L), T = d => [[p, -1], [q, -1], [q, 1], [p, 1]].map(([c, e]) => [c[0] + v[0] * e * 0.03, c[1] + d, c[2] + v[1] * e * 0.03]);
      bar(p, 0.83, q, 0.83, 0.055, -0.03, 0.03); w.face(T(0.885), iron, UP); bar(p, 0.15, q, 0.15, 0.05, -0.02, 0.02);
      for (let c = 0; c < 2; c++) { const A = at((j + c / 2) / n * L), B = at((j + (c + 1) / 2) / n * L); bar(A, 0.18, B, 0.8, 0.045, 0.008, 0.026); bar(A, 0.8, B, 0.18, 0.045, -0.026, -0.008); }
    }
  }
}
