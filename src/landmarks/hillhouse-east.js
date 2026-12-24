// Hillhouse Avenue, its east side from Trumbull Street up to Sachem: no. 27 (sage clapboards, brown woodwork), 31 (white boards, green
// shutters, a mansard), 35 (a white house behind two giant columns), 37 (Graves-Gilman House, 1866), the President's House at 43 (brick, a
// great slate roof, a white portico), 51 (Graves-Dwight House, 1862) and Horchow Hall at 55 (1860, now the Jackson School).
// Plans and heights off the laser scan, details from photographs.
import { offset, rect } from '../landmark-kit.js';
import { archivolt, balustrade, belt, block, chimney, dormer, eaves, edges, gable, land, porch, windows } from './hillhouse-parts.js';

export const name = 'Hillhouse Avenue, east side', replaces = ['w210441984', 'w210441924', 'w210441926', 'w225915743', 'w225915742', 'w225915748', 'w219143263', 'm2447', 'm2445'];
const plain = { plain: true }, bare = { plain: true, top: false }, none = { type: 'none' }, SHEET = { type: 'curtain_wall', w: 1, h: 2, sp: 9, sill: 1 }, PANES = { type: 'sash', w: 1, h: 2, sp: 9, sill: 1 }, LEAF = { type: 'door', w: 1, h: 2, sp: 9, sill: 0 };

export function build(k) {
  const S = (o = {}, win = none) => k.style('limestone', { mat: 'plain', roofMat: 'flat', glass: '#48515c', base: null, cornice: null, door: 0, parapet: 0, crenel: 0, ...o, win }), flat = c => S({ wall: c, trim: c, roof: c });
  const siding = c => S({ wall: c, roof: c, trim: c, mat: 'clapboard' }), door = c => S({ trim: '#8a7a6d', doorCol: c }, LEAF);
  const m = { metal: flat('#85878a'), slate: S({ wall: '#767379', trim: '#767379', roof: '#767379', roofMat: 'slate' }), white: flat('#dcd6cb'), pale: flat('#cbc5bb'), brown: flat('#6b5d53'), tan: flat('#87776a'), step: flat('#90776b'), brick: S({ wall: '#815f55', roof: '#815f55', trim: '#815f55', mat: 'brick' }), // shared by all seven
    pane: S({ trim: '#dcd6cb' }, PANES), glass: S({ wall: '#6b5d53', trim: '#8a7a6d' }, SHEET), dark: door('#463d37'), red: door('#8a4a3d'), blue: door('#77848e'), light: S({ trim: '#dcd6cb', doorCol: '#c9c0b0' }, LEAF), buff: flat('#b6a592'), sand: flat('#b8a897'), boards: siding('#d6d2c8'), sage: siding('#a0a99f'), green: flat('#4a5c51'), ochre: flat('#8e8160') };
  president(k, m); horchow(k, m); dwight(k, m); gilman(k, m); prichard(k, m); allwin(k, m); clapboards(k, m);
}
// (in every house x runs along the front to the right, z towards the avenue)
const house = (k, x, z, deg, y) => { k.home(Math.round(x), Math.round(z)); return k.at(x, z, deg, y).at(0, 0, 270); };

