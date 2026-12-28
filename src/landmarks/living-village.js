// Living Village (Bauer Hall), the Divinity School's student housing north of its quadrangle (Höweler + Yoon, 2025). The scan
// is older than the building, so all of it is made here: the mapped outline, and heights and places measured in four photographs whose cameras
// were solved against that outline (they agree within about 0.3 m). Red ribbed terracotta outside, glass behind terracotta louvres round the
// court, one folded roof whose ridges run from the two northern corners, and at the north-west corner a splayed pale portal into the court.
// Nobody has photographed the east front from the ground: it is plain, with only the passage that the school's site map shows.
import { ngon, rect } from '../landmark-kit.js';
import { block, onLand } from './college-parts.js';

export const name = 'Living Village', replaces = ['w1464447809'];
const RAD = Math.PI / 180, EAVE = 0.5, CEIL = 2.4; // the depth of the black roof edge; the height of the passages
// the roof's corners [x, height, z], and under each the top of the wall it covers [x, z]
const ROOF = { nw: [-36.85, 11, -21.65], ne: [20.95, 11, -21], se: [21, 8.6, 21.25], ea: [15.5, 11.6, 21.25], ce: [9.55, 8.9, 21.2], cne: [7.55, 7.8, -9.6], cnw: [-23.75, 7.8, -10], cw: [-26.05, 6.9, 20.8], wa: [-31.7, 9.15, 20.6], sw: [-37, 6.6, 20.3] };
const WALL = { nw: [-36.6, -21.35], ne: [20.6, -20.7], se: [20.6, 21], ea: [15.5, 20.95], ce: [10, 20.9], cne: [8, -9.95], cnw: [-24.5, -10.4], cw: [-26.8, 20.5], wa: [-31.7, 20.25], sw: [-36.7, 19.95] };
const STONE = '#9ca4ab', PALE = '#cfcabd', LAWN = '#719a4e', PLANTED = '#82875a', MEADOW = '#b5a673';
// the court, its passages and the pavement up to the quadrangle's north door; what lies on it, one layer over the other
const FLOOR = [[-36.6, -21.3], [-27.2, -12.45], [-16.6, -12.45], [-16.6, -10.2], [8.1, -9.9], [8.7, -0.2], [11.4, -0.2], [11.7, 4.9], [20.6, 0], [20.6, 7.5], [11.9, 7.5], [12.1, 12], [9.5, 12], [10, 20.9], [10, 22], [2.1, 22], [2.1, 31.2], [-17.9, 31.2], [-17.9, 22], [-26.8, 22], [-26.8, 20.4], [-25.3, -2.4], [-27.2, -2.4], [-27.2, -8.9], [-36.6, -9]];
const LAID = [[[[-16.6, -10], [-16.6, -7.7], [6.3, -7.7], [7.7, -5], [8.3, -0.6], [8.6, -0.6], [8.05, -9.9]], PLANTED], [[[-16.4, -7.7], [-16.4, -5], [5.8, -5], [6.3, -7.7]], PALE], [rect(-19.6, 8.1, 2.1, 21), PALE], [[[-25.2, -2.3], [-26.7, 18.6], [-20.7, 18.6], [-20.7, -2.3]], PLANTED],
  [rect(4.95, 10.2, 5.4, 3.7), PLANTED], [rect(-8.2, 8.1, 15.5, 21), PALE], [rect(-8.2, 8.1, 15, 20.5), LAWN]];

