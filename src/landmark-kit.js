// The modelling kit for Yale's landmarks (src/landmarks/*.js). Everything it makes goes into the city's own mesh chunks and wears
// the city's one material, so a landmark costs triangles but no draw calls, casts shadows, can be walked into and lights up at
// night like any other building.
//
//   const f = k.at(x, z, deg, y)          a frame: +x to the right and +z towards you as you face the building's front; y up from
//                                         the given ground height. deg turns it like Object3D.rotation.y (tools/plan.py prints one)
//   f.at(x, z, deg, y)                    a frame inside a frame      f.near: the same frame, for detail drawn only within 320 m
//   k.style('gothic', { wall, win... })   a style row (yale-styles.js lists the presets and fields)
// Plan shapes are rings of local [x, z] in either direction, heights are local y. `s` is always a style row.
import { doorways, F, triangulate } from './city-mesh.js';
import { styles } from './style-table.js';
import { hashOf } from './util.js';
import { PRESETS } from './yale-styles.js';

const RAD = Math.PI / 180, area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const facing = r => area(r) > 0 ? r.slice().reverse() : r; // so that every edge runs left to right as seen from outside
export const rect = (x, z, w, d) => [[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]];
export const ngon = (x, z, r, n, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (turn + (i + 0.5) * 360 / n) * RAD; return [x + Math.sin(a) * r, z + Math.cos(a) * r]; }); // turn 0: a flat side faces +z
export const chamfer = (x, z, w, d, c) => { const a = w / 2, b = d / 2; return [[x - a + c, z + b], [x + a - c, z + b], [x + a, z + b - c], [x + a, z - b + c], [x + a - c, z - b], [x - a + c, z - b], [x - a, z - b + c], [x - a, z + b - c]]; }; // a rectangle with cut corners
export function offset(ring, d) { // a ring grown by d (shrunk when negative), corners mitred
  const r = facing(ring), n = r.length;
  return r.map((p, i) => {
    const a = r[(i + n - 1) % n], b = r[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    const n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return k < 0.15 ? [p[0] + n1[0] * d, p[1] + n1[1] * d] : [p[0] + (n1[0] + n2[0]) * d / k, p[1] + (n1[1] + n2[1]) * d / k];
  });
}
// How high an arch stands above its springing, x across from its middle, r its half width, q its rise: pointed when q > r, round
// when equal, a flat Tudor arch when less. (city.js draws the same curve.)
export const headAt = (x, r, q) => {
  const t = Math.min(Math.abs(x) / r, 1); if (q <= 0) return 0; if (q < r - 1e-6) return q * (0.82 * Math.sqrt(1 - t * t) + 0.18 * (1 - t));
  const R = (r * r + q * q) / (2 * r), d = t * r + R - r; return Math.sqrt(Math.max(R * R - d * d, 0));
};

class Frame {
  constructor(k, c, s, x, y, z, small) { Object.assign(this, { k, c, s, x, y, z, small }); }
  at(x, z, deg = 0, y = 0) { const a = deg * RAD, c = Math.cos(a), s = Math.sin(a), [X, Y, Z] = this.pt([x, y, z]); return new Frame(this.k, this.c * c - this.s * s, this.s * c + this.c * s, X, Y, Z, this.small); }
  get near() { return new Frame(this.k, this.c, this.s, this.x, this.y, this.z, true); }
  get far() { return new Frame(this.k, this.c, this.s, this.x, this.y, this.z, false); }
  pt([x, y, z]) { return [this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c]; } // local -> world
  dir([x, y, z]) { return [x * this.c + z * this.s, y, -x * this.s + z * this.c]; }
  get part() { return this.k.part(this.small); }

  // A flat polygon through local points (convex, or fanned from its first point). out: a direction it should face.
  face(p, s, { flags = F.PLAIN, out = null, uv = null } = {}) {
    const P = p.map(q => this.pt(q)); let nx = 0, ny = 0, nz = 0;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
    const L = Math.hypot(nx, ny, nz); if (L < 1e-9) return; nx /= L; ny /= L; nz /= L;
    if (out) { const o = this.dir(out); if (nx * o[0] + ny * o[1] + nz * o[2] < 0) { nx = -nx; ny = -ny; nz = -nz; } }
    this.part.face(nx, ny, nz, s, flags).flat(P, uv);
  }
  // A wall from a to b (left to right as seen from outside), with the style's windows laid out along it. y1 may be [left, right] for a
  // sloping top. bays: exactly this many windows across. low: no window starts below this height. plain: none at all. foot: where storeys are counted from.
  wall(a, b, y0, y1, s, { bays = null, low = 0, plain = false, door = false, foot = y0, flags = 0 } = {}) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 1e-3) return;
    const [ta, tb] = Array.isArray(y1) ? y1 : [y1, y1], w = this.k.win(s); let n;
    if (bays) { n = bays; s = this.k.spaced(s, (L - 0.3) / bays); } else { const sp = Math.max(w.sp, w.w + 0.3); n = Math.floor((L - 1) / sp); if (n < 1 && L > w.w + 0.9) n = 1; }
    const span = n * (bays ? (L - 0.3) / bays : Math.max(w.sp, w.w + 0.3)), u0 = -(L - span) / 2, N = this.dir([-dz / L, 0, dx / L]), q = this.part, S = this.k.look(s), doors = door || flags & F.STREET;
    const v = (f, y, t) => { const P = this.pt([b[0] - dx * f, y, b[1] - dz * f]); return q.v(P[0], P[1], P[2], u0 + L * f, y - foot, t - foot, span); }; // f: 0 at b ... 1 at a
    const rise = i => { const f = ((i + 0.5) * span / n - u0) / L, P = this.pt([b[0] - dx * f, foot, b[1] - dz * f]); return this.k.ground(P[0] + N[0] * 0.6, P[2] + N[2] * 0.6) - P[1]; };
    let f0 = 0; for (const [i, d] of doors && !plain && n > 0 ? doorways(n, flags & F.STREET ? S.ground === 'glass' ? 3 : 2 : 0, S.door ?? 0, rise) : [[Infinity, 0]]) { // whole, or a piece for each height its doors stand at
      const f1 = i < n ? Math.min(1, (i * span / n - u0) / L) : 1, t0 = tb + (ta - tb) * f0, t1 = tb + (ta - tb) * f1; q.face(N[0], N[1], N[2], s, flags | (plain ? F.PLAIN : 0) | d, (ta - tb) / L, low);
      const b0 = v(f0, y0, t0), a0 = v(f1, y0, t1), a1 = v(f1, t1, t1), b1 = v(f0, t0, t0); q.facing(b0, a0, a1); q.facing(b0, a1, b1); f0 = f1;
    }
  }
  // Upright walls round a ring, with a flat roof on top. open: edges to leave out (numbered along the ring as given, or 'top'). Raised over what is
  // below it, it gets an underside too, once the landmark is finished (kit.close); under: false leaves it open.
  prism(ring, y0, y1, s, { top = true, roof = s, sides = null, under = true, ...o } = {}) {
    const r = facing(ring), n = r.length, back = r !== ring;
    for (let i = 0; i < n; i++) { const id = back ? (2 * n - 2 - i) % n : i, own = sides?.(id); if (own === false) continue; this.wall(r[i], r[(i + 1) % n], y0, y1, own?.s ?? s, { ...o, ...own }); }
    if (top) this.cap(ring, y1, roof);
    this.k.boxes.push({ f: this, ring, y0, s, under, flags: (o.flags ?? 0) & F.TRIM ? F.TRIM : F.PLAIN, R: ring.map(p => { const P = this.pt([p[0], 0, p[1]]); return [P[0], P[2]]; }), low: this.y + y0, high: this.y + y1 });
  }
  box(x, z, w, d, y0, y1, s, o) { this.prism(rect(x, z, w, d), y0, y1, s, o); } // sides: 0 front (+z), 1 right (+x), 2 back, 3 left
  cap(ring, y, s, { flags = F.ROOF | F.FLAT, up = true } = {}) { // a level surface over a ring of any shape
    const P = ring.map(p => this.pt([p[0], y, p[1]])); if (!up) this.k.unders.push([P[0][1], P]); const q = this.part.face(0, up ? 1 : -1, 0, s, flags), id = P.map(p => q.v(p[0], p[1], p[2], 0, 9, 9)), X = P.map(p => p[0]), Z = P.map(p => p[2]);
    triangulate([ring.map((_, i) => i)], X, Z, (a, b, c) => q.facing(id[a], id[b], id[c]));
  }
  // Sloping sides from one ring up to another with the same number of corners: spires, tapering stages, weatherings, splayed feet.
  loft(r0, y0, r1, y1, s, { flags = F.ROOF, top = false } = {}) {
    if (area(r0) > 0) { r0 = r0.slice().reverse(); r1 = r1.slice().reverse(); } const n = r0.length, c = r0.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n], [0, 0]);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = [[r0[i][0], y0, r0[i][1]], [r0[j][0], y0, r0[j][1]], [r1[j][0], y1, r1[j][1]], [r1[i][0], y1, r1[i][1]]].filter((v, k, a) => k === 0 || Math.hypot(v[0] - a[k - 1][0], v[1] - a[k - 1][1], v[2] - a[k - 1][2]) > 1e-4);
      if (p.length < 3) continue; const dx = r0[j][0] - r0[i][0], dz = r0[j][1] - r0[i][1]; this.face(p, s, { flags, out: Math.hypot(dx, dz) > 1e-4 ? [-dz, y1 > y0 ? 0.001 : -0.001, dx] : [r0[i][0] - c[0], 0, r0[i][1] - c[1]] }); }
    if (top) this.cap(r1, y1, s);
  }
  spire(ring, y0, y1, s, { flags = F.ROOF, at = null } = {}) { const n = ring.length, c = at ?? ring.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n], [0, 0]); this.loft(ring, y0, ring.map(() => c), y1, s, { flags }); }
  // A pitched roof on a w x d rectangle, its ridge along x. ov: overhang. ends: the style of the gable walls (false: none). hip: how
  // far the ridge stops short of each end.
  gable(x, z, w, d, y, rise, s, { ov = 0.3, ends = s, hip = 0, windows = false } = {}) {
    const a = w / 2, b = d / 2, k = rise / b, e = ov, oa = a + (hip ? e : e * 0.6), R = a - hip, yo = y - e * k, T = 0.22, rx = hip ? R : oa;
    for (const t of [-1, 1]) { this.face([[x - oa, yo, z + t * (b + e)], [x + oa, yo, z + t * (b + e)], [x + rx, y + rise, z], [x - rx, y + rise, z]], s, { flags: F.ROOF, out: [0, 1, t] });
      if (e) this.near.face([[x - oa, yo, z + t * (b + e)], [x + oa, yo, z + t * (b + e)], [x + oa, yo - T, z + t * b], [x - oa, yo - T, z + t * b]], s, { flags: F.TRIM, out: [0, 0, t] }); }
    for (const t of [-1, 1]) if (hip) {
      this.face([[x + t * oa, yo, z - b - e], [x + t * oa, yo, z + b + e], [x + t * R, y + rise, z]], s, { flags: F.ROOF, out: [t, 1, 0] });
      if (e) this.near.face([[x + t * oa, yo, z - b - e], [x + t * oa, yo, z + b + e], [x + t * a, yo - T, z + b], [x + t * a, yo - T, z - b]], s, { flags: F.TRIM, out: [t, 0, 0] });
    } else {
      if (ends !== false) { const X = x + t * a, L = [X, z + t * b], M = [X, z], Q = [X, z - t * b]; this.wall(L, M, y, [y, y + rise], ends, { plain: !windows, foot: y }); this.wall(M, Q, y, [y + rise, y], ends, { plain: !windows, foot: y }); }
      if (e) for (const q of [-1, 1]) this.near.face([[x + t * oa, yo, z + q * (b + e)], [x + t * oa, y + rise, z], [x + t * a, y + rise - T, z], [x + t * a, yo - T, z + q * (b + e)]], s, { flags: F.TRIM, out: [t, 0, 0] });
    }
  }
  // A moulding round a ring: cornice, string course, plinth. It stands `out` from the wall, from y to y + h.
  band(ring, y, h, out, s, { flags = F.TRIM, slope = 0 } = {}) {
    const r = facing(ring), o = offset(r, out), n = r.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r[i], b = r[j], A = o[i], B = o[j]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-3) continue; const nx = -(b[1] - a[1]), nz = b[0] - a[0];
      this.face([[A[0], y, A[1]], [B[0], y, B[1]], [B[0], y + h, B[1]], [A[0], y + h, A[1]]], s, { flags, out: [nx, 0, nz] }); this.face([[A[0], y + h, A[1]], [B[0], y + h, B[1]], [b[0], y + h + slope, b[1]], [a[0], y + h + slope, a[1]]], s, { flags, out: [0, 1, 0] });
      this.face([[A[0], y, A[1]], [B[0], y, B[1]], [b[0], y, b[1]], [a[0], y, a[1]]], s, { flags, out: [0, -1, 0] }); }
  }
  // A parapet standing on the edge of a flat roof at y: h high, th thick; crenel: battlements every so many metres.
  parapet(ring, y, h, s, { th = 0.35, crenel = 0, merlon = 0.6 } = {}) {
    const r = facing(ring), q = offset(r, -th), n = r.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = r[i], b = r[j], A = q[i], B = q[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      this.wall(a, b, y, y + h, s, { plain: true }); this.wall([B[0], B[1]], [A[0], A[1]], y, y + h, s, { plain: true }); this.face([[a[0], y + h, a[1]], [b[0], y + h, b[1]], [B[0], y + h, B[1]], [A[0], y + h, A[1]]], s, { flags: F.TRIM, out: [0, 1, 0] });
      if (crenel && L > crenel * 0.7) { const m = Math.max(1, Math.round(L / crenel)), st = L / m; for (let e = 0; e < m; e++) { const c = (e + 0.5) * st, mx = a[0] + dx * c + dz * th / 2, mz = a[1] + dz * c - dx * th / 2; this.at(mx, mz, -Math.atan2(dz, dx) / RAD).box(0, 0, st * 0.56, th, y + h, y + h + merlon, s, { plain: true, roof: s }); } } }
  }
  // A surface of revolution about (x, z): profile = [[radius, y]...] from the bottom up. n: sides. soft: rounded profile (domes), else
  // crisp mouldings. from, to: degrees (0 = +z, 90 = +x).
  lathe(x, z, profile, s, { n = 18, soft = false, flags = F.PLAIN, from = 0, to = 360 } = {}) {
    const q = this.part, m = profile.length, nr = i => { const [r0, y0] = profile[i], [r1, y1] = profile[i + 1], L = Math.hypot(r1 - r0, y1 - y0) || 1; return [(y1 - y0) / L, (r0 - r1) / L]; };
    const N = []; for (let i = 0; i + 1 < m; i++) N.push(nr(i)); const ring = (i, k) => { // the vertices of ring i, lit for segment k
      const [r, y] = profile[i]; let e = N[k]; if (soft) { const a = N[Math.max(0, i - 1)], b = N[Math.min(m - 2, i)], L = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; e = [(a[0] + b[0]) / L, (a[1] + b[1]) / L]; }
      const id = []; for (let j = 0; j <= n; j++) { const a = (from + (to - from) * j / n) * RAD, sa = Math.sin(a), ca = Math.cos(a), P = this.pt([x + sa * r, y, z + ca * r]), D = this.dir([sa * e[0], e[1], ca * e[0]]); q.face(D[0], D[1], D[2], s, flags | F.ROUND); id.push(q.v(P[0], P[1], P[2], -a * Math.max(r, 0.01), y, 99, 0)); } return id; };
    for (let k = 0; k + 1 < m; k++) { const a = ring(k, k), b = ring(k + 1, k), flat0 = profile[k][0] < 1e-4, flat1 = profile[k + 1][0] < 1e-4; for (let j = 0; j < n; j++) { if (!flat0) q.tri(a[j], a[j + 1], b[j + 1]); if (!flat1) q.tri(a[j], b[j + 1], b[j]); } }
  }
  cyl(x, z, r, y0, y1, s, { cap = true, ...o } = {}) { this.lathe(x, z, cap ? [[r, y0], [r, y1], [0, y1]] : [[r, y0], [r, y1]], s, o); }
  dome(x, z, r, y, h, s, { n = 24, m = 7, flags = F.ROOF, ...o } = {}) { this.lathe(x, z, Array.from({ length: m + 1 }, (_, i) => { const a = i / m * Math.PI / 2; return [i === m ? 0 : r * Math.cos(a), y + h * Math.sin(a)]; }), s, { n, soft: true, flags, ...o }); }
  ball(x, z, y, r, s, { n = 10, m = 6, ...o } = {}) { this.lathe(x, z, Array.from({ length: m + 1 }, (_, i) => { const a = (i / m - 0.5) * Math.PI; return [i % m ? r * Math.cos(a) : 0, y + r * Math.sin(a)]; }), s, { n, soft: true, ...o }); }
  // A curved sheet through a grid of local points, rows x columns, lit smoothly. out: the side it faces; both: drawn from below too.
  sheet(rows, s, { flags = F.ROOF | F.ROUND, out = [0, 1, 0], both = false } = {}) {
    const R = rows.length, C = rows[0].length, W = rows.map(r => r.map(p => this.pt(p))), o = this.dir(out);
    for (const sg of both ? [1, -1] : [1]) { const q = this.part, id = [];
      for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = W[Math.max(0, i - 1)][j], b = W[Math.min(R - 1, i + 1)][j], c = W[i][Math.max(0, j - 1)], d = W[i][Math.min(C - 1, j + 1)], u = b.map((v, k) => v - a[k]), v = d.map((w, k) => w - c[k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const L = (Math.hypot(...n) || 1) * (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0 ? -1 : 1) * sg; n = n.map(w => w / L); q.face(n[0], n[1], n[2], s, flags); id.push(q.v(...W[i][j], 0, 9, 9)); }
      for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) { const a = i * C + j, k = [a, a + 1, a + C + 1, a + C].map(v => id[v]), N = [0, 1, 2].map(m => q.N[k[0] * 4 + m] + q.N[k[2] * 4 + m]), L = Math.hypot(...N) || 1; q.face(N[0] / L, N[1] / L, N[2] / L, s, flags); q.facing(k[0], k[1], k[2]); q.facing(k[0], k[2], k[3]); } }
  }

  // One opening on a wall, drawn by the shader after the style's win.type: tracery (great Gothic windows), lancet, tudor, arched, sash,
  // punched, curtain_wall, louvre, rose, clock, door. (x, z) is the middle of its foot on the wall, y its sill; turn: the way it faces (0 = +z,
  // 90 = +x). rise: how much of h is the arched head (0 square, w/2 round, more pointed, less Tudor). m: stone surround. proud: how far it stands out.
  open(x, y, z, w, h, s, { turn = 0, rise = 0, m = 0.2, proud = 0.06 } = {}) {
    const f = this.at(x, z, turn, y), r = w / 2, R = r + m, yc = h - rise, Q = rise ? rise + (rise >= r ? m * 1.15 : m) : 0, type = this.k.win(s).type, wheel = type === 'clock' || type === 'rose', P = wheel ? [] : [[-R, -m], [R, -m]], n = rise ? 7 : 1;
    if (wheel) for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * Math.PI; P.push([Math.cos(a) * R, r + Math.sin(a) * R]); } // a full circle, h = w across
    else if (rise) for (let i = 0; i <= n * 2; i++) { const t = R * Math.sin((0.5 - i / (2 * n)) * Math.PI); P.push([t, yc + headAt(t, R, Q)]); } else P.push([R, h + m], [-R, h + m]);
    const N = f.dir([0, 0, 1]), put = (q, L) => { q.face(N[0], N[1], N[2], s, F.ONE, rise, 0); q.flat(L.map(p => f.pt([p[0], p[1], proud])), L.map(p => [-p[0], p[1], h, w])); };
    if (type === 'clock') { // openwork: from afar two rings; near by, numerals and hands you can see through (city.js cuts them out)
      for (const [a, b] of [[0.93, 1], [0.62, 0.68]]) for (let i = 0; i < P.length; i++) { const at = (p, t) => [p[0] * t, r + (p[1] - r) * t], p = P[i], q = P[(i + 1) % P.length]; put(f.part, [at(p, a), at(q, a), at(q, b), at(p, b)]); }
      return put(f.near.part, P);
    }
    put(f.part, P);
    if (proud > 0.09) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; f.near.face([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], proud], [a[0], a[1], proud]], s, { flags: F.TRIM, out: [b[1] - a[1], a[0] - b[0], 0] }); }
  }
  // A wall with n real arched openings you can walk through or look into: arcades, gates, loggias, porches. a to b left to right from
  // outside; w: opening width; spring: height the arches start at; depth: how thick the wall is. back: draw its other side too.
  arches(a, b, y0, y1, s, { n = 1, w = 2, spring = 2.4, rise = w / 2, depth = 0.6, back = true, trim = s, windows = false } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = this.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD), st = L / n, r = w / 2, C = 8, H = x => y0 + spring + headAt(x, r, rise);
    const cut = []; for (let i = 0; i < n; i++) { const c = -L / 2 + (i + 0.5) * st; cut.push([i ? c - st + r : -L / 2, c - r, null]); for (let j = 0; j < C; j++) { const p = r * Math.sin((j / C - 0.5) * Math.PI), q = r * Math.sin(((j + 1) / C - 0.5) * Math.PI); cut.push([c + p, c + q, [H(p), H(q)]]); } } cut.push([L / 2 - st / 2 + r, L / 2, null]);
    for (const [x0, x1, y] of cut) { if (x1 - x0 < 1e-3) continue; const [l0, r0] = y ?? [y0, y0], o = { flags: F.PLAIN };
      f.face([[x0, l0, 0], [x1, r0, 0], [x1, y1, 0], [x0, y1, 0]], s, { ...o, out: [0, 0, 1] }); if (back) f.face([[x0, l0, -depth], [x1, r0, -depth], [x1, y1, -depth], [x0, y1, -depth]], s, { ...o, out: [0, 0, -1] });
      if (y) f.face([[x0, l0, 0], [x1, r0, 0], [x1, r0, -depth], [x0, l0, -depth]], trim, { ...o, out: [0, -1, 0] }); }
    for (let i = 0; i < n; i++) { const c = -L / 2 + (i + 0.5) * st; for (const t of [-1, 1]) f.face([[c + t * r, y0, 0], [c + t * r, y0, -depth], [c + t * r, y0 + spring, -depth], [c + t * r, y0 + spring, 0]], trim, { flags: F.PLAIN, out: [-t, 0, 0] }); }
  }
  // Stairs down towards +z from (x, z): n steps, y = 0 at their foot.
  steps(x, z, w, n, s, { rise = 0.16, run = 0.32 } = {}) { for (let i = 0; i < n; i++) { const y = (n - i) * rise; this.box(x, z + (i + 0.5) * run, w, run, 0, y, s, { plain: true, roof: s, sides: j => j === 2 ? false : null }); } }
  // A buttress against a wall that faces +z at z: w wide, from y0 up. steps: [[y, d]...], how deep it stands (d) up to each height y; the
  // ledges between slope back. Left out: three equal stages from d deep to nothing at y1.
  buttress(x, z, y0, y1, w, d, s, { steps = [0, 1, 2].map(i => [y0 + (y1 - y0) * (i + 1) / 3, d * (1 - i * 0.31)]) } = {}) {
    let a = y0; steps.forEach(([c, D], i) => { const E = steps[i + 1]?.[1] ?? 0.02, b = c - Math.min((c - a) * 0.4, (D - E) * 1.6);
      this.box(x, z + D / 2, w, D, a, b, s, { plain: true, top: false, sides: j => j === 2 ? false : null }); this.face([[x - w / 2, b, z + D], [x + w / 2, b, z + D], [x + w / 2, c, z + E], [x - w / 2, c, z + E]], s, { flags: F.TRIM, out: [0, 1, 1] });
      for (const t of [-1, 1]) this.face([[x + t * w / 2, b, z], [x + t * w / 2, b, z + D], [x + t * w / 2, c, z + E], [x + t * w / 2, c, z]], s, { out: [t, 0, 0] }); a = c; });
  }
  // A Gothic pinnacle: a square shaft w wide with a tall pyramid, h in all.
  pinnacle(x, z, y, w, h, s, { shaft = 0.42 } = {}) { const r = rect(x, z, w, w), a = y + h * shaft; this.prism(r, y, a, s, { plain: true, top: false }); this.band(r, a - w * 0.18, w * 0.18, w * 0.12, s); this.spire(offset(r, w * 0.04), a, y + h, s, { flags: F.TRIM }); }
  // A classical column with base and capital; order: 'tuscan', 'ionic', 'corinthian'.
  column(x, z, y0, y1, r, s, { n = 14, order = 'ionic', plinth = true } = {}) {
    const H = y1 - y0, c = order === 'corinthian' ? r * 2.2 : r * 0.9, b = r * 0.5; this.lathe(x, z, [[r * 1.32, y0 + b * 0.5], [r * 1.32, y0 + b], [r * 1.02, y0 + b * 1.7], [r, y0 + H * 0.33], [r * 0.86, y1 - c - r * 0.3], [r * 0.95, y1 - c], [r * (order === 'corinthian' ? 1.32 : 1.2), y1 - r * 0.3]], s, { n, flags: F.TRIM });
    if (plinth) this.box(x, z, r * 2.8, r * 2.8, y0, y0 + b * 0.5, s, { flags: F.TRIM }); this.box(x, z, r * 2.6, r * (order === 'ionic' ? 2.2 : 2.6), y1 - r * 0.3, y1, s, { flags: F.TRIM });
    if (order === 'ionic') for (const t of [-1, 1]) this.at(x + t * r * 1.05, z, 0).box(0, 0, r * 0.62, r * 2.3, y1 - r * 0.95, y1 - r * 0.3, s, { flags: F.TRIM });
  }

  light(x, y, z, r = 14, reach = 10, amount = 0.6) { const P = this.pt([x, y, z]); this.k.lights.push([P[0], P[1], P[2], r, reach, amount]); } // a floodlight at night: r metres round, reaching this high
  pave(ring, col = '#d9cdb8', joints = null) { this.k.paves.push({ r: ring.map(p => { const P = this.pt([p[0], 0, p[1]]); return [P[0], P[2]]; }), ...(joints === 'tar' ? { col: null, tar: col } : { col }), joints, deg: -Math.atan2(this.dir([1, 0, 0])[2], this.dir([1, 0, 0])[0]) * 180 / Math.PI }); } // joints: 'pavers' or 'slabs', drawn underfoot; 'road': a coloured band painted on the asphalt; 'tar': the mapped walks inside the ring take this colour, nothing else there changes (col null: tools/place.mjs leaves the trees); paving on the ground (no grass); col null: only keep the grass away
}

