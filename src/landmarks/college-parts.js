// The parts James Gamble Rogers gave Yale's residential colleges again and again (used by branford-saybrook.js, davenport-pierson.js
// and trumbull-je-hopper.js): tall chimneys, canted oriels, carved gateways with iron gates and lanterns, saints in niches, garden
// walls, white Georgian cupolas. Every part takes a frame f of landmark-kit.js; what stands on a wall stands on z = 0 and faces +z.
import { chamfer, headAt, ngon, offset, rect } from '../landmark-kit.js';

const RAD = Math.PI / 180, seg = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]), -Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD]; // middle, length and turn of a wall from p to q
export const place = (X, Z, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return ring => ring.map(([x, z]) => [X + x * c + z * s, Z - x * s + z * c]); }; // a frame's plan points -> world, for `cuts`
export const onLand = (f, x, z, turn = 0) => { const p = f.pt([x, 0, z]); return f.at(x, z, turn, f.k.ground(p[0], p[2]) - f.y); }; // a frame standing on the land at that point

// The metals, oak and lamp glass, the same everywhere.
const metal = (wall, o) => { let last = null, s = 0; return k => { if (k !== last) { last = k; s = k.style('limestone', { wall, mat: 'plain', trim: wall, roof: wall, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' }, ...o }); } return s; }; };
export const iron = metal('#3a3d42'), lamp = metal('#e6d3a8', { doorCol: '#ffcf8a' }), gold = metal('#c9a24e'), copper = metal('#7fa592'), lead = metal('#77838b'), oak = metal('#8d5733');

// A plain block, cheaper than the kit's box: only the faces named (f front, b back, l left, r right, t top, u underside) are drawn.
const SIDE = { f: [0, 1, 5, 4, 0, 0, 1], r: [1, 2, 6, 5, 1, 0, 0], b: [2, 3, 7, 6, 0, 0, -1], l: [3, 0, 4, 7, -1, 0, 0], t: [4, 5, 6, 7, 0, 1, 0], u: [3, 2, 1, 0, 0, -1, 0] };
export function block(f, x, z, w, d, y0, y1, s, sides = 'fblr', flags = f.k.F.PLAIN) {
  const a = w / 2, b = d / 2, P = [f.pt([x - a, y0, z + b]), f.pt([x + a, y0, z + b]), f.pt([x + a, y0, z - b]), f.pt([x - a, y0, z - b])], h = y1 - y0, q = f.part; for (let i = 0; i < 4; i++) P.push([P[i][0], P[i][1] + h, P[i][2]]);
  for (const c of sides) { const [i, j, k, l, nx, ny, nz] = SIDE[c]; q.face(nx * f.c + nz * f.s, ny, nz * f.c - nx * f.s, s, flags).flat([P[i], P[j], P[k], P[l]]); }
}

// A chimney w x d with its top at y1, starting inside the roof at y0: the shaft, a corbelled cap (often black with soot), flues.
export function chimney(f, x, z, w, d, y0, y1, s, { top = s, trim = top, cap = 1.1, out = 0.11, flues = 2 } = {}) {
  const g = f.at(x, z), n = g.near, c = y1 - cap, e = 2 * out; block(g, 0, 0, w, d, y0, c, s); block(g, 0, 0, w + e, d + e, c, y1 - 0.28, top, 'fblrt'); n.loft(rect(0, 0, w, d), c - 0.22, rect(0, 0, w + e, d + e), c, top, { flags: f.k.F.PLAIN }); block(n, 0, 0, w + e + 0.18, d + e + 0.18, y1 - 0.47, y1 - 0.28, trim, 'fblru');
  const a = w > d, L = Math.max(w, d) / flues; for (let i = 0; i < flues; i++) { const t = (i - (flues - 1) / 2) * L; block(n, a ? t : 0, a ? 0 : t, a ? L * 0.6 : w * 0.55, a ? d * 0.55 : L * 0.6, y1 - 0.28, y1, top, 'fblrt'); }
}
// An octagonal or square stack of moulded brick: base, shaft, a flaring crown.
export function brickStack(f, x, z, r, y0, y1, s, trim, { n = 8 } = {}) { const g = f.at(x, z), R = q => ngon(0, 0, q, n); g.prism(R(r), y0, y1 - 0.9, s, { plain: true, top: false }); g.loft(R(r), y1 - 0.9, R(r * 1.35), y1 - 0.35, s, { flags: f.k.F.PLAIN }); g.prism(R(r * 1.35), y1 - 0.35, y1, trim, { plain: true }); g.near.band(R(r), y1 - 1.35, 0.16, r * 0.14, s, { flags: f.k.F.PLAIN }); }

// A moulding round an arch (and down its jambs to y0): w, spring, rise as in the kit's arches; m wide, standing proud of z.
export function archRing(f, x, z, w, y0, spring, rise, m, proud, s, { jambs = true, n = 5 } = {}) {
  const r = w / 2, R = r + m, Q = rise + (rise >= r ? m * 1.15 : m), P = []; if (jambs) P.push([[-r, y0], [-R, y0]]);
  for (let i = -n; i <= n; i++) { const t = Math.sin(i / n * Math.PI / 2); P.push([[r * t, spring + headAt(r * t, r, rise)], [R * t, spring + headAt(R * t, R, Q)]]); } if (jambs) P.push([[r, y0], [R, y0]]);
  const F = f.k.F.TRIM, at = (p, q) => [x + p[0], p[1], q];
  for (let i = 0; i + 1 < P.length; i++) { const [a, A] = P[i], [b, B] = P[i + 1], o = [A[1] - B[1], B[0] - A[0]]; f.face([at(a, z + proud), at(b, z + proud), at(B, z + proud), at(A, z + proud)], s, { flags: F, out: [0, 0, 1] }); f.face([at(A, z), at(B, z), at(B, z + proud), at(A, z + proud)], s, { flags: F, out: [o[0], o[1], 0] }); f.face([at(a, z), at(b, z), at(b, z + proud), at(a, z + proud)], s, { flags: F, out: [-o[0], -o[1], 0] }); }
}
// A heater shield carved in stone, w wide, its top at y.
export function shield(f, x, y, z, w, s, h = w * 1.25) { const p = [[-w / 2, y], [w / 2, y], [w / 2, y - h * 0.5], [w * 0.3, y - h * 0.8], [0, y - h], [-w * 0.3, y - h * 0.8], [-w / 2, y - h * 0.5]].map(q => [x + q[0], q[1]]), t = 0.09, F = f.k.F.TRIM; f.face(p.map(q => [q[0], q[1], z + t]), s, { flags: F, out: [0, 0, 1] }); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; f.face([[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + t], [a[0], a[1], z + t]], s, { flags: F, out: [b[1] - a[1], a[0] - b[0], 0] }); }); }
// A figure on a corbel under a canopy: y is where it stands, h its height.
export function saint(f, x, y, z, h, s, fig = s) { const P = f.k.F.PLAIN, g = f.at(x, z), a = h * 0.17; g.loft(rect(0, a * 0.5, a, a), y - h * 0.32, rect(0, a * 1.1, a * 2.9, a * 2.2), y, s, { flags: P, top: true }); g.loft(rect(0, a * 1.1, a * 2.1, a * 1.5), y, rect(0, a, a * 1.5, a * 1.1), y + h * 0.8, fig, { flags: P, top: true }); g.lathe(0, a, [[a * 0.45, y + h * 0.78], [a * 0.62, y + h * 0.9], [0, y + h * 1.02]], fig, { n: 6 });
  g.loft(rect(0, a, a * 2, a * 1.7), y + h * 1.12, rect(0, a * 1.2, a * 3.1, a * 2.4), y + h * 1.26, s, { flags: P }); g.spire(rect(0, a * 1.2, a * 3.1, a * 2.4), y + h * 1.26, y + h * 1.85, s, { flags: P, at: [0, a * 0.4] }); }

// An iron lantern whose body starts at y, r wide: on a bracket from the wall (reach), or hanging (hang: length of the chain).
export function lantern(f, x, y, z, { r = 0.17, h = 0.5, reach = 0.36, hang = 0 } = {}) {
  const g = f.near.at(x, z), I = iron(f.k), L = lamp(f.k), c = [0, hang ? 0 : reach], q = (e, n = 6) => ngon(c[0], c[1], e, n); g.prism(q(r), y, y + h, L, { plain: true, top: false, flags: f.k.F.GLOW }); g.loft(q(r * 0.5), y - 0.14, q(r * 1.15), y, I, { flags: f.k.F.PLAIN }); g.loft(q(r * 1.3), y + h, q(r * 0.3), y + h + r * 1.5, I, { flags: f.k.F.PLAIN, top: true });
  if (hang) g.box(0, 0, 0.035, 0.035, y + h + r, y + h + hang, I, { plain: true, top: false }); else g.box(0, reach / 2, 0.05, reach + 0.05, y + h + r * 1.4, y + h + r * 1.4 + 0.06, I, { plain: true });
}
// Two leaves of iron bars standing open along the sides of a passage w wide, hung at z and folded back into it; and fixed ironwork in the arch's head.
export function ironGate(f, w, h, z, { spring = 0, rise = 0, len = w / 2 - 0.08 } = {}) {
  const n = f.near, I = iron(f.k);
  for (const t of [-1, 1]) { const x = t * (w / 2 - 0.07), side = t < 0 ? 'r' : 'l'; for (let i = 0; i <= 7; i++) block(n, x, z - len * i / 7, 0.035, 0.035, 0.05, h + 0.12 * (1 - Math.abs(i / 3.5 - 1)), I, i % 7 ? side : 'fb' + side); for (const y of [0.12, h * 0.42, h - 0.12]) block(n, x, z - len / 2, 0.045, len, y, y + 0.06, I, 'ftb' + side); }
  if (rise) { block(n, 0, z, w, 0.05, spring, spring + 0.07, I, 'fbu'); for (let i = -4; i <= 4; i++) { const x = i * w / 9.4; block(n, x, z, 0.03, 0.03, spring, spring + headAt(x, w / 2, rise), I, i < 0 ? 'fbr' : i ? 'fbl' : 'fb'); } archRing(n, 0, z - 0.02, w * 0.42, spring, spring + 0.05, rise * 0.62, 0.035, 0.04, I, { jambs: false, n: 2 }); }
}
// A carved gateway put in front of an existing arched passage (w, spring, rise): the arch steps out towards you in orders, under a
// hood, with shields in the spandrels. y = 0 is the land in front of it; stone reaches W wide and H high.
export function portal(f, w, spring, rise, s, { W = w + 2.2, over = 0.75, H = spring + rise + over, orders = 2, dep = 0.24, step = 0.26, arms = 0.5, lamps = 0, gates = true, trim = s } = {}) {
  const n = f.near, F = f.k.F, k = rise >= w / 2 ? 1.15 : 1, Z = orders * dep;
  for (let i = 0; i < orders; i++) { const z = (i + 1) * dep, last = i === orders - 1, e = (i + 1) * step, X = last ? W / 2 : w / 2 + e + 0.22, Y = last ? H : spring + rise + e * k + 0.16; f.arches([-X, z], [X, z], -1, Y, s, { w: w + 2 * i * step, spring: spring + 1, rise: rise + i * step * k, depth: dep + (i ? 0 : 0.04), back: false }); }
  for (const t of [-1, 1]) f.face([[t * W / 2, -1, 0], [t * W / 2, -1, Z], [t * W / 2, H, Z], [t * W / 2, H, 0]], s, { out: [t, 0, 0] });
  f.face([[-W / 2, H, Z], [W / 2, H, Z], [W / 2, H + Z * 0.7, 0], [-W / 2, H + Z * 0.7, 0]], s, { flags: F.TRIM, out: [0, 1, 1] }); n.box(0, Z + 0.02, W + 0.1, 0.14, H - 0.2, H + 0.02, trim, { flags: F.TRIM });
  const e = (orders - 1) * step; archRing(n, 0, Z, w + 2 * e + 0.06, spring - 0.12, spring, rise + e * k + 0.03, 0.16, 0.1, trim, { jambs: false });
  if (arms) for (const t of [-1, 1]) shield(n, t * (W / 2 - arms * 0.72), H - 0.34, Z, arms, trim); if (lamps) for (const t of [-1, 1]) lantern(f, t * (W / 2 - 0.26), lamps, Z); if (gates) ironGate(f, w, spring + rise * 0.35, -0.12, { spring, rise });
}
// A gateway of the city's own (2.6 m wide, its crown `top` above the land at that wall), dressed with a portal; ring: only with a
// moulding round it. Returns the frame it stands in, on the land.
export function gateway(f, x, z, turn, s, { top = 3.4, w = 2.6, ring = false, ...o } = {}) { const q = onLand(f, x, z, turn), e = Math.min(0.94, top - 1.7), sp = top - e; if (ring) archRing(q.near, 0, 0, w + 0.06, -0.4, sp, e + 0.02, 0.24, 0.16, s); else portal(q, w, sp, e, s, { gates: false, ...o }); return q; }
// The front of a gabled gatehouse, hung before a measured one at (x, z): a deep pointed arch (w, spring, rise above the land) between
// stepped buttresses (bw: their widths, left and right), a coping, a finial. Heights in f: the peak y at c across, the eaves el and er, a to
// its left and b to its right; the roof and the side walls run `back`. gap: how far it stands before that wall (where an eave hangs in the way).
// Returns the frame on the land, its front at .Z and f's ground at .up.
export function gatehouse(f, x, z, turn, w, spring, rise, s, trim, { c = 0, a, b = a, y, el, er = el, back = 3, gap = 0, orders = 2, dep = 0.16, step = 0.17, bw = [0.85, 0.85], tops = [el - 0.3, er - 0.3] }) {
  const q = onLand(f, x, z, turn), n = q.near, F = f.k.F, up = f.y - q.y, k = rise >= w / 2 ? 1.15 : 1, Z = gap + (orders + 1) * dep, W = w + 2 * orders * step, H = rise + orders * step * k, L = c - a, R = c + b, h = Math.min(-L, R), Y = spring + H + 0.4, out = { out: [0, 0, 1] };
  for (let i = 0; i < orders; i++) { const e = (i + 1) * step + 0.12, z = gap + (i + 1) * dep; q.arches([-w / 2 - e, z], [w / 2 + e, z], -1, spring + rise + e * k, trim, { w: w + 2 * i * step, spring: spring + 1, rise: rise + i * step * k, depth: dep + (i ? 0 : gap + 0.04), back: false }); }
  q.arches([-h, Z], [h, Z], -1, Y, s, { w: W, spring: spring + 1, rise: H, depth: dep, back: false, trim }); archRing(n, 0, Z, W + 0.05, spring - 0.12, spring, H + 0.03, 0.17, 0.1, trim, { jambs: false });
  const [p, r] = -L > R ? [L, -h] : [h, R]; if (r - p > 0.02) q.face([[p, -1, Z], [r, -1, Z], [r, Y, Z], [p, Y, Z]], s, out); q.face([[c, y + up, Z], [L, el + up, Z], [L, Y, Z], [R, Y, Z], [R, er + up, Z]], s, out);
  for (const [t, X, E, B, T] of [[-1, L, el + up, bw[0], tops[0] + up], [1, R, er + up, bw[1], tops[1] + up]]) {
    const u = (y + up - E) / Math.abs(X - c), C = [[X + t * 0.12, E - 0.12 * u + 0.13], [c, y + up + 0.14], [c, y + up - 0.2], [X - t * 0.12, E + 0.12 * u - 0.28]], V = X + t * 0.14, G = E - 0.14 * u;
    q.face([[X, -1, Z], [X, E, Z], [X, E, -back], [X, -1, -back]], s, { out: [t, 0, 0] }); q.face([[V, G, Z], [c, y + up, Z], [c, y + up, -back], [V, G, -back]], s, { flags: F.ROOF, out: [t, 1, 0] });
    n.face(C.map(v => [...v, Z + 0.1]), trim, { flags: F.TRIM, out: [0, 0, 1] }); n.face([[...C[0], Z + 0.1], [...C[1], Z + 0.1], [...C[1], Z - 0.35], [...C[0], Z - 0.35]], trim, { flags: F.TRIM, out: [t, 1, 0] }); block(n, X - t * 0.1, Z - 0.05, 0.5, 0.42, E - 0.34, E + 0.12, trim, 'fblrtu');
    if (B) q.buttress(X - t * B / 2, Z - 0.02, -1, T, B, 1, s, { steps: [[T * 0.42, 0.9], [T * 0.74, 0.6], [T, 0.36]] });
  }
  n.pinnacle(c, Z - 0.1, y + up, 0.26, 1.25, trim); q.Z = Z; q.up = up; return q;
}
// A carved doorway with its door shut: door is a style whose windows are doors.
export function doorway(f, w, spring, rise, s, door, o = {}) { portal(f, w, spring, rise, s, { gates: false, ...o }); f.near.open(0, 0, 0.02, w + 0.06, spring + rise + 0.03, door, { rise: rise + 0.03, m: 0, proud: 0.03 }); }
// A round window, r to the glass, in a thick ring; bars: a cross of glazing bars.
export function roundel(f, x, y, z, r, s, { ring = 0.24, bars = true, n = 14 } = {}) {
  const c = (R, q) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * Math.PI; return [x + Math.cos(a) * R, y + Math.sin(a) * R, q]; }), F = f.k.F.TRIM; f.face(c(r + ring, z + 0.08), s, { flags: F, out: [0, 0, 1] }); f.face(c(r, z + 0.13), iron(f.k), { out: [0, 0, 1] });
  if (bars) { block(f, x, z + 0.15, 0.07, 0.04, y - r, y + r, s, 'f'); block(f, x, z + 0.16, 2 * r, 0.04, y - 0.035, y + 0.035, s, 'f'); }
}
// Shut iron gates across an arch; and two oak leaves standing open against the walls of a passage.
export function grille(f, w, spring, rise, z = 0.1) { const n = f.near, I = iron(f.k); for (let i = -4; i <= 4; i++) { const x = i * w / 9.2; block(n, x, z, i ? 0.035 : 0.07, 0.035, 0, spring + headAt(x, w / 2, rise), I); } for (const y of [0.1, 1.1, spring - 0.1]) block(n, 0, z, w, 0.05, y, y + 0.07, I, 'fbt'); }
export function oakLeaves(f, w, h, z, s = oak(f.k)) { for (const t of [-1, 1]) { block(f.near, t * (w / 2 - 0.05), z - w / 4, 0.08, w / 2 - 0.04, 0.02, h, s, 'fblrt'); } }
// Where the shader would paint a front door on a street wall that has none: a hand's breadth of the same wall, with a window.
export const noDoor = (f, x, z, turn, s) => f.at(x, z, turn).wall([-1.6, 0.05], [1.6, 0.05], -1.5, 3.4, s, { foot: 0 });
// A lead rainwater pipe with its hopper head.
export function downpipe(f, x, z, y0, y1, s = lead(f.k)) { const n = f.near; block(n, x, z + 0.09, 0.13, 0.13, y0, y1 - 0.3, s, 'flr'); block(n, x, z + 0.13, 0.34, 0.26, y1 - 0.34, y1, s, 'flrut'); }
// The inside of a passage through a building, from z0 back to z1 (z1 < z0): walls and vault, lantern-lit at night.
export function passage(f, w, spring, rise, z0, z1, s, { n = 4 } = {}) {
  const r = w / 2, fl = f.k.F.PLAIN | f.k.F.TUNNEL, P = [[-r, -1]]; for (let i = -n; i <= n; i++) { const x = r * Math.sin(i / n * Math.PI / 2); P.push([x, spring + headAt(x, r, rise)]); } P.push([r, -1]);
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], v = q => Math.max(0.6, q[1]); f.face([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], s, { flags: fl, out: [b[1] - a[1], a[0] - b[0], 0], uv: [[0, v(a), 3.6, 0], [0, v(b), 3.6, 0], [z0 - z1, v(b), 3.6, 0], [z0 - z1, v(a), 3.6, 0]] }); }
}

