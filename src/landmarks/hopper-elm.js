// Grace Hopper College's front on Elm Street (used by trumbull-je-hopper.js), after the owner's five pictures of June 2025: the gate tower,
// the gable of tall windows east of it, the gable with the great bay west of it, the long hall and the door at the west end.
// All in the college's own frame H: +x towards College Street, +z over Elm Street. The tower's top is in none of the pictures and stays as it was.
import { ngon } from '../landmark-kit.js';
import { block, copper, downpipe, gardenWall, gateway, iron, lamp, onLand, oriel, shield } from './college-parts.js';

// stone: the street's sandstone; end: the coped gable of trumbull-je-hopper.js
export function hopperElm(H, k, { stone, end }) {
  const { F } = k, S = (wall, o = {}, win = { type: 'none' }) => k.style('gothic', { wall, mat: 'plain', trim: wall, roof: wall, roofMat: 'flat', base: null, crenel: 0, cornice: null, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, ...win } });
  const lime = S('#c9c1b1'), cap = S('#aba28f'), glass = S('#c9c1b1', { glass: '#3c4651' }, { type: 'ribbon' }), oak = S('#c9c1b1', { doorCol: '#9a6236' }, { type: 'door' }), dark = S('#40433f'), black = iron(k);
  const navy = S('#26386b'), blue = S('#3f63d8'), soil = S('#6d5a45'), leaf = S('#5f7f42'), leaf2 = S('#6d8a48'), bark = S('#6b5d50'), bare = { w: 0, lan: 0, slit: 0 };

  // n narrow lights side by side with cusped heads, in one limestone frame, in one or two tiers; (x, y): the middle of their foot
  const lights = (f, x, y, z, n, w, h, { tiers = 1, gap = 0.11, rise = 0.17, pad = 0.17 } = {}) => {
    const W = n * w + (n - 1) * gap, t = (h - (tiers - 1) * 0.16) / tiers; block(f, x, z + 0.04, W + 2 * pad, 0.08, y - pad, y + h + pad, lime, 'flrtu');
    for (let j = 0; j < tiers; j++) for (let i = 0; i < n; i++) f.open(x + (i - (n - 1) / 2) * (w + gap), y + j * (t + 0.16), z + 0.08, w + 0.05, t, glass, { rise, m: 0, proud: 0.015 });
  };
  const disc = (f, x, y, z, r) => { const c = (R, n, q) => ngon(0, 0, R, n).map(p => [x + p[0], y + p[1], z + q]), o = { flags: F.TRIM, out: [0, 0, 1] }; f.face(c(r, 12, 0.02), cap, o); f.face(c(r * 0.72, 4, 0.035), lime, o); }; // a carved round panel
  // a canted limestone bay: n lights in front and one on either side; rows: [sill, height, tiers]
  const canted = (f, x, z, w, d, c, y0, y1, foot, n, lw, rows) => {
    oriel(f, x, z, w, d, y0, y1, [], lime, glass, { c, foot }); const turn = Math.atan2(d, c) * 180 / Math.PI, side = Math.min(lw, Math.hypot(c, d) - 0.36);
    for (const [y, h, tiers] of rows) { lights(f, x, y, z + d, n, lw, h, { tiers, pad: 0.06 }); for (const t of [-1, 1]) lights(f.at(x + t * (w - c) / 2, z + d / 2, t * turn), 0, y, 0, 1, side, h, { tiers, pad: 0.06 }); }
  };
  // what crowns a bay: a wall round its three sides, pierced by dark slots, with battlements when merlon > 0
  const crown = (f, x, z, w, d, c, y0, y1, merlon, slots) => {
    const n = f.near, L = Math.hypot(c, d), turn = Math.atan2(d, c) * 180 / Math.PI; for (const [g, l, m] of [[f.at(x, z + d), w - 2 * c, slots], ...[-1, 1].map(t => [f.at(x + t * (w - c) / 2, z + d / 2, t * turn), L, Math.max(1, Math.round(slots * L / (w - 2 * c)))])]) {
      block(g, 0, -0.06, l + 0.08, 0.2, y0, y1, lime, 'fbt'); const q = g.near, s = l / m; for (let i = 0; i < m; i++) { const u = (i + 0.5) * s - l / 2; block(q, u, 0.045, s * 0.42, 0.02, y0 + 0.2, y1 - 0.16, dark, 'f'); if (merlon && !(i % 2)) block(g, u, -0.06, s * 0.9, 0.2, y1, y1 + merlon, lime, 'fblrt'); } }
  };
  const butt = (f, x, z, w, steps) => f.buttress(x, z, -1.5, steps.at(-1)[0], w, steps[0][1], stone, { steps }), string = (f, x0, x1, z, y, h = 0.18) => block(f.near, (x0 + x1) / 2, z + 0.07, x1 - x0, 0.14, y, y + h, cap, 'fltru');

  // ---- the gate tower
  { const t = H.at(12.55, 31.09), n = t.near, c = -0.19, z = 0.325; block(t, 0, 0.15, 9.3, 0.35, 4.3, 16.8, stone, 'flr'); t.arches([c - 4.46, z], [c + 4.46, z], -1.5, 4.3, stone, { w: 2.66, spring: 3.64, rise: 0.94, depth: 0.35, back: false, trim: lime });
    // the arch in its square frame; the iron leaves stand open, so that one can walk in; the grille in the arch's head is fixed
    const q = gateway(t, c, z, 0, lime, { W: 4.3, H: 3.95, orders: 2, dep: 0.2, step: 0.24, arms: 0, gates: true }), m = q.near; for (const e of [-1, 1]) disc(m, e * 1.72, 3.3, 0.4, 0.26);
    block(m, -1.17, -0.62, 0.05, 0.5, 1.3, 1.85, navy, 'r'); block(m, 2.42, 0.03, 0.5, 0.06, 1.55, 2.3, navy, 'flrtu');
    // six round panels in a battlemented parapet, six lights over it with a carved lozenge between
    block(t, c, z + 0.3, 5.3, 0.6, 3.72, 4.72, lime, 'flrt'); block(n, c, z + 0.33, 5.4, 0.7, 3.72, 3.86, lime, 'flrtu'); block(n, c, z + 0.31, 5.36, 0.66, 4.62, 4.74, lime, 'flrtu');
    for (let i = 0; i < 6; i++) disc(n, c + (i - 2.5) * 0.84, 4.24, z + 0.6, 0.31); for (let i = 0; i < 7; i++) block(t, c + (i - 3) * 0.84, z + 0.48, 0.46, 0.24, 4.72, 5.12, lime, 'fblrt');
    for (const e of [-1, 1]) lights(t, c + e * 1.3, 5.05, z, 3, 0.42, 1.1, { rise: 0.28 }); block(t, c, z + 0.06, 0.9, 0.12, 4.9, 6.32, lime, 'flrt'); n.face([[0, 5.15], [0.34, 5.66], [0, 6.17], [-0.34, 5.66]].map(p => [c + p[0], p[1], z + 0.16]), cap, { flags: F.TRIM, out: [0, 0, 1] }); string(t, c - 2.4, c + 2.4, z, 6.34, 0.14);
    // the oriel
    canted(t, c, z, 3.7, 1.05, 0.75, 7.3, 13.1, 0, 4, 0.44, [[8.3, 1.55], [11, 1.65]]); crown(t, c, z, 3.8, 1.1, 0.78, 7.3, 8, 0, 6); crown(t, c, z, 3.8, 1.1, 0.78, 13.1, 13.8, 0.32, 5); for (let i = 0; i < 4; i++) block(n, c + (i - 1.5) * 0.55, z + 1.08, 0.36, 0.02, 10.1, 10.8, cap, 'f');
    { const R = (u, v) => [[-1.85, 0], [-1.1, 1.05], [1.1, 1.05], [1.85, 0]].map(([p, q]) => [c + p * u, z + q * v]); for (const [a, b, y0, y1] of [[0.9, 0.82, 7.05, 7.3], [0.74, 0.55, 6.78, 7.05]]) { t.prism(R(a, b), y0, y1, lime, { plain: true, top: false, under: false }); t.face(R(a, b).map(p => [p[0], y0, p[1]]), lime, { out: [0, -1, 0] }); } t.face([[1.85 + c, 7.3, z], [c - 1.85, 7.3, z], [c - 1.1, 7.3, z + 1.05], [c + 1.1, 7.3, z + 1.05]], lime, { out: [0, -1, 0] }); } // its stepped foot
    lights(t, c, 14.4, z, 4, 0.4, 0.95); lights(t, -3.75, 10.4, z, 1, 0.45, 1.25); downpipe(t, c - 2.15, z, 5.15, 12.7); downpipe(t, -4.55, z, -0.3, 9);
    // gabled buttresses beside the arch, and the tower's own at its corners
    for (const e of [-1, 1]) { const x = c + e * 3.25, w = 1.1, y = 6.4, d = z + 0.75; block(t, x, z + 0.4, w, 0.8, -1.5, 5.4, stone, 'flr'); block(t, x, z + 0.35, w - 0.06, 0.7, 5.4, y, stone, 'flr'); block(n, x, z + 0.42, w + 0.1, 0.86, 5.3, 5.48, cap, 'flrt'); block(n, x, z + 0.44, w + 0.16, 0.92, -1.5, 0.45, stone, 'flr'); block(n, x, z + 0.44, w + 0.2, 0.96, 0.45, 0.6, cap, 'flrt');
      t.face([[x - w / 2, y, d - 0.05], [x + w / 2, y, d - 0.05], [x, 7.7, d - 0.05]], stone, { out: [0, 0, 1] }); for (const u of [-1, 1]) { t.face([[x + u * (w / 2 + 0.08), y - 0.1, d + 0.04], [x, 7.85, d + 0.04], [x, 7.85, z], [x + u * (w / 2 + 0.08), y - 0.1, z]], cap, { flags: F.TRIM, out: [u, 1, 0] }); n.face([[x + u * (w / 2 + 0.08), y - 0.1, d + 0.04], [x, 7.85, d + 0.04], [x, 7.55, d + 0.04], [x + u * (w / 2 - 0.1), y - 0.1, d + 0.04]], cap, { flags: F.TRIM, out: [0, 0, 1] }); }
      butt(t, c + e * 4.05, z, 0.9, [[9.6, 0.5], [12.2, 0.36], [14.8, 0.22]]); } }

  // ---- east of it: a narrow battlemented bay with four pairs of lights, the gable of the two great windows, the end at the corner
  { const q = H.at(18, 32.3), R = [[-1, -2.5], [-1, 0], [-0.72, 0.42], [0.72, 0.42], [1, 0], [1, -2.5]]; q.prism(R, -1.5, 11.9, stone, { plain: true, roof: lime, under: false }); q.near.band(R, 11.55, 0.2, 0.1, lime); for (const x of [-0.5, 0.5]) block(q, x, 0.3, 0.5, 0.22, 11.9, 12.4, lime, 'fblrt'); for (const t of [-1, 1]) block(q, t * 0.86, -0.2, 0.22, 0.55, 11.9, 12.4, lime, 'fblrt');
    for (const y of [1.3, 4.3, 7, 9.7]) lights(q, 0, y, 0.42, 2, 0.45, 1.4); string(q, -0.72, 0.72, 0.42, 0.45); }
  { const g = H.at(22.2, 32.3), n = g.near; end(g, 3.25, 3.35, [12.1, 12.2], 15.6, stone, { ...bare, back: 6 }); for (let i = 0; i < 4; i++) lights(g, (i - 1.5) * 1.15, 10.6, 0.3, 1, 0.5, 1.55, { rise: 0.32, pad: 0.14 });
    for (const e of [-1, 1]) { const x = e * 1.45; g.open(x, 4.35, 0.3, 1.7, 5.45, lime, { rise: 1.35, m: 0.26, proud: 0.1 }); g.open(x, 7.15, 0.42, 1.5, 2.5, k.style('gothic', { trim: '#c9c1b1', glass: '#3c4651', base: null, crenel: 0, win: { type: 'tracery' } }), { rise: 1.25, m: 0, proud: 0.02 }); lights(g, x, 4.5, 0.4, 2, 0.62, 1.4, { pad: 0.08 }); for (const u of [-1, 1]) block(n, x + u * 0.37, 0.43, 0.5, 0.02, 6.1, 6.95, cap, 'f'); lights(g, x, 1.3, 0.3, 2, 0.58, 1.5); }
    butt(g, 0, 0.3, 0.75, [[4.2, 0.75], [6.6, 0.55], [8.4, 0.35]]); for (const [x, w] of [[-2.95, 0.9], [3, 0.95]]) butt(g, x, 0.3, w, [[4.2, 0.85], [7.2, 0.6], [9.4, 0.4]]); string(g, -3.2, 3.3, 0.3, 0.45); }
  { const e = H.at(27.1, 31.1); block(e, 0, 0.06, 3, 0.12, -1.5, 8.95, stone, 'fr'); for (const y of [4.6, 7.2]) lights(e, 0.1, y, 0.12, 2, 0.5, 1.35); }
  gardenWall(H, [[18, 33.6], [30.05, 33.6], [30.05, -13]], 0.95, stone, cap);

  // ---- west of it: the gable over the great bay, a buttress beside the tower
  { const g = H.at(3.35, 32.32); end(g, 2.4, 3.6, [11.8, 10.9], 14.7, stone, { ...bare, back: 3.4 }); canted(g, 0.2, 0.3, 4.7, 1.05, 0.85, -1.5, 6.6, 0, 4, 0.58, [[0.95, 2], [4.15, 1.85]]); crown(g, 0.2, 0.3, 4.8, 1.1, 0.88, 6.6, 7.15, 0.45, 5); for (let i = 0; i < 4; i++) block(g.near, 0.2 + (i - 1.5) * 0.69, 1.38, 0.5, 0.02, 3.12, 3.92, cap, 'f');
    lights(g, 0.2, 7.45, 0.3, 4, 0.56, 1.2); lights(g, 0.2, 9.85, 0.3, 3, 0.5, 1.3); butt(g, 3.75, 0.3, 1, [[4.4, 0.95], [6.8, 0.7], [9.9, 0.45]]); }

  // ---- the hall: three tall windows with balustraded ones over them under the eaves, two gables with embattled bays between them, the west gable
  { const h = H.at(0, 31.4), z = 0.32; block(h, -9.7, 0.15, 17, 0.34, -1.5, 7.45, stone, 'flrt'); string(h, -18.2, -1.2, z, 5.75);
    for (const x of [-2.6, -9.6, -16.8]) { lights(h, x, 1.25, z, 3, 0.52, 4.05, { tiers: 2 }); lights(h, x, 6.72, z, 3, 0.56, 0.62, { rise: 0, pad: 0.08 }); block(h, x, z + 0.14, 2.3, 0.28, 6, 6.62, lime, 'flrt'); for (let i = 0; i < 6; i++) block(h.near, x + (i - 2.5) * 0.36, z + 0.29, 0.17, 0.02, 6.1, 6.5, dark, 'f'); }
    for (const x of [-6.2, -13.2]) { const g = h.at(x, 0.05); end(g, 2.25, 2.25, [8.1, 8.1], 10.8, stone, { ...bare, back: 4 }); canted(g, 0, 0.3, 3.3, 0.8, 0.65, -1.5, 5.9, 0, 3, 0.54, [[1.25, 4.05, 2]]); crown(g, 0, 0.3, 3.4, 0.85, 0.68, 5.9, 6.5, 0.4, 5); lights(g, 0, 7.05, 0.3, 3, 0.52, 1.1); }
    const w = h.at(-21.9, 0); end(w, 2.75, 3.6, [9.8, 9.1], 13, stone, { ...bare, back: 1 }); for (const x of [-1.65, 1.65]) lights(w, x, 1.25, 0.3, 3, 0.42, 4.05, { tiers: 2 }); lights(w, 1.65, 7, 0.3, 3, 0.45, 1.35); butt(w, -0.4, 0.3, 0.7, [[4.4, 0.7], [6.8, 0.4]]); butt(w, 3.2, 0.3, 0.75, [[4.4, 0.8], [7.4, 0.5]]); string(w, -2.7, 3.6, 0.3, 5.75); shield(w.near, -0.4, 9.5, 0.3, 0.55, lime, 1.1); }
  gardenWall(H, [[-24.5, 33.6], [0.6, 33.6]], 0.95, stone, cap);

  // ---- the west end: a small gable, an oak door in a limestone frame, a low wall with a little iron gate, a green lantern
  { const g = H.at(-27.75, 30.2), n = g.near, d = onLand(H, -27, 30.5); end(g, 1.45, 1.5, [7.35, 7.35], 9, stone, { ...bare, back: 1.8 }); string(g, -1.45, 1.5, 0.3, 5.3); lights(g, 0, 6.1, 0.3, 2, 0.42, 1.15); d.open(0, 0, 0, 1, 2.05, oak, { rise: 0.12, m: 0.28, proud: 0.1 }); { const l = H.at(-26.35, 32.3).near, R = q => ngon(0, 0, q, 6), G = copper(k), P = { flags: F.PLAIN }; l.prism(R(0.15), 2.1, 2.5, lamp(k), { plain: true, top: false, flags: F.GLOW }); l.loft(R(0.08), 1.96, R(0.18), 2.1, G, P); l.spire(R(0.21), 2.5, 2.8, G, P); block(l, 0.13, 0, 0.26, 0.05, 2.76, 2.82, G, 'fbtu'); }
    const w = onLand(H, -28, 33.3), i = w.near; for (let j = 0; j < 6; j++) block(i, 0.12, -0.1 - j * 0.16, 0.03, 0.03, 0.02, 1, black); for (const y of [0.1, 0.9]) block(i, 0.12, -0.5, 0.04, 0.86, y, y + 0.05, black, 'lrt'); gardenWall(H, [[-30.4, 30.4], [-30.4, 33.5], [-28, 33.5]], 0.95, stone, cap); }

  // ---- before the gate: two planted beds behind low curved kerbs, a small tree and a climber, the emergency post with its blue light
  const L = [[5.6, 34.1], [8.2, 34.1], [9.3, 33.7], [9.95, 33], [10.1, 31.9]], E = [[14.65, 31.9], [14.8, 33], [15.4, 33.7], [16.4, 34], [17.8, 34]];
  H.pave([...L, [5.6, 31.9]], '#6d5a45'); H.pave([...E, [17.8, 31.9]], '#6d5a45'); for (const r of [L, E]) gardenWall(H, r, 0.03, cap, cap, { th: 0.08 }); H.pave([[13.8, 31.4], [13.8, 33.2], [14.65, 33.2], [14.65, 31.4]]);
  const bush = (f, x, y, z, r, h, s) => f.lathe(x, z, [[r * 0.55, y], [r, y + h * 0.4], [r * 0.7, y + h * 0.82], [0, y + h]], s, { n: 7, soft: true });
  { const g = onLand(H, 8.1, 33.1); block(g, 0, 0, 0.12, 0.12, -0.2, 2, bark); for (const [x, z, y, r, h, s] of [[-0.65, 0, 1.6, 0.75, 1.3, leaf], [0.6, 0.15, 1.7, 0.8, 1.2, leaf2], [0, -0.1, 2.05, 0.8, 1.5, leaf]]) bush(g, x, y, z, r, h, s); }
  { const g = onLand(H, 14.95, 31.9), n = g.near; for (const [y, r, h] of [[0, 0.32, 1.3], [2.3, 0.3, 1.2], [3, 0.42, 1.3]]) bush(n, 0.05, y, 0, r, h, leaf); for (const [x, z, r, s] of [[1.2, 1.2, 0.35, leaf2], [2.2, 1.3, 0.5, leaf], [-9.1, 1.4, 0.45, leaf]]) bush(n, x, -0.1, z, r, r * 1.5, s); }
  { const p = onLand(H, 10.4, 32.45); block(p, 0, 0, 0.3, 0.3, -0.2, 3, black, 'fblrt'); block(p.near, 0, 0.16, 0.16, 0.02, 1.1, 1.4, S('#d8b13c'), 'f'); block(p.near, 0, 0.02, 0.34, 0.34, 2.35, 2.45, blue, 'fblrtu', F.PLAIN | F.GLOW); }
}
