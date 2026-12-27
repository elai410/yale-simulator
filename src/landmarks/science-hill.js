// Science Hill's Gothic laboratories round Sachem's Wood: the brick Environmental Science Center (2001) with its octagonal corner
// tower and open porch, brownstone Sage Hall (1923) on Prospect Street, and dark Sloane Physics (1912) with its square tower, corner turret and great entrance oriel. The
// walls and roofs the laser scan measured stay; the fronts, the towers it missed and the stonework are made here after photographs.
import { chamfer, headAt, ngon, offset, rect } from '../landmark-kit.js';

export const name = 'Science Hill', gone = ['m2303'], replaces = gone; // (m2303: a container that stood before Sloane when the laser flew over)
const RAD = Math.PI / 180, COS = Math.cos(Math.PI / 8), plain = { plain: true };
const ESC = { wall: '#7f5f58', mat: 'brick', trim: '#a98b80', roof: '#69717c', glass: '#454e5b', base: { h: 1.0, col: '#98796f' }, win: { type: 'tudor', w: 1.35, h: 2.2, sp: 3.1, sill: 0.75 }, floorH: 3.95, crenel: 0, door: 0, doorCol: '#7c5839' };
const SAGE = { wall: '#967c71', mat: 'ashlar', trim: '#ac9284', roof: '#69717a', glass: '#464c57', base: { h: 1.2, col: '#84695f' }, win: { type: 'tudor', w: 1.3, h: 2.1, sp: 3.4, sill: 1.0 }, floorH: 3.6, crenel: 0, door: 0, doorCol: '#7b5a3c' };
const SLOANE = { wall: '#8a6256', mat: 'ashlar', trim: '#9c7669', roof: '#68727b', glass: '#3f454f', base: { h: 1.4, col: '#5b433b' }, win: { type: 'tudor', w: 1.6, h: 2.65, sp: 3.5, sill: 2.35 }, floorH: 5.25, crenel: 0, door: 0, doorCol: '#54402f' };
export const cuts = [[298.2, -734.2], [304.5, -735.5], [303.4, -728.7], [301.9, -728.3], [304.9, -735], [303.1, -735.2], [299.6, -734.7], [300.4, -734.7], [298.7, -735], [306.3, -735.2]].map(([x, z]) => rect(x, z, 0.5, 0.5)); // on Sage's flat top: one machine, which the scan took for ten boxes lying across each other
export const styles = { w217341967: ['brickGothic', ESC], w228473355: ['gothic', SAGE], w228473356: ['gothic', SLOANE] };

export function build(k) { environment(k); sage(k); sloane(k); streetwalls(k); garage(k); }

// The stair house of the garage on Prospect Street: the walk from Kline Tower leads through it (aerial photo of 2023). What its door is like is a guess.
function garage(k) {
  k.home(262, -817); const door = k.style('concrete', { wall: '#b9b0a1', trim: '#8b857b', glass: '#414e5c', base: null, doorCol: '#4b5259', win: { type: 'door', w: 1.9, h: 2.35, sp: 9, sill: 0 } });
  k.at(249.66, -816.7, 84.67).open(0, 0.02, 0, 1.9, 2.35, door, { m: 0.12, proud: 0.06 });
}

// A frame whose x runs along the wall from a to b (left to right from outside) and whose z points outward, and the wall's length.
const side = (f, a, b) => [f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD), Math.hypot(b[0] - a[0], b[1] - a[1])];
// A string course along a wall, h high and o deep, its top sloping back.
const course = (g, x0, x1, y, h, o, s) => { for (const [p, out] of [[[y, o, y + h, o], [0, 0, 1]], [[y + h, o, y + h + o * 0.6, 0], [0, 1, 0.1]], [[y, o, y, 0], [0, -1, 0]]]) g.face([[x0, p[0], p[1]], [x1, p[0], p[1]], [x1, p[2], p[3]], [x0, p[2], p[3]]], s, { flags: g.k.F.TRIM, out }); };
// Coping stones up both edges of a gable: its foot at y, w wide, rise high, standing d deep on the wall behind.
const coping = (g, x, w, y, rise, s, { d = 0.45, h = 0.36, o = 0.13 } = {}) => { for (const t of [-1, 1]) for (const [z0, z1, a, b, out] of [[o, o, 0, -h, [0, 0, 1]], [o, -d, 0, 0, [t, 1, 0]], [-d, -d, 0, -h, [0, 0, -1]]]) g.face([[x + t * (w / 2 + 0.2), y + a, z0], [x, y + rise + 0.3 + a, z0], [x, y + rise + 0.3 + b, z1], [x + t * (w / 2 + 0.2), y + b, z1]], s, { flags: g.k.F.TRIM, out }); };
// A gabled wall from y0 up to its eaves at y and its point, with coping.
const gabled = (g, L, y0, y, rise, s, stone, o) => { g.wall([0, 0], [L / 2, 0], y0, [y, y + rise], s, plain); g.wall([L / 2, 0], [L, 0], y0, [y + rise, y], s, plain); coping(g, L / 2, L, y, rise, stone, o); };
// The stone ring round an arch 2r wide that springs at y: m broad, standing o out, its jambs down to y0.
const archring = (g, x, y0, y, r, rise, m, o, s) => {
  const P = [[[-r, y0], [-r - m, y0]]]; for (let i = 0; i <= 10; i++) { const p = Math.sin((i / 10 - 0.5) * Math.PI); P.push([[p * r, y + headAt(p * r, r, rise)], [p * (r + m), y + headAt(p * (r + m), r + m, rise + m)]]); } P.push([[r, y0], [r + m, y0]]);
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], F = g.k.F; g.face([[x + a[0], a[1], o], [x + c[0], c[1], o], [x + d[0], d[1], o], [x + b[0], b[1], o]], s, { flags: F.TRIM, out: [0, 0, 1] }); g.face([[x + b[0], b[1], o], [x + d[0], d[1], o], [x + d[0], d[1], 0], [x + b[0], b[1], 0]], s, { flags: F.TRIM, out: [b[0] + d[0], (i > 0 && i + 2 < P.length) ? 1 : 0, 0] }); }
};
// A bay window: ring = its plan from the wall round to the wall, on a corbel from y0, walls from y1 to y2, a weathered top above.
const oriel = (g, x, w, d, c, y0, y1, y2, s, top = 0.5) => {
  const a = w / 2, R = [[x - a, 0], [x - a + c, d], [x + a - c, d], [x + a, 0]], shut = q => [...q, [x + a, -0.05], [x - a, -0.05]], small = [[x - a * 0.35, 0], [x - a * 0.2, d * 0.15], [x + a * 0.2, d * 0.15], [x + a * 0.35, 0]];
  const F = g.k.F; g.loft(shut(small), y0, shut(R), y1, s, { flags: F.PLAIN }); for (let i = 0; i < 3; i++) g.wall(R[i], R[i + 1], y1, y2, s, plain); g.loft(shut(R), y2, shut([[x - a, 0], [x - a + 0.1, 0.05], [x + a - 0.1, 0.05], [x + a, 0]]), y2 + top, s, { flags: F.TRIM });
  return [side(g, R[0], R[1]), side(g, R[1], R[2]), side(g, R[2], R[3])];
};

