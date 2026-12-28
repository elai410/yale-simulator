// What stands where. Every tree the laser scan saw and every one only the map knows, the bushes in the woods, the lamps, benches, signs
// and racks, the crosswalks: each gets a spot where it can really stand, here and once, so the game only has to put it there. Out of the
// road (a crown hangs over it, its trunk does not), out of walls and off steps, clear of doors and gateways, beside a walk rather than
// in the middle of it. The city it is checked against is the finished one, landmarks and all.
//   node tools/place.mjs [--list]     run it after the landmarks, the paving, the trees or the furniture changed (half a minute)
// Reads data/raw/trees.npy (pack_trees.py), poles.json (pack_poles.py), furniture.json (pack_furniture.py), crossings.json (pack_city.py) and the packs.
// Writes data/pack/trees.tpk.gz and props.tpk.gz (planting.js, props.js, ground.js laneMarkings).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { cityThread } from '../src/city-build.js';
import { unpackRings } from '../src/city-rings.js';
import { deckTops, deckHeight } from '../src/bridges.js';
import { heights } from '../src/heights.js';
import { LANDMARKS } from '../src/landmarks/index.js';
import { decodeGrid, readTpk } from '../src/loader.js';
import { decodePaving } from '../src/paving.js';
import { BODY_H, STEP_UP, solidQueries } from '../src/solid-index.js';
import { bbox, hashOf, inRing, pts } from '../src/util.js';
import { npy, pack, RAW, tpk, write } from './packio.mjs';

const t0 = performance.now(), LIST = process.argv.includes('--list'), json = f => JSON.parse(readFileSync(new URL(f, RAW))), text = b => JSON.parse(new TextDecoder().decode(b));
const world = text(pack('world.json.gz')), land = heights({ inner: decodeGrid(pack('dtm.tpk.gz')), outer: decodeGrid(pack('dtm_outer.tpk.gz')) }), G = land.heightAt, deckAt = deckHeight(G);

// ---- the finished city: its surfaces, its gateways, the doors of the landmarks
const doors = [], got = {}; // [x, z, the way it faces x, z, width]
const watched = LANDMARKS.map(m => ({ ...m, build(k) {
  const P = Object.getPrototypeOf(k.at(0, 0, 0, 0)), open = P.open;
  P.open = function (x, y, z, w, h, s, o = {}) { if (this.k.win(s).type === 'door') { const f = this.at(x, z, o.turn ?? 0, y), p = f.pt([0, 0, 0]), n = f.dir([0, 0, 1]); if (p[1] - G(p[0], p[2]) < 2.5) doors.push([p[0], p[2], n[0], n[2], w]); } return open.call(this, x, y, z, w, h, s, o); };
  try { return m.build(k); } finally { P.open = open; }
} }));
await new Promise((done, fail) => { // one thread, here
  const port = { postMessage(m) { if (m.failed || m.extras?.errors.length) fail(new Error(m.failed ?? m.extras.errors.join('\n'))); Object.assign(got, m); if (m.whole) done(); } };
  cityThread(port, watched); port.onmessage({ data: { start: { id: 0, of: 1, near: { x: 34, z: 10, r: 80 } } } });
  for (const [file, f] of [['world', 'world.json.gz'], ['inner', 'dtm.tpk.gz'], ['outer', 'dtm_outer.tpk.gz'], ['city', 'city.tpk.gz']]) port.onmessage({ data: { file, bytes: pack(f) } });
});
const push = { x: 0, z: 0, n: 0 }, solid = solidQueries(got.whole, push, STEP_UP, BODY_H);

// ---- lists by square of ground
const square = (S, list, box) => { // around(x, z): the entries whose box reaches this square
  const cells = new Map(), key = (i, j) => i * 100003 + j, none = [];
  for (const o of list) { const [a, b, c, d] = box(o); for (let i = Math.floor(a / S); i <= Math.floor(c / S); i++) for (let j = Math.floor(b / S); j <= Math.floor(d / S); j++) { const k = key(i, j), l = cells.get(k); if (l) l.push(o); else cells.set(k, [o]); } }
  return (x, z) => cells.get(key(Math.floor(x / S), Math.floor(z / S))) ?? none;
};
const grown = (b, m) => [b[0] - m, b[1] - m, b[2] + m, b[3] + m];
const outline = unpackRings(got.outlines), buildings = world.buildings.map((b, i) => ({ k: b.k, rings: outline[i] ?? [] })).filter(b => b.rings.length).map(b => ({ ...b, box: bbox(b.rings.flat()) }));
const turn = r => Math.sign(r.reduce((a, [x, z], i) => { const [p, q] = r.at(i - 1); return a + p * z - x * q; }, 0)); // a court is a ring that turns the other way: inside both it and the house's own outline one is outdoors, where two parts of a house overlap one is not
const housesBy = square(20, buildings, b => grown(b.box, 14)), indoors = (x, z) => housesBy(x, z).some(b => x > b.box[0] && x < b.box[2] && z > b.box[1] && z < b.box[3] && b.rings.reduce((n, r) => n + (inRing(r, x, z) ? turn(r) : 0), 0) !== 0), byYale = (x, z) => housesBy(x, z).some(b => b.k === 0);
const areas = Object.fromEntries(['water', 'pitch', 'wood'].map(k => [k, world.areas[k].map(a => { const rings = a.r.map(pts); return { rings, box: bbox(rings[0]) }; })]));
const within = (list, x, z) => list.some(a => x > a.box[0] && x < a.box[2] && z > a.box[1] && z < a.box[3] && a.rings.reduce((c, r) => c !== inRing(r, x, z), false));
const ways = world.roads.map(r => ({ w: r[0], cls: r[1], p: pts(r.slice(2)) })), pieces = []; // cls 0 walk, 1 street or drive, 2 unpaved path, 3 pedestrian street, 4 steps
for (const w of ways) for (let i = 1; i < w.p.length; i++) pieces.push({ w: w.w, cls: w.cls, a: w.p[i - 1], b: w.p[i] });
const piecesBy = square(20, pieces, s => grown(bbox([s.a, s.b]), 12)), toPiece = ({ a, b }, x, z) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
const inStreet = (x, z) => piecesBy(x, z).some(s => { if (s.cls !== 1) return false; const d = toPiece(s, x, z); if (d < s.w / 2 + 1.5) return true; if (s.w < 6 || d > 9) return false; // (as wide as the survey has it, but for drives and the lanes of car parks)
  const { a, b } = s, ex = b[0] - a[0], ez = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))), n = Math.ceil(d * 2); for (let i = 0; i <= n; i++) if (surface(x + (a[0] + ex * t - x) * i / n, z + (a[1] + ez * t - z) * i / n) !== 2) return false; return true; });

// ---- the survey of the pavements: a cell's polygons are cut into rows of 4 m, each with the edges that cross it; a spot lies in a polygon if an odd number of them are to the right of it
const byCell = new Map(decodePaving(readTpk(pack('paving.tpk.gz'))).map(c => [c.i * 1000 + c.j, c])), ROW = 4, ROWS = 128 / ROW;
const rowsOf = (polys, z0) => { // -> E: the edges, [ax, az, bx, bz ...]; end[run]: where a polygon's edges in a row stop; first[row]: that row's first run
  const N = polys.length, at = new Uint32Array(ROWS * N), each = f => { for (let p = 0; p < N; p++) for (const r of polys[p]) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const az = r[i + 1], bz = r[j + 1]; if (az === bz) continue;
    for (let k = Math.max(0, Math.floor((Math.min(az, bz) - z0) / ROW)), e = Math.min(ROWS - 1, Math.floor((Math.max(az, bz) - z0) / ROW)); k <= e; k++) f(k * N + p, r[i], az, r[j], bz);
  } };
  each(s => { at[s] += 4; }); const first = new Uint32Array(ROWS + 1), end = []; let n = 0;
  for (let k = 0, s = 0; k < ROWS; k++) { for (let p = 0; p < N; p++, s++) if (at[s]) { const m = at[s]; at[s] = n; end.push(n += m); } first[k + 1] = end.length; }
  const E = new Float32Array(n); each((s, ax, az, bx, bz) => { const o = at[s]; E[o] = ax; E[o + 1] = az; E[o + 2] = bx; E[o + 3] = bz; at[s] = o + 4; }); return { E, end, first };
};
const inRows = ({ E, end, first }, k, x, z) => { for (let q = first[k], i = q ? end[q - 1] : 0; q < first[k + 1]; q++) { let c = false; for (const e = end[q]; i < e; i += 4) if ((E[i + 1] > z) !== (E[i + 3] > z) && x < (E[i + 2] - E[i]) * (z - E[i + 1]) / (E[i + 3] - E[i + 1]) + E[i]) c = !c; if (c) return true; } return false; };
const surface = (x, z) => { // 2 asphalt, 1 walk, 0 open ground
  const c = byCell.get(Math.floor((x + 1536) / 128) * 1000 + Math.floor((z + 1836) / 128)); if (!c) return 0; const z0 = c.box[1] + 1, k = Math.min(ROWS - 1, Math.max(0, Math.floor((z - z0) / ROW)));
  return inRows(c.rowsA ??= rowsOf(c.asph, z0), k, x, z) ? 2 : inRows(c.rowsW ??= rowsOf(c.walk, z0), k, x, z) ? 1 : 0;
};
// On a narrow pavement (up to 3.6 m), does something r metres to either side leave less than 1.25 m to walk past it? Mapped or not: the survey has them all.
const WAY = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);
const blocks = (x, z, r) => {
  if (!hard(x, z)) return false; const run = WAY.map(([c, s]) => [1, -1].map(e => { let d = 0; while (d < 3.6 && hard(x + c * e * (d + 0.3), z + s * e * (d + 0.3))) d += 0.3; return d; }));
  return run.some(([a, b], i) => { const [p, q] = run[(i + 3) % 6]; return a + b < 3.6 && Math.max(p, q) >= 3 && Math.min(p, q) >= 1.2 && Math.max(a, b) - r < 1.25; });
};
// Does (x, z) lie in the middle of a walk: over a metre from either edge of a strip less than 6 m wide? Nobody wants to walk round a hydrant there. (Seen on the
// survey's pavement: the line a map draws for a walk is often not its middle, and what keeps clear of the line stands in the middle then.)
const walkAt = (x, z) => surface(x, z) !== 2 && hard(x, z), midst = (x, z) => walkAt(x, z) && WAY.some(([c, s]) => { const run = e => { let d = 0; while (d < 5 && walkAt(x + c * e * (d + 0.3), z + s * e * (d + 0.3))) d += 0.3; return d; }, a = run(1); if (a < 1) return false; const b = run(-1); return b > 1 && a + b < 6; });
const atKerb = (x, z) => [...WAY, ...WAY.map(([c, s]) => [-c, -s])].some(([c, s]) => surface(x + c * 1.3, z + s * 1.3) === 2); // the strip along a street, where its furniture belongs
const onRoad = (x, z, r) => surface(x, z) === 2 || (r > 0 && (surface(x + r, z) === 2 || surface(x - r, z) === 2 || surface(x, z + r) === 2 || surface(x, z - r) === 2));

