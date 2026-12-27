// Trumbull College's three courtyards, from photographs (the college's own, its landscape architect's, an aerial of 2012): the Main Court
// with the dining hall's tall windows and the stair hall's wall of glass, Potty Court with its two iron arches and the figure that named it,
// and the forecourt behind the head of college's gate on the old High Street. Called by trumbull-je-hopper.js, in its frame T:
// +x east along Elm Street, +z towards it; the hall's front to the court is at z = 5.5, the library's at z = -32.
import { ngon, rect } from '../landmark-kit.js';
import { archRing, block, doorway, gardenWall, iron, lantern, oak, onLand, oriel, portal, saint, copper } from './college-parts.js';

const FLAG = '#aeb0ab', BRICKS = '#bd9279', MULCH = '#94795f'; // bluestone flags, the brick walk, bark round the trees
export const ROOF = '#7b8078'; // graduated slate, grey-green

const disc = (x, z, r, n = 14) => ngon(x, z, r, n);
// A row of n narrow lights under little arches in one limestone frame, its middle at x: w across, h high from y.
function lights(f, x, y, z, w, h, n, lime, glass, { rise = 0.2, frame = 0.2 } = {}) {
  block(f, x, z + 0.04, w + 2 * frame, 0.1, y - frame, y + h + frame, lime, 'flrtu');
  const s = w / n; for (let i = 0; i < n; i++) f.open(x + (i + 0.5) * s - w / 2, y, z + 0.09, s - 0.16, h, glass, { rise, m: 0, proud: 0.02 });
}
// A low half-round flight of two steps before a door.
const halfSteps = (f, r, s) => { for (const [q, y0, y1] of [[r, -0.6, 0.15], [r - 0.36, 0.15, 0.3]]) f.lathe(0, 0, [[q, y0], [q, y1], [0, y1]], s, { n: 10, from: -90, to: 90 }); };
// Garden furniture: a slatted Adirondack chair, a teak bench, a picnic table. All near-only and of a few flat boards.
function adirondack(T, x, z, turn, s) {
  const f = onLand(T, x, z, turn).near; f.face([[-0.3, 0.38, 0.36], [0.3, 0.38, 0.36], [0.27, 0.26, -0.2], [-0.27, 0.26, -0.2]], s, { out: [0, 1, 0] }); block(f, 0, 0.36, 0.62, 0.04, 0.24, 0.38, s, 'f');
  for (let i = -2; i <= 2; i++) { const a = i * 0.13, t = 1.02 - 0.035 * i * i; for (const q of [-1, 1]) f.face([[a - 0.055, 0.24, -0.16], [a + 0.055, 0.24, -0.16], [a * 1.25 + 0.06, t, -0.52], [a * 1.25 - 0.06, t, -0.52]], s, { out: [0, 0.3 * q, q] }); }
  for (const t of [-1, 1]) { block(f, t * 0.38, 0, 0.13, 0.78, 0.55, 0.59, s, 'fblrtu'); block(f, t * 0.36, 0.32, 0.06, 0.1, 0, 0.55, s); block(f, t * 0.34, -0.3, 0.05, 0.1, 0, 0.55, s); }
}
function bench(T, x, z, turn, s) {
  const f = onLand(T, x, z, turn).near; block(f, 0, 0, 1.7, 0.46, 0.41, 0.46, s, 'fblrtu'); for (const y of [0.56, 0.7, 0.84]) block(f, 0, -0.24, 1.7, 0.04, y, y + 0.09, s, 'fbtu');
  for (const t of [-1, 1]) { block(f, t * 0.82, 0.19, 0.07, 0.07, 0, 0.66, s); block(f, t * 0.82, -0.24, 0.07, 0.07, 0, 0.95, s, 'fblrt'); block(f, t * 0.82, 0, 0.08, 0.52, 0.64, 0.69, s, 'fblrtu'); }
}
function table(T, x, z, turn, s) {
  const f = onLand(T, x, z, turn).near; block(f, 0, 0, 1.8, 0.75, 0.7, 0.75, s, 'fblrtu'); for (const t of [-1, 1]) { block(f, 0, t * 0.68, 1.8, 0.28, 0.42, 0.46, s, 'fblrtu'); block(f, t * 0.6, 0, 0.08, 1.4, 0.34, 0.42, s, 'fblr'); block(f, t * 0.6, 0, 0.08, 0.4, 0, 0.7, s); }
}
// A flower pot beside a door.
const pot = (f, x, z, s, green) => { f.near.lathe(x, z, [[0.17, 0], [0.27, 0.42], [0.22, 0.44]], s, { n: 8 }); f.near.dome(x, z, 0.25, 0.42, 0.24, green, { n: 7, m: 3, flags: f.k.F.PLAIN }); };
// Iron railings from p to q on a low stone kerb.
function railings(T, p, q, h, kerb, lime, { gap = 0.2 } = {}) {
  gardenWall(T, [p, q], 0.32, kerb, lime, { th: 0.3, step: 30 }); const L = Math.hypot(q[0] - p[0], q[1] - p[1]), f = onLand(T, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).near, I = iron(T.k), n = Math.round(L / gap);
  for (const y of [0.55, h - 0.15]) block(f, 0, 0, L, 0.04, y, y + 0.05, I, 'fbt'); for (let i = 0; i <= n; i++) { const big = i % 10 === 0; block(f, i * L / n - L / 2, 0, big ? 0.06 : 0.025, big ? 0.06 : 0.025, 0.4, h + (big ? 0.08 : 0), I, big ? 'fblr' : 'fb'); }
}