// A canted bay window: w wide, d deep, walls from y0 to y1; rows: [sill, height] of each storey's lights; corbelled out of the wall
// over the last `foot` metres below (0: it stands on the ground).
export function oriel(f, x, z, w, d, y0, y1, rows, s, glass, { c = d, foot = 1, side = glass } = {}) {
  const g = f.at(x, z), n = g.near, F = f.k.F, r = [[-w / 2, 0], [-w / 2 + c, d], [w / 2 - c, d], [w / 2, 0]], b = Math.hypot(c, d), turn = Math.atan2(d, c) / RAD;
  g.prism(r, y0, y1, s, { plain: true, sides: j => j === 3 ? false : null }); if (foot) g.loft(r.map(([p, q]) => [p * 0.62, q * 0.1]), y0 - foot, r, y0, s, { flags: F.PLAIN });
  for (const [y, h] of [[y0, 0.2], [y1 - 0.72, 0.16], [y1 - 0.05, 0.14]]) n.band(r, y, h, 0.09, s);
  for (const [y, h] of rows) { g.open(0, y, d, w - 2 * c - 0.3, h, glass, { m: 0.1, proud: 0.05 }); for (const t of [-1, 1]) n.open(t * (w / 2 - c / 2), y, d / 2, b - 0.34, h, side, { turn: t * turn, m: 0.1, proud: 0.05 }); }
}
// A low wall of stone or brick along the pavement through the given points: th thick, h high above the land, with a coping.
export function gardenWall(f, pts, h, s, cap = s, { th = 0.42, y = null, step = 13 } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) { const [p, q] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step), at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let e = 0; e < n; e++) { const [x, z, L, turn] = seg(at(e / n), at((e + 1) / n)), g = y === null ? onLand(f, x, z, turn) : f.at(x, z, turn, y); g.box(0, 0, L + 0.1, th, -0.9, h, s, { plain: true, top: false }); g.box(0, 0, L + 0.24, th + 0.14, h, h + 0.13, cap, { flags: f.k.F.TRIM }); } }
}
// Walls hung a hand's breadth in front of measured ones, to give one side of a building another material. rows: [x0, z0, x1, z1, foot,
// top at the first end, top at the other], left to right as seen from outside; at a corner the new faces meet as the old ones do. gates:
// [x, z, crown, half width] of the ways through the building: where one comes out at such a wall, the wall leaves the same arch open. drop:
// how much lower than the old ones the new walls end under a roof that slopes down over them (its eave hides the difference).
export function skin(f, rows, s, { out = 0.09, foot = 0, door = false, gates = [], drop = 0, ...o } = {}) {
  const dir = ([a, b, c, d]) => { const L = Math.hypot(c - a, d - b) || 1; return [(c - a) / L, (d - b) / L]; }, D = rows.map(dir);
  const corner = (i, e, x, z) => { const j = rows.findIndex((r, j) => j !== i && Math.hypot(r[e] - x, r[e + 1] - z) < 0.04), [u, v] = D[i], [U, V] = D[j] ?? D[i], q = 1 + u * U + v * V, k = q > 0.3 ? out / q : 0; return k ? [x - (v + V) * k, z + (u + U) * k] : [x - v * out, z + u * out]; };
  for (const [i, [a, b, c, d, y0, t0, t1 = t0]] of rows.entries()) {
    const L = Math.hypot(c - a, d - b) || 1, [u, v] = D[i], A = corner(i, 2, a, b), B = corner(i, 0, c, d), at = t => t <= 0 ? A : t >= L ? B : [a + u * t - v * out, b + v * t + u * out], low = Math.abs(t1 - t0) < L / 4 ? drop : 0, top = t => t0 - low + (t1 - t0) * t / L; let p = 0;
    const piece = (q0, q1, y) => { if (q1 - q0 > 0.05) f.wall(at(q0), at(q1), y, [top(q0), top(q1)], s, { foot, door: door && q1 - q0 > 11, low: y > 1 ? y + 0.5 : 0, ...o }); };
    const here = y0 > 1 ? [] : gates.map(([x, z, crown, r = 1.3]) => ({ t: (x - a) * u + (z - b) * v, off: Math.abs((x - a) * v - (z - b) * u), crown, r })).filter(g => g.off < 0.7 && g.t > 0.3 - g.r && g.t < L + g.r - 0.3).sort((g, h) => g.t - h.t);
    for (const { t, crown, r } of here) { const e = Math.min(r + 0.25, t, L - t), arch = e > r + 0.02, q0 = arch ? t - e : Math.max(0, t - r), q1 = arch ? t + e : Math.min(L, t + r), y = crown + (arch ? 0.2 : 0); piece(p, q0, y0); if (arch) f.arches(at(q0), at(q1), y0, y, s, { w: 2 * r, spring: crown - 0.94 - y0, rise: 0.94, depth: out, back: false }); piece(q0, q1, y); p = q1; }
    piece(p, L, y0);
  }
}

