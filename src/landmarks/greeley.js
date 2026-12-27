// Greeley Memorial Laboratory (Paul Rudolph, 1959) behind Marsh Hall: a flat concrete roof on columns that branch like a Y along its north and
// south sides, glass behind them over low panels of pebbled concrete, and to the west, where the hill falls away, a leaning basement wall under
// concrete panels hung from white frames that rise over the roof. Outline and heights off the laser scan, the rest measured in photographs of 2006 and 2014.
// The Divinity School's older apartments (Bellamy, Curtis and Fisher Halls, 1957) keep their measured shape in red brick with white windows;
// Bellamy's south end with its porch, and the white bay and solar panels of Fisher, are drawn after pictures of 2025.
import { rect } from '../landmark-kit.js';
import { stuff } from './arts-parts.js';
import { block } from './hillhouse-parts.js';

export const name = 'Greeley Laboratory', replaces = ['w217366825'];
const FLATS = { wall: '#a9553f', trim: '#f1ece0', roof: '#5f5e62', glass: '#4a5563', cornice: { h: 0.38, col: '#f1ece0' }, win: { type: 'sash', w: 1.45, h: 1.45, sp: 3.1, sill: 0.75 }, floorH: 2.75, parapet: 0, door: 0 };
export const styles = { w296983231: ['brownBrick', FLATS], w296983232: ['brownBrick', FLATS], w296983233: ['brownBrick', { ...FLATS, floorH: 2.55, win: { ...FLATS.win, sill: 0.7 } }] }; // (Fisher is a little lower: so both rows of windows fit)

export function build(k) { laboratory(k); flats(k); }

const run = (f, a, b) => [f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), Math.hypot(b[0] - a[0], b[1] - a[1])]; // a frame along a wall, left to right from outside, and its length