// ---- what must stay clear: in front of doors, and the mouths of the ways that lead through buildings
const over = (x, z, y0, y1) => solid.ceilingAt(x, z, y0, y1) !== null, clear = []; // [x, z, direction out x, z, half width, how far out]
for (const [x, z, nx, nz, w] of doors) clear.push([x, z, nx, nz, w / 2 + 0.5, 4]);
for (const { w, line } of got.passages) for (const [a, b] of [[line[0], line[1]], [line.at(-1), line.at(-2)]]) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; clear.push([a[0], a[1], (a[0] - b[0]) / l, (a[1] - b[1]) / l, w / 2 + 0.7, 6]); }
for (const { w, cls, p } of ways) { // the landmarks' own gateways: where a walk goes in under something built
  if (cls === 2) continue; let was = null, at = null;
  for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L)); for (let k = i > 1 ? 1 : 0; k <= n; k++) {
    const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, g = G(x, z), now = over(x, z, g + 1.8, g + 25); if (was !== null && now !== was) { const [ux, uz] = [(bx - ax) / L, (bz - az) / L], s = now ? -1 : 1, [mx, mz] = now ? at : [x, z]; clear.push([mx, mz, ux * s, uz * s, Math.min(w, 5) / 2 + 0.7, 6]); } was = now; at = [x, z];
  } }
}
// crosswalks: only where there is asphalt under them. Two that meet out on the asphalt are one
const CROSSINGS = { // by hand, from the aerial photograph: [x, z] near the middle of one that is not there; [from x, z, to x, z, a ladder?] one more
  gone: [[402, -583], [388.4, -582.1], [404, -590.4], [379.1, -593.1], [-37, -598.5],
    [40, 437.8], [29, 442.8], [26.3, 429.5], [36.7, 424.8], [254.7, 560.4], [264, 554.4], [265.6, 565.1], [255.6, 569.4], [477, 178.5], [470, 189.3], [531.6, 70.2], [-115, 33.5], [-114.2, 43.5], [393.9, -1.7], [401.8, 13.1], [412.3, 9.6], [404.3, -4.5]],
  more: [[381.6, -584.3, 397.8, -579.9, 0], [403.8, -589.8, 402.2, -580, 1], [379.5, -596.4, 377.9, -587, 1], // Hillhouse Avenue at Sachem Street
    [141.5, -131.2, 166.5, -119.3, 0], [166.2, -138.5, 166.8, -121, 0], [143.2, -151.2, 136.7, -138.5, 0], [146.5, -151, 160.2, -144.3, 0], // College and Grove Street
    [-358.5, 217.5, -345.5, 219.6, 0], [-360.2, 218.3, -366.2, 228.3, 0], [-345.4, 220.8, -352.2, 231.6, 0], [-366.2, 229.3, -353.8, 233.4, 0], // York and Chapel Street
    [-244, 274.8, -238.2, 277.8, 1], [-247.2, 276, -252.2, 285.4, 1], [-251.6, 288.2, -245.8, 291.2, 1], [-237.8, 281.4, -242.6, 289.2, 1], // High and Chapel Street: one closed ring on the map
    [165.1, 180.7, 173.9, 185.7, 0], [174.6, 188.1, 166.8, 204, 0], [154.9, 200.3, 163.6, 205.1, 0], [162.5, 181.9, 154.3, 197.1, 0], // Elm and Temple Street
    [263.7, 238.7, 256, 253.5, 1], [267.8, 238.7, 280.8, 245.9, 1], [281.6, 248.7, 273.9, 263.2, 1], [256.8, 257.1, 269.6, 264.8, 1], // Elm and Church Street
    [129.4, 481, 123.5, 493.3, 1], [134, 481, 146, 489.5, 1], [146.8, 493, 141.9, 504, 1], [123, 497.1, 138.3, 505.8, 1], // Chapel and Church Street
    [30.9, 424.1, 23.8, 437, 1], [34.9, 423, 41.7, 427.1, 1], [42.8, 430.9, 36.8, 445.2, 1], [26, 441.9, 31.7, 445.5, 1], // Chapel and Temple Street
    [343.7, 103.6, 356.6, 111.1, 0], [357.2, 113.2, 353.7, 119.2, 0], [339.3, 113.1, 351.3, 119.8, 0], [341.7, 104.4, 338.3, 111.1, 0], // Wall and Church Street
    [393.6, 311.7, 387.8, 322.7, 1], [397.2, 310.4, 404.1, 314.5, 1], [404.9, 318.1, 399.2, 328.8, 1], [388.3, 326.5, 395.4, 330.4, 1], // Elm and Orange Street
    [256.2, 555.5, 251.9, 564.4, 1], [260.3, 553.9, 267.7, 555, 1], [268.8, 558.3, 261.4, 569.8, 1], [251.9, 568.3, 258, 571.3, 1], // Chapel and Orange Street
    [243.2, 43.8, 247.8, 46.1, 1], [236, 57.2, 240.4, 59.5, 1], [237.4, 45, 233.9, 51.5, 0], [249.5, 52, 246, 58.1, 0], // Wall and Temple Street
    [299.2, -64.1, 308, -59.1, 1], [308.7, -56.7, 302.8, -45.7, 1], [291.4, -50.1, 300.2, -45.1, 0], [296.7, -63.4, 290.8, -52.7, 0], // Grove and Temple Street (the bars from a photograph of December 2024)
    [103.1, -33.2, 113.3, -27.8, 1], [99.2, -23.2, 108.2, -19.1, 1], [114, -25.3, 110.7, -19.4, 0], // Wall and College Street
    [473.5, 175.5, 481.7, 182.5, 1], [466.3, 187.9, 474.5, 191.2, 1], // Wall and Orange Street
    [534.6, 67.4, 543, 72.2, 0], [543.6, 74.5, 538.5, 86.7, 0], [525.4, 83.1, 535.9, 87.4, 0], [532, 68, 525, 80, 0], // Grove and Orange Street
    [398.5, -8.7, 410.9, -0.3, 1], [412.4, 2.1, 411.8, 14.1, 1], [394.8, 6.4, 409.4, 14.5, 1], [396, -7.6, 393.7, 3.9, 1], // Whitney Avenue and Grove Street (the bars from a photograph of December 2024)
    [-120.5, 39.9, -113, 25.2, 0], [-119.4, 41.9, -110.3, 47.2, 0], // Elm and High Street: 1.9 m further west, 1.3 m further south (aerial photograph of 2023)
    [28.3, 100.9, 38, 107.3, 0], [38.8, 111.3, 29.7, 127.8, 0], [16.1, 122.8, 27, 128.8, 0], // Elm and College Street
  ],
};
const cross = []; { const list = [...json('crossings.json').walks.map(([a, b, c, d, l]) => [a / 10, b / 10, c / 10, d / 10, l]).filter(([a, b, c, d]) => !CROSSINGS.gone.some(p => { const [x, z] = p, hit = Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) < 2; if (hit) p.hit = true; return hit; })), ...CROSSINGS.more]; for (const p of CROSSINGS.gone) if (!p.hit) console.log(`by hand: no crosswalk at ${p[0]}, ${p[1]}`);
  const ends = list.flatMap((c, i) => [[c[0], c[1], i, 0], [c[2], c[3], i, 2]]), meets = ends.map(([x, z, i]) => surface(x, z) === 2 ? ends.filter(([a, b, k]) => k !== i && Math.hypot(a - x, b - z) < 0.6) : []);
  ends.forEach(([x, z, i, at], n) => { if (meets[n].length !== 1) return; const [, , k, to] = meets[n][0]; if (!list[i] || !list[k] || i === k) return; const p = list[i], q = list[k], a = [p[2 - at], p[3 - at]], b = [q[2 - to], q[3 - to]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / L > 3) return; list[i] = [...a, ...b, p[4]]; list[k] = null; });
  for (const c of list) { if (!c) continue; const [ax, az, bx, bz, ladder] = c, dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), tx = dx / L, tz = dz / L; let a = -1, b = -1; for (let s = 0; s <= L; s += 0.25) if (surface(ax + tx * s, az + tz * s) === 2) { if (a < 0) a = s; b = s; }
    if (b - a < 2.5) continue; const A = [ax + tx * a, az + tz * a], B = [ax + tx * b, az + tz * b];
    cross.push(...[...A, ...B].map(v => Math.round(v * 10)), ladder); clear.push([...A, -tx, -tz, 1, 2], [...B, tx, tz, 1, 2]); }
}
// where the lines painted along a street stop: across another street, and at a crosswalk. [which way, from, how long], decimetres along it; what would be left between two of them, under 6 m, goes too
const gaps = []; { const over = json('crossings.json').streets;
  for (const [w] of world.lanes) { const { p } = ways[w], S = [0], cut = [], box = grown(bbox(p), 1); for (let i = 1; i < p.length; i++) S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    for (const [j, x, z, o] of over) if (j === w) { let best = 1e9, at = 0; for (let i = 1; i < p.length; i++) { const d = toPiece({ a: p[i - 1], b: p[i] }, x / 10, z / 10); if (d < best) { best = d; at = S[i - 1] + Math.sqrt(Math.max(0, Math.hypot(x / 10 - p[i - 1][0], z / 10 - p[i - 1][1]) ** 2 - d * d)); } } cut.push([at - o / 10 - 1, at + o / 10 + 1]); }
    for (let c = 0; c < cross.length; c += 5) { const [ax, az, bx, bz] = cross.slice(c, c + 4).map(v => v / 10), ex = bx - ax, ez = bz - az; if (Math.max(ax, bx) < box[0] || Math.min(ax, bx) > box[2] || Math.max(az, bz) < box[1] || Math.min(az, bz) > box[3]) continue;
      for (let i = 1; i < p.length; i++) { const [px, pz] = p[i - 1], dx = p[i][0] - px, dz = p[i][1] - pz, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((ax - px) * ez - (az - pz) * ex) / D, u = ((ax - px) * dz - (az - pz) * dx) / D, half = 2.5 / Math.max(0.5, Math.abs(D) / Math.hypot(dx, dz) / Math.hypot(ex, ez)); if (t >= 0 && t <= 1 && u >= 0 && u <= 1) cut.push([S[i - 1] + (S[i] - S[i - 1]) * t - half, S[i - 1] + (S[i] - S[i - 1]) * t + half]); } }
    if (!cut.length) continue; const end = S.at(-1), left = []; let s = 0; for (const [a, b] of [...cut.sort((a, b) => a[0] - b[0]), [end, end]]) { if (a - s >= 6) left.push([s, a]); s = Math.max(s, b); }
    s = 0; for (const [a, b] of [...left, [end, end]]) { if (a > s) gaps.push([w, Math.round(s * 10), Math.round((a - s) * 10)]); s = b; } }
}
const clearBy = square(20, clear, ([x, z]) => [x - 9, z - 9, x + 9, z + 9]), inTheWay = (x, z, r) => clearBy(x, z).some(([cx, cz, nx, nz, half, out]) => { const dx = x - cx, dz = z - cz, a = dx * nx + dz * nz; return a > -1.5 && a < out + r && Math.abs(dx * nz - dz * nx) < half + r; });