// Big stone flags of uneven widths in rows between the depths Z, from x0 to x1, each on the land and with an open joint; none whose middle lies where not(x, z).
function flags(k, T, x0, x1, Z, styles, not) {
  const n = T.near, at = (x, z) => { const P = T.pt([x, 0, z]); return [x, k.ground(P[0], P[2]) - P[1] + 0.02, z]; }, j = 0.018; let i = 0;
  for (let r = 0; r + 1 < Z.length; r++) for (let x = x0, w; x < x1 - 0.1; x += w) {
    const h = (++i * 0.6180339887) % 1, z0 = Z[r], z1 = Z[r + 1]; w = Math.min(0.75 + 1.15 * h, x1 - x); if (x1 - x - w < 0.5) w = x1 - x;
    const a = [x, x + w], cut = [32.55, 35.05, 37.85, 39.6].find(c => c > a[0] + 0.05 && c < a[1] - 0.05); if (cut) { w = cut - x; a[1] = cut; }
    if (!not((a[0] + a[1]) / 2, (z0 + z1) / 2)) n.face([at(a[0] + j, z0 + j), at(a[1] - j, z0 + j), at(a[1] - j, z1 - j), at(a[0] + j, z1 - j)], styles[(i * 7 + r * 3) % styles.length], { flags: k.F.PLAIN, out: [0, 1, 0] });
  }
}

