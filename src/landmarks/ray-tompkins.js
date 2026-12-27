// The Ray Tompkins House beside the gym (1932), its front on Tower Parkway and its end on Dixwell Avenue. The volumes are the measured ones; what faces the
// two streets comes from two photographs: Gilbane's of the whole front (about 2025) and Yale Athletics' of the porch (by 2020). The back is in neither and keeps the measured walls.
import { ngon, rect } from '../landmark-kit.js';
import { archRing, chimney, gardenWall, lantern, oriel } from './college-parts.js';

export const name = 'Ray Tompkins House';
const RAY = [-371.26, -300.09, 33], TAN = { wall: '#b8ae99', trim: '#c9c0aa', roof: '#7f8486', roofMat: 'slate', win: { type: 'tudor', w: 1.9, h: 1.85, sp: 3.4, sill: 0.9 }, floorH: 3.25, crenel: 0, parapet: 0, eave: 0.25, door: 0, doorCol: '#54402f' };
export const styles = { w363777519: ['gothic', TAN] };
const at = ([X, Z, a], [x, z]) => { const c = Math.cos(a * Math.PI / 180), d = Math.sin(a * Math.PI / 180); return [X + x * c + z * d, Z - x * d + z * c]; };
export const cuts = [rect(-69.9, 29.05, 0.8, 0.8).map(p => at([-333.43, -352.26, 33.35], p))]; // a strip of the front that the scan set apart

