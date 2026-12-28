// Branford on York Street, off photographs of August 2024 taken from the street. Smooth faces stand a hand before the measured walls, so the
// scan's stock windows go under them; roofs, gables, dormers and chimneys stay as measured (branford-saybrook.js). What trees hide is left plain.
import { balustrade, block, doorway, downpipe, iron, onLand, oriel } from './college-parts.js';

export const name = 'Branford on York Street';

export function build(k) {
  const st = (o, win) => k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', roof: '#7a7168', glass: '#3c4552', doorCol: '#96592f', base: null, crenel: 0, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  const s = { stone: st({}), lime: st({ wall: '#cbbea4', mat: 'ashlar' }), tudor: st({}, 'tudor'), sheet: st({}, 'curtain_wall'), leaded: st({}, 'arched'), tracery: st({}, 'tracery'), dark: st({ doorCol: '#3a302a' }, 'door') };
  k.home(-256, 74); const f = k.at(-210.51, 91.64, -118.43, 2); // x runs south along the street, z towards it
  streetFront(f, s); walkCorner(f, s);
}

// A window of c lights between stone mullions (on plain glass, whose own bars would cross them); hood: a label over it
function lights(f, x, y, z, w, h, c, s, hood = false) {
  const n = f.near; n.open(x, y, z, w, h, s.sheet, { m: 0.14 }); for (let i = 1; i < c; i++) block(n, x + (i / c - 0.5) * w, z + 0.08, 0.12, 0.1, y, y + h, s.lime, 'f');
  if (hood) block(n, x, z + 0.07, w + 0.6, 0.14, y + h + 0.16, y + h + 0.28, s.lime, 'flrtu');
}
const string = (f, a, b, y, z, s, h = 0.16) => block(f.near, (a + b) / 2, z + 0.06, b - a, 0.12, y, y + h, s.lime, 'flrtu');

