// Everything solid: the collision lines, the index over every drawn building triangle (walls, roofs, ledges, stairs, camera
// and web rays) and the walkable overlay for low landmark pieces.
import * as THREE from 'three';
import { BODY_H, nearJobs, solidBuild, solidQueries, STEP_UP } from './solid-index.js';

const V3 = THREE.Vector3;

// ---------------------------------------------------------------- collisions (spatial hash of wall edges + trunks)
// Hand-placed lines and posts (landmark outlines, trunks, props). `top`: the height they stop blocking at, so you
// can stand on a roof; landmark lines without one get it from the drawn walls beside them.
const CELL = 16, grid = new Map(), cellKey = (i, j) => (i + 4096) * 8192 + (j + 4096);
export const segs = [];
export function addSeg(ax, az, bx, bz, r = 0, top = Infinity) {
  const s = [ax, az, bx, bz, r, top]; segs.push(s);
  const i0 = Math.floor((Math.min(ax, bx) - r - 1) / CELL), i1 = Math.floor((Math.max(ax, bx) + r + 1) / CELL);
  const j0 = Math.floor((Math.min(az, bz) - r - 1) / CELL), j1 = Math.floor((Math.max(az, bz) + r + 1) / CELL);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const k = cellKey(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s);
  }
}
const push = { x: 0, z: 0, n: 0 };
// Pushes pos (feet; y used when it has one) out of lines, posts and the drawn walls. Returns the total push
// (push.x, push.z; push.n = how many contacts), which the mover turns into wall normals.
export function collide(pos, rad = 0.45) {
  push.x = push.z = 0; push.n = 0;
  const y = Number.isFinite(pos.y) ? pos.y : -1e9;
  for (let pass = 0; pass < 2; pass++) {
    for (const [ax, az, bx, bz, r, top] of grid.get(cellKey(Math.floor(pos.x / CELL), Math.floor(pos.z / CELL))) ?? []) {
      if (top < y + STEP_UP) continue;
      const ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez;
      const t = L2 > 0 ? Math.min(1, Math.max(0, ((pos.x - ax) * ex + (pos.z - az) * ez) / L2)) : 0;
      const dx = pos.x - (ax + ex * t), dz = pos.z - (az + ez * t), d = Math.hypot(dx, dz), m = rad + r;
      if (d < m && d > 1e-5) { const k = (m - d) / d; pos.x += dx * k; pos.z += dz * k; push.x += dx * k; push.z += dz * k; push.n++; }
    }
    SOLID?.collideWalls(pos, rad, y);
  }
  return push;
}

// ---------------------------------------------------------------- solid index (every drawn building triangle)
// Steep triangles are walls: height-aware collision (you step over anything under STEP_UP, walk under anything
// above your head, and a wall only blocks the part of it that's really there). Flat-ish ones are roofs, ledges and
// stairs you can stand on (and hit your head on). Both answer rays, so a web always lands on real geometry.
let SOLID = null;
// What the game asks: collideWalls, surfaceAt, ceilingAt, raycast ... Until there is an index every query finds nothing.
function solidAsk(srcs) { // srcs: the meshes the index' source numbers mean
  let Q = null, Qs = srcs, masks = new WeakMap(), live; const whenReady = new Promise(r => { live = r; });
  const maskOf = only => { let m = masks.get(only); if (!m) { m = new Uint8Array(Qs.length); Qs.forEach((o, i) => { if (only.has(o)) m[i] = 1; }); masks.set(only, m); } return m; };
  const S = {
    get tris() { return Q ? Q.tris : 0; }, ready: false, whenReady,
    tri: id => Q.tri(id), src: id => Qs[Q.srcOf(id)],
    collideWalls(pos, rad, y) { if (Q) Q.collideWalls(pos, rad, y); },
    surfaceAt: (x, z, y) => Q ? Q.surfaceAt(x, z, y) : -Infinity,
    ceilingAt: (x, z, y0, y1) => Q ? Q.ceilingAt(x, z, y0, y1) : null,
    wallTop: (x, z, r) => Q ? Q.wallTop(x, z, r) : -Infinity,
    topAlong: (ax, az, bx, bz, r) => Q ? Q.topAlong(ax, az, bx, bz, r) : -Infinity,
    raycast: (o, dir, far, only = null) => Q ? Q.raycast(o, dir, far, only && maskOf(only)) : null, // only: a Set of source meshes to test (null: all)
  };
  const use = (D, meshes) => { Q = solidQueries(D, push, STEP_UP, BODY_H); Qs = meshes; masks = new WeakMap(); };
  return { S, near(D, src) { use(D, src.map(i => srcs[i])); }, whole(D) { const t0 = performance.now(); use(D, srcs); S.ready = true; performance.measure('load:solidReady', { start: t0, end: performance.now() }); live(S); } };
}
// The index as a thread of the city hands it over (city-worker.js): near you at once, the whole of it when it comes.
export function solidFrom(srcs, near, whole) { const A = solidAsk(srcs); if (near) A.near(near.D, near.src); whole.then(A.whole); return A.S; }