// What a thing at (x, z) stands on: the ground, a bridge, or a landmark's paving or terrace, if that is level all about it.
const ROUND = [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]], bare = (x, z) => deckAt(x, z, 0, 0, true) ?? G(x, z);
const floor = (x, z) => { const g = bare(x, z), y = solid.surfaceAt(x, z, g + 0.1); return y > g + 0.02 && y < g + 0.62 && ROUND.every(([a, b]) => Math.abs(solid.surfaceAt(x + a, z + b, g + 0.1) - y) < 0.05) ? y : g; };
const paved = square(20, got.extras.paves.filter(p => p.col !== null), p => bbox(p.r)), hard = (x, z) => surface(x, z) > 0 || paved(x, z).some(p => inRing(p.r, x, z));
// Why something r metres wide and h high cannot stand at (x, z), or null.
function why(x, z, r, h, { road = true, middle = false, roof = 90 } = {}) {
  if (road && onRoad(x, z, r + 0.15)) return 'road';
  if (middle && midst(x, z)) return 'middle of a walk';
  if (inTheWay(x, z, r)) return 'door, gateway or crosswalk';
  if (indoors(x, z)) return 'wall';
  const g = floor(x, z), top = Math.max(h, 2.4) - STEP_UP; if (solid.surfaceAt(x, z, g + top) > g + 0.06) return 'on something';
  const p = { x, y: g, z }; push.n = 0; solid.collideWalls(p, r + 0.08, g); if (push.n) return 'wall';
  if (over(x, z, g + 0.3, g + roof)) return 'roof';
  if (blocks(x, z, r)) return 'narrow walk';
  if (within(areas.water, x, z)) return 'water';
  return null;
}
// The nearest spot to (x, z) on a grid of `step` metres, no more than `reach` away, where it can stand: [x, z], or null.
const RINGS = new Map(), ringsOf = (step, reach) => { const k = step + ':' + reach; let l = RINGS.get(k); if (!l) { l = []; const m = Math.floor(reach / step); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const d = Math.hypot(i, j) * step; if (d <= reach) l.push([i * step, j * step, d]); } l.sort((a, b) => a[2] - b[2]); RINGS.set(k, l); } return l; };
const settle = (x, z, step, reach, ok) => { for (const [dx, dz] of ringsOf(step, reach)) if (ok(x + dx, z + dz)) return [x + dx, z + dz]; return null; };
const tally = {}, note = (what, how, reason, at) => { const k = `${what}: ${how} (${reason})`; (tally[k] ??= []).push(at); };

// ---- trees: a species that fits the shape and the place (elms on the Green and the old quads: New Haven is the Elm City)
const KINDS = ['oak', 'redOak', 'elm', 'maple', 'plane', 'linden', 'locust', 'small', 'dogwood', 'pine', 'spruce', 'shrub', 'laurel'], K = Object.fromEntries(KINDS.map((k, i) => [k, i])); // planting.js has them in this order
const MAPPED = [null, 'pine', 'redOak', 'maple', 'elm', 'plane', 'dogwood', 'linden', 'small', 'locust']; // furniture.json's species numbers (pack_furniture.py)
const seen = new Map(), lat = (i, j) => { const k = i * 4096 + j; let v = seen.get(k); if (v === undefined) seen.set(k, v = hashOf(i * 127.1 + j * 311.7 + 0.37)); return v; }, sm = t => t * t * (3 - 2 * t); // a slow noise: look-alikes come in rows and groves, the way they were planted
const grove = (x, z, S) => { const u = x / S, v = z / S, i = Math.floor(u), j = Math.floor(v), a = sm(u - i), b = sm(v - j); return (lat(i, j) * (1 - a) + lat(i + 1, j) * a) * (1 - b) + (lat(i, j + 1) * (1 - a) + lat(i + 1, j + 1) * a) * b; };
const soft = (x, z) => !surface(x, z) && !indoors(x, z) && ![[0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75]].some(([a, b]) => indoors(x + a, z + b)) && !within(areas.water, x, z) && !within(areas.pitch, x, z), woodAt = (x, z) => within(areas.wood, x, z) && soft(x, z);
const ELMS = [[86, 305, 170], [-106, 194, 110], [0, 0, 60], [150, -420, 190]]; // the Green, Old Campus, Cross Campus, Hillhouse Avenue
const byStreet = (x, z) => [[4, 0], [-4, 0], [0, 4], [0, -4], [7, 0], [-7, 0], [0, 7], [0, -7]].some(([a, b]) => surface(x + a, z + b) === 2);
const speciesOf = (x, z, h, crown, i) => {
  const slim = crown / h, g = grove(x, z, 150), g2 = grove(x + 900, z - 400, 70), u = hashOf(i + 0.5), v = g2 + (u - 0.5) * 0.35, wood = woodAt(x, z);
  if (h > 11 && slim < 0.17) return u < 0.6 ? K.pine : K.spruce; // narrow spires
  if (h > 7 && slim < 0.24 && g > 0.6) return u < 0.35 ? K.pine : K.spruce;
  if (h < 6.5) return slim > 0.38 && v > 0.45 ? K.dogwood : K.small;
  if (h > 12 && ELMS.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r)) return v < 0.62 ? K.elm : v < 0.8 ? K.redOak : K.maple;
  if (wood) return h > 14 ? (v < 0.6 ? K.redOak : K.oak) : v < 0.5 ? K.maple : K.redOak;
  if (byStreet(x, z)) return h > 12 ? (g < 0.42 ? K.plane : g < 0.62 ? K.redOak : K.maple) : g < 0.36 ? K.linden : g < 0.66 ? K.locust : K.maple; // one kind to a street
  if (h > 14) return slim > 0.42 ? K.oak : v < 0.32 ? K.redOak : v < 0.55 ? K.elm : v < 0.78 ? K.maple : K.oak;
  return v < 0.3 ? K.maple : v < 0.5 ? K.linden : v < 0.7 ? K.locust : K.oak;
};
if (createHash('sha1').update(readFileSync(new URL('trees.npy', RAW))).digest('hex') !== json('poles.json').of) throw new Error('poles.json is about other trees than trees.npy: run tools/pack_poles.py');
const scan = npy('trees.npy'), poles = new Set(json('poles.json').rows), furniture = json('furniture.json'), known = new Map(furniture.kinds), trees = [], bushes = [], trunks = new Map(), tk = (i, j) => i * 100003 + j;
const byTrunk = (x, z, r) => { for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) if (trunks.get(tk(i, j))?.some(([a, b]) => Math.hypot(a - x, b - z) < r)) return true; return false; };
const tops = new Map(); for (let i = 0; i < scan.rows; i++) if (!poles.has(i)) { const [x, z] = scan.A.subarray(i * 4, i * 4 + 2), k = tk(Math.floor(x / 8), Math.floor(z / 8)); (tops.get(k) ?? tops.set(k, []).get(k)).push([x, z]); }
const byTop = (x, z, r) => { let n = 0; for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) for (const [a, b] of tops.get(tk(i, j)) ?? []) if (Math.hypot(a - x, b - z) < r) n++; return n > 1; }; // is another crown's top that near?
const plant = (x, z, h, crown, kind, from = [x, z]) => { trees.push([x, z, h, crown, kind, ...from]); const k = tk(Math.floor(x / 4), Math.floor(z / 4)); (trunks.get(k) ?? trunks.set(k, []).get(k)).push([x, z]); };
function root(x, z, h, crown, kind, what) { // its trunk where a trunk can be: the scan has the top of the crown, a few metres off as often as not
  const r = 0.2 + h * 0.012, no = byStatue(x, z) ? 'sculpture' : why(x, z, r, 2.4, { middle: true }); if (!no) return plant(x, z, h, crown, kind), true;
  const ok = (a, b) => !why(a, b, r, 2.4, { middle: true }) && !byTrunk(a, b, 2.5) && !byStatue(a, b), near = Math.min(6.5, Math.max(2.5, crown * 0.8 + 0.5));
  const to = settle(x, z, 0.5, near, ok) ?? (no === 'road' && !byTop(x, z, 7) ? settle(x, z, 0.5, 9, ok) : null); // (a crown over the road with no other tree about has its trunk somewhere; among others it is a branch of one of them)
  if (to) return plant(...to, h, crown, kind, [x, z]), note(what, 'moved', no, [x, z, Math.hypot(to[0] - x, to[1] - z)]), true;
  if ((no === 'road' && !inStreet(x, z) && !why(x, z, r, 2.4, { road: false })) || no === 'middle of a walk' || no === 'narrow walk') return plant(x, z, h, crown, kind), note(what, 'left where it was', no === 'road' ? 'car park' : no, [x, z]), true; // (the little pits in a car park are not in the survey)
  note(what, 'left out', no, [x, z]); return false;
}
const statues = [], byStatue = (x, z) => statues.some(([a, b]) => Math.abs(a - x) < 3.5 && Math.abs(b - z) < 3.5); // those the landmarks have
const props = new Map(), put = (type, x, z, rot, from = [x, z]) => { (props.get(type) ?? props.set(type, []).get(type)).push([x, z, rot, ...from]); if (type !== 'sculpture') stands(type, x, z); };
for (const [ti, xd, zd, mr] of furniture.items) if (furniture.types[ti] === 'sculpture') { // sculpture comes first, trees keep clear of it; where something stands already a landmark has it
  const x = xd / 10, z = zd / 10, no = why(x, z, 0.6, 2.4); if (no) { statues.push([x, z]); note('sculpture', 'left out', no, [x, z]); } else { put('sculpture', x, z, mr / 1000); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const k = tk(Math.floor((x + a) / 4), Math.floor((z + b) / 4)); (trunks.get(k) ?? trunks.set(k, []).get(k)).push([x + a, z + b]); } }
}
for (let i = 0; i < scan.rows; i++) {
  const [x, z, h, crown] = scan.A.subarray(i * 4, i * 4 + 4); if (poles.has(i)) { note('scanned trees', 'left out', 'no tree', [x, z]); continue; } const kind = known.has(i) ? K[MAPPED[known.get(i)]] : speciesOf(x, z, h, crown, i); if (!root(x, z, h, crown, kind, 'scanned trees')) continue;
  if (crown < 2.5 || !woodAt(x, z)) continue; const n = hashOf(i + 0.3) < 0.3 ? 0 : hashOf(i + 0.31) < 0.6 ? 1 : 2; // undergrowth, in the woods only
  for (let j = 0; j < n; j++) { const a = hashOf(i * 7 + j) * 6.28, d = crown * (0.45 + 0.45 * hashOf(i * 13 + j)), bx = Math.round((x + Math.cos(a) * d) * 2) / 2, bz = Math.round((z + Math.sin(a) * d) * 2) / 2; if (soft(bx, bz) && !why(bx, bz, 0.4, 1.2)) bushes.push([bx, bz, hashOf(i * 5 + j) < 0.6 ? 0 : 1]); }
}
furniture.trees.forEach(([x, z, kind], i) => { // mapped, but not there yet when the scan was flown, or too small for it
  x = Math.round(x / 5) / 2; z = Math.round(z / 5) / 2; const h = 6 + 5 * hashOf(i + 0.7), street = byStreet(x, z);
  root(x, z, h, h * (0.26 + 0.08 * hashOf(i + 0.1)), kind ? K[MAPPED[kind]] : street ? (hashOf(i + 0.4) < 0.5 ? K.linden : K.locust) : hashOf(i + 0.4) < 0.4 ? K.dogwood : K.maple, 'mapped trees');
});

