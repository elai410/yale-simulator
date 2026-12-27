// Humanities Quadrangle, once the Hall of Graduate Studies (James Gamble Rogers, 1932), York Street. Brick courts behind a front of tan
// seam-faced stone: a porch of three arches under a leaded roof, two blocks with copper-domed turrets, and on its axis Swensen Tower,
// red brick with a limestone crown and a slated spire. The scan has the tower as a low flat stump, so it is modelled whole.
import { headAt, ngon, offset, rect } from '../landmark-kit.js';
import { gabled, orders } from './gothic-parts.js';
import { humanitiesCourts } from './humanities-courts.js';

export const name = 'Humanities Quadrangle';
const AT = [-177.06, -204.28, -28.4], C = Math.cos(AT[2] * Math.PI / 180), S = Math.sin(AT[2] * Math.PI / 180), world = ([x, z]) => [AT[0] + x * C + z * S, AT[1] - x * S + z * C];
export const gone = ['m4813'], replaces = gone; // a party tent that stood in the north court when the scan was made
export const cuts = [rect(3, 19, 8, 8), rect(36.5, 23.5, 3, 7)].map(r => r.map(world)); // the tower; the low roof over the porch
const BRICK = '#9b664e', TAN = '#bda685', LIME = '#d4c5a8';
export const styles = {
  r2845114: ['brickGothic', { wall: BRICK, trim: LIME, base: { h: 0.9, col: '#b9ab91' }, win: { type: 'tudor', w: 1.9, h: 1.9, sp: 3.5, sill: 0.95 }, floorH: 3.5, door: 2, crenel: 0, parapet: 0.7 }],
  m6310: ['brickGothic', { wall: BRICK, trim: LIME, crenel: 0 }],
};

