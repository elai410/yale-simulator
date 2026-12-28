// The ground's paint: what is lawn, walk, street, court, wood and water, drawn from the survey. No three.js in here: the page paints the whole
// city with it once (ground.js), and a thread of its own the finer paint that goes with you (paint-worker.js).
// Streets and walks are Connecticut's 2023 survey of every paved surface (tools/pack_paving.py), so they lie where they really are.
import { decodePaving } from './paving.js';
import { bbox, pts } from './util.js';

// The painted square (the 2 m height grid's own), and the palette. LAWN is the damp soil under the grass: the turf itself is
// drawn by groundMat (ground.js) in the blades' own colours. Edges are not left to magnified paint. A mask carries, beside the paint:
// R = turf presence, a soft ramp that falls to 0.5 at the edge of anything that isn't grass; B = surface class as a staircase
// (0 ground, 0.5 paved, 1 asphalt) that groundMat thresholds with screen-space antialiasing, so walk, kerb and carriageway
// edges stay vector-crisp at any magnification; G = lawn (1) against the leafy floor of a wood (lower).
export const GX0 = -1500, GZ0 = -1800, GS = 3000, GLOBAL = { x0: GX0, z0: GZ0, s: GS }, ASPHALT = '#62666f';
const LAWN = '#8f8c66', WOODS = '#8a8462', WALK = '#cdc6b8', CURB = '#d6d0c3', GUTTER = '#bcb7ac', GUTTER_W = 0.35, EDGE_LINE = 'rgba(96,86,54,0.18)';
const CLS_GROUND = '#00ff00', CLS_WOOD = '#007000', CLS_PAVED = '#00ff80', CLS_ASPHALT = '#00ffff';

const lazy = (o, make) => { let p = null; return Object.defineProperty(o, 'path', { get: () => p ??= make() }); }; // .path: its canvas path, made when first painted
const ringPath = rings => { const P = new Path2D(); for (const r of rings) { P.moveTo(...r[0]); for (const p of r.slice(1)) P.lineTo(...p); P.closePath(); } return P; };
let BLD = [], AREAS = {}, GATES = [], PLAZAS = [], TARRED = [], OWN = null; export let ROADS = [], PAVING = []; // set by groundData()
export const setPlazas = l => { const all = l.map(p => ({ ...p, box: bbox(p.r) })); PLAZAS = all.filter(p => !p.tar); TARRED = all.filter(p => p.tar); OWN = null; }; // OWN: the buildings that landmarks' own pavings reach into, and which
// B: buildings with outlines; world: world.json; paving: the packed survey
export function groundData({ B, world, paving }) {
  OWN = null; BLD = B.filter(b => b.rings.length).map(({ rings, box }) => lazy({ box }, () => ringPath(rings))); const boxed = list => list.map(a => { const rings = a.r.map(pts); return { rings, box: bbox(rings[0]), n: a.n, t: a.t }; });
  AREAS = Object.fromEntries(Object.entries(world.areas).map(([k, list]) => [k, boxed(list)]));
  ROADS = world.roads.map(r => { const p = pts(r.slice(2)); return { w: r[0], cls: r[1], p, box: bbox(p) }; });
  for (const [i, back, fwd, bl, br, pl, pr] of world.lanes) ROADS[i].lanes = { back, fwd, bl, br, pl, pr };
  PAVING = decodePaving(paving); for (const c of PAVING) lazy(c, () => cellPaths(c));
}
// What comes with the buildings: the ways through them, [{ w: width, line: [[x, z]...] }], and paved courts the survey missed, [{ r: ring, col }]
export function groundWays(gates, plazas) { GATES = gates.map(g => ({ w: g.w, p: g.line, box: bbox(g.line) })); setPlazas(plazas); }
const shifted = (q, d) => { // a line moved d metres to its road side
  const n = q.length / 2, o = new Float32Array(q.length);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 2, b = Math.min(n - 1, i + 1) * 2, dx = q[b] - q[a], dz = q[b + 1] - q[a + 1], l = Math.hypot(dx, dz) || 1; o[i * 2] = q[i * 2] - dz / l * d; o[i * 2 + 1] = q[i * 2 + 1] + dx / l * d; }
  return o;
};
const UNDER = 0.15, SINK = 0.6; // how far the gutter runs on beneath the kerb (which is 0.34 m deep), and how much of an end that goes down into the ground is no kerb any more (ground.js curbLayer)
// A kerb line with both ends seen to: a real one loses `off` metres; one that only goes on in the next cell, or closes the ring, runs on a little, so that no gap shows
function ended(c, q, off) {
  const n = q.length / 2; if (n < 2) return null; const cut = i => { const x = q[i * 2] - c.box[0], z = q[i * 2 + 1] - c.box[1]; return Math.min(x, z, 130 - x, 130 - z) < 1.6; };
  const shut = Math.hypot(q[0] - q[n * 2 - 2], q[1] - q[n * 2 - 1]) < 0.05, out = Array.from(q);
  const end = (last, left) => { for (;;) { // (moves the end inwards by so much; outwards if that is less than nothing)
    const m = out.length; if (m < 4) return; const a = last ? m - 2 : 0, b = last ? m - 4 : 2, dx = out[b] - out[a], dz = out[b + 1] - out[a + 1], l = Math.hypot(dx, dz) || 1e-6; if (l > left) { out[a] += dx / l * left; out[a + 1] += dz / l * left; return; } left -= l; out.splice(a, 2); } };
  end(false, shut || cut(0) ? -0.3 : off); end(true, shut || cut(n - 1) ? -0.3 : off); return out.length > 3 ? out : null;
}
function cellPaths(c) {
  const add = (P, q, close) => { P.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) P.lineTo(q[i], q[i + 1]); if (close) P.closePath(); }, walk = new Path2D(), asph = new Path2D(), kerb = new Path2D(), gutter = new Path2D(), under = new Path2D();
  for (const p of c.walk) for (const r of p) add(walk, r, true); for (const p of c.asph) for (const r of p) add(asph, r, true); for (const q of c.kerbs) { const g = ended(c, q, 0), u = ended(c, q, SINK); if (g) add(gutter, shifted(g, GUTTER_W / 2)); if (u) { add(kerb, u); add(under, shifted(u, -UNDER / 2)); } }
  return { walk, asph, kerb, gutter, under };
}