function president(k, { metal, slate, white, pale, brown, tan, brick, pane, light }) { // no. 43
  const s = house(k, 397.55, -464.79, -18.52, -0.3), foot = -3;
  const B = rect(-2.15, 2.3, 15.7, 24.6), W = rect(8.5, 4.45, 5.9, 7.9), R = rect(-2.15, -12.6, 15.7, 5.2), f = s.at(-2.15, 14.6), bays = [-6.25, -3.75, -1.25, 1.25, 3.75, 6.25];
  s.prism(B, foot, 11.3, brick, bare); belt(s, B, foot, 4.1, 0.08, brown, 't'); s.band(B, 1.1, 0.34, 0.14, brown); s.band(B, 6.68, 0.32, 0.17, brown);
  // the white cornice on its blocks, the steep slate roof, four dormers with pointed hoods, two tall chimneys
  for (const [d, y, h] of [[0.2, 11, 0.3], [0.32, 11.3, 0.3], [0.62, 11.6, 0.4]]) { s.prism(offset(B, d), y, y + h, white, bare); s.cap(offset(B, d), y, white, { up: false }); } for (const [e, L, i] of edges(s, B)) if (i !== 2) for (let j = 0, n = Math.round(L / 0.72); j <= n; j++) block(e.near, (j / n - 0.5) * (L + 0.5), 0.3, 0.26, 0.26, 11.42, 11.6, white, 'flru');
  s.loft(offset(B, 0.7), 12, rect(-2.25, 2.25, 8.7, 18.3), 18.2, slate, { top: true });
  for (const x of [-3.75, -1.25, 1.25, 3.75]) { const p = f.at(x, 0); p.prism(rect(0, -1.1, 1.35, 2.2), 12.3, 14.5, white, bare); p.loft(rect(0, -1.2, 1.75, 2.7), 14.45, rect(0, -1.9, 0.02, 1.9), 15.6, slate); p.cap(rect(0, -1.2, 1.75, 2.7), 14.45, white, { up: false }); windows(p, [0], 12.75, 0.95, 1.5, pane, { sill: false, m: 0.06 }); }
  chimney(s, -9.5, 11.4, 1, 2, 11, 18.9, brick, brown); chimney(s, 5.5, 11, 1, 2, 11, 19.4, brick, brown); chimney(s, -9.3, -4, 1, 2, 11, 18.6, brick, brown);
  // below, tall sashes in round-arched recesses; above, plain ones under brown lintels
  const low = (g, xs) => { for (const x of xs) { windows(g, [x], 1.75, 1.2, 3.05, pane, { sill: false, m: 0.08 }); block(g.near, x, 0, 1.7, 0.12, 1.44, 1.66, brown, 'flrtu'); archivolt(g, x, 4.98, 0.72, 0.2, brown, { z: 0.09, n: 9 }); for (const q of [-1, 1]) block(g.near, x + q * 0.82, 0, 0.2, 0.09, 1.44, 5, brown, 'flr'); } }, high = (g, xs) => { windows(g, xs, 7.15, 1.05, 2.3, pane, { m: 0.08, sill: false }); for (const x of xs) block(g.near, x, 0, 1.6, 0.06, 9.55, 9.88, brown, 'flrtu'); };
  low(f, [-6.25, -3.75, 3.75, 6.25]); high(f, bays); for (const [i, xs] of [[1, [-10.5, -8, 1, 4.5, 8]], [3, [-10, -6, -2, 2, 6, 10]]]) { const e = edges(s, B)[i][0]; low(e, xs); high(e, xs); }
  porch(f, { w: 3.6, d: 2.3, floor: 1.5, top: 5.15, ent: 0.7, cols: [-1.42, 1.42], r: 0.21, n: 14, trim: white, roof: slate, stone: brown, pediment: 1.1, sw: 3, out: 0.3, dentils: 0.28 }); f.open(0, 1.5, 0, 1.5, 2.6, light, { rise: 0.75, m: 0.24 });
  // the south wing with its half-timbered front, a flat one at the back
  s.prism(W, foot, 7.9, brick, bare); s.gable(8.5, 4.45, 5.9, 7.9, 7.9, 3.9, slate, { ov: 0.6 }); { const g = s.at(8.5, 8.4); block(g, 0, 0, 5.6, 0.2, 0.7, 7.55, brown, 'flrt'); const h = g.at(0, 0.23).near; for (let i = 0; i < 6; i++) { const x = -2.25 + i * 0.9, c = Array.from({ length: 10 }, (_, j) => { const a = j / 10 * 2 * Math.PI; return [x + Math.cos(a) * 0.36, 6.85 + Math.sin(a) * 0.36, 0]; }); h.face(c, pale, { out: [0, 0, 1] }); if (i % 3 !== 1) { block(h, x, -0.02, 0.68, 0.02, 4.7, 6.1, pale, 'f'); block(h, x, -0.02, 0.68, 0.02, 2.8, 4.2, pale, 'f'); } } windows(g.at(0, 0.2), [-1.35, 1.35], 4.7, 0.7, 1.35, pane, { sill: false, m: 0.05 }); windows(g.at(0, 0.2), [-1.35, 1.35], 1.2, 0.7, 1.7, pane, { sill: false, m: 0.05 }); windows(s.at(11.45, 4.45, 90), [-2.2, 0, 2.2], 4.4, 1, 1.9, pane, { sill: false }); }
  s.prism(R, foot, 7.4, brick, { ...plain, roof: metal }); s.near.band(R, 7, 0.4, 0.14, white); { const g = s.at(-2.15, -15.2, 180), r = edges(s, R); for (const y of [1.6, 4.8]) { windows(g, [-5.6, -1.9, 1.9, 5.6], y, 1.1, 1.8, pane, { sill: false }); for (const i of [1, 3]) windows(r[i][0], [-1.2, 1.2], y, 1.1, 1.8, pane, { sill: false }); } windows(s.at(-2.15, -10, 180), [-5.6, -1.9, 1.9, 5.6], 8.2, 1.05, 1.9, pane, { sill: false }); }
}

