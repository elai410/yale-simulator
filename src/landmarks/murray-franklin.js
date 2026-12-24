// Pauli Murray and Benjamin Franklin Colleges (Robert A. M. Stern, opened 2017), either side of Prospect Walk: brick and limestone
// Gothic after James Gamble Rogers. The measured ranges stay; modelled here are the towers (Bass Tower's lantern reaches 57 m), the
// dining halls, the gates, the coped gables, the chimneys and the slate-hung fronts of Franklin's north court.
import { chamfer, ngon, offset, rect } from '../landmark-kit.js';
import { archRing, balustrade, block as solid, chimney, gardenWall, gateway, iron, lamp, passage, place, portal } from './college-parts.js';

export const name = 'Pauli Murray and Benjamin Franklin Colleges';
const BRICK = { wall: '#9d6854', mat: 'brick', trim: '#d0c7b5', roof: '#728488', glass: '#434d5b', crenel: 0 }, LIME = { wall: '#cdc4b2', mat: 'ashlar', trim: '#d8cfbe', roof: '#aaa294', roofMat: 'flat' };
const RANGE = ['brickGothic', { ...BRICK, win: { type: 'tudor', w: 1.9, h: 1.65, sp: 3.5, sill: 0.95 }, floorH: 3.2 }];
export const styles = { r5424657: RANGE, r5424658: RANGE, m6237: RANGE };
export const gone = ['m6236'], replaces = gone; // trees in Franklin's court, taken for a building
const M = [138.46, -578.11, -6.18], B = [148.59, -475.01, -9.45], near = (f, ...p) => p.map(([x, z]) => place(...f)(rect(x, z, 0.7, 0.7))); // roofs are cut by their middles: a small square round each
export const cuts = [
  ...near(M, [-61.8, 32.3], [-57.35, 27.1], [-60.4, 27.5], [-65.4, 32.7], [-55.4, 29.9], [79.7, 12.6], [83.65, 6.67], [83.2, 4.3], [85.8, 7.2], [79.8, 16.6], [86, 4.9], // Bass Tower, the tower on Prospect Street
    [-12.3, -35.8], [-8.4, -36.6], [-60.2, -29.5], [-57.2, -29.6], [-35.6, -18.2], [-36.2, -19.2], [-38.1, -17.7], [47.8, 19.2]), // two gables on Sachem Street, the block with the stone bay in the west court
  ...near(B, [52.2, -36.5], [39.5, -13.5], [22, -47.2], [26.5, -45.9], [-8.6, -43.8], [41.1, -53.7], [43.1, -48.9], [43.3, -51], [50.4, 55.5], [45.9, 55.9], [51.3, 59.7]), // the dining hall's bay and porch, the gate tower, Franklin's tower
];