// N x N pixels for the square R -> [canvas, context]. exact: painted by the processor. Some graphics cards smooth an outline with four samples a
// pixel: ten shades instead of 256, and an edge cut from those is wavy. The processor's are exact on every computer, and quick to read back.
export function canvas(N, R = GLOBAL, exact = false) {
  const cv = typeof document === 'undefined' ? new OffscreenCanvas(N, N) : document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: exact }); frameCanvas(c, N, R);
  return [cv, c];
}
const frameCanvas = (c, N, R) => { c.setTransform(N / R.s, 0, 0, N / R.s, -R.x0 * N / R.s, -R.z0 * N / R.s); c.lineCap = 'round'; c.lineJoin = 'round'; };
const trace = (c, rings) => { c.beginPath(); for (const r of rings) { c.moveTo(...r[0]); for (const p of r.slice(1)) c.lineTo(...p); c.closePath(); } };
let CULL = null; // the rect being painted; null = paint everything
const cullOf = R => R === GLOBAL ? null : [R.x0, R.z0, R.x0 + (R.w ?? R.s), R.z0 + (R.h ?? R.s)]; // R.w, R.h: only a part of the square is wanted
const inView = (box, reach = 0) => !CULL || (box[0] < CULL[2] + reach && box[2] > CULL[0] - reach && box[1] < CULL[3] + reach && box[3] > CULL[1] - reach); // reach: how far its lines go beyond its box
const fillAreas = (c, list, col) => { c.fillStyle = col; for (const a of list) if (inView(a.box)) { trace(c, a.rings); c.fill('evenodd'); } };
const WALL = 1.6; // the soft shade along the walls: this wide
const lineOf = (c, p) => { c.beginPath(); c.moveTo(...p[0]); for (const q of p.slice(1)) c.lineTo(...q); };