function horchow(k, { metal, brown, tan, glass, blue, buff }) { // no. 55
  const s = house(k, 417.93, -548.49, -18.54, 2.9), wall = buff, foot = -3;
  const B = rect(-0.65, -0.5, 16.7, 29), f = s.at(-0.65, 14), E = edges(s, B), low = { bars: [2, 3], trim: brown, hood: 2, up: 0.36, ex: 0.46, m: 0.15, sill: false }, up = { bars: [2, 3], trim: tan, hood: 2, up: 0.3, ex: 0.42, m: 0.15 };
  s.prism(B, foot, 11.9, wall, bare); eaves(s, B, 11.9, { out: 0.95, h: 0.42, rise: 1.2, inset: 5, gap: 0.82, w: 0.2, d: 0.8, bh: 0.5, frieze: 0.72, trim: brown, roof: metal }); s.prism(rect(-0.95, 7, 4.9, 3.8), 12.6, 15.1, wall, bare); eaves(s, rect(-0.95, 7, 4.9, 3.8), 15.1, { out: 0.4, h: 0.22, rise: 0.3, inset: 1, gap: 0, trim: brown, roof: metal }); for (const [e, L] of edges(s, rect(-0.95, 7, 4.9, 3.8))) windows(e, [-L / 4, L / 4], 13.65, 0.9, 1.1, glass, { sill: false });
  windows(f, [-5.2, 5.2], 1.3, 1.6, 3.25, glass, low); windows(f, [-5.2, 5.2], 6.6, 1.5, 2.65, glass, up); for (const x of [-5.2, 5.2]) for (const q of [-1, 1]) block(f.near, x + q * 0.7, 0, 0.18, 0.2, 6.02, 6.32, tan, 'flru');
  for (const [e, xs] of [[E[1][0], [-11.6, -6.6, -1.7, 3.2, 8.1, 12]], [E[3][0], [-12, -8, -3.6, 1.2, 6, 11]], [E[2][0], [-5.6, 0, 5.6]]]) { windows(e, xs, 1.3, 1.4, 2.9, glass, { ...low, hood: 1 }); windows(e, xs, 6.6, 1.4, 2.5, glass, { ...up, hood: 1 }); }
  // the middle: a brown porch on pairs of fluted columns, over it a window of three lights under a curved pediment
  porch(f, { w: 5.5, d: 2.4, floor: 1, top: 5.85, ent: 0.95, cols: [-2.4, -1.72, 1.72, 2.4], r: 0.25, n: 14, trim: brown, roof: metal, stone: brown, sw: 4.6, out: 0.42, dentils: 0.3 }); f.open(0, 1, 0, 1.8, 3.35, blue, { rise: 0.9, m: 0.34 }); archivolt(f, 0, 3.45, 1.3, 0.16, brown, { z: 0.12 }); for (const x of [-1.38, 1.38]) block(f, x, 0, 0.16, 0.12, 1, 3.45, brown, 'flr');
  windows(f, [0], 6.6, 2.5, 2.65, glass, { bars: [3, 3], trim: brown, sill: false, m: 0.18 }); for (const x of [-1.62, 1.62]) block(f, x, 0, 0.26, 0.18, 6.3, 9.5, brown, 'flr'); block(f, 0, 0, 3.9, 0.5, 9.5, 9.72, brown, 'flrtu'); { const n = 8, at = (i, d) => { const t = i / n * 2 - 1; return [t * 1.95, 9.72 + (1 - t * t) * 0.62 + d]; }; for (let i = 0; i < n; i++) { const a = at(i, 0), b = at(i + 1, 0); f.face([[a[0], 9.72, 0.3], [b[0], 9.72, 0.3], [b[0], b[1], 0.3], [a[0], a[1], 0.3]], tan, { out: [0, 0, 1] }); f.near.face([[a[0], a[1], 0.5], [b[0], b[1], 0.5], [b[0], b[1] + 0.16, 0.5], [a[0], a[1] + 0.16, 0.5]], brown, { out: [0, 0, 1] }); f.face([[a[0], a[1] + 0.16, 0.5], [b[0], b[1] + 0.16, 0.5], [b[0], b[1] + 0.16, 0], [a[0], a[1] + 0.16, 0]], brown, { out: [0, 1, 0] }); f.near.face([[a[0], a[1], 0.5], [b[0], b[1], 0.5], [b[0], b[1], 0], [a[0], a[1], 0]], brown, { out: [0, -1, 0] }); } }

  belt(s, B, foot, 3.75, 0.09, brown, 't'); belt(s, B, 5.95, 0.14, 0.06, tan); chimney(s, -7.2, -2, 0.9, 1.5, 12, 14.8, wall, brown); chimney(s, 5.9, -2, 0.9, 1.5, 12, 14.8, wall, brown);
}