// ---- street furniture
const SIZE = { picnic: [0.9, 1], infoboard: [0.5, 2.2], bluephone: [0.25, 2.8], postbox: [0.3, 1.3], lamp: [0.16, 4.4], signal: [0.14, 3.4], bench: [0.4, 1], bin: [0.3, 1], hydrant: [0.18, 0.8], bollard: [0.12, 1], stop: [0.06, 2.4], yield: [0.06, 2.3], busstop: [0.06, 2.7], drinking: [0.22, 1], hoop: [0.2, 0.9] }; // half its width, its height (m)
const NL = 16, lamps = new Map(), lampAt = (x, z) => { const k = tk(Math.floor(x / NL), Math.floor(z / NL)); (lamps.get(k) ?? lamps.set(k, []).get(k)).push([x, z]); };
const byLamp = (x, z) => { const i0 = Math.floor(x / NL), j0 = Math.floor(z / NL); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) if (lamps.get(tk(i, j))?.some(([a, b]) => Math.abs(a - x) < NL && Math.abs(b - z) < NL)) return true; return false; }; // is there a lamp within 16 m already
const types = furniture.types; let seed = 77; const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, free = [];
const near = new Map(), stands = (type, x, z) => { if (type === 'hoop' || type === 'bike') return; const k = tk(Math.floor(x / 4), Math.floor(z / 4)); (near.get(k) ?? near.set(k, []).get(k)).push([x, z]); }; // what stands already
const byThing = (x, z, r) => { for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) if (near.get(tk(i, j))?.some(([a, b]) => Math.hypot(a - x, b - z) < r)) return true; return false; };
const AMID = new Set(['bollard', 'hoop', 'bench', 'picnic', 'infoboard', 'drinking']); // what may stand in the middle of a walk
const fits = (type, x, z, rot) => { // null, or why not; long things are tried at both ends too
  const [w, h] = SIZE[type], o = { middle: !AMID.has(type), road: type !== 'bollard', roof: h > 2 ? 90 : 2.3 }, no = why(x, z, w, h, o); if (no) return no;
  if (byTrunk(x, z, w + (type === 'lamp' ? 1.3 : 0.45))) return 'tree';
  if (byThing(x, z, w + 0.45)) return 'something else';
  if (type === 'bench' || type === 'picnic') for (const e of [-0.7, 0.7]) { const n = why(x + Math.cos(rot) * e, z - Math.sin(rot) * e, w, h, o); if (n) return n; }
  return null;
};
for (const [ti, xd, zd, mr, size] of furniture.items) {
  const type = types[ti], x = xd / 10, z = zd / 10, rot = mr / 1000, c = Math.cos(rot), s = -Math.sin(rot); if (type === 'sculpture') continue;
  if (type === 'hoops') { // one hoop per two bikes, 0.75 m apart along the rack line; some are taken. The whole rack moves up to 3 m to find room; if there is none, only the hoops that fit are put up
    const n = Math.max(1, Math.round(size / 2)), at = Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * 0.75), not = (a, b) => { for (const u of at) { const e = fits('hoop', a + c * u, b + s * u, rot); if (e) return e; } return null; };
    const no = not(x, z), to = no ? settle(x, z, 0.25, 3, (a, b) => !not(a, b)) : [x, z]; if (no) note('bike rack', to ? 'moved' : 'thinned out', no, to ? [x, z, Math.hypot(to[0] - x, to[1] - z)] : [x, z]);
    for (const u of at) { const [hx, hz] = [(to ?? [x, z])[0] + c * u, (to ?? [x, z])[1] + s * u], bikes = [r(), r(), r(), r()]; if (!to && fits('hoop', hx, hz, rot)) continue; put('hoop', hx, hz, rot + Math.PI / 2); for (const e of [0, 1]) if (bikes[e] < 0.38) put('bike', hx + c * 0.16 * (e * 2 - 1), hz + s * 0.16 * (e * 2 - 1), rot + Math.PI / 2 * (e * 2 - 1) + (bikes[2 + e] - 0.5) * 0.14); }
    continue;
  }
  let no = fits(type, x, z, rot); if (!no) { put(type, x, z, rot); if (type === 'lamp') lampAt(x, z); if (type === 'busstop' && size) free.push([x, z, rot]); continue; }
  const post = type === 'signal' || type === 'stop' || type === 'yield', taken = post ? (a, b) => (props.get(type) ?? []).some(([p, q]) => Math.hypot(p - a, q - b) < 1.6) : () => false; // the corner of a crossing, however wide the street really is
  const step = post ? 0.5 : 0.25, reach = type === 'signal' ? 14 : post ? 7 : type === 'lamp' ? 3.5 : 2.5, ok = (a, b) => !fits(type, a, b, rot) && !taken(a, b), kerb = byStreet(x, z) && type !== 'bench' && type !== 'bin';
  const to = (kerb ? settle(x, z, step, Math.min(reach, 4), (a, b) => atKerb(a, b) && ok(a, b)) : null) ?? settle(x, z, step, reach, ok);
  if (!to && no === 'middle of a walk') { note(type, 'left where it was', no, [x, z]); put(type, x, z, rot); if (type === 'lamp') lampAt(x, z); if (type === 'busstop' && size) free.push([x, z, rot]); continue; }
  if (!to) { note(type, 'left out', no, [x, z]); continue; }
  note(type, 'moved', no, [x, z, Math.hypot(to[0] - x, to[1] - z)]); put(type, ...to, rot, [x, z]); if (type === 'lamp') lampAt(...to); if (type === 'busstop' && size) free.push([...to, rot]);
}
for (const [x, z, rot] of free) { const c = Math.cos(rot), s = Math.sin(rot), ends = [[-1.6, 0.7], [1.6, 0.7], [-1.6, -0.7], [1.6, -0.7], [0, 0]]; if (ends.every(([a, b]) => !why(x + c * a + s * b, z - s * a + c * b, 0.1, 2.6))) put('shelter', x, z, rot); else note('shelter', 'left out', 'no room', [x, z]); }
const amid = (x, z) => [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5], [1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]].every(([a, b]) => hard(x + a, z + b)); // pavement on all sides
// lanterns along the walks between Yale's buildings, ~30 m apart on alternating sides; street lamps along the kerbs near campus
for (const { w, cls, p } of ways) {
  if (cls !== 0 && cls !== 1 && cls !== 3) continue; const street = cls === 1, gap = street ? 36 : 30; let carry = 10, side = 1;
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.1) continue;
    for (let t = carry; t < L; t += gap) {
      const x = ax + (bx - ax) * t / L, z = az + (bz - az) * t / L, nx = -(bz - az) / L * side, nz = (bx - ax) / L * side; side = -side;
      if (!byYale(x, z)) continue; let o = w / 2 + 0.7; if (street) { o = 2; while (o < 14 && surface(x + nx * o, z + nz * o) === 2) o += 0.5; if (o >= 14) continue; o += 0.8; } // off the kerb, wherever the survey puts it
      const lx = x + nx * o, lz = z + nz * o; if (surface(lx, lz) === 2 || surface(lx + nx, lz + nz) === 2 || indoors(lx, lz) || indoors(lx + nx, lz + nz) || byLamp(lx, lz)) continue;
      if (!street && amid(lx, lz)) { note('lanterns', 'left out', 'middle of a square', [lx, lz]); continue; }
      const no = fits('lamp', lx, lz, 0), to = no ? settle(lx, lz, 0.25, 2, (a, b) => !fits('lamp', a, b, 0)) : [lx, lz]; if (no) note('lanterns', to ? 'moved' : 'left out', no, to ? [lx, lz, Math.hypot(to[0] - lx, to[1] - lz)] : [lx, lz]);
      if (to) { put('lamp', ...to, 0); lampAt(...to); }
    }
    carry = (carry - L) % gap; if (carry < 0) carry += gap;
  }
}

for (const k of Object.keys(tally).sort()) { const l = tally[k], d = l.filter(e => e.length > 2).map(e => e[2]).sort((a, b) => a - b); console.log(String(l.length).padStart(5), k + (d.length ? `, by ${d[d.length >> 1].toFixed(1)} m as a rule, ${d.at(-1).toFixed(1)} at most` : '')); if (LIST) console.log('       ', l.slice(0, 400).map(e => e.slice(0, 2).map(v => +v.toFixed(1)).join(',')).join('  ')); }

