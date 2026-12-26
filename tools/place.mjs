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
  gone: [[402, -583], [388.4, -582.1], [404, -590.4], [379.1, -593.1], [-37, -598.5]],
  more: [[381.6, -584.3, 397.8, -579.9, 0], [403.8, -589.8, 402.2, -580, 1], [379.5, -596.4, 377.9, -587, 1], // Hillhouse Avenue at Sachem Street
    [141.5, -131.2, 166.5, -119.3, 0], [166.2, -138.5, 166.8, -121, 0], [143.2, -151.2, 136.7, -138.5, 0], [146.5, -151, 160.2, -144.3, 0], // College and Grove Street
    [-358.5, 217.5, -345.5, 219.6, 0], [-360.2, 218.3, -366.2, 228.3, 0], [-345.4, 220.8, -352.2, 231.6, 0], [-366.2, 229.3, -353.8, 233.4, 0], // York and Chapel Street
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