function dwight(k, { metal, pale, brown, tan, step, glass, dark: door }) { // no. 51
  const s = house(k, 404.90, -514.72, -12.24, 2.3), wall = pale, foot = -3;
  const B = rect(0.25, 2.05, 12.3, 13.3), C = rect(0.6, 8.9, 5, 0.9), V = rect(0.85, 2.55, 4.3, 3.9), E = edges(s, B), f = s.at(0.6, 9.35), hood = { bars: [2, 2], trim: wall, hood: 1, up: 0.3, ex: 0.4, m: 0.1 };
  s.prism(B, foot, 10.9, wall, bare); block(s, 0.6, 8.7, 5, 0.65, foot, 10.9, wall, 'flr'); eaves(s, B, 10.9, { out: 0.95, h: 0.3, rise: 1.6, inset: 4.2, gap: 1.45, w: 0.16, d: 0.85, bh: 0.62, trim: brown, roof: metal, on: [1, 2, 3] }); for (const x of [-5.6, -4, -2.3, 3.5, 5, 6.1]) block(s.near, x, 8.7, 0.16, 0.8, 10.28, 10.9, brown, 'flru');
  gable(s, 0.6, 9.35, 5.4, 11, 1.5, 6, { ov: 0.85, th: 0.3, trim: brown, roof: metal, field: wall }); for (const q of [-1, 1]) for (const [x, y] of [[2.35, 10.9], [1.2, 11.55]]) block(f.near, q * x, 0, 0.16, 0.75, y - 0.62, y + 0.1, brown, 'flru');
  s.prism(V, 11, 14.6, wall, bare); eaves(s, V, 14.5, { out: 0.7, h: 0.24, rise: 0.5, inset: 1.5, gap: 1.1, bh: 0.4, trim: brown, roof: metal }); for (const [e, L] of edges(s, V)) windows(e, [-L / 4, L / 4], 12.9, 0.7, 1.1, glass, { rise: 0.35, sill: false });
  // tall windows of paired casements under cornices of the same pale stone
  { const g = s.at(0.25, 8.7); for (const x of [-4.3, 4.3]) { windows(g, [x], 0.9, 1.4, 2.7, glass, { ...hood, up: 0.38, ex: 0.55 }); windows(g, [x], 5.1, 1.35, 2.15, glass, hood); windows(g, [x], 8.65, 1.2, 1.05, glass, { bars: [2, 1], trim: wall }); } windows(f, [0], 5.1, 1.5, 2.15, glass, hood); windows(f, [0], 8.85, 1.2, 1.1, glass, { bars: [2, 1], trim: wall }); block(f, 0, 0, 1.8, 0.2, 10.15, 10.3, wall, 'flrtu'); }
  for (const [e, xs] of [[E[1][0], [-4.6, 0, 4.6]], [E[3][0], [-4.6, 0, 4.6]], [E[2][0], [-4, 0, 4]]]) { windows(e, xs, 0.9, 1.35, 2.6, glass, hood); windows(e, xs, 5.1, 1.3, 2.1, glass, hood); windows(e, xs, 8.65, 1.15, 1.05, glass, { bars: [2, 1], trim: wall }); }
  // the porch: slim columns in pairs, brackets, a low pediment
  porch(f, { w: 3.7, d: 2.1, floor: 0.5, top: 4.25, ent: 0.62, cols: [-1.68, -1.3, 1.3, 1.68], r: 0.11, n: 8, trim: tan, roof: tan, stone: step, pediment: 0.7, sw: 2.9, out: 0.34, dentils: 0.34, respond: false }); f.open(0, 0.5, 0, 1.5, 2.95, door, { rise: 0.6, m: 0.2 });
  chimney(s, -4.6, 1, 0.8, 1.3, 11.4, 14.2, wall, brown); chimney(s, 5.2, 1, 0.8, 1.3, 11.4, 14.2, wall, brown); belt(s, B, foot, 3.35, 0.09, tan, 't');
}

