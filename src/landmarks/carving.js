// Thin work on a wall or in the air: strokes, scrolls, cut letters and iron gates, for the old gates and halls along College Street.
// A frame n should be a `near` one: all of it is too slim to see from afar. (x, y) lies on the wall, z in front of it.
const RAD = Math.PI / 180;
// a stroke w wide along the points P; both: seen from behind too (ironwork)
export function stroke(n, P, z, w, s, both = false) {
  const F = { flags: n.k.F.TRIM }, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; });
  for (let i = 0; i + 1 < P.length; i++) { const [a, b, u, v] = [P[i], P[i + 1], N[i], N[i + 1]], q = [[a[0] + u[0], a[1] + u[1], z], [b[0] + v[0], b[1] + v[1], z], [b[0] - v[0], b[1] - v[1], z], [a[0] - u[0], a[1] - u[1], z]]; n.face(q, s, { ...F, out: [0, 0, 1] }); if (both) n.face(q, s, { ...F, out: [0, 0, -1] }); }
}
// a scroll: it starts at `from` degrees (0 up, 90 to +x) r from (x, y) and winds inward; dir 1 clockwise, -1 the other way
export const curl = (x, y, r, from, dir = 1, turns = 1.3, m = 9) => Array.from({ length: m + 1 }, (_, i) => { const t = i / m, a = (from + dir * t * turns * 360) * RAD, e = r * (1 - 0.8 * t); return [x + Math.sin(a) * e, y + Math.cos(a) * e]; });
export const ring = (x, y, r, m = 8) => Array.from({ length: m + 1 }, (_, i) => [x + Math.sin(i / m * 2 * Math.PI) * r, y + Math.cos(i / m * 2 * Math.PI) * r]);

// capitals as strokes on a grid 1 high: [width, strokes]
const A = { A: [0.8, [[0, 0], [0.4, 1], [0.8, 0]], [[0.15, 0.36], [0.65, 0.36]]], C: [0.72, [[0.7, 0.82], [0.5, 1], [0.22, 0.95], [0, 0.62], [0, 0.36], [0.22, 0.05], [0.5, 0], [0.7, 0.18]]], E: [0.55, [[0.55, 1], [0, 1], [0, 0], [0.55, 0]], [[0, 0.52], [0.45, 0.52]]], H: [0.72, [[0, 0], [0, 1]], [[0.72, 0], [0.72, 1]], [[0, 0.52], [0.72, 0.52]]], I: [0.02, [[0, 0], [0, 1]]], L: [0.55, [[0, 1], [0, 0], [0.55, 0]]], P: [0.55, [[0, 0], [0, 1], [0.38, 1], [0.55, 0.86], [0.55, 0.62], [0.38, 0.48], [0, 0.48]]], R: [0.62, [[0, 0], [0, 1], [0.38, 1], [0.55, 0.86], [0.55, 0.64], [0.38, 0.5], [0, 0.5]], [[0.3, 0.5], [0.62, 0]]], S: [0.55, [[0.53, 0.86], [0.36, 1], [0.12, 0.96], [0.02, 0.76], [0.14, 0.58], [0.42, 0.44], [0.55, 0.24], [0.42, 0.04], [0.18, 0], [0, 0.14]]], T: [0.7, [[0, 1], [0.7, 1]], [[0.35, 1], [0.35, 0]]], V: [0.8, [[0, 1], [0.4, 0], [0.8, 1]]], W: [1.05, [[0, 1], [0.26, 0], [0.52, 1], [0.78, 0], [1.05, 1]]], X: [0.72, [[0, 1], [0.72, 0]], [[0, 0], [0.72, 1]]],
  1: [0.2, [[0, 0.8], [0.2, 1], [0.2, 0]]], 8: [0.5, [[0.25, 0.54], [0.04, 0.68], [0.08, 0.94], [0.25, 1], [0.42, 0.94], [0.46, 0.68], [0.25, 0.54], [0, 0.34], [0.05, 0.06], [0.25, 0], [0.45, 0.06], [0.5, 0.34], [0.25, 0.54]]], 9: [0.5, [[0.48, 0.66], [0.3, 0.46], [0.08, 0.52], [0, 0.74], [0.1, 0.95], [0.3, 1], [0.48, 0.86], [0.48, 0.4], [0.3, 0]]], 6: [0.5, [[0.38, 1], [0.1, 0.72], [0, 0.32], [0.12, 0.05], [0.32, 0], [0.5, 0.2], [0.46, 0.44], [0.26, 0.55], [0.04, 0.42]]] };
// words h high, their middle at x, their foot at y
export function letters(n, text, x, y, z, h, s, { gap = 0.3, w = h * 0.13, both = false } = {}) {
  const wide = c => (A[c]?.[0] ?? 0.3) + gap; let L = -gap; for (const c of text) L += wide(c); let u = x - L * h / 2;
  for (const c of text) { for (const P of A[c]?.slice(1) ?? []) stroke(n, P.map(([a, b]) => [u + a * h, y + b * h]), z, w, s, both); u += wide(c) * h; }
}
