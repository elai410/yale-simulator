// New Haven Free Public Library, Elm and Temple Streets (Cass Gilbert, 1911): red brick framed in white marble, four Ionic columns, a
// balustrade along the pavement. The plain blocks behind (1990) are the scan's. Plan and heights from the scan, the front off photographs.
import { rect } from '../landmark-kit.js';
import { balustrade, blocks, front3, handrail, ionic, letters, run } from './classical-parts.js';
import { pediment } from './green-churches.js';
import { arc, frame, slab } from './trinity-green.js';

export const name = 'New Haven Free Public Library', replaces = ['w141163194'];
const red = { wall: '#80605a', trim: '#dcd8cf', roof: '#a29c93', roofMat: 'flat', base: null, cornice: null, eave: 0, glass: '#46505a' };
export const styles = { m6313: ['georgian', { ...red, win: { type: 'none' }, cornice: { h: 0.4, col: '#dcd8cf' }, door: 0, ground: 'same' }] }; // the porch of the east wing
const PL = { plain: true }, OUT = { out: [0, 0, 1] };

export function build(k) {
  const none = { type: 'none' }, white = { wall: '#dedcd6', trim: '#e6e4de', roof: '#d3d0c8', roofMat: 'flat', win: none, base: null, cornice: null, glass: '#46505a' }, S = o => k.style('limestone', { ...white, ...o }), flat = (c, o) => S({ mat: 'plain', wall: c, trim: c, roof: c, ...o });
  const M = S({}), T = flat('#e6e4de'), shade = flat('#c6c3bb'), cut = flat('#8f8b83'), step = flat('#c3beb4'), roof = S({ roof: '#aaa69d' }), bronze = flat('#6b5744'), pane = flat('#e2dfd8', { win: { type: 'curtain_wall', w: 1.4, h: 2.4 }, glass: '#3f474f' }), banner = flat('#2f6458'), sky = flat('#9fc0c6'), globe = flat('#ebe7dc', { doorCol: '#ffe9bd' });
  const brick = k.style('georgian', { ...red, win: none }), rear = k.style('georgian', { ...red, win: { type: 'sash', w: 1.6, h: 2.6, sp: 4.1, sill: 1.5 }, floorH: 5 }), low = k.style('georgian', { ...red, win: { type: 'sash', w: 1.6, h: 3.1, sp: 4, sill: 2 }, floorH: 7 });
  const lead = { mat: 'plain', trim: '#6d6a66' }, arched = S({ ...lead, win: { type: 'arched', w: 1.9, h: 4.4 } }), sash = S({ ...lead, win: { type: 'punched', w: 1.5, h: 2.1 } }), vent = flat('#6b5744', { doorCol: '#51443a', win: { type: 'louvre', w: 0.4, h: 1 } });
  k.home(212, 168);
  const f = k.at(214.7, 161.8, -28.52, -4.7), n = f.near; // +z looks over Elm Street to the Green, x = 0 is the axis of the portico
  const L = 1.56, F = 3, C = 13.25, H = 13.1, W = 16, Z1 = 26.6, ZB = -4, ZW = 27.6, ZE = 29.42; // landing, floor, foot of the portico's and of the sides' entablature; half width, front, back; the wall behind the columns, the portico's front

  // ---- the block: brick between marble corners, on a marble base, under a marble cornice and balustrade
  const ring = [[-W, Z1], [W, Z1], [W, ZB], [-W, ZB]], zc = i => 24.3 - (i + 0.5) * 5.34;
  f.prism(rect(0, (Z1 + ZB) / 2, 2 * W - 0.2, Z1 - ZB - 0.2), -1.5, 14.4, brick, { ...PL, top: false }); f.cap(rect(0, 11.2, 31.2, 30), 15.15, roof); f.box(0.25, 10.35, 14.9, 14.7, 15.1, 17.2, shade, { ...PL, roof });
  run(f, ring, [[0.3, -1.5], [0.3, 2.62], [0.2, 2.75], [0.2, 2.95], [-0.1, 3.05]], M, { closed: true, flags: 4 });
  for (const e of [-1, 1]) { f.box(e * (W - 1.05), Z1 - 1.05, 2.1, 2.1, 2.9, H, M, { ...PL, top: false }); f.box(e * (W - 1.05), ZB + 0.8, 2.1, 1.6, 2.9, H, M, { ...PL, top: false }); f.box(e * 8.5, Z1 - 0.1, 1.5, 0.2, 2.9, H, M, front3); }
  run(f, ring, [[0, H - 0.02], [0.08, H - 0.02], [0.08, 13.42], [0.15, 13.5], [0.15, 13.58], [0.02, 13.6], [0.02, 13.94], [0.16, 14.02], [0.16, 14.14], [0.8, 14.14], [0.8, 14.32], [0.92, 14.46], [-0.4, 14.52]], T, { closed: true });
  const rail = (g, a, b, z, y, h, gaps) => { const at = [a, ...gaps.flat(), b]; for (let i = 0; i < at.length; i += 2) { const w = at[i + 1] - at[i], x = (at[i] + at[i + 1]) / 2; g.box(x, z, w, 0.42, y, y + h, T, PL); g.near.box(x, z, w + 0.1, 0.52, y + h - 0.16, y + h + 0.03, T, PL); } for (const [p, q] of gaps) balustrade(g, [p, z], [q, z], y, h - 0.02, T, { step: 0.4, w: 0.36, ends: [0, 0], n: 4, lite: true }); }; // a parapet, partly balusters
  const sill = (g, x, z, w, h) => { const m = g.near; g.open(x, 10.35, z, w, h, sash, { m: 0.05, proud: 0.05 }); for (const e of [-1, 1]) m.box(x + e * (w / 2 + 0.16), z + 0.07, 0.26, 0.14, 10.2, 10.35 + h, T, front3); m.box(x, z + 0.08, w + 0.68, 0.16, 10.35 + h, 10.63 + h, T, PL); m.box(x, z + 0.11, w + 0.7, 0.22, 10.04, 10.22, T, PL); }; // an upper window in its marble frame
  const lights = (g, x, z, all = true) => { const m = g.near; sill(g, x, z, 1.45, 2.1); if (!all) return;
    g.open(x, 3.75, z, 1.9, 4.4, arched, { rise: 0.95, m: 0.06, proud: 0.05 }); frame(m, x, 7.2, z, 0.98, 0.98, 3.46, 0.3, 0.14, T); slab(m, x, z + 0.14, 2.7, 0.28, 3.3, 3.46, T); m.box(x, z + 0.12, 0.36, 0.26, 8.1, 8.78, T, PL); for (const e of [-1, 1]) m.box(x + e * 1.32, z + 0.1, 0.42, 0.2, 7.05, 7.4, T, PL); g.open(x, 1.35, z + 0.42, 1.3, 0.95, sash, { m: 0.05, proud: 0.03 }); };
  for (const e of [-1, 1]) { lights(f, e * 11.6, Z1 - 0.1); rail(f, e < 0 ? -W : 7.8, e < 0 ? -7.8 : W, Z1 - 0.22, 14.46, 1.64, [e < 0 ? [-13.7, -9.5] : [9.5, 13.7]]); blocks(n, [e < 0 ? -W : 8.4, Z1], [e < 0 ? -8.4 : W, Z1], 13.93, 0.2, 0.24, 0.72, 0.5, T); }
  for (const s of [-1, 1]) { const g = f.at(0, 0, s * 90), u = z => -s * z, seg = (a, b) => [Math.min(u(a), u(b)), Math.max(u(a), u(b))]; for (let i = 0; i < 5; i++) lights(g, u(zc(i)), W - 0.1, s < 0 || !i); rail(g, ...seg(Z1, ZB), W - 0.22, 14.46, 1.64, [seg(22.8, 17.6), seg(13.9, 8.7), seg(5, -0.2)].sort((a, b) => a[0] - b[0])); blocks(g.near, [seg(Z1, ZB)[0], W], [seg(Z1, ZB)[1], W], 13.93, 0.2, 0.24, 0.72, 0.75, T); }

  // ---- behind: the long brick block and the low wing on the east
  const back = rect(0.4, -17.1, 42, 26.2), wing = rect(23.15, -5.3, 14.3, 47); f.prism(back, -1.5, 15.15, rear, { roof }); f.prism(wing, -1.5, 7.4, low, { roof });
  for (const [r, y, b] of [[back, 15.15, 1.2], [wing, 7.4, 0.8]]) { run(f, r, [[0, y - 0.55], [0.12, y - 0.5], [0.12, y - 0.2], [0.4, y - 0.05], [0.4, y + 0.12], [0, y + 0.16]], T, { closed: true }); f.parapet(r, y + 0.1, 1, y > 9 ? T : brick, { th: 0.4 }); f.band(r, -1.5, b + 1.5, 0.12, M, { flags: 4 }); }

  // ---- the portico: a brick wall in a marble frame, four columns, and a balustrade over the name
  const P = [[-7.75, Z1], [-7.75, 28.15], [-6.68, 28.15], [-6.68, ZE], [6.68, ZE], [6.68, 28.15], [7.75, 28.15], [7.75, Z1]];
  f.wall([-6.65, ZW], [6.65, ZW], F, C + 0.1, brick, PL); for (const e of [-1, 1]) f.box(e * 7.2, 27.35, 1.1, 1.6, F, C, M, { ...PL, top: false }); f.box(0, 28.35, 15.9, 3.5, -1.5, F, M, { ...PL, roof: step }); n.band(rect(0, 28.35, 15.9, 3.5), F - 0.24, 0.2, 0.09, T);
  for (const x of [-6.1, -2.7, 2.7, 6.1]) ionic(f, x, 28.95, F, C, 0.53, M, T, shade, { plinth: 0.32 });
  for (let i = 0; i + 1 < P.length; i++) f.wall(P[i], P[i + 1], C, 14.7, T, PL); f.cap(rect(0, 28.45, 13.3, 1.9), C, T, { flags: 4, up: false });
  run(f, P, [[0, C], [0.05, C], [0.05, C + 0.3], [0.09, C + 0.3], [0.09, C + 0.6], [0.17, C + 0.66], [0.17, C + 0.72], [0, C + 0.74]], T); run(f, P, [[0, 14.52], [0.14, 14.62], [0.14, 14.76], [0.86, 14.76], [0.86, 14.95], [0.98, 15.12], [-0.5, 15.18]], T); P.slice(0, -1).forEach((a, i) => blocks(n, a, P[i + 1], 14.55, 0.2, 0.24, 0.78, 0.46, T));
  f.cap(rect(0, 27.6, 14.4, 2.8), 15.17, roof); rail(f, -6.6, 6.6, ZE - 0.3, 15.12, 1.7, [[-5.6, -3.1], [3.1, 5.6]]); for (const e of [-1, 1]) { f.box(e * 7.15, 27.85, 1.1, 0.42, 15.12, 16.8, T, PL); f.box(e * 7.49, 26.8, 0.42, 1.8, 15.12, 16.8, T, PL); f.box(e * 6.45, 28.5, 0.42, 1, 15.12, 16.8, T, PL); }
  letters(n, 'FREE  PUBLIC  LIBRARY', 0, 14.04, ZE + 0.02, 0.4, cut);
  sill(f, 0, ZW, 1.4, 2.1); n.box(0, ZW + 0.2, 2.35, 0.42, 12.72, 12.92, T, PL); for (const e of [-1, 1]) { n.box(e * 0.96, ZW + 0.16, 0.2, 0.3, 12.2, 12.72, T, front3); sill(f, e * 4.4, ZW, 1, 2); }

  // the doorcase, and white double doors under a fanlight with a lantern in it
  for (const e of [-1, 1]) { f.box(e * 1.62, ZW + 0.2, 0.42, 0.4, F, 6.72, T, front3); n.box(e * 1.62, ZW + 0.23, 0.54, 0.46, F, F + 0.4, T, front3); n.box(e * 1.62, ZW + 0.23, 0.52, 0.46, 6.5, 6.72, T, PL); f.box(e * 1.19, ZW + 0.11, 0.44, 0.22, F, 6.6, M, front3); for (let i = 0; i < 6; i++) n.box(e * 1.19, ZW + 0.23, 0.16, 0.05, F + 0.5 + i * 0.56, F + 0.66 + i * 0.56, shade, front3);
    for (const [y, h] of [[0.2, 0.36], [0.7, 1.15], [2, 0.36]]) n.open(e * 0.47, F + y, ZW + 0.05, 0.5, h, pane, { m: 0.03, proud: 0.05 }); n.box(e * 0.09, ZW + 0.12, 0.05, 0.1, F + 1.05, F + 1.35, bronze, PL); }
  f.box(0, ZW + 0.03, 1.94, 0.06, F, 6.6, T, front3); f.box(0, ZW + 0.11, 2.82, 0.22, 6.38, 6.72, M, front3); n.open(0, F + 2.62, ZW + 0.05, 1.7, 0.68, pane, { m: 0.05, proud: 0.05 }); n.ball(0, ZW + 0.42, F + 3.05, 0.15, globe, { n: 8, m: 6, flags: 4 | k.F.GLOW }); slab(f, 0, ZW + 0.26, 3.72, 0.52, 6.72, 7.3, T); slab(n, 0, ZW + 0.36, 4.1, 0.72, 7.3, 7.42, T); pediment(f, 0, ZW + 0.3, 7.42, 2.08, 0.86, 0.15, 0.42, T, M); for (const e of [-1, 1]) f.face([[e * 2.08, 7.42, ZW], [e * 2.08, 7.42, ZW + 0.7], [0, 8.28, ZW + 0.7], [0, 8.28, ZW]], T, { flags: 16, out: [e, 2, 0] });

  // niches with urns, banners over them, lamps beside the steps
  const turned = (x, z, y, p, s = T, N = 8) => n.lathe(x, z, p.map(([r, h]) => [r, y + h]), s, { n: N, flags: 16 });
  for (const e of [-1, 1]) { const x = e * 4.4, z = ZW + 0.05, A = arc(x, 5.95, 0.68, 0.68, 7); n.face(A.concat([[x - 0.68, F], [x + 0.68, F]]).map(p => [...p, z]), T, OUT); n.face(A.filter((_, i) => e > 0 ? i > 4 : i > 4).map(p => [...p, z + 0.05]).concat([[x - 0.68, F, z + 0.05], [x - 0.12, F, z + 0.05]]), shade, OUT); frame(n, x, 5.95, ZW, 0.68, 0.68, F, 0.1, 0.14, T);
    n.box(x, 28.75, 0.66, 0.66, F, F + 0.12, T, PL); n.box(x, 28.75, 0.52, 0.52, F + 0.12, F + 0.72, T, PL); n.box(x, 28.75, 0.62, 0.62, F + 0.72, F + 0.8, T, PL); turned(x, 28.75, F + 0.8, [[0.17, 0], [0.07, 0.1], [0.08, 0.2], [0.26, 0.42], [0.29, 0.66], [0.2, 0.72], [0.26, 0.78], [0.1, 0.92], [0.12, 1.02], [0, 1.22]]);
    n.box(x, ZW + 0.3, 1.7, 0.05, 7.05, 9.85, banner, PL); for (const y of [7, 9.85]) n.box(x, ZW + 0.24, 1.82, 0.05, y, y + 0.06, bronze, PL); (e < 0 ? [['NEW HAVEN', 8.62, 0.15], ['FREE', 8.24, 0.25], ['PUBLIC', 7.86, 0.25], ['LIBRARY', 7.48, 0.25]] : [['WELCOME', 8.6, 0.2], ['BIENVENIDOS', 8.32, 0.12], ['BIENVENUE', 8.06, 0.12], ['WILLKOMMEN', 7.8, 0.12], ['YOKOSO', 7.54, 0.12]]).forEach(([t, y, h]) => letters(n, t, x, y, ZW + 0.34, h, T, { bold: 0.16 }));
    for (const i of [-1, 0, 1]) n.box(x + i * 0.12, ZW + 0.33, 0.07, 0.03, 9.12, 9.42, sky, front3); n.box(x, ZW + 0.33, 0.44, 0.03, 9.44, 9.52, sky, front3);
    n.open(e * 5.1, 1.7, 30.1, 0.36, 0.95, vent, { m: 0.05, proud: 0.05 }); f.box(e * 2.72, 31.45, 1.24, 2.9, -1.5, F + 0.06, M, { ...PL, roof: T }); n.band(rect(e * 2.72, 31.45, 1.24, 2.9), F - 0.2, 0.16, 0.08, T);
    n.box(e * 2.72, 31.7, 0.62, 0.62, F, F + 0.3, T, PL); turned(e * 2.72, 31.7, F + 0.3, [[0.25, 0], [0.2, 0.08], [0.18, 1.02], [0.27, 1.08], [0.27, 1.16], [0.2, 1.2], [0.14, 1.52], [0.2, 1.56], [0.2, 1.64], [0.06, 1.66]]); n.ball(e * 2.72, 31.7, F + 2.14, 0.21, globe, { n: 10, m: 7, flags: 4 | k.F.GLOW }); }

  // ---- the ground: two flights of steps, and the balustrade that keeps the lawn from the pavement on both streets
  f.box(0, 34.25, 10.6, 8.3, -1.5, L, step, PL); for (let i = 0; i < 8; i++) f.box(0, 30.26 + i * 0.32, 4.2, 0.32, L - 0.5, F - (i + 1) * 0.16, step, { ...PL, sides: j => j ? false : null }); for (let i = 0; i < 5; i++) f.box(0, 38.57 + i * 0.34, 10.4, 0.34, -1.5, L - (i + 1) * 0.16, step, { ...PL, sides: j => j === 2 ? false : null });
  handrail(f, [0, F, 30.15], [0, L, 32.95], bronze); for (const x of [-3.4, 0, 3.4]) handrail(f, [x, L, 38.3], [x, 0.66, 40.3], bronze); f.pave(rect(0, 34.8, 11.4, 11));
  const low2 = 0.95; for (const [a, b, o] of [[[-21.2, 39.3], [-5.9, 39.3], {}], [[5.9, 39.3], [29.4, 39.3], {}], [[-21.2, -2.6], [-21.2, 39.3], { step: 0.5, n: 4 }]]) { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), v = a[0] === b[0]; f.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, v ? 0.56 : w, v ? w : 0.56, -1.5, low2, M, PL); balustrade(f, a, b, low2, 1.1, T, { step: 0.46, w: 0.36, post: 0.75, ...o }); }
  for (const e of [-1, 1]) f.box(e * 5.75, 38.7, 0.9, 2, -1.5, low2 + 1.14, M, { ...PL, roof: T });
}