export function paintGroundInto(c, R) {
  CULL = cullOf(R); const cells = PAVING.filter(k => inView(k.box)), near = R !== GLOBAL;
  c.fillStyle = LAWN; c.fillRect(R.x0, R.z0, R.s, R.s);
  fillAreas(c, AREAS.wood, WOODS); fillAreas(c, AREAS.pitch, '#5f9a46'); fillAreas(c, AREAS.water, '#a9c6c4'); // a pond's pale floor (the water over it is water.js)
  c.strokeStyle = 'rgba(40,30,20,0.16)'; c.lineWidth = WALL * 2; for (const { path, box } of BLD) if (inView(box, WALL)) c.stroke(path); // the ground darkens against a wall
  if (near) { c.strokeStyle = EDGE_LINE; c.lineWidth = 0.35; for (const k of cells) c.stroke(k.path.walk); } // concrete walks: lawn cut to the edge, a thin soil line
  c.strokeStyle = ASPHALT; c.lineWidth = 3 * R.s / c.canvas.width; for (const k of cells) c.stroke(k.path.asph); // a pixel and a half of it all round: where lawn meets it without a kerb the two paints would mix to a brown rim
  c.lineCap = 'butt'; c.strokeStyle = CURB; c.lineWidth = 0.7; for (const k of cells) c.stroke(k.path.kerb); // the concrete under the kerb and its back
  c.fillStyle = WALK; for (const k of cells) c.fill(k.path.walk, 'evenodd');
  for (const { r, box, col } of PLAZAS) if (col && inView(box)) { c.fillStyle = col; trace(c, [r]); c.fill(); }
  c.fillStyle = ASPHALT; for (const k of cells) c.fill(k.path.asph, 'evenodd');
  for (const { r, box, col, joints } of PLAZAS) if (joints === 'road' && inView(box)) { c.fillStyle = col; trace(c, [r]); c.fill(); } // coloured bands on a carriageway
  if (near) { c.strokeStyle = GUTTER; c.lineWidth = GUTTER_W; for (const k of cells) c.stroke(k.path.gutter); } // gutter pans
  c.lineCap = 'round';
  for (const [w, a] of [[3.0, 0.05], [1.5, 0.07]]) { c.strokeStyle = `rgba(40,30,20,${a})`; c.lineWidth = w; for (const { path, box } of BLD) if (inView(box, WALL)) c.stroke(path); }
  c.fillStyle = WALK; for (const { path, box } of BLD) if (inView(box)) c.fill(path, 'evenodd'); // the floor of a cloister, or a strip before a front that stands further back than the survey has it
  OWN ??= BLD.flatMap(b => { const [x0, z0, x1, z1] = b.box, own = PLAZAS.filter(({ col, box: p }) => col && x0 < p[2] + 1.5 && x1 > p[0] - 1.5 && z0 < p[3] + 1.5 && z1 > p[1] - 1.5); return own.length ? [{ b, own }] : []; });
  for (const { b, own } of OWN) if (inView(b.box)) { c.save(); c.clip(b.path, 'evenodd'); for (const { r, box, col } of own) if (inView(box)) { c.fillStyle = col; trace(c, [r]); c.fill(); } c.restore(); } // (but a landmark's own paving goes right up to its walls)
  c.lineCap = 'butt'; c.strokeStyle = WALK; for (const { w, p, box } of GATES) if (inView(box, w)) { lineOf(c, p); c.lineWidth = w + 0.3; c.stroke(); } c.lineCap = 'round'; // the floor of a gateway
  if (R.fine) paintJoints(c, cells);
  for (const { r, box, tar } of TARRED) if (inView(box)) { c.save(); trace(c, [r]); c.clip(); c.fillStyle = tar; for (const k of cells) c.fill(k.path.walk, 'evenodd'); c.restore(); } // walks of asphalt: only the walks inside the ring, and over their joints
  CULL = null;
}
function paintJoints(c, cells) { // concrete walks, underfoot only: a faint expansion joint every 3 m, kept to the walk itself
  c.save(); const clip = new Path2D(); for (const k of cells) clip.addPath(k.path.walk); c.clip(clip, 'evenodd'); c.beginPath(); c.lineCap = 'butt'; c.strokeStyle = 'rgba(96,88,74,0.3)'; c.lineWidth = 0.05;
  for (const { w, cls, p, box } of ROADS) { if (cls !== 0 || !inView(box, w)) continue; let s = 1.5; const hw = w / 2 + 0.7;
    for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-3) continue; const tx = (bx - ax) / L, tz = (bz - az) / L; for (; s < L; s += 3) { const x = ax + tx * s, z = az + tz * s; c.moveTo(x - tz * hw, z + tx * hw); c.lineTo(x + tz * hw, z - tx * hw); } s -= L; } }
  c.stroke(); c.restore(); paintBond(c); c.lineCap = 'round';
}
const BOND = { pavers: [0.5, 1, 'rgba(112,88,66,0.3)'], slabs: [1.1, 1.8, 'rgba(70,78,82,0.34)'] }; // courses this deep, stones this long
function paintBond(c) { // a landmark's pavers and slabs, underfoot only: laid in courses, every other one half a stone along
  PLAZAS.forEach(({ r, box, joints, deg }, i) => { if (!BOND[joints] || !inView(box)) return; const [d, l, col] = BOND[joints], a = deg * Math.PI / 180, C = Math.cos(a), S = Math.sin(a);
    const [x0, z0, x1, z1] = [Math.max(box[0], CULL[0]), Math.max(box[1], CULL[1]), Math.min(box[2], CULL[2]), Math.min(box[3], CULL[3])], uv = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [x * C - z * S, x * S + z * C]), U = uv.map(p => p[0]), V = uv.map(p => p[1]), u0 = Math.min(...U), u1 = Math.max(...U);
    c.save(); trace(c, [r]); c.clip(); for (const p of PLAZAS.slice(i + 1)) if (p.col && p.box[0] < box[2] && p.box[2] > box[0] && p.box[1] < box[3] && p.box[3] > box[1]) { c.beginPath(); c.rect(x0 - 9, z0 - 9, x1 - x0 + 18, z1 - z0 + 18); c.moveTo(...p.r[0]); for (const q of p.r.slice(1)) c.lineTo(...q); c.closePath(); c.clip('evenodd'); }
    const line = (u, v, w, t) => { c.moveTo(u * C + v * S, v * C - u * S); c.lineTo(w * C + t * S, t * C - w * S); }; c.beginPath(); c.strokeStyle = col; c.lineWidth = 0.05;
    for (let j = Math.floor(Math.min(...V) / d); j * d < Math.max(...V); j++) { line(u0, j * d, u1, j * d); for (let u = (Math.floor(u0 / l) + (j & 1) / 2) * l; u < u1; u += l) line(u, j * d, u, (j + 1) * d); }
    c.stroke(); c.restore(); });
}
// Blades root on the terrain, so they poke up through anything low built over it (fountains, flower beds, steps,
// plinths, porches). Low up-facing triangles of the built geometry are collected here, in 64 m cells, and painted out.
// What is thinner than THIN (m) stays in the grass: a fence's rail would leave a brown strip all along it.
const THIN = 0.1; let NO_GRASS = [];
export function collectNoGrass(lists) { // lists of triangles seen from above, [ax, az, bx, bz, cx, cz ...], all wound one way, or overlapping ones would cancel out in the fill (city-build.js lowFaces)
  const cells = new Map(), C = 64;
  for (const T of lists) for (let i = 0; i + 5 < T.length; i += 6) {
    const ax = T[i], az = T[i + 1], bx = T[i + 2], bz = T[i + 3], cx = T[i + 4], cz = T[i + 5]; if (Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) < THIN * Math.max(Math.hypot(bx - ax, bz - az), Math.hypot(cx - bx, cz - bz), Math.hypot(ax - cx, az - cz))) continue;
    const k = Math.floor((ax + bx + cx) / 3 / C) * 100003 + Math.floor((az + bz + cz) / 3 / C);
    let e = cells.get(k); if (!e) cells.set(k, e = { path: new Path2D(), box: [Infinity, Infinity, -Infinity, -Infinity] });
    e.path.moveTo(ax, az); e.path.lineTo(bx, bz); e.path.lineTo(cx, cz); e.path.closePath();
    const b = e.box; b[0] = Math.min(b[0], ax, bx, cx); b[1] = Math.min(b[1], az, bz, cz); b[2] = Math.max(b[2], ax, bx, cx); b[3] = Math.max(b[3], az, bz, cz);
  }
  for (const e of cells.values()) e.box = [e.box[0] - 1, e.box[1] - 1, e.box[2] + 1, e.box[3] + 1];
  NO_GRASS = [...cells.values()];
}
function stampNoGrass(p) {
  p.save(); p.fillStyle = p.strokeStyle = '#000'; p.lineWidth = 0.5; p.lineJoin = 'round'; // the margin: blades lean
  for (const { path, box } of NO_GRASS) if (inView(box)) { p.fill(path); p.stroke(path); }
  p.restore();
}
// Turf presence (white = grass may grow), painted at half the mask's resolution: the upscale is the soft ramp.
function paintPresenceInto(p, R) {
  CULL = cullOf(R); const cells = PAVING.filter(k => inView(k.box));
  p.fillStyle = '#fff'; p.fillRect(R.x0, R.z0, R.s, R.s); for (const k of ['water', 'pitch', 'stadium']) fillAreas(p, AREAS[k], '#000');
  p.fillStyle = p.strokeStyle = '#000'; p.lineWidth = 0.9; for (const { path, box } of BLD) if (inView(box, 0.45)) { p.fill(path, 'evenodd'); p.stroke(path); }
  for (const { r, box } of PLAZAS) if (inView(box)) { trace(p, [r]); p.fill(); }
  p.lineWidth = 0.1; for (const k of cells) { p.fill(k.path.walk, 'evenodd'); p.fill(k.path.asph, 'evenodd'); p.stroke(k.path.walk); } p.lineCap = 'butt'; p.lineWidth = 0.75; for (const k of cells) p.stroke(k.path.kerb); p.lineCap = 'round'; // lawn starts behind the kerb
  stampNoGrass(p); CULL = null;
}
// Surface class, in the blue channel: ground 0, paved 0.5, asphalt 1; lawn or wood in the green one.
function paintClassInto(k, R) {
  CULL = cullOf(R); const cells = PAVING.filter(c => inView(c.box));
  k.fillStyle = CLS_GROUND; k.fillRect(R.x0, R.z0, R.s, R.s); fillAreas(k, AREAS.wood, CLS_WOOD);
  k.fillStyle = k.strokeStyle = CLS_PAVED; k.lineCap = 'butt'; k.lineWidth = 0.7; for (const c of cells) { if (!R.fine) k.stroke(c.path.kerb); k.fill(c.path.walk, 'evenodd'); } // (from afar the kerb is a pale line; underfoot it is a real one, and lawn and carriageway meet beneath it)
  for (const { path, box } of BLD) if (inView(box)) k.fill(path, 'evenodd'); for (const { r, box, col } of PLAZAS) if (col && inView(box)) { trace(k, [r]); k.fill(); }
  k.fillStyle = CLS_ASPHALT; for (const c of cells) k.fill(c.path.asph, 'evenodd'); k.fillStyle = CLS_PAVED; for (const { r, box, joints } of PLAZAS) if (joints === 'road' && inView(box)) { trace(k, [r]); k.fill(); } // (the shader paints asphalt itself, over any colour)
  k.lineWidth = GUTTER_W; for (const c of cells) k.stroke(c.path.gutter); if (R.fine) { k.lineWidth = UNDER; for (const c of cells) k.stroke(c.path.under); }
  for (const { w, p, box } of GATES) if (inView(box, w)) { lineOf(k, p); k.lineWidth = w + 0.3; k.stroke(); } k.lineCap = 'round'; CULL = null;
}
// The mask of R: the class on k, and on p, half the size, the turf's presence, which goes into k's red channel
export function paintMaskInto(k, p, R) {
  paintClassInto(k, R); paintPresenceInto(p, R);
  p.save(); p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'multiply'; p.fillStyle = '#f00'; p.fillRect(0, 0, p.canvas.width, p.canvas.height); p.restore();
  k.save(); k.globalCompositeOperation = 'lighter'; k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high'; k.drawImage(p.canvas, R.x0, R.z0, R.s, R.s); k.restore();
}

