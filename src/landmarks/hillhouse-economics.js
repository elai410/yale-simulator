// Hillhouse Avenue, the two houses of the Department of Economics on its west side, just above Trumbull Street: no. 28, the Charles H. Farnam House
// (J. Cleaveland Cady, 1884), red brick with a bell-roofed tower, a round-arched door in terracotta and a scrolled gable; no. 30, the Cowles
// Foundation (1884, remodelled 1908), cream stucco with brownstone, a row of parapeted gables and an arcaded porch on the lawn's corner.
// Plans and heights off the laser scan's metre grid (the state's roof shapes of both are broken), details from photographs of 2026.
import { ngon, offset, rect } from '../landmark-kit.js';
import { archivolt, balustrade, belt, block, chimney, dormer, edges, gable, land, windows } from './hillhouse-parts.js';

export const name = 'Hillhouse Avenue, Economics', replaces = ['w238532527', 'w219143266', 'm6242'];
const bare = { plain: true, top: false }, none = { type: 'none' }, PANES = { type: 'sash', w: 1, h: 2, sp: 9, sill: 1 }, LEAF = { type: 'door', w: 1, h: 2, sp: 9, sill: 0 };

export function build(k) {
  const S = (o = {}, win = none) => k.style('limestone', { mat: 'plain', roofMat: 'flat', glass: '#454c54', base: null, cornice: null, door: 0, parapet: 0, crenel: 0, ...o, win }), flat = c => S({ wall: c, trim: c, roof: c });
  const brick = c => S({ wall: c, trim: c, roof: c, mat: 'brick' }), slate = S({ wall: '#747a81', trim: '#747a81', roof: '#747a81', roofMat: 'slate' });
  const m = { slate, metal: flat('#8b8c8d'), wood: flat('#4c4f51'), pane: S({ trim: '#4c4f51' }, PANES) }; // shared by both
  farnam(k, { ...m, wall: brick('#ab674f'), terra: flat('#a05a41'), stone: flat('#7b6056'), door: S({ trim: '#8a5a3c', doorCol: '#8a5a3c' }, LEAF), coping: flat('#b0a294') });
  cowles(k, { ...m, wall: flat('#d2c9b8'), brown: flat('#8d6c5e'), rock: S({ wall: '#7d665b', trim: '#7d665b', roof: '#7d665b', mat: 'ashlar' }) });
  // the low link behind them, flat-roofed (no picture shows its walls: plain)
  k.home(270, -388); k.at(270, -388, 0, 0).prism([[-4.5, 2.5], [-3, -3], [-0.3, -3.5], [0.2, -5.4], [5, -5.4], [6.1, -3.8], [5.1, -0.3], [6.5, 0.1], [4.6, 6.5], [3.6, 4.8]], -4.5, 4.5, flat('#d2c9b8'), { plain: true, roof: m.metal });
}
// (in both houses x runs along the front to the right, z towards the avenue)

// An upright slab d thick on the wall z = 0, its outline seen from any point of it that comes first (a gable's: the middle of its foot)
function slab(g, pts, d, s, edge = s) {
  g.face(pts.map(p => [...p, d]), s, { out: [0, 0, 1] }); g.face(pts.map(p => [...p, 0]), s, { out: [0, 0, -1] });
  for (let i = 1; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; g.face([[...a, 0], [...b, 0], [...b, d], [...a, d]], edge, { out: [a[1] - b[1], b[0] - a[0], 0] }); }
}

