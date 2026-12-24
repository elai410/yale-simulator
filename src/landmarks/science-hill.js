// Science Hill's Gothic laboratories round Sachem's Wood: the brick Environmental Science Center (2001) with its octagonal corner
// tower and open porch, brownstone Sage Hall (1923) on Prospect Street, and dark Sloane Physics (1912) with its corner turret. The
// walls and roofs the laser scan measured stay; the fronts, the towers it missed and the stonework are made here after photographs.
import { headAt, ngon, rect } from '../landmark-kit.js';

export const name = 'Science Hill', replaces = ['m2303']; // (m2303: a container that stood before Sloane when the laser flew over)
const RAD = Math.PI / 180, COS = Math.cos(Math.PI / 8), plain = { plain: true };
const ESC = { wall: '#7f5f58', mat: 'brick', trim: '#a98b80', roof: '#69717c', glass: '#454e5b', base: { h: 1.0, col: '#98796f' }, win: { type: 'tudor', w: 1.35, h: 2.2, sp: 3.1, sill: 0.75 }, floorH: 3.95, crenel: 0, door: 0, doorCol: '#7c5839' };
const SAGE = { wall: '#967c71', mat: 'ashlar', trim: '#ac9284', roof: '#69717a', glass: '#464c57', base: { h: 1.2, col: '#84695f' }, win: { type: 'tudor', w: 1.3, h: 2.1, sp: 3.4, sill: 1.0 }, floorH: 3.6, crenel: 0, door: 0, doorCol: '#7b5a3c' };
const SLOANE = { wall: '#7f655c', mat: 'ashlar', trim: '#8f776c', roof: '#68727b', glass: '#3f454f', base: { h: 1.0, col: '#5b473f' }, win: { type: 'tudor', w: 1.6, h: 2.65, sp: 3.5, sill: 2.35 }, floorH: 5.25, crenel: 0, door: 0, doorCol: '#54402f' };
export const cuts = [[298.2, -734.2], [304.5, -735.5], [303.4, -728.7], [301.9, -728.3], [304.9, -735], [303.1, -735.2], [299.6, -734.7], [300.4, -734.7], [298.7, -735], [306.3, -735.2]].map(([x, z]) => rect(x, z, 0.5, 0.5)); // on Sage's flat top: one machine, which the scan took for ten boxes lying across each other
export const styles = { w217341967: ['brickGothic', ESC], w228473355: ['gothic', SAGE], w228473356: ['gothic', SLOANE] };

export function build(k) { environment(k); sage(k); sloane(k); }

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

