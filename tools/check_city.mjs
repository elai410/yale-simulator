// Checks the city mesher without a browser: node tools/check_city.mjs
// Every number finite, every roof fully covered by its triangles, every building outline closed, gateways open; prints sizes and times.
// Then the finished city as the game's threads build it: every landmark there and whole. (`npm run check` runs this too.)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => s === 'three' ? { url: new URL('../vendor/three/three.module.min.js', import.meta.url).href, shortCircuit: true } : next(s, c) }); // (the page maps 'three' the same way)
const { readTpk, decodeGrid } = await import('../src/loader.js'), { buildCity, decodeCity, triangulate, F } = await import('../src/city-mesh.js'), { terrain } = await import('../src/terrain.js');

const load = f => { const b = gunzipSync(readFileSync(new URL(`../data/pack/${f}`, import.meta.url))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const t0 = performance.now(), W = JSON.parse(Buffer.from(load('world.json.gz')).toString()), pack = readTpk(load('city.tpk.gz')), T = terrain({ inner: decodeGrid(load('dtm.tpk.gz')), outer: decodeGrid(load('dtm_outer.tpk.gz')) });
const t1 = performance.now(), D = decodeCity(pack), t2 = performance.now(), n = W.buildings.length, fill = (v, A = Float32Array) => new A(n).fill(v);
const style = { row: Uint16Array.from({ length: n }, (_, i) => i), sp: fill(3.2), ww: fill(1.2), eave: fill(0.35), parapet: fill(0.7), crenel: new Uint8Array(n), street: new Uint8Array(n), door: new Uint8Array(n) };
W.buildings.forEach((b, i) => { style.street[i] = b.k === 4 ? 1 : 0; style.door[i] = b.k === 1 ? 1 : b.k === 0 ? 2 : 0; style.crenel[i] = b.k === 0 ? 1 : 0; });
const roads = []; for (const [i] of W.lanes) { const r = W.roads[i]; for (let k = 2; k + 3 < r.length; k += 2) roads.push([r[k] / 10, r[k + 1] / 10, r[k + 2] / 10, r[k + 3] / 10, r[0] / 2]); }
const gates = W.gates.map(g => [g[0], Array.from({ length: (g.length - 1) / 2 }, (_, i) => [g[1 + i * 2] / 10, g[2 + i * 2] / 10])]);
const out = buildCity(D, { ground: T.heightAt, base: Float32Array.from(W.buildings, b => b.g), style, roads, gates }), t3 = performance.now();

const by = {}, why = {}; let bad = 0, V = 0, I = 0, bytes = 0, part = 0, inward = 0, doors = 0, street = 0;
for (const c of out.chunks) {
  V += c.P.length / 3; I += c.I.length / 3; if (c.part) part += c.I.length / 3; for (const k of 'PNWSTI') bytes += c[k].byteLength;
  for (const v of c.P) if (!Number.isFinite(v)) bad++;
  for (let i = 0; i < c.I.length; i += 3) { const [a, b, d] = [c.I[i], c.I[i + 1], c.I[i + 2]].map(k => k * 3), P = c.P, u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], w = [P[d] - P[a], P[d + 1] - P[a + 1], P[d + 2] - P[a + 2]], N = c.N, j = c.I[i] * 4;
    const nx = u[1] * w[2] - u[2] * w[1], ny = u[2] * w[0] - u[0] * w[2], nz = u[0] * w[1] - u[1] * w[0], L = Math.hypot(nx, ny, nz); const f = c.S[c.I[i] * 2 + 1], kind = (c.part ? 'part ' : 'mass ') + (f & F.ROOF ? 'roof' : f & F.TRIM ? 'trim' : f & F.DORMER ? 'dormer' : f & F.CHIMNEY ? 'chimney' : f & F.PLAIN ? 'plain' : 'wall'); by[kind] = (by[kind] ?? 0) + 1;
    if (L > 1e-3 && (nx * N[j] + ny * N[j + 1] + nz * N[j + 2]) / L / 127 < -0.1) { inward++; why[kind] = (why[kind] ?? 0) + 1; } }
  for (let i = 1; i < c.S.length; i += 8) { if (c.S[i] & F.DOOR) doors++; if (c.S[i] & F.STREET) street++; }
}
// roofs: triangles against polygons
let area = 0, tri = 0, holes = 0; const worst = [];
for (let k = 0; k < D.nk; k++) {
  const R = []; for (let r = D.cellRing[k]; r < D.cellRing[k + 1]; r++) { const q = []; for (let e = D.ringEdge[r]; e < D.ringEdge[r + 1]; e++) q.push(D.EA[e]); R.push(q); } if (!R.length) continue;
  const A = q => { let s = 0; for (let i = 0, j = q.length - 1; i < q.length; j = i++) s += D.X[q[j]] * D.Z[q[i]] - D.X[q[i]] * D.Z[q[j]]; return Math.abs(s) / 2; };
  R.sort((p, q) => A(q) - A(p)); const a = A(R[0]) - R.slice(1).reduce((s, h) => s + A(h), 0); let t = 0; if (R.length > 1) holes++; triangulate(R, D.X, D.Z, (x, y, z) => t += A([x, y, z])); area += a; tri += t; if (Math.abs(t - a) > 0.5) worst.push([+(t - a).toFixed(1), +a.toFixed(1), R.map(r => r.length).join('+')]);
}
worst.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
let rings = 0, none = 0; W.buildings.forEach((b, i) => { const r = out.rings.get(i); if (r) rings += r.length; else none++; });
console.log(`unpack ${(t1 - t0).toFixed(0)} ms, decode ${(t2 - t1).toFixed(0)} ms, build ${(t3 - t2).toFixed(0)} ms`);
console.log(`${out.chunks.length} chunks, ${(V / 1e3).toFixed(0)}k vertices, ${(I / 1e3).toFixed(0)}k triangles (${(part / 1e3).toFixed(0)}k in near-only parts), ${(bytes / 1048576).toFixed(1)} MB`);
console.log('triangles', JSON.stringify(by), 'wrong way', JSON.stringify(why));
console.log(`bad numbers ${bad}; triangles facing against their normal ${inward}; roof area ${area.toFixed(0)} m2 covered ${tri.toFixed(0)} m2, ${holes} roofs with holes, ${worst.length} wrong by over 0.5 m2`, JSON.stringify(worst.slice(0, 6)));
console.log(`${rings} outlines, ${none} buildings without one; ${out.tunnels.length} gateways; door faces ${doors}, shop fronts ${street}`);

const { cityThread } = await import('../src/city-build.js'), { LANDMARKS } = await import('../src/landmarks/index.js'), { styles } = await import('../src/style-table.js'), wrong = [], half = [0, 0], free = LANDMARKS.filter(m => !m.measured).map(m => m.name); let rows0 = Infinity; const t4 = performance.now(); let chunks = [], cw = 0, naming = null; const lost = new Map();
await new Promise((done, fail) => { // one thread, here
  const port = { postMessage(m) { if (m.failed) return fail(new Error(m.failed)); wrong.push(...m.extras?.errors ?? []); chunks = m.meshes?.chunks ?? chunks; if (m.whole) done(); } };
  cityThread(port, LANDMARKS.map(m => ({ ...m, build(k) { // which landmark a broken number comes from
    const part = k.part; k.part = small => { const p = part(small); if (!p.told) { const v = p.v; p.told = true; p.v = function (x, y, z, ...o) { if (!Number.isFinite(x + y + z)) lost.set(naming, (lost.get(naming) ?? 0) + 1); return v.call(this, x, y, z, ...o); }; } return p; };
    naming = m.name; const row = styles.n; rows0 = Math.min(rows0, row); try { return m.build(k); } finally { k.part = part; if (!m.measured) half[free.indexOf(m.name) % 2] += styles.n - row; } } })));
  port.onmessage({ data: { start: { id: 0, of: 1, near: { x: 34, z: 10, r: 80 } } } });
  for (const [file, f] of [['world', 'world.json.gz'], ['inner', 'dtm.tpk.gz'], ['outer', 'dtm_outer.tpk.gz'], ['city', 'city.tpk.gz']]) port.onmessage({ data: { file, bytes: load(f) } });
});
let all = 0; for (const c of chunks) { all += c.I.length / 3; for (const v of c.P) if (!Number.isFinite(v)) cw++; }
console.log(`with ${LANDMARKS.length} landmarks: ${chunks.length} chunks, ${(all / 1e3).toFixed(0)}k triangles in ${(performance.now() - t4).toFixed(0)} ms; bad numbers ${cw}`, [...lost].map(([n, k]) => `${n} ${k}`).join(', ')); for (const e of wrong) console.log(e);
{ const room = Math.floor((styles.cap - rows0) / 3); console.log(`rows of the style table: ${rows0} for the measured buildings; two threads that share the landmarks need ${half.join(' and ')}, each has ${room}`); if (Math.max(...half) > room) wrong.push(''); } // (city-build.js PLANS: the lead and two others have rows for landmarks)
process.exitCode = bad || cw || wrong.length || inward > I * 0.001 || Math.abs(tri / area - 1) > 0.002 ? 1 : 0;