function farnam(k, { slate, metal, wood, pane, wall, terra, stone, door, coping }) { // no. 28
  k.home(287, -371); const s = k.at(284.72, -378.69, -15.58, -1.6).at(0, 0, 90), foot = -2.6;
  const M = rect(-5.5, 4.5, 16.2, 13), R = rect(1.6, -8.3, 13.6, 16.6), L = rect(-8.5, -3.6, 6.6, 4.4), V = [[-1.5, 12.5], [1.4, 12.5], [2.5, 11], [-2.6, 11]], E = edges(s, M), f = s.at(0, 11), two = { bars: [2, 2], trim: stone, m: 0.09 }, one = { ...two, bars: [1, 2] };
  s.prism(M, foot, 9, wall, bare); belt(s, M, foot, 4.2, 0.09, stone, 't'); belt(s, M, 5.45, 0.2, 0.1, terra); for (const [d, y, h] of [[0.18, 9, 0.35], [0.42, 9.35, 0.3]]) { s.prism(offset(M, d), y, y + h, wood, bare); s.cap(offset(M, d), y, wood, { up: false }); } s.loft(offset(M, 0.4), 9.65, offset(M, -1.35), 12.25, slate, { top: true });
  // the front: a wide arched window, the door's bay under a scrolled gable, and a three-sided bay with a balcony on it
  windows(f, [-9.85], 2, 2.1, 2.45, pane, { rise: 1.05, bars: [3, 2], trim: stone, m: 0.1 }); archivolt(f, -9.85, 3.4, 1.17, 0.42, terra, { n: 10 }); windows(f, [-9.85], 5.9, 1.9, 1.85, pane, { ...two, bars: [3, 2] });
  { block(s, -5.1, 11, 4.8, 0.45, foot, 9.8, wall, 'flr'); const g = s.at(-5.1, 11.45); block(g, 0, 0, 4.86, 0.09, foot, 1.6, stone, 'flrt'); block(g, 0, -0.45, 5, 0.55, 5.45, 5.65, terra, 'flrtu'); block(g, 0, -0.45, 5.1, 0.6, 9.5, 9.8, terra, 'flrtu'); for (const q of [-2.1, -1.25, 1.25, 2.1]) block(g.near, q, 0, 0.32, 0.08, 5.65, 9.5, wall, 'flr');
    slab(g.at(0, -0.4), [[0, 9.8], [-2.4, 9.8], [-2.4, 10.35], [-2.05, 10.7], [-1.45, 11.05], [-1.2, 11.5], [-1.12, 12.55], [-0.6, 12.75], [0, 13.6], [0.6, 12.75], [1.12, 12.55], [1.2, 11.5], [1.45, 11.05], [2.05, 10.7], [2.4, 10.35], [2.4, 9.8]], 0.42, wall, terra);
    block(g, 0, 0, 2.3, 0.1, 12.45, 12.62, terra, 'flrtu'); windows(g, [-0.42, 0.42], 10.35, 0.36, 1.6, pane, { rise: 0.18, trim: terra, m: 0.05, sill: false, z: 0.02 }); windows(g, [0], 5.95, 1.35, 1.9, pane, two);
    block(g, 0, 0, 3.6, 0.05, 1.6, 5.3, terra, 'flrt'); g.open(0, 1.5, 0.05, 1.95, 3, door, { rise: 0.95, m: 0.12 }); windows(g, [0], 3.62, 1.6, 0.72, pane, { rise: 0.7, sill: false, m: 0.04, z: 0.08 }); archivolt(g, 0, 3.55, 1.14, 0.4, wall, { z: 0.1, n: 10 });
    const lo = land(g, 0, 3.2), n = Math.max(2, Math.round((1.5 - lo) / 0.16)); block(g, 0, 0, 3.4, 0.9, lo - 1, 1.5, stone); for (let i = 1; i < n; i++) block(g, 0, 0.9, 3.4 + i * 0.16, i * 0.31, lo - 0.6, 1.5 - i * (1.5 - lo) / n, stone); }
  s.prism(V, foot, 9, wall, bare); belt(s, V, foot, 4.2, 0.09, stone, 't'); belt(s, V, 5.45, 0.2, 0.1, terra); s.prism(offset(V, 0.3), 9, 9.35, wood, { plain: true, roof: metal }); for (const [e, w, i] of edges(s, V)) if (i !== 2) { const x = i ? 0.85 : 1.8; windows(e, [0], 2, x, 2.5, pane, i ? one : two); windows(e, [0], 5.9, x, 1.9, pane, i ? one : two); balustrade(e, [-w / 2, 0.12], [w / 2, 0.12], 9.35, 0.7, wood, { gap: 0.3 }); }
  for (const x of [-9.85, 0]) dormer(f, x, 0.05, 1.7, 9.7, 11.3, 0.55, 2, { wood, roof: slate, glass: pane, wh: 1.2 });
  chimney(s, -8.2, 6.5, 1.7, 0.8, 11.8, 13, wall, terra); chimney(s, 1.1, 5.6, 0.8, 1.5, 11.8, 13.2, wall, terra);
  for (const [i, xs] of [[3, [-4.2, -1.2, 1.6]], [1, [-5, -2.6]], [2, [6.2]]]) for (const [y, h] of [[2, 2.4], [5.9, 1.9]]) windows(E[i][0], xs, y, 1.15, h, pane, one);
  // the tower: eight sides, a row of little arches under a roof like a bell
  { const x = -14.7, z = 11, T = r => ngon(x, z, r, 8); s.prism(T(2.6), foot, 10.6, wall, bare); belt(s, T(2.6), foot, 4.2, 0.09, stone, 't'); belt(s, T(2.6), 5.45, 0.2, 0.1, terra); belt(s, T(2.6), 8.55, 0.2, 0.1, terra);
    for (const [e, , i] of edges(s, T(2.6))) { if (i > 0 && i < 4) continue; for (let j = -2; j < 3; j++) block(e.near, j * 0.36, 0, 0.17, 0.04, 9.35, 9.95, terra, 'f'); if (i !== 7 && i !== 5) { windows(e, [0], 2, 0.95, 2.5, pane, one); windows(e, [0], 5.9, 0.95, 1.95, pane, one); } }
    s.prism(T(2.9), 10.6, 10.95, wood, bare); s.cap(T(2.9), 10.6, wood, { up: false }); const P = [[2.95, 10.95], [2.6, 11.6], [2.25, 12.9], [1.6, 14.3], [0.8, 15.3], [0.02, 15.8]]; for (let i = 0; i + 1 < P.length; i++) s.loft(T(P[i][0]), P[i][1], T(P[i + 1][0]), P[i + 1][1], slate); }
  // behind: the wing of 1898 under a low hipped roof, a small one in the corner, and the brick terrace over the common room
  s.prism(R, foot, 11.7, wall, bare); belt(s, R, 11.35, 0.35, 0.16, wood); s.loft(offset(R, 0.3), 11.7, offset(R, -4.5), 12.7, slate, { top: true }); belt(s, R, 5.45, 0.16, 0.08, terra);
  for (const [i, xs] of [[0, [2.6, 5.2]], [1, [-6, -2, 2, 6]], [2, [-4.6, 0, 4.6]], [3, [-5.6, -2]]]) for (const [y, h] of [[2.5, 1.8], [5.8, 1.8], [8.9, 1.6]]) windows(edges(s, R)[i][0], xs, y, 1.2, h, pane, two);
  s.prism(L, foot, 7.2, wall, bare); s.loft(offset(L, 0.35), 7.2, offset(L, -1.6), 9, slate, { top: true }); windows(edges(s, L)[3][0], [-1, 1], 2, 1, 2.2, pane, one);
  block(s, 7.45, 0, 8.9, 7.5, foot, 1.5, metal, 'frt'); for (const [x, z, w, d] of [[7.45, 14.35, 8.9, 0.35], [3.2, 7.5, 0.35, 6.85], [11.7, 7.5, 0.35, 6.85]]) { block(s, x, z, w, d, foot, 1.35, wall, 'flrb'); block(s, x, z - 0.05, w + 0.12, d + 0.1, 1.35, 1.5, coping, 'flrbt'); }
  balustrade(s, [3, 7.4], [11.9, 7.4], 1.5, 0.95, wood, { gap: 0.3, post: 0.08, t: 0.04 });
}

