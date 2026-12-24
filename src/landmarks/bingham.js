// Bingham Hall (Walter B. Chambers, 1928), the south-east corner of the Old Campus. Two wings of rough brown stone run along Chapel and
// College Streets; where they meet stands a tower like a keep: three giant arches on every side, a round window over each, battlements,
// octagonal turrets at the corners and an open belfry on the tallest of them. The wings are the measured ones with their gabled ends,
// oriels, chimneys and the lawn's entrance bay added. Heights off the raw 2023 scan, all else after photographs from both streets and the lawn.
import { ngon, rect } from '../landmark-kit.js';
import { arc, flat, hall } from './old-campus-parts.js';

const RAD = Math.PI / 180, X0 = -114.69, Z0 = 305.6, DEG = -28.16, COS = Math.cos(DEG * RAD), SIN = Math.sin(DEG * RAD), WALL = '#94796c', TRIM_ = '#a8917f';
export const name = 'Bingham Hall';
export const cuts = [rect(9.05, 15.6, 16.3, 17.2), ...[[5.2, -13.9], [4.8, -8.9], [4.3, 0.1], [4.55, 3.3], [-1.3, 12.3], [-4, 12.4], [-6.5, 12.4], [-4.3, 20.3]].map(([x, z]) => rect(x, z, 1, 1))].map(r => r.map(([x, z]) => [X0 + x * COS + z * SIN, Z0 - x * SIN + z * COS])); // the tower; eight measured dormers, drawn better here
export const styles = { w139759942: ['sandstone', { wall: WALL, mat: 'granite', trim: '#a8968a', roof: '#6d7480', base: { h: 1.2, col: '#836c61' }, win: { type: 'tudor', w: 1.9, h: 1.8, sp: 3.6, sill: 1 }, floorH: 3.45, door: 0 }] };