// ---- Change 29: the hall's range, the gate tower and the range of three storeys south of it
function streetFront(f, s) {
  const { stone, lime, tudor, leaded, dark } = s, n = f.near, wall = (a, b, z, y) => f.wall([a, z], [b, z], -1.5, y, stone, { plain: true });
  // the hall: tall windows of four lights over paired lights (the southernmost is half behind a tree)
  { const z = 51.74, Z = 51.99, y = 5.45, h = 4.1; wall(-24.5, -9.6, z, 10.55); wall(-9.6, -4.1, Z, 10.6); block(f, -9.6, (z + Z) / 2, 0.01, Z - z, -1.5, 10.6, stone, 'l');
    for (const [x, d] of [[-22.3, z], [-17.3, z], [-11.9, z], [-6.5, Z]]) { f.open(x, y, d, 2.65, h, s.sheet, { m: 0.2, proud: 0.08 }); for (const t of [-1, 0, 1]) block(n, x + t * 0.66, d + 0.11, t ? 0.1 : 0.18, 0.1, y, y + h, lime, 'f'); for (const e of [1, 2]) block(n, x, d + 0.12, 2.65, 0.1, y + e * h / 3 - 0.06, y + e * h / 3 + 0.06, lime, 'f'); }
    string(f, -24.5, -9.6, 5.05, z, s); string(f, -9.6, -4.1, 5.05, Z, s); for (const x of [-23.5, -21.25, -18.6, -16.45, -13.05, -10.7]) lights(f, x, 2.25, z, 1.15, 1.3, 2, s, true); for (const x of [-7.8, -5.45]) lights(f, x, 2.25, Z, 1.15, 1.3, 2, s, true);
    downpipe(f, -24.75, z, 0, 10.3); downpipe(f, -15.4, z, 0, 10.3); downpipe(f, -4.45, Z, 0, 10); }
  // the gate tower: dark panelled doors, shut, in a pointed arch; lancets in pairs; two corbelled bays of two storeys with a slit between
  { const z = 53.24, a = -4.15, b = 4.95, c = -1.25; f.face([[a, -1.5, z], [b, -1.5, z], [b, 13.3, z], [4.6, 14.1, z], [4.6, 17.3, z], [a, 17.3, z]], stone, { out: [0, 0, 1] });
    f.face([[a, -1.5, 51.4], [a, -1.5, z], [a, 17.3, z], [a, 17.3, 51.4]], stone, { out: [-1, 0, 0] }); f.face([[b, -1.5, 50.7], [b, -1.5, z], [b, 13.3, z], [b, 13.3, 50.7]], stone, { out: [1, 0, 0] }); f.face([[b, 13.3, 50.7], [b, 13.3, z], [4.6, 14.1, z], [4.6, 14.1, 50.7]], lime, { flags: f.k.F.TRIM, out: [1, 1, 0] }); f.face([[4.6, 14.1, 50.7], [4.6, 14.1, z], [4.6, 17.3, z], [4.6, 17.3, 50.7]], stone, { out: [1, 0, 0] });
    block(f, 0.22, z - 0.05, 8.95, 0.4, 17.15, 17.4, lime, 'flrtu');
    const q = onLand(f, c, z), m = q.near, w = 1.9, sp = 1.8, rise = 1.02, D = 0.05; doorway(q, w, sp, rise, lime, dark, { W: 3, H: 3.65, dep: 0.17, arms: 0 });
    const rail = iron(f.k); for (const y of [0.06, 0.62, 1.18, 1.74, 2.2]) block(m, 0, D + 0.04, y > 2 ? 1.4 : w - 0.04, 0.06, y, y + 0.09, rail, 'ft'); for (const x of [-0.62, -0.32, 0, 0.32, 0.62]) block(m, x, D + 0.04, x ? 0.06 : 0.1, 0.06, 0, 2.7 - Math.abs(x) * 0.65, rail, 'flr'); for (const t of [-1, 1]) m.open(t * 0.47, 1.31, D, 0.24, 0.38, s.sheet, { m: 0, proud: 0.03 });
    block(n, c + 0.1, z + 0.05, 1.4, 0.1, 3.5, 3.95, lime, 'flrtu'); string(f, a, b, 4.02, z, s); string(f, a, -2.8, 3.05, z, s); string(f, 0.3, b, 3.05, z, s);
    lights(f, 2.5, 1.1, z, 1.25, 1.35, 2, s, true); for (const x of [-1.75, -0.8, 1.9, 2.9]) n.open(x, 4.5, z, 0.48, 1.05, leaded, { m: 0.12 }); block(n, 0.55, z + 0.03, 0.42, 0.06, 4.6, 5.5, lime, 'flrtu');
    for (const x of [-1.45, 2.1]) oriel(f, x, z, 2.2, 0.7, 7, 12.15, [[7.45, 1.3], [10.2, 1.2]], stone, tudor, { c: 0.6, foot: 0.85 });
    for (const x of [-1.45, 2.1]) n.at(x, z).band([[-1.1, 0], [-0.5, 0.7], [0.5, 0.7], [1.1, 0]], 9, 0.14, 0.09, lime);
    for (const y of [7, 12.05]) string(f, -0.35, 1, y, z, s); for (const y of [7.7, 10.6]) n.open(0.55, y, z, 0.28, 0.92, leaded, { m: 0.12 }); }
  // south of the tower: three storeys of lights by twos, threes and fours (x, lights, width), as the photograph has them
  { const z = 50.88; wall(4.45, 26.7, z, 9.28); string(f, 4.95, 26.7, 3.8, z, s); string(f, 4.95, 26.7, 0.62, z, s);
    for (const [y, h, hood, row] of [[1.15, 1.2, true, [[6.3, 2], [8.5, 2], [11.1, 2], [12.9, 2], [15.6, 2], [17.8, 3, 1.6], [20, 3, 1.5], [22.8, 2], [24.9, 3, 1.5]]], [4.2, 1.35, true, [[6.2, 2], [8.4, 2], [12.05, 4, 2.3], [15.7, 2], [17.8, 2], [19.75, 3, 1.4], [23.8, 4, 2.4]]], [6.95, 1.25, false, [[6.2, 2], [8.4, 2], [12, 4, 2.3], [15.7, 2], [17.8, 2], [19.8, 2], [23.8, 3, 2.05]]]]) for (const [x, c, w = 1.15] of row) lights(f, x, y, z, w, h, c, s, hood);
    for (const [x, y] of [[5.15, 9], [10.4, 9], [21.4, 9], [26.4, 9]]) downpipe(f, x, z, 0, y); n.open(7.15, 13.75, 50.84, 0.28, 0.65, leaded, { m: 0.1 }); }
  // the low iron gate, shut, in the gap of the garden wall
  { const g = onLand(f, -9.2, 53.6), I = iron(f.k); for (let i = 0; i <= 5; i++) block(g.near, (i / 5 - 0.5) * 0.8, 0, 0.04, 0.04, 0, 1, I); for (const y of [0.12, 0.94]) block(g.near, 0, 0, 0.85, 0.05, y, y + 0.05, I, 'fbt'); }
}

