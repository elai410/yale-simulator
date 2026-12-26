// The pack of a full mural (data/murals/, tools/signs.py) as the numbers the graphics card takes, up to 2 MB of them. A modest processor needs
// 20 to 50 ms for that, so the thread that paints the ground does it (paint-worker.js), and nobody who walks up to a wall feels it. No three.js in here.
import { readTpk } from './loader.js';

const side = p => [Math.min(...p), Math.max(...p)];

// { at, u, n, m, rows, flags }: how and where it hangs (murals.js) -> a chunk of small parts like city-mesh.js's
export function muralShape(bytes, { at, u, n: out, m, rows, flags }) {
  const { polys, nv, nt, dx, dy, a, b, c } = readTpk(bytes).A, n = dx.length, k = a.length * 3, N0 = out.map(v => Math.round(v * 127));
  const P = new Float32Array(n * 3), N = new Int8Array(n * 4), W = new Int16Array(n * 4), S = new Uint16Array(n * 2), T = new Int16Array(n * 2), I = n < 65536 ? new Uint16Array(k) : new Uint32Array(k);
  let shape = 0, v = 0, t = 0, x = 0, y = 0, x0 = 0, x1 = 0, y1 = 0;
  for (let colour = 0; colour < polys.length; colour++) {
    for (const last = shape + polys[colour]; shape < last; shape++) { // a shape's corners, then its triangles, which count within them
      const first = v, own = nv[shape]; let s = 0;
      for (const to = v + own; v < to; v++) {
        x += dx[v]; y += dy[v]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > y1) y1 = y; const j = v * 3, q = v * 4;
        P[j] = at[0] + u[0] * x * m; P[j + 1] = at[1] + y * m; P[j + 2] = at[2] + u[2] * x * m; N[q] = N0[0]; N[q + 1] = N0[1]; N[q + 2] = N0[2]; S[v * 2] = rows[colour]; S[v * 2 + 1] = flags;
      }
      for (const to = t + nt[shape]; t < to; t++) { s += a[t]; const e = (s + b[t]) % own; I[t * 3] = first + s; I[t * 3 + 1] = first + e; I[t * 3 + 2] = first + (e + c[t]) % own; }
    }
  }
  const X = side([x0, x1].map(q => at[0] + u[0] * q * m)), Z = side([x0, x1].map(q => at[2] + u[2] * q * m));
  return { part: true, box: [X[0], at[1], Z[0], X[1], at[1] + y1 * m, Z[1]], P, N, W, S, T, I };
}
