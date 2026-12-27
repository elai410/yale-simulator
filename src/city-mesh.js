// The measured city turned into triangles: every roof as the 2023 laser scan found it (tools/build_city.py), a wall under each roof
// edge, windows laid out along whole facades, eaves, parapets, battlements, dormers, chimneys, and the gateways that lead
// through buildings into the college courtyards. Plain arithmetic on typed arrays (no three.js), so it can also run in a worker.
//
// A vertex is 32 bytes (the shader is in city.js):
//   P position (m)     N normal     W [u along the facade, v above the building's ground, wall top above it, windowed span] cm
//   S [style row, flags]            T [slope of the wall's top edge x1000, lowest v where a window may start (cm)]

// ONE: the face is a single opening (landmark-kit.js open). ROUND: a curved surface, u is the way round it. GLOW: shines at night.
// A wall with doors (DOOR) has four more bits above these: how high over the building's ground its doorstep is, in quarter metres from -2 (city.js).
// PANE: clear glass you look through (a landmark's small parts only): u along it, v up, span: how wide one pane is.
export const F = { ROOF: 1, DORMER: 2, PLAIN: 4, STREET: 8, TRIM: 16, DOOR: 32, FLAT: 64, TUNNEL: 128, CHIMNEY: 256, ONE: 512, ROUND: 1024, GLOW: 2048, PANE: 4 | 128 | 2048 };
const MASS = 400, PART = 250; // chunk sizes (m): the massing, always drawn; small parts, drawn near
const FASCIA = 0.3, COPING = 0.32, SHARED = 0.03;
const NOWALL = F.PLAIN | F.DORMER | F.ONE | F.ROOF | F.TRIM; // faces with one of these are not laid out with windows
// The doors in a wall of n bays: which bays have one (the shader's rule, city.js), and the flags that put each on the ground in front of it. The street may climb along a
// house that has one ground floor. shop: 2 shop fronts, 3 a glazed ground floor, else 0; kind: a style's door; rise(bay): the ground's height there over the wall's foot, null where no door can be. -> [[up to which bay, flags]...]
export function doorways(n, shop, kind, rise) {
  const per = shop === 3 ? 9 : shop ? 3 : 7, mid = n >> 1, one = shop ? n < 4 : kind < 2 || n < 10, out = []; let was = -1;
  for (let b = one ? mid : mid % per; b < n; b += one ? n : per) {
    const h = rise(b), f = h === null ? 0 : F.DOOR | Math.max(0, Math.min(15, Math.ceil((h - 0.06) * 4) + 8)) << 12, l = out.at(-1);
    if (!l || l[1] !== f) { if (l) l[0] = Math.ceil((was + b + 1) / 2); out.push([Infinity, f]); } was = b;
  }
  return out;
}
export const walled = S => { for (let i = 1; i < S.length; i += 2) if (!(S[i] & NOWALL)) return true; return false; }; // are there windowed walls among these vertices?

// ---- the packed file -> corners, cells and edges, all in flat arrays
export function decodeCity({ meta, A: t }, marks = []) { // marks: the landmarks, for the corners they put right (moved)
  const nm = t.mp.length, np = t.px.length, nc = t.cy.length, nk = t.own.length, ne = t.ri.length, nr = t.rl.length;
  const X = new Float32Array(nc), Y = new Float32Array(nc), Z = new Float32Array(nc), PT = new Uint32Array(nc);
  const modelCell = new Uint32Array(nm + 1), modelEdge = new Uint32Array(nm + 1), modelFeat = [];
  let x = 0, z = 0, p = 0, c = 0; const c0 = new Uint32Array(nm + 1);
  for (let m = 0; m < nm; m++) {
    let y = 0; c0[m] = c;
    for (let i = 0; i < t.mp[m]; i++, p++) { x += t.px[p]; z += t.pz[p]; for (let h = 0; h < t.ph[p]; h++, c++) { y += t.cy[c]; X[c] = x / meta.xy; Z[c] = z / meta.xy; Y[c] = y / meta.yu; PT[c] = p; } }
    modelCell[m + 1] = modelCell[m] + t.mc[m];
  }
  c0[nm] = c;
  for (const [x, z, u, v] of marks.flatMap(m => m.moved ?? [])) for (let i = 0; i < nc; i++) if (Math.abs(X[i] - x) < 0.12 && Math.abs(Z[i] - z) < 0.12) { X[i] = u; Z[i] = v; }
  const own = new Int32Array(nk), cellRing = new Uint32Array(nk + 1), ringEdge = new Uint32Array(nr + 1);
  const EA = new Uint32Array(ne), EB = new Uint32Array(ne), EC = new Uint32Array(ne); // edge: from corner, to corner, cell
  let o = 0, r = 0, e = 0;
  for (let m = 0; m < nm; m++) {
    let hi = 0;
    for (let k = modelCell[m]; k < modelCell[m + 1]; k++) {
      own[k] = o += t.own[k];
      for (let q = 0; q < t.rn[k]; q++, r++) {
        const n = t.rl[r], e0 = e;
        for (let i = 0; i < n; i++, e++) { const v = hi + t.ri[e]; if (v >= hi) hi = v + 1; EA[e] = c0[m] + v; EC[e] = k; }
        for (let i = 0; i < n; i++) EB[e0 + i] = EA[e0 + (i + 1) % n];
        ringEdge[r + 1] = e;
      }
      cellRing[k + 1] = r;
    }
    modelEdge[m + 1] = e;
  }
  // dormers, chimneys, roof-top boxes
  const nf = t.fk.length, feats = new Float32Array(nf * 9), fown = new Int32Array(nf); // x, z, axis x, axis z, half length, half width, base, eave, ridge
  let fo = 0, fx = 0, fz = 0; const fu = meta.fu;
  for (let i = 0; i < nf; i++) { fown[i] = fo += t.fo[i]; fx += t.fx[i]; fz += t.fz[i]; const a = t.fa[i] / 128 * Math.PI, b = t.f0[i] / fu, y1 = b + t.f1[i] / fu; feats.set([fx / fu, fz / fu, Math.cos(a), Math.sin(a), t.fl[i] / fu, t.fw[i] / fu, b, y1, y1 + t.fr[i] / fu], i * 9); }
  return { nm, np, nc, nk, ne, X, Y, Z, PT, own, modelCell, modelEdge, cellRing, ringEdge, EA, EB, EC, fk: t.fk, feats, fown };
}