function gilman(k, { metal, pale, tan: brown, glass, red: door, sand }) { // no. 37
  const s = house(k, 383.53, -443.65, -14.30, 0), wall = sand, foot = -2.8;
  const B = rect(0, 0.1, 14, 18), V = rect(0.2, 1.85, 4.6, 4.7), E = edges(s, B), f = s.at(-0.3, 9.9), g = s.at(-0.3, 9.1);
  s.prism(B, foot, 10.5, wall, bare); block(s, -0.3, 9.1, 5.2, 0.8, foot, 10.5, wall, 'flr'); belt(s, B, 9.75, 0.75, 0.1, pale, 'u'); eaves(s, B, 10.5, { out: 0.85, h: 0.36, rise: 2.6, inset: 4.4, gap: 0, trim: pale, roof: metal }); for (const [e, L, i] of E) { const n = Math.round(L / 1.35); for (let j = 0; j <= n; j++) { const x = (j / n - 0.5) * (L - 0.6); if (i || Math.abs(x + 0.3) > 2.8) for (const q of [-0.14, 0.14]) block(e.near, x + q, 0, 0.13, 0.62, 9.95, 10.5, pale, 'flru'); } }
  block(s, -0.3, 9.9, 5.4, 0.02, 9.7, 10.5, pale, 'f'); block(s, -0.3, 9.9, 6.6, 0.85, 10.5, 10.86, pale, 'flu'); gable(s, -0.3, 9.9, 5.6, 10.86, 1.5, 7, { ov: 0.8, th: 0.3, trim: pale, roof: metal, field: brown }); for (let i = 0; i < 6; i++) block(f.near, -2.4 + i * 0.96, 0, 0.16, 0.65, 9.95, 10.5, pale, 'flru');
  s.prism(V, 11, 16.1, wall, bare); eaves(s, V, 16, { out: 0.75, h: 0.28, rise: 0.6, inset: 1.6, gap: 0.9, bh: 0.5, trim: pale, roof: metal }); for (const [e] of edges(s, V)) { windows(e, [-1.1, 1.1], 13.6, 0.85, 1.6, glass, { rise: 0.42, sill: false }); for (const x of [-1.1, 1.1]) archivolt(e, x, 14.78, 0.5, 0.16, brown); }
  // windows with low arched heads under heavy brown hoods on brackets
  const arched = (e, xs, y, w, h) => { windows(e, xs, y, w, h, glass, { rise: 0.32, m: 0.17, bars: [1, 2], sill: false }); for (const x of xs) { const r = w / 2 + 0.3, t = y + h - 0.2; archivolt(e, x, t, r, 0.3, brown, { z: 0.26, n: 6, rise: 0.42 }); for (let i = 0; i < 6; i++) { const at = j => { const a = j / 6 * Math.PI; return [x - Math.cos(a) * (r + 0.3), t + Math.sin(a) * 0.72]; }, a = at(i), b = at(i + 1); e.near.face([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 0.26], [a[0], a[1], 0.26]], brown, { out: [a[1] - b[1], 1, 0] }); } for (const q of [-1, 1]) { block(e.near, x + q * (r + 0.15), 0, 0.3, 0.26, t - 0.42, t + 0.02, brown, 'flru'); block(e.near, x + q * (w / 2 + 0.24), 0, 0.14, 0.09, y - 0.1, t, brown, 'flr'); block(e.near, x + q * (w / 2 - 0.05), 0, 0.2, 0.2, y - 0.52, y - 0.3, brown, 'flru'); } block(e, x, 0, w + 0.7, 0.26, y - 0.3, y - 0.14, brown, 'flrtu'); } };
  arched(g, [-4.75, 4.75], 1.5, 1.2, 2.75); arched(g, [-4.75, 4.75], 6, 1.15, 2.4); for (const [i, xs] of [[1, [-6, -2, 2, 6]], [3, [-6, -2, 2, 6]], [2, [-4.4, 0, 4.4]]]) for (const [y, h] of [[1.5, 2.7], [6, 2.35]]) windows(E[i][0], xs, y, 1.15, h, glass, { rise: 0.3, bars: [1, 2], trim: brown, hood: 1, m: 0.16 });
  // the middle bay: a deep round arch with a window in it, below it the porch with panelled square piers
  { block(f, 0, 0, 2.5, 0.03, 5.9, 8.55, brown, 'f'); archivolt(f, 0, 8.55, 0.01, 1.25, brown, { z: 0.03, n: 10 }); archivolt(f, 0, 8.55, 1.2, 0.36, pale, { z: 0.16, n: 10 }); for (const q of [-1, 1]) { block(f, q * 1.38, 0, 0.36, 0.16, 5.9, 8.4, pale, 'flr'); block(f.near, q * 1.38, 0, 0.5, 0.24, 8.35, 8.57, pale, 'flrtu'); } block(f.near, 0, 0, 0.32, 0.3, 9.68, 10.15, pale, 'flru'); windows(f, [0], 6.2, 1.25, 2.6, glass, { rise: 0.62, bars: [1, 2], sill: false, m: 0.14, z: 0.03 }); }
  const pier = (p, x, z, y0, y1, r, st) => { block(p, x, z - 0.3, 0.62, 0.6, y0, y0 + 0.9, st, 'fblrt'); block(p, x, z - 0.25, 0.5, 0.5, y0 + 0.9, y1 - 0.3, st, 'fblr'); block(p, x, z - 0.32, 0.64, 0.64, y1 - 0.3, y1, st, 'fblru'); for (const [a, b] of [[1.1, 2.1], [2.35, 3.2]]) block(p.near, x, z + 0.25, 0.3, 0.04, y0 + a, Math.min(y0 + b, y1 - 0.4), st, 'flrtu'); };
  porch(f, { w: 4.2, d: 2.3, floor: 1.1, top: 5.75, ent: 0.95, cols: [-1.75, 1.75], r: 0.2, draw: pier, trim: brown, roof: metal, stone: brown, sw: 2.6, out: 0.4, dentils: 0.34 }); f.open(0, 1.1, 0, 1.7, 3.1, door, { rise: 0.35, m: 0.3 }); for (const q of [-1, 1]) f.near.face([[q * 1.5, 4.8, 2.05], [q * 0.4, 4.8, 2.05], [q * 1, 4.6, 2.05], [q * 1.5, 4.1, 2.05]], brown, { out: [0, 0, 1] });
  chimney(s, -5.6, 2, 0.9, 1.4, 11.2, 14.6, wall, brown); chimney(s, 5.6, 2, 0.9, 1.4, 11.2, 14.6, wall, brown); belt(s, B, foot, 3.8, 0.09, brown, 't');
}