// ---- Change 28: the corner at Library Walk
function walkCorner(f, s) {
  const { stone, lime, tudor, leaded } = s, n = f.near, F = f.k.F;
  // the measured gable, smooth down to the ground, with a bay of two storeys under a parapet, two pairs of lights over it and a slit in the peak
  { const x = 28.88, z = 51.14; f.face([[x, 15, z], [x - 2.29, 12.1, z], [x - 2.29, -1.5, z], [x + 2.29, -1.5, z], [x + 2.29, 12.1, z]], stone, { out: [0, 0, 1] }); f.wall([x + 2.2, 50.95], [32.8, 50.95], -1.5, 9.4, stone, { plain: true }); for (const t of [-1, 1]) f.face([[x + t * 2.29, -1.5, z], [x + t * 2.29, -1.5, 50.7], [x + t * 2.29, 12.1, 50.7], [x + t * 2.29, 12.1, z]], stone, { out: [t, 0, 0] });
    for (const t of [-1, 1]) lights(f, x + t * 0.62, 9.65, z, 0.95, 1.2, 2, s); block(n, x, z + 0.07, 2.9, 0.14, 11.05, 11.17, lime, 'flrtu'); n.open(x, 12.6, z, 0.3, 0.8, leaded, { m: 0.12 });
    const r = [[-1.95, 0], [-1.5, 0.8], [1.5, 0.8], [1.95, 0]], g = f.at(x, z), q = g.near; g.prism(r, 2.85, 9.15, stone, { plain: true, sides: j => j === 3 ? false : null }); g.loft(r.map(([p, d]) => [p * 0.94, d * 0.35]), 2.35, r, 2.85, lime, { flags: F.PLAIN }); for (const [y, h] of [[2.85, 0.16], [5.35, 0.14], [8.15, 0.18], [9.05, 0.14]]) q.band(r, y, h, 0.09, lime);
    for (const y of [3.75, 6.55]) { lights(g, 0, y, 0.8, 2.4, 1.25, 4, s); for (const t of [-1, 1]) q.open(t * 1.725, y, 0.4, 0.5, 1.25, tudor, { turn: t * Math.atan2(0.8, 0.45) * 180 / Math.PI, m: 0.1, proud: 0.05 }); }
    for (const e of [-1.15, 1.15]) lights(f, x + e, 0.75, z, 1.15, 1.2, 2, s); }
  // the set-back corner: a chimney breast, and before it a small bay with a balcony
  { const z = 49.42; f.wall([32.8, z], [35.62, z], -1.5, 11.42, stone, { plain: true }); f.box(33, 49.7, 1.7, 1.3, -1.5, 12, stone, { plain: true, top: false, sides: j => j === 2 ? false : null }); f.loft([[32.15, 50.35], [33.85, 50.35], [33.85, 49.05], [32.15, 49.05]], 12, [[31.4, 49.5], [33, 49.5], [33, 48.5], [31.4, 48.5]], 13.2, stone, { flags: F.TRIM });
    const r = [[32.75, 49.4], [32.75, 51.05], [34.5, 51.05], [35.1, 50.4], [35.1, 49.4]], y = 5.4; f.prism(r, -1.5, y, stone, { plain: true, sides: j => j === 4 ? false : null }); n.band(r, y - 0.12, 0.2, 0.12, lime); n.band(r, 2.95, 0.14, 0.08, lime);
    lights(f, 33.65, 3.75, 51.05, 1.15, 1.1, 2, s); n.open(34.8, 3.75, 50.725, 0.42, 1.1, tudor, { turn: Math.atan2(0.65, 0.6) * 180 / Math.PI, m: 0.1, proud: 0.05 });
    for (let i = 1; i < 4; i++) balustrade(n, r[i], r[i + 1], y + 0.08, 0.78, lime, { gap: 0.32, ends: i < 3 });
    downpipe(f, 32.3, 50.95, 0, 9.3); downpipe(f, 35.35, z, 0, 10.2); }
  // the end gable toward the walk: a tall pointed window between two lancets, a pair of lights lower down, a stepped buttress at the corner
  { const g = f.at(35.66, 45.5, 90), m = g.near, X = x => x + 45.5; g.face([[X(-45.2), 16.75, 0], [X(-49.42), 11.4, 0], [X(-49.42), -1.5, 0], [X(-41.7), -1.5, 0], [X(-41.7), 11.25, 0]], stone, { out: [0, 0, 1] });
    g.open(X(-45.5), 9.5, 0, 1.15, 3.5, s.tracery, { rise: 1.05, m: 0.2, proud: 0.08 }); for (const x of [-47.2, -43.8]) m.open(X(x), 9.5, 0, 0.5, 1.9, leaded, { m: 0.12 }); lights(g, X(-47.35), 6.3, 0, 1.15, 1.35, 2, s, true);
    g.buttress(X(-48.95), 0, -1.5, 11, 0.9, 0.9, stone, { steps: [[3.9, 0.9], [6.9, 0.55], [11, 0.22]] }); }
}
