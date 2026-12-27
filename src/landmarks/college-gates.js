// Gates of Trumbull and Jonathan Edwards Colleges after photographs of 2012, 2015 and 2023 (called by trumbull-je-hopper.js). Each hangs in the
// frame q of its archway (w wide, springing at `spring`); the leaves stand open into the passage, so that you can walk in.
import { headAt } from '../landmark-kit.js';
import { block, iron, shield } from './college-parts.js';
import { curl, ring, stroke } from './carving.js';

const plain = (k, c) => k.style('limestone', { wall: c, mat: 'plain', trim: c, roof: c, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' } });
const spike = (n, x, y, z, h, s) => stroke(n, [[x, y], [x, y + h]], z, 0.035, s, true);

// a leaf of broad bars, two square holes wide and `rows` high, h tall; t: the side it hangs on
function gridLeaf(n, t, w, h, z, rows, s, bars) {
  const g = n.at(t * (w / 2 - 0.05), z, -t * 78), L = w / 2 - 0.06, bar = (a, b, c, d, m = 0.07) => block(g, -t * (a + b) / 2, 0, b - a, m, c, d, s, 'fblrtu'), st = 0.16, step = (h - 0.3) / rows;
  for (const u of [0, (L - st) / 2, L - st]) bar(u, u + st, 0.06, h); for (let i = 0; i <= rows; i++) { const y = i ? 0.3 + (i - 0.5) * step + step * 0.36 : 0.08; bar(0, L, y, y + (i ? 0.13 : 0.26), 0.09); }
  if (bars) for (const u of [0.3, 0.42, 0.86, 0.98]) spike(g, -t * u * L / 1.24, 0.3, 0, h - 0.3, s); return g;
}
// what stays shut in the head of the arch: an iron rail with upright spikes
function head(n, w, spring, rise, z, s, m) { block(n, 0, z, w, 0.05, spring + 0.02, spring + 0.08, s, 'fbu'); for (let i = 0; i < m; i++) { const x = ((i + 0.5) / m - 0.5) * w * 0.94; spike(n, x, spring, z, Math.max(0.12, headAt(x, w / 2, rise) - 0.12), s); } }

// Elm Street near High Street: a raised panel for the college's name between two white shields, grey-blue leaves
export function trumbullNameGate(q, w, spring, rise, lime) {
  const k = q.k, n = q.near, s = plain(k, '#46525c'), white = plain(k, '#e6e4dc'), z = 0.4, y = spring + rise;
  block(n, 0, z, 2.5, 0.5, y + 0.36, y + 1.2, lime, 'flrtu');
  for (const t of [-1, 1]) shield(n, t * 1.72, y + 0.72, z, 0.72, white);
  for (const t of [-1, 1]) { const g = gridLeaf(n, t, w, spring - 0.08, -0.14, 5, s); for (const u of [0.3, 0.5, 0.75, 0.95]) spike(g, -t * u, spring - 0.08, 0, 0.18, s); } head(n, w, spring, rise, -0.12, s, 9);
}
// Elm Street further west: black leaves with bars behind them, and spikes
export function trumbullTGate(q, w, spring, rise) {
  const n = q.near, s = iron(q.k); for (const t of [-1, 1]) gridLeaf(n, t, w, spring - 0.12, -0.14, 6, s, true);
  head(n, w, spring, rise, -0.12, s, 12);
}
// Jonathan Edwards on Library Walk: a panel for the name over the arch, two carved squares under it, iron leaves with scrolls in their upper half
export function edwardsWalkGate(g, w, Z, y, lime) {
  const k = g.k, n = g.near, s = iron(k), deep = plain(k, '#a69a80');
  block(n, -0.27, Z + 0.05, 3.8, 0.1, y, y + 0.46, lime, 'flrtu');
  for (const t of [-1, 1]) { const x = t * 1.35 - 0.1; block(n, x, Z + 0.05, 0.6, 0.1, y - 0.68, y - 0.08, lime, 'flrtu'); block(n, x, Z + 0.105, 0.44, 0.02, y - 0.6, y - 0.16, deep, 'f'); if (t > 0) shield(n, x, y - 0.24, Z + 0.06, 0.26, lime); else stroke(n, curl(x, y - 0.38, 0.17, 0, t), Z + 0.13, 0.045, lime); }
  for (const t of [-1, 1]) {
    const a = n.at(t * (w / 2 - 0.05), 0.3, -t * 78), L = w / 2 - 0.08, X = u => -t * u * L; for (const u of [0.02, 0.98]) block(a, X(u), 0, 0.045, 0.045, 0.05, 2.1, s, 'fblr'); for (const h of [0.08, 0.72, 0.95, 2.04]) block(a, X(0.5), 0, L, 0.035, h, h + 0.045, s, 'fbtu');
    for (let i = 1; i < 8; i++) spike(a, X(i / 8), 0.08, 0, i % 2 ? 0.64 : 1.96, s);
    for (const e of [-1, 1]) for (const h of [1.2, 1.5, 1.8]) stroke(a, curl(X(0.5 + e * 0.25), h, 0.13, e > 0 ? 0 : 180, e * t), 0, 0.022, s, true); for (const u of [0.25, 0.75]) stroke(a, ring(X(u), 0.855, 0.075, 8), 0, 0.02, s, true);
  }
}