function environment(k) {
  k.home(455, -600); const f = k.at(471.89, -625.45, -17.42, 2.4), F = k.F, S = (win = { type: 'none' }, o = {}) => k.style('brickGothic', { ...ESC, base: null, ...o, win });
  const brick = S(), stone = S(undefined, { wall: ESC.trim, mat: 'plain', roof: ESC.trim, roofMat: 'flat' }), deck = S(undefined, { roof: '#8b8782', roofMat: 'flat' }), lights = S({ type: 'tudor', w: 1.3, h: 2.2, sp: 2.2, sill: 0.75 }, { floorH: 3.8 }), pointed = S({ type: 'lancet', w: 1.05, h: 2.75, sp: 1.5, sill: 0.75 }, { floorH: 4.2 });
  const pane = S({ type: 'tudor', w: 2, h: 2, sp: 9, sill: 1 }), louvre = S({ type: 'louvre', w: 1, h: 1, sp: 9, sill: 1 }, { doorCol: '#6b4d42' }), oak = S({ type: 'door', w: 2, h: 3, sp: 9, sill: 0 });

  // the tower, set across the corner over an open porch of three four-centred arches
  const t = f.at(-14, 36.2), R = 3.9, W = 2 * R * Math.tan(Math.PI / 8), oct = r => ngon(0, 0, r / COS, 8), face = (a, r = R, turn = 0) => t.at(Math.sin(a * RAD) * r, Math.cos(a * RAD) * r, a + turn), H = 4.65;
  for (const a of [45, 225]) face(a).wall([-W / 2, 0], [W / 2, 0], -1.5, H, brick, plain);
  for (const a of [45, 90, 135, 180, 225]) face(a, 3.3, 180).wall([-1.37, 0], [1.37, 0], -1.5, 4.4, brick, plain); // inside the porch
  face(135, 3.3, 180).open(0, 0.05, 0, 1.9, 2.75, oak, { rise: 0.75, m: 0.26, proud: 0.1 }); t.cap(oct(3.6), 4.38, stone, { up: false }); t.pave(oct(4.7)); face(315, 9.4).pave([[-1.5, -5], [1.5, -5], [1.5, 5], [-1.5, 5]]);
  for (const a of [270, 315, 0]) {
    const g = face(a), c = face(a, R - 0.72); g.arches([-W / 2, 0], [W / 2, 0], -1.5, H, brick, { w: 2.1, spring: 3.95, rise: 0.95, depth: 0.58, back: false, trim: stone }); archring(g, 0, -1.5, 2.45, 1.05, 0.95, 0.3, 0.07, stone);
    for (const [y, w] of [[7.05, 1.6], [11.6, 1.25], [14.65, 1.25]]) g.near.face([[-w / 2, y, 0.15], [w / 2, y, 0.15], [w / 2, y + 0.13, 0.15], [-w / 2, y + 0.13, 0.15]], stone, { flags: F.TRIM, out: [0, 0, 1] }); // transoms
    g.open(0, 5.45, 0, 1.6, 2.6, pane, { m: 0.22, proud: 0.12 }); g.open(0, 10.3, 0, 1.25, 2.25, pane, { proud: 0.1 }); g.open(0, 13.35, 0, 1.25, 2.25, pane, { proud: 0.1 }); g.open(0, 16.3, 0, 0.95, 0.72, louvre, { m: 0.14, proud: 0.09 }); c.open(0, 18.25, 0, 0.8, 0.95, pane, { m: 0.12, proud: 0.09 });
  }
  t.prism(oct(R), H, 17.4, brick, { ...plain, top: false }); t.band(oct(R), H - 0.12, 0.24, 0.2, stone, { slope: 0.14 }); t.near.band(oct(R), 9.05, 0.17, 0.07, stone); t.near.band(oct(R), 12.8, 0.14, 0.05, stone);
  t.loft(oct(R), 17.4, oct(R - 0.72), 18.05, stone, { flags: F.TRIM }); t.prism(oct(R - 0.72), 17.4, 20.15, brick, { ...plain, roof: deck }); t.band(oct(R - 0.72), 19.85, 0.34, 0.1, stone);
  for (let i = 0; i < 8; i++) { // piers at the corners: they end as stone-capped blocks round the crown
    const a = 22.5 + i * 45, p = face(a, R / COS - 0.12), q = [[-0.4, 0.3], [0.4, 0.3], [0.4, -0.3], [-0.4, -0.3]]; p.prism(q, 15.7, 18.55, brick, { ...plain, top: false }); p.loft(q, 18.55, q.map(v => [v[0] * 0.5, v[1] * 0.5]), 19, stone, { flags: F.TRIM, top: true }); p.near.band(q, 18.35, 0.2, 0.05, stone);
    face(a, (R - 0.72) / COS - 0.18).box(0, 0, 0.6, 0.42, 20.1, 20.62, stone, { ...plain, roof: stone });
    if ([22.5, 247.5, 292.5, 337.5].includes(a)) { p.box(0, 0.18, 0.78, 0.8, 1.05, 4.75, brick, { ...plain, roof: stone }); p.box(0, 0.18, 0.88, 0.9, -1.5, 1.05, stone, { ...plain, roof: stone }); p.near.pinnacle(0, 0.2, 4.7, 0.52, 1.6, stone); }
  }

  // the south front on Sachem Street: a gabled bay with a two-storey stone oriel
  { const [g, L] = side(f, [-8, 38.5], [-2.4, 38.5]), c = L / 2; gabled(g, L, -1.5, 11.5, 3.2, brick, stone); f.at(c - 8, 36.4, 90).gable(0, 0, 4, L, 11.5, 3.2, brick, { ov: 0, ends: false }); for (const x of [0, L]) { g.wall([x, x ? 0 : -0.7], [x, x ? -0.7 : 0], -1.5, 11.5, brick, plain); g.box(x, 0, 0.55, 0.4, -1.5, 11.3, brick, { ...plain, roof: stone }); }
    const bay = oriel(g, c, 2.5, 0.8, 0.42, 1.3, 2.6, 10.6, stone); bay.forEach(([h, l], i) => { for (const [y, z] of [[2.95, 2.6], [7.1, 3]]) h.open(l / 2, y, 0, i === 1 ? 1.35 : 0.5, z, pane, { m: 0.12, proud: 0.05 }); });
    g.open(c, 11.75, 0, 0.5, 1.4, pane, { rise: 0.25, m: 0.16, proud: 0.08 }); course(g.near, 0, L, 4.2, 0.17, 0.07, stone); }

  // the west front on the lawn: threes of pointed windows below, pairs of mullioned ones above, brick piers between the bays
  for (const [z0, z1, x0, x1, n] of [[-27.4, -18.3, -18.3, -18.5, 2], [-18.3, -4.9, -17.6, -18, 3], [-4.9, 7.9, -17.4, -17.7, 3], [7.9, 22, -16.85, -17.2, 3]]) {
    const [g, L] = side(f, [x0 - 0.32, z0], [x1 - 0.32, z1]); g.wall([0, 0], [L, 0], -1.5, 4.3, pointed, { bays: n * 3, foot: 0 }); g.wall([0, 0], [L, 0], 4.3, 11.9, lights, { bays: n * 2 });
    g.face([[0, 11.9, 0], [L, 11.9, 0], [L, 12.15, -0.4], [0, 12.15, -0.4]], stone, { flags: F.TRIM, out: [0, 1, 0] }); for (const x of [0, L]) g.wall([x, x ? 0 : -0.5], [x, x ? -0.5 : 0], -1.5, 11.9, brick, plain);
    for (let i = 0; i <= n; i++) g.box(i * L / n, 0.08, 0.5, 0.36, -1.5, 11.5, brick, { ...plain, roof: stone, sides: j => j === 2 ? false : null }); course(g.near, 0, L, 4.2, 0.17, 0.07, stone); course(g.near, 0, L, 8, 0.14, 0.06, stone); course(g.near, 0, L, 0.9, 0.12, 0.05, stone);
  }
  { const [g, L] = side(f, [-17.6, 22], [-17.75, 29]); gabled(g, L, 4.3, 11.5, 3.7, brick, stone); g.wall([0, 0], [L, 0], -1.5, 4.3, pointed, { bays: 4, foot: 0 }); for (const x of [0, L]) g.wall([x, x ? 0 : -0.9], [x, x ? -0.9 : 0], -1.5, 11.5, brick, plain); // the broad gable beside the tower
    for (const y of [5.05, 8.75]) for (const x of [-1.9, 0, 1.9]) g.open(L / 2 + x, y, 0, 1.25, 2.1, pane, { proud: 0.09 }); g.open(L / 2, 12.3, 0, 0.5, 1.3, pane, { rise: 0.25, m: 0.16, proud: 0.08 }); course(g.near, 0, L, 4.2, 0.17, 0.07, stone); course(g.near, 0, L, 8, 0.14, 0.06, stone); }
  for (const [z, w, y, rise] of [[10.3, 3.1, 12.2, 2.2], [-3, 3.7, 12, 2.5], [-16.5, 3.5, 12.3, 2]]) { const g = f.at(-17.72 - (z < -10 ? 0.35 : 0), z, -90); g.wall([-w / 2, 0], [0, 0], 11.7, [y, y + rise], brick, plain); g.wall([0, 0], [w / 2, 0], 11.7, [y + rise, y], brick, plain); coping(g, 0, w, y, rise, stone); }
}

