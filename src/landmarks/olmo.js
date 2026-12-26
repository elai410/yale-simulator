// Olmo, 93 Whitney Avenue at the corner of Trumbull Street: the house Arthur Twining Hadley, later president of Yale, had built in 1879-80. Queen Anne: brick below, half-timbering above,
// scalloped boards along the gables, a balcony under the clipped end of a red slate roof; a row of shops with a long awning was put before it on Whitney Avenue, and the bagel shop
// has its door in the low brick wing on Trumbull Street. Measured from the scan; fronts after photographs of 2018 (New Haven Building Archive), the painted sign after a later one.
import { rect } from '../landmark-kit.js';
import { hood, mould, pane, pierced, ribbon, slab, stuff } from './arts-parts.js';
import { sign } from './signs.js';

export const name = 'Olmo', replaces = ['w210634417', 'w227603175'];

export function build(k) {
  k.home(495, -300); const f = k.at(490, -302, -20.46, -2.9), F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, OUT = [0, 0, 1]; // +x: along Trumbull Street, away from the corner; +z: towards Trumbull Street
  const brick = stuff(k, '#9c5a47', { mat: 'brick' }), deep = stuff(k, '#824a3d', { mat: 'brick' }), tan = stuff(k, '#d6c89c'), shade = stuff(k, '#b7a97f'), stone = stuff(k, '#c4b68f'), slate = stuff(k, '#74433f', { roofMat: 'slate' }), scale = stuff(k, '#a85c46', { roofMat: 'shingle', roof: '#a85c46' }), tar = stuff(k, '#77736c'), iron = stuff(k, '#2e3134'), wood = stuff(k, '#6f665c'), green = stuff(k, '#2b6158'), black = stuff(k, '#2a2c30'), white = stuff(k, '#e9e4d8');
  const sash = stuff(k, '#d6c89c', { win: { type: 'sash' } }), arch = stuff(k, '#d6c89c', { win: { type: 'arched' } }), glass = ribbon(k, '#d6c89c', '#4b5a63', 2, 1.4), dark = ribbon(k, '#2e3134', '#4b5a63', 2, 1.4);
  const west = (x, z = 0) => f.at(x, z, -90), east = (x, z = 0) => f.at(x, z, 90), south = z => f.at(0, z), north = z => f.at(0, z, 180); // west: its x is the plan's z; east and north: the plan's z and x, backwards

  // ---- the heights and the roof's one slope, the same on both sides
  const X0 = -0.3, X1 = 13.75, Z0 = -3.25, Z1 = 10.75, MID = 3.75, FLOOR = 4.6, EAVE = 8.15, TOP = 15.35, K = 1.3, at = z => TOP - (Math.abs(z - MID) - 1.5) * K, half = y => 1.5 + (TOP - y) / K;
  const boards = (g, y0, y1, posts, rails, [a, b]) => { for (const x of posts) slab(g, x - 0.1, x + 0.1, y0, y1, 0, 0.06, tan, { ...T, top: false }); for (const [y, l = a, r = b, h = 0.2] of rails) slab(g, l, r, y, y + h, 0, 0.075, tan, T); };
  const win = (g, x, y, w, h) => { slab(g, x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.12, y + h + 0.14, 0, 0.085, tan, T); pane(g, x, y, 0.085, w, h, glass, { proud: 0.012 }); slab(g.near, x - w / 2, x + w / 2, y + h / 2 - 0.035, y + h / 2 + 0.035, 0.09, 0.03, tan, T); // two sashes, a single pane in each
    slab(g.near, x - w / 2 - 0.2, x + w / 2 + 0.2, y - 0.2, y - 0.1, 0, 0.16, tan, T); };
  // a gable's edge: a broad board from a down to b, its lower edge scalloped, and its underside back to the wall
  const barge = (g, a, b, z, deepness, w = 0.42) => {
    g.face([[...a, z], [...b, z], [b[0], b[1] - w, z], [a[0], a[1] - w, z]], tan, { ...T, out: OUT }); g.face([[...a, z], [...b, z], [...b, z - deepness], [...a, z - deepness]].map(([x, y, q]) => [x, y - w * 0.4, q]), shade, { ...T, out: [0, -1, 0] });
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.34), P = (t, d) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - w - d, z];
    for (let i = 0; i < n; i++) g.near.face([P(i / n, -0.01), P((i + 0.2) / n, 0.1), P((i + 0.5) / n, 0.14), P((i + 0.8) / n, 0.1), P((i + 1) / n, -0.01)], tan, { ...T, out: OUT });
  };
  const brackets = (g, xs, y, d = 0.42) => { for (const x of xs) g.near.box(x, d / 2, 0.13, d, y - 0.17, y, tan, { ...T, top: false, sides: i => i === 2 ? false : null }); }, row = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

  // ---- brick walls up to the first floor; Trumbull Street's: a bay with two windows, then three tall round-headed ones
  const S = south(Z1), W = west(X0), E = east(X1), N = north(Z0);
  const three = [{ x: 8.55, w: 0.95, sill: 1.15, spring: 3.05 }, { x: 10.2, w: 1.35, sill: 1.15, spring: 3 }, { x: 11.9, w: 0.95, sill: 1.15, spring: 3.05 }];
  f.wall([X0, Z1], [2.1, Z1], -1, FLOOR, brick, PL); f.wall([6.2, Z1], [7, Z1], -1, FLOOR, brick, PL); pierced(S, 7, X1, -1, FLOOR, 0, brick, three, { depth: 0.18, n: 6 });
  for (const h of three) { S.open(h.x, h.sill, -0.17, h.w, h.spring - h.sill + h.w / 2, arch, { rise: h.w / 2, m: 0.04, proud: 0.02 }); hood(S.near, h.x, h.spring, 0, h.w / 2 + 0.02, h.w / 2 + 0.26, 0.05, deep, { n: 7, sides: 'out', flags: F.PLAIN }); } slab(S, 7.8, 12.6, 0.98, 1.15, 0, 0.14, stone, T);
  f.wall([X1, Z1], [X1, Z0], -1, FLOOR, brick, PL); f.wall([X1, Z0], [X0, Z0], -1, EAVE, brick, PL);
  const bay = S.at(4.15, 0); slab(bay, -2.05, 2.05, -1, 4.3, 0, 0.55, brick, { top: false }); for (const x of [-0.95, 0.95]) { win(bay.at(0, 0.55), x, 1.3, 0.9, 2.1); hood(bay.near, x, 3.3, 0.55, 0.72, 0.97, 0.05, deep, { from: 40, to: 140, n: 5, sides: 'out', flags: F.PLAIN, flat: 0.25 }); }
  mould(bay, [[-2.05, 0], [-2.05, 0.55], [2.05, 0.55], [2.05, 0]], [[0, 4.02], [0.08, 4.1], [0.08, 4.22], [0.2, 4.3], [0.2, 4.42], [-0.5, 4.56]], stone); mould(bay.near, [[-2.05, 0], [-2.05, 0.55], [2.05, 0.55], [2.05, 0]], [[0.08, -0.5], [0.08, 0.55], [0, 0.62]], stone);
  slab(S.near, 6.2, X1, 0.5, 0.64, 0, 0.08, stone, T); slab(S.near, 6.2, X1, 4.2, 4.42, 0, 0.07, deep);

  // ---- the first floor: brick between tan timbers
  for (const [a, b] of [[[X0, Z1], [X1, Z1]], [[X1, Z1], [X1, Z0]], [[X0, 1.9], [X0, Z1]]]) f.wall(a, b, FLOOR, EAVE - 0.1, brick, PL);
  const LOW = [4.55], HEAD = [7.5], WAIST = 5.65;
  boards(S, FLOOR, EAVE - 0.15, [X0 + 0.1, 1.25, 2.35, 3.8, 4.35, 5.8, 7.2, 8.6, 9.2, 10.7, 11.4, 12.9, X1 - 0.1], [LOW, HEAD, [WAIST, X0, 2.35], [WAIST, 3.8, 4.35], [WAIST, 5.8, 9.2], [WAIST, 10.7, 11.4], [WAIST, 12.9, X1]], [X0, X1]);
  for (const x of [3.07, 5.07, 9.95, 12.15]) win(S, x, 5.05, 0.95, 2.3); for (const x of [6.5, 7.9]) for (const y of [6, 7.72]) S.near.face([[x - 0.5, y, 0.03], [x + 0.5, y, 0.03], [x + 0.5, y + (y < 7 ? 1.4 : 0.35), 0.03], [x - 0.5, y + (y < 7 ? 1.4 : 0.35), 0.03]], deep, { out: OUT }); // (panels of patterned brick under the dormer)
  boards(W, FLOOR, EAVE - 0.15, [2.0, 4.6, 5.35, 6.85, 7.4, 8.9, 9.7, Z1 - 0.1], [LOW, HEAD, [WAIST, 4.6, 5.35], [WAIST, 6.85, 7.4], [WAIST, 8.9, Z1]], [1.9, Z1]); for (const x of [2.8, 3.95]) win(W, x, 5.05, 0.85, 2.3); for (const x of [6.1, 8.15]) win(W, x, 5.05, 0.95, 2.3);
  slab(W, 1.9, Z1, 3.8, 4.55, 0, 0.05, tan, T); // (plain boards over the shops' roof)
  boards(E, FLOOR, EAVE - 0.15, [-Z1 + 0.1, -9.0, -7.4, -5.6, -4.1, -3.4], [LOW, HEAD, [WAIST, -Z1, -9.0], [WAIST, -7.4, -5.6]], [-Z1, -3.3]); win(E, -8.2, 5.05, 0.95, 2.3); win(E, -4.8, 5.05, 0.95, 2.3);

  // ---- the great roof, clipped at both ends, and the shingled gables under it
  const Y0 = at(Z1 + 0.5), WH = 12.2, EH = 12.45, wx = X0 - 0.55, ex = X1 + 0.5, a = half(WH), b = half(EH);
  for (const t of [1, -1]) { const z = d => MID + t * d; f.face([[wx, Y0, z(7.5)], [ex, Y0, z(7.5)], [ex, EH, z(b)], [10.8, TOP, z(1.5)], [1.7, TOP, z(1.5)], [wx, WH, z(a)]], slate, { flags: F.ROOF, out: [0, 1, t] }); const g = t > 0 ? S : N, m = t > 0 ? x => x : x => -x, [l, r] = [m(wx), m(ex)].sort((p, q) => p - q);
    slab(g, l, r, Y0 - 0.2, Y0, 0, 0.5, tan, { ...T, top: false }); g.face([[l, Y0 - 0.2, 0.5], [r, Y0 - 0.2, 0.5], [r, Y0 - 0.2, 0], [l, Y0 - 0.2, 0]], shade, { ...T, out: [0, -1, 0] }); brackets(g, row(l + 0.6, r - 0.6, 16), Y0 - 0.2); }
  f.face([[wx, WH, MID - a], [wx, WH, MID + a], [1.7, TOP, MID + 1.5], [1.7, TOP, MID - 1.5]], slate, { flags: F.ROOF, out: [-1, 1, 0] }); f.face([[ex, EH, MID - b], [ex, EH, MID + b], [10.8, TOP, MID + 1.5], [10.8, TOP, MID - 1.5]], slate, { flags: F.ROOF, out: [1, 1, 0] }); f.cap(rect(6.25, MID, 9.1, 3), TOP, tar);
  for (const [g, m, H, h, o] of [[W, 1, WH, a, 0.55], [E, -1, EH, b, 0.5]]) { const c = MID * m; for (const t of [-1, 1]) barge(g, [c + t * h, H], [c + t * 7.5, Y0], o, o); slab(g, c - h, c + h, H - 0.22, H, 0, o, tan, { ...T, top: false }); g.face([[c - h, H - 0.22, 0], [c + h, H - 0.22, 0], [c + h, H - 0.22, o], [c - h, H - 0.22, o]], shade, { ...T, out: [0, -1, 0] }); brackets(g, row(c - h + 0.4, c + h - 0.4, 9), H - 0.22, 0.45); }
  const shingled = (g, P, z = 0) => g.face(P.map(p => [...p, z]), scale, { flags: F.ROOF, out: OUT }); // (convex)
  shingled(E, [[-Z1, EAVE], [-Z0, EAVE], [-MID + b, EH], [-MID - b, EH]]); slab(E, -Z1, -Z0, EAVE - 0.18, EAVE + 0.2, 0, 0.14, tan, T); for (const x of [-6.9, -5.8, -2.1, -1.0]) win(E, x, 9.05, 0.85, 1.95); win(E, -3.95, 9.05, 0.8, 1.95);
  shingled(W, [[7.3, EAVE], [Z1, EAVE], [MID + a, WH], [7.3, WH]]); shingled(W, [[Z0, EAVE], [2, EAVE], [2, WH], [MID - a, WH]]); slab(W, 7.3, Z1, EAVE - 0.18, EAVE + 0.2, 0, 0.14, tan, T);

  // ---- the balcony on Whitney Avenue: a room's depth cut out of the gable, its floor carried forward on brackets
  const B0 = 2, B1 = 7.3, FL = 8.3, IN = 1.4, P = 0.75; W.face([[B0, FL, -IN], [B1, FL, -IN], [B1, WH, -IN], [B0, WH, -IN]], brick, { out: OUT }); for (const [x, t] of [[B0, 1], [B1, -1]]) W.face([[x, FL, 0], [x, FL, -IN], [x, WH, -IN], [x, WH, 0]], scale, { flags: F.ROOF, out: [t, 0, 0] });
  W.face([[B0, WH - 0.1, 0], [B1, WH - 0.1, 0], [B1, WH - 0.1, -IN], [B0, WH - 0.1, -IN]], shade, { ...T, out: [0, -1, 0] }); W.face([[B0, FL, -IN], [B1, FL, -IN], [B1, FL, 0], [B0, FL, 0]], shade, { ...T, out: [0, 1, 0] }); for (const x of [3.3, 5.9]) win(W.at(0, -IN), x, 8.75, 1.2, 2.3);
  slab(W, B0, B1, FL - 0.28, FL, 0, P, tan, T); W.face([[B0, FL - 0.28, 0], [B1, FL - 0.28, 0], [B1, FL - 0.28, P], [B0, FL - 0.28, P]], shade, { ...T, out: [0, -1, 0] });
  for (const x of row(B0 + 0.15, B1 - 0.15, 5)) for (const t of [-1, 1]) W.near.face([[x + t * 0.06, FL - 0.28, 0], [x + t * 0.06, FL - 0.28, P - 0.08], [x + t * 0.06, FL - 0.55, P - 0.2], [x + t * 0.06, FL - 1.05, 0.06]], tan, { ...T, out: [t, 0, 0] });
  for (const x of row(B0 + 0.1, B1 - 0.1, 4)) W.box(x, P - 0.1, 0.15, 0.15, FL, WH - 0.1, tan, { ...T, top: false }); slab(W, B0, B1, 9.15, 9.25, P - 0.15, 0.1, tan, T); slab(W, B0, B1, 8.42, 8.5, P - 0.15, 0.1, tan, T); for (const x of row(B0 + 0.3, B1 - 0.3, 24)) W.near.face([[x - 0.035, 8.5, P - 0.1], [x + 0.035, 8.5, P - 0.1], [x + 0.035, 9.15, P - 0.1], [x - 0.035, 9.15, P - 0.1]], tan, { ...T, out: OUT });

  // ---- the gabled bay beside it
  const G = west(-1.6), gx = -0.65, gw = 2.6, ge = 8.5, gt = 12.1; f.wall([-1.6, gx - gw], [-1.6, gx + gw], 3.7, ge, brick, PL); for (const [p, q] of [[[-1.6, gx + gw], [X0, gx + gw]], [[X0, gx - gw], [-1.6, gx - gw]]]) f.wall(p, q, 3.7, ge, brick, PL);
  boards(G, 4.55, ge, [gx - gw + 0.1, gx - 1.05, gx + 1.05, gx + gw - 0.1], [LOW, HEAD, [WAIST, gx - gw, gx - 1.05], [WAIST, gx + 1.05, gx + gw], [8.3]], [gx - gw, gx + gw]); slab(G, gx - gw, gx + gw, 3.75, 4.55, 0, 0.05, tan, T); for (const x of [-0.5, 0.5]) win(G, gx + x, 5.05, 0.85, 2.3);
  shingled(G, [[gx - gw, ge], [gx + gw, ge], [gx, gt]]); for (const x of [-0.42, 0.42]) win(G, gx + x, 9, 0.62, 1.15); { const o = 0.55, d = gw + 0.45, y = ge - 0.45 * (gt - ge) / gw; for (const t of [-1, 1]) { f.face([[-1.6 - o, y, gx + t * d], [-1.6 - o, gt, gx], [4.1, gt, gx], [4.1, y, gx + t * d]], slate, { flags: F.ROOF, out: [0, 1, t] }); barge(G, [gx, gt], [gx + t * d, y], o, o); } brackets(G, row(gx - gw + 0.2, gx + gw - 0.2, 7), 8.3, 0.3); }

  // ---- the tall dormer over Trumbull Street, a plainer one behind, the little one high up, and three chimneys
  const dormer = (g, x, w, y1, top, z, deepness, rich) => { const h = w / 2; g.box(x, z - deepness / 2, w, deepness, EAVE - 0.3, y1, scale, { flags: F.ROOF, top: false, sides: i => i === 2 ? false : i === 0 ? { s: tan, flags: F.TRIM } : null }); shingled(g, [[x - h, y1], [x + h, y1], [x, top]], z);
    const o = 0.5, d = h + 0.5, y = y1 - 0.5 * (top - y1) / h; for (const t of [-1, 1]) { g.face([[x + t * d, y, z + o], [x, top, z + o], [x, top, z - deepness], [x + t * d, y, z - deepness]], slate, { flags: F.ROOF, out: [t, 1, 0] }); if (rich) barge(g.at(0, z), [x, top], [x + t * d, y], o, o, 0.45); } };
  dormer(S, 7.2, 3.5, 11.35, 14.5, 0.12, 5.5, true); for (const x of [6.6, 7.8]) win(S.at(0, 0.12), x, 8.75, 0.95, 2.1); slab(S, 5.45, 8.95, 11.2, 11.4, 0.12, 0.1, tan, T); for (const x of [5.72, 8.68]) for (let i = 0; i < 7; i++) slab(S.near, x - 0.2, x + 0.2, 8.8 + i * 0.32, 8.92 + i * 0.32, 0.12, 0.05, shade, T);
  dormer(N, -6.4, 3.6, 10, 11.9, 0.1, 4.2, false); win(N.at(0, 0.1), -6.4, 8.6, 1, 1.4);
  f.box(3.3, 7.1, 1.3, 2.2, 11, 13.75, tan, { ...T, top: false, sides: i => i === 2 ? false : null }); f.at(3.3, 8.2).open(0, 12.75, 0, 0.8, 0.7, sash, { m: 0.1 }); f.face([[2.5, 13.75, 8.5], [4.1, 13.75, 8.5], [4.1, 14.2, 6.4], [2.5, 14.2, 6.4]], slate, { flags: F.ROOF, out: [0, 1, 0.2] });
  for (const [x, z, w, d, y] of [[2.65, -2, 1.1, 0.8, 16.2], [6.2, 5.3, 1, 0.8, 16.7], [11.6, 3.2, 0.9, 1.3, 16.8]]) { f.box(x, z, w, d, 8, y, deep, { ...PL, roof: tar }); f.near.band(rect(x, z, w, d), y - 0.45, 0.25, 0.09, deep, { flags: F.PLAIN, slope: 0.08 }); }

  // ---- behind: the servants' wing in two storeys
  const wing = [[X1, 3.3], [18.2, 3.2], [18.2, -2.8], [X1, -2.7]]; f.prism(wing, -1, 8, brick, { ...PL, roof: tar, sides: i => i === 3 ? false : null }); f.band(wing, 7.75, 0.45, 0.35, tan); const R = f.at(0, 3.25), Q = east(18.2); for (const g of [[R, [13.9, 16, 18.1], [X1, 18.2]], [Q, [-3.1, -0.2, 2.7], [-3.2, 2.8]]]) boards(g[0], 4.5, 7.75, g[1], [LOW, HEAD], g[2]); win(R, 14.95, 5.2, 1.3, 2); win(R, 17.05, 5.2, 0.95, 2); win(Q, -1.6, 5.2, 0.95, 2); win(Q, 1.3, 5.2, 0.95, 2);
  { const e = E.near, y = 4.75; e.box(-6.3, 0.6, 3.4, 1.1, y - 0.08, y, iron, T); for (let i = 0; i < 12; i++) e.box(-6.9 + i * 0.27, 0.6, 0.27, 0.8, y + i * 0.3, y + 0.05 + i * 0.3, iron, T); e.box(-3.4, 0.6, 1.3, 1.1, 8.3, 8.38, iron, T); // the fire escape
    for (const [x0, x1, Y] of [[-8, -4.6, y], [-4.05, -2.75, 8.38]]) { for (const h of [0.5, 1]) slab(e, x0, x1, Y + h, Y + h + 0.05, 1.1, 0.05, iron, T); for (const x of row(x0 + 0.03, x1 - 0.03, 5)) e.box(x, 1.12, 0.05, 0.05, Y, Y + 1, iron, T); } }

  // ---- the bagel shop: a low brick wing on Trumbull Street under a weathered beam, its door on the left, a wide window, and the sign painted on the bricks between two lamps
  const shop = [[X1, 10.05], [18.25, 10], [18.2, 3.2], [X1, 3.3]], Y = 3.45, O = f.at(0, 10.03); pierced(O, X1, 18.25, -1, Y, 0, brick, [{ x: 14.55, w: 1.02, sill: 0.1, spring: 2.2, rise: 0 }, { x: 16.65, w: 2.5, sill: 0.75, spring: 2.2, rise: 0 }], { depth: 0.14 }); f.wall([18.25, 10], [18.2, 3.2], -1, Y, brick, PL); f.cap(shop, Y, tar);
  slab(O, X1, 18.33, Y - 0.12, Y + 0.24, -0.1, 0.22, wood, T); f.box(18.2, 6.6, 0.2, 6.8, Y - 0.1, Y + 0.15, wood, T); slab(O, 14.06, 15.04, 0.1, 2.2, -0.14, 0.03, white, T); for (const [y, h] of [[0.3, 0.75], [1.2, 0.85]]) pane(O, 14.55, y, -0.11, 0.74, h, dark, { proud: 0.01 }); pane(O, 16.65, 0.77, -0.13, 2.46, 1.4, dark, { cols: 1, rows: 1, proud: 0.01 }); slab(O.near, 15.3, 18, 0.63, 0.75, 0, 0.1, stone, T);
  const sx = 16.35, sw = 3.4, sy = 2.32, sh = 0.82; slab(O, sx - sw / 2, sx + sw / 2, sy, sy + sh, 0, 0.03, black, T); for (const [x0, x1, y0, y1] of [[0.05, sw - 0.05, 0.04, 0.075], [0.05, sw - 0.05, sh - 0.075, sh - 0.04], [0.05, 0.085, 0.04, sh - 0.04], [sw - 0.085, sw - 0.05, 0.04, sh - 0.04]]) O.near.face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [sx - sw / 2 + x, sy + y, 0.04]), white, { ...T, out: OUT }); sign(O, 'olmo-bagelry', sx, sy, 0.045);
  for (const x of [sx - 1.4, sx + 1.4]) { const l = O.near; l.box(x, 0.3, 0.04, 0.5, 3.52, 3.56, iron, T); l.lathe(x, 0.52, [[0.23, 3.26], [0.2, 3.34], [0.06, 3.42], [0.05, 3.55], [0, 3.56]], iron, { n: 8, flags: F.TRIM }); } f.light(sx, 2, 11.2, 4, 3, 0.4);

  // ---- the shops on Whitney Avenue: glass between brick piers, a long green awning round the corner, two entrances with rounded hoods
  const L = 15.57, A = f.at(-3.9, -4.6, -84.47), H = 3.8, ring = [[-3.9, -4.6], [-2.4, 10.9], [X0, 10.9], [X0, -3.3], [-0.1, -4.1]], hole = (l, r, sill = 0.65) => ({ x: (l + r) / 2, w: r - l, sill, spring: 2.75, rise: 0 }), H1 = [hole(0.6, 1.85), hole(2, 3, 0.1), hole(3.6, 5.45), hole(5.6, 7.45), hole(8.2, 9.2, 0.1), hole(9.9, 11.8), hole(11.95, 13.85), hole(14.1, 15.3)];
  pierced(A, 0, L, -1, H, 0, brick, H1, { depth: 0.16 }); f.wall(ring[1], ring[2], -1, 0.65, brick, PL); f.wall(ring[1], ring[2], 2.75, H, brick, PL); f.cap(ring, H, tar); mould(f, [ring[0], ring[1], ring[2]], [[0, H - 0.2], [0.12, H - 0.15], [0.12, H + 0.08], [-0.1, H + 0.08]], white);
  for (const h of H1) if (h.sill > 0.5) pane(A, h.x, 0.65, -0.14, h.w, 2.1, glass, { proud: 0.01 }); else { slab(A, h.x - h.w / 2, h.x + h.w / 2, 0.1, 2.75, -0.16, 0.03, iron, T); pane(A, h.x, 0.25, -0.13, h.w - 0.2, 1.95, dark, { proud: 0.01 }); pane(A, h.x, 2.28, -0.13, h.w - 0.2, 0.4, dark, { proud: 0.01 }); } pane(f.at(-1.35, 10.9), 0, 0.65, 0, 2, 2.1, glass, { cols: 2, proud: 0.0 });
  mould(f, [ring[0], ring[1], ring[2]], [[1.25, 2.5], [1.25, 2.72], [0.02, 3.55]], green); mould(f, [ring[0], ring[1], ring[2]], [[0.02, 3.45], [1.24, 2.5]], green, { ends: false }); // (the second: its underside)
  for (const [x, w, d] of [[1.8, 2.7, 1.45], [8.7, 2.3, 2.6]]) { const m = 8, p = i => { const t = Math.PI * i / m; return [x - w / 2 * Math.cos(t), 2.72 + 0.95 * Math.sin(t)]; }; const front = [[x - w / 2, 2.5], [x + w / 2, 2.5], ...Array.from({ length: m + 1 }, (_, i) => p(m - i))]; A.face(front.map(q => [...q, d]), green, { ...T, out: OUT });
    for (let i = 0; i < m; i++) { const [q, r] = [p(i), p(i + 1)]; for (const [t, h] of [[1, 0], [-1, -0.03]]) A.face([[q[0], q[1] + h, 0], [r[0], r[1] + h, 0], [r[0], r[1] + h, d], [q[0], q[1] + h, d]], green, { ...T, out: [t * (q[0] + r[0] - 2 * x), t * (q[1] + r[1] - 5.44), 0] }); } for (const t of [-1, 1]) { A.face([[x + t * w / 2, 2.5, 0], [x + t * w / 2, 2.5, d], [x + t * w / 2, 2.72, d], [x + t * w / 2, 2.72, 0]], green, { ...T, out: [t, 0, 0] }); if (d > 2) A.box(x + t * (w / 2 - 0.06), d - 0.08, 0.06, 0.06, -0.3, 2.55, stuff(k, '#a9abaa'), { ...T, top: false }); } }

  // ---- the black iron fence along Trumbull Street, with the little terrace behind it
  const g = f.near, line = (p, q) => { const D = Math.hypot(q[0] - p[0], q[1] - p[1]), v = g.at(p[0], p[1], -Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI), n = Math.round(D / 0.19), y = x => { const w = v.pt([x, 0, 0]); return k.ground(w[0], w[2]) - v.y; }; const u = [y(0), y(D)], hy = x => u[0] + (u[1] - u[0]) * x / D;
    for (const h of [0.15, 0.98]) for (const [t, z] of [[1, 0.02], [-1, -0.02]]) v.face([[0, hy(0) + h, z], [D, hy(D) + h, z], [D, hy(D) + h + 0.045, z], [0, hy(0) + h + 0.045, z]], iron, { ...T, out: [0, 0, t] }); for (let i = 0; i <= n; i++) { const x = D * i / n; if (i % 10 === 0 || i === n) v.box(x, 0, 0.07, 0.07, hy(x) - 0.1, hy(x) + 1.15, iron, T); else for (const t of [1, -1]) v.face([[x - 0.012, hy(x) + 0.05, 0], [x + 0.012, hy(x) + 0.05, 0], [x + 0.012, hy(x) + 1.08, 0], [x - 0.012, hy(x) + 1.08, 0]], iron, { ...T, out: [0, 0, t] }); } };
  line([1.4, 11.9], [13.4, 11.9]); line([15.2, 11.9], [18.3, 11.9]); line([18.3, 11.9], [18.3, 10.1]); line([1.4, 11.9], [1.4, 11]); f.pave([[13.4, 10], [18.3, 10], [18.3, 11.95], [13.4, 11.95]], '#bdb3a2');
}