function prichard(k, { metal, white, step, pane, light: door, ochre: shut }) { // no. 35
  const s = house(k, 380.53, -413.22, -16.24, -1.2), wall = white, foot = -2.8;
  const B = rect(2.25, 3.25, 14.5, 16.5), E = edges(s, B), f = s.at(2.45, 11.5), g = s.at(2.25, 11.5), sh = { shut, trim: white, m: 0.08, leaf: 0.52 };
  s.prism(B, foot, 8.9, wall, bare); for (const [d, y, h] of [[0.12, 8.15, 0.75], [0.5, 8.95, 0.35]]) { s.prism(offset(B, d), y, y + h, white, bare); s.cap(offset(B, d), y, white, { up: false }); } s.loft(offset(B, 0.5), 9.3, offset(B, -4), 10, metal, { top: true }); for (const [e, L, i] of E) if (i !== 2) for (let j = 0, n = Math.round(L / 0.5); j < n; j++) block(e.near, (j + 0.5) / n * L - L / 2, 0.12, 0.2, 0.2, 8.72, 8.95, white, 'flru');
  // two giant fluted columns carry a white porch as high as the house; square piers stand against the wall
  porch(f, { w: 5.7, d: 3.8, floor: 0.9, top: 9.32, ent: 1.17, cols: [-2.35, 2.35], r: 0.42, order: 'doric', n: 18, trim: white, roof: metal, stone: step, sw: 5, out: 0.5, dentils: 0.42, respond: false }); for (const x of [-2.4, 2.4]) block(f, x, 0, 0.8, 0.5, 0.35, 8.15, white, 'flr');
  windows(f, [-1.15], 1, 1.15, 2.3, pane, { ...sh, sill: false }); f.open(1.05, 0.9, 0, 1.3, 2.35, door, { m: 0.16 }); windows(f, [-1.15, 1.05], 4.75, 1.1, 2.1, pane, { ...sh, leaf: 0.44 }); for (const x of [-5.5, 5.8]) { windows(g, [x], 0.75, 1.15, 2.5, pane, sh); windows(g, [x], 4.75, 1.1, 2.1, pane, sh); }
  for (const [i, xs] of [[1, [-5.6, -1.9, 1.9, 5.6]], [3, [-5.6, -1.9, 1.9, 5.6]], [2, [-4.8, 0, 4.8]]]) for (const [y, h] of [[0.75, 2.4], [4.75, 2.1]]) windows(E[i][0], xs, y, 1.1, h, pane, sh);
  chimney(s, -3.4, 2, 0.8, 1.3, 9.4, 11.6, wall, white); chimney(s, 8, 2, 0.8, 1.3, 9.4, 11.6, wall, white); belt(s, B, foot, 3.1, 0.08, step, 't');
}