function sage(k) {
  k.home(292, -735); const f = k.at(311.68, -735.36, -11.75, 7.8), F = k.F, S = (win = { type: 'none' }, o = {}) => k.style('gothic', { ...SAGE, base: null, ...o, win });
  const stone = S(), pale = S(undefined, { wall: SAGE.trim, mat: 'plain', roof: SAGE.trim }), foot = S(undefined, { wall: '#84695f' }), deck = S(undefined, { roof: '#8d8880', roofMat: 'flat' }), gutter = S(undefined, { trim: '#6a5a52' }), clay = S(undefined, { wall: '#8a5f50', mat: 'brick' });
  const low = S({ type: 'arched', w: 1.3, h: 1.9, sp: 3.85, sill: 1.2 }, { floorH: 4.6 }), tall = S({ type: 'tudor', w: 1.35, h: 2.15, sp: 3.85, sill: 0.4 }, { floorH: 3.6 }), attic = S({ type: 'tudor', w: 1.15, h: 0.85, sp: 3.85, sill: 0.5 }, { floorH: 2.2 }), pane = S({ type: 'tudor', w: 2, h: 2, sp: 9, sill: 1 }), oak = S({ type: 'door', w: 2, h: 3, sp: 9, sill: 0 });
  // the long front on Prospect Street: arched windows at the ground, two tall storeys, small windows close under the slates
  const [g, L] = side(f, [-17.5, -1.8], [-17.5, 14.7]); g.wall([0, 0], [L, 0], -3, 2.9, low, { foot: -1.75 }); g.wall([0, 0], [L, 0], 2.9, 6.4, tall); g.wall([0, 0], [L, 0], 6.4, 9.9, tall, { foot: 6.85 }); g.wall([0, 0], [L, 0], 9.9, 12.2, attic);
  g.wall([L, 0], [L, -0.6], -3, 12.2, stone, plain); course(g, 0, L + 0.3, 12.1, 0.2, 0.34, gutter); g.face([[0, 12.3, 0.34], [L + 0.3, 12.3, 0.34], [L + 0.3, 12.55, -0.35], [0, 12.55, -0.35]], stone, { flags: F.ROOF, out: [0, 1, 0] }); g.near.box(L - 0.9, 0.1, 0.13, 0.14, -2.4, 12.1, gutter, { ...plain, top: false });
  for (const [y, o] of [[2.8, 0.1], [6.45, 0.06], [9.8, 0.08]]) course(g.near, 0, L, y, 0.2, o, pale); g.box(L / 2, 0.02, L, 0.2, -3, -0.75, foot, { ...plain, roof: pale, sides: j => j === 2 ? false : null });
  // the gable at its north end
  const [h, M] = side(f, [-19, -14.15], [-19, -5.4]); gabled(h, M, -1.5, 13, 4.6, stone, pale, { d: 0.6 }); f.wall([-17, -14.15], [-19, -14.15], -1.5, 13, stone, plain); for (const [y, H] of [[3.2, 2.45], [7.9, 2.2]]) h.open(M / 2, y, 0, 2.55, H, pane, { m: 0.22, proud: 0.1 }); h.open(M / 2, 12.3, 0, 0.55, 1.8, pane, { m: 0.18, proud: 0.09 }); h.open(2.3, -0.1, 0, 1.2, 0.85, pane, { rise: 0.3, m: 0.16, proud: 0.09 });
  for (const y of [2.8, 7.1]) course(h.near, 0, M, y, 0.2, 0.1, pale); h.box(M / 2, 0.02, M, 0.2, -1.5, 0.3, foot, { ...plain, roof: pale, sides: j => j === 2 ? false : null }); h.near.pinnacle(M / 2, -0.15, 17.7, 0.34, 0.9, pale);
  // the entrance tower between them
  const [t, N] = side(f, [-19.45, -5.4], [-19.45, -1.6]), c = N / 2 - 0.35, q = [[0, 0], [N, 0], [N, -2.9], [0, -2.9]]; t.prism(q, -3, 15.3, stone, { ...plain, roof: deck }); t.parapet(q, 15.3, 0.75, stone, { th: 0.42 }); t.near.band(q, 15.05, 0.26, 0.1, pale, { slope: 0.08 });
  t.box(N / 2, -0.21, 2, 0.42, 16.05, 16.65, stone, { ...plain, roof: pale }); t.box(N / 2, 0.03, 0.8, 0.16, 15.45, 16.4, pale, { ...plain, roof: pale }); for (const x of [0.3, N - 0.3]) t.box(x, -0.21, 0.6, 0.42, 16.05, 16.35, stone, { ...plain, roof: pale });
  for (const [y, H] of [[3.35, 2.6], [7.9, 2.4], [11.9, 2.2]]) t.open(c, y, 0, 1.4, H, pane, { m: 0.2, proud: 0.1 }); archring(t, c - 0.2, -3, 0.75, 0.9, 0.6, 0.36, 0.14, pale); t.open(c - 0.2, -1.32, 0.02, 1.75, 2.66, oak, { rise: 0.6, m: 0.05, proud: 0.05 }); for (const y of [2.8, 7.1]) course(t.near, 0, N, y, 0.2, 0.1, pale);
  f.box(-12.2, 13.5, 1.3, 0.95, 13, 17.9, clay, { ...plain, roof: deck }); f.near.band([[-12.85, 13.98], [-11.55, 13.98], [-11.55, 13.02], [-12.85, 13.02]], 17.5, 0.4, 0.1, clay);
}