export function build(k) {
  k.home(-166, -200); const f = k.at(...AT, 2.5), plain = { plain: true }, front = { plain: true, sides: j => j === 2 ? false : null }, open = { ...front, top: false };
  const st = (o = {}, base = 'gothic') => k.style(base, { wall: TAN, trim: LIME, base: null, crenel: 0, ...o }), win = (type, o) => st({ win: { type, w: 1, h: 2, sp: 9, sill: 1 }, ...o });
  const stone = st(), lime = st({ wall: LIME, mat: 'ashlar', roof: LIME }), brick = st({ wall: BRICK, mat: 'brick' }), lancet = win('lancet'), tudor = stone, tracery = win('tracery'), grille = win('arched', { glass: '#3f4751', trim: '#666a6e' });
  const steel = win('sash', { trim: '#8d9094', glass: '#46505d' }), pale = st({ wall: '#b9b4a4', mat: 'ribs' }), chequer = st({ wall: '#bd9780', mat: 'plain' }), dark = st({ wall: '#4a4540', mat: 'plain' }), paving = st({ wall: '#c6bfb0', roof: '#c6bfb0', trim: '#c6bfb0', mat: 'plain' });
  const porch = st({ wall: '#c8b99c', mat: 'ashlar', roof: '#c8b99c', trim: LIME }), slate = st({ roof: '#8aa39e', trim: '#8aa39e' }), lead = st({ roof: '#a4adb0', roofMat: 'metal', wall: '#5b6a68', trim: '#5b6a68', mat: 'plain' }), copper = st({ roof: '#6f8d82', trim: '#6f8d82', roofMat: 'metal' }), wood = win('sash', { wall: '#8a4e36', trim: '#8a4e36', mat: 'plain', glass: '#3a3d43' }), lamp = st({ wall: '#efe0b4', mat: 'plain', doorCol: '#ffd68c' });

  // a flat limestone moulding round an opening: feet, head (and sill)
  const surround = (F, x, y, z, w, h, rise, m, s = lime, sill = true) => {
    const a = w / 2, c = h - rise, P = [[-a, 0], ...Array.from({ length: 9 }, (_, j) => { const b = a * Math.sin((j / 8 - 0.5) * Math.PI); return [b, c + headAt(b, a, rise)]; }), [a, 0]], Q = P.map(([b, v], i) => i % 10 ? [b * (1 + m / a), c + (v - c) * (1 + m * 1.2 / rise)] : [b * (1 + m / a), v]);
    for (let i = 0; i < 10; i++) F.face([P[i], P[i + 1], Q[i + 1], Q[i]].map(([b, v]) => [x + b, y + v, z]), s, { flags: k.F.TRIM, out: [0, 0, 1] }); if (sill) F.box(x, z - 0.05, w + 2 * m, 0.18, y - m, y, s, front);
  };

  // ---- Swensen Tower: on every face four strips of windows in pairs, three tiers of them, between brick pilasters
  const U = 1.1, foot = f.at(3.8, 18.9), t = foot.at(0, 0, 0, U), step = (D, c, n) => [[-c, D], [c, D], [c, n], [n, n], [n, c], [D, c], [D, -c], [n, -c], [n, -n], [c, -n], [c, -D], [-c, -D], [-c, -n], [-n, -n], [-n, -c], [-D, -c], [-D, c], [-n, c], [-n, n], [-c, n]]; // a square with stepped corners
  t.prism(step(6.3, 5.2, 5.9), -2.6, 43.7, brick, plain); foot.prism(step(7.22, 5.32, 6.1), -1.5, 0.9, st({ wall: '#b9ab91', mat: 'ashlar', roof: '#b9ab91' }), plain); t.prism(step(5.6, 4.9, 5.3), 43.7, 47.7, chequer, { plain: true, roof: st({ roof: '#8c8a86' }) }); t.parapet(step(5.6, 4.9, 5.3), 47.7, 1, lime, { th: 0.4 });
  for (const a of [0, 90, 180, 270]) {
    const s = t.at(0, 0, a), m = s.near, pier = (x, w, D, y0, y1, c = brick) => s.box(x, (D + 5.4) / 2, w, D - 5.4, y0, y1, c, open);
    for (const x of [-4.6, 0, 4.6]) { // the great pilasters step back twice, each time behind a limestone gablet
      const c = x === 0, w = c ? 1.08 : 1.2, d = c ? 0.15 : 0;
      pier(x, w, 7.1 - d, -2.6, 34); gabled(s, x, 5.4, w + 0.1, 33.4, 34.2, 1.78 - d, lime, lime, { h: 1.8, cope: 0 });
      pier(x, w - 0.06, 6.85 - d, 34, 43.9); gabled(s, x, 5.4, w + 0.06, 43.4, 44.1, 1.5 - d, lime, lime, { h: 1.7, cope: 0 });
      pier(x, w - 0.2, 6.2 - d, 43.9, 47.9, c ? lime : brick); pier(x, w - 0.12, 6.28 - d, 47.9, 49.5 - d, lime); s.loft(rect(x, 5.84 - d / 2, w - 0.12, 0.88 - d), 49.5 - d, rect(x, 5.84 - d / 2, w - 0.5, 0.5 - d), 49.9 - d, lime, { top: true, flags: k.F.TRIM });
      for (const [y, D] of [[13.5, 7.1], [18, 7.1], [22.5, 7.1], [26.8, 7.1], [31.1, 7.1], [37, 6.85], [39.2, 6.85], [41.5, 6.85], [46.2, 6.2]]) m.box(x, (D - d + 5.5) / 2, w + (D > 7 ? 0.12 : 0.06) - (D < 6.5 ? 0.14 : 0), D - d - 5.5 + 0.12, y, y + 0.2, lime, front);
    }
    for (const q of [-1, 1]) {
      const x = q * 2.24; pier(x, 0.58, 6.68, -2.6, 43.6); pier(x, 0.5, 6.05, 43.6, 49.2, lime); s.spire(rect(x, 5.8, 0.5, 0.5), 49.2, 49.7, lime, { flags: k.F.TRIM });
      gabled(m, x, 5.4, 0.68, 31.7, 32.3, 1.36, lime, lime, { h: 0.9, cope: 0 }); gabled(m, x, 5.4, 0.66, 17.2, 19.4, 1.38, lime, lime, { h: 0.7, cope: 0 }); for (const y of [22.3, 26.6, 38.4, 41]) m.box(x, 6.1, 0.68, 1.26, y, y + 0.2, lime, front);
      gabled(s, q * 5.56, 5.7, 0.5, 35.6, 41.8, 0.55, lime, lime, { h: 1, cope: 0 }); // the tall niches on the stepped corners
      for (const u of [1.26, 3.2]) { // the windows: steel sashes and pale ribbed panels by turns, under limestone heads
        for (const [y0, h, n] of [[12.9, 5.1, 1], [19.9, 11, 3], [32.4, 11, 3]]) {
          s.open(q * u, y0, 6.3, 0.96, h, steel, { rise: 0.72, m: 0.09, proud: 0.1 }); for (let i = 0; i < n; i++) { const y = y0 + (n < 2 ? 1.6 : 1.6 + i * 3.15); s.face([[q * u - 0.48, y, 6.48], [q * u + 0.48, y, 6.48], [q * u + 0.48, y + 1.45, 6.48], [q * u - 0.48, y + 1.45, 6.48]], pale, { out: [0, 0, 1] }); }
          surround(m, q * u, y0, 6.48, 1.1, h + 0.1, 0.82, 0.14);
        }
        if (a % 180 < 1) for (const y of [0.95, 4.45, 7.95]) m.open(q * u, y + 0.1 - U, 6.3, 0.96, 1.9, tudor, { m: 0.14, proud: 0.1 }); // toward the courts, windows on the floors of the wings beside it
        gabled(m, q * u, 5.5, 0.9, 43.7, 43.9, 0.55, lime, lime, { h: 1.3, cope: 0 });
        for (let i = 0; i < 7; i++) for (let j = 0; j < 3 - i % 2; j++) m.face([[0, -0.15], [0.15, 0], [0, 0.15], [-0.15, 0]].map(([b, c]) => [q * u + (j - (2 - i % 2) / 2) * 0.32 + b, 45.45 + i * 0.32 + c, 5.66]), lime, { out: [0, 0, 1] }); // the chequer of brick and stone
        for (const e of [-0.27, 0, 0.27]) m.face([[-0.07, 0], [0.07, 0], [0.07, 0.5], [-0.07, 0.5]].map(([b, c]) => [q * u + e * 1.1 + b, 47.9 + c, 5.66]), dark, { out: [0, 0, 1] });
      }
    }
  }
  { const b = 4.15, y = 47.7, h = 11.4; t.spire(rect(0, 0, 2 * b, 2 * b), y, y + h, slate); t.spire(ngon(0, 0, 0.4, 6), y + h - 1, 63.4, slate, { flags: k.F.TRIM }); t.near.ball(0, 0, y + h + 0.2, 0.36, slate, { n: 8, m: 4, flags: k.F.TRIM }); // the spire, its hips stepped with crockets
    for (let i = 1; i < 16; i++) { const r = b * (1 - (i + 0.5) / 17), H = y + h * (i + 0.5) / 17; for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) t.near.box(p * r, q * r, 0.3, 0.3, H - 0.15, H + 0.32, slate, { plain: true, flags: k.F.TRIM }); } }
  foot.at(-3.3, 11.8).box(0, 0, 2.5, 1.7, 10, 22.4, stone, plain); foot.at(-3.3, 11.8).near.band(rect(0, 0, 2.5, 1.7), 21.5, 0.4, 0.14, lime); // the tall chimney beside it

  // ---- the porch: three moulded arches with glazed doors, a frieze, and set back above them small lancets under a leaded roof
  const a = f.at(36.2, 18.95, 90), p = a.near;
  a.arches([-6.75, 0], [6.75, 0], -1.5, 6, porch, { n: 3, w: 4, spring: 3.75, rise: 2.1, depth: 0.3, back: false }); a.cap([[-6.75, 0], [6.75, 0], [6.75, -2], [-6.75, -2]], 6, lime);
  const fourfold = [-1.17, -0.39, 0.39, 1.17];
  for (const x of [-4.5, 0, 4.5]) {
    const o = orders(p, x, 0, 4, -1.5, 3.75, 2.1, porch, { n: 2, step: 0.22, deep: 0.3 });
    a.arches([x - 2.25, o.z], [x + 2.25, o.z], -1.5, 5.9, porch, { w: o.r * 2, spring: 3.75, rise: o.q, depth: 0.9, back: false });
    if (!x) { a.arches([-2, -1.5], [2, -1.5], 0.3, 5.8, wood, { w: 2.4, spring: 2, rise: 1.2, depth: 0.12 }); a.at(0, -1.7, 180, -0.04).steps(0, 0, 2.6, 2, st({ wall: '#bdb6a8', roof: '#bdb6a8', mat: 'plain' }), { rise: 0.17, run: 0.36 }); } // the middle doors stand open: two steps down, and on to the courts (src/passages.js)
    else { a.wall([x - 2, -1.5], [x + 2, -1.5], -1.5, 5.8, wood, plain); a.open(x, 0.32, -1.5, 3, 3.6, wood, { rise: 1.6, m: 0.06, proud: 0.05 }); } // doors of red-brown wood, glazed in small panes
    if (x) for (const [u, w, y0, y1] of [[0, 0.24, 0.3, 2.5], [-0.98, 0.18, 0.3, 2.5], [0.98, 0.18, 0.3, 2.5], [0, 3, 2.45, 2.65], [0, 3, 0.3, 0.62], [0, 3, 1.05, 1.17]]) p.box(x + u, -1.4, w, 0.14, y0, y1, wood, front);
    p.box(x, -0.8, 0.26, 0.26, 2.95, 3.35, lamp, { flags: k.F.GLOW }); p.box(x, -0.8, 0.34, 0.34, 3.35, 3.42, dark, plain);
    for (const u of fourfold) a.open(x + u, 6.12, -1.82, 0.46, 1.2, lancet, { rise: 0.36, m: 0.12, proud: 0.08 });
  }
  for (const x of [-6.6, -2.25, 2.25, 6.6]) { p.box(x, 0.16, 0.56, 0.32, -1.5, 3.7, porch, open); gabled(p, x, 0, 0.42, 3.7, 5.9, 0.26, porch, lime, { h: 0.7, cope: 0 }); }
  p.box(0, 0.03, 13.5, 0.16, 5.05, 5.18, lime, plain); p.box(0, 0.03, 13.5, 0.2, 5.82, 6.06, lime, plain);
  a.wall([-10.1, -1.82], [9.5, -1.82], 4, 8.2, stone, plain); for (const x of [-8.6, 8.4]) for (const u of [-0.78, 0, 0.78]) a.open(x + u, 6.12, -1.82, 0.46, 1.2, lancet, { rise: 0.36, m: 0.12, proud: 0.08 });
  const sheet = (F, p) => F.face(p, lead, { flags: k.F.ROOF, out: [0, 1, 0] });
  sheet(a, [[-10.4, 8.3, -1.35], [9.8, 8.3, -1.35], [9.8, 10.25, -5.7], [-10.4, 10.25, -5.7]]); sheet(a, [[-10.4, 10.25, -5.7], [9.8, 10.25, -5.7], [9.8, 9, -7.6], [-10.4, 9, -7.6]]);
  sheet(f, [[25.3, 7.9, 9.2], [30.4, 9.8, 9.2], [30.4, 9.8, -1.2], [25.3, 7.9, -1.2]]); for (const q of [-1, 1]) sheet(f, [[11, 7.85, 19.1 + q * 4.6], [28.6, 7.85, 19.1 + q * 4.6], [28.6, 9.75, 19.1], [11, 9.75, 19.1]]); sheet(f, [[26.2, 7.8, 39.6], [30.4, 9.7, 41.4], [30.4, 9.7, 29], [26.2, 7.8, 29]]);
  a.box(-0.3, -1.6, 20.1, 0.56, 7.95, 8.28, lead, plain); for (let i = 0; i < 22; i++) p.at(-9.95 + i * 0.92, -1.3, 0, 8.24).lathe(0, 0, [[0.17, -0.2], [0.17, 0], [0.1, 0.13], [0, 0.18]], lead, { n: 6 }); // the gutter and its row of bosses
  // the landing, its steps and the low garden walls beside them
  a.box(0, 0.9, 13.5, 5.2, -1.5, 0.3, paving, plain); a.at(0, 3.5, 0, -0.5).steps(0, 0, 7.2, 5, paving, { rise: 0.16, run: 0.36 }); for (const q of [-1, 1]) { a.box(q * 5.2, 3.75, 3.1, 0.5, -1.5, 0.75, stone, plain); p.box(q * 5.2, 3.75, 3.2, 0.62, 0.75, 0.9, lime, plain); }

  // ---- the York Street fronts: e faces the street, its x runs north
  const e = f.at(39.7, 0, 90), g = e.near, trio = (F, x, y, z, w, h, sp, n = 3, s = lancet) => { for (let i = 0; i < n; i++) F.open(x + (i - (n - 1) / 2) * sp, y, z, w, h, s, { rise: w * 0.85, m: 0.13, proud: 0.08 }); };
  const bay = x => { trio(e, x, 9.85, 0, 0.5, 1.5, 0.74); e.open(x, 5.5, 0, 2.15, 2.45, tudor, { m: 0.18, proud: 0.09 }); g.box(x, 0.1, 2.15, 0.12, 6.85, 6.97, lime, plain); e.open(x, 1.6, 0, 2.3, 2.5, grille, { rise: 0.95, m: 0, proud: 0.07 }); surround(e, x, 1.6, 0.11, 2.3, 2.5, 0.95, 0.24); }; // lancets over a hall window over an arch
  const slab = (F, x0, x1, y1, z = 0) => F.box((x0 + x1) / 2, z - 0.3, x1 - x0, 0.6, -1.5, y1, stone, { plain: true, roof: lime, sides: j => j === 2 ? false : null }), string = (F, x0, x1, y, z = 0, h = 0.2) => F.box((x0 + x1) / 2, z, x1 - x0, 0.2, y, y + h, lime, plain);
  slab(e, 2, 48.8, 12); e.box(48.65, -0.66, 0.3, 0.16, -1.5, 12, stone, { plain: true, sides: j => j === 1 || j === 2 ? null : false }); for (let i = 0; i < 14; i++) bay(3.7 + i * 3.34); for (const y of [5.05, 9.25]) string(g, 2, 48.8, y); e.box(25.4, -0.05, 46.8, 0.5, 11.9, 12.4, lead, plain); e.cap(rect(25.4, 0.1, 46.8, 0.2), 11.9, lead, { flags: k.F.PLAIN, up: false });
  slab(e, -50.3, -29.5, 13.2); f.box(35.1, 49.95, 9.3, 0.5, -1.5, 13.2, stone, { plain: true, roof: lime });  for (let i = 0; i < 4; i++) bay(-38.2 - i * 3.34); for (const y of [5.05, 9.25]) string(g, -49.9, -36.6, y); string(g, -50.3, -31.9, 12.9);
  e.open(-33.5, 5.2, 0, 1.3, 7, tracery, { rise: 1.1, m: 0.24, proud: 0.09 }); e.buttress(-35.75, 0, -1.5, 5.6, 1.5, 1.2, stone, { steps: [[5.6, 1.2]] });
  f.prism(rect(36.5, 32.3, 6.5, 5.8), 12.4, 14.7, stone, { plain: true, roof: st({ roof: '#8c8a86' }) }); // the raised corner behind its turret
  { const s = f.at(34, 28.7, 180); slab(s, -3.2, 4.7, 13.2); s.open(0.4, 5.2, 0, 1.2, 7, tracery, { rise: 1.1, m: 0.24, proud: 0.09 }); }
  // the north block: tall narrow windows in fours, set in limestone, under an arcaded parapet
  for (const [s, c, x0, x1] of [[e.at(0, 0.1), -3.1, -8, 2.05], [f.at(33.2, 9.6), 0, -4.64, 4.8]]) {
    slab(s, x0, x1, 17.6); s.box(c, 0.02, 5.9, 0.2, 5.2, 14.7, lime, front); string(s, x0, x1, 14.6, 0.02); 
    for (const u of [-2.25, -0.85, 0.85, 2.25]) { s.open(c + u, 5.7, 0.12, 0.56, 9.4, steel, { rise: 0.5, m: 0.12, proud: 0.1 }); for (const y of [8.4, 12]) s.face([[-0.28, y], [0.28, y], [0.28, y + 1.45], [-0.28, y + 1.45]].map(([b, h]) => [c + u + b, h, 0.3]), pale, { out: [0, 0, 1] }); }
    for (let i = 0, n = Math.round((x1 - x0) / 0.42); i < n; i++) if (i % 5 < 4) s.near.open(x0 + (i + 0.5) * (x1 - x0) / n, 17.62, 0.3, 0.2, 0.42, grille, { rise: 0.1, m: 0.03, proud: 0.03 });
  }
  f.box(34, -1.95, 11.7, 0.5, 11, 17.6, stone, plain); f.wall([25.58, -3.2], [25.57, -1.32], 7.6, 11, brick, plain); // towards the court, a window the porch's low roof cuts in half
  f.parapet([[28.3, 9.9], [40.1, 9.9], [40.1, -2.1], [28.3, -2.1]], 17.45, 1, stone, { th: 0.65 }); const edge = [[28.3, 9.9], [40.1, 9.9], [40.1, -2.1], [28.3, -2.1]]; f.band(offset(edge, -0.34), 17.2, 0.28, 0.4, lime); f.near.band(edge, 18.3, 0.2, 0.08, lime);
  // turrets with little copper domes on the two corners nearest the porch
  for (const [x, z, r, y, pts] of [[38.1, 8, 1.95, 19, [[1.45, 0], [1.35, 0.5], [0.85, 1.05], [0.4, 1.6], [0.12, 2]]], [38.1, 30.3, 1.7, 15, [[1.25, 0], [1.35, 0.5], [1.15, 1], [0.65, 1.4], [0.12, 1.65]]]]) {
    const o = (d, q = 8) => ngon(x, z, d, q); f.prism(o(r), -1.5, y, stone, plain); f.near.band(o(r), y - 1.7, 0.22, 0.1, lime); f.near.band(o(r), y - 0.1, 0.22, 0.12, lime); f.prism(o(r - 0.25), y, y + 0.7, lime, plain);
    for (let i = 0; i < 8; i++) { const b = (i + 0.5) * Math.PI / 4; f.near.at(x + Math.sin(b) * (r - 0.2), z + Math.cos(b) * (r - 0.2), i * 45 + 22.5).box(0, 0, 0.4, 0.4, y, y + 0.85, lime, plain); }
    f.lathe(x, z, pts.map(([d, h]) => [d, y + 0.7 + h]), copper, { n: 8, flags: k.F.ROOF }); f.spire(ngon(x, z, 0.15, 5), y + 2.4, y + 4.4, copper, { flags: k.F.TRIM });
  }
  // the low ground floor in front of the north block, and a small pavilion on either side of the porch
  f.box(37.2, 5.1, 5.9, 14.3, -1.5, 5, stone, { plain: true, roof: lime }); f.box(37.2, 27.9, 5.9, 4, -1.5, 5, stone, { plain: true, roof: lime }); for (const r of [rect(37.2, 5.1, 5.9, 14.3), rect(37.2, 27.9, 5.9, 4)]) { f.near.band(r, 4.75, 0.3, 0.12, lime); f.near.band(r, 0.3, 0.25, 0.1, lime); }
  { const s = f.at(40.15, 0, 90); trio(s, -10.4, 1.6, 0, 0.55, 1.75, 0.95, 2); trio(s, -5.05, 1.6, 0, 0.55, 1.75, 0.95); trio(s, -0.97, 1.6, 0, 0.55, 1.75, 0.95); trio(s, -27.9, 1.6, 0, 0.55, 1.75, 0.95, 2); trio(f.at(38, 12.25), 0, 1.4, 0, 0.45, 2, 0.95, 2); trio(f.at(38, 25.9, 180), 0, 1.4, 0, 0.45, 2, 0.95, 2); }
  humanitiesCourts(f, k, { brick, lime, stone, win });
}
