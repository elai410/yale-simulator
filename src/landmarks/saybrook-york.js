// Saybrook on York Street, from the corner wing to the hall's first gable, off photographs of 19 April 2020, 4 July 2023 and August 2024.
// Smooth faces stand a hand before the measured walls, so the scan's stock windows go under them. Along the frames x is the college's own z,
// running south. What the trees hide in every picture stays plain wall. (The corner of Elm Street: quad-fronts.js; south of z = 35.3: Branford's file.)
import { archRing, block, downpipe, gardenWall, onLand } from './college-parts.js';
import { gable } from './quad-fronts.js';

export const name = 'Saybrook on York Street';

export function build(k) {
  const st = (o, win) => k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', roof: '#7a7168', glass: '#3c4552', doorCol: '#96592f', base: null, crenel: 0, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type: win ?? 'none' } });
  const Y = k.at(-182.71, 38.68, -28.42, 1.9), s = { stone: st({}), lime: st({ wall: '#cbbea4', mat: 'ashlar' }), tudor: st({}, 'tudor'), leaded: st({}, 'arched'), oak: st({ doorCol: '#b86f35' }, 'door'), dark: st({ doorCol: '#35312e' }, 'door'), black: st({ wall: '#2b2a2a', mat: 'plain' }) };
  k.home(-225, 10); hallGable(Y, s); roundBay(Y, s); k.home(-222, 4); longFront(Y, s);
}

// Four lights with a heavier mullion in the middle, 2.2 m wide, under a hood moulding
function fourLights(f, x, y, z, h, { tudor, lime }) { for (const t of [-1, 1]) f.open(x + t * 0.55, y, z, 0.98, h, tudor, { m: 0.12 }); block(f.near, x, z + 0.07, 2.6, 0.14, y + h + 0.13, y + h + 0.23, lime, 'ftu'); }
// A shut black gate of two leaves in the low wall, w wide and h high: panels, and n groups of three small openings along the top
function blackGate(f, w, h, n, { black, lime }) {
  const g = f.near; block(f, 0, 0, w, 0.12, -0.1, h, black, 'fbt'); for (const x of [-w / 2, -0.03, 0.03, w / 2]) block(g, x, 0.07, 0.05, 0.04, 0, h, black, 'flr'); block(g, 0, 0.07, w, 0.05, h * 0.42, h * 0.48, black, 'ft');
  for (let i = 0; i < n; i++) for (const e of [-0.09, 0, 0.09]) block(g, ((i + 0.5) / n - 0.5) * (w - 0.1) + e, 0.062, 0.05, 0.01, h - 0.38, h - 0.14, lime, 'f');
}

// ---- 30: the hall's gable and the stretch beside it (photograph of August 2024): one tall window of four lights in three rows, two flat windows
// below it, a pair of arched ones to the left, the black gate in the low wall
function hallGable(Y, s) {
  const { stone, lime, tudor, leaded } = s, f = Y.at(-50.62, 0, -90), n = f.near, z = 0.14, TRIM = { flags: f.k.F.TRIM };
  f.wall([22.8, z], [28.95, z], -1.5, 10.6, stone, { plain: true }); gable(f.at(32.1, -0.12), 3.2, 3.2, 12, 12, 16.4, 2.6, null, s);
  n.box(25.85, z + 0.05, 6.2, 0.14, 4.2, 4.36, lime, TRIM); for (const y of [4.62, 9.72]) n.box(32.1, z + 0.08, 6.4, 0.14, y, y + 0.16, lime, TRIM);
  for (const x of [25, 27.35]) f.open(x, 1.5, z, 1.15, 1.4, tudor, { rise: 0.42, m: 0.18 });
  fourLights(f, 26.45, 4.6, z, 1.25, s); fourLights(f, 26.45, 7, z, 1.2, s); for (const x of [25.95, 27.2]) n.open(x, 9.1, z, 0.36, 1.15, leaded, { m: 0.12 });
  const g = f.at(32.1, 0.04); for (const x of [-1.1, 1.05]) { g.open(x, 1.95, z, 1.1, 1.3, tudor, { m: 0.15 }); block(n, 32.1 + x, z + 0.11, 1.6, 0.14, 3.4, 3.5, lime, 'ftu'); }
  for (let r = 0; r < 3; r++) for (const t of [-1, 1]) g.open(t * 0.65, 4.98 + r * 1.5, z, 1.2, 1.4, tudor, { m: 0.1, proud: 0.08 });
  fourLights(g, 0, 10.9, z, 1.15, s); downpipe(f.at(23.85, z), 0, 0, 0, 10.4);
  // the low wall and its gate
  for (const w of [[[-52.85, 23], [-52.85, 24.35]], [[-52.85, 26.95], [-52.85, 35.3]]]) gardenWall(Y, w, 1.12, stone, lime); blackGate(onLand(Y, -52.85, 25.65, -90), 2.55, 1.25, 6, s);
}