export function build(k) {
  k.home(-112, 313); const f = k.at(X0, Z0, DEG, 1.4), { PLAIN, ROOF } = k.F, { S, slate, plate, glass, bar, bay, runs, dormer } = hall(k);
  const stone = S({ wall: WALL, mat: 'granite', trim: TRIM_, roof: '#8b8a86', roofMat: 'flat' }), trim = S(flat(TRIM_)), fine = S(flat('#a08575')), dark = S(flat('#6b574e')), shade = S(flat('#37363a')), white = S(flat('#e4dccf')), panes = S({ glass: '#57626c', trim: '#e4dccf' }, 'tudor'), lead = S(flat('#8b8a86')), brick = S(flat('#74584c', 'brick')), oak = S({ trim: TRIM_, doorCol: '#6b4a35' }, 'door');
  const kinds = type => ['#4a545f', '#57626c', '#424b56'].map(glass => S({ glass, trim: TRIM_ }, type)), LEADED = kinds('tudor'), TRACED = kinds('tracery'); let lot = 0; // three kinds of glass in turn, so that the windows do not all light up together
  const win = (s, x, y, z, w, h, rise = 0, turn = 0) => { lot = (lot + 1) % 3; s.open(x, y, z, w, h, (rise ? TRACED : LEADED)[lot], { rise, turn, m: 0.12, proud: 0.05 }); };
  const oct = (x, z, a) => ngon(x, z, a / Math.cos(Math.PI / 8), 8);
  const crown = (s, x, z, a, y) => { s.loft(oct(x, z, a), y, oct(x, z, a + 0.2), y + 0.4, trim, { flags: PLAIN }); s.prism(oct(x, z, a + 0.2), y + 0.4, y + 1.35, stone, { plain: true, roof: lead }); for (let i = 0; i < 8; i++) s.at(x, z, i * 45).box(0, a + 0.04, 0.78, 0.32, y + 1.35, y + 2.1, trim, { plain: true }); }; // battlements on a turret
  // a canted bay window on a corbel, from y to y1, with a window at each of the sills
  const oriel = (s, x, z, w, d, y, y1, sills, h) => { const c = d * 0.9, R = (o, e = 1) => [[x - w / 2 - o, z], [x + w / 2 + o, z], [x + w / 2 - c * e + o * 0.6, z + d * e + o], [x - w / 2 + c * e - o * 0.6, z + d * e + o]], a = 48, L = Math.hypot(c, d);
    s.loft([[x - w / 2 + 0.6, z], [x + w / 2 - 0.6, z], [x + w / 2 - 0.7, z + 0.08], [x - w / 2 + 0.7, z + 0.08]], y - 1.2, R(0.06), y, trim, { flags: PLAIN }); s.prism(R(0), y, y1, fine, { plain: true, top: false, sides: i => i ? null : false }); s.near.band(R(0), y1 - 0.12, 0.3, 0.12, trim); s.cap(R(0.1), y1 + 0.2, lead);
    for (const v of sills) { win(s, x, v, z + d, w - 2 * c - 0.3, h); for (const t of [-1, 1]) win(s, x + t * (w / 2 - c / 2), v, z + d / 2, L - 0.4, h, 0, t * a); } };
  // a chimney of brick: a core, and round it, near by, slim eight-sided shafts with moulded heads
  const cluster = (x, z, w, d, y0, y1, turn = 0) => { const s = f.at(x, z, turn), m = Math.round(w / 0.62); s.box(0, 0, w, d, y0, y1 - 2.9, brick, { plain: true, roof: trim }); s.box(0, 0, w * 0.86, d * 0.6, y1 - 2.9, y1 - 0.12, brick, { plain: true, roof: shade }); for (let i = 0; i < m; i++) for (const t of [-1, 1]) s.near.lathe((i - (m - 1) / 2) * w / m, t * d * 0.25, [[0.27, y1 - 2.9], [0.27, y1 - 0.5], [0.36, y1 - 0.38], [0.36, y1], [0, y1]], brick, { n: 6 }); };

  // ---- the tower ----
  { const t = f.at(7.9, 15.75, 2), W = 7.75, D = 8.2, U = [6.4, 6.85];
    for (const [a, h, d, street] of [[0, W, D, true], [90, D, W, true], [180, W, D, false], [-90, D, W, false]]) { const s = t.at(0, 0, a), n = s.near, A = h - 2.9, st = A * 2 / 3;
      s.wall([-h, d], [h, d], -2.5, 10.4, stone, { plain: true }); s.wall([-h, d], [-A, d], 10.4, 32, stone, { plain: true }); s.wall([A, d], [h, d], 10.4, 32, stone, { plain: true });
      s.arches([-A, d], [A, d], 10.4, 32, stone, { n: 3, w: 2.4, spring: 15.7, rise: 1.2, depth: 0.6, back: false, trim }); s.wall([-A, d - 0.6], [A, d - 0.6], 10.4, 27.7, fine, { plain: true });
      bar(s, -A, A, d, 31.65, 0.35, 0.24, trim); bar(n, -A, A, d, 10.1, 0.36, 0.2, dark); for (const q of [-1, 1]) bay(s, q * st / 2, 0.36, d, d + 0.24, street ? -2.5 : 16, 31.65, trim);
      for (const i of [-1, 0, 1]) { const x = i * st; win(s, x, 22.95, d - 0.6, 2.12, 4.25, 1.06); for (const y of [10.8, 13.75, 16.7, 19.65]) if (street || y > 19 || (i && y > 16)) { win(s, x, y, d - 0.6, 2.13, 1.62); bar(n, x - 1.2, x + 1.2, d - 0.6, y - 0.32, 0.18, 0.2, trim); }
        plate(n, x, 28.95, d + 0.05, ngon(0, 0, 0.98, 12), trim); glass(s, x, 28.31, d + 0.1, ngon(0, 0.64, 0.64, 12));
        if (street) { win(s, x, 7.3, d, 1.5, 1.75); bar(n, x - 1, x + 1, d, 9.2, 0.14, 0.14, dark); win(s, x, 1.35, d, 2.13, 2.25, 0.9); if (i) { win(s, x, 4.3, d, 1.5, 1.75); bar(n, x - 1, x + 1, d, 6.2, 0.14, 0.14, dark); } } }
      if (street) { oriel(s, 0, d, 2.5, 0.8, 4.05, 6.3, [4.35], 1.7); s.near.parapet(rect(0, d + 0.42, 2.1, 0.78), 6.45, 0.62, trim, { th: 0.12 }); for (const y of [3.85, 0.95]) for (const q of [-1, 1]) bar(n, q < 0 ? -A : 1.35, q < 0 ? -1.35 : A, d, y, 0.2, 0.12, dark); }
    }
    const roof = rect(0, 0, 2 * W, 2 * D); t.cap(roof, 31.6, lead); t.parapet(roof, 32, 1, stone, { th: 0.4, crenel: 2.1, merlon: 0.75 }); t.box(-2.2, 1.3, 6.4, 4.6, 31.6, 36.6, fine, { plain: true, roof: lead }); // the lift house
    for (const [x, z] of [[-U[0], -U[1]], [-U[0], U[1]], U]) { t.prism(oct(x, z, 1.65), -2.5, 33.4, stone, { plain: true, top: false }); crown(t, x, z, 1.65, 33.4); for (const [y, h] of [[10.1, 0.36], [27, 0.22], [28.8, 0.22], [31.65, 0.35]]) t.near.band(oct(x, z, 1.65), y, h, 0.14, y < 11 ? dark : trim);
      const g = t.near.at(x, z, x < 0 ? (z < 0 ? -135 : -45) : 45); for (const q of [-1, 1]) g.cyl(q * 0.68, 1.65, 0.16, -2, 33.4, trim, { n: 5, cap: false }); } // two slim shafts up each corner
    { const x = 7.84, z = -6.68, s = t; s.prism(oct(x, z, 1.7), -2.5, 32.9, stone, { plain: true, top: false }); s.prism(oct(x, z, 1.52), 32.9, 37.1, fine, { plain: true, top: false }); s.band(oct(x, z, 1.7), 32.7, 0.3, 0.12, trim, { slope: 0.25 }); crown(s, x, z, 1.52, 37.1); // the belfry turret
      for (let i = 0; i < 8; i++) { const g = s.at(x, z, i * 45); plate(g, 0, 34.7, 1.56, arc(0.78, 2.35, 0.62), shade); g.near.cyl(0.62, 1.54, 0.1, 33, 37.1, trim, { n: 5, cap: false }); } for (const [y, h] of [[10.1, 0.36], [16, 0.2], [22, 0.2], [27, 0.22]]) s.near.band(oct(x, z, 1.7), y, h, 0.12, y < 11 ? dark : trim);
      for (const y of [4.3, 7.3, 12.3, 19.2, 25.4]) s.open(x + 1.7, y, z, y < 13 ? 0.6 : 0.3, y < 13 ? 1.5 : 1, LEADED[lot = (lot + 1) % 3], { turn: 90, m: 0.1 }); } }
  // where the measured wings now end, a little short of the tower
  { const g = f.at(8.45, 6.9, 90), P = { plain: true, top: false, sides: i => i === 0 || i === 2 ? null : false }; g.gable(0, 0, 2.8, 10, 10.6, 6.85, slate, { ov: 0, ends: false }); g.box(0, 0, 2.8, 10, -2.5, 10.6, stone, P); f.gable(0.1, 16.5, 2.4, 10, 10.8, 6.7, slate, { ov: 0, ends: false }); f.box(0.1, 16.5, 2.4, 10, -2.5, 10.8, stone, P); }

  // ---- the entrance in the corner of the lawn: a pointed door, the great window of the common room, a balcony ----
  { const c = f.at(-0.85, 6.95, -135), n = c.near, B = 2.05; c.box(0, -2, 2 * B, 4, -2.5, 13.1, stone, { plain: true, roof: lead }); c.arches([-B, 0.45], [B, 0.45], -2, 4.1, stone, { w: 2.3, spring: 4.55, rise: 0.95, depth: 0.5, back: false, trim }); for (const t of [-1, 1]) c.wall(t < 0 ? [-B, 0] : [B, 0.45], t < 0 ? [-B, 0.45] : [B, 0], -2, 4.1, stone, { plain: true });
    c.face([[-B, 4.1, 0.45], [B, 4.1, 0.45], [B, 4.4, 0], [-B, 4.4, 0]], trim, { out: [0, 1, 0.5] }); c.open(0, 0.6, 0, 2.2, 2.85, oak, { rise: 0.9, m: 0.05 }); c.box(0, 0.3, 2.3, 0.7, -2, 0.6, trim, { plain: true }); win(c, 0, 4.9, 0, 2.2, 4.7, 1.35); plate(n, 0, 4.7, 0.03, arc(2.9, 5.3, 1.75, 3), trim); win(c, 0, 10.8, 0, 1.3, 1.5); bar(n, -B, B, 0, 10.2, 0.2, 0.12, dark); bar(c, -B, B, 0, 12.75, 0.35, 0.3, trim);
    c.near.parapet(rect(0, -0.8, 2 * B + 0.3, 2.1), 13.1, 0.7, trim, { th: 0.2, crenel: 0.75, merlon: 0.35 }); for (const t of [-1, 1]) { bay(c, t * 1.88, 0.42, 0, 0.42, -2.5, 12.75, trim); n.pinnacle(t * 1.88, 0.2, 12.75, 0.42, 2.3, trim); }
    c.cyl(-3.55, -0.2, 1.15, -2.5, 11.9, stone, { n: 12, cap: false }); c.lathe(-3.55, -0.2, [[1.32, 11.8], [1.32, 11.95], [0, 14.6]], slate, { n: 12, flags: ROOF }); win(c, -3.55, 9, 0.96, 0.5, 1.2); win(c, -3.55, 5.6, 0.96, 0.5, 1.2); } // the little round stair beside it

  // ---- the gabled ends of the wings ----
  const gabled = (s, x, z, top, kind) => { const a = 4.1, y = top - 5.75, Z = z + 0.35, n = s.near; dormer(s, x, Z, 2 * a, -2.5, y, 5.75, 0.9, { m: stone, edge: trim, cap: trim, deep: 0.8, ov: 0.12, th: 0.26 }); n.box(x, Z - 0.1, 0.34, 0.34, top, top + 0.9, trim, { plain: true }); n.spire(rect(x, Z - 0.1, 0.34, 0.34), top + 0.9, top + 1.8, trim);
    for (const [v, h] of [[0.95, 0.2], [3.9, 0.2], [y - 0.1, 0.22]]) runs(x - a, x + a, v < 1 && kind !== 'street' ? [x] : [], 1.1, (u, w) => bar(n, u, w, Z, v, h, 0.09, dark)); win(s, x, 14.4, Z, 1.5, 1.6); for (const q of [-1, 1]) for (const v of [4.6, 7.9, 11.1]) kind === 'west' && q < 0 ? win(s, x - 3.47, v, Z, 0.7, 1.65) : win(s, x + q * 2.95, v, Z, 0.95, 1.65); // on the west side a pier stands left of the middle
    if (kind === 'street') { oriel(s, x, Z, 3, 0.85, 4.35, 9.9, [4.7, 7.9], 1.65); win(s, x, 11.1, Z, 1.6, 1.65); for (const q of [-1, 1]) win(s, x + q * 1.9, 1.3, Z, 2.13, 2.3, 0.9); }
    else { oriel(s, x + (kind === 'west' ? 0.3 : 0), Z, 2.6, 0.85, kind === 'west' ? 7.3 : 4.4, kind === 'west' ? 13.2 : 6.6, kind === 'west' ? [7.7, 11] : [4.7], 1.65); if (kind === 'north') { win(s, x, 7.9, Z, 1.9, 1.65); win(s, x, 11.1, Z, 1.6, 1.65); } else win(s, x, 4.6, Z, 1.5, 1.5); // on the lawn each has a door
      plate(s, x, -0.4, Z + 0.06, arc(2.2, 3.65, 1.25, 3), trim); s.open(x, -0.05, Z + 0.06, 1.3, 2.75, oak, { rise: 0.7, m: 0.04 }); for (const q of kind === 'west' ? [1] : [-1, 1]) win(s, x + q * 2.7, 1.3, Z, 1.6, 2.2, 0.8); } };
  gabled(f, -12.4, 23.65, 19.45, 'street'); gabled(f.at(0, 0, 90), 20, 15.75, 19.45, 'street'); gabled(f.at(0, 0, 180), 12.2, -7.6, 19.45, 'north'); gabled(f.at(0, 0, -90), -19.9, 0.1, 19.45, 'west');
  { const s = f.at(0, 0, 90); for (const [x, a] of [[0.6, 1.95], [10.3, 3]]) { bay(s, x, 2 * a, 14, 14.55, -2.5, 11.3, stone); bar(s, x - a - 0.12, x + a + 0.12, 14, 11.1, 0.25, 0.7, trim); oriel(s, x, 14.55, 2.7, 0.75, 4.35, 9.9, [4.7, 7.9], 1.65); win(s, x, 1.3, 14.55, 2.13, 2.3, 0.9); if (a > 2) for (const q of [-1, 1]) for (const v of [1.3, 4.7, 7.9]) win(s, x + q * 2.2, v, 14.55, 0.8, 1.65); } } // two oriels on College Street, under the small gables
  // dormers under little hipped roofs, just behind the gutter: white wood towards the lawn, copper on Chapel Street
  { const lucarne = (s, x, z, y, w = 1.9, m = white, g = panes, roof = slate) => { const r = rect(x, z - 1, w + 0.3, 2.3); s.box(x, z - 0.9, w, 1.8, y - 0.6, y + 1.75, m, { plain: true, top: false, sides: i => i === 2 ? false : null }); s.open(x, y + 0.25, z, w - 0.6, 1.3, g, { m: 0.1, proud: 0.05 }); s.cap(r, y + 1.75, m, { up: false }); s.spire(r, y + 1.75, y + 2.85, roof, { at: [x, z - 1.3] }); };
    for (const [x, z, y] of [[-13.9, -4.4, 11.5], [-9.3, -4.15, 11.35], [2.2, -3.65, 11.6]]) lucarne(f.at(0, 0, -90), x, z, y); for (const [x, z, y] of [[1.3, -11.5, 11.05], [4, -11.6, 11.15], [6.5, -11.7, 11.25]]) lucarne(f.at(0, 0, 180), x, z, y); lucarne(f, -4.3, 21.5, 11.5, 2.9, lead, LEADED[1], lead); }
  for (const [x, z, w, d, turn, y] of [[8.7, 0.5, 2, 1.3, 90, 16], [8.7, -11.4, 2, 1.3, 90, 16], [-3.2, 16.6, 2, 1.3, 0, 16], [-15, 11.4, 1.9, 1.2, 90, 14], [-15, 19.6, 1.9, 1.2, 90, 14], [11.4, -22.3, 1.9, 1.2, 0, 14], [4.2, -22.2, 1.9, 1.2, 0, 14]]) cluster(x, z, w, d, y, 22.1, turn);
}