// s: { TG granite, TB brick, lime, tudor, oaken, dark, hedge, SB Stone Court's brick } of trumbull-je-hopper.js
export function courts(k, T, { TG, TB, lime, tudor, oaken, dark, hedge, SB }) {
  const plain = (wall, o = {}) => k.style('limestone', { wall, trim: wall, roof: wall, mat: 'plain', roofMat: 'flat', base: null, cornice: null, win: { type: 'none' }, ...o }), F = k.F;
  const seam = k.style('limestone', { wall: '#a9afab', trim: '#a9afab', roof: '#a3aaa6', roofMat: 'metal', base: null, cornice: null, win: { type: 'none' } }), red = plain('#c8413f'), teak = plain('#a08d74'), clay = plain('#c9bfae'), green = copper(k), slim = k.style('gothic', { trim: '#cfc2a4', glass: '#48525f', win: { type: 'curtain_wall' } }); // (one clear pane in a thin frame)

  const SA = k.style('brickGothic', { wall: '#9c7f60', trim: '#9c7f60', base: null, crenel: 0, door: 0, win: { type: 'none' } });

  // ---- Main Court, south: the dining hall. Six tall windows of four lights with a small one under each, and two limestone bays of glass from the ground to the eaves
  { const h = T.at(0.4, 5.54, 180), n = h.near, X = x => 0.4 - x; block(h, 0, 0.07, 34.6, 0.16, -1.5, 8.35, TG, 'flr'); block(n, 0, 0.2, 34.6, 0.14, 2.55, 2.7, lime, 'ftu');
    for (const x of [-14.95, -6.3, -2.9, 0.5, 3.9, 7.1, 15.2]) { lights(h, X(x), 3.35, 0.15, 1.9, 3.9, 4, lime, slim); lights(n, X(x), 0.75, 0.15, 1.75, 1, 4, lime, slim, { rise: 0.14, frame: 0.14 }); }
    for (const x of [-10.35, 11.15]) { const b = h.at(X(x), 0.9); block(b, 0, 0.14, 4.3, 0.42, -1.5, 9.05, lime, 'flrt'); for (const [y, t] of [[0.55, 1.75], [2.75, 0.95], [4.15, 3.35]]) for (let i = -2; i <= 2; i++) b.open(i * 0.7, y, 0.35, 0.5, t, slim, { rise: 0.24, m: 0.05, proud: 0.02 }); for (const y of [7.85, 8.85]) block(b.near, 0, 0.4, 4.4, 0.14, y, y + 0.16, lime, 'flrtu'); block(b.near, 0, 0.38, 4.36, 0.12, 0, 0.3, lime, 'flrt'); }
    // its roof: standing-seam metal, with three small green ventilators just below the ridge
    for (const [z0, y0, z1, y1] of [[5.2, 8.4, 10.95, 10.52], [16.1, 8.55, 10.95, 10.52]]) T.face([[-17, y0 + 0.1, z0], [17.75, y0 + 0.1, z0], [17.75, y1 + 0.1, z1], [-17, y1 + 0.1, z1]], seam, { flags: F.ROOF, out: [0, 1, Math.sign(z0 - z1) * 0.3] });
    for (const x of [-9.2, 1, 11.3]) { block(T, x, 10.1, 1.75, 1.05, 9.6, 10.95, green, 'fblr'); T.loft(rect(x, 10.1, 2, 1.3), 10.95, rect(x, 10.1, 1.5, 0.3), 11.4, green, { flags: F.PLAIN, top: true }); } }

  // ---- Main Court, west: the stair hall's tall window over rows of small lights, between two arched oak doors on half-round steps
  { const w = T.at(-21.25, 0, 90), n = w.near, g = 0.27; block(w, 5.1, 0.12, 10.4, 0.3, -1.5, 13.2, TG, 'flrt'); w.open(3.9, 4.7, g, 7.2, 7.7, tudor, { m: 0.26, proud: 0.09 }); block(n, 5.1, g + 0.05, 10.4, 0.12, 1.35, 1.5, lime, 'ftu');
    for (const x of [1.95, 5.6]) { lights(n, x, 1.95, g, 2.2, 1.4, 4, lime, slim, { rise: 0.24, frame: 0.16 }); for (let i = -1; i <= 1; i++) n.open(x + i * 0.62, 0.15, g, 0.48, 0.6, tudor, { m: 0.07, proud: 0.03 }); }
    w.open(8.75, 4.3, g, 1.3, 1.25, tudor, { m: 0.18 });
    for (const [x, z] of [[-2.06, 0.3], [8.75, g]]) { const d = onLand(w, x, z).at(0, 0, 0, 0.3); doorway(d, 1.5, 1.7, 0.7, lime, oaken, { W: 3.3, orders: 2, dep: 0.13, step: 0.2, arms: 0 }); halfSteps(d.at(0, 0.26, 0, -0.3), 1.65, lime); for (const t of [-1, 1]) pot(d.at(0, 0, 0, -0.3), t * 2, 0.62, clay, hedge); }
    for (const x of [-3.75, -0.35]) saint(n, x, 5.5, 0.28, 1.35, lime); }

  // ---- Main Court, east: the low range of the head of college's house, two canted bays under a plain parapet
  for (const [x, z, a] of [[14.7, -9.85, 1.75], [15.9, -4, 1.9]]) { const f = onLand(T, x, z, -90); f.open(0, 1, 0.02, a, 1.9, tudor, { m: 0.18 }); block(f.near, 0, 0.05, a + 0.6, 0.14, 3.25, 3.42, lime, 'flrtu'); }
  { const f = onLand(T, 16.8, -7.1, -90); f.open(0, 1, 0.02, 2.2, 1.9, tudor, { m: 0.18 }); }
  // the head of college's garden behind iron railings, a stone pier, and the oak gate that stands open at the end of the curved walk
  railings(T, [16, -30.9], [16, -16.4], 1.75, TG, lime); { const f = onLand(T, 16, -15.75, -90); block(f, 0, 0, 1.3, 0.7, -0.8, 2.35, TG); block(f, 0, 0, 1.46, 0.86, 2.35, 2.52, lime, 'fblrtu'); block(onLand(T, 16.85, -14.98, 0).near, 0, 0, 1.25, 0.08, 0.06, 2.1, oaken, 'fblrt'); }
  // the lawn: bark round its trees, red chairs, a bench by the library and a stone one by the railings, a table near the hall
  T.pave(disc(-8.9, -10.3, 1.7), MULCH); T.pave(disc(4.6, -18.9, 1.5), MULCH); T.pave([[-19, -32.4], [15.8, -32.4], [15.8, -16.4], [14.6, -16.4], [13.8, -24], [11.6, -28.4], [7, -29.8], [-19, -29.6]], MULCH);
  for (const [x, z, a] of [[-3.4, -7.2, 200], [-1.9, -6.6, 165], [1.6, -3.4, 215], [3.2, -3.1, 170], [9.6, -21.8, -50], [8.4, -23.3, -15]]) adirondack(T, x, z, a, red);
  bench(T, -4, -28.9, 0, teak); { const f = onLand(T, 12.7, -23.4, -72).near; block(f, 0, 0, 1.6, 0.42, 0.36, 0.48, lime, 'fblrtu'); for (const t of [-1, 1]) block(f, t * 0.55, 0, 0.2, 0.34, -0.1, 0.36, lime); } table(T, -12.2, -0.6, 8, teak);

  // ---- Potty Court: no grass here. A brick walk between low walls, a flagged terrace at either end, and an iron arch at both ends of the walk
  const beds = [[-40.7, -37.2], [-33.4, -30.9]]; T.pave([[-40.9, -24], [-30.8, -24], [-30.8, -19.2], [-40.9, -19.2]], FLAG); T.pave([[-40.7, 8.2], [-30.8, 8.2], [-30.8, 14.3], [-40.7, 14.3]], FLAG); for (const [a, b] of beds) T.pave([[a, -19.2], [b, -19.2], [b, 8.2], [a, 8.2]], MULCH); T.pave([[-36.8, -19.2], [-33.8, -19.2], [-33.8, 8.2], [-36.8, 8.2]], BRICKS);
  for (const z of [-19.6, 8.6]) { const g = onLand(T, -35.3, z, 180), n = g.near; for (const t of [-1, 1]) { block(g, t * 1.95, 0, 1, 1, -1, 2.1, TB); block(g, t * 1.95, 0, 1.14, 1.14, 2.1, 2.24, lime, 'fblrtu'); for (const q of [-0.07, 0.07]) n.face(Array.from({ length: 10 }, (_, i) => [t * 1.84 + 0.27 * Math.cos(i * Math.PI / 5), 2.51 + 0.27 * Math.sin(i * Math.PI / 5), q]), dark, { out: [0, 0, q] }); }
    for (const w of [3.5, 3]) archRing(n, 0, -0.06, w, 2.25, 2.3, w / 2 - 0.05, 0.08, 0.12, dark, { jambs: false, n: 6 }); lantern(g, 0, 2.95, 0, { r: 0.2, h: 0.56, hang: 0.75 }); }
  for (const x of [-37, -33.6]) { gardenWall(T, [[x, -19], [x, 8]], 0.55, TB, lime, { th: 0.36, step: 30 }); }
  for (const [x, z, a] of [[-38.6, -21.6, 4], [-35.6, -22.4, 90], [-32.5, -21.4, -6], [-32.8, 11.2, 12]]) table(T, x, z, a, teak); bench(T, -38.6, 9.6, 90, teak);
  // the figure on the gable over entryway B: he sits, chin in hand, and every spring the seniors paint him anew
  { const e = T.at(-35.29, 14.39, 180), n = e.near.at(0, 0.05), y = 7.62, coat = plain('#4c6890'), legs = plain('#5b6470'), skin = plain('#c79b78'), hair = plain('#8d8a84');
    e.prism(ngon(0, 0.05, 0.42, 8), y - 0.35, y + 0.42, lime, { plain: true }); n.band(ngon(0, 0, 0.42, 8), y + 0.32, 0.12, 0.07, lime); block(n, 0, -0.1, 0.62, 0.5, y + 0.42, y + 0.8, lime, 'fblrt');
    for (const t of [-1, 1]) { block(n, t * 0.2, 0.26, 0.21, 0.56, y + 0.79, y + 1, legs, 'fblrtu'); block(n, t * 0.2, 0.46, 0.18, 0.18, y + 0.34, y + 0.8, legs, 'fblru'); block(n, t * 0.2, 0.53, 0.19, 0.32, y + 0.26, y + 0.36, hair, 'fblrtu'); }
    n.loft(rect(0, -0.12, 0.5, 0.38), y + 0.86, rect(0, 0.1, 0.62, 0.34), y + 1.36, coat, { flags: F.PLAIN }); n.loft(rect(0, 0.1, 0.62, 0.34), y + 1.36, rect(0, 0.18, 0.24, 0.22), y + 1.48, coat, { flags: F.PLAIN, top: true });
    n.ball(0, 0.3, y + 1.64, 0.2, skin, { n: 8, m: 5 }); n.dome(0, 0.26, 0.215, y + 1.66, 0.2, hair, { n: 8, m: 3, flags: F.PLAIN }); n.at(0.22, 0.44).box(0, 0, 0.13, 0.14, y + 0.98, y + 1.42, coat, { plain: true }); block(n, 0.12, 0.47, 0.16, 0.14, y + 1.4, y + 1.53, skin, 'fblrtu'); block(n, -0.06, 0.42, 0.52, 0.14, y + 0.99, y + 1.11, coat, 'fblrtu'); }

  // ---- Stone Court (Eddy's photograph): tan brick with limestone windows round big bluestone flags. To the north the low wing: lancets in threes, casements under the eaves
  T.pave([[31.1, 1.8], [41.9, 1.8], [41.9, 14.4], [31.1, 14.4]], '#918e86'); T.pave([[39.6, 0.3], [41.9, 0.3], [41.9, 1.8], [39.6, 1.8]], '#918e86');
  flags(k, T, 31.05, 41.9, [0.35, 1.45, 2.75, 3.65, 4.8, 5.45, 6.15, 7.35, 8.1, 9.2, 10.25, 11, 12.2, 13.3, 14.5], ['#a9aaa8', '#b0a593', '#9da1a3', '#b5ada0', '#a89a86'].map(c => plain(c)), (x, z) => (z < 1.84 && x < 39.6) || (z < 2.86 && x > 31.5 && x < 37.85) || (x > 32.55 && x < 35.05 && z > 3.65 && z < 6.15) || (z > 9.1 && x < 37.7));
  { const w = T.at(35.33, 1.84), n = w.near, slate = k.style('limestone', { wall: ROOF, trim: ROOF, roof: ROOF, roofMat: 'slate', base: null, cornice: null, win: { type: 'none' } }), end = 4.27;
    w.wall([-4.3, 0], [end, 0], -1.5, 5.75, SB, { foot: 0 }); w.wall([end, 0], [end, -1], -1.5, 5.75, SB, { foot: 0 }); w.face([[-4.3, 5.66, 0.22], [end + 0.1, 5.66, 0.22], [end + 0.1, 6.2, -1.25], [-4.3, 6.2, -1.25]], slate, { flags: F.ROOF, out: [0, 1, 0.4] }); block(w, 0, 0.16, 8.75, 0.16, 5.55, 5.7, dark, 'fru'); block(w, 0, -0.5, 8.6, 1.2, 5.5, 5.68, dark, 'bt');
    for (const [y, h, d] of [[0.72, 0.1, 0.12], [0.92, 0.14, 0.08]]) block(n, 0, d / 2, 8.6, d, y, y + h, lime, 'ftu');
    for (const x of [-2, 2.2]) { lights(w, x, 1.35, 0.02, 2.15, 1.4, 3, lime, slim, { rise: 0.24, frame: 0.16 }); lights(w, x, 3.85, 0.02, 2.4, 1.4, 3, lime, slim, { rise: 0, frame: 0.16 }); }
    // a small gabled dormer, a bed of bark behind a low kerb
    { const d = w.at(-0.2, -1.5); block(d, 0, 0, 1.2, 1.7, 5.6, 7.15, lime, 'flr'); d.open(0, 6.35, 0.86, 0.8, 0.65, tudor, { m: 0.06, proud: 0.02 }); d.loft(rect(0, 0, 1.45, 1.95), 7.15, rect(0, 0, 0.05, 1.95), 7.75, slate, { flags: F.PLAIN }); }
    T.pave([[31.6, 1.84], [37.8, 1.84], [37.8, 2.75], [31.6, 2.75]], MULCH); const g = onLand(T, 34.7, 2.8).near; block(g, 0, 0, 6.3, 0.14, -0.2, 0.1, lime, 'fblrt'); }
  // the corner: a door in a wall of granite, a hood and a small window over it
  { const f = onLand(T, 40.77, 0.35), n = f.near; block(f, 0, -0.15, 2.5, 0.3, -1.5, 5.9, TG, 'fbt'); f.open(-0.45, 0, 0.02, 1.05, 2.25, oaken, { m: 0.2, proud: 0.05 }); block(n, -0.45, 0.14, 1.7, 0.28, 2.75, 2.95, lime, 'flrtu'); f.open(-0.45, 3.2, 0.02, 0.95, 0.95, tudor, { m: 0.16, proud: 0.05 }); block(f, 0, -0.15, 2.5, 0.42, 5.8, 5.98, lime, 'fbtu'); }
  // to the east the tall wing: windows of four lights, the lowest under a flat arch of brick, and a row of six little ones under the eaves (the photograph shows no more of it: the rest stays plain)
  { const e = T.at(41.88, 0, -90), n = e.near; for (const [y, h, d] of [[0.95, 0.12, 0.12], [1.5, 0.12, 0.1], [4.72, 0.16, 0.12]]) block(n, 6.9, d / 2, 12.9, d, y, y + h, lime, 'ftu');
    for (const x of [3.3, 7.4]) { lights(e, x, 1.95, 0, 2.45, 1.45, 4, lime, slim, { rise: 0, frame: 0.16 }); archRing(n, x, 0, 2.7, 3.6, 3.66, 0.32, 0.3, 0.05, SA, { jambs: false }); lights(e, x, 5.05, 0, 2.45, 1.5, 4, lime, slim, { rise: 0, frame: 0.16 }); lights(e, x, 8, 0, 2.45, 1.4, 4, lime, slim, { rise: 0, frame: 0.16 }); lights(e, x, 10.45, 0, 2.7, 0.62, 6, lime, slim, { rise: 0, frame: 0.12 }); } }
  // the tree's square bed in the flags
  T.pave([[32.55, 3.65], [35.05, 3.65], [35.05, 6.15], [32.55, 6.15]], '#7d7a55');

  // ---- the head of college's gate, 100 High Street: a low gatehouse between the college and the library, pierced green bronze leaves in a deep arch, four lights over it
  { const g = onLand(T, 49.72, -10.85, 90), n = g.near; block(g, 0, 0.1, 4.7, 0.36, -1, 6.35, TG, 'flrt'); const p = g.at(0, 0.27); portal(p, 2.5, 1.55, 1.75, lime, { W: 3.5, H: 3.9, orders: 2, dep: 0.16, step: 0.2, arms: 0, gates: false });
    p.face(Array.from({ length: 11 }, (_, i) => { const x = 1.25 * Math.sin((i / 10 - 0.5) * Math.PI); return [x, i % 10 ? 1.55 + 1.75 * Math.sqrt(1 - (x / 1.25) ** 2) : 0, 0.06]; }), dark, { out: [0, 0, 1] }); const green = copper(k); for (let i = -5; i <= 5; i++) { const x = i * 0.235; block(p.near, x, 0.12, i ? 0.07 : 0.11, 0.04, 0, 1.55 + 1.75 * Math.sqrt(1 - (x / 1.25) ** 2) - 0.02, green, 'fblr'); } for (let y = 0.05; y < 3.1; y += 0.27) block(p.near, 0, 0.11, 2.5 * (y > 1.55 ? Math.sqrt(1 - ((y - 1.55) / 1.75) ** 2) : 1), 0.04, y, y + 0.07, green, 'ft'); archRing(n, 0, 0.27, 3.3, 1.4, 1.5, 2.35, 0.4, 0.12, TG, { jambs: false });
    block(g, 0, 0.36, 4.5, 0.4, 4.55, 4.85, lime, 'flrtu'); lights(g, 0, 5, 0.27, 2.5, 1.05, 4, lime, slim, { rise: 0.24, frame: 0.15 }); for (const t of [-1, 1]) block(n, t * 2, 0.42, 0.22, 0.2, 1.5, 1.75, lime, 'fblrtu'); g.pave([[-1.8, 0], [1.8, 0], [2.6, 7], [-2.6, 7]], '#b9b4aa'); }
  // and the forecourt behind it: flags, steps between low walls with iron gates, the oak door under a band of five lights
  T.pave([[29.3, -13], [47.4, -13], [47.4, -8.8], [39.6, -8.8], [39.6, -7.5], [29.3, -7.5]], FLAG);
  { const f = onLand(T, 29.2, -10, 90), n = f.near; block(f, 0, 0.05, 5, 0.18, -1, 14.3, TG, 'flr'); f.open(1, 0.62, 0.14, 1.2, 2.3, oaken, { rise: 0.4, m: 0.24, proud: 0.08 }); f.open(-0.9, 2, 0.14, 1.2, 0.9, tudor, { m: 0.18 }); block(f, -0.1, 0.35, 4.4, 0.5, 4, 4.5, lime, 'flrtu'); f.open(-0.1, 5.1, 0.14, 4, 1.7, tudor, { m: 0.2 }); for (const y of [8.6, 11.7]) f.open(-0.1, y, 0.14, 2.6, 1.6, tudor, { m: 0.2 });
    f.box(0, 1.1, 4.9, 2, -0.5, 0.6, lime, { plain: true, roof: lime }); f.at(1, 2.1).steps(0, 0, 2.4, 3, lime, { rise: 0.15, run: 0.34 }); for (const [a, b] of [[-2.45, -0.3], [2.3, 2.45]]) { block(f, (a + b) / 2, 2.15, b - a, 0.36, -0.4, 1.35, TG); block(f, (a + b) / 2, 2.15, b - a + 0.1, 0.48, 1.35, 1.47, lime, 'fblrtu'); }
    for (let x = -2.4; x < -0.35; x += 0.2) block(n, x, 2.15, 0.025, 0.025, 1.45, 2.3, dark, 'fb'); block(n, -1.35, 2.15, 2.1, 0.04, 2.2, 2.25, dark, 'fbt'); lantern(f, 0, 2.7, 0.14, { r: 0.18, h: 0.45, reach: 0.5 }); }
}