// parts: { mass(x, z), small(x, z) } of city-mesh.js; ground(x, z): height of the land; find(id): a building's record
export function landmarkKit({ parts, ground, find }) {
  const defs = [], cache = new Map(), frames = [], boxes = [], unders = []; let home = [0, 0];
  const k = {
    lights: [], paves: [], murals: [], boxes, unders, frames, ground, find, F,
    part: small => small ? parts.small(...home) : parts.mass(...home),
    home(x, z) { home = [x, z]; }, // the chunk everything made next goes to
    at(x, z, deg = 0, y = ground(x, z)) { const a = deg * RAD; frames.push({ x, y, z, deg }); return new Frame(k, Math.cos(a), Math.sin(a), x, y, z, false); },
    style(base, over = {}) {
      const S = { ...(typeof base === 'string' ? PRESETS[base] : base), ...over }; S.win = { type: 'none', w: 1, h: 1.6, sp: 3, sill: 0.9, ...(typeof base === 'string' ? PRESETS[base].win : base.win), ...over.win };
      const key = JSON.stringify(S); let i = cache.get(key); if (i === undefined) { cache.set(key, i = styles.add(S, hashOf(key))); defs[i] = S; } return i;
    },
    // Steps up to doors that stand above the land: [[x, z, the way they face, the threshold's height, how far it is off the land] ...]
    stoops(s, rows) { for (const [x, z, turn, y, h] of rows) { const n = Math.max(1, Math.round(h / 0.16) - 1), g = k.at(x, z, turn, y - h).near; k.home(x, z); g.box(0, 0.35, 1.9, 0.7, -0.6, h, s, { plain: true, roof: s, sides: j => j === 2 ? false : null }); g.at(0, 0.7).steps(0, 0, 1.9, n, s, { rise: h / (n + 1) }); } },
    // The end of a landmark: a coping, sill or canopy that reaches out over what it rests on would show the sky through itself from below. What stands on another box needs nothing.
    close() {
      const inside = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const a = R[i], b = R[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const all = boxes.splice(0), S = 6, squares = new Map(), each = (b, fn) => { for (let i = Math.floor(b.x0 / S); i <= Math.floor(b.x1 / S); i++) for (let j = Math.floor(b.z0 / S); j <= Math.floor(b.z1 / S); j++) fn(i * 4096 + j); };
      const at = (y, x, z) => (y * 65536 + Math.round(x * 4) + 32768) * 65536 + Math.round(z * 4) + 32768, closed = new Set(); for (const [y, P] of unders.splice(0)) for (const p of P) closed.add(at(Math.round(y * 20), p[0], p[2])); // the landmark closed these itself
      const has = b => { const y = Math.round(b.low * 20), [x, z] = b.R[0]; return closed.has(at(y, x, z)) || closed.has(at(y - 1, x, z)) || closed.has(at(y + 1, x, z)); };
      for (const b of all) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of b.R) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } b.x0 = x0; b.x1 = x1; b.z0 = z0; b.z1 = z1; each(b, k => { const l = squares.get(k); if (l) l.push(b); else squares.set(k, [b]); }); }
      for (const b of all) {
        const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, n = b.R.length; if (!b.under || b.high - b.low < 1e-3 || b.low - ground(cx, cz) < 1.7 || has(b)) continue;
        const rests = (x, z) => { const L = Math.hypot(cx - x, cz - z) || 1; x += (cx - x) / L * 0.04; z += (cz - z) / L * 0.04; for (const q of squares.get(Math.floor(x / S) * 4096 + Math.floor(z / S)) ?? []) if (q !== b && q.low < b.low - 0.01 && q.high > b.low - 0.03 && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && inside(q.R, x, z)) return true; return false; };
        if (!b.R.every((p, i) => { const q = b.R[(i + 1) % n]; return rests(p[0], p[1]) && rests((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); })) b.f.cap(b.ring, b.y0, b.s, { flags: b.flags, up: false });
      }
      unders.length = 0;
    },
    win: s => defs[s].win, look: s => defs[s],
    spaced(s, sp) { sp = Math.round(sp * 200) / 200; return Math.abs(sp - defs[s].win.sp) < 1e-3 ? s : k.style(defs[s], { win: { ...defs[s].win, sp } }); },
  };
  return k;
}