function laboratory(k) {
  k.home(241, -1268); const f = k.at(241.65, -1271.66, -14.65, 0), plain = { plain: true }, bare = { plain: true, top: false }; // +x east, +z south; heights are the map's own
  const W = -24.8, E = 26.7, N = -16.3, S = 16.1, GW = -23.9, GE = 25.3, GN = -14.9, GS = 14.7; // the roof's edge, and the glass behind it
  const LEDGE = 19, SILL = 20.05, SOFFIT = 22.35, ROOF = 23.2, FOOT = 12.4, BW = -26.55;
  const concrete = stuff(k, '#d3c5b1'), pebble = stuff(k, '#c6c1b8'), joint = stuff(k, '#a29c92'), slab = stuff(k, '#a89c8c'), hung = stuff(k, '#bfae98'), white = stuff(k, '#f1efe8'), bronze = stuff(k, '#3d302b'), metal = stuff(k, '#98a3b0'), gravel = stuff(k, '#b9ab98'), wood = stuff(k, '#563c2e'), dark = stuff(k, '#474a4f'), lintel = stuff(k, '#6b5a4c');
  const pane = stuff(k, '#3d302b', { glass: '#465560', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 9, sill: 0 } });

  // --- walls: low panels with slanting joints, glass over them in sheets a metre wide with a bar across
  const seams = (pt, L, y0, y1) => { const n = Math.round(L / 0.9), t = (y1 - y0) * 0.07; for (let i = 1; i < n; i++) { const u = i * L / n, d = [t, 0, -t, 0][i % 4]; f.near.face([pt(u - 0.02, y0), pt(u + 0.02, y0), pt(u + d + 0.02, y1), pt(u + d - 0.02, y1)], joint, { out: pt(0, 0, true) }); } };
  const glass = (g, L, y0, y1) => { const q = 1.4, P = [[0, y0], [L, y0], [L, y1], [0, y1]], D = g.dir([0, 0, 1]); g.part.face(D[0], D[1], D[2], pane, k.F.ONE, 0, 0).flat(P.map(([x, y]) => g.pt([x, y, 0])), P.map(([x, y]) => [(L / 2 - x) * q, y - y0, y1 - y0, L * q])); };
  const glazed = (a, b) => { const [g, L] = run(f, a, b), D = [b[0] - a[0], b[1] - a[1]].map(v => v / L); g.wall([0, 0], [L, 0], LEDGE - 0.6, SILL, pebble, plain); glass(g, L, SILL, SOFFIT); g.near.box(L / 2, 0.02, L, 0.08, 21.62, 21.7, bronze, plain);
    if (L > 2) seams((u, y, out) => out ? [-D[1], 0, D[0]] : [a[0] + D[0] * u - D[1] * 0.03, y, a[1] + D[1] * u + D[0] * 0.03], L, LEDGE, SILL); };
  // the three doors stand in recesses: [from, to, depth, floor], left to right from outside. (A photo shows the east one, but not how far along its wall it stands: that is an estimate.)
  const IN = 1.5, SD = [-11.2, -8.6], ND = [-7.4, -9.6], ED = [1.1, -0.8], floorS = 18.35, floorN = 18.6;
  const walls = [[[GW, GN], [GW, GS]], [[GW, GS], [SD[0], GS]], [[SD[0], GS], [SD[0], GS - IN]], [[SD[1], GS - IN], [SD[1], GS]], [[SD[1], GS], [GE, GS]], [[GE, GS], [GE, ED[0]]], [[GE, ED[0]], [GE - IN, ED[0]]], [[GE - IN, ED[1]], [GE, ED[1]]], [[GE, ED[1]], [GE, GN]], [[GE, GN], [ND[0], GN]], [[ND[0], GN], [ND[0], GN + IN]], [[ND[1], GN + IN], [ND[1], GN]], [[ND[1], GN], [GW, GN]]];
  for (const [a, b] of walls) glazed(a, b);
  for (const [a, b, y, leaf] of [[[SD[0], GS - IN], [SD[1], GS - IN], floorS, 0], [[GE - IN, ED[0]], [GE - IN, ED[1]], LEDGE, 0], [[ND[0], GN + IN], [ND[1], GN + IN], floorN, wood]]) { // dark doors of glass; the north one of wood beside a strip of glass
    const [g, L] = run(f, a, b); g.wall([0, 0], [L, 0], y - 0.6, SOFFIT, bronze, plain); if (leaf) { block(g, 0.62, 0, 1.2, 0.05, y, 21.6, leaf, 'flrt'); glass(g.at(1.3, 0.03), L - 1.35, y + 0.9, 21.6); } else for (const [u, w] of [[0.12, L / 2 - 0.2], [L / 2 + 0.05, L / 2 - 0.2]]) glass(g.at(u, 0.03), w, y + 0.15, 21.2); }

  // --- the basement: its wall leans inwards to a ledge all round; in the middle of the west side a deep opening with a roller door
  const lean = y => 0.09 * (LEDGE - y), DZ = [-1.88, 1.68];
  const west = (z, y) => [BW - lean(y), y, z], south = (x, y) => [x, y, S + lean(y)], north = (x, y) => [x, y, N - lean(y)], quad = (P, o, s = pebble) => f.face(P, s, { out: o });
  const yard = 14.2, HEAD = 18.75;
  quad([[BW - lean(FOOT), FOOT, N - lean(FOOT)], west(DZ[0], FOOT), west(DZ[0], LEDGE), west(N, LEDGE)], [-1, 0, 0]); quad([west(DZ[1], FOOT), [BW - lean(FOOT), FOOT, S + lean(FOOT)], west(S, LEDGE), west(DZ[1], LEDGE)], [-1, 0, 0]); quad([west(DZ[0], HEAD), west(DZ[1], HEAD), west(DZ[1], LEDGE), west(DZ[0], LEDGE)], [-1, 0, 0]);
  for (const [x0, x1, at, o] of [[BW, SD[0], south, 1], [SD[1], GE, south, 1], [BW, ND[1], north, -1], [ND[0], GE, north, -1]]) quad([[x0 === BW ? BW - lean(FOOT) : x0, ...at(0, FOOT).slice(1)], at(x1, FOOT), at(x1, LEDGE), at(x0, LEDGE)], [0, 0, o]);
  f.wall([GE, S], [GE, N], FOOT, LEDGE, pebble, plain);
  seams((u, y, o) => o ? [-1, 0, 0] : [BW - lean(y) - 0.03, y, N + u], DZ[0] - N, 14, 18.8); seams((u, y, o) => o ? [-1, 0, 0] : [BW - lean(y) - 0.03, y, DZ[1] + u], S - DZ[1], 14, 18.8);
  seams((u, y, o) => o ? [0, 0, 1] : [BW + u, y, S + lean(y) + 0.03], SD[0] - BW, 13.5, 18.8); seams((u, y, o) => o ? [0, 0, -1] : [BW + u, y, N - lean(y) - 0.03], ND[1] - BW, 15, 18.8);
  { const x = BW + 1.6, g = f.at(x, 0, -90); g.wall([DZ[0], 0], [DZ[1], 0], FOOT, HEAD, lintel, plain); block(g, -0.1, 0, 2.75, 0.06, yard, 17.4, dark, 'flrt'); for (const y of [17.75, 18.05, 18.35]) block(g.near, -0.1, 0, 3.5, 0.05, y, y + 0.1, slab, 'ftu'); // (the lintel over the door is ribbed)
    for (const t of [0, 1]) { const z = DZ[t]; quad([west(z, FOOT), west(z, HEAD), [x, HEAD, z], [x, FOOT, z]], [0, 0, t ? -1 : 1]); } f.cap([[BW, DZ[0]], [BW, DZ[1]], [x, DZ[1]], [x, DZ[0]]], HEAD, lintel, { up: false }); f.cap([[BW - 0.6, DZ[0]], [BW - 0.6, DZ[1]], [x, DZ[1]], [x, DZ[0]]], yard + 0.08, slab); }
  const top = [[BW, N], [ND[1], N], [ND[1], GN + IN], [ND[0], GN + IN], [ND[0], N], [GE, N], [GE, S], [SD[1], S], [SD[1], GS - IN], [SD[0], GS - IN], [SD[0], S], [BW, S]]; f.cap(top, LEDGE, slab); // the ledge, cut out for the doors
  for (const [a, b] of [[[BW, N], [BW, S]], [[BW, S], [SD[0], S]], [[SD[1], S], [GE, S]], [[ND[1], N], [BW, N]], [[GE, N], [ND[0], N]]]) { const [g, L] = run(f, a, b); block(g.near, L / 2, 0, L, 0.09, LEDGE - 0.16, LEDGE + 0.01, slab, 'flrtu'); }
  for (const [x, z0, z1, y, o] of [[SD[0], GS - IN, S, floorS, 1], [SD[1], GS - IN, S, floorS, -1], [ND[0], N, GN + IN, floorN, -1], [ND[1], N, GN + IN, floorN, 1]]) quad([[x, y, z0], [x, y, z1], [x, LEDGE, z1], [x, LEDGE, z0]], [o, 0, 0]);

  // --- the roof: concrete edge, a strip of grey metal set back on it, plant boxes as the scan has them
  const edge = [[W, S], [E, S], [E, N], [W, N]]; f.prism(edge, SOFFIT, 22.85, concrete, { ...bare, under: false }); f.cap(edge, SOFFIT, concrete, { up: false }); f.prism([[W + 0.06, S - 0.06], [E - 0.06, S - 0.06], [E - 0.06, N + 0.06], [W + 0.06, N + 0.06]], 22.85, ROOF, metal, { ...plain, roof: gravel, under: false }); f.cap(edge, 22.85, metal);
  for (const [x, z, w, d, h] of [[10.6, 2.1, 1.6, 1.6, 1.1], [-5.7, 10.3, 3.3, 1.4, 0.9], [-3.5, 2.4, 2.3, 1.9, 1.1]]) f.box(x, z, w, d, ROOF, ROOF + h, metal, plain);

  // --- shapes cut from a slab: a strip is a row of [point on one edge, point on the other], drawn on both faces and along its edges
  const strip = (g, P, z0, z1, s, both = true) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], m = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4];
    for (const [z, o] of both ? [[z1, 1], [z0, -1]] : [[z1, 1]]) g.face([a, c, d, b].map(p => [p[0], p[1], z]), s, { out: [0, 0, o] });
    for (const [p, q] of [[a, c], [b, d]]) { const n = [p[1] - q[1], q[0] - p[0]], t = n[0] * ((p[0] + q[0]) / 2 - m[0]) + n[1] * ((p[1] + q[1]) / 2 - m[1]) < 0 ? -1 : 1; g.face([[...p, z0], [...q, z0], [...q, z1], [...p, z1]], s, { out: [n[0] * t, n[1] * t, 0] }); } } };
  const Y = SOFFIT, ARM = [[[0.32, Y - 1.6], [0, Y - 1.6]], [[0.4, Y - 1.2], [0, Y - 1.02]], [[0.85, Y - 0.76], [0.5, Y - 0.62]], [[1.5, Y - 0.45], [1.15, Y - 0.3]], [[2.15, Y - 0.22], [1.85, Y - 0.1]], [[2.75, Y], [2.2, Y]]], PRONG = [[[0.5, Y - 0.62], [1.15, Y - 0.3]], [[0.66, Y - 0.26], [0.98, Y - 0.2]], [[0.6, Y], [0.95, Y]]];
  const mirror = P => P.map(r => r.map(([x, y]) => [-x, y]));
  for (const [turn, z] of [[0, GS], [180, -GN]]) for (let i = 0; i < 7; i++) { const x = W + (E - W) * (i + 0.5) / 7, c = f.at(x, turn ? GN : GS, turn);
    c.box(0, 0.575, 0.64, 1.15, LEDGE - 0.02, Y - 1.6, concrete, { ...bare, sides: j => j === 2 ? false : null }); for (const P of [ARM, PRONG, mirror(ARM), mirror(PRONG)]) strip(c, P, 0, 1.15, concrete, false); }

  // --- the west side: nine concrete panels between white frames, which rise over the roof and bend back down to it
  const bay = (S - N) / 9; for (let i = 0; i < 9; i++) { const z = N + (i + 0.5) * bay, d = bay - 0.62; f.box(W - 0.24, z, 0.22, d, 21.7, 23.4, hung, { ...plain, roof: hung }); for (const t of [-1, 1]) f.near.box(W - 0.24, z + t * (d / 2 + 0.05), 0.24, 0.1, 21.65, 23.4, white, plain); }
  for (let i = 0; i <= 9; i++) { const z = Math.min(S - 0.12, Math.max(N + 0.12, N + i * bay)), g = f.at(0, z), X = W - 0.42, H = [[[X - 0.12, 21.45], [X + 0.1, 21.45]], [[X + 0.02, 24.4], [X + 0.22, 24.18]], [[X + 0.75, 24.4], [X + 0.68, 24.18]], [[X + 1.95, 23.18], [X + 1.62, 23.18]]]; strip(g, H, -0.1, 0.1, white); g.cap(rect(X - 0.01, 0, 0.22, 0.2), 21.45, white, { up: false }); }

  // --- the south door's platform over the slope, on a pier, and the walk to the north door; white rails of two pipes
  const rail = (a, b, ya, yb) => { const [g, L] = run(f.near, a, b), n = Math.max(1, Math.round(L / 1.9)), at = u => ya + (yb - ya) * u / L; for (let i = 0; i <= n; i++) block(g, i * L / n, -0.03, 0.06, 0.06, at(i * L / n) - 0.25, at(i * L / n) + 0.95, white, 'flrb'); for (const h of [0.45, 0.89]) for (const [z, y0, y1, o] of [[0.03, h, h + 0.06, [0, 0, 1]], [-0.03, h, h + 0.06, [0, 0, -1]]]) g.face([[0, ya + y0, z], [L, yb + y0, z], [L, yb + y1, z], [0, ya + y1, z]], white, { out: o }); };
  const deck = (r, y, d) => f.prism(r, y - d, y, slab, { ...plain, roof: slab, under: false });
  f.prism([[-13.2, GS - IN], [-13.2, 19], [-5, 19], [-5, GS - IN]].map(([x, z]) => [Math.min(SD[1], Math.max(SD[0], x)), Math.min(z, S + 0.05)]), floorS - 0.4, floorS, slab, { ...plain, roof: slab, under: false });
  { const r = [[-13.2, S], [-13.2, 19], [-4.6, 19], [-4.6, S]]; deck(r, floorS, 0.38); f.cap(r, floorS - 0.38, slab, { up: false }); f.box(-11.1, 17.5, 2.6, 2.4, FOOT, floorS - 0.38, pebble, bare); } // (its other end rests on the hill)
  f.face([[-4.6, floorS, S], [-4.6, floorS, 19], [0.6, 17.95, 19], [0.6, 17.95, S]], slab, { out: [0, 1, 0] }); f.face([[-4.6, floorS - 1.6, 19], [-4.6, floorS, 19], [0.6, 17.95, 19], [0.6, 16.5, 19]], pebble, { out: [0, 0, 1] });
  rail([-13.15, S], [-13.15, 18.95], floorS, floorS); rail([-13.15, 18.95], [-4.6, 18.95], floorS, floorS); rail([-4.6, 18.95], [0.6, 18.95], floorS, 17.95);
  deck([[ND[1], GN + IN], [ND[0], GN + IN], [ND[0], N - 0.05], [ND[1], N - 0.05]], floorN, 0.5); deck([[-10.4, -18.7], [-10.4, N], [-3.4, N], [-3.4, -18.7]], floorN + 0.1, 0.6); f.face([[-3.4, floorN + 0.1, -18.7], [-3.4, floorN + 0.1, -17.1], [2.4, 18.75, -17.1], [2.4, 18.75, -18.7]], slab, { out: [0, 1, 0] });
  rail([-3.4, -18.65], [-10.35, -18.65], floorN + 0.1, floorN + 0.1); rail([2.4, -18.65], [-3.4, -18.65], 18.75, floorN + 0.1); rail([1.6, -17.1], [-5.4, -17.1], 18.75, floorN + 0.1);
  f.pave([[GE, S], [GE, N], [30.5, N], [30.5, S]], '#b3a697', 'slabs'); // the patio before the east door
}

