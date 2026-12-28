// Upper Science Hill beside Whitney Avenue, all of it finished in 2025 and 2026 (TenBerke and Ballinger): the Advanced Instrumentation
// Development Center (orange terracotta over glass, a glass pavilion at its door), the Wright Laboratory's Exploration Wing (pale concrete
// under a crown of folded metal), the Edwards-Whitney Garage behind its fine metal mesh and the Chemical Safety Building. The laser scan
// of 2023 knows none of them: outlines from the map, heights and everything else from photographs of 2025 and 2026 (three aerial ones of
// August 2026 were solved for their cameras). Sides that no photograph shows are plain walls.
import { rect } from '../landmark-kit.js';
import { pierced, slab, stuff } from './arts-parts.js';

export const name = 'Upper Science Hill', replaces = ['w1465262372', 'w1465262373', 'w1465262374', 'w1465262375', 'w228473354', 'w363775881'];
const U = [513.16, -922.44, -16.67], bare = { plain: true, top: false }, plain = { plain: true }, front = { plain: true, sides: i => i === 2 ? false : null }; // U: the frame all plans were measured in; heights are the map's own
const span = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

export function build(k) {
  const u = k.at(...U, 0), S = {
    steel: stuff(k, '#5d686f'), fascia: stuff(k, '#6d7c85'), metal: stuff(k, '#8fa0ac'), panel: stuff(k, '#74858f', { mat: 'metal' }), white: stuff(k, '#dde2e6'), dark: stuff(k, '#35373b'), concrete: stuff(k, '#bbbdbd'), precast: stuff(k, '#c1c1be'),
    pane: stuff(k, '#5d686f', { glass: '#4d6170', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 9, sill: 0 } }), louvre: stuff(k, '#565c5f', { doorCol: '#4d4a49', win: { type: 'louvre' } }), black: stuff(k, '#3f4549', { glass: '#44525c', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 9, sill: 0 } }), door: stuff(k, '#8f8e89', { doorCol: '#a09e98', win: { type: 'door' } }),
  };
  aidc(k, u.at(62.7, 33.65, 0.57), S); wing(k, u.at(62.7, 33.65, 0.7), S); garage(k, u.at(97.85, 22.65, -3.1), S); safety(k, u.at(-111.4, -45.1, 1.38), S); old(k); ground(u, S);
}
const land = (f, x, z) => { const p = f.pt([x, 0, z]); return f.k.ground(p[0], p[2]) - f.y; };