function sloane(k) {
  k.home(340, -782); const f = k.at(349.59, -754.47, -15.4, 11.7), F = k.F, S = (win = { type: 'none' }, o = {}) => k.style('gothic', { ...SLOANE, base: null, ...o, win });
  const stone = S(), dark = S(undefined, { wall: '#64504a', trim: '#74605a' }), pale = S(undefined, { wall: SLOANE.trim, mat: 'plain', roof: SLOANE.trim }), foot = S(undefined, { wall: '#5b473f' }), deck = S(undefined, { roof: '#837f7a', roofMat: 'flat' }), pane = S({ type: 'tudor', w: 2, h: 2, sp: 9, sill: 1 }), arched = S({ type: 'tracery', w: 2, h: 2, sp: 9, sill: 1 }), oak = S({ type: 'door', w: 2, h: 3, sp: 9, sill: 0 });
  // the octagonal turret on the north-west corner
  const t = f.at(-33.3, -23.8), oct = (r, a = 0) => ngon(0, 0, r / COS, 8, a); t.prism(oct(2.35), -1.5, 8.9, dark, { ...plain, top: false }); t.loft(oct(2.35), 8.9, oct(1.95), 9.6, pale, { flags: F.TRIM }); t.prism(oct(1.95), 9.6, 19.7, dark, { ...plain, top: false }); t.loft(oct(1.95), 19.3, oct(2.2), 19.75, dark, { flags: F.TRIM }); t.near.band(oct(2.35), 6.5, 0.2, 0.09, pale); t.near.band(oct(1.95), 14, 0.2, 0.09, pale);
  t.parapet(oct(2.2), 19.75, 0.85, dark, { th: 0.4 }); t.cap(oct(2), 20.1, deck); for (let i = 0; i < 8; i++) { const a = (22.5 + i * 45) * RAD; t.at(Math.sin(a) * 2.14, Math.cos(a) * 2.14, 22.5 + i * 45).box(0, 0, 0.95, 0.42, 20.6, 21.5, dark, { ...plain, roof: pale }); } t.box(0, 0, 5.1, 5.1, -1.5, 1.9, foot, { ...plain, roof: pale });
  // the bay between it and the gable: a mullioned window below, three arched ones above
  const three = (g, x, y, w, h, n = 3) => { for (let i = 0; i < n; i++) g.open(x + (i - (n - 1) / 2) * (w + 0.24), y, 0, w, h, arched, { rise: w * 0.55, m: 0.14, proud: 0.08 }); };
  { const [g, L] = side(f, [-27.6, -24.5], [-31.6, -24.5]); g.wall([0, 0], [L, 0], -0.5, 12.3, stone, plain); g.open(L / 2, 3.1, 0, 1.7, 2.8, pane, { proud: 0.1 }); three(g, L / 2, 8.3, 0.72, 2.6); g.face([[0, 12.3, 0], [L, 12.3, 0], [L, 12.7, -0.5], [0, 12.7, -0.5]], stone, { flags: F.ROOF, out: [0, 1, 0] }); course(g.near, 0, L, 7, 0.2, 0.09, pale); }
  // the gable with its oriel on a carved bracket
  { const [g, L] = side(f, [-18.9, -24.75], [-27.7, -24.75]), c = L / 2; gabled(g, L, -0.5, 12.9, 4.9, dark, pale, { d: 0.7 }); for (const x of [0, L]) g.wall([x, x ? 0 : -0.7], [x, x ? -0.7 : 0], -0.5, 12.9, dark, plain);
    const bay = oriel(g, c, 4, 0.95, 0.75, 5.5, 7, 12, dark, 0.7); g.box(c, 0.16, 0.95, 0.36, -0.5, 5.9, dark, { ...plain, roof: pale }); bay.forEach(([h, l], i) => i === 1 ? three(h, l / 2, 8.3, 0.85, 2.7, 2) : three(h, l / 2, 8.3, 0.7, 2.7, 1)); g.band([[c - 2, 0], [c - 1.25, 0.95], [c + 1.25, 0.95], [c + 2, 0], [c + 2, -0.1], [c - 2, -0.1]], 7, 0.3, 0.12, pale, { slope: 0.1 });
    for (const t of [-1, 1]) { three(g, c + t * 3.05, 8.5, 0.85, 2.7, 1); g.open(c + t * 2.55, 3.1, 0, 1.6, 2.8, pane, { m: 0.22, proud: 0.1 }); } three(g, c, 13.1, 0.75, 1.9, 2); course(g.near, 0, L, 7, 0.2, 0.09, pale); g.box(c, 0.1, L, 0.3, -0.5, 2, foot, { ...plain, roof: pale }); }
  // the entrance further east, and the tall chimneys
  { const [g, L] = side(f, [-1.3, -24.8], [-6.1, -24.8]), c = L / 2; gabled(g, L, -0.5, 12.6, 2.5, dark, pale, { d: 0.7 }); f.at(-3.7, -23, 90).gable(0, 0, 3.4, L, 12.6, 2.5, dark, { ov: 0, ends: false }); for (const x of [0, L]) g.wall([x, x ? 0 : -0.7], [x, x ? -0.7 : 0], -0.5, 12.6, dark, plain); archring(g, c, -0.5, 3, 1.05, 0.95, 0.45, 0.22, pale); g.open(c, 1.05, 0.02, 2.05, 2.9, oak, { rise: 0.95, m: 0.05, proud: 0.05 }); three(g, c, 8.4, 0.85, 2.6); three(g, c, 5.3, 0.6, 1.3, 2); course(g.near, 0, L, 7.4, 0.2, 0.09, pale); }
  for (const [x, z, w, d] of [[-17.2, -15.2, 1.7, 1], [-6.5, -19.5, 1.7, 1], [1, -19.5, 1.7, 1]]) { f.box(x, z, w, d, 14, 21, dark, { ...plain, roof: deck }); f.near.band([[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]], 20.55, 0.45, 0.1, dark); }
}