// The gable before the hall, with its round bay of three storeys on a corbel (drawn in 2023; its ground-floor lights and plinth set right after August 2024)
function roundBay(Y, s) {
  const { lime, stone, leaded } = s, g = Y.at(-52.4, 18.83, -90), n = g.near, z = 0.3; gable(g, 3.96, 3.96, 12.6, 12.6, 18, 3, [[7.4, 0.8], [10.8, 0.5]], s);
  const bow = (w, d) => { const R = (w * w / 4 + d * d) / (2 * d), A = Math.asin(w / 2 / R); return Array.from({ length: 7 }, (_, i) => { const a = (i / 3 - 1) * A; return [Math.sin(a) * R, z + Math.cos(a) * R - R + d]; }); }, r = bow(4.3, 0.85);
  g.prism(r, 4.75, 13.3, stone, { plain: true, sides: j => j === 6 ? false : null }); g.loft(bow(3.5, 0.2), 3.75, r, 4.75, lime, { flags: g.k.F.PLAIN });
  for (const [y, h] of [[4.65, 0.2], [6.75, 0.14], [7.85, 0.14], [9.9, 0.16], [10.75, 0.14], [12.45, 0.16], [13.2, 0.16]]) n.band(r, y, h, 0.08, lime);
  for (const [y, h] of [[4.95, 1.6], [8.1, 1.6], [10.95, 1.4]]) for (let i = 0; i < 6; i++) { const [p, q] = [r[i], r[i + 1]]; n.open((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, 0.52, h, leaded, { rise: 0.16, m: 0.1, proud: 0.05, turn: Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI }); }
  for (const x of [-1.15, 0, 1.15]) n.open(x, 13.7, z, 0.5, 1.15, leaded, { m: 0.12 });
  for (const t of [-1, 1]) for (const e of [-0.4, 0.4]) n.open(t * 1.05 + e, 1.65, z, 0.4, 1.15, leaded, { rise: 0.2, m: 0.13 }); for (const y of [0.85, 1.32]) n.box(0, z + 0.06, 5.9, 0.16, y, y + 0.13, lime, { flags: g.k.F.TRIM });
}

// ---- 31: the long front north of it (photographs of August 2024): pointed windows along the ground in pairs, a small light and a narrow bay of
// two storeys on a corbel under each gable, windows of four lights, a storey of small windows over the upper string course
function longFront(Y, s) {
  const { stone, lime, tudor, leaded, oak, dark } = s, f = Y.at(-49.92, 0, -90), n = f.near, z = 0.1, TRIM = { flags: f.k.F.TRIM }, A = -4.35, B = 8.35;
  block(f, 2.1, 0, 25.5, 2 * z, -1.5, 12.2, stone, 'fl');
  const string = (a, b, y, h) => n.box((a + b) / 2, z + 0.05, b - a, 0.14, y, y + h, lime, TRIM); string(-10.65, 14.85, 3.68, 0.2); for (const [a, b] of [[-10.65, A - 1.25], [A + 1.25, B - 1.25], [B + 1.25, 14.85]]) string(a, b, 9.6, 0.18);
  const hood = (x, y) => archRing(n, x, z, 1.26, y, 2.06, 0.88, 0.16, 0.14, lime);
  for (const x of [-9.7, -7.8, -1.2, 0.8, 3.15, 5.15]) { hood(x, 1.3); f.open(x, 1.4, z, 0.98, 1.24, tudor, { rise: 0.62, m: 0.14 }); }
  for (const c of [A, B]) {
    gable(f.at(c, z - 0.28), 2.3, 2.3, 14.5, 14.5, 17.15, 1.2, null, s); if (c === A) fourLights(f, c, 12.95, z + 0.04, 1.2, s); n.open(c, 1.45, z + 0.02, 0.5, 0.95, leaded, { m: 0.12 });
    // the bay: a pierced band at its foot, two lights in front and one on either side, a parapet up to the string course
    const g = f.at(c, z), r = [[-1.27, 0], [-0.78, 0.5], [0.78, 0.5], [1.27, 0]]; g.prism(r, 3.65, 9.7, stone, { plain: true, sides: j => j === 3 ? false : null }); g.loft([[-0.8, 0.02], [-0.5, 0.12], [0.5, 0.12], [0.8, 0.02]], 2.95, r, 3.65, lime, { flags: f.k.F.PLAIN });
    for (const y of [3.65, 5.55, 8.4, 9.6]) g.near.band(r, y, 0.14, 0.08, lime); for (const [y, h] of [[4.15, 1.2], [6.95, 1.25]]) { g.open(0, y, 0.5, 1.3, h, tudor, { m: 0.08, proud: 0.05 }); for (const t of [-1, 1]) g.near.open(t * 1.025, y, 0.25, 0.4, h, leaded, { turn: t * 45, m: 0.08, proud: 0.05 }); }
  }
  for (const x of [-8.1, -0.45, 4.45, 12.2]) fourLights(f, x, 4.22, z, 1.25, s); for (const x of [-8.1, -0.45, 4.45]) fourLights(f, x, 7.05, z, 1.25, s); // (the one at 12.2: only its hood shows between the leaves)
  for (const e of [-0.52, 0, 0.52]) n.open(A + e, 10.1, z + 0.04, 0.42, 1.12, leaded, { rise: 0.18, m: 0.1 }); for (const x of [A - 2.95, A + 2.95, 3.2, B + 2.95]) f.open(x, 10.02, z, 1, 1.18, tudor, { m: 0.12 });
  // stepped buttresses either side of the pointed windows, the pier where the corner wing begins, rainwater pipes
  for (const [x, w, y] of [[-6.6, 0.66, 2.6], [-2.45, 0.66, 2.6], [2, 0.34, 2.6], [6.25, 0.66, 2.6], [-10.65, 0.7, 3.6]]) { const a = w / 2, e = z + 0.36, c = y - 0.3; block(f, x, z + 0.18, w, 0.36, -1.5, c, stone, 'flr'); n.face([[x - a, c, e], [x + a, c, e], [x + a, y, z], [x - a, y, z]], stone, { out: [0, 1, 1] }); for (const t of [-1, 1]) n.face([[x + t * a, c, z], [x + t * a, c, e], [x + t * a, y, z]], stone, { out: [t, 0, 0] }); }
  downpipe(f.at(-10.2, z), 0, 0, 0, 10.4); downpipe(f.at(1.97, z + 0.02), 0, 0, 2.5, 9.6); downpipe(f.at(14.3, z), 0, 0, 0, 9.6);
  // two doors, both shut: a dark one behind the opening in the low wall, one of light oak beside it
  for (const x of [11.1, 13.2]) hood(x, -0.4); f.open(11.1, -0.2, z, 0.95, 2.2, dark, { m: 0.16 }); f.open(13.2, -0.2, z, 0.95, 2.9, oak, { rise: 0.6, m: 0.12 });
  for (const w of [[[-52.9, 15.5], [-52.9, 12.3]], [[-52.9, 10.3], [-52.9, -6.35]], [[-52.9, -8.25], [-52.9, -26.95]]]) gardenWall(Y, w, 1.32, stone, lime); gardenWall(Y, [[-52.85, 12.35], [-50.05, 12.35]], 1.5, stone, lime);
  blackGate(onLand(Y, -52.9, -7.3, -90), 1.85, 1.45, 4, s); Y.pave([[-53.1, 10.4], [-53.1, 12.1], [-49.95, 12.1], [-49.95, 10.4]], '#cfc6b6');
}