// --- the Advanced Instrumentation Development Center: +z faces south, the front runs from x -24.8 to 24.8
const TERRA = '#a35e49', W = 24.8, ROOF = 12.5, TOP = 12.9, FLOOR2 = 7.6, SILL = 4.5, NE = -19.2;
function aidc(k, f, S) {
  const c = f.pt([0, 0, -12]); k.home(c[0], c[2]);
  const ribs = stuff(k, TERRA, { mat: 'clapboard', roof: '#dde2e6' }), upright = stuff(k, TERRA, { mat: 'ribs' }), clay = stuff(k, TERRA), copper = stuff(k, '#7d4c3b');
  const RING = [[-W, 0], [W, 0], [W, NE], [18.6, NE], [18.6, -24], [-1.2, -24], [-1.2, -33], [-16, -33], [-16, -38], [-W, -38]], P0 = -8.7, P1 = 12.1, G0 = 16.9;
  f.prism(RING, FLOOR2, ROOF, ribs, { plain: true, under: false, sides: i => i === 1 ? false : null }); f.parapet(RING, ROOF, TOP - ROOF, ribs);
  // the west half of the front and the sides nobody has photographed stand on the ground
  for (const [a, b] of [[[-W, 0], [P0, 0]], [[-1.2, -33], [-16, -33]], [[-16, -33], [-16, -38]], [[-16, -38], [-W, -38]], [[-W, -38], [-W, 0]]]) f.wall(a, b, 2, FLOOR2, ribs, plain);
  f.wall([18.6, NE], [18.6, -24], 2, ROOF, S.steel, plain); const link = f.at(18.6, (NE - 24) / 2, 90); for (const y of [SILL, 8.8]) link.open(0, y, 0, 4.3, 3.6, S.pane, { m: 0.05 }); // the glazed joint between it and the wing

  // front, upstairs: a square window under a louvre in every bay; downstairs the same in the west
  const lowSill = Math.max(4.75, Math.max(...[-20, -10.3].map(x => land(f, x, 1))) + 0.35), window = (x, y) => { f.open(x, y, 0, 1.35, 1.35, S.pane, { m: 0.07 }); f.open(x, y + 1.5, 0, 1.35, 1.2, S.louvre, { m: 0.02 }); };
  for (const x of [-23.1, -19.9, -16.7, -13.5, -10.3, 12.75, 15.85, 18.95, 22.1]) window(x, 8.65); for (const x of [-19.9, -16.7, -13.5, -10.3]) window(x, lowSill);
  { const y = land(f, -23.1, 0.5); slab(f, -24.1, -22.1, y - 0.5, 8.5, 0, 0.05, S.concrete); f.open(-23.1, y + 0.03, 0.06, 1.3, 2.15, S.door, { m: 0.06 }); } // its last bay: a pale panel over a door
  slab(f, -22, P0, 2, 4.4, 0, 0.06, S.concrete);

  // the ground floor in the east: glass on a low kerb between two lips of metal, set back at the door under the storey above
  const E = W - 0.12, z0 = -0.12, B = -2.4, kerb = [[G0, 0], [W, 0], [W, NE], [G0, NE]];
  f.prism(kerb, 2, SILL, S.concrete, plain); f.wall([G0, z0], [E, z0], SILL, 7.35, S.steel, plain); f.wall([E, z0], [E, NE], SILL, 7.35, S.steel, plain); f.wall([G0, B], [G0, z0], SILL, 7.35, S.steel, plain);
  f.prism([[P1, 0.1], [W + 0.1, 0.1], [W + 0.1, NE], [P1, NE]], 7.3, FLOOR2, S.fascia, plain); f.near.band([[P1, 0.1], [W + 0.1, 0.1], [W + 0.1, NE], [P1, NE]], 7.52, 0.08, 0.14, S.fascia);
  const glaze = (g, widths) => { let x = 0; for (const w of widths) { g.open(x + w / 2, SILL + 0.05, 0, w - 0.1, 2.7, S.pane, { m: 0.05, proud: 0.03 }); slab(g.near, x - 0.05, x + 0.05, SILL, 7.3, 0, 0.16, S.steel, bare); x += w; } slab(g.near, x - 0.1, x, SILL, 7.3, 0, 0.16, S.steel, bare); };
  glaze(f.at(G0, z0), [0.62, 0.62, 0.77, 0.77, 1.6, 1.7, 1.7]); glaze(f.at(E, z0, 90), [1.98, 1.98, 1.98, 1.98, ...Array(8).fill(0.91), 1.94, 1.94]); f.at(G0, (B + z0) / 2, -90).open(0, SILL + 0.05, 0, 2.1, 2.7, S.pane, { m: 0.05, proud: 0.03 });
  { const y = land(f, 14.5, 0.5); f.wall([P1, B], [G0, B], 2, 7.35, S.steel, plain); for (const [x, w, y0, h] of [[12.75, 1.1, 0.05, 3.2], [13.95, 0.95, 0.05, 2.35], [14.95, 0.95, 0.05, 2.35], [14.45, 1.95, 2.55, 0.7], [16.15, 1.3, 0.05, 3.2]]) f.open(x, y + y0, B, w, h, S.pane, { m: 0.05, proud: 0.03 }); for (const x of [14.36, 14.54]) slab(f.near, x - 0.02, x + 0.02, y + 0.85, y + 1.35, B + 0.03, 0.09, S.metal); }

  // east, upstairs: two broad ribbed panels, then six deep bays between fins, the first four with tall windows
  const e = f.at(W, 0, 90), D = -0.55, F0 = 7.7, F1 = -NE - 0.15, bay = (F1 - F0) / 6;
  e.wall([0, 0], [F0, 0], FLOOR2, 12, upright, plain); e.wall([0, 0], [-NE, 0], 12, ROOF, ribs, plain); e.face([[F0, 12, D], [-NE, 12, D], [-NE, 12, 0], [F0, 12, 0]], clay, { out: [0, -1, 0] }); e.wall([F0, D], [-NE, D], FLOOR2, 12, upright, plain);
  e.face([[F0, FLOOR2, 0], [F1, FLOOR2, 0], [F1, 8.9, D], [F0, 8.9, D]], ribs, { out: [0, 1, 1] });
  for (let i = 0; i <= 6; i++) e.box(F0 + i * bay, D / 2, 0.24, -D, FLOOR2, 12, clay, bare); for (let i = 0; i < 4; i++) e.open(F0 + (i + 0.5) * bay, 9, D, 1.2, 2.3, S.pane, { m: 0.07, proud: 0.03 });

  // the skylights: four ridges of metal
  f.box(1.5, -9.4, 19.6, 11.2, ROOF, 13.1, S.panel, { ...plain, under: false }); for (let i = 0; i < 4; i++) { const a = -3.8 - i * 2.8, m = a - 1.4, b = a - 2.8, [l, r] = [-8.3, 11.3];
    f.face([[l, 13.1, a], [r, 13.1, a], [r, 15.9, m], [l, 15.9, m]], S.panel, { out: [0, 1, 1] }); f.face([[l, 13.1, b], [r, 13.1, b], [r, 15.9, m], [l, 15.9, m]], S.panel, { out: [0, 1, -1] }); for (const [x, t] of [[l, -1], [r, 1]]) f.face([[x, 13.1, a], [x, 13.1, b], [x, 15.9, m]], S.metal, { out: [t, 0, 0] }); }

  // the pavilion: twelve bays by seven of clear glass in grey steel, curtains of copper mesh inside, a leaning metal edge to its roof
  const Z = 11.6, FOOT = 4.1, HEAD = 11.25, ring = [[P0, Z], [P1, Z], [P1, 0], [P0, 0]], top = [[P0 + 0.25, Z - 0.25], [P1 - 0.25, Z - 0.25], [P1 - 0.25, 0], [P0 + 0.25, 0]], open = i => i === 2 ? false : null;
  f.prism([[P0 - 0.05, Z + 0.05], [P1 + 0.05, Z + 0.05], [P1 + 0.05, 0], [P0 - 0.05, 0]], 2, FOOT, S.concrete, plain); f.prism([[P0 + 1.5, Z - 1.5], [P1 - 1.5, Z - 1.5], [P1 - 1.5, 0], [P0 + 1.5, 0]], FOOT, HEAD, S.dark, bare);
  f.loft(ring, HEAD, top, 12, S.fascia, { flags: k.F.PLAIN }); f.cap(top, 11.98, S.white); f.cap(ring, HEAD, S.steel, { up: false });
  for (const [g, L, n] of [[f.at(P0, Z), P1 - P0, 12], [f.at(P1, Z, 90), Z, 7], [f.at(P0, 0, -90), Z, 7]]) { const w = L / n;
    for (let i = 0; i <= n; i++) { const end = i % n ? 0.06 : 0.2; g.box(Math.min(Math.max(i * w, end), L - end), -0.11, end * 2, 0.22, FOOT, HEAD, S.steel, bare); }
    for (const [y, h] of [[FOOT, 0.12], [4.75, 0.1], [7.3, 0.12], [10.65, 0.1]]) slab(g, 0, L, y, y + h, -0.14, 0.12, S.steel);
    for (let i = 0; i < n * 3; i++) if (i % 9 !== 4) { const x = Math.min(Math.max((i + 0.5) * w / 3, 1), L - 1); g.face([[x - 0.19, 4.4, -0.9], [x + 0.19, 4.4, -0.9], [x + 0.19, 10.7, -0.9], [x - 0.19, 10.7, -0.9]], copper, { out: [0, 0, 1] }); }
    g.near.face([[0, FOOT, -0.06], [L, FOOT, -0.06], [L, HEAD, -0.06], [0, HEAD, -0.06]], S.pane, { flags: k.F.PANE, out: [0, 0, 1], uv: [[0, 0], [L, 0], [L, 1], [0, 1]].map(([x, t]) => [x, t * (HEAD - FOOT), HEAD - FOOT, w]) }); }

  // on the forecourt: a bench, a bicycle rack, three bollards
  const n = f.near, wood = stuff(k, '#8f7d6c'), at = (x, z) => n.at(x, z, 0, land(f, x, z)); { const g = at(21.6, 0.9); g.box(0, 0, 2.5, 0.5, 0.4, 0.48, wood, plain); g.box(0, -0.24, 2.5, 0.06, 0.62, 0.85, wood, plain); for (const x of [-0.9, 0.9]) g.box(x, -0.05, 0.12, 0.45, 0, 0.62, S.dark, plain); }
  { const g = at(23.4, 8.6); for (const x of [-0.35, 0.35]) g.box(x, 0, 0.07, 3.2, 0, 0.09, S.dark, plain); for (let i = 0; i < 7; i++) { const z = -1.4 + i * 0.47; for (const x of [-0.35, 0.35]) g.box(x, z, 0.05, 0.05, 0.09, 0.85, S.steel, bare); g.box(0, z, 0.75, 0.05, 0.8, 0.85, S.metal, plain); } }
  for (const [x, z] of [[20.6, 14.7], [21.9, 14.2], [23.2, 13.7]]) at(x, z).cyl(0, 0, 0.09, 0, 1.05, S.metal, { n: 8 });
}