// One piece of the finer paint, as plain pixels, row by row: w x h metres from (x, z) on, at k pixels a metre. P: the most a piece measures.
//   fine: [colour], the class in its alpha. Walk and carriageway edges underfoot are cut from that: painted exactly (canvas()), blurred by a pixel here and
//         once more by the shader's curves, a straight edge comes out straight to a few millimetres
//   else: [colour, mask]
// Each layer is followed by its smaller sizes, down to one pixel's width: the graphics card is spared making them all anew for one strip.
const M = 2, sheets = new Map(); // M: pixels painted round a piece, for the blurs at its edge
const sheet = (name, n, R) => { let c = sheets.get(name + n); if (!c) sheets.set(name + n, c = canvas(n, R, true)[1]); frameCanvas(c, n, R); return c; };
let honest = null; // some browsers hand out made-up pixels, so that nobody is recognised by them (Tor's; Firefox when told to): then there is no finer paint, only the city's
export const readable = () => { if (honest === null) { const c = canvas(1, GLOBAL, true)[1]; c.fillStyle = '#8a5a2a'; c.fillRect(GX0, GZ0, GS, GS); const d = c.getImageData(0, 0, 1, 1).data; honest = [138, 90, 42, 255].every((v, i) => Math.abs(d[i] - v) < 9); } return honest; };
export function paintPiece({ x, z, w, h, P, k, fine }) { // -> null: not to be had
  if (!readable()) return null;
  const m = M / k, n = P * k + 2 * M, R = { x0: x - m, z0: z - m, s: P + 2 * m, w: w + 2 * m, h: h + 2 * m, fine }, W = w * k, H = h * k, col = sheet('colour', n, R), cls = sheet('class', n, R);
  paintGroundInto(col, R); paintClassInto(cls, R); const out = [col.getImageData(M, M, W, H).data];
  if (fine) blurInto(out[0], cls.getImageData(M - 1, M - 1, W + 2, H + 2).data, W, H);
  else { const turf = sheet('turf', n / 2, R), px = cls.getImageData(M, M, W, H).data; paintPresenceInto(turf, R); enlargeInto(px, turf.getImageData(M / 2 - 1, M / 2 - 1, W / 2 + 2, H / 2 + 2).data, W, H); out.push(px); }
  return out.map((px, i) => withSmaller(px, W, H, i === 0));
}
function blurInto(out, a, W, H) { // the class (blue; a has a pixel more all round), one part of each neighbour to two of itself both ways, into the alpha
  const S = W + 2, sum = new Uint16Array(W * (H + 2));
  for (let j = 0, o = 0; j < H + 2; j++) for (let i = 0, p = j * S * 4 + 6; i < W; i++, p += 4) sum[o++] = a[p - 4] + 2 * a[p] + a[p + 4];
  for (let p = 0, o = 3; o < out.length; p++, o += 4) out[o] = sum[p] + 2 * sum[p + W] + sum[p + 2 * W] + 8 >> 4;
}
function enlargeInto(out, a, W, H) { // the turf, painted at half the size (a: a pixel more all round), into the red: nine parts of the nearest pixel, three of each beside it, one of the one across
  const S = (W / 2 + 2) * 4;
  for (let j = 0, o = 0; j < H; j++) { const q = ((j >> 1) + 1) * S, r = j & 1 ? q + S : q - S; for (let i = 0; i < W; i++, o += 4) { const p = ((i >> 1) + 1) * 4, s = i & 1 ? p + 4 : p - 4; out[o] = 9 * a[q + p] + 3 * (a[q + s] + a[r + p]) + a[r + s] + 8 >> 4; } }
}
// Four pixels to one, over and over. Colours are averaged as light, the way the card does it; what is no colour (alpha, a mask) as plain numbers.
const LIGHT = Uint16Array.from({ length: 256 }, (_, i) => { const c = i / 255; return Math.round((c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * 65532); });
const BYTE = Uint8Array.from({ length: 8192 }, (_, i) => { const c = (i + 0.5) / 8192; return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255); });
function withSmaller(px, W, H, light) {
  let n = 0; for (let w = W, h = H; ; w >>= 1, h >>= 1) { n += w * h * 4; if (w < 2 || h < 2) break; }
  const out = new Uint8Array(n); out.set(px);
  for (let w = W, h = H, from = 0, o = W * H * 4; w > 1 && h > 1; w >>= 1, h >>= 1) {
    const row = w * 4, next = o;
    for (let j = 0; j + 1 < h; j += 2) for (let i = 0, a = from + j * row; i + 1 < w; i += 2, a += 8, o += 4) {
      const b = a + 4, c = a + row, d = c + 4;
      if (light) { out[o] = BYTE[LIGHT[out[a]] + LIGHT[out[b]] + LIGHT[out[c]] + LIGHT[out[d]] >> 5]; out[o + 1] = BYTE[LIGHT[out[a + 1]] + LIGHT[out[b + 1]] + LIGHT[out[c + 1]] + LIGHT[out[d + 1]] >> 5]; out[o + 2] = BYTE[LIGHT[out[a + 2]] + LIGHT[out[b + 2]] + LIGHT[out[c + 2]] + LIGHT[out[d + 2]] >> 5]; }
      else { out[o] = out[a] + out[b] + out[c] + out[d] + 2 >> 2; out[o + 1] = out[a + 1] + out[b + 1] + out[c + 1] + out[d + 1] + 2 >> 2; out[o + 2] = out[a + 2] + out[b + 2] + out[c + 2] + out[d + 2] + 2 >> 2; }
      out[o + 3] = out[a + 3] + out[b + 3] + out[c + 3] + out[d + 3] + 2 >> 2;
    }
    from = next;
  }
  return out;
}
