// The collision index over every drawn triangle, as plain arithmetic on typed arrays: built on a thread of the city's own
// (city-worker.js) or from its source text in a small worker (solid.js, landmark lab), asked on the page.
export const STEP_UP = 0.55, BODY_H = 1.75; // you step over anything lower than this, and are this tall

// The index as flat typed arrays, from plain triangle lists. No references outside itself: it also runs in a worker,
// from its own source text. jobs: [{ P: positions (xyz), I: index | null, M: 16 matrix elements | null }].
// Returns { n, V (9 floats a triangle, world space), KIND (0 nothing, 1 wall, 2 surface), SRC (job of each triangle),
// grid [i0, j0, ni, nj]: the rectangle of 4 m cells the triangles lie in, wall / surf: { start, ids }: row by row (cell c, which is
// (i - i0) * nj + j - j0, holds the triangles ids[start[c] .. start[c + 1]]) }.
export function solidBuild(jobs) {
  const C = 4, FAR = 1024, PAD = 0.7; // cell size (m); no cell further out than this from the middle (4 km: nobody gets there); walls are felt this far off
  let cap = 0; for (const j of jobs) cap += Math.floor((j.I ? j.I.length : j.P.length / 3) / 3);
  const V = new Float32Array(cap * 9), KIND = new Int8Array(cap), SRC = jobs.length < 65536 ? new Uint16Array(cap) : new Uint32Array(cap);
  let n = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  const moved = (P, e) => { const Q = new Float64Array(P.length); for (let v = 0; v + 2 < P.length; v += 3) { const x = P[v], y = P[v + 1], z = P[v + 2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]); Q[v] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; Q[v + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; Q[v + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w; } return Q; };
  for (let ji = 0; ji < jobs.length; ji++) {
    const { I, M } = jobs[ji], P = M ? moved(jobs[ji].P, M) : jobs[ji].P, cnt = I ? I.length : P.length / 3;
    for (let t = 0; t + 2 < cnt; t += 3) {
      const a = (I ? I[t] : t) * 3, b = (I ? I[t + 1] : t + 1) * 3, c = (I ? I[t + 2] : t + 2) * 3;
      const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c], cy = P[c + 1], cz = P[c + 2];
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, L = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (L < 1e-6) continue;
      const id = n++, o = id * 9, wall = Math.abs(ny / L) < 0.35; // flat-ish faces are floors whichever way they're wound (many roofs come out clockwise)
      V[o] = ax; V[o + 1] = ay; V[o + 2] = az; V[o + 3] = bx; V[o + 4] = by; V[o + 5] = bz; V[o + 6] = cx; V[o + 7] = cy; V[o + 8] = cz; SRC[id] = ji; // (a wall seen edge-on from above is a sliver: nothing to collide with)
      KIND[id] = !wall ? 2 : Math.max(ux * ux + uz * uz, vx * vx + vz * vz, (cx - bx) * (cx - bx) + (cz - bz) * (cz - bz)) < 1e-4 ? 0 : 1;
      if (ax < x0) x0 = ax; if (bx < x0) x0 = bx; if (cx < x0) x0 = cx; if (ax > x1) x1 = ax; if (bx > x1) x1 = bx; if (cx > x1) x1 = cx;
      if (az < z0) z0 = az; if (bz < z0) z0 = bz; if (cz < z0) z0 = cz; if (az > z1) z1 = az; if (bz > z1) z1 = bz; if (cz > z1) z1 = cz;
    }
  }
  const cell = v => Math.max(-FAR, Math.min(FAR, Math.floor(v / C))), gi = n ? cell(x0 - PAD) : 0, gj = n ? cell(z0 - PAD) : 0, ni = n ? cell(x1 + PAD) - gi + 1 : 0, nj = n ? cell(z1 + PAD) - gj + 1 : 0;
  // twice over the triangles: how many each cell holds, then which (walls 0, surfaces 1; an edge-on sliver goes with the walls)
  const start = [new Uint32Array(ni * nj + 1), new Uint32Array(ni * nj + 1)], ids = [null, null], next = [null, null];
  for (let pass = 0; pass < 2; pass++) {
    for (let id = 0, o = 0; id < n; id++, o += 9) {
      const w = KIND[id] === 2 ? 1 : 0, pad = w ? 0 : PAD, ax = V[o], az = V[o + 2], bx = V[o + 3], bz = V[o + 5], cx = V[o + 6], cz = V[o + 8];
      let i0 = Math.floor((Math.min(ax, bx, cx) - pad) / C) - gi, i1 = Math.floor((Math.max(ax, bx, cx) + pad) / C) - gi, j0 = Math.floor((Math.min(az, bz, cz) - pad) / C) - gj, j1 = Math.floor((Math.max(az, bz, cz) + pad) / C) - gj;
      if ((i1 - i0 + 1) * (j1 - j0 + 1) > 4000) continue; // degenerate sliver spanning the map
      if (i0 < 0) i0 = 0; if (j0 < 0) j0 = 0; if (i1 >= ni) i1 = ni - 1; if (j1 >= nj) j1 = nj - 1;
      const S = start[w], X = next[w], D = ids[w];
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const c = i * nj + j; if (pass) D[X[c]++] = id; else S[c + 1]++; }
    }
    if (!pass) for (let w = 0; w < 2; w++) { const S = start[w]; for (let c = 0; c < ni * nj; c++) S[c + 1] += S[c]; ids[w] = new Uint32Array(S[ni * nj]); next[w] = S.slice(0, ni * nj); }
  }
  return { n, V, KIND, SRC, grid: [gi, gj, ni, nj], wall: { start: start[0], ids: ids[0] }, surf: { start: start[1], ids: ids[1] } };
}
// The queries over solidBuild's arrays (also self-contained: the worker answers topAlong for the collision lines).
export function solidQueries(D, push, STEP_UP, BODY_H) {
  const C = 4, { V, KIND, SRC, grid: [gi, gj, ni, nj] } = D, wS = D.wall.start, wL = D.wall.ids, sS = D.surf.start, sL = D.surf.ids;
  const cellAt = (i, j) => (i -= gi, j -= gj, i < 0 || j < 0 || i >= ni || j >= nj ? -1 : i * nj + j), cellOf = (x, z) => cellAt(Math.floor(x / C), Math.floor(z / C)); // -1: nothing out there
  const stamp = new Uint8Array(D.n); let mark = 0; const fresh = () => { if (++mark > 255) { stamp.fill(0); mark = 1; } }; // which triangles this question has met already
  // a wall as a vertical face: AB, its two corners furthest apart seen from above, into W (A.x, A.z, B.x, B.z); then, with corners(), how far along AB and how high each corner is
  const W = new Float64Array(10);
  const wall = id => {
    const o = id * 9, ax = V[o], az = V[o + 2], bx = V[o + 3], bz = V[o + 5], cx = V[o + 6], cz = V[o + 8], ab = (ax - bx) * (ax - bx) + (az - bz) * (az - bz), ac = (ax - cx) * (ax - cx) + (az - cz) * (az - cz), bc = (bx - cx) * (bx - cx) + (bz - cz) * (bz - cz);
    if (ab >= ac && ab >= bc) { W[0] = ax; W[1] = az; W[2] = bx; W[3] = bz; } else if (ac >= bc) { W[0] = ax; W[1] = az; W[2] = cx; W[3] = cz; } else { W[0] = bx; W[1] = bz; W[2] = cx; W[3] = cz; }
  };
  const corners = id => { const o = id * 9, ex = W[2] - W[0], ez = W[3] - W[1], k = 1 / (ex * ex + ez * ez); for (let c = 0; c < 3; c++) { W[4 + c * 2] = ((V[o + c * 3] - W[0]) * ex + (V[o + c * 3 + 2] - W[1]) * ez) * k; W[5 + c * 2] = V[o + c * 3 + 1]; } };
  // vertical extent of the wall in W at parameter t along its AB
  const span = (t, out) => {
    let lo = Infinity, hi = -Infinity;
    for (let e = 0; e < 3; e++) {
      const f = (e + 1) % 3, t0 = W[4 + e * 2], y0 = W[5 + e * 2], t1 = W[4 + f * 2], y1 = W[5 + f * 2];
      if ((t < Math.min(t0, t1) - 1e-3) || (t > Math.max(t0, t1) + 1e-3)) continue;
      const y = Math.abs(t1 - t0) < 1e-6 ? null : y0 + (y1 - y0) * (t - t0) / (t1 - t0);
      if (y === null) { lo = Math.min(lo, y0, y1); hi = Math.max(hi, y0, y1); } else { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    }
    out[0] = lo; out[1] = hi; return out;
  };
  const sp = [0, 0];
  const surf = (id, x, z) => { // height of triangle id over (x, z), or NaN
    const o = id * 9, ax = V[o], az = V[o + 2], bx = V[o + 3] - ax, bz = V[o + 5] - az, cx = V[o + 6] - ax, cz = V[o + 8] - az;
    const det = bx * cz - cx * bz; if (Math.abs(det) < 1e-9) return NaN;
    const px = x - ax, pz = z - az, u = (px * cz - cx * pz) / det, v = (bx * pz - px * bz) / det;
    if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) return NaN;
    return V[o + 1] + (V[o + 4] - V[o + 1]) * u + (V[o + 7] - V[o + 1]) * v;
  };
  // distance between 2D segments ab and cd
  const segPt = (px, pz, sx, sz, ex, ez) => { const vx = ex - sx, vz = ez - sz, L2 = vx * vx + vz * vz, t = L2 > 0 ? Math.min(1, Math.max(0, ((px - sx) * vx + (pz - sz) * vz) / L2)) : 0; return Math.hypot(px - sx - vx * t, pz - sz - vz * t); };
  const side = (px, pz, qx, qz, rx, rz) => Math.sign((qx - px) * (rz - pz) - (qz - pz) * (rx - px));
  const segSegDist = (ax, az, bx, bz, cx, cz, dx, dz) => {
    if (side(ax, az, bx, bz, cx, cz) * side(ax, az, bx, bz, dx, dz) < 0 && side(cx, cz, dx, dz, ax, az) * side(cx, cz, dx, dz, bx, bz) < 0) return 0;
    return Math.min(segPt(ax, az, cx, cz, dx, dz), segPt(bx, bz, cx, cz, dx, dz), segPt(cx, cz, ax, az, bx, bz), segPt(dx, dz, ax, az, bx, bz));
  };
  return {
    tris: D.n, tri: id => [...V.subarray(id * 9, id * 9 + 9)], srcOf: id => SRC[id],
    collideWalls(pos, rad, y) {
      const c = cellOf(pos.x, pos.z); if (c < 0) return;
      for (let p = wS[c], p1 = wS[c + 1]; p < p1; p++) {
        const id = wL[p]; if (KIND[id] !== 1) continue; wall(id);
        const ax = W[0], az = W[1], ex = W[2] - ax, ez = W[3] - az, L2 = ex * ex + ez * ez;
        const t = Math.min(1, Math.max(0, ((pos.x - ax) * ex + (pos.z - az) * ez) / L2));
        const dx = pos.x - (ax + ex * t), dz = pos.z - (az + ez * t), d = Math.hypot(dx, dz);
        if (d >= rad || d < 1e-5) continue;
        corners(id); span(t, sp); if (sp[1] < y + STEP_UP || sp[0] > y + BODY_H) continue; // under your step, or over your head
        const k = (rad - d) / d; pos.x += dx * k; pos.z += dz * k; push.x += dx * k; push.z += dz * k; push.n++;
      }
    },
    // highest roof/ledge/stair at (x, z) no more than a step above y
    surfaceAt(x, z, y) {
      let best = -Infinity; const c = cellOf(x, z); if (c < 0) return best;
      for (let p = sS[c], p1 = sS[c + 1]; p < p1; p++) {
        const id = sL[p]; if (KIND[id] !== 2) continue;
        const h = surf(id, x, z); if (h <= y + STEP_UP && h > best) best = h;
      }
      return best;
    },
    // lowest surface strictly between y0 and y1 (a roof or ceiling above your head), or null
    ceilingAt(x, z, y0, y1) {
      let best = null; const c = cellOf(x, z); if (c < 0) return best;
      for (let p = sS[c], p1 = sS[c + 1]; p < p1; p++) {
        const h = surf(sL[p], x, z); if (h > y0 && h <= y1 && (best === null || h < best)) best = h;
      }
      return best;
    },
    // tallest wall top within r of (x, z) (for landmark collision lines without a height)
    wallTop(x, z, r) {
      let top = -Infinity; const c = cellOf(x, z); if (c < 0) return top;
      for (let p = wS[c], p1 = wS[c + 1]; p < p1; p++) {
        const id = wL[p]; if (KIND[id] !== 1) continue; wall(id);
        const ax = W[0], az = W[1], ex = W[2] - ax, ez = W[3] - az, L2 = ex * ex + ez * ez;
        const t = Math.min(1, Math.max(0, ((x - ax) * ex + (z - az) * ez) / L2));
        if (Math.hypot(x - ax - ex * t, z - az - ez * t) < r) { corners(id); top = Math.max(top, span(t, sp)[1]); }
      }
      return top;
    },
    // tallest drawn geometry on a collision line (a 2D segment with radius r): wall triangles passing within
    // r + 0.25 of it, and roofs/ledges over its ends and middle; -Infinity when nothing is drawn there
    topAlong(ax, az, bx, bz, r) {
      let top = -Infinity; fresh();
      const m = r + 0.25, i0 = Math.floor((Math.min(ax, bx) - m) / C), i1 = Math.floor((Math.max(ax, bx) + m) / C);
      const j0 = Math.floor((Math.min(az, bz) - m) / C), j1 = Math.floor((Math.max(az, bz) + m) / C);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const c = cellAt(i, j); if (c < 0) continue;
        for (let p = wS[c], p1 = wS[c + 1]; p < p1; p++) {
          const id = wL[p], o = id * 9; if (KIND[id] !== 1 || stamp[id] === mark) continue; stamp[id] = mark; wall(id);
          if (segSegDist(ax, az, bx, bz, W[0], W[1], W[2], W[3]) < m) top = Math.max(top, V[o + 1], V[o + 4], V[o + 7]);
        }
        for (let p = sS[c], p1 = sS[c + 1]; p < p1; p++) {
          const id = sL[p]; if (KIND[id] !== 2) continue;
          let h = surf(id, ax, az); if (h > top) top = h;
          h = surf(id, bx, bz); if (h > top) top = h;
          h = surf(id, mx, mz); if (h > top) top = h;
        }
      }
      return top;
    },
    // first triangle hit along a ray (2D DDA over the cells): { x, y, z, nx, ny, nz, d } or null
    raycast(o, dir, far, only = null) { // only: a mask over the sources (non-zero: test it), or null for all
      const hx = Math.hypot(dir.x, dir.z);
      let i = Math.floor(o.x / C), j = Math.floor(o.z / C);
      const si = dir.x > 0 ? 1 : -1, sj = dir.z > 0 ? 1 : -1;
      const tdx = Math.abs(dir.x) > 1e-9 ? C / Math.abs(dir.x) : Infinity, tdz = Math.abs(dir.z) > 1e-9 ? C / Math.abs(dir.z) : Infinity;
      let tx = Math.abs(dir.x) > 1e-9 ? ((dir.x > 0 ? (i + 1) * C - o.x : o.x - i * C) / Math.abs(dir.x)) : Infinity;
      let tz = Math.abs(dir.z) > 1e-9 ? ((dir.z > 0 ? (j + 1) * C - o.z : o.z - j * C) / Math.abs(dir.z)) : Infinity;
      let best = far, hit = -1; fresh();
      for (let guard = 0; guard < 400; guard++) {
        const c = cellAt(i, j);
        if (c >= 0) for (let w = 0; w < 2; w++) {
          const S = w ? sS : wS, L = w ? sL : wL;
          for (let p = S[c], p1 = S[c + 1]; p < p1; p++) {
            const id = L[p];
            if (stamp[id] === mark || KIND[id] === 0 || (only && !only[SRC[id]])) continue; stamp[id] = mark;
            const q = id * 9; // Möller-Trumbore, both sides
            const e1x = V[q + 3] - V[q], e1y = V[q + 4] - V[q + 1], e1z = V[q + 5] - V[q + 2], e2x = V[q + 6] - V[q], e2y = V[q + 7] - V[q + 1], e2z = V[q + 8] - V[q + 2];
            const px = dir.y * e2z - dir.z * e2y, py = dir.z * e2x - dir.x * e2z, pz = dir.x * e2y - dir.y * e2x, det = e1x * px + e1y * py + e1z * pz;
            if (Math.abs(det) < 1e-9) continue;
            const inv = 1 / det, sx = o.x - V[q], sy = o.y - V[q + 1], sz = o.z - V[q + 2], u = (sx * px + sy * py + sz * pz) * inv;
            if (u < 0 || u > 1) continue;
            const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dir.x * qx + dir.y * qy + dir.z * qz) * inv;
            if (v < 0 || u + v > 1) continue;
            const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
            if (t > 0.05 && t < best) { best = t; hit = id; }
          }
        }
        const tNext = Math.min(tx, tz);
        if (hit >= 0 && best <= tNext) break;
        if (tNext > far || (hx < 1e-9 && guard > 0)) break;
        if (tx < tz) { tx += tdx; i += si; } else { tz += tdz; j += sj; }
      }
      if (hit < 0) return null;
      const q = hit * 9, e1x = V[q + 3] - V[q], e1y = V[q + 4] - V[q + 1], e1z = V[q + 5] - V[q + 2], e2x = V[q + 6] - V[q], e2y = V[q + 7] - V[q + 1], e2z = V[q + 8] - V[q + 2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= l; ny /= l; nz /= l; if (nx * dir.x + ny * dir.y + nz * dir.z > 0) { nx = -nx; ny = -ny; nz = -nz; }
      return { x: o.x + dir.x * best, y: o.y + dir.y * best, z: o.z + dir.z * best, nx, ny, nz, d: best, wall: KIND[hit] === 1, id: hit };
    },
  };
}

