// Yale's Central Power Plant (Day & Klauder, 1917-18, and enlarged since) between Tower Parkway and Ashmun Street: brick ranges with tall
// stone-framed windows, a great front under a curved gable, two stacks, and the later cooling towers on top behind coloured screens.
// Its volumes are the measured ones; the fronts, the gable, the screens and the stacks (which the scan lost) are added, after an aerial
// photograph. Its neighbours along Tower Parkway, Baker Hall, the Ray Tompkins House and the Lanman Center, are the measured ones in their materials.
import { ngon, offset, rect } from '../landmark-kit.js';
import { gabled, orders, rake } from './gothic-parts.js';

export const name = 'Central Power Plant';
const AT = [-119.57, -301.90, -30.44], BRICK = '#96594a', STONE = '#cdbfa5', GYM = '#b8ae99';
const none = { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, dorm = ['brickGothic', { wall: '#94574a', trim: '#d2c5ad', roof: '#92959a', roofMat: 'slate', win: { type: 'sash', w: 1.25, h: 1.65, sp: 2.7, sill: 0.95 }, floorH: 3.15, base: { h: 0.7, col: '#c3b59b' }, crenel: 0, parapet: 0, eave: 0.35, door: 1, doorCol: '#4b3a30' }];
const TAN = { wall: GYM, trim: '#c9c0aa', roof: '#7f8486', roofMat: 'slate', win: { type: 'tudor', w: 1.9, h: 1.85, sp: 3.4, sill: 0.9 }, floorH: 3.25, crenel: 0, parapet: 0, eave: 0.25, door: 1, doorCol: '#54402f' };
export const styles = {
  w292388134: ['brickGothic', { wall: BRICK, trim: STONE, roof: '#7c766e', roofMat: 'flat', win: none, base: { h: 0.75, col: '#bdaf96' }, cornice: { h: 0.4, col: STONE }, crenel: 0, parapet: 0.6, eave: 0, door: 0 }],
  w363777519: ['gothic', TAN],
  r6084167: dorm, w363784581: dorm, m2457: dorm, m6238: ['brickGothic', { ...dorm[1], roof: '#c3b9a6', roofMat: 'flat', win: { type: 'arched', w: 1.4, h: 1.45, sp: 2.3, sill: 0.86 }, floorH: 2.9, cornice: { h: 0.2, col: '#d2c5ad' }, eave: 0.1, door: 0, base: null }],
  w349615679: ['brownBrick', { wall: '#a07c66', trim: '#8b8780', roof: '#a8a297', roofMat: 'flat', glass: '#5b7079', win: { type: 'curtain_wall', w: 4.6, h: 4.2, sp: 6.3, sill: 2.4 }, floorH: 8.2, base: { h: 1, col: '#b8ae99' }, cornice: { h: 0.4, col: '#c3b9a5' }, crenel: 0, parapet: 0.5, eave: 0, door: 0 }],
};

const at = ([X, Z, a], [x, z]) => { const c = Math.cos(a * Math.PI / 180), d = Math.sin(a * Math.PI / 180); return [X + x * c + z * d, Z - x * d + z * c]; };
const BAKER = [-151.48, -357.65, 16.92], RAY = [-371.26, -300.09, 33];
export const cuts = [[BAKER, -29.4, -24.3], [[-333.43, -352.26, 33.35], -69.9, 29.05]].map(([F, x, z]) => rect(x, z, 0.8, 0.8).map(p => at(F, p))); // a false spike on Baker Hall's roof; a strip of the Ray Tompkins House's front that the scan set apart

export function build(k) {
  k.home(-116, -285); const f = k.at(...AT, 3), plain = { plain: true }, front = { plain: true, sides: j => j === 2 ? false : null }, open = { ...front, top: false }, T = { flags: k.F.TRIM };
  const st = (o = {}) => k.style('brickGothic', { wall: BRICK, trim: STONE, roof: '#7c766e', roofMat: 'flat', base: null, crenel: 0, door: 0, ...o }), tone = (c, mat = 'plain') => st({ wall: c, roof: c, trim: c, mat }), win = (type, o) => st({ win: { type, w: 2, h: 4, sp: 9, sill: 1 }, glass: '#4b5660', ...o });
  const brick = st(), stone = tone(STONE, 'ashlar'), red = tone('#b0604b', 'panel'), white = tone('#dcd6c9', 'ribs'), deck = tone('#8e8a83'), dark = tone('#4d4d4f'), big = win('grid', { trim: '#5b564f' }), tudor = win('tudor'), louvre = win('louvre', { doorCol: '#6d675f' }), gate = win('door', { doorCol: '#5a4738' });
  const home = (x, z) => k.home(...f.pt([x, 0, z]).filter((_, i) => i !== 1));

  // a range on the street: brick piers with stone weatherings, and between them tall windows under flat stone arches, on a stone plinth
  const range = (F, x0, x1, top, n, { w = 2.9, foot = 2.1, spring = 4.6, D = 0.42 } = {}) => {
    const c = (x0 + x1) / 2, L = x1 - x0, b = (L - 1) / n, m = F.near, arch = foot + spring + 0.55;
    F.box(c, 0, L, 2 * D, -1.5, foot, brick, open); m.box(c, 0, L + 0.1, 2 * D + 0.24, -1.5, 0.75, stone, front); m.box(c, 0, L, 2 * D + 0.2, foot - 0.28, foot, stone, front);
    F.arches([x0 + 0.5, D], [x1 - 0.5, D], foot, top - 0.4, brick, { n, w, spring, rise: 0.55, depth: 0.34, back: false }); for (const x of [x0 + 0.25, x1 - 0.25]) F.box(x, 0, 0.5, 2 * D, foot, top - 0.4, brick, open);
    F.box(c, -0.1, L + 0.1, 2 * D + 0.46, top - 0.4, top + 0.25, stone, front);
    for (let i = 0; i < n; i++) { const x = c + (i - (n - 1) / 2) * b; F.open(x, foot, D - 0.3, w - 0.12, spring + 0.5, big, { rise: 0.5, m: 0 }); m.box(x, D + 0.02, w + 0.7, 0.14, arch, arch + 0.34, stone, front); for (const q of [-1, 1]) m.box(x + q * (w / 2 + 0.17), D + 0.02, 0.34, 0.14, foot, arch, stone, front); }
    for (let i = 0; i <= n; i++) m.buttress(c + (i - n / 2) * b, D, -1.5, top - 1.1, 0.8, 0.62, brick, { steps: [[foot, 0.62], [top - 3.4, 0.45], [top - 1.1, 0.2]] });
  };
  home(33, 11); range(f.at(33.4, 10.95, 90), -13.2, 13.25, 9.85, 5); range(f.at(28.2, 24.2), -5.05, 5.15, 9.6, 2);
  home(-11, 25); range(f.at(-10.9, 25.1), -7.6, 7.55, 13.1, 3, { spring: 7.6 }); range(f.at(-30.75, 10.4, 270), -8.9, 8.9, 9, 3, { spring: 3.9 });
  for (const [x, z] of [[-20.25, 27.9], [-23.65, 26.7], [-26.55, 25.4], [-29.25, 24.2], [-32, 23]]) { f.near.open(x, 2, z, 1.3, 2.5, tudor, { m: 0.24, proud: 0.12 }); } // the low steps beside it
  home(20, 24); for (const y of [4.8, 8.2, 11.6]) for (const [x, z] of [[19.5, 24.2], [21.7, 24.2], [-1.3, 25.1]]) f.near.open(x, y, z, 1.05, 1.65, tudor, { m: 0.2, proud: 0.12 });

  { // ---- the great front: a window 9 m tall over the gate, and a curved gable on high shoulders
    home(9, 26); const g = f.at(8.8, 25.3), m = g.near, W = 3.05; g.box(0.5, -1.7, 17.4, 3.4, -1.5, 20.2, brick, plain); m.box(0.5, 0, 17.5, 0.5, -1.5, 0.9, stone, front);
    g.arches([-W, 0.5], [W, 0.5], 3.3, 13.5, stone, { n: 1, w: 4.1, spring: 8.8, rise: 0.6, depth: 0.42, back: false }); g.box(0, 0, 2 * W, 1, -1.5, 3.3, stone, open); g.open(0, 3.3, 0.1, 4, 9.35, big, { rise: 0.58, m: 0 }); g.cap(rect(0, 0.25, 2 * W, 0.5), 13.5, stone);
    m.box(0, 0.55, 4.5, 0.34, 3.05, 3.35, stone, front); g.open(0, 0, 0.5, 2.9, 2.75, gate, { m: 0.3, proud: 0.1 }); g.at(0, 0.5, 0, -0.32).steps(0, 0, 3.4, 2, stone, { rise: 0.16, run: 0.4 }); f.pave(rect(8.8, 26.6, 4.4, 2.1));
    m.face([[-1.3, 13.5, 0.4], [1.3, 13.5, 0.4], [0, 14.75, 0.4]], stone, { ...T, out: [0, 0, 1] }); for (const q of [-1, 1]) { rake(m, q * 1.45, 13.5, 0, 14.85, 0.5, 0.1, 0.2, stone); g.buttress(q * (W + 0.05), 0, -1.5, 14.4, 0.7, 0.95, stone, { steps: [[6, 0.95], [11, 0.8], [14.4, 0.4]] }); }
    for (const x of [-7.4, 8.05]) for (const y of [4.8, 8.2, 11.6]) m.open(x, y, 0, 1.05, 1.65, tudor, { m: 0.2, proud: 0.12 });
    const R = 5, P = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [-R * Math.cos(a), 20.2 + 2.6 * Math.sin(a)]; }); // the gable
    g.face(P.map(([x, y]) => [x, y, 0]), brick, { flags: k.F.PLAIN, out: [0, 0, 1], uv: P }); g.face(P.map(([x, y]) => [x, y, -0.6]), brick, { flags: k.F.PLAIN, out: [0, 0, -1], uv: P }); for (let i = 0; i < 12; i++) rake(g, ...P[i], ...P[i + 1], 0.16, -0.75, 0.26, stone);
    for (const [x, w] of [[-6.6, 3.3], [7.1, 4.3]]) g.box(x, -0.3, w, 0.95, 20.2, 20.48, stone, plain);
    m.open(0, 19.05, 0, 2.3, 1.7, tudor, { m: 0.18, proud: 0.12 }); m.box(0, 0.12, 3.7, 0.3, 18.62, 18.88, stone, front);
  }

  // ---- the storey of cooling towers on both blocks: white ribbed screens, red panels, and fans in round housings
  home(9, 10); const screen = (ring, y0, y1, s) => f.prism(ring, y0, y1, s, { plain: true, top: false }), fans = (xs, zs, y) => { for (const x of xs) for (const z of zs) { f.cyl(x, z, 2.15, y, y + 1.3, white, { n: 12 }); f.near.cap(ngon(x, z, 1.8, 12), y + 1.36, dark, { flags: k.F.TRIM }); } };
  const A = rect(9.3, 10.85, 19.3, 22.6), B = rect(-10.95, 9.15, 12.7, 19.4); // the right block and the left one
  screen(A, 15, 20.4, brick); screen(A, 20.4, 27.1, white); f.cap(A, 26.4, deck); fans([4.6, 13.9], [4, 10.6, 17.2], 26.4); f.near.band(A, 20.3, 0.35, 0.14, stone);
  for (const [x, w] of [[2.35, 6.2], [16.25, 6.2]]) f.box(x, 19.6, w, 5.5, 20.4, 25.1, red, plain);
  home(-11, 10); screen(offset(B, -0.1), 12.9, 19.4, brick); f.prism(B, 19.4, 23.5, red, plain); screen(offset(B, -0.35), 23.5, 26.9, white); f.cap(offset(B, -0.35), 26.2, deck); fans([-14.2, -7.9], [4.6, 13.6], 26.2); for (const y of [14.4, 16.2, 18]) f.near.band(offset(B, -0.1), y, 0.32, 0.12, stone);

  // ---- the two stacks, 46.5 m tall: square brick towers with a gabled pier up each face, stepped buttresses at the corners and an eight-sided crown
  for (const [x, z] of [[-1.8, -7], [19.8, -7.5]]) {
    home(x, z); const c = f.at(x, z), cut = (w, d) => [[-w, d], [w, d], [d, w], [d, -w], [w, -d], [-w, -d], [-d, -w], [-d, w]], P = { flags: k.F.PLAIN }, D = 1.92, brown = st({ wall: '#7d574c' }), slit = win('lancet', { glass: '#3e4046' });
    c.prism(cut(0.97, 1.76), -1.5, 43.8, brown, { plain: true, roof: stone }); c.loft(cut(0.7, 1.7), 43.8, cut(0.66, 1.62), 45.5, brown, P); c.loft(cut(0.66, 1.62), 45.5, cut(0.74, 1.8), 45.8, stone, P); c.prism(cut(0.74, 1.8), 45.8, 46.5, brown, { ...plain, roof: stone });
    c.near.band(cut(0.97, 1.76), 43.45, 0.35, 0.14, stone); c.near.band(cut(0.74, 1.8), 46.2, 0.32, 0.08, stone); c.near.cap(cut(0.5, 1.2), 46.56, dark, { flags: k.F.TRIM });
    for (const a of [0, 90, 180, 270]) {
      const s = c.at(0, 0, a), e = c.at(0, 0, a + 45), n = s.near, m = e.near;
      gabled(s, 0, 1.76, 1.94, -1.5, 38.4, 0.18, brown, stone, { h: 1.6, cope: 0.6 }); n.open(0, 41.7, 1.76, 0.36, 1.25, slit, { rise: 0.3, m: 0.27, proud: 0.07 }); n.open(0, 44.1, 1.69, 0.5, 1.15, slit, { rise: 0.4, m: 0.13, proud: 0.08 });
      e.box(0, D + 0.31, 1.12, 0.62, -1.5, 22.7, brown, open); e.face([[-0.56, 22.7, D + 0.62], [0.56, 22.7, D + 0.62], [0.56, 23.1, D + 0.4], [-0.56, 23.1, D + 0.4]], stone, { ...T, out: [0, 1, 1] }); gabled(e, 0, D, 1.06, 22.7, 31.1, 0.5, brown, stone, { h: 1.05, cope: 0.26 }); gabled(e, 0, D, 1, 31.1, 35.9, 0.3, brown, stone, { h: 0.95, cope: 0.24 }); m.box(0, D + 0.04, 0.15, 0.2, 36.7, 38.3, stone, plain);
    }
  }

  // ---- what the scan got wrong next door: the eaves of the Ray Tompkins House's front (with its door), and a corner of Baker Hall's roof
  { k.home(-374, -292); const h = k.at(...RAY, 2.3), s = k.style('gothic', TAN); h.wall([-17.95, 7], [-1.2, 6.95], -1, 9.7, s, { foot: 0, door: true }); h.pave(rect(-11.28, 8.6, 1.8, 3.2)); h.near.box(-9.6, 7.1, 16.7, 0.3, 9.46, 9.66, k.style('gothic', { ...TAN, wall: TAN.trim }), front); h.face([[-17.95, 9.65, 7.26], [-1.2, 9.65, 7.22], [-1.2, 11.1, 5.75], [-17.95, 11.1, 5.75]], s, { flags: k.F.ROOF, out: [0, 1, 0.6] }); }
  { k.home(-166, -375); const b = k.at(...BAKER, 3.4), s = k.style(...dorm), c = b.at(23.05, -13.45, -51.5), near = c.near, lime = k.style('brickGothic', { ...dorm[1], wall: dorm[1].trim, mat: 'ashlar', base: null });
    for (const P of [[[-33.1, 11.75, -19.5], [-31.63, 15.15, -26.95], [-31, 15.65, -26.7]], [[-31, 15.6, -26.7], [-31.63, 15.15, -26.95], [-26.72, 10.9, -28.46], [-25.9, 10.2, -28.2], [-29.1, 15.1, -22.2], [-29.4, 15.4, -21.1]]]) b.face(P, s, { flags: k.F.ROOF, out: [0, 1, 0] });
    b.wall([-26.71, -28.43], [-31.76, -26.88], -1, [10.85, 15.1], s, { foot: 0 }); b.wall([-25.9, -28.2], [-26.7, -28.4], -1, [10.1, 10.85], s, { foot: 0, plain: true });
    k.home(-137, -377); c.box(0.02, 0, 8.85, 0.18, -1.5, 3.35, k.style(...styles.m6238), { plain: true, sides: j => j > 1 ? false : null }); c.arches([-2.2, 0.6], [2.2, 0.6], -1.5, 3.45, lime, { n: 1, w: 2.6, spring: 3.1, rise: 1.5, depth: 0.5 }); c.near.box(0, 0.3, 4.4, 0.6, 3.45, 3.5, lime, plain); gabled(c, 0, 0, 4.4, 3.4, 3.5, 0.62, lime, lime, { h: 1.9 });
    const o = orders(near, 0, 0.6, 2.6, -1.5, 3.1, 1.5, lime, { n: 2, step: 0.18, deep: 0.16 }); near.open(0, 0, o.z, 2 * o.r, 1.6 + o.q, gate, { rise: o.q, m: 0 }); } // the stone portal in the corner of Baker Hall's court, on a plain wall (it would cut two of the drawn windows in half)

  // ---- the block behind, turned to the cemetery's corner: louvres under its roof
  for (const [x, z, a] of [[8.45, -22.65, 135], [-4.9, -23.7, 225]]) { const s = f.at(x, z, a); home(x, z); for (let i = -1; i <= 1; i++) { s.near.open(i * 3.7, 8.4, 0, 2.7, 3, louvre, { m: 0.22, proud: 0.14 }); s.near.open(i * 3.7, 2.6, 0, 1.5, 2.4, tudor, { m: 0.22, proud: 0.12 }); } }
}