// ---- growing vertex and index arrays of one chunk
const LANES = [['P', 3], ['N', 4], ['W', 4], ['S', 2], ['T', 2]]; // array, numbers per vertex
export class Part {
  constructor() { this.n = 0; this.m = 0; this.cap = 1024; this.P = new Float32Array(3072); this.N = new Int8Array(4096); this.W = new Int16Array(4096); this.S = new Uint16Array(2048); this.T = new Int16Array(2048); this.I = new Uint32Array(3072); this.s = this.f = this.sl = this.lo = this.nx = this.ny = this.nz = 0; }
  face(nx, ny, nz, style, flags, slope = 0, low = 0) { this.nx = Math.round(nx * 127); this.ny = Math.round(ny * 127); this.nz = Math.round(nz * 127); this.s = style; this.f = flags; this.sl = Math.max(-32000, Math.min(32000, Math.round(slope * 1000))); this.lo = Math.max(-32000, Math.min(32000, Math.round(low * 100))); return this; }
  room(n) { if (n <= this.cap) return; this.cap = n; for (const [k, w] of LANES) { const b = new this[k].constructor(n * w); b.set(this[k].subarray(0, this.n * w)); this[k] = b; } } // for n vertices in all
  v(x, y, z, u = 0, v = 0, top = 0, span = 0) {
    const i = this.n++; if (i >= this.cap) this.room(this.cap * 2);
    let j = i * 3; this.P[j] = x; this.P[j + 1] = y; this.P[j + 2] = z; j = i * 4; this.N[j] = this.nx; this.N[j + 1] = this.ny; this.N[j + 2] = this.nz;
    this.W[j] = u * 100; this.W[j + 1] = v * 100; this.W[j + 2] = top * 100; this.W[j + 3] = span * 100; j = i * 2; this.S[j] = this.s; this.S[j + 1] = this.f; this.T[j] = this.sl; this.T[j + 1] = this.lo;
    return i;
  }
  // hands its windowed walls over to other parts, to(x, z), and closes the gaps they leave
  giveWalls(to) {
    let m = 0, n = 0, q = null; const { P, N, W, S, T, I } = this, at = new Int32Array(this.n).fill(-1), id = new Int32Array(this.n), went = new Array(this.n).fill(null); // id: a corner's new number, in the part it went to
    const sent = v => {
      if (went[v] === q) return id[v]; went[v] = q; const i = id[v] = q.v(0, 0, 0);
      let a = i * 3, b = v * 3; q.P[a] = P[b]; q.P[a + 1] = P[b + 1]; q.P[a + 2] = P[b + 2]; a = i * 4; b = v * 4; for (let k = 0; k < 4; k++) { q.N[a + k] = N[b + k]; q.W[a + k] = W[b + k]; }
      a = i * 2; b = v * 2; q.S[a] = S[b]; q.S[a + 1] = S[b + 1]; q.T[a] = T[b]; q.T[a + 1] = T[b + 1]; return i;
    };
    for (let i = 0; i < this.m; i += 3) {
      const a = I[i], b = I[i + 1], c = I[i + 2]; if (S[a * 2 + 1] & NOWALL) { I[m++] = a; I[m++] = b; I[m++] = c; continue; }
      q = to(P[a * 3], P[a * 3 + 2]); q.tri(sent(a), sent(b), sent(c));
    }
    for (let i = 0; i < m; i++) at[this.I[i]] = 0;
    for (let v = 0; v < this.n; v++) if (!at[v]) { for (const [k, w] of LANES) this[k].copyWithin(n * w, v * w, v * w + w); at[v] = n++; }
    for (let i = 0; i < m; i++) this.I[i] = at[this.I[i]];
    this.m = m; this.n = n;
  }
  tri(a, b, c) { if (this.m + 3 > this.I.length) { const q = new Uint32Array(this.I.length * 2); q.set(this.I); this.I = q; } this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  facing(a, b, c) { // a triangle turned to face the current normal
    const P = this.P, i = a * 3, j = b * 3, k = c * 3, ux = P[j] - P[i], uy = P[j + 1] - P[i + 1], uz = P[j + 2] - P[i + 2], vx = P[k] - P[i], vy = P[k + 1] - P[i + 1], vz = P[k + 2] - P[i + 2];
    (uy * vz - uz * vy) * this.nx + (uz * vx - ux * vz) * this.ny + (ux * vy - uy * vx) * this.nz < 0 ? this.tri(a, c, b) : this.tri(a, b, c);
  }
  // four points round a flat face, turned so that it faces its normal
  flat(p, uv = null) {
    const [a, b, c] = p, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const d = (uy * vz - uz * vy) * this.nx + (uz * vx - ux * vz) * this.ny + (ux * vy - uy * vx) * this.nz, q = p.map((s, i) => uv ? this.v(s[0], s[1], s[2], ...uv[i]) : this.v(s[0], s[1], s[2]));
    for (let i = 2; i < q.length; i++) d < 0 ? this.tri(q[0], q[i], q[i - 1]) : this.tri(q[0], q[i - 1], q[i]);
  }
}

// ---- polygons with holes -> triangles (ear clipping, holes joined on by a bridge). R: rings of corner ids, X, Z: their places.
const turn = (X, Z, a, b, c) => (X[b] - X[a]) * (Z[c] - Z[a]) - (X[c] - X[a]) * (Z[b] - Z[a]);
const ringArea = (r, X, Z) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += X[r[j]] * Z[r[i]] - X[r[i]] * Z[r[j]]; return s; };
export function triangulate(R, X, Z, emit) {
  if (R.length > 1) { let k = 0; for (let i = 1; i < R.length; i++) if (Math.abs(ringArea(R[i], X, Z)) > Math.abs(ringArea(R[k], X, Z))) k = i; if (k) R = [R[k], ...R.filter((_, i) => i !== k)]; } // the outline is the largest ring
  let P = ringArea(R[0], X, Z) < 0 ? R[0].slice().reverse() : R[0];
  if (R.length > 1) {
    const holes = R.slice(1).filter(h => h.length > 2).map(h => { h = ringArea(h, X, Z) > 0 ? h.slice().reverse() : h; let k = 0; for (let i = 1; i < h.length; i++) if (X[h[i]] > X[h[k]]) k = i; return { h, k, x: X[h[k]] }; }).sort((a, b) => b.x - a.x);
    for (const { h, k } of holes) { // from the hole's rightmost corner straight right to the outline, then to a corner it can see
      const touch = P.findIndex(q => h.some(c => c === q || (X[c] === X[q] && Z[c] === Z[q]))); // it touches the outline: join them there
      if (touch >= 0) { const q = P[touch], j = h.findIndex(c => c === q || (X[c] === X[q] && Z[c] === Z[q])); P = [...P.slice(0, touch + 1), ...h.slice(j + 1), ...h.slice(0, j + 1), ...P.slice(touch + 1)]; continue; }
      const m = h[k], mx = X[m], mz = Z[m]; let bx = Infinity, at = -1;
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length], za = Z[a], zb = Z[b];
        if (za === zb || Math.min(za, zb) > mz || Math.max(za, zb) < mz) continue;
        const x = X[a] + (mz - za) / (zb - za) * (X[b] - X[a]);
        if (x >= mx - 1e-6 && x < bx) { bx = x; at = X[a] > X[b] ? i : (i + 1) % P.length; }
      }
      if (at < 0) continue;
      const open = i => { const a = P[i ? i - 1 : P.length - 1], q = P[i], b = P[(i + 1) % P.length], l = turn(X, Z, a, q, m), r = turn(X, Z, q, b, m); return turn(X, Z, a, q, b) >= 0 ? l >= 0 && r >= 0 : l > 0 || r > 0; }; // (a corner bridges touch is there more than once: does this one's angle open towards the hole?)
      const v = P[at]; if (!open(at)) { const i = P.findIndex((q, i) => X[q] === X[v] && Z[q] === Z[v] && open(i)); if (i >= 0) at = i; } let best = at, bt = Infinity; // any corner inside the triangle (hole corner, hit, outline corner) hides that one: take the flattest
      if (Z[v] !== mz) for (let i = 0; i < P.length; i++) {
        const q = P[i]; if ((X[q] === X[v] && Z[q] === Z[v]) || X[q] < mx) continue;
        const c0 = (bx - mx) * (Z[q] - mz), c1 = (X[v] - bx) * (Z[q] - mz) - (Z[v] - mz) * (X[q] - bx), c2 = (mx - X[v]) * (Z[q] - Z[v]) - (mz - Z[v]) * (X[q] - X[v]);
        if ((c0 >= 0 && c1 >= 0 && c2 >= 0) || (c0 <= 0 && c1 <= 0 && c2 <= 0)) { const tan = Math.abs(Z[q] - mz) / Math.max(1e-6, X[q] - mx); if (tan < bt && open(i)) { bt = tan; best = i; } }
      }
      P = [...P.slice(0, best + 1), ...h.slice(k), ...h.slice(0, k + 1), ...P.slice(best)];
    }
  }
  const n = P.length; if (n < 3) return;
  if (n === 3) return emit(P[0], P[1], P[2]);
  if (n === 4 && turn(X, Z, P[0], P[1], P[2]) > 0 && turn(X, Z, P[0], P[2], P[3]) > 0 && turn(X, Z, P[1], P[2], P[3]) > 0 && turn(X, Z, P[1], P[3], P[0]) > 0) { emit(P[0], P[1], P[2]); return emit(P[0], P[2], P[3]); }
  const nx = new Int32Array(n), pv = new Int32Array(n); for (let i = 0; i < n; i++) { nx[i] = (i + 1) % n; pv[i] = (i + n - 1) % n; }
  let left = n, i = 0, idle = 0, loose = 0;
  while (left > 3) {
    const a = P[pv[i]], b = P[i], c = P[nx[i]], w = turn(X, Z, a, b, c); let ear = w > 1e-7;
    if (Math.abs(w) <= 1e-7 && loose < 2) { nx[pv[i]] = nx[i]; pv[nx[i]] = pv[i]; left--; i = pv[i]; idle = 0; continue; } // nothing there: a corner on a straight line
    if (ear && loose < 1) for (let j = nx[nx[i]]; j !== pv[i]; j = nx[j]) {
      const q = P[j]; if ((X[q] === X[a] && Z[q] === Z[a]) || (X[q] === X[b] && Z[q] === Z[b]) || (X[q] === X[c] && Z[q] === Z[c])) continue;
      if (turn(X, Z, a, b, q) >= 0 && turn(X, Z, b, c, q) >= 0 && turn(X, Z, c, a, q) >= 0) { ear = false; break; }
    }
    if (ear) { emit(a, b, c); nx[pv[i]] = nx[i]; pv[nx[i]] = pv[i]; left--; i = nx[i]; idle = 0; loose = 0; } else { i = nx[i]; if (++idle > left) { if (++loose > 2) return; idle = 0; } }
  }
  emit(P[pv[i]], P[i], P[nx[i]]);
}