function allwin(k, { metal, slate, white: trim, step, brick, pane, dark: door, boards: wall, green: shut }) { // no. 31
  const s = house(k, 360.77, -381.60, -15.71, -1.3), foot = -2.6;
  const B = rect(0, 1.55, 12.4, 10.9), R = rect(2.15, -6.3, 9.1, 4.8), E = edges(s, B), f = s.at(0, 7), sh = { shut, trim, m: 0.07, leaf: 0.46 };
  s.prism(B, foot, 6.9, wall, bare); s.prism(R, foot, 6.2, wall, bare); eaves(s, R, 6.2, { out: 0.35, h: 0.2, rise: 0.7, inset: 2.3, gap: 0, trim, roof: metal }); eaves(s, B, 6.9, { out: 0.7, h: 0.32, gap: 0.95, w: 0.18, d: 0.8, bh: 0.34, frieze: 0.62, trim }); s.loft(offset(B, 0.72), 7.22, offset(B, -0.75), 9.9, slate, { top: true }); for (const q of [-1, 1]) block(s.near, q * 6.1, 7, 0.24, 0.05, foot, 6.9, trim, 'flr');
  for (const [e, xs] of [[s.at(0, 7.3), [-3.9, 0, 3.9]], [s.at(6.5, 1.55, 90), [-2.6, 2.6]], [s.at(-6.5, 1.55, 270), [-2.6, 2.6]]]) for (const x of xs) dormer(e, x, 0, 1.35, 7.7, 9.35, 0.5, 1.7, { wood: trim, roof: slate, glass: pane, wh: 1.3 });
  windows(f, [-4.9, -2.75, 2.75, 4.9], 1.05, 0.95, 2.05, pane, { ...sh, hood: 1, up: 0.16, ex: 0.24 }); windows(f, [-4.9, -2.75, 0, 2.75, 4.9], 4.3, 0.95, 1.75, pane, { ...sh, hood: 1, up: 0.1, ex: 0.2 }); for (const i of [1, 3]) for (const [y, h] of [[1.05, 2.05], [4.3, 1.75]]) windows(E[i][0], [-3.4, 0, 3.4], y, 0.95, h, pane, sh); windows(edges(s, R)[2][0], [-3, 0, 3], 4, 0.95, 1.6, pane, sh); windows(edges(s, R)[2][0], [-3, 0, 3], 1, 0.95, 1.9, pane, sh);
  // the door between pilasters, up four brown steps
  { const lo = land(f, 0, 2), y = 0.55, st = step; block(f, 0, 0, 2.8, 1.3, lo - 1, y, st); for (let i = 1; i < 4; i++) block(f, 0, 1.3, 2.4, i * 0.32, lo - 0.6, y - i * (y - lo) / 4, st); f.open(0, y, 0, 1, 2.2, door, { m: 0.1 }); windows(f, [0], y + 2.38, 1, 0.34, pane, { sill: false, m: 0.05 }); for (const q of [-1, 1]) block(f, q * 0.88, 0, 0.34, 0.16, y, 3.3, trim, 'flr'); block(f, 0, 0, 2.2, 0.2, 3.3, 3.66, trim, 'flru'); block(f, 0, 0, 2.5, 0.38, 3.66, 3.82, trim, 'flrtu'); }
  chimney(s, -3.4, 0.5, 0.7, 0.7, 9.9, 11.3, brick); chimney(s, 3.4, 0.5, 0.7, 0.7, 9.9, 11.3, brick); belt(s, B, foot, 2.75, 0.06, step, 't');
}