// Only the triangles that reach into the square of side 2 r round (x, z): small enough to be indexed in a moment, so that nobody
// walks through what stands around them while the whole index is still being built. -> { jobs, src: the job each one came from }
export function nearJobs(jobs, { x, z, r }) {
  const x0 = x - r, x1 = x + r, z0 = z - r, z1 = z + r, out = [], src = [], q = new Float64Array(9);
  jobs.forEach(({ P, I, M: e, box: b }, ji) => {
    if (b && (b[3] < x0 || b[0] > x1 || b[5] < z0 || b[2] > z1)) return; // box: [x, y, z] of its lowest and of its highest corner, in the world
    let T = new Float64Array(9 * 512), k = 0; const n = I ? I.length : P.length / 3;
    for (let t = 0; t + 2 < n; t += 3) {
      for (let c = 0; c < 3; c++) { // (the same arithmetic as solidBuild)
        const v = (I ? I[t + c] : t + c) * 3, x = P[v], y = P[v + 1], z = P[v + 2];
        if (e) { const w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]); q[c * 3] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; q[c * 3 + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; q[c * 3 + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w; }
        else { q[c * 3] = x; q[c * 3 + 1] = y; q[c * 3 + 2] = z; }
      }
      if (Math.max(q[0], q[3], q[6]) < x0 || Math.min(q[0], q[3], q[6]) > x1 || Math.max(q[2], q[5], q[8]) < z0 || Math.min(q[2], q[5], q[8]) > z1) continue;
      if (k + 9 > T.length) { const g = new Float64Array(T.length * 2); g.set(T); T = g; } T.set(q, k); k += 9;
    }
    if (k) { out.push({ P: T.subarray(0, k), I: null, M: null }); src.push(ji); }
  });
  return { jobs: out, src };
}
export const indexBuffers = D => [D.V, D.KIND, D.SRC, D.wall.start, D.wall.ids, D.surf.start, D.surf.ids].map(a => a.buffer); // to hand it from thread to thread
