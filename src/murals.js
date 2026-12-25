// The murals in full. Each has a light picture on its wall from the start (landmarks/signs.js), and from afar there is no more to see. The full one is fetched
// as you walk up to it (data/murals/, made by tools/signs.py) and laid a centimetre in front of the light one, into which it fades over its last metres.
// So neither the first download nor whoever never comes by pays for it: a hundred square metres of painted wall take some 50,000 triangles.
import { lens, partMesh, pictureMat, uPicture } from './city.js';
import { toCard } from './kit.js';
import { fetchBytes, readTpk, V } from './loader.js';

const SHOW = 65, FADE = 15, AHEAD = 65; // metres: how far it is seen, the stretch over which it fades, and how much sooner it is fetched
const SLICE = 2, pause = () => new Promise(r => setTimeout(r, 8)); // it is unpacked in slices of 2 ms, two a frame at most: nobody walking up to a wall should feel it
const side = p => [Math.min(...p), Math.max(...p)];

// One of them as a mesh. M (signs.js): { id, at: its foot's middle, u: to the right along the wall, n: off the wall, m: metres a step, rows: its colours in the
// style table, flags, mid: its middle, r: half its diagonal }. The pack: tools/signs.py, full().
async function made(M) {
  const bytes = await fetchBytes(`data/murals/${M.id}.tpk.gz${V}`); if (!bytes) throw new Error(`the mural ${M.id} did not come`);
  await pause(); const { polys, nv, nt, dx, dy, a, b, c } = readTpk(bytes).A, n = dx.length, k = a.length * 3, { at, u, m } = M, N0 = M.n.map(v => Math.round(v * 127));
  const P = new Float32Array(n * 3), N = new Int8Array(n * 4), W = new Int16Array(n * 4), S = new Uint16Array(n * 2), T = new Int16Array(n * 2), I = n < 65536 ? new Uint16Array(k) : new Uint32Array(k);
  let shape = 0, v = 0, t = 0, x = 0, y = 0, x0 = 0, x1 = 0, y1 = 0, until = 0;
  for (let colour = 0; colour < polys.length; colour++) {
    for (const last = shape + polys[colour]; shape < last; shape++) { // a shape's corners, then its triangles, which count within them
      if (performance.now() > until) { await pause(); until = performance.now() + SLICE; }
      const first = v, own = nv[shape]; let s = 0;
      for (const to = v + own; v < to; v++) {
        x += dx[v]; y += dy[v]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > y1) y1 = y; const j = v * 3, q = v * 4;
        P[j] = at[0] + u[0] * x * m; P[j + 1] = at[1] + y * m; P[j + 2] = at[2] + u[2] * x * m; N[q] = N0[0]; N[q + 1] = N0[1]; N[q + 2] = N0[2]; S[v * 2] = M.rows[colour]; S[v * 2 + 1] = M.flags;
      }
      for (const to = t + nt[shape]; t < to; t++) { s += a[t]; const e = (s + b[t]) % own; I[t * 3] = first + s; I[t * 3 + 1] = first + e; I[t * 3 + 2] = first + (e + c[t]) % own; }
    }
  }
  const X = side([x0, x1].map(q => at[0] + u[0] * q * m)), Z = side([x0, x1].map(q => at[2] + u[2] * q * m));
  await pause(); return partMesh({ part: true, box: [X[0], at[1], Z[0], X[1], at[1] + y1 * m, Z[1]], P, N, W, S, T, I }, false, pictureMat);
}

// noCast: what throws no shadow. -> { set(whose, murals): those of one landmark (labs/landmarks.js) or of all; update(camera): once a frame; ready(point): resolves when all to be seen from there hang }
export function muralsOn({ scene, renderer, noCast }) {
  const by = new Map(); let all = [];
  const far = (M, p) => Math.hypot(p.x - M.mid[0], p.y - M.mid[1], p.z - M.mid[2]) - M.r;
  const hang = M => M.job ??= made(M).then(mesh => { if (M.gone) return mesh.geometry.dispose(); mesh.visible = false; toCard(renderer, [mesh]); scene.add(mesh); noCast.push(mesh); M.mesh = mesh; }).catch(e => console.warn(e));
  return {
    set(whose, list) {
      for (const M of by.get(whose) ?? []) { M.gone = true; if (M.mesh) { M.mesh.removeFromParent(); M.mesh.geometry.dispose(); const i = noCast.indexOf(M.mesh); if (i >= 0) noCast.splice(i, 1); } }
      by.set(whose, list.map(M => ({ ...M }))); all = [...by.values()].flat();
    },
    update(camera) {
      if (!all.length) return; const k = lens(camera), show = SHOW * k; uPicture.value.set(show - FADE * k, show);
      for (const M of all) { const d = far(M, camera.position); if (M.mesh) { M.mesh.visible = d < show; M.mesh.renderOrder = -1.001 + d * 1e-4; } else if (d < show + AHEAD) hang(M); }
    },
    meshes: () => all.flatMap(M => M.mesh ?? []),
    ready: ([x, y, z]) => Promise.all(all.filter(M => far(M, { x, y, z }) < SHOW).map(hang)),
  };
}