function flats(k) {
  k.home(600, -1580); const f = k.at(602.14, -1581.73, -7.93, 0), plain = { plain: true }, white = stuff(k, '#f1ece0'), brick = k.style('brownBrick', { ...FLATS, win: { type: 'none' } }), pane = stuff(k, '#f1ece0', { glass: FLATS.glass, win: { type: 'sash', w: 1.7, h: 1.6, sp: 9, sill: 1 } }), slab = stuff(k, '#a9a49b'), solar = stuff(k, '#333a52');
  // Bellamy's south end: a skin of brick over the measured wall, its nine windows, white ladder panels beside the wide ones, and the porch
  { const [q, L] = run(f, [-33.3, 50.1], [-12.9, 50.4]), g = q.at(0, 0.08); g.wall([0, 0], [L, 0], 27.5, 36.3, brick, plain); block(g, L / 2, 0, L, 0.1, 35.92, 36.34, white, 'flrtu');
    const wide = (x, y) => { g.open(x, y, 0, 1.55, 1.6, pane, { m: 0.12, proud: 0.05 }); const n = g.near; for (const u of [1.02, 1.42]) block(n, x + u, 0, 0.05, 0.05, y, y + 1.6, white, 'f'); for (let i = 0; i < 6; i++) block(n, x + 1.22, 0, 0.36, 0.05, y + i * 0.31, y + i * 0.31 + 0.05, white, 'f'); };
    for (const t of [0.224, 0.484, 0.8, 0.927]) for (const y of [31.5, 34.2]) wide(t * L, y); g.open(0.663 * L, 34.75, 0, 0.85, 1, pane, { m: 0.12, proud: 0.05 });
    const x = 0.665 * L, p = g.pt([x, 0, 1]), y = k.ground(p[0], p[2]) + 0.12; block(g, x, 0, 2.3, 0.08, y, 32.75, white, 'flrt'); g.open(x - 0.55, y + 0.75, 0.09, 0.9, 1.85, pane, { m: 0.06, proud: 0.03 }); g.open(x + 0.55, y + 1.05, 0.09, 0.75, 1.55, pane, { m: 0.06, proud: 0.03 });
    g.box(x, 1.05, 2.8, 2.1, y - 1.2, y, slab, { ...plain, roof: slab }); g.box(x, 1.05, 2.8, 2.1, 32.75, 33.1, white, plain); g.near.box(x, 1.08, 3, 2.3, 33.1, 33.2, white, plain); for (const t of [-1, 1]) g.box(x + t * 1.24, 1.93, 0.2, 0.2, y, 32.75, white, { ...plain, top: false }); }
  // Fisher: the white bay in the middle of its south side with a round window, and the solar panels on its roofs
  { const g = f.at(0.2, -34.75); g.wall([-1.95, 0], [1.95, 0], 27.5, 34.98, white, plain); g.open(0, 33.1, 0, 0.9, 0.9, stuff(k, '#8d8a86', { glass: FLATS.glass, win: { type: 'rose', w: 1, h: 1, sp: 9, sill: 1 } }), { m: 0.08, proud: 0.04 }); }
  for (const [x, z, w, d, y] of [[-23, 3.6, 3.8, 2.4, 37.6], [-22.9, 25.6, 3.8, 2.1, 37.6], [-10.4, -41.1, 2.1, 3.9, 35], [10.5, -41.2, 2.1, 3.9, 35], [23.1, 25.7, 3.7, 2.2, 33.9], [23.1, 3.7, 3.8, 2.3, 33.9]]) f.box(x, z, w + 0.16, d + 0.16, y, y + 2.3, brick, { ...plain, roof: slab }); // plain brick round the measured chimneys
  const row = (a, b, z, y) => f.box((a + b) / 2, z, b - a, 1.7, y + 0.12, y + 0.24, solar, { ...plain, under: false });
  for (let z = -44.6; z < -36; z += 2) for (const [a, b] of Math.abs(z + 41.1) < 2.9 ? [[-21, -12], [-8.8, 8.9], [12.1, 21]] : [[-17.5, 18]]) row(a, b, z, 35); for (let z = -47; z < -35.5; z += 2) row(-30, -22.6, z, 33.8);
}