function cowles(k, { slate, metal, wood, pane, wall, brown, rock }) { // no. 30
  k.home(287, -399); const s = k.at(286.09, -398.11, -15.19, -0.7).at(0, 0, 90), foot = -3;
  const B = rect(2.15, 0, 13.3, 30), Y = rect(-5.8, 4.85, 2.6, 8.5), E = edges(s, B), [front, north, west, south] = E.map(e => e[0]), two = { bars: [2, 2], trim: brown, m: 0.07 }, one = { ...two, bars: [1, 2] };
  const peak = (g, x, w, top, deep, sh = 9.2) => { const a = w / 2, p = g.at(x, 0); // a gable wall with shoulders, its coping, and the roof behind it
    slab(p, [[0, 8.7], [-a, 8.7], [-a, sh], [0, top], [a, sh], [a, 8.7]], 0.32, wall, wall); gable(p, 0, -0.02, w - 0.3, sh - 0.15, top - sh - 0.2, deep, { ov: 0, th: 0.1, trim: wall, roof: slate }); block(p, 0, -0.04, 0.5, 0.4, top - 0.25, top + 0.3, wall, 'fblrt'); for (const q of [-1, 1]) block(p, q * (a - 0.2), -0.04, 0.5, 0.46, sh - 0.3, sh + 0.12, wall, 'fblrtu'); };
  for (const [r, on] of [[B, 0], [Y, 0]]) { s.prism(r, foot, 8.8, wall, bare); belt(s, r, foot, 4.1, 0.12, rock, 't'); belt(s, r, 1.1, 0.2, 0.15, brown); belt(s, r, 5, 0.16, 0.06, brown); }
  s.prism(offset(B, 0.22), 8.8, 9.1, wood, bare); s.cap(offset(B, 0.22), 8.8, wood, { up: false }); s.loft(offset(B, 0.35), 9.1, offset(B, -2.3), 12.1, slate, { top: true }); s.cap(Y, 8.8, metal);
  // along the lawn (x: how far back from the middle): four gables of different size, a tall stair window between them
  peak(north, -8, 8.4, 13.6, 5.5); peak(north, -2, 3.7, 13.2, 4); peak(north, 5.8, 5.8, 13.2, 5); peak(north, 13, 3.9, 12.7, 6);
  windows(north, [-11.6, -6.4], 6.2, 1.7, 1.65, pane, two); windows(north, [-2.7, -1.3], 6.2, 0.85, 1.65, pane, one); windows(north, [-2.7, -1.3], 1.7, 0.85, 2.2, pane, one); windows(north, [-6.2], 1.7, 1.2, 2.2, pane, one); windows(north, [0.95], 3.3, 1.5, 4.2, pane, { ...two, bars: [3, 4] });
  windows(north, [4.7], 6.2, 1.6, 1.65, pane, two); windows(north, [7.6], 6.2, 1.1, 1.65, pane, one); windows(north, [4.4, 7.6], 1.7, 1.1, 2.2, pane, one); windows(north, [13], 6.2, 1.5, 1.75, pane, two); windows(north, [13], 1.7, 1.5, 2.2, pane, two);
  windows(north, [-8, -2, 5.8, 13], 9.75, 0.9, 1.25, pane, { ...one, z: 0.32 }); dormer(north, 0.95, 0, 1.7, 9.15, 10.6, 0.7, 1.8, { wood, roof: slate, glass: pane, wh: 1.05 });
  // the porch at the corner: a brown arcade, two arches to the lawn and one to the avenue, balusters on top
  { const p = north.at(-11.5, 1.75); block(north, -11.5, 0, 6.5, 1.85, foot, 1.2, rock, 'flrt'); p.arches([-3.1, 0], [3.1, 0], 1.2, 4.3, brown, { n: 2, w: 2.15, spring: 1.75, rise: 1.07, depth: 0.42 }); for (const t of [-1, 1]) { const [a, b] = t < 0 ? [[-3.1, -1.75], [-3.1, 0]] : [[3.1, 0], [3.1, -1.75]]; p.arches(a, b, 1.2, 4.3, brown, { w: 0.95, spring: 2, rise: 0.47, depth: 0.42 }); }
    for (const x of [-1.55, 1.55]) archivolt(p, x, 2.95, 1.09, 0.22, wall, { n: 8 }); for (const x of [-2.86, 0, 2.86]) block(p.near, x, 0, 0.62, 0.07, 2.75, 2.93, wall, 'flrtu'); block(north, -11.5, 0, 6.7, 2, 4.3, 4.75, brown, 'flrtu');
    for (const [a, b] of [[[-3.2, -1.7], [-3.2, 0.1]], [[-3.2, 0.1], [3.2, 0.1]], [[3.2, 0.1], [3.2, -1.7]]]) balustrade(p, a, b, 4.75, 0.55, brown, { gap: 0.32 });
    north.open(-11.5, 1.2, 0, 1.2, 2.5, pane, { m: 0.1 }); const q = p.at(-3.2, -0.9, 270), lo = land(q, 0, 1.6), n = Math.max(2, Math.round((1.2 - lo) / 0.16)); for (let i = 1; i < n; i++) block(q, 0, 0, 1.6, i * 0.31, lo - 0.6, 1.2 - i * (1.2 - lo) / n, brown); }
  // to the avenue one broad gable; to the south a wing with its own, a stair bay under a black cornice, and one more at the far corner
  peak(front, 2.2, 8.2, 13.3, 5); windows(front, [0.4, 4], 6.2, 1.2, 1.7, pane, two); windows(front, [0.4, 4], 1.7, 1.2, 2.3, pane, two); windows(front, [-4.3], 6.2, 1.1, 1.7, pane, one); windows(front, [-4.3], 1.7, 1.1, 2.3, pane, one); windows(front, [1.7, 2.7], 9.9, 0.6, 1.5, pane, { ...one, z: 0.32 });
  { const y = edges(s, Y)[3][0], [a, , c] = edges(s, Y); peak(y, 0, 8.3, 13, 5); windows(y, [-2.2, 2.2], 5.8, 1.5, 1.9, pane, two); windows(y, [-2.2, 2.2], 1.7, 1.5, 2.3, pane, two); windows(y, [0], 9.8, 1, 1.3, pane, { ...one, z: 0.32 }); for (const e of [a[0], c[0]]) windows(e, [0], 5.8, 1, 1.9, pane, one); }
  peak(south, -12.2, 5.5, 12.8, 5); windows(south, [-12.2], 5.8, 1.9, 1.9, pane, two); windows(south, [-12.2], 1.7, 1.9, 2.2, pane, two); windows(south, [-12.2], 9.7, 0.8, 1.25, pane, { ...one, z: 0.32 }); block(south, -7.6, 0, 3.4, 0.6, foot, 8, wall, 'flr'); block(south, -7.6, 0, 3.7, 0.9, 8, 8.5, wood, 'flrtu'); windows(south, [-7.6], 3.2, 1.6, 4.3, pane, { ...two, bars: [2, 4], z: 0.6 });
  windows(south, [-4.2, -1.8], 6.4, 0.95, 1.7, pane, one); windows(south, [-3], 2, 2.7, 1.9, pane, { ...two, bars: [4, 2] }); dormer(south, -3, 0, 1.6, 9.15, 10.6, 0.7, 1.8, { wood, roof: slate, glass: pane, wh: 1.05 });
  peak(west, 0, 6, 12.6, 4); windows(west, [-3, 0, 3], 5.8, 1.2, 1.9, pane, two); windows(west, [-3, 0, 3], 1.7, 1.2, 2.2, pane, two);
  chimney(s, 4.7, 10, 1.1, 2.2, 11, 16.4, wall, brown); chimney(s, 0, -4.2, 1.1, 1.6, 11.5, 15.4, wall, brown); chimney(s, -2.6, 11.4, 0.9, 1.5, 10, 14.2, wall, brown);
}
