// The land itself: 300 m tiles over the measured heights, each with a 4 m and a 16 m mesh (skirted, so the seam between
// the two never gaps) swapped by distance, and the coarse country around the city tucked underneath.
import * as THREE from 'three';
import { mergeLoTiles } from './far-lod.js';
import { splitAD, TERRAIN_STEP, TERRAIN_TILE as TILE } from './terrain.js';

// outer: the material of the land round the city (world-edge.js); the city's painted ground itself comes with paint(material)
export function groundMesh(scene, { GI, GO, heightAt, within }, outer) {
  const material = new THREE.MeshBasicMaterial();
  const tileGeo = (x0, z0, approx) => {
    const n = Math.round(TILE / approx), step = TILE / n, N = n + 3; // whole cells only (+ skirt ring)
    const P = new Float32Array(N * N * 3), Nn = new Float32Array(N * N * 3), I = new Uint32Array((N - 1) * (N - 1) * 6); let q = 0;
    const { F, nx: W, d } = GI, at = Number.isInteger(step / d) && x0 > GI.x0 && z0 > GI.z0 && x0 + TILE < GI.x1 && z0 + TILE < GI.z1 ? (x, z) => F[(z - GI.z0) / d * W + (x - GI.x0) / d] : heightAt; // (a tile well inside, its corners on the grid's own points: nothing to work out)
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = x0 + Math.min(n, Math.max(0, i - 1)) * step, z = z0 + Math.min(n, Math.max(0, j - 1)) * step, skirt = i === 0 || j === 0 || i === N - 1 || j === N - 1, k = (j * N + i) * 3, e = d;
      P[k] = x; P[k + 1] = at(x, z) - (skirt ? 4 : 0); P[k + 2] = z;
      const nx = at(x - e, z) - at(x + e, z), nz = at(x, z - e) - at(x, z + e), l = Math.hypot(nx, 2 * e, nz); Nn[k] = nx / l; Nn[k + 1] = 2 * e / l; Nn[k + 2] = nz / l;
    }
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
      const a = j * N + i, b = a + 1, c = a + N, d = c + 1;
      if (i && j && i < N - 2 && j < N - 2 && splitAD(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1])) { I[q++] = a; I[q++] = c; I[q++] = d; I[q++] = a; I[q++] = d; I[q++] = b; } else { I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
  };
  const outerGeo = () => { // the 16 m grid as few triangles as show it (which ones split: tools/pack_terrain.py), sunk below the city's own tiles in the middle
    const { nx, d, x0, z0, split } = GO, S = nx - 1, y = (x, z) => heightAt(x, z) - (within(GI, x, z, 12) ? 3 : 0), hid = (x, z) => within(GI, x, z, 30);
    const at = [], index = [], seen = new Int32Array(nx * nx).fill(-1), v = (i, j) => { const q = j * nx + i; if (seen[q] < 0) { seen[q] = at.length / 2; at.push(i, j); } return seen[q]; };
    const tri = (ax, ay, bx, by, cx, cy) => { // a-b is the long side: its middle is where the triangle splits in two
      const mx = (ax + bx) >> 1, my = (ay + by) >> 1, q = my * nx + mx;
      if (Math.abs(ax - cx) + Math.abs(ay - cy) > 1 && split[q >> 3] & (128 >> (q & 7))) { tri(cx, cy, ax, ay, mx, my); tri(bx, by, cx, cy, mx, my); } else index.push(v(ax, ay), v(bx, by), v(cx, cy));
    };
    tri(0, 0, S, S, S, 0); tri(S, S, 0, 0, 0, S);
    const n = at.length / 2, P = [], N = [], I = [];
    const put = (x, z, ox = x, oz = z) => { const nx = heightAt(ox - d, oz) - heightAt(ox + d, oz), nz = heightAt(ox, oz - d) - heightAt(ox, oz + d), l = Math.hypot(nx, 2 * d, nz); P.push(x, y(ox, oz), z); N.push(nx / l, 2 * d / l, nz / l); };
    for (let q = 0; q < n; q++) put(x0 + at[q * 2] * d, z0 + at[q * 2 + 1] * d);
    for (let q = 0; q < index.length; q += 3) { const [a, b, c] = [index[q], index[q + 1], index[q + 2]]; if (![a, b, c].every(k => hid(P[k * 3], P[k * 3 + 2]))) I.push(a, b, c); }
    const FAR = 1800; // the rim, drawn out to where the haze has closed
    for (const [on, along, ex, ez] of [[1, 0, 0, -1], [0, 1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0]]) { // north, east, south, west
      const edge = []; for (let q = 0; q < n; q++) if (at[q * 2 + on] === ((ex + ez) < 0 ? 0 : S)) edge.push(q); edge.sort((a, b) => at[a * 2 + along] - at[b * 2 + along]);
      const o = P.length / 3; edge.forEach((q, k) => { const x = P[q * 3], z = P[q * 3 + 2], c = k === 0 ? -FAR : k === edge.length - 1 ? FAR : 0; put(x + ex * FAR + (ex ? 0 : c), z + ez * FAR + (ez ? 0 : c), x, z); });
      for (let k = 0; k + 1 < edge.length; k++) { const a = edge[k], b = edge[k + 1], c = o + k, e = o + k + 1; if (ez < 0 || ex > 0) I.push(a, b, c, b, e, c); else I.push(a, c, b, b, c, e); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
  };
  const country = new THREE.Mesh(outerGeo(), outer); scene.add(country);
  const meshes = [country], tiles = [];
  for (let z0 = GI.z0; z0 < GI.z1 - 1; z0 += TILE) for (let x0 = GI.x0; x0 < GI.x1 - 1; x0 += TILE) {
    const hi = new THREE.Mesh(tileGeo(x0, z0, TERRAIN_STEP), material); hi.visible = false; scene.add(hi); meshes.push(hi);
    tiles.push({ x0, z0, cx: x0 + TILE / 2, cz: z0 + TILE / 2, hi, lo: tileGeo(x0, z0, 16) });
  }
  const lo = mergeLoTiles({ THREE, scene, material, tiles, size: TILE }); meshes.push(...lo.meshes); // far tiles: a draw call per block, not per tile
  // The ground's shader is the dearest per pixel in the frame, and three draws opaque things in material order, which put it
  // first: every wall, trunk and leaf in front of it was shaded on top of ground already paid for. Drawn after the other opaque
  // things (leaf cards are 2), the depth test throws those pixels out before they are shaded. Drawn first it lost every depth tie
  // (things laid exactly on it were drawn over it); drawn last it must still lose them.
  for (const m of meshes) m.renderOrder = 3; outer.depthFunc = THREE.LessDepth;
  return { meshes, paint(material) { material.depthFunc = THREE.LessDepth; for (const m of meshes) if (m !== country) m.material = material; }, update(pos) { for (const t of tiles) { const near = Math.hypot(t.cx - pos.x, t.cz - pos.z) < 480; t.hi.visible = near; lo.setFar(t, !near); } lo.flush(); } };
}