// Sloane's north front, after photographs of 1912 and 2025: x runs west to east in its frame, so what stands left as you face the front has the higher x.
function sloane(k) {
  k.home(340, -782); const f = k.at(349.59, -754.47, -15.4, 11.7), F = k.F, S = (win = { type: 'none' }, o = {}) => k.style('gothic', { ...SLOANE, base: null, ...o, win });
  const stone = S(), dark = S(undefined, { wall: '#6c5047', trim: '#7c5e54' }), pale = S(undefined, { wall: SLOANE.trim, mat: 'plain', roof: SLOANE.trim }), foot = S(undefined, { wall: '#5b433b', trim: '#5b433b' }), glass = S(undefined, { trim: '#4b565f' }), deck = S(undefined, { roof: '#837f7a', roofMat: 'flat' }), copper = S(undefined, { wall: '#7fa596', trim: '#7fa596', mat: 'plain' }), steel = S(undefined, { wall: '#a9b3b1', mat: 'plain', roof: '#7d8785' });
  const pane = S({ type: 'tudor', w: 2, h: 2, sp: 9, sill: 1 }), arched = S({ type: 'lancet', w: 2, h: 2, sp: 9, sill: 1 }), oak = S({ type: 'door', w: 2, h: 3, sp: 9, sill: 0 }), cellar = S({ type: 'punched', w: 0.8, h: 0.5, sp: 2.3, sill: 0.78 }, { wall: '#5b433b', floorH: 1.9 });
  const BASE = 1.4, SILL = 3.2, UPPER = 8, EAVE = 11.75, SQ = { m: 0.16, proud: 0.08 };
  const lights = (g, x, y, n, w, h) => { for (let i = 0; i < n; i++) g.open(x + (i - (n - 1) / 2) * (w + 0.2), y, 0, w, h, arched, { rise: w * 0.55, m: 0.13, proud: 0.08 }); }; // a row of arched lights
  const mullioned = (g, x, y, w, h) => { g.open(x, y, 0, w, h, pane, SQ); g.near.box(x, 0.06, w, 0.12, y + h * 0.58, y + h * 0.58 + 0.12, pale, { ...plain, roof: pale }); }; // square-headed, with a stone bar across
  const courses = (g, x0, x1, ys = [SILL, UPPER]) => { for (const y of ys) course(g.near, x0, x1, y - 0.2, 0.2, 0.1, pale); };
  const plinth = (g, x0, x1, s = foot) => { g.wall([x0, 0.12], [x1, 0.12], -1.5, BASE, s, s === cellar ? { foot: 0 } : plain); g.face([[x0, BASE, 0.12], [x1, BASE, 0.12], [x1, BASE + 0.14, 0], [x0, BASE + 0.14, 0]], pale, { flags: F.TRIM, out: [0, 1, 1] }); };
  const pipe = (g, x, top = EAVE, s = copper) => { g.near.box(x, 0.13, 0.15, 0.15, 0, top, s, { ...plain, top: false }); g.near.box(x, 0.16, 0.36, 0.26, top - 0.75, top - 0.35, s, { ...plain, roof: s }); };
  // the slates carried out over the new wall, with the green copper gutter under them
  const eaves = (g, x0, x1, y1, back) => { g.face([[x0, EAVE, 0.36], [x1, EAVE, 0.36], [x1, y1, back], [x0, y1, back]], stone, { flags: F.ROOF, out: [0, 1, 1] }); course(g, x0, x1, EAVE - 0.24, 0.24, 0.42, copper); };
  const returns = (g, L, y, d) => { for (const x of [0, L]) g.wall([x, x ? 0 : -d], [x, x ? -d : 0], -1.5, y, dark, plain); };

  // the octagonal turret on the north-west corner
  const t = f.at(-33.3, -23.8), oct = (r, a = 0) => ngon(0, 0, r / COS, 8, a); t.prism(oct(2.35), -1.5, 8.9, dark, { ...plain, top: false }); t.loft(oct(2.35), 8.9, oct(1.95), 9.6, pale, { flags: F.TRIM }); t.prism(oct(1.95), 9.6, 19.7, dark, { ...plain, top: false }); t.loft(oct(1.95), 19.3, oct(2.2), 19.75, dark, { flags: F.TRIM }); t.near.band(oct(2.35), SILL - 0.2, 0.2, 0.09, pale); t.near.band(oct(2.35), UPPER - 0.2, 0.2, 0.09, pale);
  t.parapet(oct(2.2), 19.75, 0.85, dark, { th: 0.4 }); t.cap(oct(2), 20.1, deck); for (let i = 0; i < 8; i++) { const a = (22.5 + i * 45) * RAD; t.at(Math.sin(a) * 2.14, Math.cos(a) * 2.14, 22.5 + i * 45).box(0, 0, 0.95, 0.42, 20.6, 21.5, dark, { ...plain, roof: pale }); } t.prism(oct(2.5), -1.5, BASE, foot, { ...plain, roof: pale });

  // the square tower on the north-east corner: windows of every size up its stair, a battlemented crown, two steel flues on the roof
  { const q = [[25.9, -24.85], [34, -24.85], [34, -14.95], [25.9, -14.95]], w = f.at(29.95, -19.9), ring = (o, y, h, s, far) => (far ? f : f.near).band(q, y, h, o, s, { slope: 0.08 });
    f.prism(q, -1.5, 21.1, dark, { ...plain, roof: deck }); ring(0.13, -1.5, BASE + 1.5, foot, true); ring(0.1, SILL - 0.2, 0.2, pale); ring(0.1, UPPER - 0.2, 0.2, pale); ring(0.12, 15, 0.22, pale); ring(0.2, 19.25, 0.3, dark, true);
    for (const [a, b, n] of [[q[1], q[0], 4], [q[2], q[1], 5], [q[3], q[2], 4], [q[0], q[3], 5]]) { const [g, L] = side(f, a, b), p = L / (n + (n - 1) * 0.22); for (let i = 0; i < n; i++) g.box(p / 2 + i * p * 1.22, -0.23, p, 0.46, 21.1, 21.85, dark, { ...plain, roof: pale }); }
    const [n] = side(f, q[1], q[0]), [e] = side(f, q[2], q[1]), [r] = side(f, q[0], q[3]);
    for (const x of [1.75, 4.05, 6.35]) lights(n, x, 16.3, 2, 0.68, 1.75); lights(n, 2.6, 8.2, 2, 0.62, 2.7); n.open(6.4, 9.75, 0, 1.4, 1.4, pane, SQ); mullioned(n, 2.6, 3.4, 1.4, 2.75); lights(n, 6.4, 5.75, 1, 0.72, 1.5); n.open(6.4, 2, 0, 0.8, 1.3, pane, SQ);
    for (const x of [3.2, 6.7]) { lights(e, x, 16.3, 2, 0.68, 1.75); e.open(x, 8.3, 0, 0.75, 2.6, pane, SQ); mullioned(e, x, 3.4, 0.75, 2.75); } e.open(4.95, 12.3, 0, 0.75, 1.8, pane, SQ); lights(r, 3.2, 16.3, 2, 0.68, 1.75);
    for (const x of [-1.1, 0.75]) { w.cyl(x, 1.6, 0.78, 21.1, 24.6, steel, { n: 12 }); w.near.lathe(x, 1.6, [[0.78, 23], [0.92, 23.05], [0.92, 23.2], [0.78, 23.25]], steel, { n: 12 }); } }

  // the narrow piece between tower and gable: a side door, a leaded window over it, a low one under the eaves
  { const [g, L] = side(f, [25.9, -24.5], [22.2, -24.5]), c = 1.45; g.wall([0, 0], [L, 0], -1.5, EAVE, stone, plain); plinth(g, 2.75, L); eaves(g, 0, L, 12.45, -1.1); courses(g, 2.55, L); g.open(c, 0.5, 0, 1.25, 2.7, oak, { rise: 0.5, m: 0.34, proud: 0.16 }); g.near.box(c, 0.1, 2.3, 0.3, 3.55, 3.75, pale, { ...plain, roof: pale }); g.at(c, 0).box(0, 0.5, 2.1, 1, -0.5, 0.5, pale, { ...plain, roof: pale });
    lights(g, c, 5.5, 3, 0.62, 2.7); g.open(c, 9.9, 0, 2.2, 1.45, pane, SQ); pipe(g, L - 0.15); }

  // the east gable: a bay window through both storeys
  { const [g, L] = side(f, [22.2, -24.6], [13.4, -24.6]), c = L / 2; gabled(g, L, -1.5, 12.9, 4.9, dark, pale, { d: 0.7 }); returns(g, L, 12.9, 1.8); f.at(17.8, -23.4, 90).gable(0, 0, 2.4, L, 12.9, 4.9, dark, { ov: 0, ends: false });
    plinth(g, 0, c - 2.45, cellar); plinth(g, c + 2.45, L, cellar); courses(g, 0, c - 2.45); courses(g, c + 2.45, L);
    const bay = oriel(g, c, 4.9, 0.95, 0.95, -1.5, -1.4, 11.45, dark, 0.65), B = [[c - 2.45, 0], [c - 1.5, 0.95], [c + 1.5, 0.95], [c + 2.45, 0], [c + 2.45, -0.1], [c - 2.45, -0.1]]; for (const y of [SILL, UPPER]) g.near.band(B, y - 0.2, 0.2, 0.1, pale, { slope: 0.06 }); g.band(B, -1.5, BASE + 1.5, 0.12, foot, { slope: 0.1 });
    bay.forEach(([h, l], i) => { if (i === 1) { lights(h, l / 2, 8.25, 3, 0.7, 2.6); mullioned(h, l / 2, 3.45, 2.5, 2.65); } else { lights(h, l / 2, 8.25, 1, 0.7, 2.6); mullioned(h, l / 2, 3.45, 0.72, 2.65); } });
    for (const s of [-1, 1]) { lights(g, c + s * 3.35, 8.25, 1, 0.78, 2.6); mullioned(g, c + s * 3.35, 3.45, 0.8, 2.65); } lights(g, c, 13, 2, 0.72, 1.7); g.near.box(c, 0.1, 2.3, 0.24, 14.95, 15.13, pale, { ...plain, roof: pale }); }

  // the long front: rows of arched lights upstairs, mullioned windows below, a buttress on each side
  { const [g, L] = side(f, [13.4, -24.5], [-18.9, -24.5]), X = x => 13.4 - x, c = X(-3); g.wall([0, 0], [L, 0], BASE, EAVE, stone, plain); eaves(g, 0, L, 12.45, -0.65);
    for (const [a, b] of [[0, c - 3.6], [c + 3.6, L]]) { plinth(g, a, b, cellar); courses(g, a, b); }
    for (const x of [10.5, 5.9, -11.8, -16.5]) for (const s of [-1, 1]) lights(g, X(x) + s * 0.87, 8.25, 2, 0.62, 2.55); for (const x of [2.1, -8.1]) { lights(g, X(x), 8.25, 2, 0.62, 2.55); mullioned(g, X(x), 3.45, 1.45, 2.65); }
    for (const x of [11, 6.3, -12.3, -17.1]) mullioned(g, X(x), 3.45, 2.3, 2.65); for (const x of [8.65, -14.7]) g.buttress(X(x), 0, -1.5, 7, 0.85, 1.05, dark, { steps: [[SILL, 1.05], [7, 0.7]] });
    pipe(g, 0.3); pipe(g, c - 4); pipe(g, c + 4); pipe(g, L - 0.3);
    for (const x of [7.5, 4.2, -9.6, -15.8]) f.near.face([[x - 0.55, 14.63, -21.95], [x + 0.55, 14.63, -21.95], [x + 0.55, 15.53, -21.05], [x - 0.55, 15.53, -21.05]], glass, { flags: F.TRIM, out: [0, 1, -1] }); // skylights
    // the entrance: a wide Tudor arch between stepped buttresses, a great oriel above it under its own battlements
    const p = g.at(c, 0); p.box(0, 0.35, 5.6, 0.7, -1.5, 6.5, stone, { ...plain, roof: pale }); const d = p.at(0, 0.7);
    d.open(0, 0.9, 0, 2.45, 3.1, oak, { rise: 0.95, m: 0.1, proud: 0.04 }); archring(d, 0, 0.4, 3.05, 1.32, 1.02, 0.38, 0.16, pale); for (const s of [-1, 1]) d.near.box(s * 1.98, 0.08, 0.16, 0.16, 0.6, 4.75, pale, { ...plain, top: false }); d.near.box(0, 0.08, 4.12, 0.16, 4.75, 4.93, pale, { ...plain, roof: pale }); d.box(0, 0.06, 4.5, 0.3, 5.1, 5.3, pale, { ...plain, roof: pale }); d.near.box(0, 0.02, 3.9, 0.06, 5.45, 6.2, pale, { ...plain, roof: pale }); d.at(0, 0, 0, 0.42).steps(0, 0, 4.4, 3, pale);
    const bay = oriel(p, 0, 4.4, 1.0, 0.75, 6.2, 6.75, 11.4, dark, 0.05), B = [[-2.2, 0], [-1.45, 1], [1.45, 1], [2.2, 0], [2.2, -0.9], [-2.2, -0.9]]; bay.forEach(([h, l], i) => { const n = i === 1 ? 4 : 1, w = i === 1 ? 0.5 : 0.62; lights(h, l / 2, 7, n, w, 3.95); h.near.box(l / 2, 0.07, l - 0.12, 0.14, 8.75, 8.88, pale, { ...plain, roof: pale }); });
    p.prism(B, 11.4, 12.5, dark, { ...plain, roof: deck }); p.band(B, 11.3, 0.24, 0.14, pale, { slope: 0.08 }); for (const x of [-0.8, 0.8]) p.box(x, 0.8, 1.25, 0.4, 12.5, 13.05, dark, { ...plain, roof: pale }); for (const s of [-1, 1]) p.box(s * 1.95, -0.2, 0.42, 1.1, 12.5, 13.05, dark, { ...plain, roof: pale });
    for (const s of [-1, 1]) { p.buttress(s * 3.05, 0, -1.5, 8.6, 1, 2, dark, { steps: [[3.4, 1.95], [5.7, 1.5], [8.6, 1.05]] }); p.at(s * 3.05, 0.42, 90).gable(0, 0, 0.84, 0.9, 8.3, 0.85, dark, { ov: 0.05 }); p.near.box(s * 3.05, 2.02, 0.2, 0.18, 3, 3.45, copper, { ...plain, roof: copper }); } }

  // the west gable, its oriel carried on a pier
  { const [g, L] = side(f, [-18.9, -24.6], [-27.7, -24.6]), c = L / 2; gabled(g, L, -1.5, 12.9, 4.9, dark, pale, { d: 0.7 }); returns(g, L, 12.9, 0.7); plinth(g, 0, L, cellar); courses(g, 0, L);
    const bay = oriel(g, c, 4, 0.95, 0.75, 6.4, 7.8, 11.45, dark, 0.65); g.buttress(c, 0, -1.5, 6.9, 0.9, 1, dark, { steps: [[SILL, 1], [6.9, 0.7]] }); bay.forEach(([h, l], i) => lights(h, l / 2, 8.25, i === 1 ? 2 : 1, 0.7, 2.6)); g.near.band([[c - 2, 0], [c - 1.25, 0.95], [c + 1.25, 0.95], [c + 2, 0], [c + 2, -0.1], [c - 2, -0.1]], UPPER - 0.2, 0.2, 0.1, pale, { slope: 0.06 });
    for (const s of [-1, 1]) { lights(g, c + s * 3.2, 8.25, 1, 0.78, 2.6); mullioned(g, c + s * 2.45, 3.45, 1.5, 2.65); } lights(g, c, 13, 2, 0.72, 1.7); }
  // the last piece before the turret, and the gable end behind it
  { const [g, L] = side(f, [-27.7, -24.5], [-31.6, -24.5]); g.wall([0, 0], [L, 0], -1.5, EAVE, stone, plain); plinth(g, 0, L, cellar); courses(g, 0, L); eaves(g, 0, L, 12.45, -0.65); lights(g, 1.95, 8.25, 3, 0.62, 2.6); mullioned(g, 1.95, 3.45, 1.45, 2.65); pipe(g, 0.3); }
  // the west end towards Prospect Street (Eddy's photographs of July 2025): a gable off its middle, an uneven row of windows, one buttress between them
  { const [g, L] = side(f, [-34.05, -21.9], [-34.05, -10.85]), X = z => z + 21.9, FOOT = X(-19), TOP = X(-16.2); g.wall([0, 0], [FOOT, 0], -1.5, EAVE, dark, plain); g.wall([FOOT, 0], [TOP, 0], -1.5, [14.6, 17.8], dark, plain); g.wall([TOP, 0], [L, 0], -1.5, [17.8, 12.5], dark, plain); g.wall([L, 0], [L, -0.6], -1.5, 12.5, dark, plain); g.wall([FOOT, -0.6], [FOOT, 0], EAVE, 14.6, dark, plain);
    for (const [a, ya, b, yb] of [[FOOT - 0.2, 14.4, TOP, 17.8], [TOP, 17.8, L + 0.2, 12.3]]) for (const [z0, z1, u, w, out] of [[0.13, 0.13, -0.06, 0.3, [0, 0, 1]], [0.13, -0.6, 0.3, 0.3, [yb < ya ? 1 : -1, 1, 0]], [-0.6, -0.6, -0.06, 0.3, [0, 0, -1]]]) g.face([[a, ya + u, z0], [b, yb + u, z0], [b, yb + w, z1], [a, ya + w, z1]], pale, { flags: F.TRIM, out });
    eaves(g, 0, FOOT, 12.5, -0.7); plinth(g, 0, L); courses(g, 0, L); pipe(g, FOOT + 0.15, EAVE, foot); g.buttress(X(-15.15), 0, -1.5, 9.4, 0.85, 0.75, dark, { steps: [[SILL, 0.75], [6.6, 0.55], [9.4, 0.35]] });
    for (const z of [-20.2, -16.55, -13.6]) lights(g, X(z), 8.25, 2, 0.62, 2.55); mullioned(g, X(-16.6), 3.45, 1.45, 2.65); for (const z of [-14.35, -13.3]) g.open(X(z), -0.15, 0.12, 0.72, 1.35, pane, SQ); g.open(X(-16.2), 13.2, 0, 1.1, 1.5, pane, SQ); }
  { const [g, L] = side(f, [-34.05, -10.85], [-26.5, -10.85]); g.wall([0, 0], [L, 0], -1.5, 12.2, dark, plain); plinth(g, 0, L); courses(g, 0, L); for (const x of [2.1, 3.1]) g.open(x, -0.35, 0.12, 0.72, 1.4, pane, SQ); } // (plain above its cellar windows: a tree hides it in every photograph)

  // the outside stair in the corner behind it, brown concrete, up to the attic
  { const con = S(undefined, { wall: '#80594d', trim: '#80594d', mat: 'plain', roof: '#6d5148', roofMat: 'flat' }), post = S(undefined, { wall: '#9a7567', mat: 'plain', roof: '#9a7567' }), X0 = -29.1, XM = -27.85, X1 = -26.6, N = [-10.8, -9.5], M = [-6, -4.7], way = [N[1], M[0]];
    const flight = (a, b, y0, y1) => { const at = (x, d, i) => [x, (i ? y1 : y0) + d, way[i]]; f.face([at(a, 0, 0), at(b, 0, 0), at(b, 0, 1), at(a, 0, 1)], con, { flags: F.ROOF, out: [0, 1, 0] }); f.face([at(a, -0.35, 0), at(b, -0.35, 0), at(b, -0.35, 1), at(a, -0.35, 1)], con, { out: [0, -1, 0] });
      for (const [x, o] of [[a, -1], [b, 1]]) { const q = x - o * 0.12; f.face([at(x, -0.35, 0), at(x, -0.35, 1), at(x, 1, 1), at(x, 1, 0)], con, { out: [o, 0, 0] }); f.face([at(q, 0, 0), at(q, 0, 1), at(q, 1, 1), at(q, 1, 0)], con, { out: [-o, 0, 0] }); f.face([at(x, 1, 0), at(x, 1, 1), at(q, 1, 1), at(q, 1, 0)], con, { flags: F.TRIM, out: [0, 1, 0] }); } };
    const landing = (z, y, end, a = X0) => { f.box((a + X1) / 2, (z[0] + z[1]) / 2, X1 - a, z[1] - z[0], y - 0.35, y, con, plain); f.box(a + 0.06, (z[0] + z[1]) / 2, 0.12, z[1] - z[0], y, y + 1, con, plain); if (end) f.box((a + X1) / 2, z[1] - 0.06, X1 - a, 0.12, y, y + 1, con, plain); };
    f.box(XM, -5.35, 2.5, 1.3, -1.6, -0.3, con, plain); flight(XM, X1, 2.4, -0.3); flight(X0, XM, 2.4, 4.75); flight(XM, X1, 7.1, 4.75); flight(X0, XM, 7.1, 9.2); flight(XM, X1, 10.4, 9.2);
    for (const y of [2.4, 7.1]) landing(N, y); landing(N, 10.4, false, XM); for (const y of [4.75, 9.2]) landing(M, y, true); for (const z of [N[1], M[0]]) f.box(XM, z, 0.34, 0.34, -1.6, 11.8, post, plain); f.box(X0 + 0.2, M[0], 0.34, 0.34, -1.6, 9, post, plain);
    mullioned(side(f, [-23.8, -7], [-23.8, -0.1])[0], 3.4, -0.35, 1.45, 1.6);
    for (const [x, z, w, d] of [[-29.75, -7.75, 0.35, 6.2], [-29.75, -1.45, 0.35, 3.9], [-26.9, 0.32, 5.35, 0.35]]) { f.box(x, z, w, d, -3, 0.65, stone, { ...plain, roof: pale }); f.near.box(x, z, w + 0.14, d + 0.14, 0.55, 0.72, pale, { ...plain, roof: pale }); } } // the wall round its foot


  // the pair of tall chimneys behind the entrance
  for (const x of [0.2, -6.2]) { const c = f.at(x, -19.3), q = chamfer(0, 0, 1.6, 1.05, 0.22); c.prism(q, 14, 20.75, dark, { ...plain, top: false }); c.loft(q, 20.35, offset(q, 0.14), 20.55, dark, { flags: F.TRIM }); c.prism(offset(q, 0.14), 20.55, 21.1, dark, { ...plain, roof: deck }); }
}