export function build(k) {
  k.home(495, -1504); const f = k.at(495.5, -1503.98, -6.73, 35.2), n = f.near, F = k.F, P = { plain: true }, T = { flags: F.TRIM };
  const S = (wall, o = {}, win = {}) => k.style('glassy', { wall, trim: wall, roof: wall, mat: 'plain', ground: 'same', parapet: 0, glass: '#33464a', ...o, win: { type: 'none', ...win } });
  const red = S('#ab5445', { mat: 'clapboard', base: { h: 0.58, col: '#ab6054' } }), board = S('#b4532f', { mat: 'clapboard' }), clay = S('#bb5a36'), slat = S('#c65532'), shade = S('#6b3a30'), cream = S('#d9d4c6', { mat: 'ribs' }), soffit = S('#d9d4c6', { mat: 'clapboard' }), orange = S('#c4603a');
  const black = S('#2a2d32'), solar = S('#5a6a86', { roofMat: 'slate' }), rail = S('#aeb3b6'), stone = S(STONE), granite = S('#b1aeac'), white = S('#e6e5df'), planted = S(PLANTED);
  const glass = S('#2b2e32', {}, { type: 'curtain_wall', w: 1, h: 2 }), louvre = S('#8d4334', { doorCol: '#8d4334' }, { type: 'louvre', w: 1, h: 2 }), door = S('#8a4131', { doorCol: '#8a4131' }, { type: 'door', w: 1, h: 2 }), upper = S('#2b2e32', { floorH: 9 }, { type: 'curtain_wall', w: 1, h: 3, sp: 2.17, sill: 0.02 });
  // a front between two points of the plan, left to right as seen from outside: its zero is the left end
  const front = (a, b) => { const g = f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD); g.L = Math.hypot(b[0] - a[0], b[1] - a[1]); return g; };
  const top = c => ROOF[c][1] - EAVE, pane = (g, x, y, w, h, z = 0) => g.open(x, y, z, w, h, glass, { m: 0.05 }), slats = (g, x, y, w, h) => g.open(x, y, 0, w, h, louvre, { m: 0.03, proud: 0.07 });

  // a pane or louvre of any shape on a front, painted as one opening w wide and h high about x, from y up
  const shape = (g, L, s, x, y, w, h, z) => { const N = g.dir([0, 0, 1]), q = g.part; q.face(N[0], N[1], N[2], s, F.ONE, 0, 0); q.flat(L.map(p => g.pt([p[0], p[1], z])), L.map(p => [x - p[0], p[1] - y, h, w])); };

  roof(); outside(); portal(); court(); east(); ground();

  function roof() {
    const up = { flags: F.ROOF, out: [0, 1, 0] }, R = ROOF; f.face([R.nw, R.ne, R.cne, R.cnw], solar, up);
    const rest = [[R.nw, R.cnw, R.wa], [R.cnw, R.cw, R.wa], [R.nw, R.wa, R.sw], [R.ne, R.cne, R.ea], [R.cne, R.ce, R.ea], [R.ne, R.ea, R.se]]; for (const p of rest) f.face(p, solar, up);
    // the solar panels: pale joints along level courses, and up from one course to the next, every other one half a panel along
    const seam = S('#77839a'), DY = 0.75; for (const t of [[R.nw, R.ne, R.cne], [R.nw, R.cne, R.cnw], ...rest]) {
      const cut = y => { const r = []; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if (a[1] > y !== b[1] > y) { const q = (y - a[1]) / (b[1] - a[1]); r.push([a[0] + (b[0] - a[0]) * q, a[2] + (b[2] - a[2]) * q]); } } return r.length === 2 ? r : null; };
      const strip = (a, ya, b, yb) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L * 0.03, z = (b[0] - a[0]) / L * 0.03; if (L > 0.3) n.face([[a[0] - x, ya + 0.05, a[1] - z], [b[0] - x, yb + 0.05, b[1] - z], [b[0] + x, yb + 0.05, b[1] + z], [a[0] + x, ya + 0.05, a[1] + z]], seam, { out: [0, 1, 0] }); };
      for (let y = 6.72, j = 0; y < 11.6; y += DY, j++) { const c = cut(y), d = cut(y + DY); if (!c) continue; const [a, b] = c, L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; strip(a, y, b, y); if (!d) continue;
        const al = q => q[0] * u[0] + q[1] * u[1], off = -(d[0][0] - a[0]) * u[1] + (d[0][1] - a[1]) * u[0], lo = Math.max(al(a), Math.min(al(d[0]), al(d[1]))), hi = Math.min(al(b), Math.max(al(d[0]), al(d[1]))), a0 = al(a);
        for (let v = Math.ceil(lo / 6) * 6 + (j & 1) * 3; v < hi - 0.2; v += 6) { const p = [a[0] + u[0] * (v - a0), a[1] + u[1] * (v - a0)]; strip(p, y, [p[0] - u[1] * off, p[1] + u[0] * off], y + DY); } } }
    const ring = ['nw', 'ne', 'se', 'ea', 'ce', 'cne', 'cnw', 'cw', 'wa', 'sw'], low = c => [R[c][0], R[c][1] - EAVE, R[c][2]], wall = c => [WALL[c][0], top(c), WALL[c][1]];
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], out = [WALL[a][0] - R[a][0], 0, WALL[a][1] - R[a][2]].map((v, j) => -v - (j === 1 ? 0 : [WALL[b][0] - R[b][0], 0, WALL[b][1] - R[b][2]][j])); f.face([R[a], R[b], low(b), low(a)], black, { out }); f.face([low(a), low(b), wall(b), wall(a)], black, { out: [0, -1, 0] }); });
    for (const [a, b, x, z] of [['cne', 'cnw', 0, -0.25], ['cnw', 'cw', -0.25, 0], ['ce', 'cne', 0.25, 0]]) for (const s of [-1, 1]) { const A = [R[a][0] + x, R[a][1] + 0.08, R[a][2] + z], B = [R[b][0] + x, R[b][1] + 0.08, R[b][2] + z]; n.face([A, B, [B[0], B[1] + 0.16, B[2]], [A[0], A[1] + 0.16, A[2]]], rail, { out: [x * s, 0, z * s] }); } // the snow rails
  }

  function outside() {
    { const g = front(WALL.ne, WALL.nw); g.wall([0, 0], [g.L, 0], -4, [top('ne'), top('nw')], red, { foot: 0 }); // north: three rows; the louvres beside a window on one side or on both
      for (const [x, sides] of [[5.2, 'lr'], [12.3, 'lr'], [16.6, 'lr'], [21, 'lr'], [25.4, 'lr'], [29.7, 'l'], [34.05, 'r'], [38.1, 'l'], [42.7, 'r']]) for (const y of [0.25, 3.2, 6.35]) {
        if (x < 6 && y < 6) { pane(g, 2.6, y, 2.4, 2); slats(g, 4.6, y, 1.35, 2); continue; }
        pane(g, x, y, 1.25, 2); for (const s of sides) slats(g, x + (s === 'l' ? -1 : 1), y, 0.62, 2); }
      slats(g, 51.1, 1.1, 2.4, 7.1); g.open(48.8, 0, 0, 0.95, 2.1, door, { m: 0.05 }); }
    const V = -9.05, t = (V - WALL.nw[1]) / (WALL.sw[1] - WALL.nw[1]), high = top('nw') + (top('sw') - top('nw')) * t;
    { const g = front([-36.63, V], WALL.sw); g.wall([0, 0], [g.L, 0], -3, [high, top('sw')], red, { foot: 0 }); // west: two rows, glass in the left half, louvres in the right, one pair all louvres
      [1.43, 5.6, 9.75, 13.95, 18.15, 22.3, 26.35].forEach((x, i) => { for (const y of [0.62, 3.62]) if (i === 5) slats(g, x + 1.22, y, 2.4, 1.9); else { pane(g, x + 0.62, y, 1.2, 1.9); slats(g, x + 1.86, y, 1.15, 1.9); } });
      for (const x of [4.8, 17.1]) block(g.near, x, 0.09, 0.12, 0.14, 0.5, high + (top('sw') - high) * x / g.L, clay, 'flr'); }
    { const g = front(WALL.sw, WALL.wa); g.wall([0, 0], [g.L, 0], -3, [top('sw'), top('wa')], red, { foot: 0 }); const h = front(WALL.wa, WALL.cw); h.wall([0, 0], [h.L, 0], -3, [top('wa'), top('cw')], red, { foot: 0 }); // the west wing's gable
      const q = front(WALL.sw, WALL.cw); for (const x of [2, 4.7, 7.4]) for (const y of [0.62, 3.62]) { pane(q, x, y, 1.05, 1.9); for (const s of [-1, 1]) slats(q, x + s * 0.76, y, 0.34, 1.9); }
      shape(q, [[1.5, 6.75], [8.5, 6.75], [5, 8.5]], louvre, 5, 6.75, 9, 9, 0.07); } // louvres fill its peak
    { const g = front(WALL.ce, WALL.ea); g.wall([0, 0], [g.L, 0], -5, [top('ce'), top('ea')], red, { foot: 0 }); const h = front(WALL.ea, WALL.se); h.wall([0, 0], [h.L, 0], -5, [top('ea'), top('se')], red, { foot: 0 }); slats(g, 2.9, 8.05, 1.7, 1.1); slats(h, 3, 8.05, 1.7, 1.1); }
    { const g = front(WALL.se, WALL.ne), y = x => top('se') + (top('ne') - top('se')) * x / g.L; g.wall([0, 0], [13.5, 0], -5, [y(0), y(13.5)], red, { foot: 0 }); g.wall([13.5, 0], [21, 0], CEIL, [y(13.5), y(21)], red, { foot: 0 }); g.wall([21, 0], [g.L, 0], -5, [y(21), y(g.L)], red, { foot: 0 }); }
  }

  // The splayed corner: cream walls and a sloping cream ceiling close in on a big window, and under that the way goes on into the court
  function portal() {
    const X = -33.5, zn = -18.45, zs = -9, yn = 7.45, ys = 6.5, [a, b] = WALL.nw, H = top('nw'), V = [-36.63, -9.05], high = H + (top('sw') - H) * (V[1] - b) / (WALL.sw[1] - b), plain = { plain: true };
    f.wall([a, b], [X, zn], -3, [H, yn], cream, plain); f.wall([X, zn], [-27.2, -12.5], -3, CEIL, cream, plain); f.wall([-27.2, -8.9], [X, zs], -3, CEIL, cream, plain); f.wall([X, zs], V, -3, [ys, high], cream, plain);
    f.face([[a, H, b], [V[0], high, V[1]], [X, ys, zs], [X, yn, zn]], soffit, { out: [-1, -1, 0] });
    const g = front([X, zn], [X, zs]), L = g.L, y = x => yn + (ys - yn) * x / L, u = L / 6; g.wall([0, 0], [L, 0], 2.15, [yn, ys], black, P); block(g, L / 2, 0.09, L, 0.18, 2.15, CEIL, white, 'fu');
    const pan = (x0, x1, y0, y1) => { const d = 0.06, l = y1 ?? y(x0) - 0.12, r = y1 ?? y(x1) - 0.12; shape(g, [[x0 + d, y0 + d], [x1 - d, y0 + d], [x1 - d, r - d], [x0 + d, l - d]], glass, (x0 + x1) / 2, y0 + d, x1 - x0 - 2 * d, l - y0 - 2 * d, 0.03); };
    for (let i = 0; i < 6; i++) { const x = i * u; pan(x, x + u, 2.5, 3.05); pan(x, x + u, 3.05, 5.35); for (const t of [0, 0.5]) pan(x + t * u, x + (t + 0.5) * u, 5.35); }
    f.cap([[X, zn], [-27.2, -12.5], [-16.6, -12.5], [-16.6, -10.2], WALL.cnw, [-25.1, -2.4], [-27.2, -2.4], [-27.2, -8.9], [X, zs]], CEIL, orange, { flags: F.PLAIN, up: false });
    for (const [p, q, o] of [[[-27.2, -12.5], [-16.6, -12.5]], [[-16.6, -12.5], [-16.6, -10.1], 1], [[-27.2, -2.4], [-27.2, -8.9]], [[-25.2, -2.4], [-27.2, -2.4]]]) { const w = front(p, q); w.wall([0, 0], [w.L, 0], -3, CEIL, board, P); if (o) entry(w, w.L / 2); }
  }
  function entry(g, x) { pane(g, x, 0.03, 1.9, 2.3); block(g.near, x - 0.45, 0.09, 0.05, 0.05, 0.03, 2.3, black, 'flr'); block(g.near, x + 0.45, 0.09, 0.05, 0.05, 0.03, 2.3, black, 'flr'); }

  // The court's three fronts. bays: the edges of the bays; fill: what stands between the piers (G two panes, g pane and boards, b boards, - open); e: the height of the wall's top at both ends
  function court() {
    const run = (a, step, m, last) => [0, ...(a ? [a] : []), ...Array.from({ length: m }, (_, i) => a + (i + 1) * step), last].filter((v, i, r) => !i || v - r[i - 1] > 0.05);
    const side = (p, q, e, bays, fill, fin, joints) => {
      const g = front(p, q), m = g.near, L = g.L, y = x => e[0] + (e[1] - e[0]) * x / L; g.wall([0, 0], [L, 0], CEIL - 0.1, [y(0), y(L)], upper, { foot: CEIL - 0.1 });
      for (let i = 0; i + 1 < bays.length; i++) { const x0 = bays[i], x1 = bays[i + 1], w = x1 - x0, c = fill[i]; if (i) block(g, x0, -0.17, 0.42, 0.45, -3, CEIL - 0.1, clay); if (c === '-') continue;
        g.wall([x0, -0.3], [x1, -0.3], -3, CEIL, board, P); if (c === 'G') for (const t of [-1, 1]) pane(g, (x0 + x1) / 2 + t * 0.42, 0.05, 0.78, 2.2, -0.3); if (c === 'g') pane(g, x0 + 0.68, 0.05, 0.85, 2.2, -0.3); }
      // the louvres: a band below and a band above a clear strip, the upper one stepping up with the eave; behind them a dark red ground, which is what is left of them from afar
      const lo = 2.25, mid = 3.62, hi = 4.92, dy = 0.225, Z = 0.42, cuts = [0, ...joints.flatMap(j => [j]), L], secs = []; for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1]; if (b - a > 6) secs.push([a, (a + b) / 2], [(a + b) / 2, b]); else secs.push([a, b]); }
      for (const [a, b] of secs) { const N = Math.floor((Math.min(y(a), y(b)) - 0.1 - hi) / dy), end = hi + N * dy, w = b - a - 0.1, x = (a + b) / 2;
        for (const [y0, y1] of [[lo + 0.1, mid - 0.1], [hi, end - 0.05]]) block(g, x, 0.04, b - a, 0.06, y0, y1, shade, 'ftu');
        for (let i = 0; i <= 6; i++) block(m, x, Z - 0.08, w, 0.16, lo + i * dy, lo + i * dy + 0.09, slat, 'ftu'); for (let i = 0; i <= N; i++) block(m, x, Z - 0.08, w, 0.16, hi + i * dy, hi + i * dy + 0.09, slat, 'ftu');
        const c = Math.max(1, Math.round((b - a) / fin)); for (let i = 0; i <= c; i++) block(m, a + 0.05 + w * i / c, Z - 0.13, 0.07, 0.3, lo, end + 0.09, clay, 'flr'); }
      for (const j of joints) block(m, j, Z - 0.14, 0.14, 0.3, lo - 0.05, y(j), black, 'flr');
    };
    side(WALL.cnw, WALL.cne, [top('cnw'), top('cne')], run(1.3, 2.167, 14, 32.5), '----GGGGggggggg', 2.167, [7.8, 16.47, 25.13]);
    side(WALL.cw, WALL.cnw, [top('cw'), top('cnw')], [...Array.from({ length: 11 }, (_, i) => i * 2.2), 22.95, 24.75, 26.95, 28.9, 31], 'ggGGggggGbb----', 1.09, [8.8, 17.6]);
    side(WALL.cne, WALL.ce, [top('cne'), top('ce')], run(1.1, 2.17, 13, 30.92), 'bGGGG-----GGGGG', 1.09, [4.9, 13.6, 22.3]);
    const c = f.at(-24.35, -10.25, 45); block(c, 0, -0.1, 1.05, 0.5, -3, CEIL, clay); // the broad pier in the corner
  }

  // The passage under the east wing, open to the walk that goes down beside the raised terrace
  function east() {
    f.cap([[8.6, -0.2], [11.4, -0.2], [11.7, 4.9], [20.6, 0], [20.6, 7.5], [11.9, 7.5], [12.1, 12], [9.4, 12]], CEIL, orange, { flags: F.PLAIN, up: false });
    for (const [p, q, s, o] of [[[11.4, -0.2], [11.7, 4.9], board], [[11.9, 7.5], [12.1, 12], board], [[8.4, -0.2], [11.4, -0.2], board, 1], [[12.1, 12], [9.2, 12], board, 1], [[20.6, 7.5], [11.9, 7.5], cream], [[11.7, 4.9], [20.6, 0], cream]]) { const w = front(p, q); w.wall([0, 0], [w.L, 0], -3, CEIL, s, P); if (o) entry(w, w.L / 2); }
    const a = [20.6, 21.05], b = [35.6, 21.2], c = [36.4, -5.4], d = [20.6, 2.85]; f.prism([a, b, c, d], -6, 0, clay, { ...P, roof: stone });
    for (const [p, q] of [[a, b], [b, c], [c, d]]) { const g = front(p, q); block(g, g.L / 2, -0.15, g.L, 0.3, 0, 0.55, clay, 'fblrt'); if (p === a) for (const x of [6, 9.2, 12.2]) pane(g, x, -2.7, 0.95, 1.4); }
    for (const [x, z, w, l, t] of [[34.9, 12, 0.8, 10, 0], [32.2, 3.2, 3.4, 0.9, 62], [28.8, 4.6, 3.4, 0.9, 62]]) n.at(x, z, t).box(0, 0, w, l, 0, 0.5, clay, { ...P, roof: planted });
    for (const x of [28.6, 31.4, 34.2]) { for (let i = 0; i < 6; i++) block(n, x, 5.6 + i * 3, 0.1, 0.1, 0, 2.6, black); block(n, x, 13.1, 0.1, 15.1, 2.6, 2.75, black, 'lrtu'); } for (let i = 0; i < 6; i++) block(n, 31.4, 5.6 + i * 3, 5.7, 0.08, 2.62, 2.73, black, 'fbtu'); // the pergola
    const w = f.at(20.6, 1.4, 119.2); w.box(0, 4.4, 2.65, 8.8, -5, 0, stone, P); w.at(0, 8.8, 0, -2.72).steps(0, 0, 2.65, 17, stone, { rise: 0.16, run: 0.3 });
  }

  function ground() {
    // from the drive to the quadrangle: planting with looping pale walks, the paved square before the portal
    const way = (pts, w) => { const at = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p, [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]]; }); f.pave([...at.map(([p, o]) => [p[0] + o[0], p[1] + o[1]]), ...at.reverse().map(([p, o]) => [p[0] - o[0], p[1] - o[1]])], PALE); };
    f.pave([[-36.6, 31.4], [-36.6, -9], [-58, -9], [-60, -3], [-62, 12], [-62, 25.5], [-52, 27]], PLANTED); f.pave([[-36.6, 20.2], [-17.9, 20.6], [-17.9, 31.4], [-36.6, 31.4]], PLANTED); f.pave([[2.1, 21.2], [20.6, 21.2], [20.6, 26], [2.1, 31]], PLANTED);
    f.pave([[-49.5, -3.5], [-46.5, 0.5], [-49.5, 8.5], [-54, 14], [-60, 14.5], [-61, 6], [-57, -1.5], [-53, -5.5]], MEADOW); f.pave([[-42.4, 8.5], [-42.2, 19.4], [-44.3, 18.5], [-46.6, 14], [-47.3, 8.5], [-45.7, 5]], LAWN);
    way([[-17.9, 24.9], [-34, 25], [-41.6, 23.4], [-45.8, 20.5], [-48.6, 15.5], [-48.7, 10.3], [-46.8, 6.2], [-44.2, 2], [-44, -3.9], [-45, -9]], 2.2); way([[-46.6, 19.2], [-51, 17.4], [-56.7, 15.8], [-63.4, 16.7], [-70, 18.7], [-77, 21.5], [-82, 23.6]], 2.2); way([[-67.5, 17], [-67.7, 12], [-65.2, 4.5], [-61, -2.3], [-55.1, -8.1], [-53.5, -10]], 2.2);
    f.pave([[-27.4, -21.2], [-27.4, -23.2], [20.6, -22.6], [20.6, -20.6]], PLANTED);
    // east of the terrace: a walk along the quadrangle that loops round to the drive, two smaller loops, stepped seats before a lawn, a timber deck over beds of sand
    f.pave([[24.9, -15.7], [25.7, -19.2], [40.6, -20.9], [53.5, -25.8], [57.8, -24.7], [62.5, -21], [66.5, -14.7], [68.3, -5.8], [69.4, 7.6], [63, 11.7], [55.5, 20.1], [39.7, 27.8], [2.1, 29.4], [2.1, 22], [20.6, 21.3], [36.1, 21.3], [36.4, -5.4], [25.4, -0.7]], PLANTED);
    for (const r of [[[53.7, -13.2], [56.6, -13.1], [59.1, -10.5], [59.9, -6.4], [58.3, -3.3], [55.5, -1.7], [53.5, -4.8], [52.3, -8.9], [52.7, -11.9]], [[48, -12.5], [50.2, -12.8], [50.3, -8.7], [51.9, -3.8], [52.4, 0.7], [49.9, 0.2], [47.3, -3.3], [46.8, -8.3]]]) f.pave(r, LAWN);
    f.pave([[38.2, -6.3], [41.9, -3.5], [44.8, -0.5], [50.1, 1.9], [53.4, 2.3], [57.6, 1.4], [62.6, 1.3], [59.1, 7.5], [56.3, 8.2], [53.5, 6.1], [52, 3.7], [44.9, 0.8], [39.5, -2.4]], PALE);
    for (const r of [[[44.7, -15.7], [45.9, -15.4], [43.5, -11.2], [42.8, -6.9], [42.7, -3.1], [41.5, -3.4], [41.6, -7.6], [42.4, -11.5]], [[46.3, -12.3], [47.5, -11.7], [45.8, -7.2], [45.9, -1], [44.7, -1.3], [44.4, -7.1]]]) f.pave(r, STONE);
    f.pave([[36.5, 11.9], [51.4, 11.5], [51.3, 15.6], [36.6, 15.6]], '#d2b98a'); f.pave([[36.3, 3.6], [45.7, 4.1], [45.8, 5.3], [53.7, 5.4], [53.4, 10.7], [38.1, 10.8], [36.4, 10.6]], '#b08d63');
    way([[2, 25.1], [10.8, 25.4], [20.9, 25.4], [30.9, 24.8], [39.2, 23.3], [47.1, 19.8], [54.2, 15.2], [59.2, 8.8], [62.2, 1.7], [63.9, -5.2], [63.4, -11.8], [60.8, -17.5], [57.3, -22.1], [53, -26.2]], 2.3);
    way([[55.6, -0.8], [52.6, -4.7], [51.1, -10.4], [51.8, -15.5], [52.2, -19.4], [49.9, -21.2], [46.2, -20.4], [42.8, -17.4], [40, -12.9], [38.9, -7.3], [38.6, -3.9]], 2.1); way([[24.3, -4.7], [26, -9.9], [29.6, -15.4], [32.6, -17.9], [35.1, -16.9], [35.5, -13.6], [35.2, -8.5]], 1.8);
    way([[-69.6, 29.8], [-69.3, 20]], 1.8); way([[-47.3, 29.5], [-47.3, 21.8]], 1.8); // to the quadrangle's doors
    // The land and the paving the survey knows are the old car park, which falls 1.7 m across the court: so the court lies on a floor of its own, and the square before the portal on a tilted one just over the asphalt
    const Y = 0.06, own = {}; f.prism(FLOOR, -3, Y, stone, { ...P, under: false }); f.pave(FLOOR, null); LAID.forEach(([r, col], i) => f.cap(r, Y + (i < 5 ? 0.05 : i < 6 ? 0.07 : 0.12), own[col] ??= S(col)));
    for (const z of [23.8, 26]) f.face([[-17.9, Y, z], [-23, -1, z], [-17.9, -1, z]], stone, { out: [0, 0, z - 25] }); f.face([[-17.9, Y, 23.8], [-17.9, Y, 26], [-23, -1, 26], [-23, -1, 23.8]], stone, { out: [0, 1, 0] }); // down to the walk along the quadrangle
    const tilt = (x, z) => 0.01 + 0.0085 * (z + 9) + 0.0125 * (x + 36.6), square = r => { const p = r.map(([x, z]) => [x, tilt(x, z), z]); f.face(p, stone, { out: [0, 1, 0] }); p.forEach((a, i) => { const b = p[(i + 1) % p.length], m = r.reduce((v, q) => [v[0] + q[0] / r.length, v[1] + q[1] / r.length], [0, 0]); f.face([a, b, [b[0], b[1] - 0.6, b[2]], [a[0], a[1] - 0.6, a[2]]], stone, { out: [(a[0] + b[0]) / 2 - m[0], 0, (a[2] + b[2]) / 2 - m[1]] }); }); f.pave(r, null); };
    square([[-36.6, -9], [-55, -9], [-56.5, -14], [-50, -20], [-42, -23.4], [-36.6, -23.9]]); square([[-40.5, -9], [-43.1, -9], [-43.1, -1], [-40.5, -1]]); f.box(-32.1, -22.6, 9, 2.4, -1, 0.02, stone, P);
    const on = (x, z, t) => f.at(x, z, t, Y), land = (x, z, t) => x < -38 && z < -8 ? f.at(x, z, t, tilt(x, z)) : onLand(f, x, z, t);
    // granite benches in blocks: middle, length, blocks, turn
    const bench = (g, L, m) => { for (let i = 0; i < m; i++) block(g.near, (i + 0.5) * L / m - L / 2, 0, L / m - 0.06, 0.75, -0.3, 0.55, granite, 'fblrt'); };
    bench(on(-3.8, 18), 3.9, 3); bench(on(-11.7, 18), 3.8, 3); bench(on(-21.2, 1.6, 90), 3.5, 2); bench(on(-21.5, 8.6, 90), 5.6, 3);
    bench(land(-40.4, -8.8), 4, 2); bench(land(-41, -17.8, 90), 2.4, 2); bench(land(-43.2, -13.6), 2.7, 2); bench(land(-49, -13.4), 2.7, 2);
    for (const [x, z, r, h, t] of [[2, 3.1, 0.75, 1.05, 20], [4, 2.2, 0.78, 1.35, 50], [4.2, 4.4, 0.85, 0.75, 5]]) { const g = on(x, z, t); g.loft(ngon(0, 0, r, 5), -0.1, ngon(0.06, 0, r * 0.93, 5), h, white, { flags: F.PLAIN, top: true }); } // "Confluence"
    for (const [x, z, c] of [[-19.2, -1.9, 1], [-3.3, -5.2, 1], [2.5, 8.4, 1], [-14.4, 22.5, 1], [-41.9, -22.1], [-40.6, -7.4], [-47.6, 6.6]]) { const g = (c ? on : land)(x, z).near; g.lathe(0, 0, [[0.1, -0.2], [0.1, 2.6], [0.06, 2.7], [0.05, 4.2]], black, { n: 6 }); g.lathe(0, 0, [[0.05, 4.2], [0.3, 4.4], [0.3, 4.47], [0, 4.5]], black, { n: 8 }); } // lamps
    for (const x of [-17.1, -16.2, -15.1, -5.9, -4.8, -0.5, 0.5, 1.7]) { const g = on(x, -6.6).near; block(g, 0, 0.1, 0.55, 0.6, 0.28, 0.36, white, 'fblrt'); block(g, 0, -0.25, 0.55, 0.08, 0, 1, white, 'fblrt'); for (const s of [-1, 1]) block(g, s * 0.33, 0.08, 0.1, 0.7, 0, 0.58, white, 'fblrt'); }
    { const g = land(-38.9, 14.4); for (const [x, z, w, d] of [[-1.9, 0, 0.1, 6.3], [0, 3.1, 3.8, 0.1], [0, -3.1, 3.8, 0.1]]) block(g, x, z, w, d, -1.5, 1.9, black, 'fblrt'); for (const x of [-0.9, 0.8]) for (const z of [-1.9, 0, 1.9]) g.near.loft(rect(x, z, 1.3, 1.5), -0.2, rect(x, z, 0.9, 1.2), 2.2, rail, { flags: F.PLAIN, top: true }); } // the fenced plant beside the west wing
  }
}