export function build(k) {
  const F = k.F, P = { plain: true }, U = { plain: true, top: false }, FACES = [0, 90, 180, 270], out = j => j !== 2; // out: no back
  const own = (win, o) => k.style('brickGothic', { ...BRICK, base: null, door: 0, ...o, win: { w: 1, h: 2, sp: 9, sill: 1, type: 'none', ...win } });
  const brick = own(), stone = own({}, LIME), range = k.style(...RANGE), lead = own({ type: 'tudor' }), arch = own({ type: 'arched' }), great = own({ type: 'tracery' }), slot = own({ type: 'door' }, { doorCol: '#5b5a5c' }), oak = own({ type: 'door' }, { doorCol: '#6a4a33' });
  const hung = own({ type: 'tudor', w: 2.1, h: 1.5, sp: 3.5, sill: 0.7 }, { wall: '#7c868a', mat: 'clapboard', floorH: 3.2 }); // slates hung on the top storey
  const slab = (f, x, z, w, d, y0, y1, s, o) => f.box(x, z, w, d, y0, y1, s, { ...U, sides: j => out(j) ? null : false, ...o });
  // long and short stones up a corner that points towards sx, sz
  const quoins = (f, x, z, sx, sz, y0, y1, h = 0.9, a = 1.05, b = 0.55) => { const n = Math.round((y1 - y0) / h); for (let i = 0; i < n; i++) { const [w, d] = i % 2 ? [a, b] : [b, a], y = y0 + (y1 - y0) * i / n; f.near.box(x - sx * (w / 2 - 0.05), z - sz * (d / 2 - 0.05), w, d, y, y + h - 0.06, stone, { ...U, sides: j => j === (sz > 0 ? 0 : 2) || j === (sx > 0 ? 1 : 3) ? null : false }); } };
  // stone copings on a gable: its left foot, apex and right foot as seen from outside, each [x, z, y]; or one rake alone
  const coped = (f, ...rows) => { for (const [xl, zl, yl, xm, zm, ym, xr, zr, yr, knees = true] of rows) for (const [p, q] of [[[xl, zl, yl], [xm, zm, ym]], [[xm, zm, ym], [xr, zr, yr]]]) { if (q[0] === undefined) continue;
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L], v = (a, o, y) => [a[0] + n[0] * o, a[2] + y, a[1] + n[1] * o], T = { flags: F.TRIM };
    f.face([v(p, 0.12, -0.3), v(q, 0.12, -0.3), v(q, 0.12, 0.42), v(p, 0.12, 0.42)], stone, { ...T, out: [n[0], 0, n[1]] }); f.face([v(p, 0.12, 0.42), v(q, 0.12, 0.42), v(q, -0.36, 0.42), v(p, -0.36, 0.42)], stone, { ...T, out: [0, 1, 0] }); f.face([v(p, -0.36, -0.2), v(q, -0.36, -0.2), v(q, -0.36, 0.42), v(p, -0.36, 0.42)], stone, { ...T, out: [-n[0], 0, -n[1]] });
    const e = p[2] < q[2] ? p : q; if (knees) f.near.at(e[0], e[1], Math.atan2(n[0], n[1]) * 180 / Math.PI).box(0, -0.1, 0.62, 0.56, e[2] - 0.75, e[2] + 0.46, stone, P); // the kneeler
  } };

  k.home(110, -565); const m = k.at(...M, -0.9), t = m.at(-61, 30.3, 22.98), tn = t.near; // Pauli Murray. t: Bass Tower
  { const A = 6, D = 5.55, pier = (a, c, i, o = 0) => offset([[i, a], [a - c, a], [a, a - c], [a, i], [i, i]], o), low = pier(A, 0.95, 3.2), up = pier(5.45, 0.9, 3.4);
    for (const a of FACES) {
      const s = t.at(0, 0, a), n = s.near, gate = a % 180 !== 0, c = a === 90 ? 1.45 : 0, w = a === 90 ? 3 : 3.3;
      // the corner piers: brick between strips of stone, a stone cap where they grow slimmer, a pinnacle
      s.prism(low, -3.5, 33.3, brick, U); s.loft(low, 33.1, offset(low, 0.32), 33.6, stone, { flags: F.PLAIN }); s.prism(offset(low, 0.32), 33.6, 34.3, stone, U); s.loft(offset(low, 0.32), 34.3, up, 35, stone, { flags: F.TRIM });
      s.prism(up, 34.6, 43.1, brick, U); s.prism(rect(4.42, 4.42, 1.75, 1.75), 42.6, 44.3, stone, P); n.band(rect(4.42, 4.42, 1.75, 1.75), 44.1, 0.22, 0.12, stone); s.pinnacle(4.5, 4.5, 44.2, 0.95, 3.2, stone, { shaft: 0.3 }); s.at(3.7, 3.7, 45).box(0, 0, 0.6, 2, 41, 44.6, stone, P);
      for (const q of [-1, 1]) { slab(s, q * 3.46, A, 0.56, 0.12, -3.5, 33.3, stone); slab(s, q * 4.86, A, 0.34, 0.12, -3.5, 33.3, stone); slab(s, q * 3.59, 5.45, 0.42, 0.12, 34.8, 42.7, stone); }
      for (const y of [15, 19.4, 26.5]) n.band(low, y, 0.24, 0.12, stone, { slope: 0.08 });
      // the wall between them, with the way through at its foot on two sides
      if (gate) { s.wall([-3.2, D], [c - 2.6, D], -3.5, 5.5, stone, P); if (!c) s.wall([2.6, D], [3.2, D], -3.5, 5.5, stone, P); s.at(c, D).arches([Math.max(-2.6, -3.2 - c), 0], [Math.min(2.6, 3.2 - c), 0], -3.5, 5.5, stone, { w, spring: 5.4, rise: 1.4, depth: 0.7 }); s.wall([-3.2, D], [3.2, D], 5.5, 30.6, brick, P); archRing(n, c, D, w, -2.6, 1.9, 1.4, 0.4, 0.16, stone); n.box(0, D, 6.4, 0.4, 5.4, 5.75, stone, P); }
      else s.wall([-3.2, D], [3.2, D], -3.5, 30.6, brick, P);
      for (const x of [-2.1, -1.15, 1.15, 2.1]) n.open(x, 12.5, D, 0.58, 1.6, arch, { rise: 0.29, m: 0.16, proud: 0.08 });
      // three tiers of four lights in a stone bay, a great round-headed window over them, two times three small ones
      s.loft(rect(0, D, 4.3, 0.1), 14.2, rect(0, D + 0.24, 4.44, 0.48), 15, stone, { flags: F.PLAIN }); s.box(0, D + 0.24, 4.44, 0.48, 15, 25.5, stone, P); n.band(rect(0, D + 0.24, 4.44, 0.48), 25.3, 0.3, 0.12, stone); for (const y of [16.05, 19.6, 23.1]) s.open(0, y, D + 0.48, 3.46, 2.05, lead, { m: 0.12, proud: 0.05 });
      for (let i = -2; i <= 2; i++) for (const y of [18.2, 21.75]) slab(n, i * 0.86, D + 0.48, 0.09, 0.12, y, y + 1.3, stone);
      s.open(0, 26.5, D, 3.23, 3.1, great, { rise: 1.61, m: 0.62, proud: 0.12 }); s.box(0, 5.4, 6.7, 0.62, 30.5, 35.1, stone, P); for (const x of [-2.5, -1.64, -0.78, 0.78, 1.64, 2.5]) n.open(x, 31.2, 5.71, 0.5, 1.75, arch, { rise: 0.25, m: 0.1 });
      // the belfry: a pair of deep round arches under a pierced parapet, louvres behind
      s.at(0, 5.12).arches([-3.4, 0], [3.4, 0], 35.1, 41.1, brick, { n: 2, w: 1.95, spring: 3.8, rise: 1, depth: 1.1, back: false, trim: stone });
      for (const x of [-1.7, 1.7]) { archRing(n, x, 5.12, 1.95, 35.1, 38.9, 1, 0.42, 0.12, stone); s.open(x, 35.3, 4.1, 0.62, 3.3, slot, { rise: 0.31, m: 0.12 }); }
      slab(s, 0, 5.24, 0.42, 0.5, 34.8, 42.8, stone); n.pinnacle(0, 5.24, 42.2, 0.42, 1.7, stone); s.box(0, 5.02, 6.8, 0.3, 40.9, 42.1, stone, P); for (const x of [-2.7, -2.05, -1.4, -0.75, 0.75, 1.4, 2.05, 2.7]) n.open(x, 41.25, 5.17, 0.36, 0.58, slot, { m: 0, proud: 0.05 });
      // the lantern: one open arch a side between octagonal piers, a smaller storey with finials above
      s.at(0, 3.42).arches([-2.5, 0], [2.5, 0], 43.6, 51.3, stone, { w: 2.14, spring: 4, rise: 1.07, depth: 0.7 }); s.wall([-2.5, 3.42], [2.5, 3.42], 41, 43.6, stone, P); archRing(n, 0, 3.42, 2.14, 43.7, 47.6, 1.07, 0.85, 0.14, stone, { n: 4 });
      const e = x => ngon(3.02, 3.02, x / Math.cos(Math.PI / 8), 8); s.prism(e(0.76), 41, 50.7, stone, U); n.band(e(0.76), 50.45, 0.35, 0.14, stone); s.spire(e(0.84), 50.8, 52.6, stone, { flags: F.TRIM });
      n.open(0, 52.2, 2.68, 0.95, 1.35, slot, { rise: 0.47, m: 0.2, proud: 0.08 }); s.pinnacle(2.36, 2.36, 51.7, 0.86, 5.5, stone, { shaft: 0.64 });
    }
    t.box(0, 0, 8.2, 8.2, 34, 41, stone, P); t.cap(chamfer(0, 0, 10.6, 10.6, 0.8), 41, stone); t.cap(rect(0, 0, 6.7, 6.7), 43.6, stone); t.cap(rect(0, 0, 6.7, 6.7), 51.1, stone, { flags: F.PLAIN, up: false }); t.box(0, 0, 7.4, 7.4, 51.2, 51.75, stone, { flags: F.TRIM }); t.box(0, 0, 5.36, 5.36, 51.75, 54.9, stone, P); tn.band(rect(0, 0, 5.36, 5.36), 54.65, 0.28, 0.14, stone);
    passage(t.at(0, -0.725, -82.55, -2.4), 3.1, 4.3, 1.4, 5.5, -5.5, stone); t.light(0, 41, 0, 9, 17, 0.55); t.light(0, 0, 0, 13, 40, 0.3); }

  // A block of brick with rows of windows: X, Z half its size, up to H; above `set` it steps back behind a band of stone. cols: windows
  // across each face [front, right, back, left]; rows: their sills; holes: { face: where a gate goes through }
  const block = (f, X, Z, H, set, cols, rows, holes = {}) => {
    f.box(0, 0, X * 2, Z * 2, -3.4, set, brick, { ...U, sides: j => j in holes ? false : null }); for (const [j, c] of Object.entries(holes)) { const s = f.at(0, 0, j * 90), D = j % 2 ? X : Z, W = j % 2 ? Z : X; s.wall([-W, D], [c - 1.4, D], -3.4, set, brick, P); s.wall([c + 1.4, D], [W, D], -3.4, set, brick, P); s.wall([c - 1.4, D], [c + 1.4, D], 4.6, set, brick, P); } f.box(0, 0, X * 2 - 0.36, Z * 2 - 0.36, set, H, brick, P); f.loft(rect(0, 0, X * 2 + 0.24, Z * 2 + 0.24), set, rect(0, 0, X * 2 - 0.4, Z * 2 - 0.4), set + 0.5, stone, { flags: F.TRIM }); f.band(rect(0, 0, X * 2, Z * 2), set - 0.32, 0.32, 0.12, stone);
    f.parapet(rect(0, 0, X * 2 - 0.3, Z * 2 - 0.3), H, 0.75, brick, { th: 0.4 }); f.near.band(rect(0, 0, X * 2 - 0.3, Z * 2 - 0.3), H + 0.6, 0.2, 0.08, stone); f.near.band(rect(0, 0, X * 2 - 0.36, Z * 2 - 0.36), H - 0.5, 0.14, 0.06, stone);
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) quoins(f, sx * X, sz * Z, sx, sz, 0, set - 0.4);
    FACES.forEach((a, i) => { const n = f.at(0, 0, a).near, d = i % 2 ? X : Z; for (const x of cols[i]) for (const y of rows) if (!(i in holes) || y > 5.5 || Math.abs(x - holes[i]) > 3.9) n.open(x, y, y > set ? d - 0.18 : d, 1.45, 1.75, lead, { m: 0.18 }); });
  };
  // the tower on Prospect Street, with the college's street gate under it and a taller stair tower beside it
  { const p = m.at(80.3, 11.1, -5), E = p.at(0, 0, 90), n = E.near, X = 5.85, Z = 5.45, c = -0.95; // E: the street front, +x northwards
    block(p, X, Z, 24.55, 21.1, [[-3.7, 0, 3.7], [], [-3.6], [-3.6, 0, 3.6]], [2.6, 5.8, 9, 12.2, 15.4, 18.4, 21.9], { 1: c, 3: -c });
    slab(E, c, X, 4.3, 0.56, 5.6, 15.3, stone, { top: true }); for (const y of [6.4, 9.4, 12.4]) E.open(c, y, X + 0.28, 3.4, 1.95, lead, { m: 0.1, proud: 0.05 }); n.band(rect(c, X, 4.3, 0.56), 15.1, 0.3, 0.1, stone); n.band(rect(c, X, 4.3, 0.56), 5.5, 0.3, 0.12, stone);
    n.open(c - 0.3, 16, X, 1.5, 1.75, lead, { m: 0.2 }); n.open(c, 18.5, X, 2.9, 1.85, lead, { m: 0.2 }); slab(n, c, X - 0.18, 2.9, 0.2, 21.7, 24.6, stone); n.open(c, 21.95, X - 0.08, 2.5, 1.95, lead, { m: 0.05, proud: 0.05 }); for (const q of [-1.1, 0, 1.1]) n.box(c + q, X - 0.16, 0.5, 0.12, 24.65, 25.1, stone, P);
    for (const [f, q] of [[E, c], [p.at(0, 0, 270), -c]]) { slab(f, q - 2.2, X, 1.6, 0.5, -1.8, 5.5, stone); slab(f, q + 2.2, X, 1.6, 0.5, -1.8, 5.5, stone); } // the gate's stone flanks; the arch itself is below
    p.box(2.7, -4.3, 7, 5.8, -1.8, 29.1, brick, P); p.parapet(rect(2.7, -4.3, 7.1, 5.9), 29.1, 0.35, brick, { th: 0.42, crenel: 1.45, merlon: 0.65 }); p.near.band(rect(2.7, -4.3, 7, 5.8), 28.3, 0.2, 0.1, stone); for (const [x, z, sx, sz] of [[6.2, -1.4, 1, 1], [-0.8, -7.2, -1, -1], [-0.8, -1.4, -1, 1]]) quoins(p, x, z, sx, sz, z < -2 ? 0 : 21.5, 28.2); quoins(p, 6.2, -7.2, 1, -1, 0, 16.6);
    for (const y of [6.4, 9.1, 11.8, 14.5]) n.open(3.6, y, 6.2, 0.36, 1.1, slot, { m: 0.13 }); for (const y of [18.4, 22.9]) n.open(3.4, y, 6.2, 0.7, 2.1, slot, { m: 0.24 });
    const g = p.at(5.85, -6.85); g.lathe(0, 0, [[0.15, 16.4], [0.7, 17.2], [1.24, 17.9], [1.24, 18.25], [1.08, 18.3], [1.08, 30], [1.22, 30.2], [1.22, 30.75], [0, 30.75]], brick, { n: 12 }); g.near.lathe(0, 0, [[0.16, 16.38], [0.73, 17.2], [1.27, 17.88], [1.27, 18.3], [1.08, 18.34]], stone, { n: 12 }); g.near.band(ngon(0, 0, 1.08, 12), 21.9, 0.22, 0.08, stone); g.lathe(0, 0, [[1.09, 29.9], [1.26, 30.15], [1.26, 30.85], [0.9, 30.85]], stone, { n: 12 }); for (let i = 0; i < 6; i++) g.at(0, 0, i * 60).box(0, 1.06, 0.66, 0.4, 30.85, 31.4, stone, P);
    for (const [q, d] of [[c, 0], [-c, 180]]) { const f = p.at(0, 0, 90 + d); f.at(q, X + 0.27).arches([-1.45, 0], [1.45, 0], -1.8, 5.5, stone, { w: 2.7, spring: 3.9, rise: 1.1, depth: 0.7 }); archRing(f.near, q, X + 0.27, 2.7, -1.2, 2.1, 1.1, 0.34, 0.14, stone); }
    passage(E.at(c, 0), 2.7, 2.1, 1.1, X - 0.3, -X + 0.3, stone); }
  // the dining hall on Prospect Walk: great windows between deep stepped buttresses, each carrying a pinnacle
  { const h = m.at(-35.95, 42.75, 9.83), n = h.near, L = 22.8; h.wall([-L / 2, 0.2], [L / 2, 0.2], -1.8, 8.6, brick, P); slab(n, 0, 0.2, L, 0.24, 1.35, 1.6, stone, { top: true }); slab(n, 0, 0.2, L, 0.3, 8.25, 8.6, stone);
    for (let i = 0; i <= 6; i++) { const x = (i - 3) * 3.62;
      h.buttress(x, 0.1, -1.8, 9.2, 0.96, 1.85, brick, { steps: [[2.7, 1.95], [7.6, 1.5], [9.2, 0.55]] }); h.pinnacle(x, 1.0, 7.1, 0.42, 3.5, stone, { shaft: 0.4 });
      slab(n, x, 1.6, 1.04, 0.14, 5.1, 5.55, stone); slab(n, x, 2.05, 1.08, 0.14, 2, 2.45, stone); for (const y of [7.0, 7.5]) n.box(x, 0.85, 1.06, y > 7.2 ? 1 : 1.42, y - 0.25, y, stone, P);
      if (i < 6) h.open(x + 1.81, 2.1, 0.2, 2.15, 5.2, great, { rise: 0.85, m: 0.22, proud: 0.08 }); } }
  // the gable that ends the tall range beside it, with a stone bay two storeys high
  { const g = m.at(-17.25, 29.15, -1), n = g.near; g.wall([-5.15, 0.3], [0, 0.3], -1.8, [16.6, 21], brick, P); g.wall([0, 0.3], [5.15, 0.3], -1.8, [21, 16.6], brick, P); coped(g, [-5.2, 0.3, 16.5, 0, 0.3, 21, 5.2, 0.3, 16.5]); for (const q of [-1, 1]) { quoins(g, q * 5.15, 0.3, q, 1, 0, 16.3); g.wall([q * 5.15, q > 0 ? 0.3 : -0.4], [q * 5.15, q > 0 ? -0.4 : 0.3], -1.8, 16.6, brick, P); }
    const r = [[-2.3, 0.3], [-1.3, 1.5], [1.3, 1.5], [2.3, 0.3]]; g.prism(r, -1.8, 12.5, stone, P); for (const y of [4.6, 8.4, 12.1]) n.band(r, y, 0.25, 0.12, stone); for (const y of [1.5, 5.4, 9.2]) { g.open(0, y, 1.5, 2.2, 2.5, lead, { m: 0.1 }); for (const q of [-1, 1]) n.open(q * 1.8, y, 0.9, 0.95, 2.5, lead, { turn: q * 50, m: 0.1 }); }
    for (const x of [-0.7, 0.7]) n.open(x, 13.9, 0.3, 0.95, 2.2, great, { rise: 0.6, m: 0.2 }); n.box(0, 0.36, 0.9, 0.12, 17.6, 18.9, stone, P); for (const x of [-3.35, 3.35]) for (const y of [2, 5.4, 8.8, 12.2]) n.open(x, y, 0.3, 1.2, 1.7, lead, { m: 0.18 }); }
  // beside the street tower: a stone bay under a slate cone
  { const g = m.at(79.2, 24.5), o = r => ngon(0, 0, r / Math.cos(Math.PI / 8), 8); g.prism(o(2.45), -1.8, 6.5, stone, P); g.near.band(o(2.45), 6.25, 0.3, 0.14, stone); g.near.band(o(2.45), 3.1, 0.2, 0.08, stone); g.spire(o(2.75), 6.45, 9.9, range); for (let i = -1; i < 4; i++) for (const y of [0.9, 3.9]) g.near.at(0, 0, i * 45).open(0, y, 2.45, 1.35, 1.75, lead, { m: 0.14 }); }
  coped(m, [-79.2, -21.6, 9.7, -84.4, -19.4, 14.4, -88.5, -17.6, 10.1], [28.3, 24.9, 12.7, 33.3, 25.4, 17.3, 38.4, 25.8, 12.3], [73.7, 21.7, 12.8, 78.5, 22.2, 17.6, 83.3, 23, 13.6], [17.4, 22.1, 6.4, 20.2, 22.4, 9.3, 23.4, 22.7, 6.4], [42.8, 24.6, 6.3, 45.9, 24.9, 8.9, 48.8, 25.2, 6.5], [66.7, 26.7, 6.2, 70, 27, 8.9, 73.3, 27.3, 6.2], [25.2, 11, 5.9, 21.5, 10.7, 8.9, 18, 10.4, 6], [0.4, 8.6, 5.9, -3.4, 8.3, 8.9, -7.1, 7.9, 5.8], [13, -18.8, 11.1, 9.6, -20.5, 14.2, 6.5, -20.9, 11.6], [88.5, -17.4, 12.1, 83.4, -17.8, 17.2]);
  for (const [d, o] of [[0, 1], [-0.42, -1]]) m.face([[33.3, 16.05, 25.42 + d], [38.4, 11.85, 25.84 + d], [38.4, 12.35, 25.84 + d], [33.3, 17.35, 25.42 + d]], brick, { out: [0, 0, o] }); // the second one's right half, up to a metre lower in the survey
  // gabled wings on Sachem Street: the middle of the front wall, the way it faces, half its width, eaves, apex, how far the roof runs back
  const wing = (x, z, turn, r, ye, ya, D) => { const g = m.at(x, z, turn); g.at(0, -D / 2 - 0.2, 90).gable(0, 0, D, r * 2, ye, ya - ye, range, { ends: false }); g.wall([-r, 0], [r, 0], -1.8, ye, range, { foot: 0 }); g.wall([-r, 0], [0, 0], ye, [ye, ya], brick, P); g.wall([0, 0], [r, 0], ye, [ya, ye], brick, P);
    for (const q of [-1, 1]) g.wall([q * r, q > 0 ? 0 : -D], [q * r, q > 0 ? -D : 0], -1.8, ye, range, { foot: 0 }); coped(g, [-r - 0.05, 0, ye, 0, 0, ya, r + 0.05, 0, ye]); return g.near; };
  wing(-11.25, -39.16, -171.2, 5.6, 15.6, 20.2, 8.2).open(0, 14.4, 0, 2.2, 2, lead, { m: 0.2 }); wing(-59, -31, 174.9, 4.1, 8.6, 12.15, 6).open(0, 8, 0, 1.3, 1.6, lead, { m: 0.18 });
  // ---- the west court, after the one good photograph of it. The stone arcade before the dining hall: a door at each end, three
  // round-headed windows between them, lanterns on the piers, a parapet pierced over every opening; a low gable behind its middle
  { const a = m.at(-38.4, 22.62, -172.2), n = a.near, S = 3.65, X = 10, Z = 0.5, glow = lamp(k), dark = iron(k);
    a.arches([-2.5 * S, Z], [2.5 * S, Z], -1.8, 3.8, stone, { n: 5, w: 1.9, spring: 4.4, rise: 0.92, depth: 0.42, back: false }); a.box(0, Z / 2, X * 2, Z, 3.8, 5.3, stone, { ...P, sides: j => j === 2 ? false : null });
    for (const q of [-1, 1]) { a.wall(q < 0 ? [-X, Z] : [2.5 * S, Z], q < 0 ? [-2.5 * S, Z] : [X, Z], -1.8, 3.8, stone, P); a.wall([q * X, q < 0 ? 0 : Z], [q * X, q < 0 ? Z : 0], -1.8, 3.8, stone, P); }
    solid(n, 0, Z + 0.05, X * 2 + 0.2, 0.2, 3.7, 3.95, stone, 'flrtu', F.TRIM); solid(n, 0, Z + 0.1, X * 2 + 0.44, 0.44, 4.25, 4.46, stone, 'flrtu', F.TRIM); solid(n, 0, Z - 0.1, X * 2 + 0.2, 0.44, 5.22, 5.42, stone, 'fblrtu', F.TRIM);
    for (let i = -3; i < 3; i++) { const x = (i + 0.5) * S; slab(n, x, Z, 0.8, 0.18, -1.8, 3.7, stone); n.prism(ngon(x, Z + 0.3, 0.15, 6), 1.75, 2.17, glow, { ...U, flags: F.GLOW }); n.spire(ngon(x, Z + 0.3, 0.21, 6), 2.17, 2.36, dark); solid(n, x, Z + 0.2, 0.07, 0.3, 1.66, 1.75, dark, 'flrtu'); }
    for (let i = -2; i <= 2; i++) { const x = i * S; for (const d of [-0.74, -0.32, 0, 0.32, 0.74]) n.open(x + d, Math.abs(d) > 0.5 ? 4.62 : 4.7, Z, 0.17, Math.abs(d) > 0.5 ? 0.42 : 0.24, slot, { m: 0, proud: 0.05 });
      if (i % 2 || !i) { a.open(x, 0.1, 0.1, 1.94, 3.44, arch, { rise: 0.94, m: 0 }); solid(n, x, 0.3, 1.9, 0.4, -1, 0.16, stone, 'ft'); for (const q of [-1, 1]) solid(n, x + q * 0.33, 0.2, 0.09, 0.08, 0.1, 3.4, stone, 'flr'); for (const y of [0.85, 2.58]) solid(n, x, 0.2, 1.9, 0.1, y, y + 0.1, stone, 'ftu'); } else a.open(x, -0.25, 0.1, 1.94, 3.79, oak, { rise: 0.94, m: 0 }); }
    a.wall([-1.72, 0.1], [1.32, 0.1], 5.2, [6.95, 7.85], stone, P); a.wall([1.32, 0.1], [3.83, 0.1], 5.2, [7.85, 7.05], stone, P); coped(a, [-1.8, 0.1, 6.9, 1.32, 0.1, 7.85, 3.9, 0.1, 7]);
    // the dining hall's end chimneys and the slate-hung stack on its court side
    for (const [x, z] of [[-26.2, 34.4], [-49, 38.3]]) chimney(m.at(x, z, 9.8), 0, 0, 1.5, 3.2, 8, 15.6, brick, { trim: stone, top: brick, flues: 3, cap: 0.9 }); m.at(-38.1, 29.9, 9.8).box(0, 0, 2.4, 2.5, 5, 11.2, hung, { ...P, foot: 5 }); coped(m, [-24.6, 40.8, 8.7, -25.9, 34.4, 12.4, -25.5, 28.1, 8.8]); }
  // the gabled pavilion opposite: a stone bay two storeys high, pinnacles at the gable's feet
  { const p = m.at(-55.63, -11.53, 6.6), n = p.near, X = 4.17, z = 0.12; p.wall([-X, z], [X, z], -1.8, 7.5, brick, P); p.wall([-X, z], [0, z], 7.5, [7.5, 11.5], brick, P); p.wall([0, z], [X, z], 7.5, [11.5, 7.5], brick, P); for (const q of [-1, 1]) p.wall([q * X, q < 0 ? -0.2 : z], [q * X, q < 0 ? z : -0.2], -1.8, 7.5, brick, P); coped(p, [-X - 0.05, z, 7.5, 0, z, 11.5, X + 0.05, z, 7.5, false]);
    solid(p, 0, z + 0.3, 4.4, 0.7, -1.8, 6.95, stone, 'flr'); n.band(rect(0, z + 0.3, 4.4, 0.7), 6.75, 0.22, 0.1, stone, { slope: 0.3 }); n.band(rect(0, z + 0.3, 4.4, 0.7), 3.4, 0.2, 0.08, stone); for (const [y, h] of [[0.5, 2.5], [4.25, 2.2]]) { p.open(0, y, z + 0.65, 3.7, h, lead, { m: 0.1 }); for (const q of [-1, 1]) n.open(q * 2.2, y, z + 0.33, 0.42, h, lead, { turn: q * 90, m: 0.06 }); }
    for (const q of [-1, 1]) { p.pinnacle(q * 4.05, z, 6.4, 0.5, 4.4, stone, { shaft: 0.6 }); n.loft(rect(q * 4.05, z + 0.1, 0.15, 0.15), 5.8, rect(q * 4.05, z, 0.5, 0.5), 6.4, stone, { flags: F.PLAIN }); } p.pinnacle(0, z - 0.12, 11.3, 0.56, 1.9, stone, { shaft: 0.45 });
    const e = m.at(-51.83, -14.65, 100); e.wall([-2.6, 0.1], [2.6, 0.1], -1.8, 6.6, brick, P); solid(e, 0, 0.1, 5.3, 0.3, 6.55, 7.45, stone, 'flru', F.TRIM); e.near.open(0.2, 0.55, 0.1, 2.1, 2.5, lead, { m: 0.18 }); }
  // the long wing's stone frieze, and the low block before it: a stone bay of three lights in two tiers under a balustrade
  solid(m.at(-45.73, -17.83, 10.2), 0, 0.06, 13, 0.24, 6.2, 7.05, stone, 'fu', F.TRIM); solid(m.at(-25.72, -20.13, -5.1), 0, 0.06, 13, 0.24, 6.1, 6.9, stone, 'fu', F.TRIM);
  { const q = m.at(-35.6, -16.5, -5), n = q.near, r = rect(0, -2.3, 6.5, 4.6), c = rect(0.1, 0.575, 3.9, 1.15); q.prism(r, -1.8, 4.6, brick, { ...P, sides: j => j === 2 ? false : null }); q.parapet(r, 4.6, 0.8, brick); n.band(r, 4.5, 0.2, 0.08, stone); solid(q, 0.1, 0.575, 3.9, 1.15, -1.8, 4.65, stone, 'flrt'); n.band(c, 4.4, 0.24, 0.12, stone);
    for (const [y, h] of [[0.7, 1.65], [2.55, 1.05]]) { for (let i = -1; i < 2; i++) n.open(0.1 + i * 1.14, y, 1.15, 0.86, h, arch, { rise: 0.28, m: 0 }); for (const t of [-1, 1]) n.open(0.1 + t * 1.95, y, 0.62, 0.72, h, arch, { turn: t * 90, rise: 0.26, m: 0 }); }
    balustrade(q, [-1.7, 1], [1.9, 1], 4.6, 0.95, stone, { gap: 0.38 }); balustrade(q, [1.9, 1], [1.9, 0], 4.6, 0.95, stone, { gap: 0.38, ends: false }); balustrade(q, [-1.7, 0], [-1.7, 1], 4.6, 0.95, stone, { gap: 0.38, ends: false }); n.open(3.25, 0.6, -2.7, 1.5, 3.2, lead, { turn: 90, m: 0.16 }); }
  // the terrace before them: two gate piers with lanterns, a balustrade, low walls
  { const e = m.at(0, 0, 0, -0.2), n = e.near; for (const [x, z] of [[-42.4, -9.85], [-48.4, -8.95]]) { solid(e, x, z, 0.8, 0.8, -1, 2.45, stone); solid(n, x, z, 1.04, 1.04, 2.45, 2.65, stone, 'fblrtu', F.TRIM); n.prism(ngon(x, z, 0.25, 6), 2.65, 3.2, lamp(k), { ...U, flags: F.GLOW }); n.spire(ngon(x, z, 0.35, 6), 3.2, 3.46, iron(k)); }
    solid(e, -32, -11.75, 1.1, 1.1, -1, 1.3, stone); solid(n, -32, -11.75, 1.3, 1.3, 1.3, 1.46, stone, 'fblrtu', F.TRIM); balustrade(e, [-41.4, -11.7], [-32.6, -11.7], 0, 1.1, stone, { gap: 0.45 }); for (const w of [[[-42.35, -10.2], [-41.4, -11.7]], [[-32.05, -12.3], [-32.35, -16.3]], [[-48.45, -9.3], [-49.3, -11.5], [-51.3, -11.8]]]) gardenWall(e, w, 1.05, stone, stone, { y: 0 }); }
  // the gabled bay of the range along the canal
  { const g = m.at(-69.35, -4.85, 111.2); for (const [z, f] of [[0.24, 1], [-0.2, -1]]) for (const [a, b, u, v] of [[-3.6, 0, 12.5, 14.5], [0, 3.5, 14.5, 13.2]]) f > 0 ? g.wall([a, z], [b, z], 12.3, [u, v], brick, P) : g.wall([b, z], [a, z], 12.3, [v, u], brick, P); coped(g, [-3.65, 0.24, 12.5, 0, 0.24, 14.5, 3.55, 0.24, 13.2]); }
  const stacks = (f, rows) => { for (const [x, z, turn, y1, w = 1.15] of rows) chimney(f.at(x, z, turn), 0, 0, w, 2.5, y1 - 7, y1, brick, { trim: stone, top: brick, flues: 3, cap: 0.9 }); };
  stacks(m, [[-79.4, -8.9, 24, 18.1], [-72.2, 7.1, 24, 18.1], [-57.75, -23.1, 8, 15.8, 1.6], [-51.1, -24.2, 8, 15.7, 1.6], [-44.55, -25.2, 8, 15.7, 1.4], [-37.85, -26.8, 8, 15.8, 1.6], [-16.8, 21, -5, 24.7], [6.4, -33.8, 98, 24], [23.5, -37, 98, 24], [2.8, 14.9, -4, 11.7], [13.7, 15.9, -4, 11.7], [48, 19.2, -4, 11.7], [64.5, 21.3, -4, 11.6], [81.8, -2.2, 85, 20.7], [82.2, -12.3, 85, 20.7]]);
  const gate = (f, x, z, turn, o) => gateway(f, x, z, turn, stone, o), GATE = { W: 5, H: 4.9, arms: 0.55, lamps: 2.7 };
  gate(m, -11.4, 21.1, 85, GATE); gate(m, -27.96, -32.27, 174.6, GATE); gate(m, -80.53, 0.79, -66.2, { ...GATE, arms: 0 }); for (const [x, z, a] of [[-22.54, 19, 265], [-29.1, -20.45, -6], [-69, -3.82, 114], [28.78, 7.65, 265], [40.03, 8.58, 85], [-21.22, 3.91, 265], [-9.52, 4.81, 85]]) gate(m, x, z, a, { ring: true });

  // The city's front doors stand at the height of a building's floor. Where the land lies far lower or higher a window, in the courts with a
  // door at the foot of the wall, or plain brick takes their place. rows: [x, z, the way it faces, the floor above the land, a door there]
  const mend = (f, rows) => { for (const [x, z, turn, gap, door] of rows) { const n = f.at(x, z, turn).near; if (gap < 0) { slab(n, 0, 0, 2.2, 0.07, -0.2, 3, brick); continue; }
    n.wall([-1.9, 0.07], [1.9, 0.07], -0.25, 3.4, range, { foot: 0, bays: 1 }); if (door) n.open(0, -gap, 0, 1.1, gap + 0.45, oak, { rise: 0.42, m: 0.2, proud: 0.12 }); } };
  mend(m, [[-78.58, 5.21, -66, 1.8], [66.37, 26.7, -5, 2], [-53.38, 45.75, 10, 2], [-62.12, 41.63, -63, 2.1], [35.41, -31.44, 85, -1.2], [59.32, -19.82, 175, -1.1], [15.86, -41.5, -169.8, -0.6]]);
  { // where the street climbs past the ground floor, the limestone base climbs with it: [left x, z, right x, z, its height at either end]
    const base = own({}, { ...LIME, wall: '#c9bda4' }); for (const [x0, z0, x1, z1, p, q] of [[36.7, -44.4, 33.45, -44.72, 2.2, 2.2], [33.55, -44.7, -2.86, -38.13, 2.2, 1.55], [88.6, -17.42, 34.56, -21.9, 2.1, 1.95], [34.55, -21.9, 36.58, -44.54, 1.95, 2.2]]) { const h = Math.hypot(x1 - x0, z1 - z0) / 2, g = m.at((x0 + x1) / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0) * 180 / Math.PI); for (const [a, b, t] of [[[-h, 0.13], [h, 0.13], [p, q]], [[-h, -0.05], [-h, 0.13], p], [[h, 0.13], [h, -0.05], q]]) g.wall(a, b, -1, t, base, { plain: true }); g.face([[-h, p, 0.13], [h, q, 0.13], [h, q + 0.08, 0], [-h, p + 0.08, 0]], base, { flags: k.F.TRIM, out: [0, 1, 1] }); }
  }

  // ---- Benjamin Franklin
  k.home(165, -470); const b = k.at(...B, -1.1), D2 = Math.PI / 180;
  mend(b, [[44.39, 5.12, -93, 1.73, 1], [9.96, 9.32, -92.5, 1.52, 1], [-2.92, 12.27, 132, 1.63, 1], [20.05, 10.05, 87, 1.41, 1], [35.66, 29.69, 178, 1.75, 1], [-34.16, -9.91, -48, 1.9], [-48.84, -25.44, -48, 2], [-52.78, -44.39, -138, 0.9], [28.2, 40.74, -3, 2], [-9.63, 13.76, -47, 1.8]]);
  // where Prospect Street lies above the floor the city leaves the ground floor blank: the same wall again, its storeys counted from the land, under a string course
  for (const [x0, z0, x1, z1, foot, bays] of [[58.85, -25.84, 59.72, -43.5, 0.4, 4], [60.6, -43.45, 60.78, -47.1, 0.35, 1], [59.55, -47.17, 59.84, -52.94, 0.3, 1], [59.85, -52.94, 44.63, -53.69, 0.4, 4], [48.67, -48.09, 47.64, -32.98, 0.45, 4], [45.6, -32.72, 45.4, -24, 0.45, 2]]) { const h = Math.hypot(x1 - x0, z1 - z0) / 2 + 0.07, g = b.at((x0 + x1) / 2, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0) / D2); g.wall([-h, 0.07], [h, 0.07], -1, foot + 3.1, range, { foot, bays }); slab(g.near, 0, 0, h * 2, 0.3, foot + 3, foot + 3.16, stone, { top: true }); }
  // The slate-hung fronts of the north court, after the one good photograph of it, just before the measured walls p to q (left to right as seen from
  // the court): broad arched windows, storeys fh high from `foot` up, slates round the top one from s0 on; the way through at `gate` metres from p
  const front = (p, q, eaves, gate, foot, fh, s0 = 0) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), w = b.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], q[0] - p[0]) / D2), at = t => [t - L / 2, 0.07], n = w.near, c = foot + fh * 2, bays = Math.floor((L - 1.5) / 4.1), storeys = fh > 3 ? range : k.style('brickGothic', { ...RANGE[1], floorH: fh, win: { ...RANGE[1].win, h: 1.4 } });
    if (gate > 2.1) w.wall(at(0), at(gate - 2.1), -1.8, 3.6, brick, P); w.arches(at(gate - 2.1), at(gate + 2.1), -1.8, 3.6, stone, { w: 2.6, spring: 4.1, rise: 0.94, depth: 0.07, back: false }); w.wall(at(gate + 2.1), at(L), -1.8, 3.6, brick, P);
    w.wall(at(s0), at(L), 3.6, c, storeys, { foot }); w.wall(at(s0), at(L), c, eaves, hung, { foot: c }); for (const [y, s] of [[3.5, 0], [c - 0.1, s0]]) slab(n, s / 2, 0.07, L - s, 0.2, y, y + 0.25, stone, { top: true });
    for (let i = 0; i < bays; i++) { const x = (i - (bays - 1) / 2) * 4.1; if (Math.abs(x + L / 2 - gate) > 3.6) n.open(x, 0.75, 0.07, 2.7, foot - 1.1, lead, { rise: 0.6, m: 0.24, proud: 0.08 }); } };
  front([20.88, -14.7], [-8.64, -15.64], [12.28, 12.4], 12.12, 3.3, 3.2); front([-8.75, -17.03], [-7.81, -39.06], [11.04, 10.94], 2.1, 2.85, 2.75, 0.87);
  { const f = b.at(-8.77, -16.78, 87.6); f.wall([-1.12, 0.07], [1.12, 0.07], 3.6, 15.25, brick, P); for (const y of [5, 8.4, 11.8]) f.near.open(0, y, 0.07, 0.8, 1.5, lead, { m: 0.16 }); } // the stair tower between them
  // the dining hall: its roof sweeps down, just over the survey's own, to a low wall on the court, with three great brick dormers; a gabled bay with a tall window
  { const z = (x, c) => c + 0.022 * (x + 9.4), A = -9.6, C = 19.4, E = 36.8, R = { flags: F.ROOF, out: [0, 1, 1] }, p = (x, c, y = 0) => [x, 0.0251 * x - 0.9754 * z(x, c) - 39.4 - y, z(x, c)], r = x => [x, 13.75 - 0.0142 * x, 0.0397 * x - 54.52];
    b.face([p(A, -44.75), p(C, -44.75), r(C), r(A)], range, R); b.face([p(C, -47.45), p(E, -47.45), r(E), r(C)], range, R); for (const [x0, x1, c, bays] of [[A, C, -45.1, 8], [28, E, -47.8]]) { b.wall([x0, z(x0, c)], [x1, z(x1, c)], -1.8, [p(x0, c)[1], p(x1, c)[1]], range, { foot: 0, bays }); b.near.face([p(x0, c + 0.35), p(x1, c + 0.35), p(x1, c, 0.6), p(x0, c, 0.6)], range, { flags: F.TRIM, out: [0, 0, 1] }); }
    for (const x of [-3.1, 5.3, 13.2]) { const f = b.at(x, z(x, -48.5), -1.3); slab(f, 0, 0, 4.5, 6, 4, 8.1, brick); slab(f, 0, 0.1, 4.8, 6.2, 7.75, 8.12, stone, { flags: F.TRIM, top: true }); f.open(0, 4.95, 3, 2.7, 2.6, lead, { m: 0.2, proud: 0.08 }); }
    const g = b.at(23.9, -48.9, -2.3), n = g.near; g.at(0, 0, 90).gable(0, 0, 9.4, 9.8, 6.4, 4.5, range, { ends: false }); g.box(0, 0, 9.7, 9.3, -1.8, 6.4, range, { top: false, foot: 0, sides: j => j ? null : false }); g.wall([-4.85, 4.65], [4.85, 4.65], -1.8, 6.4, brick, P); g.wall([-4.85, 4.65], [0, 4.65], 6.4, [6.4, 10.9], brick, P); g.wall([0, 4.65], [4.85, 4.65], 6.4, [10.9, 6.4], brick, P); coped(g, [-4.9, 4.65, 6.4, 0, 4.65, 10.9, 4.9, 4.65, 6.4]);
    g.open(0, 4.5, 4.65, 3, 3.9, lead, { m: 0.25, proud: 0.08 }); slab(n, 0, 4.65, 9.7, 0.2, 3.8, 4.05, stone, { top: true }); slab(n, -1.3, 4.65, 2.6, 0.3, -1.8, 3.4, stone, { top: true }); n.open(-1.3, 0.05, 4.8, 1.3, 2.6, oak, { rise: 0.45, m: 0.2, proud: 0.08 }); n.open(1.8, 0.95, 4.65, 1.5, 1.8, lead, { m: 0.18 }); for (const q of [-1, 1]) quoins(g, q * 4.85, 4.65, q, 1, 0, 6.2);
    // a little stone porch in the corner of the court
    b.box(-8, -43.4, 3.1, 3.6, -1.8, 3.7, stone, P); b.near.band(rect(-8, -43.4, 3.1, 3.6), 3.45, 0.3, 0.12, stone); b.near.open(-8, 0, -41.6, 1.7, 2.8, oak, { rise: 0.6, m: 0.28, proud: 0.08 });
    // its street side: tall windows, two of them in broad stone bays
    const N = b.at(13.75, -59.5, 178.6), W = N.near; N.wall([-23, 0.35], [23.1, 0.35], -1.8, 7.5, brick, P); slab(W, 0, 0.35, 46.1, 0.2, 1.2, 1.45, stone, { top: true }); slab(W, 0, 0.35, 46.1, 0.26, 7.15, 7.5, stone); for (const x of [-20, -15.6, -11.2, -6.8, 3.7, 11.3, 15.6, 20]) N.open(x, 1.9, 0.35, 2.2, 4.8, great, { rise: 0.7, m: 0.25, proud: 0.1 });
    for (const x of [-0.45, 7.8]) { N.box(x, 1.05, 4.7, 2.1, -1.8, 9, stone, P); N.parapet(rect(x, 1.05, 4.8, 2.2), 9, 0.6, stone, { th: 0.3 }); for (const y of [1.2, 8.7]) W.band(rect(x, 1.05, 4.7, 2.1), y, 0.26, 0.12, stone); N.open(x, 1.8, 2.1, 3.5, 6, great, { rise: 0.9, m: 0.2, proud: 0.08 }); for (const q of [-1, 1]) W.open(x + q * 2.35, 1.8, 1.1, 1.2, 6, great, { turn: q * 90, rise: 0.5, m: 0.16 }); } }
  // the gate tower at the hall's end
  { const g = b.at(40.85, -52.65, -2.4), X = 4.15, Z = 5.45; g.box(0, 0, X * 2, Z * 2, 4.9, 13.1, brick, P); g.parapet(rect(0, 0, X * 2 + 0.1, Z * 2 + 0.1), 13.1, 0.8, brick, { th: 0.4 }); g.near.band(rect(0, 0, X * 2 + 0.1, Z * 2 + 0.1), 13.75, 0.2, 0.08, stone); g.near.band(rect(0, 0, X * 2, Z * 2), 12.6, 0.24, 0.12, stone); g.near.band(rect(0, 0, X * 2, Z * 2), 4.8, 0.26, 0.14, stone);
    for (const [a, c] of [[180, -0.35], [0, 0.35]]) { const f = g.at(0, 0, a), n = f.near; f.wall([-X, Z], [c - 2.6, Z], -1.8, 4.9, stone, P); f.wall([c + 2.6, Z], [X, Z], -1.8, 4.9, stone, P); f.at(c, Z).arches([-2.6, 0], [2.6, 0], -1.8, 4.9, stone, { w: 2.9, spring: 4.1, rise: 1.15, depth: 0.6 }); archRing(n, c, Z, 2.9, -1, 2.3, 1.15, 0.4, 0.18, stone);
      slab(f, 0, Z, 4, 0.4, 5.3, 12.2, stone, { top: true }); for (const y of [5.9, 9.3]) f.open(0, y, Z + 0.2, 3.1, 2.3, lead, { m: 0.12, proud: 0.05 }); for (const q of [-1, 1]) quoins(f, q * X, Z, q, 1, 4.9, 12.5); }
    for (const a of [90, 270]) { const f = g.at(0, 0, a); f.wall([-Z, X], [Z, X], -1.8, 4.9, brick, P); for (const x of [-3, 0, 3]) for (const y of [6, 9.4]) f.near.open(x, y, X, 1.45, 1.75, lead, { m: 0.18 }); } passage(g.at(0.35, 0), 2.9, 2.3, 1.15, Z - 0.3, -Z + 0.3, stone); }
  // Franklin's own tower, at the south end on Prospect Street
  { const p = b.at(48.25, 55.8, -2.7); block(p, 4.85, 5.1, 24.7, 20.9, [[-3, 0, 3], [-2.6, 1], [-2.6, 0.6], [-3, 0, 3]], [1.1, 4.3, 7.5, 10.7, 13.9, 17.1, 21.6]); p.box(2.75, 3, 4.5, 4.5, 23.5, 26.4, brick, P); p.near.band(rect(2.75, 3, 4.5, 4.5), 26, 0.24, 0.1, stone); }
  coped(b, [55.9, -2, 12.4, 56.2, -7.3, 17.4, 56.4, -12.8, 12.9], [-60.8, -35.7, 13, -57.8, -32.4, 17, -54.4, -28.7, 12.8], [-31.2, -3.7, 12.6, -27.6, 0.2, 17, -24.1, 4.1, 12.6], [-0.4, 29.8, 13, 2.5, 33, 17, 5.4, 36.1, 13], [-9.5, -57.8, 12.94, -15, -58.05, 17.5, -19.3, -58.28, 12.9], [59.8, -53, 7.5, 53.3, -53.3, 13, 47.2, -53.6, 7.9]);
  stacks(b, [[-23.8, -3.2, 43, 21], [-15.6, -34.7, -2, 21], [15, -2.6, -3, 21], [49.2, 34.4, -3, 21], [50.1, 8.9, -3, 21], [52.5, -36.7, -3, 15.5], [53.4, -43.5, -3, 15.5]]);
  gate(b, 54.65, 23.52, 87, GATE); gate(b, -25.73, -47.55, 179, GATE); for (const [x, z, a] of [[43.58, 22.28, 267], [-24.79, -38.12, -1.5], [9.72, 14.61, 267.5], [19.82, 14.92, 87], [25.53, -16.03, 178], [25.4, -4.66, -1], [8.38, -4.56, -1], [-20.33, -19.12, 267]]) gate(b, x, z, a, { ring: true });
}