// The same from meshes on the page: built in a worker of its own from its source text, what stands near `near` right here.
// No worker: all of it here; `?solidsync` in the page URL as well (for comparing).
export function solidIndex(meshes, near = null) {
  const jobs = [], srcs = [], I4 = new THREE.Matrix4(), box = new THREE.Box3();
  for (const root of meshes) root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) return;
    o.updateWorldMatrix(true, false); // parents too: a group placed but not yet rendered
    const g = o.geometry, pa = g.attributes.position, I = g.index; if (!g.boundingBox) g.computeBoundingBox(); box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    let P = pa.array;
    if (pa.isInterleavedBufferAttribute || pa.itemSize !== 3 || pa.normalized) { P = new Float32Array(pa.count * 3); for (let i = 0; i < pa.count; i++) { P[i * 3] = pa.getX(i); P[i * 3 + 1] = pa.getY(i); P[i * 3 + 2] = pa.getZ(i); } }
    jobs.push({ P, I: I ? I.array : null, M: o.matrixWorld.equals(I4) ? null : o.matrixWorld.elements.slice(), box: [...box.min.toArray(), ...box.max.toArray()] }); srcs.push(o);
  });
  const A = solidAsk(srcs), local = () => A.whole(solidBuild(jobs));
  if (new URLSearchParams(location.search).has('solidsync')) { local(); return A.S; }
  if (near) { const t0 = performance.now(), N = nearJobs(jobs, near); A.near(solidBuild(N.jobs), N.src); performance.measure('load:solidNear', { start: t0, end: performance.now(), detail: { tris: A.S.tris } }); }
  try {
    const url = URL.createObjectURL(new Blob([`const B = (${solidBuild}); onmessage = e => { const D = B(e.data); postMessage(D, [D.V, D.KIND, D.SRC, D.wall.start, D.wall.ids, D.surf.start, D.surf.ids].map(a => a.buffer)); };`], { type: 'text/javascript' }));
    const w = new Worker(url), t0 = performance.now(); let done = false;
    const end = () => { done = true; w.terminate(); URL.revokeObjectURL(url); };
    w.onmessage = e => { if (done) return; end(); performance.measure('load:solidWorker', { start: t0, end: performance.now() }); A.whole(e.data); };
    w.onerror = e => { if (done) return; end(); console.warn('solid index worker failed, building here', e.message); local(); };
    w.postMessage(jobs);
  } catch (e) { local(); }
  return A.S;
}
export const setSolid = S => (SOLID = S);

// ---------------------------------------------------------------- walkable overlay
// Landmark pieces drawn above the terrain (steps, plazas, arcade floors, fountain rims, decks)
// are not in the height grid, so feet and the scooter's wheels sank through them. Their upward-facing triangles are
// rasterised once into a sparse 0.5 m grid of surface heights; a query takes the highest surface no more than a
// step (0.55 m) above the asker's current height, so stairs climb, plaza edges drop, and roofs overhead are ignored.
export function walkOverlay(roots, heightAt) {
  const C = 0.5, cells = new Map(), K = (i, j) => i * 1000003 + j, STEP = 0.55;
  const a = new V3(), b = new V3(), c = new V3(), e1 = new V3(), e2 = new V3(), nm = new V3();
  for (const root of roots) root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) return;
    o.updateWorldMatrix(true, false);
    const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, M = o.matrixWorld;
    for (let t = 0; t + 2 < n; t += 3) {
      a.fromBufferAttribute(P, I ? I.getX(t) : t).applyMatrix4(M); b.fromBufferAttribute(P, I ? I.getX(t + 1) : t + 1).applyMatrix4(M);
      c.fromBufferAttribute(P, I ? I.getX(t + 2) : t + 2).applyMatrix4(M);
      nm.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)); const L = nm.length();
      if (L < 1e-8 || Math.abs(nm.y) < 0.6 * L) continue; // tops (and undersides) only, no walls
      const det = e1.x * e2.z - e2.x * e1.z; if (Math.abs(det) < 1e-9) continue;
      const i0 = Math.floor(Math.min(a.x, b.x, c.x) / C), i1 = Math.floor(Math.max(a.x, b.x, c.x) / C);
      const j0 = Math.floor(Math.min(a.z, b.z, c.z) / C), j1 = Math.floor(Math.max(a.z, b.z, c.z) / C);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const px = (i + 0.5) * C - a.x, pz = (j + 0.5) * C - a.z, u = (px * e2.z - e2.x * pz) / det, v = (e1.x * pz - px * e1.z) / det;
        if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
        const y = a.y + e1.y * u + e2.y * v, dh = y - heightAt((i + 0.5) * C, (j + 0.5) * C);
        if (dh < 0.03 || dh > 8) continue;
        const k = K(i, j), l = cells.get(k);
        if (!l) cells.set(k, [y]);
        else { const m = l.findIndex(h => Math.abs(h - y) < 0.08); if (m >= 0) l[m] = Math.max(l[m], y); else if (l.length < 6) l.push(y); }
      }
    }
  });
  return { cells: cells.size, at(x, z, y) {
    const l = cells.get(K(Math.floor(x / C), Math.floor(z / C))); if (!l) return -Infinity;
    let best = -Infinity; for (const h of l) if (h <= y + STEP && h > best) best = h; return best;
  } };
}