// ---- by hand, last, so nothing else moves for it: what photos show to be elsewhere, gone or missing. [what, where it stands by now or stood in the survey, where it should (nothing: gone)], or a tree more: [x, z, height, crown, kind]
const BY_HAND = [
  ['lamp', -235.6, 298.7], ['lamp', -213.2, 308.2], ['lamp', -150.75, 341.95], ['bin', -238.35, 297.15], ['bin', -204.8, 312.2], ['bin', -148.65, 343], ['bin', -131.85, 355.2], ['infoboard', -123.5, 356.8], ['hoop', -175.95, 329.9], ['hoop', -175.25, 330.3], ['hoop', -127.25, 356.25], ['hoop', -126.55, 356.65], ['bike', -175.15, 330.35], ['bike', -126.45, 356.7], ['hoop', -191.35, 323.15], ['hoop', -191.65, 323.85], ['tree', -167, 332, -165.0, 332.1], ['tree', -173, 326.5, -173.7, 327.3], // Chapel Street from College to High: chapel-walk.js has what stands there
  [-126, 353.8, 5.5, 1.1, 'small'], [-132, 350.7, 4.4, 1.1, 'small'], [-149.5, 343.6, 3.4, 0.7, 'small'], [-215, 306.8, 5, 1.2, 'small'], // and its young trees (June 2025)
  ['+hydrant', -242.75, 295.25, 2.53], // and the hydrant at the corner of High Street, which stays where it was
  ['bluephone', -395.3, 202.1, -393.6, 204.3], // Yale Repertory Theatre: in front of the low wall, not behind it
  ['bluephone', -364.1, 389.5, -368.3, 388.7], ['tree', -370.5, 391, -369.5, 391], // La Casa: the telephone stands beside the steps, not on the ramp
  [-357.3, 382.2, 4.3, 1.4, 'small'],
  ['lamp', -440.4, 117, -439.2, 116.9], ['hydrant', -456, 108.6], ['tree', -448, 116], [-447.1, 116.3, 12.3, 4.4, 'linden'], // the Afro-American House: the pear before its terrace
  ['bench', -250.1, 452.7], ['hydrant', -250.9, 455.8, -253.8, 455.5], [-262.3, 448.5, 14, 5.5, 'redOak'], ['tree', -251, 457], [-251, 457, 14.1, 5.2, 'redOak'], [-246.4, 459, 13, 5, 'redOak'], // Louis' Lunch: the big oak whose branches hang into every picture of the shop, and two at the curb
  ['lamp', -353.2, 398.2], ['stop', -344.6, 403, -342.75, 403.85], ['tree', -352, 397, -351, 397.1], ['tree', -350, 402, -349.8, 402], ['tree', -359, 398, -359.4, 397.2], // the Asian American Cultural Center: nothing stands before its steps, and the stop sign beside its yard's exit
  [-320.7, 400.8, 4.3, 1.5, 'dogwood'], [-318.7, 402, 4, 1.4, 'dogwood'], ['tree', -326.5, 413], [-326.5, 413, 6.5, 2.7, 'maple'], ['tree', -301, 426, -302, 428], // the corner of High and Crown Street
  ['lamp', -335.4, 389], // the Native American Cultural Center: no lantern stands in the car park by its terrace
  ['+lamp', 12, -164], ['+lamp', 21.4, -158.7], ['+lamp', 30.5, -153.6], ['+lamp', 38.9, -149], ['rack', 39.6, -150.4, 41.5, -152.3], ['hydrant', -24.2, -104.8], ['hydrant', -42.2, -580], ['hydrant', 303, -802.6, 296.1, -802.6], ['stop', 257.5, -690.8, 255.7, -688.1], [275.6, -161.5, 15.2, 5.5, 'plane'], // the way from High Street to Beinecke Plaza: four lamps along the bed, none in the middle, and the bikes on the stone; two hydrants that were there twice; one on Science Hill and the stop sign by Ingalls Rink, at the curb; the plane tree in the pavement before St. Mary's
  ['+lamp', 4.8, -173.5], ['+lamp', -16.3, -150.25], ['+lamp', -23.4, -120.5], ['+lamp', -44.25, -97.5], ['+lamp', 16.7, -71.3], ['+lamp', -95.75, -141.7], ['+lamp', -125.4, -149.8], ['+lamp', 461.05, -217.9], ['+lamp', -175.7, -53.1], ['+lamp', -373.7, 16.1], ['+lamp', -269.7, 139.2], ['+lamp', -231.3, 170.4], ['+lamp', -211.8, 171.15], ['+lamp', -236.7, 74.4], ['+lamp', -172.8, 97.1], // lanterns that stood here before the ground round them was paved by the landmarks (Beinecke Plaza, Rose Walk, Cross Campus, Davenport, Branford, York and Chapel Street): they stay
  ['+hoop', -190.02, -30.11, 1.08], ['+hoop', -189.36, -29.76, 1.08], ['+hoop', -188.7, -29.4, 1.08], ['+hoop', -188.04, -29.04, 1.08], ['+hoop', -187.38, -28.69, 1.08], ['+bike', -189.88, -30.04, 1.08], ['+bike', -189.22, -29.68, 1.02], ['+bike', -188.84, -29.48, -2.09], ['+bike', -188.56, -29.32, 1.13], ['+bike', -188.18, -29.12, -2.12], ['+bike', -187.9, -28.97, 1.12], // the bike rack at the side of Library Walk's gate: it stays
  ['tree', 150.0, -465.0, 150.0, -465.0], // Benjamin Franklin's South Triangular Courtyard: the tree stands inside the ring bench, whose stone had pushed it aside
  ['tree', 249, -156, 249.6, -158], // Kirtland Hall: the tree by the steps, in the lawn and not on the walk
  ['+bench', 153.1, -517.4, -0.18], ['+bench', 158.0, -516.5, -0.18], ['+bench', 164.9, -515.2, -0.18], ['+bench', 187.8, -512.6, -0.18], ['+bench', 147.5, -493.0, 2.95], ['+bench', 163.7, -489.7, 2.95], // Benjamin Franklin's big court: teak benches before the planted beds, facing the lawn
  ['tree', -53.53, -5.02], [-44.32, -1.83, 4.5, 1.8, 'dogwood'], ['+lamp', -1.46, -59.9], // Berkeley College: the big oak was felled in 2025; a small tree between the south court's benches; the lamp by the north court's corner door
  ['bench', -178.1, 75.9], ['bench', -179.7, 77.6], ['bench', -177.3, 78.2], // Branford's Great Court: its seats are of granite (branford-courts.js)
  ['+lamp', -299.1, 8.3], ['+lamp', -312.4, 31.9], ['+lamp', -335.0, 19.5], // Davenport's upper court: black posts with a glass lantern
  ['tree', -315, -5.5, -315, -8], // Davenport's upper court: beside the terrace's west stair, not before it
  ['lamp', -280, -207.7, -278, -210], ['lamp', -289.9, -233.3], ['+lamp', -307.8, -234.7], ['+lamp', -319.4, -218.9], [-283.7, -224.6, 7, 1.7, 'small'], ['tree', -294, -235, -294.4, -232.4], // the court of Ezra Stiles College
  ['tree', 286.1, -712.0], // Kroon Hall: the survey took the three pines on Prospect Street for one locust
  [286.0, -721.5, 6.5, 2.2, 'pine'], [286.5, -716.9, 6.5, 2.1, 'pine'], [283.6, -713.9, 5, 1.7, 'pine'], // the three pines (aerial of March 2023)
  [289.4, -710.6, 4.2, 1.6, 'dogwood'], // the red dogwood in the planter (photo of October 2024)
  [291.2, -717.4, 1.3, 1, 'shrub'], [290.6, -715.8, 1.4, 1, 'laurel'], [288.8, -708.4, 1.3, 1, 'laurel'], [294.4, -716.7, 1.2, 0.9, 'shrub'], [301.5, -715.0, 1.3, 1, 'laurel'], [303.9, -714.1, 1.3, 1, 'shrub'], // shrubs in the two planters
  ['+picnic', 376.2, -694.1, 0.25], ['+picnic', 378.2, -692.2, 0.25], ['+picnic', 374.8, -686.9, 0.25], ['+picnic', 374.1, -684.3, 0.25], // the tables on the terrace towards Sachem's Wood
  ['lamp', -237, -234.4, -228.2, -230.9], // Morse College: beside the kerb, not in the middle of the water steps
  ['tree', -240.5, -238, -240.5, -238], ['tree', -237, -241, -237, -241], ['tree', -238, -228, -238, -228], // and its trees where the planters were built round them
  ['+lamp', 132.5, -575.5], ['+lamp', 133.9, -588.0], ['+bench', 142.8, -584.4, 3.03], ['+bench', 145.7, -584.1, 3.03], ['+bench', 156.6, -582.9, 3.03], // Pauli Murray's middle court: two black lamp posts before the stone gate's wall, three teak benches at the lawn's north edge, facing the stair tower
  ['lamp', -157.1, 47.1, -154, 47.5], ['+lamp', -167.2, 40.3], ['+lamp', -159.8, 56.9], // Saybrook's Killingworth Court: a lamp at three corners of the lawn, none along its north wall
  ['tree', -211.5, 31], ['tree', -209, 36], [-213, 35.5, 19.8, 7, 'locust'], // Saybrook Court: one tall broadleaf in the dining hall's bed, not a spruce and a maple on the paving
  ['tree', -148, 54, -146.5, 52.5], ['tree', -166, 58, -166, 58.5], // Killingworth Court: out of the way to the east doors, and off the kerb
  ['tree', 317, -14], ['tree', 315.5, -8.5], [313.8, -9.6, 21, 6.2, 'maple'], ['tree', 328, -4.5], [327.7, -5.3, 7.5, 3.6, 'dogwood'], ['tree', 301, 26], [301.2, 25.8, 11, 3.6, 'maple'], ['tree', 303.5, 23], [305.9, 23.7, 6, 2.2, 'dogwood'], ['tree', 308, 11], [306.3, 10.6, 4.5, 1.6, 'small'], ['lamp', 295.9, 23.3], ['picnic', 341.4, -1.2], // Timothy Dwight's court: the ginkgo in its ring of benches, the magnolia, the maple by the steps, the redbud, a small leafy tree among the shrubs; landmarks/td-court.js has the lamps at the steps and the round table
  ['bench', 432.3, -780.5], ['lamp', 418.9, -733.7], [441.8, -776.2, 4.6, 1.6, 'dogwood'], [445.1, -769.9, 4.8, 1.6, 'dogwood'], // Steep Cafe: the bench and lamp are not in the photos; two of the eight trees the scan missed
  [209.8, -250.5, 6.2, 1.9, 'small'], [207.6, -254.5, 5.4, 1.7, 'small'], [207.4, -246, 5.8, 1.8, 'small'], [227, -250.5, 6.4, 2, 'small'], [224.6, -246.5, 5.6, 1.8, 'small'], [225, -240.5, 6, 1.9, 'small'], [218.5, -265, 6.2, 1.9, 'small'], [224, -264.5, 5.5, 1.8, 'small'], [229, -264, 6, 1.9, 'small'], // Tsai CITY: the young birches in its three beds
  ['tree', -173.0, 282.0], ['tree', -153.0, 289.0], ['tree', -150.0, 293.0], ['tree', -162.0, 296.0], ['tree', -169.0, 294.0], [-173.8, 282.2, 5.6, 2.3, 'small'], [-152.9, 288.5, 5.4, 2.2, 'small'], [-151.6, 295.3, 5.4, 2.2, 'small'], [-170.9, 291.9, 5, 2.1, 'small'], [-169.1, 295.1, 5.4, 2.3, 'small'], [-165.4, 297.4, 5.6, 2.4, 'small'], [-161.1, 296.8, 5, 2.1, 'small'], [-173.4, 307.6, 14.5, 5.2, 'elm'], ['lamp', -176.4, 314.0, -179.8, 306.2], ['+lamp', -168.8, 312.2], ['+lamp', -193.1, 298.7], ['+lamp', -155.3, 319.5], ['+lamp', -172.2, 289.9], ['+lamp', -159.0, 297.6], ['+bike', -174.0, 298.2, -2.15], ['+bike', -173.3, 298.6, 1.10], ['+bike', -171.9, 299.4, 0.99], ['+bike', -170.4, 300.3, -2.04], ['+bike', -169.0, 301.1, 0.99], ['+bike', -168.3, 301.5, 1.10], ['+bike', -166.3, 302.7, -2.15], ['+bike', -165.3, 303.2, 1.10], // Vanderbilt Hall's court: small magnolias in its beds, not lindens and maples; two lamps and a row of bikes on the island; the elm and four street lamps in the ivy on Chapel Street
  ['tree', 290, -578], [290, -577.5, 20, 6, 'elm'], [303, -575, 20, 5.5, 'elm'], // the Watson Center's court: four tall bare-in-March trees along the terrace, one of them taken for a spruce, one missing
  [325.3, -575.7, 14, 4.6, 'spruce'], [314, -563, 10, 2.6, 'spruce'], [312.1, -554, 10, 2.6, 'spruce'], [311, -548.7, 18, 5.5, 'elm'], // the blue spruce on the upper lawn and the trees by the low wing: missing because the survey took their crowns for a building
  ['tree', 188, -288, 189.8, -284.9], ['tree', 192, -302, 193.0, -300.4], // Watson Hall: the two pears stand in the beds beside the steps
  ['lamp', -207.8, 236.2, -203.3, 239.4], // the Whitman Gate: the lantern stands inside, right of the walk, as in photographs of 2017 and 2021, not in the gateway
  ['tree', 389.5, 6], ['tree', 387, 19, 385.2, 21.1], // Willoughby's: no tree before the porch, and the big plane clear of the far shop bay
  ['rack', 135.3, -108.8, 136.5, -107.6], ['signal', -110.6, 28.2, -121, 38.5], // the Schwarzman Center: the bikes stand clear of its steps; Elm Street: the light stays at its corner
  [-146.8, -57.3, 1.5, 0.95, 'laurel'], [-144.8, -55.6, 1.1, 0.8, 'shrub'], [-142.5, -54.9, 1.1, 0.8, 'laurel'], [-140.8, -53.4, 1.5, 0.95, 'shrub'], [-138.6, -52.7, 1.1, 0.8, 'laurel'], [-134.9, -50.1, 1.1, 0.8, 'shrub'], // Trumbull College, Main Court: the bed along the library
  [-132.5, -49.4, 1.5, 0.95, 'laurel'], [-130.5, -47.7, 1.1, 0.8, 'shrub'], [-127.8, -46.7, 1.1, 0.8, 'laurel'], [-125.6, -44.9, 1.5, 0.95, 'shrub'], [-123.1, -44.1, 1.1, 0.8, 'laurel'], [-121, -42.4, 1.1, 0.8, 'shrub'],
  [-121.5, -40.2, 1.1, 0.85, 'shrub'], [-122.7, -38.3, 1.1, 0.85, 'shrub'], [-123.6, -36.3, 1.1, 0.85, 'shrub'], [-124.9, -34.3, 1.1, 0.85, 'shrub'], [-125.8, -32.2, 1.1, 0.85, 'shrub'], [-126.6, -30.5, 1.1, 0.85, 'shrub'], // before the railings and round the curved walk
  [-134.1, -22.9, 1.1, 0.85, 'shrub'], [-136.1, -18, 1.1, 0.85, 'shrub'], [-130.7, -26.3, 1.1, 0.85, 'shrub'], [-136.1, -15.3, 1.1, 0.85, 'shrub'], [-132, -21.8, 1.1, 0.85, 'shrub'],
  [-174, -56.7, 1.4, 0.8, 'shrub'], [-167.7, -53.7, 1, 0.8, 'laurel'], [-175.5, -53.9, 1, 0.8, 'laurel'], [-169.3, -50.9, 1.4, 0.8, 'shrub'], [-177.4, -50.6, 1, 0.8, 'shrub'], [-171.1, -47.6, 1.4, 0.8, 'laurel'], [-178.9, -47.8, 1.4, 0.8, 'laurel'], [-172.7, -44.8, 1, 0.8, 'shrub'], // Potty Court: two raised beds
  [-180.9, -44.3, 1, 0.8, 'shrub'], [-174.6, -41.3, 1.4, 0.8, 'laurel'], [-182.6, -41.1, 1, 0.8, 'laurel'], [-176.4, -38.1, 1.4, 0.8, 'shrub'], [-184.5, -37.6, 1.4, 0.8, 'shrub'], [-178.3, -34.6, 1, 0.8, 'laurel'], [-186, -35, 1, 0.8, 'laurel'], [-179.8, -32, 1.4, 0.8, 'shrub'],
  ['lamp', -109.5, -12], // the head of college's forecourt
  ['tree', -121.0, -2.0], [-121.0, -2.0, 9, 3.2, 'locust'], // the oak is a honey locust
  [-115.4, -1.8, 1.5, 0.7, 'shrub'], [-113.1, -1.1, 1.7, 0.75, 'laurel'], [-121.5, -5.2, 0.9, 0.6, 'shrub'], [-121.3, -2.9, 0.5, 0.5, 'shrub'], [-120.8, -1.2, 0.5, 0.5, 'shrub'], [-120.1, -2.3, 0.5, 0.5, 'shrub'], [-121.9, -1.9, 0.5, 0.5, 'shrub'], // the corner door, the bed's west end, the tree's square bed
  ['+bike', -114.73, 1.45, 0.39], ['+bike', -115.03, 1.98, 0.51], ['+bike', -115.32, 2.5, 0.63], ['+bike', -115.61, 3.03, 0.39], ['+bike', -116.53, 4.69, 0.51], ['+bike', -116.82, 5.21, 0.63], // bikes along the east wall
  [-217.9, -4.3, 5, 1.7, 'small'], [-219.7, -0.9, 4.4, 1.5, 'small'], [-221.4, 2.3, 4.8, 1.6, 'small'], [-156.7, 103.5, 1.9, 0.9, 'shrub'], [-155.1, 100.7, 1.5, 0.8, 'shrub'], [-153.6, 97.7, 2.1, 1, 'shrub'], // behind the low walls of Saybrook at Elm and York Streets and of Branford on High Street: photographs of July 2023
  ['lamp', 6.75, 89.05], ['bluephone', 14.45, 95.15], // Grace Hopper's Elm Street front: neither stands there in the photos; the black post left of the arch is the landmark's own
  // Broadway sweep. The island: its black tables are drawn in landmarks/broadway.js; lamps where the state's aerial picture of 2023 has them, and the trees in the grates before the shops (their kind is not known)
  ['picnic', -302.4, -103.8], ['picnic', -296.2, -101.3], ['picnic', -295.1, -95.5], ['picnic', -288.7, -93.2], ['picnic', -278, -79.2], ['picnic', -283.9, -75.5],
  ['lamp', -277.6, -103.65, -275.5, -102.6], ['lamp', -264.35, -65.75, -267.3, -71.4], ['+lamp', -299.2, -108.6], ['+lamp', -293.8, -103.9], ['+lamp', -287.8, -98], ['+lamp', -282.4, -91.5], ['+lamp', -278.6, -86.2], ['+lamp', -274.5, -80.6], ['+lamp', -294.4, -82.7], ['+lamp', -285.9, -72.1], ['+lamp', -268.1, -92.6], ['+lamp', -261.9, -84.4], ['+lamp', -254.8, -74.5], ['+lamp', -249.1, -66.2],
  [-279, -107.5, 7, 2.4, 'locust'], [-271.6, -97.5, 7, 2.4, 'locust'], [-265, -88.1, 7, 2.4, 'locust'], [-259.4, -80.4, 7, 2.4, 'locust'], [-243.3, -58.5, 7, 2.4, 'locust'], ['tree', -268, -64, -268, -65.5],
  // the Humanities Quadrangle's courts: benches on the terrace, lamps, small white-flowering trees (state aerial picture 2023; Yale Alumni Magazine, 2021 to 2024)
  ['+bench', -162.9, -229, 0.2], ['+bench', -160, -228, 0.35], ['+bench', -157, -226.5, 0.5], ['+bench', -154, -211.7, -1.4],
  ['+lamp', -153.4, -221.2], ['+lamp', -169, -192.3], ['+lamp', -178.2, -225.2], ['+lamp', -166.1, -230.6], ['+lamp', -181.3, -174.5], ['+lamp', -171.8, -163.6], ['lamp', -171.15, -207.35],
  ['bluephone', -282.05, -187.15], // the black post beside Stiles' gate, in landmarks/morse-stiles.js, stands in for it (Historic Resources Inventory, 2016)
  [-156, -230.5, 3.6, 1.5, 'dogwood'], [-152.5, -227.5, 3.4, 1.4, 'dogwood'], [-164, -196.5, 3.6, 1.5, 'dogwood'],
  ['lamp', -7.6, 102.2], ['signal', 397.3, 308.4, 406.6, 314.4], // Elm Street: no second lamp before Grace Hopper; at Orange Street the light stays on its own corner, clear of the crosswalks
  ['tree', -39, -1539, -38, -1542], ['tree', -646, 327, -644.5, 324.5], ['tree', 729.5, 298.5, 725, 295.5], ['tree', -416, -109.5, -419, -109.5], ['tree', 744, 405, 746, 405], ['tree', 582, -567, 567.5, -574], ['tree', 228.5, -1694], ['bike', 391.75, -762.05, 391.3, -759.9], // these stay where they were when the kerbs were drawn anew
  ['lamp', 443.1, -277.8], // Berzelius, Trumbull Street: no lamp before the tomb's door (photograph of October 2024)
  ['hydrant', 296, -779.3, 291.0, -779.3], ['hydrant', 291.4, -759, 286.9, -759.2], // Sloane's west end: on the strip by the curb
  ['lamp', -148, 324.8, -141.6, 318.7], ['rack', -77.35, 238.4, -76.85, 237.4], ['bluephone', -28.85, 153.7, -27.6, 152.7], ['bluephone', -85.4, 254.05, -83.2, 251.1], // Old Campus: the lamp stays at the end of the low brick wall, the bikes clear of Welch Hall's door, the telephones beside the porches of Farnam and Welch and not before their doors
  ['lamp', 178.4, -397.3, 171.9, -401.1], ['lamp', 156.3, -409.4, 162.8, -411.9], ['+lamp', 152.7, -423.4], ['+lamp', 142.6, -435.2], ['+lamp', 132.9, -447], ['lamp', 118, -455.7, 123.6, -458.6], ['+lamp', 114.1, -470.7], ['+lamp', 105.5, -483.4], // the canal trail beside Benjamin Franklin College: its lanterns stand on the college's side,
  ['lamp', 95.8, -480.3, 95.9, -495.9], ['+lamp', 88.2, -508.2], ['+lamp', 78.6, -522], ['+lamp', 68.6, -538.2], ['lamp', 62.2, -545.1, 60.6, -551.4], ['+lamp', 52.7, -564.7], ['lamp', 43, -581.5, 45.5, -579.8], ['+lamp', 38.6, -593.2], // where the aerial photo of March 2023 shows them,
  ['+bluephone', 168.8, -404.4], ['bluephone', 128.7, -443.1, 127.4, -442], ['bluephone', 97.1, -483.5, 95.8, -482.6], ['tree', 190, -384], // the telephones beside it and not on it, no tree where the scan saw the traffic light,
  [165, -410.5, 2.1, 1.1, 'shrub'], [163, -414.5, 1.9, 1.1, 'shrub'], [160, -418, 1.5, 0.9, 'laurel'], [158, -421.5, 1.6, 1.4, 'shrub'], [154.5, -423.5, 1.8, 1.1, 'shrub'], [151, -428, 2, 1.2, 'laurel'], [148, -431, 1.6, 0.9, 'shrub'], [144.5, -435, 1.7, 1.1, 'shrub'],
  [141.5, -438, 1.8, 1.2, 'laurel'], [140, -443, 1.8, 1.3, 'shrub'], [136, -446.5, 1.9, 1, 'shrub'], [132, -450, 1.5, 1, 'laurel'], [124.5, -461.5, 2, 1, 'laurel'], [120.5, -465, 1.6, 1.4, 'shrub'], [117, -469.5, 1.8, 0.9, 'shrub'], [115, -473, 1.3, 1.3, 'laurel'],
  [112, -477, 1.6, 1.2, 'shrub'], [110, -480, 1.7, 0.9, 'shrub'], [106.5, -482.5, 1.9, 1.3, 'laurel'], [103.5, -486.5, 1.5, 1.3, 'shrub'], [100.5, -494.5, 1.9, 1.2, 'laurel'], [96.5, -498, 1.6, 1.1, 'shrub'], [94, -502.5, 1.3, 1.2, 'shrub'], [165, -397.5, 1.1, 0.8, 'laurel'],
  [157, -407, 1.1, 0.8, 'laurel'], [150.5, -414.5, 1, 0.8, 'laurel'], [143, -423.5, 0.9, 0.8, 'laurel'], [135.5, -433, 1.1, 0.8, 'laurel'], [127, -442.5, 1, 0.8, 'laurel'], [120, -451.5, 1, 0.8, 'laurel'], [113.5, -459.5, 1.1, 0.8, 'laurel'], [105.5, -470, 0.9, 0.8, 'laurel'],
  // and the shrubs between it and the college, with a few at the foot of the old wall
  [38, -322, 2.2, 2.3, 'shrub'], [-61.3, -503, 2.2, 2.2, 'shrub'], [21.6, -476.6, 2.2, 2.3, 'shrub'], [143, -344, 2.2, 2.1, 'shrub'], [-12.4, -482.7, 4.2, 2, 'spruce'],
  [58.2, -490.7, 4.2, 2, 'spruce'], [130.9, -367, 4.2, 1.9, 'spruce'], [106.1, -395.3, 2.2, 2.1, 'shrub'], [12.6, -393.8, 2.2, 2.2, 'shrub'], [0.1, -525.6, 4.2, 1.8, 'spruce'], [-34.9, -254.8, 2.2, 2.1, 'shrub'],
  [37, -515.5, 2.2, 2.1, 'shrub'], [55, -498.7, 2.2, 1.9, 'shrub'], [126.1, -344.9, 4.2, 1.7, 'spruce'], [-14.6, -452.6, 3.8, 1.8, 'spruce'], [-34.4, -297.1, 4.2, 1.6, 'spruce'], [83.7, -189.7, 4.2, 1.6, 'spruce'],
  [69.3, -197.3, 2.2, 1.9, 'shrub'], [51.4, -418.9, 3.9, 1.7, 'spruce'], [-0.5, -465.1, 3.9, 1.7, 'spruce'], [58.3, -471.5, 2.2, 1.9, 'shrub'], [77.2, -476.2, 4.2, 1.5, 'spruce'], [46.2, -440.6, 4.2, 1.5, 'spruce'],
  [55.9, -471.6, 4.2, 1.5, 'spruce'], [167.4, -340.7, 3.9, 1.6, 'spruce'], [118.5, -406, 2.2, 1.9, 'shrub'], [-76.2, -535.8, 4, 1.5, 'spruce'], [30.9, -517.6, 2.2, 1.9, 'shrub'], [-70.3, -460, 2.2, 1.9, 'shrub'],
  [-28.2, -359.8, 3.9, 1.5, 'spruce'], [-2.1, -295.4, 3.6, 1.6, 'spruce'], [56.8, -459.9, 2.2, 1.6, 'shrub'], [3.6, -465.3, 2.2, 1.6, 'shrub'], [124.3, -208.4, 3.8, 1.5, 'spruce'], [64.2, -275.8, 3.4, 1.6, 'spruce'],
  [41.9, -513.6, 2.2, 1.7, 'shrub'], [-53.3, -265, 2.2, 1.8, 'shrub'], [-67.8, -357, 2.2, 1.8, 'shrub'], [31.1, -268.9, 2.2, 1.8, 'shrub'], [7.6, -440.6, 2.2, 1.8, 'shrub'], [10.6, -510.8, 3.7, 1.4, 'spruce'],
  [64.8, -278.7, 2.2, 1.5, 'shrub'], [-31.4, -313.3, 4.2, 1.2, 'spruce'], [7, -288.6, 2.2, 1.2, 'shrub'], [35, -411.4, 4.2, 1.2, 'spruce'], [140.8, -234.6, 3.8, 1.3, 'spruce'], [-30.8, -521, 2.2, 1.7, 'shrub'],
  [-5.4, -423.7, 3.6, 1.3, 'spruce'], [64.6, -362.4, 4.2, 1.1, 'spruce'], [19.7, -426.9, 4.2, 1.1, 'spruce'], [3.5, -525.5, 2.2, 1.1, 'shrub'], [176.2, -340, 2.2, 1.1, 'shrub'], [-83.4, -547.2, 2.2, 1.3, 'shrub'],
  [79.4, -469.5, 2.2, 1.1, 'shrub'], [153.6, -392.1, 2.2, 1.6, 'shrub'], [84.8, -467.7, 2.2, 1.4, 'shrub'], [157.7, -387.4, 2.2, 1.5, 'shrub'], [-56.4, -413.4, 2.2, 1.4, 'shrub'], [64.2, -413, 2.2, 1.6, 'shrub'],
  [134.5, -414.3, 2.2, 1.6, 'shrub'], [136.5, -235.5, 2.2, 1.1, 'shrub'], [104.9, -177.7, 3.9, 1.1, 'spruce'], [-111.4, -491.9, 4.2, 1, 'spruce'], [-35.2, -535.9, 4.2, 1, 'spruce'], [18.8, -258.7, 4.2, 1, 'spruce'],
  [-9.8, -529, 2.2, 1, 'shrub'], [80.5, -255.7, 4.2, 1, 'spruce'], [126.8, -206.3, 2.2, 1.1, 'shrub'], [-31, -533.4, 2.2, 1.6, 'shrub'], [175.2, -337, 2.2, 1.1, 'shrub'], [20.5, -521.6, 2.2, 1.3, 'shrub'],
  [143, -215.6, 3.9, 1, 'spruce'], [-85.9, -548.1, 2.2, 1, 'shrub'], [0.1, -296.7, 2.2, 0.9, 'shrub'], [140.4, -407.6, 2.2, 1.4, 'shrub'], [-21.2, -471.1, 2.2, 1.5, 'shrub'],
  [-25, -314.8, 2.2, 1.1, 'shrub'], [6.2, -525, 2.2, 1.2, 'shrub'], [131.7, -417, 2.2, 1.3, 'shrub'], [-4.4, -342.5, 3.3, 1.1, 'spruce'], [110.1, -277.9, 4, 0.9, 'spruce'], [81.1, -466.3, 2.2, 0.9, 'shrub'],
  [-24.1, -476.5, 2.2, 1.3, 'shrub'], [170.2, -372.7, 2.2, 1.3, 'shrub'], [103.5, -447.4, 2.2, 1.3, 'shrub'], [93.8, -185.3, 2.2, 0.9, 'shrub'], [-0.3, -363.9, 4.2, 0.8, 'spruce'], [108.9, -277.6, 2.2, 0.8, 'shrub'],
  [-52.8, -282.9, 2.2, 1.4, 'shrub'], [99.1, -180.6, 2.2, 1.4, 'shrub'], [157.2, -246.1, 2.2, 1.3, 'shrub'], [-10.7, -241, 2.2, 1.2, 'shrub'], [55.5, -494.8, 2.2, 0.9, 'shrub'], [145.8, -286.4, 2.2, 1.4, 'shrub'],
  [-16.1, -331.6, 2.2, 0.8, 'shrub'], [135.2, -163.8, 2.2, 1, 'shrub'], [-70.2, -311.5, 2.2, 1.1, 'shrub'], [175, -331.9, 2.2, 1.1, 'shrub'], [87.8, -464.9, 2.2, 1.1, 'shrub'], [25.5, -264.1, 2.2, 0.9, 'shrub'],
  [2.5, -379.7, 2.2, 0.9, 'shrub'], [34.8, -517.4, 2.2, 0.9, 'shrub'], [48.8, -505.8, 2.2, 1.1, 'shrub'], [-49, -261.6, 2.1, 1.3, 'shrub'], [69.5, -484.1, 2.2, 1.1, 'shrub'], [27.4, -519.4, 2.2, 0.8, 'shrub'],
  [79.4, -199.2, 2.2, 0.8, 'shrub'], [58.9, -297.1, 2.2, 1.1, 'shrub'], [26.2, -519.7, 2.2, 0.9, 'shrub'], [132, -310.6, 2.2, 0.8, 'shrub'], [-4, -411.4, 2.2, 0.7, 'shrub'], [74.6, -478.6, 2.2, 0.9, 'shrub'],
  [2.5, -279.9, 2.2, 1, 'shrub'], [27.9, -273.9, 3.3, 0.7, 'spruce'], [-22.2, -532.4, 2.2, 0.9, 'shrub'], [145.7, -375.1, 2.2, 0.7, 'shrub'], [-42.7, -260.8, 2.2, 0.7, 'shrub'], [-97.7, -452.6, 2.2, 0.8, 'shrub'],
  [133.3, -373.7, 2.2, 0.8, 'shrub'], [11.2, -436.8, 2, 1, 'shrub'], [166.6, -376.9, 2.2, 0.7, 'shrub'], [168.1, -375, 2.2, 0.7, 'shrub'], [135, -245.6, 2.2, 0.8, 'shrub'], [140.7, -274.1, 2.2, 0.8, 'shrub'],
  [106.3, -445, 2.2, 0.7, 'shrub'], [-4.7, -283.6, 2.2, 0.8, 'shrub'], [-21.9, -296.3, 2.2, 0.7, 'shrub'], [122.2, -427.1, 2.2, 0.7, 'shrub'], [-69.4, -487.4, 2.1, 0.8, 'shrub'], [57.6, -402.1, 2.1, 0.8, 'shrub'],
  [50.7, -504.6, 2.2, 0.7, 'shrub'], [132.6, -297.8, 2.2, 0.7, 'shrub'], [114.7, -410, 2.2, 0.6, 'shrub'], [99, -287.4, 2.2, 0.6, 'shrub'], [116.1, -405.4, 2.2, 0.6, 'shrub'], [154.4, -384.6, 1.8, 0.9, 'shrub'],
  [-77.3, -408.2, 2, 0.8, 'shrub'], [139.3, -339.8, 2, 0.8, 'shrub'], [89.5, -462.5, 2.2, 0.6, 'shrub'], [-3.3, -249.2, 2.2, 0.7, 'shrub'], [72.4, -211.2, 1.9, 0.8, 'shrub'], [-39.9, -485.1, 2.1, 0.7, 'shrub'],
  [-66.9, -544.2, 2.1, 0.7, 'shrub'], [56.6, -220.9, 1.8, 0.8, 'shrub'], [28.3, -459.4, 1.8, 0.8, 'shrub'], [88, -228.2, 1.8, 0.8, 'shrub'], [54, -453.1, 2, 0.7, 'shrub'], [-39.1, -514, 1.9, 0.7, 'shrub'],
  [-28.9, -449.3, 1.6, 0.8, 'shrub'], [82.7, -259.5, 1.6, 0.8, 'shrub'], [-43.8, -479.2, 1.5, 0.8, 'shrub'], [-94.2, -550.4, 1.5, 0.8, 'shrub'], [23.4, -252, 2, 0.6, 'shrub'], [-93.5, -483.6, 1.7, 0.7, 'shrub'],
  [97.9, -319, 1.7, 0.7, 'shrub'], [144.5, -379.4, 1.7, 0.7, 'shrub'], [-30.3, -509.8, 1.6, 0.7, 'shrub'], [124.2, -308.9, 1.4, 0.8, 'shrub'], [94.5, -317.8, 1.6, 0.7, 'shrub'], [131.8, -186.6, 1.8, 0.6, 'shrub'],
  [148.4, -305.4, 1.8, 0.6, 'shrub'], [137.8, -347, 1.7, 0.6, 'shrub'], [-67.8, -500.9, 1.7, 0.6, 'shrub'], [-79.9, -515.6, 1.6, 0.6, 'shrub'], [14.3, -463, 1.6, 0.6, 'shrub'], // Grove Street Cemetery: the evergreens and shrubs between the graves, from the laser scan of 2016
  ['lamp', -502, 467.35, -500.5, 469.6], ['lamp', -391.3, -213.5, -389.8, -211.5], ['lamp', -88.05, -357.85, -87.8, -355.35], ['lamp', 350.25, 84.2, 343.95, 79.2], ['lamp', -496.15, 507.2], ['lamp', -270.85, -477.2], ['bin', -37.2, -584.6], ['postbox', -130.2, -165.65, -132.95, -166.4], ['tree', -140, 74.5, -137.5, 76], ['tree', 7, -1206, 4.5, -1206], ['tree', -180.5, -689, -183, -689], ['tree', -487.5, 327, -485, 326], ['tree', -493.5, -22, -494.5, -19.5], ['tree', -607.5, 330, -605.5, 326.5], ['tree', 313.5, -67, 315.5, -70.5], ['tree', 598.5, -369.5, 595.5, -371.5], ['tree', -401.5, -103, -395, -100], ['tree', -392, -216], // where they stood, though the paving was cut anew around the houses built by hand since
  ['tree', 474, -1494], ['tree', 470, -1492], ['tree', 446, -1495], ['tree', 448, -1489], ['tree', 451, -1502], ['tree', 432, -1488], ['tree', 429, -1502], ['tree', 527, -1510], ['tree', 531, -1515], ['tree', 571, -844], ['tree', 579, -842], ['tree', 588, -838], ['tree', 596, -887], ['tree', 599, -877], ['tree', 600, -844], ['tree', 603, -832], ['tree', 606, -899], ['tree', 610, -910], ['tree', 494, -1491.5], ['tree', 581, -849], ['tree', 488, -1540], ['tree', 387, -1010], ['tree', 422, -1010], [490.9, -1491.4, 4.5, 1.2, 'small'], [491.4, -1488.2, 4.5, 1.2, 'small'], [490.4, -1499.1, 4.5, 1.2, 'small'], [492.3, -1502.3, 4.5, 1.2, 'small'], [491, -1505.1, 4.5, 1.2, 'small'], [457.6, -1531, 4.5, 1.2, 'small'], [449.6, -1525, 4.5, 1.2, 'small'], [481.7, -1513.7, 3.5, 0.9, 'small'], [484.7, -1512.8, 3.5, 0.9, 'small'], [493.2, -1511.8, 3.5, 0.9, 'small'], [499.1, -1511.1, 3.5, 0.9, 'small'], [503.2, -1511.5, 3.5, 0.9, 'small'], [605, -862, 4, 1.1, 'small'], [609, -855, 4, 1.1, 'small'], [607, -846, 4, 1.1, 'small'], [598, -843, 4, 1.1, 'small'], [597, -836, 4, 1.1, 'small'], [602.5, -841, 4, 1.1, 'small'], // the Living Village and Upper Science Hill: trees of the old car parks that the photographs of 2025 and 2026 no longer show, and the young ones they do
  ['+lamp', 139.9, -570.3], ['+lamp', 276.9, -705.15], ['tree', 117.5, -815, 119, -813], // these two lamps and this tree stay, though the streets beside them were cut anew
  [440.3, -279.6, 5.8, 1.3, 'spruce'], [452.4, -274.8, 5.8, 1.3, 'spruce'], [439, -280.3, 0.9, 1, 'shrub'], [439.9, -281, 0.8, 1, 'shrub'], [441, -280.9, 0.9, 1, 'shrub'], [441.7, -279.9, 0.8, 0.9, 'shrub'], [451.3, -275.9, 0.8, 0.9, 'shrub'], [452.4, -276.3, 0.9, 1, 'shrub'], [453.5, -275.8, 0.8, 1, 'shrub'], [453.8, -274.7, 0.9, 1, 'shrub'], // Berzelius: a tall evergreen with junipers round its foot on each side of the door (December 2024)
  [399.2, -88.9, 1.9, 1.1, 'laurel'], // Whitney Grove: the round bush by the circle
  ['+lamp', 156.9, -283.65], // Canal Street: this lamp drops out when the ground is rebuilt; it stays
  ['lamp', 422.65, -127.6, 421.95, -113.7], ['rack', 262.5, -116, 263.25, -118.5], ['bench', 259.5, -111, 258.5, -109.25], ['bin', 261.5, -110.3, 260.75, -109.3], ['signal', 201, -360.8, 203.5, -360.8], ['signal', 312.3, -345.2, 314.8, -346.7], ['signal', 444.9, 504.4, 436.9, 504.4], ['tree', 194, 126, 195.5, 123.5], ['tree', 177, 157, 178.5, 154.5], ['tree', 414.5, -251, 416, -253.5], ['tree', 647, -341.5, 645, -346], ['tree', 641, -98.5, 642.5, -101], ['tree', 615, -434.5, 616.5, -431], ['tree', 383.5, -1025, 384, -1031], ['tree', -399, -100, -395, -100], ['tree', 378, 471.5, 374.5, 469.5], // these stay, though the streets beside them were cut anew
];
for (const [what, ...at] of BY_HAND) {
  if (typeof what === 'number') { trees.push([what, ...at.slice(0, 3), K[at[3]]]); continue; }
  if (what === 'rack') { let n = 0; for (const o of [...props.get('hoop'), ...props.get('bike')]) if (Math.hypot(o[0] - at[0], o[1] - at[1]) < 3) { o[0] += at[2] - at[0]; o[1] += at[3] - at[1]; n++; } if (!n) console.log(`by hand: no rack at ${at[0]}, ${at[1]}`); continue; }
  if (what[0] === '+') { props.get(what.slice(1)).push([at[0], at[1], at[2] ?? 0]); continue; }
  const [x, z, ...to] = at, l = what === 'tree' ? trees : props.get(what) ?? [], d = l.map(o => { const [a, b] = o.slice(-2); return Math.min(Math.hypot(o[0] - x, o[1] - z), 0.5 + (o.length > 4 ? Math.hypot(a - x, b - z) : 9)); }), i = d.indexOf(Math.min(...d)); if (!(d[i] < 2)) { if (to.length || d[i] < 8) console.log(`by hand: no ${what} at ${x}, ${z}; the nearest ${d[i]?.toFixed(1)} m away`); continue; } // (one that shall be gone and isn't there: as it should be)
  if (to.length) [l[i][0], l[i][1]] = to; else l.splice(i, 1);
}

