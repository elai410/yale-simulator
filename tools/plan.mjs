// Part of plan.py: prints the roofs, roof-top boxes and outlines of some buildings (or of everything near a point) as JSON.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => s === 'three' ? { url: new URL('../vendor/three/three.module.min.js', import.meta.url).href, shortCircuit: true } : next(s, c) });
const { readTpk, decodeGrid } = await import('../src/loader.js'), { decodeCity, buildCity } = await import('../src/city-mesh.js'), { terrain } = await import('../src/terrain.js');
const load = f => { const b = gunzipSync(readFileSync(new URL(`../data/pack/${f}`, import.meta.url))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const { ids, at } = JSON.parse(process.argv[2]), W = JSON.parse(Buffer.from(load('world.json.gz')).toString()), D = decodeCity(readTpk(load('city.tpk.gz'))), n = W.buildings.length, f = v => new Float32Array(n).fill(v), b8 = () => new Uint8Array(n);
const T = terrain({ inner: decodeGrid(load('dtm.tpk.gz')), outer: decodeGrid(load('dtm_outer.tpk.gz')) });
const city = buildCity(D, { ground: () => 0, base: f(0), style: { row: new Uint16Array(n), sp: f(3), ww: f(1), eave: f(0), parapet: f(0), crenel: b8(), street: b8(), door: b8() }, roads: [], gates: [], skip: b8().fill(1) });
const near = (x, z) => at && Math.hypot(x - at[0], z - at[1]) < at[2] * 1.5, want = new Set(ids), cells = [], owners = new Set();
for (let k = 0; k < D.nk; k++) {
  const r = []; const c = D.cellRing[k]; for (let e = D.ringEdge[c]; e < D.ringEdge[c + 1]; e++) { const v = D.EA[e]; r.push([D.X[v], D.Y[v], D.Z[v]]); }
  if (!r.length) continue; const id = W.buildings[D.own[k]].id, m = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[2] / r.length], [0, 0]);
  if (want.has(id) || near(...m)) { cells.push({ id, r }); owners.add(D.own[k]); }
}
const feats = []; for (let i = 0; i < D.fown.length; i++) { const v = Array.from(D.feats.subarray(i * 9, i * 9 + 9)); if (want.has(W.buildings[D.fown[i]].id) || near(v[0], v[1])) feats.push(v); }
const mid = at ?? cells[0]?.r[0] ?? [0, 0, 0];
process.stdout.write(JSON.stringify({ cells, feats, land: T.heightAt(mid[0], at ? mid[1] : mid[2]), buildings: [...owners].map(o => { const b = W.buildings[o]; return { id: b.id, n: b.n, g: b.g, h: b.h, rings: city.rings.get(o) ?? [] }; }) }));
