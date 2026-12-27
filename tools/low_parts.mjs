// What the finished city has near the ground, for tools/clean_ground.py: one value per square metre of the core.
//   node tools/low_parts.mjs     reads data/raw/low/ground.f32 (the ground of the 4 m grid as the scan has it) and the packs, writes beside it
//   mark.u8    1 where a part of a landmark comes within 60 cm of the ground, or below it
//   top.f32    the highest step, terrace or floor of a landmark up to 1.15 m over the ground (nan: none)
//   cover.f32  the lowest of what a landmark spreads over the ground there, at any height: a step, a slab, a deck, a floor (nan: none)
//   foot.f32   the lowest point of any wall there, landmark or not (nan: none)
//   inside.u8  1 inside a building
import { readFileSync, writeFileSync } from 'node:fs';
import { cityBuilder } from '../src/city-build.js';
import { decodeCity, modelRange, outlines } from '../src/city-mesh.js';
import { heights } from '../src/heights.js';
import { LANDMARKS } from '../src/landmarks/index.js';
import { decodeGrid, readTpk } from '../src/loader.js';
import { pack, RAW } from './packio.mjs';

const LOW = new URL('low/', RAW), raw = readFileSync(new URL('ground.f32', LOW)), F = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const data = JSON.parse(new TextDecoder().decode(pack('world.json.gz'))), land = heights({ inner: { meta: { x0: -1500, z0: -1800, d: 4, nx: 751, nz: 751, origin_ground: 0 }, F }, outer: decodeGrid(pack('dtm_outer.tpk.gz')) });
const city = cityBuilder({ data, heightAt: land.heightAt, marks: LANDMARKS }), model = decodeCity(readTpk(pack('city.tpk.gz')), LANDMARKS), lines = outlines(model), style = city.dress();
const marks = city.landmarks(LANDMARKS, lines.rings), walls = city.walls(model, lines, style, modelRange(model, 0, 1), null); if (marks.errors.length) { console.error(marks.errors.join('\n')); process.exit(1); }

const X0 = -1500, Z0 = -1800, N = 3000, top = new Float32Array(N * N).fill(NaN), cover = new Float32Array(N * N).fill(NaN), mark = new Uint8Array(N * N), foot = new Float32Array(N * N).fill(NaN), inside = new Uint8Array(N * N);
function cells(ax, az, bx, bz, cx, cz, f) { // every cell whose middle lies in the triangle, and those its edges run through
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - X0)), x1 = Math.min(N - 1, Math.floor(Math.max(ax, bx, cx) - X0)), z0 = Math.max(0, Math.floor(Math.min(az, bz, cz) - Z0)), z1 = Math.min(N - 1, Math.floor(Math.max(az, bz, cz) - Z0)), S = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  if (Math.abs(S) > 1e-6) for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
    const x = X0 + i + 0.5, z = Z0 + j + 0.5, u = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / S, v = ((cx - bx) * (z - bz) - (cz - bz) * (x - bx)) / S, w = ((ax - cx) * (z - cz) - (az - cz) * (x - cx)) / S;
    if (u >= -1e-9 && v >= -1e-9 && w >= -1e-9) f(j * N + i);
  }
  for (const [px, pz, qx, qz] of [[ax, az, bx, bz], [bx, bz, cx, cz], [cx, cz, ax, az]]) { const n = Math.ceil(Math.hypot(qx - px, qz - pz) * 2) + 1; for (let k = 0; k <= n; k++) { const i = Math.floor(px + (qx - px) * k / n - X0), j = Math.floor(pz + (qz - pz) * k / n - Z0); if (i >= 0 && j >= 0 && i < N && j < N) f(j * N + i); } }
}
for (const [parts, own] of [[marks.parts, true], [walls.parts, false]]) for (const { P, N: M, I, m } of parts.map.values()) for (let q = 0; q < m; q += 3) {
  const [a, b, c] = [I[q] * 3, I[q + 1] * 3, I[q + 2] * 3], lo = Math.min(P[a + 1], P[b + 1], P[c + 1]), hi = Math.max(P[a + 1], P[b + 1], P[c + 1]), g = land.heightAt((P[a] + P[b] + P[c]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3), ny = M[I[q] * 4 + 1], up = ny > 76, wall = Math.abs(ny) <= 76, near = lo <= g + 1.2; if (!near && !(own && up)) continue;
  cells(P[a], P[a + 2], P[b], P[b + 2], P[c], P[c + 2], k => { if (own) { if (up && hi > g - 0.02 && !(cover[k] <= hi)) cover[k] = hi; if (lo < g + 0.6) mark[k] = 1; if (up && hi < g + 1.15 && !(top[k] >= hi)) top[k] = hi; } if (near && wall && !(foot[k] <= lo)) foot[k] = lo; });
}
for (const [b, rings] of lines.rings) { // (courts are rings of their own: a point is inside if an odd number of edges lie to one side of it)
  if (LANDMARKS.some(m => m.gone?.includes(data.buildings[b].id))) continue;
  const E = []; let z0 = 1e9, z1 = -1e9; for (const r of rings) { const m = r.length; for (let i = 0; i < m; i++) { const [p, q] = [r[i], r[(i + 1) % m]]; E.push([p[0], p[1], q[0], q[1]]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } }
  for (let j = Math.max(0, Math.floor(z0 - Z0)); j <= Math.min(N - 1, z1 - Z0); j++) {
    const z = Z0 + j + 0.5, xs = []; for (const [ax, az, bx, bz] of E) if ((az > z) !== (bz > z)) xs.push(ax + (bx - ax) * (z - az) / (bz - az)); xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil(xs[k] - X0 - 0.5)); i <= Math.min(N - 1, xs[k + 1] - X0 - 0.5); i++) inside[j * N + i] = 1;
  }
}
for (const [name, a] of [['mark.u8', mark], ['top.f32', top], ['cover.f32', cover], ['foot.f32', foot], ['inside.u8', inside]]) writeFileSync(new URL(name, LOW), Buffer.from(a.buffer));
console.log(`low parts: landmarks near the ground on ${mark.reduce((s, v) => s + v, 0)} m2, buildings on ${inside.reduce((s, v) => s + v, 0)} m2`);
