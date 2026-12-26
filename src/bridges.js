// Bridges: where a street or highway leaves the ground (tools/bridges.py measured every deck in the laser scan). The ground is a
// single height per point, so it runs through underneath; the road up here is a mesh of its own in the ground's own paint, which
// carries asphalt, kerbs and pavements straight across. Its sides, piers and railings are city parts: landmarks/bridges.js.
import { BRIDGES, FILL } from './bridges-data.js';
import { TRAIL } from './trail-decks.js';

// kind 0 street, 1 highway, 2 footbridge, 3 street beside or over the canal trail; p: [x, y, z, left, right] along the middle, with how far the deck reaches to either side there
const tenths = v => { const p = []; for (let i = 0; i < v.length; i += 5) p.push(v.slice(i, i + 5).map(c => c / 10)); return p; };
export const DECKS = [...BRIDGES.map(([kind, ...v]) => [kind, tenths(v)]), ...TRAIL.map(p => [3, p])].map(([kind, p]) => {
  const s = [0];
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2]));
  const w = Math.max(...p.map(q => Math.max(q[3], q[4]))), X = p.map(q => q[0]), Z = p.map(q => q[2]);
  return { kind, p, s, w, len: s.at(-1), box: [Math.min(...X) - w, Math.min(...Z) - w, Math.max(...X) + w, Math.max(...Z) + w] };
});
// How far deck D reaches s metres along it: [to the left, to the right].
export function reach(D, s) { let i = 1; while (i < D.p.length - 1 && D.s[i] < s) i++; const a = D.p[i - 1], b = D.p[i], t = Math.min(1, Math.max(0, (s - D.s[i - 1]) / (D.s[i] - D.s[i - 1]))); return [a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t]; }

// The point d metres to the left of deck D's line, s metres along it: [x, y, z, tx, tz] (t: the way it runs there).
export function along(D, s, d = 0) {
  let i = 1; while (i < D.p.length - 1 && D.s[i] < s) i++;
  const a = D.p[i - 1], b = D.p[i], L = D.s[i] - D.s[i - 1], t = Math.min(1, Math.max(0, (s - D.s[i - 1]) / L)), dir = k => { const u = D.p[Math.max(0, k - 1)], v = D.p[Math.min(D.p.length - 1, k + 1)], m = Math.hypot(v[0] - u[0], v[2] - u[2]); return [(v[0] - u[0]) / m, (v[2] - u[2]) / m]; };
  const [ax, az] = dir(i - 1), [bx, bz] = dir(i); let tx = ax + (bx - ax) * t, tz = az + (bz - az) * t; const m = Math.hypot(tx, tz); tx /= m; tz /= m; // (turning evenly from corner to corner: the edges stay smooth)
  return [a[0] + (b[0] - a[0]) * t + tz * d, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - tx * d, tx, tz];
}

// The height of the deck's top there, over the land ground(x, z): eased onto the street at its ends, and never under the ground.
export function deckTop(D, ground, s, d) {
  if (D.kind === 3) { const [x, y, z] = along(D, s, d); return Math.max(y, ground(x, z) + 0.02); } // (level with the land it ends on)
  D.land ??= [0, D.len].map(e => { const [x, y, z] = along(D, e); return y - ground(x, z) < 1.2; }); // (an end high in the air meets another deck)
  const [x, y, z] = along(D, s, d), h = ground(x, z) + 0.02, e = Math.min(D.land[0] ? s : 9, D.land[1] ? D.len - s : 9) / 6; return e >= 1 ? Math.max(y, h) : h + (Math.max(y, h) - h) * e * e * (3 - 2 * e);
}
// Where to cut a deck along its length.
export function stations(D, step) {
  const ease = [1.5, 3, 4.5]; return [...D.s, ...Array.from({ length: Math.ceil(D.len / step) + 1 }, (_, i) => Math.min(D.len, i * step)), ...ease, ...ease.map(v => D.len - v)].sort((a, b) => a - b).filter((v, i, A) => i === 0 || i === A.length - 1 || (v - A[i - 1] > 0.4 && D.len - v > 0.4));
}

// Where on deck D the point (x, z) lies: [metres along, metres to the left], or null. dx, dz: only if D runs that way too. slack: that far beside it counts as well.
export function onDeck(D, x, z, dx = 0, dz = 0, near = 0.7, slack = 0.05) {
  if (x < D.box[0] - slack || x > D.box[2] + slack || z < D.box[1] - slack || z > D.box[3] + slack) return null; const l = Math.hypot(dx, dz); let best = null, past = false;
  for (let i = 1; i < D.p.length; i++) {
    const a = D.p[i - 1], b = D.p[i], L = D.s[i] - D.s[i - 1], ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, bend = past; let s = (x - a[0]) * ux + (z - a[2]) * uz, d = (x - a[0]) * uz - (z - a[2]) * ux; past = s > L + 0.01;
    if (s < -0.01 && bend) { s = 0; d = Math.sign(d) * Math.hypot(x - a[0], z - a[2]); } // (the wedge outside a bend: past the piece before it, short of this one)
    if (s < -0.01 || s > L + 0.01 || Math.abs(d) > D.w + slack) continue; const [l0, r0] = reach(D, D.s[i - 1] + s); if (d > l0 + slack || d < -r0 - slack) continue;
    const c = l ? Math.abs(dx * ux + dz * uz) / l : 1; if (c >= near && (!best || c > best[2])) best = [D.s[i - 1] + s, d, c];
  }
  return best;
}
// Is (x, z) on another street's deck than D, or on what joins two of them?
export const joined = (D, x, z) => DECKS.some(o => o !== D && !o.kind && onDeck(o, x, z)) || FILL.some(t => { const c = (i, j) => (t[j] - t[i]) * (z * 10 - t[i + 2]) - (t[j + 2] - t[i + 2]) * (x * 10 - t[i]), a = c(0, 3), b = c(3, 6), e = c(6, 0); return (a >= 0 && b >= 0 && e >= 0) || (a <= 0 && b <= 0 && e <= 0); });