// --- the Exploration Wing, in nearly the same frame: precast concrete, and round its top metal folded like a paper crown, flat at its foot
const BASE = 11.7, CROWN = 16.9, DEEP = 0.75;
function wing(k, f, S) {
  const X0 = -1.2, X1 = 18.6, Z1 = -24, Z0 = -105.6, c = f.pt([9, 0, -65]); k.home(c[0], c[2]);
  f.prism([[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]], 2, BASE, S.precast, bare);
  const crown = (x, z, turn, L, n) => { const g = f.at(x, z, turn), P = L / n, at = t => Math.min(Math.max(t, 0), 1) * L, T = 0.25 / n; // from x to the right as seen from outside
    for (let i = 0; i <= n; i++) { const m = i / n, h = 0.5 / n, [a, b, l, r] = [at(m - h), at(m + h), at(m - T), at(m + T)];
      g.face([[a, BASE, 0], [b, BASE, 0], [r, CROWN, 0], [l, CROWN, 0]], S.metal, { out: [0, 0, 1] }); g.face([[l, CROWN, 0], [r, CROWN, 0], [b, CROWN, -DEEP], [a, CROWN, -DEEP]], S.metal, { out: [0, 1, 0] });
      if (i < n) { const e = at(m + 1 / n - T); g.face([[b, BASE, 0], [b, CROWN, -DEEP], [r, CROWN, 0]], S.panel, { out: [P, 0, P] }); g.face([[b, BASE, 0], [e, CROWN, 0], [b, CROWN, -DEEP]], S.metal, { out: [-P, 0, P] }); } } };
  crown(X0, Z1, 0, X1 - X0, 12); crown(X1, Z1, 90, Z1 - Z0, 49); crown(X1, Z0, 180, X1 - X0, 12); crown(X0, Z1 - 10, -90, 10, 6);
  f.wall([X0, Z0], [X0, Z1 - 10], BASE, CROWN, S.panel, plain); f.face([[X0, CROWN, Z0], [X0 + DEEP, CROWN, Z0], [X0 + DEEP, CROWN, Z1 - 10], [X0, CROWN, Z1 - 10]], S.metal, { out: [0, 1, 0] });
  // the roof, and the sunken yard for machines near its north end
  const [a, b, n, s] = [X0 + DEEP, X1 - DEEP, Z0 + DEEP, Z1 - DEEP], [p, q, v, w] = [3.4, 13.9, -99.5, -89], quad = (x0, x1, z0, z1, y, m) => f.cap([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, m);
  quad(a, b, w, s, CROWN, S.white); quad(a, b, n, v, CROWN, S.white); quad(a, p, v, w, CROWN, S.white); quad(q, b, v, w, CROWN, S.white); quad(p, q, v, w, CROWN - 2.6, S.steel);
  for (const [i, j] of [[[p, v], [q, v]], [[q, v], [q, w]], [[q, w], [p, w]], [[p, w], [p, v]]]) f.wall(i, j, CROWN - 2.6, CROWN, S.panel, plain);
  // three bays of metal to the east, each with a window off its middle
  const e = f.at(X1, 0, 90); for (const m of [36.8, 61.8, 88]) { slab(e, m - 2.75, m + 2.75, 2, BASE, 0, 0.06, S.panel, bare); e.open(m + 0.75, 4.6, 0.06, 3.4, 4.2, S.pane, { m: 0.08, proud: 0.03 }); }
}

// --- the Edwards-Whitney Garage: +z faces south, x from the west wall to Whitney Avenue; four decks behind a screen of fine mesh
function garage(k, f, S) {
  const L = 37.6, N = -92.3, T = 14.75, M = 14.3, D = 13.6, Q = -16.6, R = -69, MID = 19.3, DROP = 3, c = f.pt([L / 2, 0, N / 2]); k.home(c[0], c[2]);
  const low = Math.min(5.6, Math.max(3.3, land(f, 29, 1) + 2.6)), mesh = stuff(k, '#a09d99', { mat: 'ribs' }), shade = stuff(k, '#86827d', { mat: 'ribs' }), post = stuff(k, '#7c766e'), coal = stuff(k, '#454b50', { mat: 'ribs' }); // (the doorway for cars keeps its height wherever the land lies)
  const at = t => M - (M - low) * t, bands = [0, 0.1, 0.21, 0.4, 0.53, 0.71, 0.85, 1].map(at);
  const screen = (x, z, turn, w, posts, skip = 0) => { const g = f.at(x, z, turn); for (let i = 0; i < 7; i++) g.wall([skip, 0], [w, 0], bands[i + 1], bands[i], i % 2 ? shade : mesh, plain); g.wall([skip, 0], [w, 0], M, T, S.concrete, plain);
    for (const p of span(posts, skip + 0.07, w - 0.07)) g.near.face([[p - 0.07, low, 0.06], [p + 0.07, low, 0.06], [p + 0.07, M, 0.06], [p - 0.07, M, 0.06]], post, { out: [0, 0, 1] }); for (const y of bands.slice(1)) g.near.face([[skip, y, 0.05], [w, y, 0.05], [w, y + 0.09, 0.05], [skip, y + 0.09, 0.05]], post, { out: [0, 0, 1] }); return g; };
  screen(0, 0, 0, L, 10, 9.5); const e = screen(L, 0, 90, -N, 32), w = screen(0, N, -90, -N, 30); f.wall([L, N], [0, N], -1, T, S.precast, plain); w.wall([0, 0], [-N, 0], 0, low, S.concrete, plain);
  // at its foot: the way in for cars in the south-east, and along the avenue a long gap over a low wall
  pierced(f, 9.5, L, -1, low, 0, S.concrete, [{ x: 28.95, w: 7.5, sill: -1, spring: low - 0.25, rise: 0 }, { x: 35, w: 4, sill: low - 1.6, spring: low - 0.25, rise: 0 }], { depth: 5 }); f.wall([20, -5], [L - 0.3, -5], -1, low, S.dark, plain);
  { const g = low - 1.35; e.wall([0, 0], [-N, 0], -2, g, S.concrete, plain); e.wall([0, -0.6], [-N, -0.6], g, low, S.dark, plain); e.face([[0, g, 0], [-N, g, 0], [-N, g, -0.6], [0, g, -0.6]], S.concrete, { out: [0, 1, 0] }); e.face([[0, low, 0], [-N, low, 0], [-N, low, -0.6], [0, low, -0.6]], S.dark, { out: [0, -1, 0] }); for (const x of span(10, 0.3, -N - 0.3)) e.box(x, -0.3, 0.6, 0.58, g, low, S.concrete, bare); }
  // the top deck: level in the west, in the north and along the south; the rest climbs to it from half a storey below, beside a wall with openings
  const quad = (x0, x1, z0, z1, y0 = D, y1 = D) => f.face([[x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0]], S.white, { flags: k.F.ROOF, out: [0, 1, 0] }), ramp = z => D - DROP * (z - R) / (Q - R); // (z0 the north edge)
  quad(0, L, Q, 0); quad(0, MID, N, Q); quad(MID, L, N, R); quad(MID, L, R, Q, D, D - DROP);
  f.wall([L, Q], [MID, Q], D - DROP, T, S.concrete, plain); f.box(MID + (L - MID) / 2, Q + 0.13, L - MID, 0.26, D, T, S.concrete, plain); f.box(MID, (Q + R) / 2, 0.26, Q - R, D - DROP, T, S.concrete, plain);
  const s = f.at(MID + 0.13, Q, 90); for (const [a, m] of [[1.6, 7], [18, 5], [32, 5]]) for (let i = 0; i < m; i++) { const x = a + i * 2.15, y = ramp(Q - x) + 0.35, h = D - 0.35 - y; if (h > 0.15) s.near.face([[x, y, 0.03], [x + 0.95, y, 0.03], [x + 0.95, y + h, 0.03], [x, y + h, 0.03]], S.dark, { out: [0, 0, 1] }); }
  f.near.box(MID + 0.6, R, 6.8, 0.26, D, D + 1, S.concrete, plain);
  for (const [a, b, y, m] of [[[L - 0.3, -0.3], [0, -0.3], D, S.concrete], [[L - 0.3, N], [L - 0.3, 0], D - DROP, mesh], [[0.3, 0], [0.3, N], D, S.concrete], [[0, N + 0.3], [L, N + 0.3], D, S.concrete]]) f.wall(a, b, y, T, m, plain); // the parapets from inside, and their tops
  for (const [x0, x1, z0, z1] of [[0, L, -0.3, 0], [0, L, N, N + 0.3], [0, 0.3, N, 0], [L - 0.3, L, N, 0]]) f.cap([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], T, S.concrete);
  for (const z of [-18, -31, -44, -56.5, -69]) { const g = f.near.at(MID, z, 0, T); g.box(0, 0, 0.13, 0.13, 0, 4.4, S.dark, bare); g.box(0, 0, 1.7, 0.22, 4.4, 4.52, S.dark, plain); }
  // the stair tower in the south-west corner: dark fins to the south and west, pale concrete behind; glass at its foot under a canopy
  const Y = 19.1, t = f.at(0, 0); f.prism([[0, 0], [9.5, 0], [9.5, -5], [0, -5]], 0, 18.2, S.precast, plain); f.parapet([[0, 0], [9.5, 0], [9.5, -5], [0, -5]], 18.2, Y - 18.2, S.precast);
  for (const [g, w, n] of [[f.at(-0.2, 0.2), 9.7, 16], [f.at(-0.2, -5, -90), 5.2, 9]]) { g.wall([0, 0], [w, 0], 7.15, Y, coal, plain); for (const x of span(n, 0.06, w - 0.06)) slab(g.near, x - 0.05, x + 0.05, 7.15, Y, 0, 0.16, S.dark, bare); g.face([[0, Y, 0], [w, Y, 0], [w, Y, -0.2], [0, Y, -0.2]], S.dark, { out: [0, 1, 0] }); }
  f.wall([9.5, 0.2], [9.5, 0], 7.15, Y, S.dark, plain); f.wall([0, -5], [-0.2, -5], 7.15, Y, S.dark, plain); { const y = land(f, 3, 0.5) + 0.35; for (const x of [1.35, 3.2, 5.05]) t.open(x, y, 0, 1.75, 6.6 - y, S.black, { m: 0.05 }); }
  f.box(-0.75, -8.6, 1.9, 18.2, 6.85, 7.15, S.steel, plain); slab(f, 0.2, 9.5, 6.85, 7.15, 0, 0.5, S.steel);
  // the stair house in the north-west corner of the deck
  { const g = f.at(5, N + 3.4); g.box(0, 0, 9.4, 6.4, D, 16.9, S.precast, { ...plain, roof: S.white, under: false }); g.near.open(0.4, D + 1.2, 3.2, 6, 1.3, S.louvre, { m: 0.04 }); g.near.open(4.7, D + 1.5, 0, 2.4, 0.9, S.louvre, { turn: 90, m: 0.04 }); }
}

// --- the Chemical Safety Building: +z faces the Class of 1954 laboratory (south), the dock is at the west end
function safety(k, f, S) {
  const c = f.pt([0, 0, 0]); k.home(c[0], c[2]); const A = 29.3, B = 8.5, F = 20.9, H = 25.8, V = 26.35, brick = stuff(k, '#9a6050', { mat: 'brick' }), roof = stuff(k, '#93a0a8', { roofMat: 'metal' }), shutter = stuff(k, '#a9a9a5', { mat: 'clapboard' }), body = rect(0, 0, 2 * A, 2 * B), P = [-7, -4.5];
  f.prism(body, 18, H, brick, bare); f.near.band(body, H - 0.12, 0.12, 0.05, S.steel); f.band([[-A, B], [A, B], [A, -B], [-A, -B]], 18, F - 18, 0.08, S.concrete);
  // the roof runs up from all four sides to the foot of its one stack
  const eave = rect(0, 0, 2 * A - 0.3, 2 * B - 0.1); f.prism(rect(0, 0, 2 * A - 0.7, 2 * B - 0.7), H, V, S.steel, { ...bare, under: false }); f.cap(body, H, S.steel); f.cap(eave, V, S.steel, { up: false }); f.prism(eave, V, V + 0.14, S.metal, { ...bare, under: false }); f.spire(eave, V + 0.14, 32, roof, { at: P });
  f.box(...P, 2, 2, 31.4, 32.05, S.panel, { ...plain, under: false }); f.cyl(...P, 0.55, 31.9, 37.7, S.metal, { n: 14 });
  for (let i = 0; i < 9; i++) f.open(-2.3 + i * 1.8, F + 0.08, B, 0.9, 2.85, i < 2 ? S.louvre : S.black, { m: 0.05 }); // two louvres and seven windows, as far as the photograph reaches
  { const e = f.at(A, 0, 90); e.open(2, 22.2, 0, 5.6, 1.4, S.black, { m: 0.05 }); }
  const w = f.at(-A, 0, -90), y = F; slab(w, -1.8, 7.9, y, 24, 0, 0.08, S.fascia); slab(w, -1.9, 8, 24, 24.4, 0, 1.3, S.steel); w.face([[-1.9, 24, 0], [8, 24, 0], [8, 24, 1.3], [-1.9, 24, 1.3]], S.steel, { out: [0, -1, 0] });
  for (const x of [-1.2, -0.3]) w.open(x + 0.25, y, 0.08, 0.85, 2.15, S.door, { m: 0.03 }); for (const x of [2.7, 6]) { slab(w, x - 1.15, x + 1.15, y, y + 3, 0.08, 0.02, shutter); slab(w.near, x - 1.2, x + 1.2, y + 3, y + 3.1, 0.08, 0.06, S.steel); }
  // north of the yard: a low wall beside the way to the door, a planted bed, and the high wall with a hedge on it that holds the hill
  f.box(-36.2, -2.35, 13.8, 0.3, 18.5, 22.1, S.concrete, plain); f.box(-37, -10, 24, 0.35, 19, 26.5, S.concrete, plain); f.pave([[-43, -2.5], [-29.4, -2.5], [-29.4, -9.8], [-43, -9.8]], '#6f6a49');
  f.box(-37, -10.75, 24, 1.1, 25, 27.1, stuff(k, '#4f6b3a', { roof: '#587742' }), plain); f.prism([[-49, -11.3], [-25, -11.3], [-29.5, -16.6], [-49, -16.6]], 22, 26.6, stuff(k, '#719a4e', { roof: '#719a4e' }), { plain: true, under: false }); f.face([[-25, 26.6, -11.3], [-29.5, 26.6, -16.6], [-26, 24.6, -20.5], [-18.5, 24.6, -12.5]], stuff(k, '#719a4e', { roof: '#719a4e' }), { flags: k.F.ROOF, out: [0, 1, 0] });
}

// --- the old Wright Laboratory behind the wing: most of it lies under the earth, so only the low part shows that the laser scan has over the land
function old(k) {
  k.home(565, -940); const f = k.at(572.8, -909.6, -16.67, 0), brick = stuff(k, '#84665a', { mat: 'brick', roof: '#c9c7c1' });
  f.prism(rect(-9.1, -33, 15.2, 66), 11, 14.4, brick, { plain: true }); for (const [x0, x1, z0, z1, y] of [[-13, -7, -33, -13, 16.3], [-11, -5, -45, -39, 16.2], [-13, -8, -58, -50, 16.2], [-26, -16.7, -25, -9.5, 16.4], [-38, -27, -43, -37.5, 16.3], [-49, -45, -21, -11.5, 15.5]]) f.prism(rect((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0), 12, y, brick, { plain: true });
}

// --- the ground beside them, in the plan's frame: concrete before the door, the walk between wing and garage, beds along the walls
function ground(u, S) {
  const pale = '#d6cfc2', bed = '#87735a', stone = '#b9b8b3';
  u.pave([[75, 47.9], [54, 47.6], [54, 45.4], [75, 45.4], [75, 33.5], [87.4, 33.3], [87.9, 48.6], [84.7, 53.2], [79, 49.5]], pale, 'slabs'); u.pave([[75, 33.5], [87.4, 33.3], [87.5, 38.2], [75, 38.2]], stone);
  u.pave([[87.6, 14], [82, 14], [81.3, 9], [81.3, -60], [97.6, -60], [95.5, -24], [94.2, -7], [94, 17], [93.6, 25], [93.2, 33.4], [92.6, 39], [87.9, 48.6], [87.4, 33.3]], bed);
  u.pave([[97.6, -61], [95.5, -24], [94.2, -7], [94, 17], [93.6, 25], [93.2, 33.4], [92.6, 39], [87.9, 48.6], [84.7, 53.2], [90.8, 61], [95.5, 58], [94, 53], [96.5, 41.6], [97, 34], [96.4, 23], [98.6, -18], [100.6, -61]], pale, 'slabs');
  u.pave([[81.7, -30], [83.3, -30], [84.2, 4], [89.4, 14.6], [94.4, 25], [93.4, 29], [87.9, 16], [82.6, 5]], pale, 'slabs'); // the narrow path along the wing
  for (const r of [[[118.9, 66], [136.6, 53.4], [146.3, 43.4], [147.6, 44.7], [137.8, 54.9], [120, 67.7]], [[137.5, 54.4], [139.3, 53.4], [146.7, 65.7], [145, 66.7]], [[117.5, 66.7], [140.7, 67.9], [146, 68.4], [145.9, 70.4], [140.5, 69.9], [117.4, 68.8]]]) u.pave(r, pale, 'slabs'); // down to Whitney Avenue
  { const p = u.pt([104.7, 0, 40.1]), g = u.near.at(104.7, 40.1, 20, u.k.ground(p[0], p[2])), blue = stuff(u.k, '#2347a8'), n = 14, at = (i, r) => [Math.cos(i / n * 2 * Math.PI) * r * 1.25, 1.2 + Math.sin(i / n * 2 * Math.PI) * r]; // the blue ring on the lawn
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i, 1.25), at(i + 1, 1.25), at(i + 1, 0.8), at(i, 0.8)], m = at(i + 0.5, 1); for (const s of [-1, 1]) g.face([a, b, c, d].map(q => [...q, s * 0.2]), blue, { out: [0, 0, s] }); g.face([[...a, 0.2], [...b, 0.2], [...b, -0.2], [...a, -0.2]], blue, { out: [m[0], m[1] - 1.2, 0] }); g.face([[...d, 0.2], [...c, 0.2], [...c, -0.2], [...d, -0.2]], blue, { out: [-m[0], 1.2 - m[1], 0] }); } }
  for (const [x, z] of [[93.6, 12], [93.4, -14]]) { const p = u.pt([x, 0, z]), g = u.near.at(x, z, 0, u.k.ground(p[0], p[2])); g.cyl(0, 0, 0.13, 0, 3.7, S.steel, { n: 8 }); g.cyl(0, 0, 0.12, 3.7, 4.3, S.white, { n: 8, cap: false }); g.cyl(0, 0, 0.14, 4.3, 4.5, S.steel, { n: 8 }); }
}