// ---- the chunks of one piece of work. The walls, and each thread's landmarks, are built into parts of their own and joined at the end.
export class Parts {
  map = new Map();
  finder(size, name) { // (what is asked for next is nearly always the same chunk)
    let li = NaN, lj = NaN, c = null;
    return (x, z) => { const i = Math.floor(x / size), j = Math.floor(z / size); if (i === li && j === lj) return c; li = i; lj = j; const k = `${name}${i},${j}`; c = this.map.get(k); if (!c) this.map.set(k, c = new Part()); return c; };
  }
  mass = this.finder(MASS, 'm');
  small = this.finder(PART, 'p');
  settle() { for (const [k, c] of [...this.map]) if (k[0] === 'p' && walled(c.S.subarray(0, c.n * 2))) c.giveWalls(this.mass); return this; } // (a landmark's: the small parts' shader has no windows to lay out, city.js)
  // as plain arrays, to hand from thread to thread: { key, n, m (vertices, indices), box, P, N, W, S, T, I } (the arrays may be longer than what is in them)
  pack() { return [...this.map].filter(([, c]) => c.m).map(([key, { n, m, P, N, W, S, T, I }]) => ({ key, n, m, box: boxOf(P, n), P, N, W, S, T, I })); }
}
function boxOf(P, n) { // [lowest x, y, z, highest x, y, z]
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let j = 0; j < n * 3; j += 3) { const x = P[j], y = P[j + 1], z = P[j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return [x0, y0, z0, x1, y1, z1];
}
const ARRAYS = ['P', 'N', 'W', 'S', 'T', 'I'];
export const chunkBuffers = list => list.flatMap(c => ARRAYS.map(k => c[k].buffer)); // of pack() or join(): what to hand over to another thread
// The same chunk of several pieces of work becomes one, in the order of the list. -> what city.js draws: { part (small, drawn near), walled, box, P, N, W, S, T, I }
export function join(packs) {
  const by = new Map(); for (const c of packs.flat()) by.has(c.key) ? by.get(c.key).push(c) : by.set(c.key, [c]);
  return [...by].map(([key, list]) => {
    let n = 0, m = 0; for (const c of list) { n += c.n; m += c.m; }
    const I = n < 65536 ? new Uint16Array(m) : new Uint32Array(m), out = { part: key[0] === 'p', walled: false, box: list[0].box, P: null, N: null, W: null, S: null, T: null, I };
    if (list.length === 1) { const c = list[0]; for (const [k, w] of LANES) out[k] = c[k].subarray(0, n * w); I.set(c.I.subarray(0, m)); } // (as it is)
    else {
      out.box = list.reduce((b, c) => b.map((v, i) => i < 3 ? Math.min(v, c.box[i]) : Math.max(v, c.box[i])), list[0].box);
      for (const [k, w] of LANES) { const a = out[k] = new list[0][k].constructor(n * w); let v = 0; for (const c of list) { a.set(c[k].subarray(0, c.n * w), v * w); v += c.n; } }
      let v = 0, i = 0; for (const c of list) { const x = c.I; for (let j = 0; j < c.m; j++) I[i++] = x[j] + v; v += c.n; }
    }
    out.walled = !out.part || walled(out.S); return out;
  });
}

// ---- which edges meet, and each building's outline
export function outlines({ np, ne, X, Y, Z, PT, own, EA, EB, EC }) {
  // which edges meet: edges leaving each point, as linked lists
  const head = new Int32Array(np).fill(-1), link = new Int32Array(ne), mate = new Int32Array(ne).fill(-1);
  for (let e = 0; e < ne; e++) { const a = PT[EA[e]]; link[e] = head[a]; head[a] = e; }
  const len = new Float32Array(ne), DX = new Float32Array(ne), DZ = new Float32Array(ne);
  for (let e = 0; e < ne; e++) {
    const a = EA[e], b = EB[e], pa = PT[a], pb = PT[b], dx = X[b] - X[a], dz = Z[b] - Z[a], L = Math.hypot(dx, dz) || 1e-6; len[e] = L; DX[e] = dx / L; DZ[e] = dz / L;
    let best = Infinity; for (let f = head[pb]; f >= 0; f = link[f]) if (PT[EB[f]] === pa && f !== e) { const d = Math.abs(Y[EA[f]] - Y[b]) + Math.abs(Y[EB[f]] - Y[a]); if (d < best) { best = d; mate[e] = f; } }
  }
  // each building's outline on the ground (for the painted ground, the minimap, "am I indoors")
  const rim = e => mate[e] < 0 || own[EC[mate[e]]] !== own[EC[e]], used = new Uint8Array(ne), rings = new Map();
  for (let s = 0; s < ne; s++) {
    if (used[s] || !rim(s)) continue; const o = own[EC[s]], r = [];
    for (let e = s, g = 0; e >= 0 && !used[e] && g < 5000; g++) {
      used[e] = 1; const c = EA[e]; r.push([X[c], Z[c]]);
      let best = -1, bt = -Infinity; for (let f = head[PT[EB[e]]]; f >= 0; f = link[f]) if (!used[f] && own[EC[f]] === o && rim(f)) { const t = DX[e] * DZ[f] - DZ[e] * DX[f]; if (-t > bt) { bt = -t; best = f; } }
      e = best;
    }
    if (r.length < 3) continue; const q = r.filter((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 0.05 * Math.hypot(b[0] - a[0], b[1] - a[1]); });
    if (q.length > 2) rings.has(o) ? rings.get(o).push(q) : rings.set(o, [q]);
  }
  return { head, link, mate, len, DX, DZ, rings }; // rings: owner -> its outlines, rings of [x, z]
}

// ---- the measured buildings
// D: decodeCity, O: outlines. ground(x, z); base[owner] = the building's ground; style = per owner { row, sp, ww, eave, parapet, crenel, street, door } arrays;
// roads [[x0, z0, x1, z1, half width]...] of real streets; gates [[width, [x, z]...]] walks that pass through buildings
// skip[owner]: a landmark module draws this one; cuts: rings of [x, z] whose roofs are left out; range: only the models [from, to); early(tunnels): called as
// soon as the gateways are known, long before the rest
export function buildWalls(D, O, { ground, base, style, roads, gates, skip = null, cuts = [], range = [0, Infinity] }, early = null) {
  const { nm, nc, nk, ne, X, Y, Z, PT, own, modelCell, modelEdge, cellRing, ringEdge, EA, EB, EC } = D, { head, link, len, DX, DZ } = O, mate = O.mate.slice(), parts = new Parts(), chunk = (size, x, z) => size === MASS ? parts.mass(x, z) : parts.small(x, z);

  // what landmark modules draw themselves is left out: whole buildings, or the roofs inside a ring; what stood against it gets a wall
  const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const CC = 32, cutsIn = new Map(), cutCell = (x, z) => Math.floor(x / CC) * 100003 + Math.floor(z / CC); // the cuts that reach into each 32 m square
  for (const r of cuts) {
    const [a, b, c, d] = r.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [1e9, 1e9, -1e9, -1e9]);
    for (let x = Math.floor(a / CC) * CC; x <= c; x += CC) for (let z = Math.floor(b / CC) * CC; z <= d; z += CC) { const k = cutCell(x, z), l = cutsIn.get(k); l ? l.push(r) : cutsIn.set(k, [r]); }
  }
  const cutAt = (x, z) => { const l = cutsIn.get(cutCell(x, z)); if (l) for (const r of l) if (inside(r, x, z)) return true; return false; };
  const gone = new Uint8Array(nk);
  for (let k = 0; k < nk; k++) { if (skip?.[own[k]]) gone[k] = 1; else if (cuts.length) { let x = 0, z = 0; const a = ringEdge[cellRing[k]], b = ringEdge[cellRing[k] + 1]; for (let e = a; e < b; e++) { x += X[EA[e]]; z += Z[EA[e]]; } if (cutAt(x / (b - a), z / (b - a))) gone[k] = 1; } }
  for (let e = 0; e < ne; e++) if (mate[e] >= 0 && gone[EC[mate[e]]] && !gone[EC[e]]) mate[e] = -1;
  // roof planes
  const G = new Float32Array(nk * 3), steep = new Uint8Array(nk); // slope in x, slope in z, normal y
  for (let k = 0; k < nk; k++) {
    let nx = 0, ny = 0, nz = 0; const r = cellRing[k];
    for (let e = ringEdge[r]; e < ringEdge[r + 1]; e++) { const a = EA[e], b = EB[e]; nx += (Y[a] - Y[b]) * (Z[a] + Z[b]); ny += (Z[a] - Z[b]) * (X[a] + X[b]); nz += (X[a] - X[b]) * (Y[a] + Y[b]); }
    if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; } const L = Math.hypot(nx, ny, nz) || 1; ny = Math.max(ny / L, 0.2);
    G[k * 3] = -nx / L / ny; G[k * 3 + 1] = -nz / L / ny; G[k * 3 + 2] = ny; steep[k] = ny < 0.975 ? 1 : 0;
  }

  // how each edge is seen: 0 not at all (the roofs meet), 1 the outside of the building, 2 a wall above a lower roof. OFF: eave out (+), parapet in (-)
  const seen = new Uint8Array(ne), OFF = new Float32Array(ne), tight = new Uint8Array(ne);
  for (let e = 0; e < ne; e++) {
    const f = mate[e], a = EA[e], b = EB[e], k = EC[e], o = own[k]; if (gone[k]) continue;
    if (f < 0) { seen[e] = 1; tight[e] = 1; const tall = Math.min(Y[a], Y[b]) - base[o]; OFF[e] = steep[k] ? style.eave[o] : tall > 2.4 && style.parapet[o] > 0 ? -COPING : 0; continue; }
    const d1 = Y[a] - Y[EB[f]], d2 = Y[b] - Y[EA[f]];
    if (Math.abs(d1) < SHARED && Math.abs(d2) < SHARED) continue;
    tight[e] = 1; if (d1 > 0.005 || d2 > 0.005) seen[e] = 2;
    if (d1 > -0.02 && d2 > -0.02) OFF[e] = steep[k] ? (Math.max(d1, d2) > 0.3 ? style.eave[o] : 0) : Math.min(d1, d2) > 1.3 && style.parapet[o] > 0 ? -COPING : 0;
  }
  // facades: straight chains of seen edges of one building, so that windows keep one rhythm along the whole wall
  const next = new Int32Array(ne).fill(-1), hasPrev = new Uint8Array(ne), run = new Int32Array(ne).fill(-1), at = new Float32Array(ne), runs = [];
  for (let e = 0; e < ne; e++) {
    if (!seen[e]) continue;
    let best = -1, bd = Infinity; const b = EB[e];
    for (let f = head[PT[b]]; f >= 0; f = link[f]) if (seen[f] && f !== e && !hasPrev[f] && own[EC[f]] === own[EC[e]] && DX[f] * DX[e] + DZ[f] * DZ[e] > 0.9993) { const d = Math.abs(Y[EA[f]] - Y[b]); if (d < bd) { bd = d; best = f; } }
    if (best < 0 || (bd > 1.5 && len[e] > 4 && len[best] > 4)) continue;
    next[e] = best; hasPrev[best] = 1;
  }
  for (let s = 0; s < ne; s++) if (seen[s] && !hasPrev[s]) { let L = 0, out = 0; for (let e = s, g = 0; e >= 0 && g < 4000; e = next[e], g++) { run[e] = runs.length; at[e] = L; L += len[e]; if (seen[e] === 1) out += len[e]; } runs.push({ s, L, out, o: own[EC[s]], flags: 0, open: null }); }

  // streets beside facades: shop fronts and front doors face them
  const RC = 24, rh = new Map(), rk = (i, j) => i * 100003 + j;
  for (const s of roads) for (let i = Math.floor((Math.min(s[0], s[2]) - 12) / RC); i <= Math.floor((Math.max(s[0], s[2]) + 12) / RC); i++) for (let j = Math.floor((Math.min(s[1], s[3]) - 12) / RC); j <= Math.floor((Math.max(s[1], s[3]) + 12) / RC); j++) { const k = rk(i, j); rh.has(k) ? rh.get(k).push(s) : rh.set(k, [s]); }
  const toStreet = (x, z) => { let d = Infinity; for (const [ax, az, bx, bz, hw] of rh.get(rk(Math.floor(x / RC), Math.floor(z / RC))) ?? []) { const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t) - hw); } return d; };
  const before = r => { const e = r.s, m = r.L / 2, x = X[EA[e]] + DX[e] * m, z = Z[EA[e]] + DZ[e] * m; let d = Infinity; for (const q of [3, 7, 12]) d = Math.min(d, toStreet(x + DZ[e] * q, z - DX[e] * q) + (q > 7 ? 5 : 0)); return d; }; // how far off the street is that a facade's middle looks at
  for (const r of runs) r.look = style.back?.[r.o] && before(r) > 8 ? style.back[r.o] : r.o; // whose numbers in style it goes by: some buildings have a plainer back
  for (const r of runs) { // how many bays of windows a facade holds (n), and where the first begins (from): in its middle, or as near to it as leaves no window cut in two where the wall steps up or down
    const o = r.o, q = r.look, sp = style.sp[q], ww = style.ww[q], hw = style.hw?.[q]; r.n = Math.floor((r.L - 1) / sp); if (r.n < 1) r.n = r.L > ww + 0.9 ? 1 : 0; r.from = (r.L - r.n * sp) / 2; if (!r.n || !hw) continue; // (hw: from a window's middle to the outside of its frame)
    const steps = []; for (let e = r.s, f = next[e], g = 0; f >= 0 && g < 4000; e = f, f = next[e], g++) { const h = Math.abs(Y[EB[e]] - Y[EA[f]]) + Math.abs((seen[e] === 1 ? base[o] : Y[EA[mate[e]]]) - (seen[f] === 1 ? base[o] : Y[EB[mate[f]]])); if (h > 0.6) steps.push(at[f], h); }
    if (!steps.length) continue; const n0 = r.n, cut = (n, from) => { let c = 0; for (let j = 0; j < steps.length; j += 2) { const t = steps[j] - from; if (t > 0 && t < n * sp) c += steps[j + 1] * Math.max(0, hw - Math.abs(t % sp - sp / 2)); } return c; }; let best = cut(n0, r.from) / 2; if (!best) continue; // (it moves only for half of it at least)
    for (let n = n0; n > 0 && n > n0 - 2; n--) { const mid = (r.L - n * sp) / 2, play = Math.min(sp / 2, mid + (sp - ww) / 2 - 0.3), m = Math.ceil(play / 0.12); // (one bay less moves them all by half a bay, and keeps the middle)
      for (let i = 0; i <= 2 * m; i++) { const d = (i & 1 ? -1 : 1) * ((i + 1) >> 1) / m * play; const c = cut(n, mid + d) + 0.03 * Math.abs(d) + (n < n0 ? 0.12 : 0); if (c < best) { best = c; r.n = n; r.from = mid + d; } } }
  }
  const outside = (r, s) => { for (let e = r.s, g = 0; e >= 0 && g < 4000; e = next[e], g++) if (s < at[e] + len[e]) return seen[e] === 1 ? e : -1; return -1; }; // the edge s metres along it, if a wall down to the ground
  const step = (r, s) => { const e = outside(r, s), o = r.o; if (e < 0) return null; const t = s - at[e], h = ground(X[EA[e]] + DX[e] * t + DZ[e] * 0.6, Z[EA[e]] + DZ[e] * t - DX[e] * 0.6) - base[o]; return h > -2.3 && h < 1.8 && (h < 0.4 || h + 2.5 < Math.min(Y[EA[e]], Y[EB[e]]) - base[o]) ? h : null; }; // the ground there over the building's own, if a door can stand on it
  const front = new Map();
  for (const r of runs) {
    const o = r.o; if (r.out < 2.6 || r.look !== o || !(style.street[o] || style.door[o])) continue; const m = r.L / 2, d = before(r);
    if (style.street[o] && d < 6) r.flags |= F.STREET | F.DOOR;
    if (style.door[o] === 1) { const s = (d < 8 ? 100 : 0) - d * (d < 60 ? 1 : 0) + r.out - (step(r, m) === null ? 60 : 0), w = front.get(o); if (!w || s > w[0]) front.set(o, [s, r]); }
    if (style.door[o] === 2 && r.out > 11) r.flags |= F.DOOR;
  }
  for (const [, r] of front.values()) r.flags |= F.DOOR;
  for (const r of runs) if (r.flags & F.DOOR) { const o = r.o, sp = style.sp[o], n = r.n, s = r.from; r.flags &= ~F.DOOR; r.doors = doorways(n, r.flags & F.STREET ? style.street[o] : 0, style.door[o], b => step(r, s + (b + 0.5) * sp)).map(([b, f]) => [s + b * sp, f]); }

  // gateways: where a mapped walk enters and leaves a building, an arch in both walls and a passage between them
  const box = new Float32Array(nm * 4);
  for (let m = 0; m < nm; m++) { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (let e = modelEdge[m]; e < modelEdge[m + 1]; e++) { const x = X[EA[e]], z = Z[EA[e]]; if (x < a) a = x; if (x > c) c = x; if (z < b) b = z; if (z > d) d = z; } box.set([a, b, c, d], m * 4); }
  const tunnels = [];
  for (const [w, line] of gates) {
    const P = line.map(p => p.slice()), past = (a, b) => { const dx = a[0] - b[0], dz = a[1] - b[1], L = Math.hypot(dx, dz) || 1; a[0] += dx / L * 3; a[1] += dz / L * 3; }; past(P[0], P[1]); past(P[P.length - 1], P[P.length - 2]);
    let gx0 = Infinity, gz0 = Infinity, gx1 = -Infinity, gz1 = -Infinity; for (const [x, z] of P) { gx0 = Math.min(gx0, x); gx1 = Math.max(gx1, x); gz0 = Math.min(gz0, z); gz1 = Math.max(gz1, z); }
    for (let m = 0; m < nm; m++) {
      if (box[m * 4] > gx1 || box[m * 4 + 2] < gx0 || box[m * 4 + 1] > gz1 || box[m * 4 + 3] < gz0) continue;
      const hit = [];
      for (let e = modelEdge[m]; e < modelEdge[m + 1]; e++) {
        if (seen[e] !== 1) continue; let s = 0;
        for (let i = 0; i + 1 < P.length; i++) {
          const [px, pz] = P[i], dx = P[i + 1][0] - px, dz = P[i + 1][1] - pz, L = Math.hypot(dx, dz); if (L < 1e-3) continue;
          const den = dx * DZ[e] - dz * DX[e]; if (Math.abs(den) > 0.2 * L) { const ex = X[EA[e]] - px, ez = Z[EA[e]] - pz, t = (ex * DZ[e] - ez * DX[e]) / den, q = (ex * dz - ez * dx) / den; if (t >= 0 && t < 1 && q >= 0 && q < len[e]) hit.push({ t: s + t * L, i, e, q, dx: dx / L, dz: dz / L, into: dx * DZ[e] - dz * DX[e] < 0 }); }
          s += L;
        }
      }
      hit.sort((a, b) => a.t - b.t);
      for (let i = 0; i + 1 < hit.length; i++) if (hit[i].into && !hit[i + 1].into && hit[i + 1].t - hit[i].t > 0.8) { const A = hit[i], C = hit[i + 1], ends = [A, C].map(h => {
        const { e, q } = h, x = X[EA[e]] + DX[e] * q, z = Z[EA[e]] + DZ[e] * q, g = ground(x, z), wall = Y[EA[e]] + (Y[EB[e]] - Y[EA[e]]) * q / len[e] - g, R = runs[run[e]], cos = Math.abs(h.dx * DZ[e] - h.dz * DX[e]), hw = Math.min(w / 2 / Math.max(0.5, cos), R.L / 2 - 0.2), c = Math.max(hw + 0.15, Math.min(R.L - hw - 0.15, at[e] + q));
        return { x: x + DX[e] * (c - at[e] - q), z: z + DZ[e] * (c - at[e] - q), g, wall, R, hw, c, tx: DX[e], tz: DZ[e] }; });
        const top = Math.min(w > 4 ? 4.3 : 3.4, ends[0].wall - 0.7, ends[1].wall - 0.7); if (top < 2.1 || Math.min(ends[0].hw, ends[1].hw) < 0.6) continue;
        const rise = Math.min(top - 1.7, w * 0.36); for (const E of ends) (E.R.open ??= []).push({ c: E.c, hw: E.hw, g: E.g, spring: top - rise, rise });
        tunnels.push({ o: ends[0].R.o, ends, mid: P.slice(A.i + 1, C.i + 1), w, spring: top - rise, rise, dir: [A.dx, A.dz] }); i++; }
    }
  }
  const passages = tunnels.map(t => ({ o: t.o, w: t.w, line: [[t.ends[0].x, t.ends[0].z], ...t.mid, [t.ends[1].x, t.ends[1].z]], g: t.ends[0].g, top: t.spring + t.rise })); early?.(passages);
  // ---- from here on only the models from .. to: threads can share them out
  const from = Math.max(0, range[0]), to = Math.min(nm, range[1]), e0 = modelEdge[from], e1 = modelEdge[to];
  // where each roof corner ends up when its edges move out by their eaves (or in, for the inside of a parapet)
  const MV = new Float32Array(nc * 3), IN = new Float32Array(nc * 2);
  { const cnt = new Uint8Array(nc), c1 = new Float32Array(nc * 3), c2 = new Float32Array(nc * 3), add = (c, e) => { const n = cnt[c]++; if (n < 2) (n ? c2 : c1).set([DZ[e], -DX[e], OFF[e]], c * 3); };
    for (let e = e0; e < e1; e++) if (tight[e]) { add(EA[e], e); add(EB[e], e); }
    const solve = (i, d1, d2, two) => { // the point at distance d1 from one line and d2 from the other
      const ax = c1[i], az = c1[i + 1], bx = c2[i], bz = c2[i + 1]; if (!two) return [ax * d1, az * d1];
      const det = ax * bz - az * bx; if (Math.abs(det) < 0.2) { const d = (d1 + d2) / 2; return ax * bx + az * bz > 0 ? [ax * d, az * d] : [0, 0]; }
      const vx = (d1 * bz - d2 * az) / det, vz = (ax * d2 - bx * d1) / det, L = Math.hypot(vx, vz), M = 2.2 * Math.max(Math.abs(d1), Math.abs(d2)); return L > M ? [vx * M / L, vz * M / L] : [vx, vz]; };
    for (let c = 0; c < nc; c++) { const n = cnt[c]; if (!n || n > 2) continue; const i = c * 3, d1 = c1[i + 2], d2 = n > 1 ? c2[i + 2] : 0;
      if (d1 > 0 || d2 > 0) { const v = solve(i, Math.max(0, d1), Math.max(0, d2), n > 1); MV[i] = v[0]; MV[i + 2] = v[1]; }
      if (d1 < 0 || d2 < 0) { const v = solve(i, Math.min(0, d1), Math.min(0, d2), n > 1); IN[c * 2] = v[0]; IN[c * 2 + 1] = v[1]; } }
    const hits = new Uint8Array(nc); // the moved corner's height: on its roof planes
    for (let e = e0; e < e1; e++) { const c = EA[e], k = EC[e]; if (steep[k] && (MV[c * 3] || MV[c * 3 + 2]) && hits[c] < 255) { MV[c * 3 + 1] += Math.max(-1.2, Math.min(1.2, G[k * 3] * MV[c * 3] + G[k * 3 + 1] * MV[c * 3 + 2])); hits[c]++; } }
    for (let c = 0; c < nc; c++) if (hits[c] > 1) MV[c * 3 + 1] /= hits[c]; }

  // the roofs' triangles. Where a moved corner would fold one of them over, or turn an edge round, it moves less.
  const ringsOf = k => { const R = []; for (let r = cellRing[k]; r < cellRing[k + 1]; r++) { const q = []; for (let e = ringEdge[r]; e < ringEdge[r + 1]; e++) q.push(EA[e]); R.push(q); } return R; };
  const roofAt = new Uint32Array(nk + 1); let TR = new Uint32Array(1 << 20), nt = 0;
  for (let k = modelCell[from]; k < modelCell[to]; k++) { const R = gone[k] ? [] : ringsOf(k); if (R.length && R[0].length > 2) triangulate(R, X, Z, (a, b, c) => { if (nt + 3 > TR.length) { const q = new Uint32Array(TR.length * 2); q.set(TR); TR = q; } TR[nt++] = a; TR[nt++] = b; TR[nt++] = c; }); roofAt[k + 1] = nt; }
  for (let pass = 0; pass < 4; pass++) {
    const f = pass < 3 ? 0.5 : 0, ease = c => { MV[c * 3] *= f; MV[c * 3 + 1] *= f; MV[c * 3 + 2] *= f; }; let folds = 0;
    for (let t = 0; t < nt; t += 3) {
      const a = TR[t], b = TR[t + 1], c = TR[t + 2], ax = MV[a * 3], az = MV[a * 3 + 2], bx = MV[b * 3], bz = MV[b * 3 + 2], cx = MV[c * 3], cz = MV[c * 3 + 2]; if (!ax && !az && !bx && !bz && !cx && !cz) continue;
      const x = X[a] + ax, z = Z[a] + az; if ((X[b] + bx - x) * (Z[c] + cz - z) - (X[c] + cx - x) * (Z[b] + bz - z) <= 1e-5 && turn(X, Z, a, b, c) > 1e-5) { ease(a); ease(b); ease(c); folds++; }
    }
    for (let e = e0; e < e1; e++) if (seen[e]) {
      const a = EA[e], b = EB[e], keep = 0.02 * len[e]; if (OFF[e] > 0 && len[e] + (MV[b * 3] - MV[a * 3]) * DX[e] + (MV[b * 3 + 2] - MV[a * 3 + 2]) * DZ[e] < keep) { ease(a); ease(b); folds++; }
      if (OFF[e] < 0 && len[e] + (IN[b * 2] - IN[a * 2]) * DX[e] + (IN[b * 2 + 1] - IN[a * 2 + 1]) * DZ[e] < keep) { for (const c of [a, b]) { IN[c * 2] *= f; IN[c * 2 + 1] *= f; } folds++; }
    }
    if (!folds) break;
  }

  const arch = t => 0.82 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.18 * (1 - Math.abs(t)), COLS = 8; // a flat, slightly pointed arch

  const rows = style.row, heights = new Map(), gAt = c => { const p = PT[c]; let h = heights.get(p); if (h === undefined) heights.set(p, h = ground(X[c], Z[c])); return h; };
  const nth = m => Math.floor(D.fown.length * m / nm); // which dormers and chimneys are a range's: they are not listed by model, so as large a share of them
  { const need = new Map(), more = (P, n) => need.set(P, (need.get(P) ?? P.n) + n); // room for what comes, all at once: growing step by step copies everything twice
    for (let m = from; m < to; m++) { let a = 0, b = 0; for (let e = modelEdge[m]; e < modelEdge[m + 1]; e++) { if (!gone[EC[e]]) a++; if (seen[e]) { a += 4; const q = seen[e] === 1 ? runs[run[e]].doors : null; if (q) for (const [t] of q) if (t > at[e] && t < at[e] + len[e]) a += 4; b += OFF[e] > 0 ? 4 : OFF[e] < 0 ? 8 : 0; } } const cx = (box[m * 4] + box[m * 4 + 2]) / 2, cz = (box[m * 4 + 1] + box[m * 4 + 3]) / 2; if (a) more(chunk(MASS, cx, cz), a); if (b) more(chunk(PART, cx, cz), b); }
    for (let i = nth(from) * 9, end = nth(to) * 9; i < end; i += 9) more(chunk(Math.max(D.feats[i + 4], D.feats[i + 5]) > 2.6 ? MASS : PART, D.feats[i], D.feats[i + 1]), 24);
    for (const [P, n] of need) P.room(n); }
  const num = new Int32Array(nc).fill(-1);
  for (let m = from; m < to; m++) {
    const cx = (box[m * 4] + box[m * 4 + 2]) / 2, cz = (box[m * 4 + 1] + box[m * 4 + 3]) / 2, M = chunk(MASS, cx, cz), S = chunk(PART, cx, cz);
    // roofs
    for (let k = modelCell[m]; k < modelCell[m + 1]; k++) {
      const ny = G[k * 3 + 2]; if (roofAt[k] === roofAt[k + 1]) continue;
      M.face(-G[k * 3] * ny, ny, -G[k * 3 + 1] * ny, rows[own[k]], F.ROOF | (steep[k] ? 0 : F.FLAT));
      for (let e = ringEdge[cellRing[k]]; e < ringEdge[cellRing[k + 1]]; e++) { const c = EA[e]; num[c] = M.v(X[c] + MV[c * 3], Y[c] + MV[c * 3 + 1], Z[c] + MV[c * 3 + 2]); }
      for (let t = roofAt[k]; t < roofAt[k + 1]; t += 3) M.facing(num[TR[t]], num[TR[t + 2]], num[TR[t + 1]]);
    }
    // walls, eaves, parapets
    for (let e = modelEdge[m]; e < modelEdge[m + 1]; e++) {
      if (!seen[e]) continue;
      const a = EA[e], b = EB[e], o = own[EC[e]], g = base[o], R = runs[run[e]], row = rows[R.look], sp = style.sp[R.look], nx = DZ[e], nz = -DX[e], L = len[e], inner = seen[e] === 2, up = OFF[e] < 0 ? style.parapet[o] : 0;
      let xa = X[a], za = Z[a], xb = X[b], zb = Z[b], ta = Y[a] + up, tb = Y[b] + up, ba, bb, p0 = at[e], p1 = p0 + L;
      if (inner) { const f = mate[e]; ba = Y[EB[f]]; bb = Y[EA[f]]; } else { ba = gAt(a) - 1; bb = gAt(b) - 1; }
      const span = R.n * sp, u0 = p0 - R.from;
      const low = Math.max(ba, bb) - g + (inner ? 0.55 : 1.7), slope = (tb - ta) / L, flags = R.flags & (inner ? 0 : ~0);
      if (inner && (ta < ba || tb < bb)) { // the two roofs cross: a triangle on the side where this one is higher
        const da = ta - ba, db = tb - bb, t = da / (da - db), x = xa + (xb - xa) * t, z = za + (zb - za) * t, y = ta + (tb - ta) * t; M.face(nx, 0, nz, row, F.PLAIN);
        if (da > 0) M.tri(M.v(x, y, z, u0, y - g, y - g), M.v(xa, ba, za, u0, ba - g, ta - g), M.v(xa, ta, za, u0, ta - g, ta - g)); else M.tri(M.v(xb, bb, zb, u0, bb - g, tb - g), M.v(x, y, z, u0, y - g, y - g), M.v(xb, tb, zb, u0, tb - g, tb - g));
      } else if (!R.open || inner) {
        let s = 0; for (const [to, door] of inner || !R.doors?.length ? [[Infinity, 0]] : R.doors) { // whole, or a piece for each height its doors are at
          const t = Math.min(L, to - p0); if (t <= s + 1e-3) continue; const f0 = s / L, f1 = t / L, X0 = xa + (xb - xa) * f0, Z0 = za + (zb - za) * f0, X1 = xa + (xb - xa) * f1, Z1 = za + (zb - za) * f1, y0 = ba + (bb - ba) * f0, y1 = ba + (bb - ba) * f1, T0 = ta + (tb - ta) * f0, T1 = ta + (tb - ta) * f1;
          M.face(nx, 0, nz, row, flags | door, slope, low); M.quad(M.v(X1, y1, Z1, u0 + t, y1 - g, T1 - g, span), M.v(X0, y0, Z0, u0 + s, y0 - g, T0 - g, span), M.v(X0, T0, Z0, u0 + s, T0 - g, T0 - g, span), M.v(X1, T1, Z1, u0 + t, T1 - g, T1 - g, span)); s = t;
        }
      } else { // a gateway somewhere in this facade: cut the wall at the arch, and keep whole windows off it
        const cuts = [p0, p1], shift = R.from;
        for (const q of R.open) { q.l ??= Math.floor((q.c - q.hw - 0.35 - shift) / sp) * sp + shift; q.r ??= Math.ceil((q.c + q.hw + 0.35 - shift) / sp) * sp + shift; cuts.push(q.l, q.r); for (let i = 0; i <= COLS; i++) cuts.push(q.c + q.hw * (i / COLS * 2 - 1)); }
        cuts.sort((x, y) => x - y);
        for (let i = 0; i + 1 < cuts.length; i++) {
          const s0 = Math.max(p0, cuts[i]), s1 = Math.min(p1, cuts[i + 1]); if (s1 - s0 < 1e-3) continue;
          const f0 = (s0 - p0) / L, f1 = (s1 - p0) / L, mid = (s0 + s1) / 2; let y0 = ba + (bb - ba) * f0, y1 = ba + (bb - ba) * f1, lo = low;
          for (const q of R.open) { if (mid > q.l && mid < q.r) lo = Math.max(lo, q.g + q.spring + q.rise + 0.35 - g); if (Math.abs(mid - q.c) < q.hw) { const h = s => q.g + q.spring + q.rise * arch((s - q.c) / q.hw); y0 = h(s0); y1 = h(s1); } }
          M.face(nx, 0, nz, row, flags, slope, lo);
          const X0 = xa + (xb - xa) * f0, Z0 = za + (zb - za) * f0, X1 = xa + (xb - xa) * f1, Z1 = za + (zb - za) * f1, T0 = ta + (tb - ta) * f0, T1 = ta + (tb - ta) * f1, U0 = u0 + s0 - p0, U1 = u0 + s1 - p0;
          M.quad(M.v(X1, y1, Z1, U1, y1 - g, T1 - g, span), M.v(X0, y0, Z0, U0, y0 - g, T0 - g, span), M.v(X0, T0, Z0, U0, T0 - g, T0 - g, span), M.v(X1, T1, Z1, U1, T1 - g, T1 - g, span));
        }
      }
      if (OFF[e] > 0) { // the eave: one face from the roof's edge back to the wall, lit like an upright board
        const i = a * 3, j = b * 3, ya = Y[a] + MV[i + 1], yb = Y[b] + MV[j + 1]; S.face(nx * 0.97, -0.24, nz * 0.97, row, F.TRIM);
        const b0 = S.v(xb, yb - FASCIA, zb), a0 = S.v(xa, ya - FASCIA, za), a1 = S.v(xa + MV[i], ya, za + MV[i + 2]), b1 = S.v(xb + MV[j], yb, zb + MV[j + 2]); S.facing(b0, a0, a1); S.facing(b0, a1, b1);
      } else if (up) { // the parapet: its top, and its back above the roof
        const ax = xa + IN[a * 2], az = za + IN[a * 2 + 1], bx = xb + IN[b * 2], bz = zb + IN[b * 2 + 1], ov = 0.06;
        S.face(0, 1, 0, row, F.TRIM); S.quad(S.v(xb + nx * ov, tb + 0.02, zb + nz * ov), S.v(xa + nx * ov, ta + 0.02, za + nz * ov), S.v(ax, ta + 0.02, az), S.v(bx, tb + 0.02, bz));
        S.face(-nx, 0, -nz, row, F.PLAIN); S.quad(S.v(ax, ta - up - 0.05, az, 0, 9, 9), S.v(bx, tb - up - 0.05, bz, 0, 9, 9), S.v(bx, tb, bz, 0, 9, 9), S.v(ax, ta, az, 0, 9, 9));
        if (style.crenel[o] && L > 1.4) { // battlements
          const n = Math.max(1, Math.round(L / 1.7)), step = L / n, hw = step * 0.29, h = 0.62, th = COPING - 0.02;
          for (let q = 0; q < n; q++) { const c = (q + 0.5) * step, mx = xa + DX[e] * c, mz = za + DZ[e] * c, y = ta + (tb - ta) * c / L, P = (s, d, v) => [mx + DX[e] * hw * s - nx * d, y + v, mz + DZ[e] * hw * s - nz * d];
            const w4 = [[0, 9, 9], [0, 9, 9], [0, 9, 9], [0, 9, 9]]; S.face(nx, 0, nz, row, F.PLAIN); S.flat([P(-1, 0, 0), P(1, 0, 0), P(1, 0, h), P(-1, 0, h)], w4); S.face(-nx, 0, -nz, row, F.PLAIN); S.flat([P(-1, th, 0), P(1, th, 0), P(1, th, h), P(-1, th, h)], w4);
            for (const s of [-1, 1]) { S.face(DX[e] * s, 0, DZ[e] * s, row, F.PLAIN); S.flat([P(s, 0, 0), P(s, th, 0), P(s, th, h), P(s, 0, h)], w4); }
            S.face(0, 1, 0, row, F.TRIM); S.flat([P(-1.08, -0.04, h), P(1.08, -0.04, h), P(1.08, th + 0.04, h), P(-1.08, th + 0.04, h)]); }
        }
      }
    }
  }

  // passages behind the arches
  if (from === 0) for (const t of tunnels) {
    const [A, C] = t.ends, S = chunk(PART, A.x, A.z), row = rows[t.o], st = [];
    const jamb = (E, d) => { const s = E.tx * -d[1] + E.tz * d[0] > 0 ? 1 : -1; return { l: [E.x - E.tx * E.hw * s, E.z - E.tz * E.hw * s], r: [E.x + E.tx * E.hw * s, E.z + E.tz * E.hw * s], g: E.g }; };
    const line = [[A.x, A.z], ...t.mid, [C.x, C.z]], n = line.length, dirOf = i => { const p = line[Math.max(0, i - 1)], q = line[Math.min(n - 1, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    line.forEach((p, i) => { const d = dirOf(i); st.push(i === 0 ? jamb(A, d) : i === n - 1 ? jamb(C, d) : { l: [p[0] + d[1] * t.w / 2, p[1] - d[0] * t.w / 2], r: [p[0] - d[1] * t.w / 2, p[1] + d[0] * t.w / 2], g: ground(p[0], p[1]) }); });
    for (let i = 0; i + 1 < n; i++) {
      const p = st[i], q = st[i + 1], mx = (p.l[0] + p.r[0] + q.l[0] + q.r[0]) / 4, mz = (p.l[1] + p.r[1] + q.l[1] + q.r[1]) / 4;
      for (const s of ['l', 'r']) { const dx = q[s][0] - p[s][0], dz = q[s][1] - p[s][1], L = Math.hypot(dx, dz) || 1; let nx = dz / L, nz = -dx / L; if ((mx - p[s][0]) * nx + (mz - p[s][1]) * nz < 0) { nx = -nx; nz = -nz; }
        const v = [[0, 0.6, 3.6], [L, 0.6, 3.6], [L, 3.2, 3.6], [0, 3.2, 3.6]]; S.face(nx, 0, nz, row, F.PLAIN | F.TUNNEL); S.flat([[p[s][0], p.g - 0.6, p[s][1]], [q[s][0], q.g - 0.6, q[s][1]], [q[s][0], q.g + t.spring, q[s][1]], [p[s][0], p.g + t.spring, p[s][1]]], v); }
      for (let c = 0; c < COLS; c++) { const f0 = c / COLS, f1 = (c + 1) / COLS, pt = (e, f) => [e.l[0] + (e.r[0] - e.l[0]) * f, e.g + t.spring + t.rise * arch(f * 2 - 1), e.l[1] + (e.r[1] - e.l[1]) * f], a = pt(p, f0), b = pt(p, f1), w = t.w, tilt = (f0 + f1 - 1) * 0.8, rx = (p.r[0] - p.l[0]) / w, rz = (p.r[1] - p.l[1]) / w, k = 1 / Math.hypot(1, tilt);
        S.face(-rx * tilt * k, -k, -rz * tilt * k, row, F.PLAIN | F.TUNNEL); S.flat([a, b, pt(q, f1), pt(q, f0)]); }
    }
  }

  // dormers (a window in each end), chimneys, boxes on flat roofs
  for (let i = nth(from); i < nth(to); i++) {
    if (skip?.[D.fown[i]] || (cuts.length && cutAt(D.feats[i * 9], D.feats[i * 9 + 1]))) continue;
    const [x, z, ax, az, l, w, y0, y1, yr] = D.feats.subarray(i * 9, i * 9 + 9), o = D.fown[i], row = rows[o], gabled = D.fk[i] === 1, big = Math.max(l, w) > 2.6, S = chunk(big ? MASS : PART, x, z), chim = !gabled && l < 1.6 && w < 1.3;
    const at3 = (s, t, y) => [x + ax * l * s - az * w * t, y, z + az * l * s + ax * w * t], H = y1 - y0, flag = chim ? F.CHIMNEY | F.PLAIN : F.PLAIN;
    for (const s of [-1, 1]) {
      const win = gabled || (!chim && !big && w > 0.7 && H > 1); // [across from the middle, height above the face's foot, its height, its width]
      S.face(ax * s, 0, az * s, row, win ? F.DORMER : flag); const q = [at3(s, -1, y0), at3(s, 1, y0), at3(s, 1, y1), at3(s, -1, y1)], uv = [[-w, 0], [w, 0], [w, H], [-w, H]].map(c => [c[0], c[1] + (win ? 0 : 9), win ? H : H + 9, 2 * w]);
      if (gabled) { q.splice(3, 0, at3(s, 0, yr)); uv.splice(3, 0, [0, yr - y0, H, 2 * w]); } S.flat(q, uv);
      const nx = -az * s, nz = ax * s; S.face(nx, 0, nz, row, flag); S.flat([at3(-1, s, y0), at3(1, s, y0), at3(1, s, y1), at3(-1, s, y1)], [[0, 9, H + 9], [0, 9, H + 9], [0, H + 9, H + 9], [0, H + 9, H + 9]]);
      if (gabled) { const h = yr - y1, L = Math.hypot(h, w) || 1, e = 0.14, k = 1 + e / w; S.face(nx * h / L, w / L, nz * h / L, row, F.ROOF); const P = (a, t, y) => [x + ax * (l + e) * a - az * w * t, y, z + az * (l + e) * a + ax * w * t]; S.flat([P(-1, s * k, y1 - h * e / w), P(1, s * k, y1 - h * e / w), P(1, 0, yr), P(-1, 0, yr)]); }
    }
    if (!gabled) { S.face(0, 1, 0, row, chim ? F.TRIM : F.ROOF | F.FLAT); const e = chim ? 1.12 : 1; S.flat([at3(-e, -e, y1), at3(e, -e, y1), at3(e, e, y1), at3(-e, e, y1)]); }
  }

  return { parts, tunnels: passages };
}

// The models shared out between `of` threads, about as many edges each: the range of thread i
export function modelRange({ nm, ne, modelEdge }, i, of) {
  const at = f => { let a = 0, b = nm; while (a < b) { const m = (a + b) >> 1; if (modelEdge[m] < ne * f) a = m + 1; else b = m; } return a; };
  return [i === 0 ? 0 : at(i / of), i === of - 1 ? nm : at((i + 1) / of)];
}

// All of it in one go, on one thread. extra({ mass, small, rings }): adds the landmarks
export function buildCity(D, { extra = null, ...o }) {
  const O = outlines(D), { parts, tunnels } = buildWalls(D, O, o), own = new Parts(); extra?.({ mass: own.mass, small: own.small, rings: O.rings });
  return { chunks: join([parts.pack(), own.settle().pack()]), rings: O.rings, tunnels };
}