// The low brownstone walls that hold the lawns before Sloane and Sage up from Prospect Street's sidewalk, turning in along the drive between them. Sloane's ends in the lawn where the photograph does: how far north it goes is not known.
function streetwalls(k) {
  k.home(292, -770); const w = k.at(0, 0, 0, 0), F = k.F, S = (wall, o = {}) => k.style('gothic', { ...SLOANE, base: null, wall, ...o, win: { type: 'none' } }), stone = S('#7d5a4e'), cap = S('#8b7068', { mat: 'plain', trim: '#8b7068', roof: '#8b7068' }), H = 0.95, T = 0.5;
  for (const [run, ends] of [[[[295.3, -785.7], [291.9, -767.1], [309.4, -762.9]], 0.35], [[[290.7, -760.9], [288.5, -749.8]], H]]) {
    const P = []; run.slice(1).forEach((b, i) => { const a = run[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.5)); for (let j = i ? 1 : 0; j <= n; j++) P.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
    const Y = P.map(([x, z], i) => k.ground(x, z) + (i > P.length - 5 ? H + (ends - H) * (i - P.length + 5) / 4 : H)); // lower as it climbs the drive
    P.slice(1).forEach((b, i) => {
      const [g, L] = side(w, P[i], b), y = [Y[i], Y[i + 1]], foot = Math.min(k.ground(...P[i]), k.ground(...b)) - 0.8; g.wall([0, 0], [L, 0], foot, y, stone, plain); g.wall([L, -T], [0, -T], foot, [y[1], y[0]], stone, plain); if (!i) g.wall([0, -T], [0, 0], foot, y[0], stone, plain); if (i === P.length - 2) g.wall([L, 0], [L, -T], foot, y[1], stone, plain);
      for (const [z0, u, z1, v, out] of [[0.1, -0.12, 0.1, 0.1, [0, 0, 1]], [0.1, 0.1, -T - 0.1, 0.1, [0, 1, 0]], [-T - 0.1, -0.12, -T - 0.1, 0.1, [0, 0, -1]]]) g.face([[-0.05, y[0] + u, z0], [L + 0.05, y[1] + u, z0], [L + 0.05, y[1] + v, z1], [-0.05, y[0] + v, z1]], cap, { flags: F.TRIM, out });
    });
  }
}