// ---- Georgian parts, in white-painted wood or limestone
export const oct = w => chamfer(0, 0, w, w, w * 0.2929); // an octagon w across its flats, one flat side to +z
// A balustrade from p to q (left to right as seen from outside) standing at y, h high: rails seen from afar, balusters near by, a post at either end.
export function balustrade(f, p, q, y, h, s, { gap = 0.55, th = 0.2, ends = true } = {}) {
  const [x, z, L, turn] = seg(p, q), g = f.at(x, z, turn, y), n = g.near, m = Math.max(1, Math.round((L - 0.4) / gap)); block(n, 0, 0, L, th, 0, h * 0.16, s, 'fbt'); block(g, 0, 0, L, th + 0.06, h * 0.84, h, s, 'fbtu');
  for (let i = 0; i < m; i++) block(n, (i + 0.5) * L / m - L / 2, 0, gap * 0.34, th * 0.6, h * 0.16, h * 0.84, s, 'flr'); if (ends) for (const t of [-1, 1]) block(g, t * L / 2, 0, 0.34, 0.34, 0, h + 0.1, s, 'fblrt');
}
export const urn = (f, x, z, y, h, s) => f.near.lathe(x, z, [[h * 0.22, y], [h * 0.09, y + h * 0.24], [h * 0.3, y + h * 0.6], [0, y + h]], s, { n: 5 });
// A plain round column with a base and a capital (a third of the kit's triangles: for porches and loggias with many).
export function post(f, x, z, y0, y1, r, s, { n = 8 } = {}) { f.near.lathe(x, z, [[r * 1.3, y0], [r * 1.02, y0 + r * 0.7], [r * 0.86, y1 - r * 1.1], [r * 1.25, y1 - r * 0.4]], s, { n, flags: f.k.F.TRIM }); block(f.near, x, z, r * 2.6, r * 2.6, y1 - r * 0.4, y1, s, 'fblr', f.k.F.TRIM); }
// A doorcase: the door (w x h, on a step at y), pilasters, a frieze and a pediment; with a window in place of the door, an aedicule.
export function doorcase(f, x, y, w, h, s, door, { ped = 0.55, rise = 0 } = {}) {
  const n = f.near.at(x, 0), F = f.k.F, W = w + 0.95, a = W / 2 + 0.12, Y = y + h + 0.52; block(n, 0, 0.04, W, 0.1, y - 0.5, Y - 0.1, s, 'flr'); n.open(0, y, 0.09, w, h, door, { rise, m: 0.08, proud: 0.05 });
  for (const t of [-1, 1]) block(n, t * (w / 2 + 0.28), 0.1, 0.26, 0.24, y - 0.5, y + h + 0.16, s, 'flr'); block(n, 0, 0.14, W + 0.1, 0.34, y + h + 0.16, Y, s, 'flrtu');
  if (ped) { n.face([[-a, Y, 0.2], [a, Y, 0.2], [0, Y + ped, 0.2]], s, { out: [0, 0, 1] }); for (const t of [-1, 1]) n.face([[t * a, Y, 0], [t * a, Y, 0.36], [0, Y + ped + 0.06, 0.36], [0, Y + ped + 0.06, 0]], s, { flags: F.TRIM, out: [t, 1, 0] }); }
}
// A white wooden cupola on a roof ridge at y: a square foot w wide, an open octagon with round-headed lights, a dome, a vane. H: from y to the dome's top.
export function cupola(f, x, z, y, w, H, white, glass, dome, { n = 8, base = 0.3, gilt = gold(f.k), vane = 1.4 } = {}) {
  const g = f.at(x, z), q = g.near, F = f.k.F, r = w * 0.44, c = Math.cos(Math.PI / n), y1 = y + H * base, y2 = y + H * 0.76, R = e => ngon(0, 0, e / c, n);
  g.box(0, 0, w, w, y - 1.6, y1, white, { plain: true }); q.band(rect(0, 0, w, w), y1 - 0.2, 0.2, 0.14, white); g.prism(R(r), y1, y2, white, { plain: true }); q.band(R(r), y2 - 0.22, 0.24, 0.16, white, { slope: 0.05 }); g.dome(0, 0, r * 1.04 / c, y2, H * 0.24, dome, { n: 16, m: 5, flags: F.PLAIN });
  for (let i = 0; i < n; i++) q.at(0, 0, i * 360 / n).open(0, y1 + H * 0.07, r, r * 0.52, H * 0.31, glass, { rise: r * 0.26, m: 0.07, proud: 0.05 });
  q.ball(0, 0, y + H + 0.12, 0.13, gilt, { n: 8, m: 4 }); q.cyl(0, 0, 0.03, y + H, y + H + vane, gilt, { n: 5 }); q.box(0.12, 0, 0.62, 0.03, y + H + vane * 0.72, y + H + vane * 0.72 + 0.16, gilt, { plain: true });
}
// A dormer w wide under a white segmental hood, l deep, its front at z + l / 2.
export function hood(f, x, z, w, l, y0, y1, s, glass) {
  const g = f.at(x, z), a = w / 2, b = l / 2, F = f.k.F, P = [-1, -0.5, 0, 0.5, 1].map(t => [t * (a + 0.12), y1 + 0.36 * (1 - t * t)]); g.face([[-a, y0, b], [a, y0, b], [a, y1, b], [-a, y1, b]], s, { flags: F.PLAIN, out: [0, 0, 1] }); g.face(P.map(p => [...p, b + 0.1]), s, { flags: F.PLAIN, out: [0, 0, 1] });
  for (const t of [-1, 1]) g.face([[t * a, y0, b], [t * a, y0, -b], [t * a, y1, -b], [t * a, y1, b]], s, { flags: F.PLAIN, out: [t, 0, 0] }); for (let i = 0; i < 4; i++) g.face([[...P[i], b + 0.1], [...P[i + 1], b + 0.1], [...P[i + 1], -b], [...P[i], -b]], s, { flags: F.ROOF, out: [i - 1.5, 3, 0] }); g.near.open(0, y1 - 1.4, b, w - 0.5, 1.3, glass, { m: 0.1, proud: 0.04 });
}
// The measured dormers (college-roofs.js), finished: the scan's plain boxes get a face with a window and a little hipped roof, the
// great cross-gables a proper window under a coping. front: their wall, or (x, z, turn) => it. chimneys: [x, z] of stacks that stand where the
// scan saw a box. A ninth value in a row: no measured gable stands there, so its sides and roof are drawn too. blinds: plain
// wall over the measured windows that would show half behind something else.
export function dormers(f, rows, s, glass, { chimneys = [], big = 2.9, front = s, blinds = [] } = {}) {
  const F = f.k.F, P = { flags: F.PLAIN }, side = typeof front === 'function' ? front : () => front; for (const [x, z, turn, a, y0, y1] of blinds) f.near.at(x, z, turn).face([[-a, y0, 0.05], [a, y0, 0.05], [a, y1, 0.05], [-a, y1, 0.05]], side(x, z, turn), { out: [0, 0, 1] });
  for (const [x, z, turn, w, l, y0, y1, yr, own] of rows) {
    if (chimneys.some(c => Math.hypot(c[0] - x, c[1] - z) < 1.6)) continue; const g = f.at(x, z, turn), n = g.near, out = q => ({ ...P, out: q });
    if (yr) { if (w < big) continue; const a = w / 2 + 0.04, b = l / 2 + 0.14, u = (yr - y1) / a, W = Math.min(2.7, w * 0.44), h = Math.min(1.7, (yr - y1) * 0.5 + 0.5), y = Math.min(y1 - 0.35, y1 + (yr - y1) * 0.62 - h), wall = side(x, z, turn), c = own ? -b : b - 0.25;
      g.face([[-a, y0, b], [a, y0, b], [a, y1, b], [0, yr, b], [-a, y1, b]], wall, out([0, 0, 1])); n.open(0, y, b, W, h, glass, { m: 0.15, proud: 0.05 });
      for (const t of [-1, 1]) { const q = [[t * (a + 0.12), y1 - 0.12 * u + 0.12, b + 0.1], [0, yr + 0.12, b + 0.1], [0, yr - 0.24, b + 0.1], [t * (a - 0.1), y1 + 0.1 * u - 0.24, b + 0.1]]; n.face(q, s, { flags: F.TRIM, out: [0, 0, 1] }); n.face([q[0], q[1], [0, yr + 0.12, b - 0.3], [q[0][0], q[0][1], b - 0.3]], s, { flags: F.TRIM, out: [t, 1, 0] }); g.face([[t * a, y0, b], [t * a, y0, c], [t * a, y1, c], [t * a, y1, b]], wall, out([t, 0, 0])); if (own) g.face([[t * (a + 0.1), y1 - 0.1 * u, b], [0, yr, b], [0, yr, c], [t * (a + 0.1), y1 - 0.1 * u, c]], s, { flags: F.ROOF, out: [t, 1, 0] }); } continue; }
    const a = w * 0.56 + 0.05, b = l * 0.56 + 0.06, e = 0.14, A = a + e, B = b + e, h = Math.min(0.75, a * 0.8), i = a * 0.3, c = Math.max(-b, B - h * 1.5);
    g.face([[-a, y0 - 0.5, b], [a, y0 - 0.5, b], [a, y1, b], [-a, y1, b]], s, out([0, 0, 1])); for (const t of [-1, 1]) g.face([[t * a, y0 - 0.5, b], [t * a, y0 - 0.5, -b], [t * a, y1, -b], [t * a, y1, b]], s, out([t, 0, 0]));
    g.face([[-A, y1, B], [A, y1, B], [i, y1 + h, c], [-i, y1 + h, c]], s, { flags: F.ROOF, out: [0, 1, 1] }); for (const t of [-1, 1]) g.face([[t * A, y1, B], [t * A, y1, -b], [t * i, y1 + h, -b], [t * i, y1 + h, c]], s, { flags: F.ROOF, out: [t, 1, 0] }); g.face([[-i, y1 + h, c], [i, y1 + h, c], [i, y1 + h, -b], [-i, y1 + h, -b]], s, { flags: F.ROOF, out: [0, 1, 0] });
    n.open(0, y1 - 1.45, b, Math.max(0.7, a * 2 - 0.5), 1.22, glass, { m: 0.1, proud: 0.04 });
  }
}