// ---- the packs. Trees: half metres, tallest last, heights as steps; props: kind by kind, 5 cm steps from the map's corner, turns in 256ths, h: how far above the ground (a landmark's paving), cm
trees.sort((a, b) => a[2] - b[2] || a[0] - b[0]); const T = f => trees.map(f), dm = T(t => Math.round(t[2] * 10));
write('trees.tpk.gz', tpk({ kinds: KINDS }, { x: Int16Array.from(T(t => Math.round(t[0] * 2))), z: Int16Array.from(T(t => Math.round(t[1] * 2))), dh: Int16Array.from(dm, (h, i) => i ? h - dm[i - 1] : h), c: Uint8Array.from(T(t => Math.round(t[3] * 10))), k: Uint8Array.from(T(t => t[4])),
  bx: Int16Array.from(bushes, b => Math.round(b[0] * 2)), bz: Int16Array.from(bushes, b => Math.round(b[1] * 2)), bk: Uint8Array.from(bushes, b => b[2]) }));
const X0 = -1638, Z0 = -1938, U = 20, inMap = ([x, z]) => x > X0 && z > Z0 && (x - X0) * U < 65535 && (z - Z0) * U < 65535, list = [...props].map(([k, l]) => [k, l.filter(inMap).sort((a, b) => Math.floor(a[0] / 64) - Math.floor(b[0] / 64) || a[1] - b[1])]).sort((a, b) => b[1].length - a[1].length), all = list.flatMap(e => e[1]);
write('props.tpk.gz', tpk({ kinds: list.map(([k, l]) => [k, l.length]), x0: X0, z0: Z0, u: U }, { x: Uint16Array.from(all, p => Math.round((p[0] - X0) * U)), z: Uint16Array.from(all, p => Math.round((p[1] - Z0) * U)), r: Uint8Array.from(all, p => Math.round(p[2] / Math.PI * 128) & 255), h: Uint8Array.from(all, p => Math.round((floor(p[0], p[1]) - bare(p[0], p[1])) * 100)), cross: Int16Array.from(cross), gapOf: Uint16Array.from(gaps, g => g[0]), gapAt: Uint16Array.from(gaps, g => g[1]), gapLen: Uint16Array.from(gaps, g => g[2]) }));
console.log(`${trees.length} trees (${scan.rows} scanned, ${furniture.trees.length} mapped), ${bushes.length} bushes; ${list.map(([k, l]) => k + ' ' + l.length).join(', ')}; ${cross.length / 5} crosswalks, ${gaps.length} breaks in the lane lines; ${doors.length} doors, ${clear.length} places kept clear; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(0);