function clapboards(k, { metal, tan: brown, step, brick, glass, red: door, sage: wall }) { // no. 27
  const s = house(k, 355.91, -356.58, -16.06, -1.8), foot = -2.8;
  const B = rect(-0.75, 0.55, 16.7, 16.1), E = edges(s, B), g = s.at(-0.75, 8.6), f = s.at(-1.4, 9.5), low = { bars: [1, 2], trim: brown, hood: 2, up: 0.3, ex: 0.42, m: 0.18, rise: 0.22 }, up = { bars: [1, 2], trim: brown, rise: 0.3, m: 0.18, hood: 1, up: 0.2 };
  s.prism(B, foot, 11.2, wall, bare); block(s, -1.4, 8.6, 5, 0.9, foot, 11.2, wall, 'flr'); eaves(s, B, 11.2, { out: 0.8, h: 0.34, rise: 1.4, inset: 4.5, gap: 1, w: 0.17, bh: 0.5, frieze: 0.8, trim: brown, roof: metal }); gable(s, -1.4, 9.5, 5.2, 11.4, 1.3, 7, { ov: 0.65, trim: brown, roof: metal, field: wall }); for (const [y, h] of [[4.95, 0.42], [8.75, 0.22]]) { belt(s, B, y, h, 0.07, brown); block(f, 0, 0, 5.1, 0.07, y, y + h, brown, 'flrtu'); }
  for (const q of [-1, 1]) { block(s.near, -0.75 + q * 8.2, 8.6, 0.3, 0.07, foot, 11.2, brown, 'flr'); block(f.near, q * 2.36, 0, 0.3, 0.07, foot, 11.2, brown, 'flr'); }
  windows(g, [-5.9, 5.1], 1.45, 1.35, 2.5, glass, low); windows(g, [-5.9, 5.1], 5.75, 1.3, 2.35, glass, up); windows(g, [-5.9, 5.1], 9.35, 1.2, 1.25, glass, { bars: [1, 2], trim: brown, m: 0.14 }); windows(f, [-0.62, 0.62], 6, 0.95, 2.1, glass, { bars: [1, 2], trim: brown, rise: 0.25, m: 0.12, sill: false }); for (const x of [-1.5, 0, 1.5]) block(f.near, x, 0, 0.24, 0.16, 5.4, 8.5, brown, 'flr'); block(f, 0, 0, 3.8, 0.34, 8.4, 8.62, brown, 'flrtu'); windows(f, [-0.7, 0.7], 9.35, 0.95, 1.3, glass, { bars: [1, 2], trim: brown, rise: 0.45, m: 0.12 });
  for (const [i, xs] of [[1, [-5.4, -1.8, 1.8, 5.4]], [3, [-5.4, -1.8, 1.8, 5.4]], [2, [-5.4, 0, 5.4]]]) for (const [y, h] of [[1.45, 2.4], [5.75, 2.2], [9.35, 1.25]]) windows(E[i][0], xs, y, 1.15, h, glass, { trim: brown, bars: [1, 2], m: 0.14, hood: y < 9 ? 1 : 0 });
  // a porch on square piers with a balcony on it, a red door
  const pier = (p, x, z, y0, y1, r, st) => { block(p, x, z - 0.2, 0.52, 0.52, y0, y0 + 1, st, 'fblrt'); block(p, x, z - 0.12, 0.38, 0.38, y0 + 1, y1 - 0.35, st, 'fblr'); block(p, x, z - 0.2, 0.54, 0.54, y1 - 0.35, y1, st, 'fblru'); };
  porch(f, { w: 4.3, d: 2.5, floor: 0.95, top: 5.05, ent: 0.72, cols: [-1.85, 1.85], r: 0.18, draw: pier, trim: brown, roof: metal, stone: metal, sw: 2.8, out: 0.36, dentils: 0.4 }); for (const q of [-1, 1]) f.near.face([[q * 1.66, 4.33, 2.3], [q * 0.7, 4.33, 2.3], [q * 1.1, 4.16, 2.3], [q * 1.45, 3.85, 2.3], [q * 1.66, 3.4, 2.3]], brown, { out: [0, 0, 1] }); for (const [a, b] of [[[-2.05, 0.1], [-2.05, 2.3]], [[-2.05, 2.3], [2.05, 2.3]], [[2.05, 2.3], [2.05, 0.1]]]) balustrade(f, a, b, 5.05, 0.75, brown); f.open(0, 0.95, 0, 1.15, 2.7, door, { m: 0.26 });
  chimney(s, -6, 0, 0.8, 1.3, 11.8, 14.4, brick); chimney(s, 4.6, 0, 0.8, 1.3, 11.8, 14.4, brick); belt(s, B, foot, 3.6, 0.08, step, 't');
}