export function build(k) {
  k.home(-374, -292); const F = k.F, h = k.at(...RAY, 2.3), plain = { plain: true }, front = { plain: true, sides: j => j === 2 ? false : null }, OUT = [0, 0, 1], T = { flags: F.TRIM };
  const st = o => k.style('gothic', { ...TAN, base: null, ...o }), none = { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, stone = st({ win: none }), lime = st({ win: none, wall: TAN.trim, roof: TAN.trim, mat: 'ashlar' }), roof = st({ win: none }), tone = c => st({ win: none, wall: c, trim: c, roof: c, mat: 'plain' });
  const win = (type, o = {}) => st({ win: { type, w: 2, h: 3, sp: 9, sill: 1 }, glass: '#4b5660', ...o }), tudor = win('tudor'), lancet = win('lancet'), tracery = win('tracery'), wood = win('door', { doorCol: '#a5753f' }), dark = win('door', { doorCol: '#4a3a2c' }), louvre = win('louvre', { doorCol: '#7c8688', trim: '#8d9698' }), lead = tone('#7c8688');
  // a flat gabled wall standing on the measured one, its slopes coped; P: from the foot at the left, over the top, to the foot at the right
  const gableWall = (f, P, z, th = 0.5) => { f.face(P.map(p => [...p, z]), stone, { out: OUT }); f.face(P.map(p => [...p, z - th]), stone, { out: [0, 0, -1] }); for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], up = Math.abs(b[0] - a[0]) > 0.05, o = [a[1] - b[1], b[0] - a[0], 0], e = up ? 0.08 : 0, y = up ? 0.12 : 0;
    f.face([[a[0], a[1] + y, z + e], [b[0], b[1] + y, z + e], [b[0], b[1] + y, z - th - e], [a[0], a[1] + y, z - th - e]], up ? lime : stone, { flags: up ? F.TRIM : F.PLAIN, out: up ? o : [Math.sign(i - 1), 0, 0] }); if (up) f.near.face([[a[0], a[1] - 0.16, z + e], [b[0], b[1] - 0.16, z + e], [b[0], b[1] + y, z + e], [a[0], a[1] + y, z + e]], lime, { ...T, out: OUT }); } };
  const butt = (f, x, z, w, d, y1, y2 = y1 * 0.62) => { f.box(x, z + d / 2, w, d, -1.5, y2, stone, { ...front, top: false }); f.loft(rect(x, z + d / 2, w, d), y2, rect(x, z + d * 0.3, w, d * 0.6), y2 + 0.45, lime, T); f.box(x, z + d * 0.3, w, d * 0.6, y2 + 0.4, y1 - 0.5, stone, { ...front, top: false }); f.loft(rect(x, z + d * 0.3, w, d * 0.6), y1 - 0.5, rect(x, z + 0.02, w, 0.04), y1, lime, T); };
  const lights = (f, x, y, z, n, H, { sp = 0.82, w = 0.62, s = tudor, rise = 0, ...o } = {}) => { for (let i = 0; i < n; i++) f.open(x + (i - (n - 1) / 2) * sp, y, z, w, H, s, { rise, m: 0.1, proud: 0.05, ...o }); };
  const notched = (f, x0, x1, y, z, n) => { const L = (x1 - x0) / n; for (let i = 0; i < n; i++) f.box(x0 + (i + 0.5) * L, z - 0.2, L - 0.14, 0.56, y - 0.38, y, lime, plain); }; // a parapet's coping, cut by narrow slots

  // ---- the gable at the corner: a two-storey bay of stone, four round-headed lights wide, under a notched parapet
  { const z = 7.95, n = h.near, c = -22.3; gableWall(h, [[-27.1, -1.5], [-27.1, 11.9], [-26.3, 12.2], [-23.3, 15.9], [-18.9, 10.9], [-18.3, 10.6], [-18.3, -1.5]], z);
    const R = [[c - 2, z], [c - 1.45, z + 0.95], [c + 1.45, z + 0.95], [c + 2, z]]; h.prism(R, -1.5, 9.8, stone, { plain: true, sides: j => j === 3 ? false : null }); for (const [y, H, d] of [[1.5, 0.22, 0.12], [4.75, 0.18, 0.1], [5.25, 0.18, 0.1], [8.75, 0.24, 0.16]]) n.band(R, y, H, d, lime);
    h.prism(R, 1.72, 4.75, lime, { plain: true, sides: j => j === 3 ? false : null, top: false }); for (const [y, H] of [[1.85, 2.75], [5.55, 2.95]]) { for (const t of [-1, 1]) { lights(h, c + t * 0.72, y, z + 0.98, 2, H, { sp: 0.63, w: 0.52, s: lancet, rise: 0.26 }); n.open(c + t * 1.725, y, z + 0.475, 0.62, H, lancet, { turn: t * 60, rise: 0.31, m: 0.1, proud: 0.07 }); } }
    notched(n, c - 1.5, c + 1.5, 10.15, z + 0.95, 5); lights(h, c, 9.95 + 0.35, z, 4, 1.1, { sp: 0.74, w: 0.6 }); lights(h, -23, 12.7, z, 2, 1.25, { sp: 0.66, w: 0.48, s: lancet, rise: 0.2 }); butt(h, -26.6, z, 0.9, 0.55, 8.9); butt(h, -18.75, z, 0.8, 0.5, 7.4); }

  // ---- the hall between the gables: a door under a tall window, three great pointed windows between buttresses, one more narrow window
  { const z = 7.05, n = h.near; h.wall([-18.3, z], [-1.25, z], -1.5, 9.9, stone, { plain: true }); h.face([[-18.3, 9.55, 6.9], [-1.25, 9.55, 6.9], [-1.25, 11.1, 5.75], [-18.3, 11.1, 5.75]], roof, { flags: F.ROOF, out: [0, 1, 0.6] }); h.wall([-1.25, z - 0.4], [-18.3, z - 0.4], 9.4, 9.9, stone, plain); notched(n, -18.3, -1.25, 10.05, z, 15); n.box(-9.8, z + 0.08, 17, 0.16, 8.75, 8.93, lime, front);
    for (const x of [-14, -10.15, -6.3]) { h.open(x, 0.95, z, 2, 6.3, tracery, { rise: 1.1, m: 0.16, proud: 0.04 }); archRing(h, x, z, 2.36, 0.75, 6.15, 1.28, 0.3, 0.24, lime); n.box(x, z + 0.06, 2, 0.14, 3.1, 3.75, lime, front); n.box(x, z + 0.14, 2.9, 0.28, 0.55, 0.8, lime, front); }
    for (const x of [-15.95, -12.08, -8.22, -4.4]) butt(h, x, z, 0.62, 0.7, 8.3, 5.6);
    h.open(-17.1, 3.25, z, 1.05, 3.8, tudor, { m: 0.16 }); h.open(-17.1, 0, z, 1.25, 2.15, wood, { m: 0.2, proud: 0.08 }); h.open(-2.8, 2.4, z, 1.05, 4.7, tudor, { m: 0.16 }); h.pave(rect(-17.1, 8.7, 1.7, 3.2)); }

  // ---- the gabled wing that comes forward: a bow window on a carved foot, three lights over it, two in the gable; the pointed door in the corner beside it
  { const z = 10.2, n = h.near; gableWall(h, [[1.75, -1.5], [1.75, 11.3], [6.1, 17], [10.85, 11], [10.85, -1.5]], z); h.wall([1.72, 6.9], [1.72, z], -1.5, 10.9, stone, plain); h.wall([10.88, z], [10.88, 7.7], -1.5, 10.6, stone, plain);
    oriel(h, 6.3, z, 2.7, 0.85, 4.9, 8.3, [[5.2, 2.3]], stone, tudor, { foot: 1.6, c: 0.7 }); lights(h, 6.3, 9.1, z, 3, 1.5, { sp: 0.86, w: 0.66 }); lights(h, 6.2, 12.6, z, 2, 1.3, { sp: 0.66, w: 0.48, s: lancet, rise: 0.2 }); h.open(6.3, 0.95, z, 0.95, 2, lancet, { rise: 0.5, m: 0.16 }); butt(h, 10.3, z, 0.8, 0.6, 7); butt(h, 2.3, z, 0.8, 0.5, 6.4);
    const w = h.at(1.72, 8.55, -90); lights(w, 0, 4.7, 0, 2, 2.2, { sp: 0.8 }); lights(w, 0, 8.3, 0, 3, 1.25, { sp: 0.72, w: 0.55 });
    h.wall([10.85, 8], [15.4, 8], -1.5, 7.6, stone, plain); h.open(13, 0.1, 8, 1.5, 2.95, wood, { rise: 0.9, m: 0.1, proud: 0.03 }); archRing(h, 13, 8, 1.7, -0.3, 2.15, 1, 0.2, 0.3, lime); archRing(h, 13, 8, 2.1, -0.3, 2.15, 1.22, 0.2, 0.18, lime); n.box(13, 8.1, 3, 0.2, 4.2, 4.75, lime, front); lantern(h, 14.5, 3.6, 8.1, { r: 0.18, h: 0.5 }); butt(h, 15.1, 8, 0.7, 0.75, 5.6, 3.4); }

  // ---- the porch: pointed arches with doors of wooden lattice, stepped buttresses, a parapet with slots, glass roofs behind it. The photograph shows three arches; the last bay is left plain
  { const z = 6.15, x0 = 15.4, x1 = 30.2, p = 3.75, n = h.near, lattice = tone('#6b5038'), holes = tone('#26282b'); h.arches([x0, z], [x0 + 3 * p, z], -1.5, 5.1, stone, { n: 3, w: 2.55, spring: 3.4, rise: 1.25, depth: 0.55, back: false, trim: lime }); h.wall([x0 + 3 * p, z], [x1, z], -1.5, 5.1, stone, plain); h.wall([x1, z], [x1, 3.2], -1.5, 5.1, stone, plain);
    h.face([[x0, 4.7, z - 0.1], [x1, 4.7, z - 0.1], [x1, 5, 3.25], [x0, 5, 3.25]], tone('#8aa39a'), { flags: F.ROOF, out: [0, 1, 0] }); notched(n, x0, x1, 5.45, z, 13);
    for (let i = 0; i < 3; i++) { const x = x0 + (i + 0.5) * p, Z = z - 0.55; archRing(h, x, z, 2.75, 0.2, 1.9, 1.35, 0.28, 0.1, lime); h.open(x, 0, Z, 2.6, 3.25, holes, { rise: 1.3, m: 0, proud: 0.01 });
      const head = t => { const q = Math.abs(t) / 1.3; return 1.95 + 1.25 * Math.sqrt(1 - q * q * 0.94); }; for (let j = -4; j <= 4; j++) { const t = j * 0.3; n.box(x + t, Z + 0.05, j ? 0.12 : 0.16, 0.07, 0, head(t), lattice, front); } for (let y = 0.05; y < 3; y += 0.31) { let W = 1.3; while (head(W) < y + 0.1 && W > 0.2) W -= 0.05; n.box(x, Z + 0.045, 2 * W, 0.06, y, y + 0.1, lattice, front); } }
    for (let i = 1; i <= 3; i++) butt(h, x0 + i * p, z, 0.8, 0.75, 4.9, 2.9); lantern(h, x0 + p, 2.6, z + 0.75, { r: 0.17, h: 0.5 }); h.pave([[11, 8.2], [15.4, 8.2], [15.4, 6.2], [28, 6.2], [28, 8.6], [11, 10.4]], '#a8a08e', 'slabs'); }

  // ---- the end on Dixwell Avenue: a tall oriel over a pointed door; beside it the great chimney, from the ground up, and a low rubble wall
  { const d = h.at(-30.6, -1.3, -90), n = d.near; gableWall(d, [[-4.3, -1.5], [-4.3, 9.6], [0, 14.8], [4.3, 9.6], [4.3, -1.5]], 0.05, 0.4); oriel(d, 0, 0.05, 2.5, 0.75, 5.1, 9.4, [[5.5, 2.6]], stone, tudor, { foot: 1.3, c: 0.6 }); d.open(0, 9.75, 0.05, 1.3, 1.15, tudor, { m: 0.12 }); d.open(0, 0.35, 0.05, 1.25, 2.9, wood, { rise: 0.9, m: 0.1 }); archRing(d, 0, 0.05, 1.45, 0, 2.35, 1, 0.24, 0.22, lime); n.box(0, 0.6, 1.9, 1.1, -0.5, 0.18, lime, plain);
    h.wall([-30.6, 3], [-27.1, 3], -1.5, 9.4, stone, plain); h.open(-29.7, 1.6, 3, 0.55, 1.4, tudor, { m: 0.12 }); chimney(h, -27.9, 3.7, 1.5, 1.4, -1.5, 16.6, stone, { trim: lime, cap: 3 }); gardenWall(h, [[-30.7, 3.2], [-30.7, 7.3], [-27.2, 8.1]], 1.05, stone, lime, { th: 0.45 }); }
  chimney(h, -15.2, 4, 1.4, 1.1, 10, 16, stone, { trim: lime, cap: 1.7 });
  // the lantern on the ridge: eight louvred sides, lead, a weathervane
  { const c = h.at(-23.4, -0.6), n = c.near; c.prism(ngon(0, 0, 0.95, 8), 14.6, 16.1, lead, plain); n.band(ngon(0, 0, 0.95, 8), 16, 0.16, 0.1, lead); c.prism(ngon(0, 0, 0.8, 8), 16.1, 18.1, lead, plain); for (let i = 0; i < 8; i++) n.at(0, 0, i * 45).open(0, 16.3, 0.76, 0.44, 1.6, louvre, { m: 0.03, proud: 0.03 }); n.band(ngon(0, 0, 0.8, 8), 18, 0.18, 0.12, lead); c.dome(0, 0, 0.8, 18.1, 0.7, lead, { n: 12, m: 4, flags: F.PLAIN });
    n.cyl(0, 0, 0.035, 18.7, 20.6, lead, { n: 5 }); n.box(0, 0, 0.9, 0.04, 19.9, 19.96, lead, plain); n.box(0.25, 0, 0.5, 0.03, 20.1, 20.4, lead, plain); }
}