// ground(x, z): the drawn land. The tops of all the decks, as the triangles of one mesh: { P, N, I }.
export function deckTops(ground) {
  const P = [], N = [], I = [];
  for (const D of DECKS) {
    const top = (s, d) => deckTop(D, ground, s, d), S = stations(D, D.kind ? 9 : 3.5), m = Math.max(2, Math.round(D.w * 2 / (D.kind ? 7 : 3.5))), row = m + 1, i0 = P.length / 3;
    for (const s of S) for (let k = 0, [l0, r0] = reach(D, s); k <= m; k++) { const d = -r0 + (l0 + r0) * k / m, [x, , z, tx, tz] = along(D, s, d), a = Math.max(0, s - 1.5), b = Math.min(D.len, s + 1.5), up = (top(b, d) - top(a, d)) / (b - a), l = Math.hypot(1, up); P.push(x, top(s, d), z); N.push(-tx * up / l, 1 / l, -tz * up / l); }
    for (let j = 0; j + 1 < S.length; j++) for (let k = 0; k < m; k++) { const a = i0 + j * row + k, b = a + row; I.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  for (const t of FILL) { // what lies between two decks that meet, seen from above
    const i = P.length / 3, up = (t[3] - t[0]) * (t[8] - t[2]) - (t[5] - t[2]) * (t[6] - t[0]) < 0; for (let k = 0; k < 9; k += 3) { const x = t[k] / 10, z = t[k + 2] / 10; P.push(x, Math.max(t[k + 1] / 10, ground(x, z) + 0.02), z); N.push(0, 1, 0); }
    I.push(i, ...(up ? [i + 1, i + 2] : [i + 2, i + 1]));
  }
  return { P: new Float32Array(P), N: new Float32Array(N), I: P.length / 3 < 65536 ? new Uint16Array(I) : new Uint32Array(I) };
}
// Which points of a line painted on the road lie up on a highway that runs its way, and which on what is below: whichever makes the gentler
// way for the line as a whole, so a street that slips under a highway at a flat angle stays down there. P: [x, z, dx, dz] of each point (d: the
// way it runs), low, high: the two heights (high: null where no such deck is). -> [is it up there?]
export function raised(P, low, high) {
  const H = P.map(p => high(...p)), n = P.length; if (H.every(h => h === null)) return new Array(n).fill(false);
  const L = P.map(p => low(p[0], p[1])), leap = (a, b, i) => Math.max(0, Math.abs(a - b) - 0.1 * Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])), came = [], over = i => H[i] === null ? 0 : 0.05; // (0.05: all else equal, up)
  let down = over(0), up = H[0] === null ? Infinity : 0;
  for (let i = 1; i < n; i++) {
    const a = down + leap(L[i], L[i - 1], i), b = H[i - 1] === null ? Infinity : up + leap(L[i], H[i - 1], i), c = H[i] === null ? Infinity : down + leap(H[i], L[i - 1], i), d = H[i] === null || H[i - 1] === null ? Infinity : up + leap(H[i], H[i - 1], i);
    came.push([b < a, d <= c]); down = Math.min(a, b) + over(i); up = Math.min(c, d);
  }
  const out = new Array(n); for (let i = n - 1, u = up <= down; i >= 0; i--) { out[i] = u; if (i) u = came[i - 1][u ? 1 : 0]; } return out;
}
// The top of the deck over (x, z), or null. dx, dz: which way the thing that asks runs; what crosses under a deck stays on the ground.
// streets: only the decks of streets. slack: that far beside a deck counts as on it.
export const deckHeight = ground => {
  const S = 32, cells = new Map(), key = (x, z) => Math.floor(x / S) * 100003 + Math.floor(z / S); // the decks by 32 m square
  for (const D of DECKS) for (let x = Math.floor(D.box[0] / S); x <= Math.floor(D.box[2] / S); x++) for (let z = Math.floor(D.box[1] / S); z <= Math.floor(D.box[3] / S); z++) { const k = x * 100003 + z, c = cells.get(k); if (c) c.push(D); else cells.set(k, [D]); }
  return (x, z, dx = 0, dz = 0, streets = false, slack = 0.05) => {
    const near = cells.get(key(x, z)); if (!near) return null; let best = null, fit = 0;
    for (const D of near) { if (streets && D.kind === 1) continue; const q = onDeck(D, x, z, dx, dz, 0.7, slack); if (q && q[2] > fit) { best = deckTop(D, ground, q[0], q[1]); fit = q[2]; } }
    return best;
  };
};
