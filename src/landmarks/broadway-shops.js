// The shops of Elm Street (262, 272, 296 and 316) and those along Broadway's north side, from York Street to the Apple store: sweetgreen's round brick corner and lululemon beside it, Good Nature Market, the stone gable of 21
// (Junzi), the long building of 29 to 45 with its three fronts (J.Crew, 39, Urban Outfitters), the low shops at 51, Campus Customs at 57 and Apple at 65. The walls and roofs behind are the
// survey's; what faces the street is modelled after photographs of 2015 to 2025. Names are in plain lettering. Not seen in any photograph and so kept plain: the ground floor of 21, the shops
// under the three storeys at 23 to 27, who is in the white front beside 51, and the Park Street side of 316 Elm.
import { rect } from '../landmark-kit.js';
import { hood, ledge, pane, pierced, plate, slab, stuff, text } from './arts-parts.js';

export const name = 'Broadway shops';
export const cuts = [rect(-243.25, -71.5, 3.9, 4.6), rect(-223.6, -42, 1.6, 1.6), rect(-308.6, -56.75, 1, 1)]; // the front of 21, half of whose gable went to the house beside it; sweetgreen's corner, which the scan gave to another building; a chimney the scan put in the front of 296 Elm
const none = { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, bare = (wall, o = {}) => ['georgian', { wall, trim: '#d8c9ae', roof: '#77736c', roofMat: 'flat', door: 0, base: null, cornice: null, eave: 0, win: none, floorH: 3.7, ...o }];
export const styles = {
  w622912211: bare('#a05c48'), w622912210: bare('#955040', { cornice: { h: 0.2, col: '#c9c4b8' }, roof: '#b9a98a' }),
  w622912209: ['brickGothic', { wall: '#9b7455', mat: 'ashlar', trim: '#cfb68b', roof: '#6d7074', roofMat: 'slate', door: 0, base: null, eave: 0.15, win: none, floorH: 3.1 }],
  w622912208: bare('#a5604b', { trim: '#efe8da', roof: '#85888a', roofMat: 'slate', cornice: { h: 0.45, col: '#e9e0cd' }, win: { type: 'sash', w: 1.05, h: 1.5, sp: 2.1, sill: 1.4 }, floorH: 2.65, first: 3.7, eave: 0.35 }),
  w399722190: bare('#a39f97', { mat: 'panel', roof: '#6f6e6c' }), w622912207: bare('#a98864', { cornice: { h: 0.25, col: '#d9caa8' } }),
  w622912205: bare('#cdba95', { mat: 'plain', roof: '#a7a194', win: { type: 'sash', w: 0.95, h: 1.6, sp: 4.2, sill: 1 }, floorH: 3.6 }),
  w622912203: bare('#cdc7ba', { mat: 'ashlar', trim: '#cdc7ba', roof: '#c3bfb4' }),
  w141130098: bare('#9c5b46', { trim: '#efe8da', roof: '#a19b90', ground: 'storefront', win: { type: 'sash', w: 1.15, h: 1.8, sp: 2.8, sill: 0.85 }, floorH: 3.6, first: 4.2 }),
  w215319810: bare('#95553f', { trim: '#cdbfa2', win: { type: 'sash', w: 1, h: 1.9, sp: 2.4, sill: 0.8 }, floorH: 3.8, first: 4.2 }),
};

export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, OUT = [0, 0, 1], GLASS = { win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0 } }, paint = (c, o) => stuff(k, c, o), glazed = (frame, glass = '#4b565e') => stuff(k, frame, { glass, ...GLASS });
  // a front as a frame: x along it from its left end L, z out over the pavement, y from the ground
  const along = (L, R, g) => k.at(L[0], L[1], Math.atan2(L[1] - R[1], R[0] - L[0]) * 180 / Math.PI, g);
  const quad = (f, x0, x1, y0, y1, z, s, flags = F.PLAIN) => f.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  const glass = (f, x0, x1, y0, y1, z, s, cols = 1, rows = 1) => pane(f, (x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, s, { cols, rows, proud: 0.02 });
  // a shop awning from the wall at z: its slope from y1 down to y0, `reach` out, and a flap `flap` deep along its edge
  const awning = (f, x0, x1, y0, y1, z, reach, flap, s) => { const Z = z + reach, y = y0 - flap; f.face([[x0, y0, Z], [x1, y0, Z], [x1, y1, z], [x0, y1, z]], s, { out: [0, 1, 0.5] }); quad(f, x0, x1, y, y0, Z, s); f.near.face([[x0, y, Z], [x1, y, Z], [x1, y1 - 0.05, z], [x0, y1 - 0.05, z]], s, { out: [0, -1, -0.5] });
    for (const [x, t] of [[x0, -1], [x1, 1]]) f.face([[x, y, Z], [x, y0, Z], [x, y1, z]], s, { out: [t, 0, 0] }); };
  // lettering h high about the middle x, made smaller where it would be wider than `wide`. A full stop and an apostrophe are left out as gaps.
  const words = (f, str, x, y, z, h, s, wide = 99, bold = 0.16) => { const w = ([...str].reduce((a, c) => a + (c === ' ' ? 2.4 : c === 'I' || c === '1' ? 1.6 : 4) / 6 + 0.21, 0) - 0.21), H = Math.min(h, wide / w); text(f.near, str, x, y + (h - H) / 2, z, H, s, { center: true, bold }); };
  const disc = (x, y, a, b = a, n = 16) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * 2 * Math.PI; return [x + a * Math.sin(t), y + b * Math.cos(t)]; });
  const white = paint('#f0ede6'), black = paint('#2a2c2f'), cream = paint('#d8c8a6'), granite = paint('#b9b5ac'), red = paint('#b3202e'), slateInk = paint('#6b665c'), dark = glazed('#2a2c2f'), steel = glazed('#b4b8ba', '#55656c');

  // ---- 1 to 13 Broadway: brick piers with pale caps, a pale stone band over the shop windows, a hedge on the roof. Three walls: Broadway, York Street and the round corner between them
  { k.home(-225, -52); const brick = paint('#a05c48', { mat: 'brick' }), hedge = paint('#40593a'), mint = paint('#9cc6a8'), ink = paint('#29352f'), P = 0.75;
    const wall = (f, piers, bare = 0) => { const a = piers[0], b = piers.at(-1); slab(f, a, b, 3, 3.65, 0, 0.12, cream); slab(f, a, b, 3.65, 3.75, 0, 0.18, cream);
      for (const x of piers) { slab(f, x - P / 2, x + P / 2, -1.5, 6.65, 0, 0.2, brick); slab(f, x - P / 2 - 0.08, x + P / 2 + 0.08, 6.65, 6.95, -0.5, 0.78, cream); slab(f.near, x - P / 2 - 0.05, x + P / 2 + 0.05, 2.85, 3, 0, 0.27, cream); }
      piers.slice(1).forEach((x, i) => { const l = piers[i] + P / 2, r = x - P / 2; slab(f, l, r, -1.5, 0.55, 0, 0.1, granite); glass(f, l, r, 0.55, 3, 0, dark, 3); slab(f, l, r, 3.75, 6.15, -0.3, 0.42, brick); slab(f, l, r, 6.15, 6.45, -0.35, 0.55, cream); if (i >= bare) f.box((l + r) / 2, -0.75, r - l, 0.7, 6, 6.95, hedge, { plain: true }); }); };
    const b = along([-239.2, -59.28], [-226.7, -42.26], 2.1), y = along([-220.38, -41.7], [-209.36, -60.86], 2.1), p = [0.4, 5.5, 10.6, 15.7, 20.72]; wall(b, p, 2); wall(y, [0.4, 5.7, 11.05, 16.4, 21.68]);
    // lululemon: its door in the second bay
    slab(b.near, 5.95, 7.35, 0, 0.56, 0, 0.12, black); glass(b.near, 6.05, 7.25, 0.05, 2.5, 0.05, dark); slab(b.near, 5.95, 7.35, 2.5, 2.6, 0, 0.12, black); plate(b, disc(1.5, 4.95, 0.4, 0.5), 0.12, 0.08, red); words(b, 'LULULEMON', 3.55, 4.7, 0.14, 0.5, white, 2.9);
    { const g = b.at(9.9, 0.75); for (const t of [90, -90]) g.at(0, 0, t).near.face(disc(0, 4.3, 0.42).map(q => [...q, 0.04]), red, { out: OUT }); g.near.box(0, -0.3, 0.05, 0.7, 4.28, 4.33, black, { plain: true }); }
    // sweetgreen
    for (const [f, i, x] of [[b, 2, 0], [b, 3, 0], [y, 0, 0.4]]) { const q = f === b ? p : [0.4, 5.7]; awning(f, q[i] + 0.45, q[i + 1] - 0.45, 2.55, 3.2, 0.12, 1.15, 0.12, mint); } words(b, 'SWEETGREEN', 18.2, 4.7, 0.14, 0.5, ink, 3.8);
    const c = along([-226.7, -42.26], [-220.38, -41.7], 2.1), L = 6.34, bow = o => [...Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [L * t, 1.5 * 4 * t * (1 - t) + o]; }), [L, -2], [0, -2]], over = j => j > 9 ? false : null;
    c.prism(bow(0), 3.75, 6.15, brick, { plain: true, sides: over, top: false, under: false }); c.prism(bow(0.14), 3, 3.75, cream, { plain: true, sides: over }); c.prism(bow(0.1), 6.15, 6.45, cream, { plain: true, sides: over, under: false }); c.prism(bow(-0.35), 6.4, 7, hedge, { plain: true, under: false });
    for (const x of [0.1, L - 0.1]) { c.box(x, 0, 0.85, 0.7, -1.5, 6.7, brick, { plain: true, top: false }); c.box(x, 0, 1, 0.86, 6.7, 7, cream, { plain: true }); }
    glass(c, 0.5, L - 0.5, 0.1, 3, 0.1, glazed('#a9abac', '#48545a'), 5); slab(c.near, 2.1, 4.24, 0.05, 2.45, 0.1, 0.06, paint('#a9abac')); for (const q of [-1, 1]) glass(c.near, L / 2 + (q > 0 ? 0.06 : -0.98), L / 2 + (q > 0 ? 0.98 : -0.06), 0.25, 2.35, 0.17, dark);
    [...'SWEETGREEN'].forEach((ch, i) => { const x = L / 2 + (i - 4.5) * 0.42, d = 6 / L * (1 - 2 * x / L), g = c.at(x, 1.5 * 4 * (x / L) * (1 - x / L), -Math.atan(d) * 180 / Math.PI); text(g.near, ch, 0, 4.6, 0.05, 0.5, ink, { center: true, bold: 0.17 }); }); }

  // ---- 15 Broadway, Good Nature Market: two storeys of brick, red window frames, a dark red awning
  { k.home(-240, -66); const f = along([-245.08, -67.26], [-239.2, -59.28], 2.2), n = f.near, L = 9.91, brick = paint('#955040', { mat: 'brick' }), frame = paint('#a3242b'), wine = paint('#74202c'), up = glazed('#a3242b', '#56636d');
    for (const [a, b] of [[0, 0.7], [L - 0.7, L]]) slab(f, a, b, -1.5, 8.1, 0, 0.12, brick); glass(f, 0.7, L - 0.7, 0.35, 2.9, 0, dark, 5); slab(f, 0.7, L - 0.7, -1.5, 0.35, 0, 0.08, black); slab(n, 4.1, 5.8, 0, 2.5, 0, 0.06, paint('#4a3a32')); glass(n, 4.25, 5.65, 0.1, 2.4, 0.07, dark, 2);
    slab(f, 0.7, L - 0.7, 2.9, 4.15, 0, 0.14, wine); words(f, 'GOOD NATURE MARKET', L / 2, 3.62, 0.16, 0.36, white, 7.6); awning(f, 0.5, L - 0.5, 2.5, 3.5, 0.14, 1.35, 0.2, wine);
    for (const x of [2.6, L - 2.6]) { slab(f, x - 1.3, x + 1.3, 4.7, 7.1, 0, 0.08, frame); for (const q of [-1, 1]) glass(f, x + q * 0.62 - 0.52, x + q * 0.62 + 0.52, 4.85, 6.95, 0.08, up, 1, 2); slab(n, x - 1.45, x + 1.45, 4.55, 4.7, 0, 0.16, granite); }
    slab(f, 0, L, 8.1, 8.35, -0.1, 0.3, granite);
    for (const t of [90, -90]) { const g = n.at(L - 0.9, 0.95, t); g.face(disc(0, 4.6, 0.62, 0.45).map(q => [...q, 0.04]), red, { out: OUT }); words(g, 'GOOD', 0, 4.62, 0.05, 0.2, white); words(g, 'NATURE', 0, 4.36, 0.05, 0.16, white); } n.box(L - 0.9, 0.7, 0.05, 1.4, 5.08, 5.13, black, { plain: true }); }

  // ---- 21 Broadway, Junzi: a narrow house of mixed brown and tan stone, its gable to the street under a stone coping; dark windows in threes
  { k.home(-245, -71); const h = k.at(-241.02, -74.66, -54.24, 2.1), n = h.near, s = k.style(...styles.w622912209), z = 8, M = 1.14, plain = { plain: true }, roof = q => ({ flags: F.ROOF, out: [q, 1, 0] }), tan = paint('#cdb48a'), pale = paint('#d6d2c8'), w = stuff(k, '#2f3338', { glass: '#5d7080', win: { type: 'sash', w: 1, h: 2, sp: 9, sill: 1 } });
    h.wall([-1.35, z], [3.64, z], -1.5, 10.2, s, plain); h.wall([-1.35, 7.5], [-1.35, z], -1.5, [9.97, 10.22], s, plain); h.wall([3.64, z], [3.64, -1.4], -1.5, 10, s, plain); h.wall([3.64, -1.4], [1.2, -1.4], 7.9, 10, s, plain);
    h.face([[-1.35, 10.2, z], [3.64, 10.2, z], [M, 13.4, z]], s, { out: OUT }); h.face([[-1.95, 9.24, -1.4], [3.64, 10, -1.4], [M, 13.2, -1.4]], s, { out: [0, 0, -1] });
    for (const q of [-1, 1]) { const x = M + q * 2.5; h.face([[x, 9.97, z + 0.08], [M, 13.17, z + 0.08], [M, 13.45, z + 0.08], [x, 10.25, z + 0.08]], tan, { ...T, out: OUT }); h.face([[x, 10.25, z + 0.08], [M, 13.45, z + 0.08], [M, 13.17, 7.55], [x, 9.97, 7.55]], tan, { ...T, out: [q, 1, 0] }); }
    h.face([[3.64, 9.97, z + 0.08], [3.64, 10.25, z + 0.08], [3.64, 9.97, 7.55]], s, { ...T, out: [1, 0, 0] }); h.face([[M, 13.2, 7.6], [M, 13.2, -1.4], [-1.95, 9.24, -1.4], [-1.95, 9.24, 7.58]], s, roof(-1)); h.face([[M, 13.2, 7.6], [M, 13.2, -1.4], [3.68, 9.94, -1.4], [3.68, 9.94, 7.6]], s, roof(1));
    for (const [y, H, W, X] of [[4.15, 1.95, 0.95, [-1.55, 0, 1.55]], [7.2, 1.5, 0.95, [-1.55, 0, 1.55]], [10.55, 0.75, 1.15, [0]]]) for (const u of X) { slab(n, M + u - W / 2 - 0.2, M + u + W / 2 + 0.2, y - 0.22, y + H + 0.26, z, 0.05, tan); h.open(M + u, y, z, W, H, w, { m: 0.07, proud: 0.08 }); }
    slab(h, -1.3, 3.6, 2.95, 3.6, z, 0.16, pale); words(h, 'JUNZI', M, 3.12, z + 0.18, 0.32, black); slab(h, -1.3, 3.6, -1.5, 2.95, z, 0.06, paint('#3b3e42')); glass(h, -1.1, 2.1, 0.5, 2.8, z + 0.06, dark, 2); glass(h, 2.3, 3.4, 0.1, 2.8, z + 0.06, dark, 1); }

  // ---- 23 to 27: three storeys of brick with white lintels (the survey's own walls), black shopfronts below
  { k.home(-251, -76); const f = along([-256.22, -82.4], [-246.96, -69.82], 2.2), L = 15.62; slab(f, 0.1, L - 0.1, -1.5, 3.65, 0, 0.14, black); slab(f, 0, L, 3.3, 3.75, 0.1, 0.18, black); for (const [a, b, c] of [[0.5, 4.6, 3], [5, 6.2, 1], [6.6, 9.4, 2], [9.8, 11, 1], [11.4, 15.1, 3]]) glass(f, a, b, c > 1 ? 0.5 : 0.1, 2.95, 0.14, dark, c); }

  // ---- 29 to 45: one building of 2001 behind three fronts. From the left: Urban Outfitters, 37 and 39, J.Crew
  { k.home(-268, -98); const f = along([-279.48, -114.04], [-256.22, -82.4], 2.2), n = f.near, A = 13.1, B = 26.2, L = 39.27, grey = paint('#8d9092'), metal = glazed('#777c7f', '#5f747f'), brick = paint('#94674f', { mat: 'brick' }), clay = paint('#b4694d', { mat: 'brick' }), stone = paint('#e4dcca'), blue = paint('#2b4a8f'), slate = paint('#484c52'), green = glazed('#2f4a3c');
    slab(f, 0, A, -1.5, 11.9, 0, 0.4, grey); glass(f, 0.5, A - 0.6, 0.2, 3.5, 0.4, metal, 7); glass(f, 0.3, A - 0.3, 5, 11.2, 0.4, metal, 7, 3); slab(n, 0.2, A - 0.2, 3.55, 4.95, 0.4, 0.12, paint('#a6a8a7')); words(f, 'URBAN OUTFITTERS', A / 2, 4, 0.54, 0.5, white, 8); for (const x of [0.15, A - 0.15]) slab(f, x - 0.15, x + 0.15, -1.5, 12.1, 0.4, 0.2, slate);
    { const w = along([-271.22, -120.62], [-279.48, -114.04], 2.2); slab(w, 0, 10.56, 4, 11.8, 0, 0.05, paint('#aeb0ae')); } // its end wall, over the low shops
    slab(f, A, B, -1.5, 11.8, 0, 0.35, brick); slab(f, A, B, 4.35, 4.8, 0.35, 0.18, stone); slab(f, A + 0.3, B - 0.3, 9.35, 10.2, 0.35, 0.3, stone); slab(n, A + 0.2, B - 0.2, 10.2, 10.35, 0.35, 0.42, stone);
    for (let i = 0; i < 5; i++) { const x = A + 0.85 + i * 2.85; slab(f, x - 0.24, x + 0.24, 5, 9.1, 0.35, 0.2, stone); slab(n, x - 0.36, x + 0.36, 9.05, 9.35, 0.35, 0.28, stone); if (i < 4) { slab(f, x + 0.65, x + 2.2, 5.2, 9.1, 0.35, 0.08, stone); glass(f, x + 0.8, x + 2.05, 5.4, 8.9, 0.43, dark, 1, 2); } }
    for (const [a, b, s] of [[A + 0.8, A + 6, green], [A + 7.1, B - 0.8, dark]]) { slab(f, a - 0.35, b + 0.35, -1.5, 4.1, 0.35, 0.1, stone); glass(f, a, b, 0.25, 3.8, 0.45, s, 4); } awning(f, A + 0.75, A + 6.05, 2.75, 3.95, 0.45, 1.2, 0.2, blue); words(f, 'PAPER SOURCE', A + 9.7, 4.42, 0.54, 0.3, black, 4.5);
    const X = [B + 2.25, B + 6.53, B + 10.82]; pierced(f, B, L, -1.5, 11.8, 0.5, clay, X.map(x => ({ x, w: 3.7, sill: -1.5, spring: 2.75, rise: 1.85 })), { depth: 0.45, trim: slate, n: 10 }); quad(f, L - 0.001, L, -1.5, 11.8, 0.5, clay); f.face([[L, -1.5, 0], [L, -1.5, 0.5], [L, 11.8, 0.5], [L, 11.8, 0]], clay, { out: [1, 0, 0] });
    for (const x of X) { glass(f, x - 1.9, x + 1.9, 0.1, 4.7, 0.05, dark, 3, 2); hood(f, x, 2.75, 0.5, 1.83, 2.08, 0.08, slate, { n: 12, sides: 'out' }); slab(n, x - 1.85, x + 1.85, 2.65, 2.85, 0.07, 0.12, slate); }
    for (const y of [5.2, 6.2]) slab(f, B, L, y, y + 0.18, 0.5, 0.14, slate); words(f, 'J CREW', X[1], 5.52, 0.52, 0.5, black); n.box(X[1] - 0.99, 0.53, 0.08, 0.02, 5.52, 5.6, black, { plain: true });
    for (const x of X) { slab(f, x - 0.85, x + 0.85, 6.7, 9.3, 0.5, 0.1, slate); glass(f, x - 0.58, x + 0.58, 6.95, 9.1, 0.6, dark, 2, 2); } plate(f, [[X[1] - 1.1, 9.35], [X[1] + 1.1, 9.35], [X[1], 10.05]], 0.5, 0.22, slate); for (const x of [B + 4.39, B + 8.68]) { const a = Array.from({ length: 7 }, (_, i) => [x + 0.28 * Math.cos(i / 6 * Math.PI), 8.2 + 0.28 * Math.sin(i / 6 * Math.PI)]); n.face([[x - 0.28, 7.1], [x + 0.28, 7.1], ...a].map(p => [...p, 0.51]), slate, { out: OUT }); }
    slab(f, B, L, 11.75, 12.05, -0.2, 0.85, clay); slab(f, A, B, 11.75, 12, -0.2, 0.65, stone); }

  // ---- 51: a low front of tan brick, its name stone over a row of blocks; beside it a plain white front with an awning
  { k.home(-284, -122); const f = along([-289.9, -129.28], [-281.34, -117.66], 2.4), n = f.near, M = 9.3, brick = paint('#a98864', { mat: 'brick' }), pale = paint('#d9caa8'), panel = paint('#e5e6e6'), navy = paint('#33475f'), pink = paint('#d9a9c4');
    slab(f, 0, M, -1.5, 6.2, 0, 0.1, brick); slab(f, 0, M, 5.45, 5.6, 0.1, 0.32, pale); for (let i = 0; i < 24; i++) slab(n, 0.12 + i * 0.385, 0.32 + i * 0.385, 5.25, 5.45, 0.1, 0.24, pale); for (const [a, b, y] of [[0, 0.8, 6.55], [2.7, 6.6, 7.2], [M - 0.8, M, 6.55]]) { f.box((a + b) / 2, -0.05, b - a, 0.34, 6, y, brick, { plain: true }); f.box((a + b) / 2, -0.05, b - a + 0.1, 0.44, y, y + 0.12, pale, { plain: true }); }
    slab(n, 3.3, 6, 6.35, 7, 0.12, 0.05, pale); glass(f, 0.85, M - 0.85, 0.15, 3.95, 0.1, steel, 6, 2); slab(n, 4.55, 6.45, 0.05, 2.6, 0.1, 0.09, paint('#b4b8ba')); for (const x of [4.65, 5.55]) glass(n, x, x + 0.8, 0.2, 2.45, 0.19, dark);
    ledge(f, 0.9, 5.1, 4.15, 4.95, 0.1, 0.55, white); quad(n, 0.9, 5.1, 4.15, 4.2, 0.655, pink); words(f, 'BOBBI S', 3, 4.3, 0.67, 0.5, black, 3.6, 0.24); quad(n, 4.03, 4.12, 4.62, 4.82, 0.67, black);
    slab(f, M, 18.35, -1.5, 5.4, 0, 0.85, panel); glass(f, M + 1.3, 17.2, 0.3, 3.1, 0.85, steel, 5); slab(n, M + 1.2, 17.3, 0, 0.3, 0.85, 0.06, panel); awning(f, M + 1.1, 17.4, 2.75, 3.5, 0.85, 0.95, 0.2, navy); for (const y of [1.8, 3.6]) for (const [a, b] of [[M, M + 1.1], [17.4, 18.35]]) quad(n, a, b, y, y + 0.02, 0.853, granite); }

  // ---- 57, Campus Customs: three storeys of red brick under a curved top, a black shopfront; its other walls are painted
  { k.home(-292, -138); const f = along([-297.76, -141.46], [-290.48, -131.54], 2.2), n = f.near, L = 12.3, m = L / 2, brick = paint('#a55a44', { mat: 'brick' }), trim = paint('#8a4636'), sash = stuff(k, '#3a3533', { glass: '#59646c', win: { type: 'sash', w: 1, h: 2, sp: 9, sill: 1 } }), arch = stuff(k, '#3a3533', { glass: '#59646c', win: { type: 'arched', w: 1, h: 2, sp: 9, sill: 1 } });
    slab(f, 0, L, -1.5, 11.7, 0, 0.2, brick); const curve = [[0, 11.7], [L, 11.7], [L, 12], [L - 2.2, 12.05], ...Array.from({ length: 9 }, (_, i) => { const t = 1 - i / 8 * 2; return [m + t * 3.6, 12.15 + 1.15 * Math.cos(t * Math.PI / 2)]; }), [2.2, 12.05], [0, 12]];
    f.face(curve.map(p => [...p, 0.2]), brick, { out: OUT }); f.face(curve.map(p => [...p, -0.2]), brick, { out: [0, 0, -1] }); for (let i = 2; i + 1 < curve.length; i++) { const [a, b] = [curve[i], curve[i + 1]]; f.face([[...a, 0.32], [...b, 0.32], [...b, -0.25], [...a, -0.25]], trim, { ...T, out: [0, 1, 0] }); f.face([[...a, 0.32], [...b, 0.32], [b[0], b[1] - 0.22, 0.32], [a[0], a[1] - 0.22, 0.32]], trim, { ...T, out: OUT }); }
    for (const x of [0.35, L - 0.35]) slab(f, x - 0.35, x + 0.35, 3.9, 12.3, 0.2, 0.14, trim); for (const y of [4.95, 8.15]) for (let i = 0; i < 4; i++) { const x = m + (i - 1.5) * 2.75; f.open(x, y, 0.2, 1.15, 1.95, sash, { m: 0.08, proud: 0.05 }); slab(n, x - 0.8, x + 0.8, y - 0.25, y - 0.08, 0.2, 0.12, granite); slab(n, x - 0.8, x + 0.8, y + 2.05, y + 2.3, 0.2, 0.06, trim); }
    f.open(m, 11.15, 0.2, 2.7, 1, arch, { rise: 0.75, m: 0.12 }); slab(f, 0.1, L - 0.1, -1.5, 3.1, 0.2, 0.2, black); slab(f, 0, L, 3.1, 3.85, 0.2, 0.45, black); slab(n, -0.05, L + 0.05, 3.85, 3.97, 0.2, 0.6, black); for (const [a, b, c] of [[0.5, 4.7, 3], [5.1, 7.2, 2], [7.6, 11.8, 3]]) glass(f, a, b, c > 2 ? 0.5 : 0.1, 2.95, 0.4, dark, c); words(f, 'CAMPUS CUSTOMS', m, 3.27, 0.67, 0.42, white, 7); }

  // ---- 65, Apple: a flat frame of pale limestone round one wide wall of glass, set back; the lit ceiling and the wooden tables behind it
  { k.home(-304, -149); const f = along([-309.86, -156.08], [-299, -141.32], 2.2), n = f.near, L = 18.32, lime = paint('#cdc7ba', { mat: 'ashlar' }), inner = paint('#a8a7a3'), clear = stuff(k, '#5d6163', { glass: '#6d7476' }), lit = paint('#f4f3ee'), wood = paint('#c79a62'), joint = paint('#4d5254'), a = 1.55, b = L - 1.55, top = 4.55, Z = 0.12;
    slab(f, 0, a, -1.5, 6.05, 0, 0.65, lime); slab(f, b, L, -1.5, 6.05, 0, 0.65, lime); ledge(f, a, b, top, 6.05, 0, 0.65, lime); f.box(L / 2, 0.1, L, 1.1, 6.05, 6.1, lime, { plain: true }); slab(f, a, b, -1.5, 0.04, 0, 0.65, granite);
    quad(f, a, b, 0.04, top, 0.02, paint('#777a7a')); quad(f, a + 1.9, b - 1.9, 0.9, 3.25, 0.03, paint('#93938f')); quad(f, a, b, 0.04, 0.6, 0.03, paint('#a3a29d')); // the room: walls, the back wall, the floor
    for (const [y, h, w, s] of [[4.1, 0.16, 1.5, 3.3], [3.75, 0.12, 1.25, 2.75], [3.48, 0.08, 1.05, 2.3]]) for (const i of [-1.5, -0.5, 0.5, 1.5]) quad(n, L / 2 + i * s - w / 2, L / 2 + i * s + w / 2, y, y + h, 0.04, lit, F.PLAIN | F.GLOW);
    for (const i of [-2, -1, 1, 2]) { const x = L / 2 + i * 2.45; quad(n, x - 0.95, x + 0.95, 0.98, 1.08, 0.05, wood); for (const t of [-0.85, 0.78]) quad(n, x + t, x + t + 0.07, 0.3, 0.98, 0.05, wood); }
    for (const t of [-1, 1]) quad(f, L / 2 + t * (L / 2 - a) - (t > 0 ? 0.45 : 0), L / 2 + t * (L / 2 - a) + (t > 0 ? 0 : 0.45), 0.04, top, 0.045, inner);
    for (const x of [4.2, 6.65, 11.8, 14.2]) quad(f, x - 0.025, x + 0.025, 0.04, top, Z, joint); quad(n, 6.65, 11.8, 2.95, 2.98, Z, joint); for (const x of [L / 2 - 0.12, L / 2 + 0.09]) n.box(x, 0.3, 0.035, 0.035, 0.75, 2.1, lit, T); quad(n, L / 2 - 0.01, L / 2 + 0.01, 0.04, 2.95, Z, joint);
    words(f, 'APPLE', L / 2, 3.03, 0.2, 0.4, lit, 2.4); } // its name in plain lettering: the apple itself is a drawing not cleared for the public repository

  // ---- 272 Elm, of 2018: two storeys of glass in pale metal under a cream cornice, four of brick, a grey one on top; its two ends stand a little forward. 2nd STREET is at the York Street end
  { k.home(-285, -46); const f = along([-269, -35.6], [-301.3, -52], 2.2), n = f.near, brick = paint('#a2674f', { mat: 'brick' }), metal = paint('#b9bcc9'), bays = glazed('#b9bcc9', '#5d7480'), top = paint('#8f959a'), win = glazed('#3a3d42', '#4d5a66'), pine = paint('#1f4a3a'), rose = paint('#d23a50');
    for (const [a, b, z, c] of [[-5.36, 0, 0.92, 1], [0, 36.2, 0, 6], [36.2, 40.6, 0.92, 1]]) { const w = (b - a) / c; slab(f, a, b, 7.6, 18.6, z, 0.25, brick); slab(f, a, b, 18.6, 18.9, z - 0.1, 0.45, cream); slab(f, a, b, 7.05, 7.6, z, 0.5, cream); slab(f, a, b, -1.5, 0.45, z, 0.3, granite); slab(f, a, b, 0.45, 7.05, z, 0.12, metal); if (c > 1) slab(f, a, b, 18.9, 21.5, z, 0.06, top);
      for (let i = 0; i < c; i++) { const l = a + i * w, r = l + w; for (const [y0, y1, rows] of [[0.5, 3.1, 1], [4, 6.95, 3]]) glass(f, l + 0.3, r - 0.3, y0, y1, z + 0.12, bays, 3, rows); slab(n, l - (i ? 0.2 : 0), l + 0.2, 0.45, 7.05, z + 0.12, 0.12, metal);
        for (const u of [0.27, 0.73]) for (let j = 0; j < 4; j++) { const x = l + u * w, y = 8.5 + j * 2.6; glass(f, x - 0.72, x + 0.72, y, y + 1.6, z + 0.25, win, 2); slab(n, x - 0.85, x + 0.85, y - 0.16, y, z + 0.25, 0.08, cream); } } }
    for (const [i, s, str, ink] of [[1, white, '2ND STREET', rose], [4, pine, 'WONDER', white]]) { const x = (i + 0.5) * 36.2 / 6; slab(f, x - 2.75, x + 2.75, 3.15, 3.95, 0.12, 0.16, s); words(f, str, x, 3.32, 0.3, 0.46, ink, 4); slab(n, x - 0.95, x + 0.95, 0.05, 2.6, 0.3, 0.05, metal); for (const q of [-0.88, 0.04]) glass(n, x + q, x + q + 0.84, 0.15, 2.5, 0.36, dark); } }

  // ---- 262 Elm, J. Press since 2025, TYCO before (seen in 2018 only): three storeys of red brick with white sash windows and a white cornice; dark shop windows between brick piers
  { k.home(-255, -31); const f = along([-247.7, -27.2], [-261.7, -34.3], 2.2), n = f.near, L = 15.7, brick = paint('#94503f', { mat: 'brick' }), sash = stuff(k, '#f0ede6', { glass: '#59646c', win: { type: 'sash', w: 1, h: 2, sp: 9, sill: 1 } });
    slab(f, 0, L, 3, 9.9, 0, 0.3, brick); slab(f, 0, L, 9.9, 10.15, 0, 0.5, white); slab(f, 0, L, 10.15, 10.4, 0, 0.7, white); quad(f, 0, L, -1.5, 3, 0.1, black);
    for (let i = 0; i < 5; i++) { const x = 0.35 + i * 3.75; slab(f, x - 0.35, x + 0.35, -1.5, 3, 0, 0.3, brick); if (i < 4) glass(f, x + 0.35, x + 3.4, 0.45, 2.85, 0.1, dark, 3); }
    for (const y of [4.75, 7.45]) for (let i = 0; i < 7; i++) { const x = L / 2 + (i - 3) * 2.15; f.open(x, y, 0.3, 0.95, 1.55, sash, { m: 0.09, proud: 0.05 }); slab(n, x - 0.65, x + 0.65, y + 1.62, y + 1.84, 0.3, 0.06, white); slab(n, x - 0.62, x + 0.62, y - 0.2, y - 0.07, 0.3, 0.1, white); }
    words(f, 'J PRESS', L / 2, 3.4, 0.32, 0.6, white, 4.5); }

  // ---- 296 Elm, a car showroom of 1916, TYCO since 2021: tan brick, a wide bay between two narrow ones, maroon window frames, a row of little blind arches under
  // the cornice, a curved gable. After a photograph of the years before TYCO (Trailblazer's); TYCO's own sign has not been seen and is plain lettering
  { k.home(-310, -58); const f = along([-304.8, -54.8], [-315.85, -60.5], 2.1), n = f.near, L = 12.4, m = L / 2, brick = paint('#a08a66', { mat: 'brick' }), ochre = paint('#b8935a'), shade = paint('#7d6a4c'), maroon = paint('#6e2a30'), win = glazed('#6e2a30', '#59646c'), W = [[1.35, 0.62], ...[-2, -1, 0, 1, 2].map(i => [m + i * 1.2, 0.56]), [L - 1.35, 0.62]];
    slab(f, 0, L, -1.5, 14, -0.9, 1.1, brick); slab(f, 0, L, -1.5, 0.45, 0.2, 0.08, granite); for (const [y, h, d] of [[3.85, 0.16, 0.14], [5.05, 0.22, 0.16], [13, 0.2, 0.22], [13.2, 0.25, 0.42]]) slab(f, 0, L, y, y + h, 0.2, d, ochre);
    for (const x of [0.28, 2.55, L - 2.55, L - 0.28]) { slab(f, x - 0.2, x + 0.2, 5.27, 13, 0.2, 0.14, brick); slab(n, x - 0.28, x + 0.28, 12.7, 13, 0.2, 0.2, ochre); f.box(x, 0.1, 0.42, 0.42, 13.45, 14.25, brick, { plain: true, roof: ochre }); n.ball(x, 0.1, 14.42, 0.17, ochre, { n: 8, m: 5 }); }
    for (let i = 0; i < 32; i++) slab(n, 0.2 + i * (L - 0.5) / 31, 0.32 + i * (L - 0.5) / 31, 12.86, 13.2, 0.2, 0.3, ochre); // the brackets
    for (const [a, b, c] of [[0.65, 2.2, 4], [2.95, L - 2.95, 16], [L - 2.2, L - 0.65, 4]]) for (let i = 0; i < c; i++) { const w = (b - a) / c, x = a + (i + 0.5) * w; n.open(x, 12.05, 0.2, w * 0.62, 0.62, shade, { rise: w * 0.31, m: 0, proud: 0.015 }); }
    for (const y of [5.4, 9.2]) { slab(n, m - 3.15, m + 3.15, y - 0.12, y + 2.5, 0.2, 0.05, maroon); for (const [x, r] of W) { if (r > 0.6) slab(n, x - r - 0.1, x + r + 0.1, y - 0.12, y + 2.5, 0.2, 0.05, maroon); // sashes: small panes in the top light only
        glass(n, x - r + 0.05, x + r - 0.05, y, y + 1.78, 0.25, win, 1, 2); glass(n, x - r + 0.05, x + r - 0.05, y + 1.86, y + 2.4, 0.25, win, 4); } }
    for (const [x, c] of [[1.35, 1], [m, 9], [L - 1.35, 1]]) for (let i = 0; i < c; i++) { const X = x + (i - (c - 1) / 2) * 0.55; n.face([[X - 0.24, 8.45, 0.215], [X, 8.27, 0.215], [X + 0.24, 8.45, 0.215], [X, 8.63, 0.215]], shade, { out: OUT }); } // diamonds of darker brick
    for (const x of [1.35, L - 1.35]) { slab(n, x - 0.85, x + 0.85, -0.2, 3.15, 0.2, 0.07, maroon); for (const q of [-1, 1]) glass(n, x + q * 0.38 - 0.28, x + q * 0.38 + 0.28, 0.35, 2.4, 0.27, win); glass(n, x - 0.68, x + 0.68, 2.6, 3.02, 0.27, win, 3); slab(f, x - 1.1, x + 1.1, 3.3, 3.55, 0.2, 0.3, ochre); }
    glass(f, m - 3.2, m + 3.2, 0.45, 3.05, 0.2, dark, 3); words(f, 'TYCO', m, 3.2, 0.22, 0.6, white, 3, 0.2);
    { const R = Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1; return [m + 2 * t, 14.45 + 0.72 * Math.sqrt(1 - t * t * 0.96)]; }), P = [[m - 2.6, 13.4], [m - 2.6, 14.45], ...R, [m + 2.6, 14.45], [m + 2.6, 13.4]]; for (const [z, o] of [[0.26, 1], [-0.2, -1]]) f.face((o > 0 ? P : P.toReversed()).map(p => [...p, z]), brick, { out: [0, 0, o] });
      for (let i = 1; i + 2 < P.length; i++) f.face([[...P[i], 0.32], [...P[i + 1], 0.32], [...P[i + 1], -0.26], [...P[i], -0.26]], ochre, { flags: F.TRIM, out: [0, 1, 0] }); } words(f, '1916', m, 14.4, 0.27, 0.4, slateInk, 1.9); }

  // ---- 316 to 320 Elm, a corner house of 1878: four storeys of brick, white lintels and cornice, a dark red fire escape; two shopfronts in pale grey wood with white panels and dark red
  // brackets, and the door to the flats between them. After photographs of Ivy Noodle and Bulldog Burrito there, of Tomatillo (2012) and of Nice Day (2024). The front on Park Street is not in any
  { k.home(-356, -76); const wood = paint('#b3afa3'), stone = paint('#e3ded1'), wine = paint('#6b2529'), brick = paint('#95453a', { mat: 'brick' }), sash = stuff(k, '#eeeae1', { glass: '#59646c', win: { type: 'sash', w: 1, h: 2, sp: 9, sill: 1 } }), pale = glazed('#b3afa3');
    for (const [A, B, L, c, shops] of [[[-349.6, -74.9], [-362.6, -81.5], 14.58, 4, true], [[-362.6, -81.5], [-369.7, -67.3], 15.88, 4, false]]) { const f = along(A, B, 1.7), n = f.near;
      slab(f, 0, L, 15.5, 16.3, 0, 0.35, stone); slab(f, 0, L, 16.3, 16.6, 0, 0.75, stone); for (let i = 0; i <= c * 3; i++) { const x = 0.2 + i * (L - 0.4) / (c * 3); slab(n, x - 0.11, x + 0.11, 15.6, 16.3, 0.35, 0.3, stone); }
      if (!shops) continue; const m = L / 2; slab(f, 0, L, 4.4, 15.5, 0, 0.14, brick);
      for (const y of [5.1, 8.75, 12.3]) for (const [x, w] of [[1.9, 1.05], [4.7, 1.05], [m - 0.48, 0.62], [m + 0.48, 0.62], [L - 4.7, 1.05], [L - 1.9, 1.05]]) { f.open(x, y, 0.14, w, 2.1, sash, { m: 0.08, proud: 0.04 }); if (x === m + 0.48) continue; const [a, b] = w < 1 ? [m - 0.95, m + 0.95] : [x - 0.68, x + 0.68]; slab(n, a, b, y + 2.18, y + 2.52, 0.14, 0.07, stone); slab(n, a, b, y - 0.24, y - 0.08, 0.14, 0.1, stone); }
      for (const y of [8.45, 12]) { const Z = 0.14, D = 0.95, a = m - 1.7, b = m + 1.7; n.box(m, Z + D / 2, b - a, D, y - 0.05, y, wine, { plain: true }); for (const h of [0.45, 0.95]) { n.box(m, Z + D, b - a, 0.05, y + h, y + h + 0.05, wine, { plain: true }); for (const x of [a, b]) n.box(x, Z + D / 2, 0.05, D, y + h, y + h + 0.05, wine, { plain: true }); } for (let i = 0; i <= 8; i++) n.box(a + i * (b - a) / 8, Z + D, 0.04, 0.04, y, y + 1, wine, { plain: true }); }
      for (const [x0, y0, x1, y1] of [[m - 1.2, 8.45, m + 1.2, 12], [m - 3.9, 4.75, m - 1.3, 8.45]]) for (const z of [0.45, 0.95]) n.face([[x0, y0, z], [x1, y1, z], [x1, y1 + 0.22, z], [x0, y0 + 0.22, z]], wine, { out: OUT }); // its stairs, seen as two strings
      slab(f, 0, L, 2.95, 4.1, 0, 0.16, wood); slab(f, 0, L, 4.1, 4.4, 0, 0.62, wood);
      const X = 5.75; for (const [x0, name, wide] of [[0, 'NICE DAY CHINESE', 4], [L - X, 'TOMATILLO', 3.4]]) { const x1 = x0 + X, o = x0 + 0.72, e = (X - 1.44) / 5;
        for (const x of [x0 + 0.36, x1 - 0.36]) { slab(f, x - 0.36, x + 0.36, -1.5, 3.05, 0, 0.3, wood); slab(n, x - 0.4, x + 0.4, -0.2, 0.6, 0, 0.36, wood); slab(n, x - 0.2, x + 0.2, 0.8, 2.6, 0.3, 0.015, white); for (let i = 0; i < 4; i++) n.ball(x - 0.22 + i * 0.147, 0.31, 2.82, 0.045, wine, { n: 6, m: 4 }); for (const q of [-0.17, 0.17]) { slab(n, x + q - 0.1, x + q + 0.1, 3.12, 4.1, 0.16, 0.22, wine); slab(n, x + q - 0.1, x + q + 0.1, 3.65, 4.1, 0.38, 0.18, wine); } }
        slab(f, o, x1 - 0.72, -1.5, 0.62, 0, 0.12, wood); for (const i of [0, 3]) slab(n, o + i * e + 0.12, o + (i + 2) * e - 0.12, 0.16, 0.5, 0.12, 0.015, white);
        for (let i = 0; i < 5; i++) { const a = o + i * e; glass(f, a, a + e, i === 2 ? 0.05 : 0.62, 2.3, i === 2 ? 0.13 : 0.06, i === 2 ? glazed('#e9e6de') : pale); glass(f, a, a + e, 2.38, 2.95, 0.06, pale); } words(f, name, (x0 + x1) / 2, 3.36, 0.17, 0.4, red, wide); }
      slab(f, X, L - X, -1.5, 2.95, 0, 0.12, wood); slab(n, m - 0.55, m + 0.55, 0, 2.15, 0.12, 0.05, white); } } // the flats' door
}
