// Does the land come up through what a landmark lays on the ground, its steps, slabs and decks? Look here after every change of the land.
//   node tools/buried.mjs <folder>    what lay free with the packs in <folder> (a copy of data/pack from before the change) and no longer does
//   node tools/buried.mjs             all of it; most is meant, such as floors behind walls and the feet of steps
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { cityBuilder } from '../src/city-build.js';
import { decodeCity, join, outlines, Parts } from '../src/city-mesh.js';
import { heights } from '../src/heights.js';
import { LANDMARKS } from '../src/landmarks/index.js';
import { decodeGrid, readTpk } from '../src/loader.js';
import { pack } from './packio.mjs';

const D = 0.1, before = process.argv[2]; // looked at every 10 cm. Without packs from before to compare with, what lies deeper than 60 cm counts as meant to
if (before && !existsSync(`${before}/dtm.tpk.gz`)) { console.error(`no packs in ${before}`); process.exit(2); }
const old = f => { if (!existsSync(`${before}/${f}`)) return pack(f); const b = gunzipSync(readFileSync(`${before}/${f}`)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const land = get => heights({ inner: decodeGrid(get('dtm.tpk.gz')), outer: decodeGrid(get('dtm_outer.tpk.gz')) }).heightAt, now = land(pack), then = before && land(old);
const data = JSON.parse(new TextDecoder().decode(pack('world.json.gz'))), { rings } = outlines(decodeCity(readTpk(pack('city.tpk.gz'))));

const W = 1 << 16, cell = (i, j) => (i + W / 2) * W + j + W / 2, where = key => [Math.floor(key / W) - W / 2, key % W - W / 2]; // a place in steps of D as one number
function floors(m, heightAt) { // place -> the highest of a landmark's level faces there that is less than 2.5 m over the land
  const parts = new Parts(), k = cityBuilder({ data, heightAt, marks: [m] }).kitFor({ mass: parts.mass, small: parts.small, rings }), S = new Map(); m.build(k); k.close();
  for (const { P, N, I } of join([parts.settle().pack()])) for (let q = 0; q < I.length; q += 3) {
    if (N[I[q] * 4 + 1] < 100) continue; const [a, b, c] = [I[q] * 3, I[q + 1] * 3, I[q + 2] * 3], X = [P[a], P[b], P[c]], Y = [P[a + 1], P[b + 1], P[c + 1]], Z = [P[a + 2], P[b + 2], P[c + 2]];
    const det = (X[1] - X[0]) * (Z[2] - Z[0]) - (X[2] - X[0]) * (Z[1] - Z[0]); if (Math.abs(det) < 1e-6 || Math.max(...Y) - heightAt((X[0] + X[1] + X[2]) / 3, (Z[0] + Z[1] + Z[2]) / 3) > 2.5) continue;
    for (let i = Math.ceil(Math.min(...X) / D), i1 = Math.max(...X) / D; i <= i1; i++) for (let j = Math.ceil(Math.min(...Z) / D), j1 = Math.max(...Z) / D; j <= j1; j++) {
      const x = i * D - X[0], z = j * D - Z[0], u = (x * (Z[2] - Z[0]) - (X[2] - X[0]) * z) / det, v = ((X[1] - X[0]) * z - x * (Z[1] - Z[0])) / det; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
      const y = Y[0] + u * (Y[1] - Y[0]) + v * (Y[2] - Y[0]), key = cell(i, j); if (!(S.get(key) >= y)) S.set(key, y);
    }
  }
  return S;
}

let bad = 0; const warn = console.warn; console.warn = () => {};
for (const m of LANDMARKS) {
  const over = (S, f) => new Map([...S].map(([key, y]) => { const [i, j] = where(key); return [key, y - f(i * D, j * D)]; })), A = over(floors(m, now), now), B = before ? over(floors(m, then), then) : null, spots = new Map(); let n = 0;
  for (const [key, h] of A) { if (B ? !(h < 0.005 && B.get(key) >= 0.005) : !(h < 0.005 && h > -0.6)) continue; n++; const at = where(key).map(v => Math.round(v * D / 2) * 2).join(', '), s = spots.get(at) ?? [0, 0]; spots.set(at, [s[0] + 1, Math.min(s[1], h)]); }
  if (n * D * D > 0.5) { bad++; console.log(`${m.name}: ${(n * D * D).toFixed(1)} m2 under the land, at ` + [...spots].sort((a, b) => b[1][0] - a[1][0]).slice(0, 5).map(([at, [c, h]]) => `(${at}) ${(c * D * D).toFixed(1)} m2, ${Math.round(-h * 100)} cm deep`).join('; ')); }
}
console.warn = warn; console.log(bad ? `${bad} landmarks to look at` : 'no landmark lies under the land'); process.exitCode = bad && before ? 1 : 0;
