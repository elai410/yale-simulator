// Two tall blocks of brick flats west of York Street, which stand over the roofs of the colleges and of Chapel Street.
import { rect } from '../landmark-kit.js';

export const name = 'Tall flats', replaces = ['w141129263']; // Madison Towers
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, punched = (w, h, sp, sill) => ({ type: 'punched', w, h, sp, sill }), none = { type: 'none' };
export const styles = {
  w114134157: ['brownBrick', { ...flat, wall: '#b07c5e', trim: '#d8d2c5', win: punched(1.9, 1.5, 3.6, 0.9), floorH: 2.69 }], // University Towers
};
const slab = (f, x, z, w, d, y0, y1, s, o) => f.box(x, z, w, d, y0, y1, s, { plain: true, ...o });

// University Towers (100 York Street): a long brick slab; each end has a strip of dark glass between two columns of white balconies.
// The measured model stops at the main roof, so the top floor under its thin white lid is added.
function universityTowers(k) {
  k.home(-480, 393); const f = k.at(-480, 393, -29.57, -0.1), brick = k.style('brownBrick', { ...styles.w114134157[1], win: { type: 'none' } }), white = k.style('concrete', { ...flat, wall: '#dfdcd2', mat: 'plain', win: { type: 'none' } });
  const dark = k.style('glassy', { ...flat, wall: '#32383c', trim: '#474d50', glass: '#4f5f68', floorH: 2.69, win: punched(1.25, 1.7, 1.5, 0.65) });
  for (const [turn, a, b, z] of [[0, -9.3, 8.9, 36.2], [180, -7.7, 10.2, 36.3]]) { // the south end, and the north one, taken to be like it
    const g = f.at(0, 0, turn), n = g.near; g.wall([a, z + 0.12], [b, z + 0.12], -1.5, 43.1, brick, { plain: true }); g.wall([-4.3, z + 0.24], [3.2, z + 0.24], 2.9, 42.5, dark, { foot: 2.9 });
    for (let i = 0; i < 15; i++) for (const [x0, x1] of [[a + 0.3, -4.4], [3.3, b - 0.3]]) { const y = 2.9 + i * 2.69, x = (x0 + x1) / 2, w = x1 - x0; slab(n, x, z + 0.85, w, 1.45, y - 0.2, y, white, { sides: j => j === 2 ? false : null }); n.cap(rect(x, z + 0.85, w, 1.45), y - 0.2, white, { up: false, flags: k.F.TRIM });
      slab(n, x, z + 1.52, w, 0.06, y + 0.14, y + 1, white); n.wall([x - 0.9, z + 0.18], [x + 0.9, z + 0.18], y, y + 2.1, dark, { plain: true }); }
  }
  f.box(-0.2, 0, 12.4, 64.6, 41.9, 45.2, dark, { foot: 42.1, top: false }); slab(f, -0.2, 0, 13.6, 66, 45.2, 45.55, white); f.cap(rect(-0.2, 0, 13.6, 66), 45.2, white, { up: false, flags: k.F.TRIM }); slab(f, -0.4, -1.5, 11.6, 13, 45.5, 49.4, brick);
}

// Madison Towers (111 Park Street): sixteen floors under a grid of pale lines towards Park Street, deep loggias between grey slabs and
// fins on the other side, balconies on both ends. (From photographs of three sides; the south end is taken to be like the north one.)
function madisonTowers(k) {
  k.home(-567, 365); const f = k.at(-566.89, 364.96, -28.71, -1), n = f.near, H = 2.645, TOP = 42.3, Y = i => 2.62 + i * H, look = { ...flat, wall: '#8f6a56', trim: '#7d7870' }, foot = Y(0), blank = { plain: true }; // -x looks at Park Street
  const brick = k.style('brownBrick', { ...look, win: punched(2.6, 1.55, 3.71, 0.55), floorH: H }), low = k.style('brownBrick', { ...look, win: punched(0.8, 1.25, 1.95, 0.75) }), glass = k.style('glassy', { ...flat, wall: '#3a3f42', trim: '#565c5e', glass: '#56666e', win: { type: 'curtain_wall', w: 1.3, h: 2.05, sp: 1.6, sill: 0.1 }, floorH: H });
  const pale = k.style('concrete', { ...flat, wall: '#dfdcd2', mat: 'plain', win: none }), grey = k.style('concrete', { ...flat, wall: '#8d9392', trim: '#8d9392', roof: '#8d9392', mat: 'plain', win: none }), dark = k.style('concrete', { ...flat, wall: '#6f6c69', mat: 'plain', win: none });
  const west = (a, b, y0, y1, s, o, g = f, x = -11) => g.wall([x, a], [x, b], y0, y1, s, o), east = (a, b, y0, y1, s, o, g = f, x = 11) => g.wall([x, b], [x, a], y0, y1, s, o);
  // Park Street: twelve bays between two plainer ends, the entrance under a flat canopy
  west(-35, 35, -1.6, foot, low, { foot: 0 }); for (const [a, b] of [[-35, -28.9], [-28.9, -22.8], [-22.8, 22.8], [22.8, 28.9], [28.9, 35]]) west(a, b, foot, TOP, brick);
  for (let i = -6; i < 7; i++) slab(n, -11.06, i * 3.74, 0.12, 0.2, foot, TOP, pale, { top: false, sides: j => j === 1 ? false : null }); for (let i = 0; i < 16; i++) west(-22.44, 22.44, Y(i) - 0.19, Y(i) - 0.01, pale, blank, n, -11.07);
  slab(f, -13, 0.4, 4, 9.8, 2.8, 3.25, grey); f.cap(rect(-13, 0.4, 4, 9.8), 2.8, grey, { up: false, flags: k.F.TRIM }); west(-2.8, 3.6, -0.5, 2.4, glass, { foot: -0.3 }, n, -11.08);
  // the other side: loggias, their floors running on across the wall as thin grey edges, over a recessed ground floor on columns
  for (const [a, b] of [[-35, -28.9], [-28.9, -22.8], [-22.8, -17], [-4.4, 4.4], [17, 22.8], [22.8, 28.9], [28.9, 35]]) east(a, b, foot, TOP, brick);
  for (const s of [-1, 1]) { const a = s < 0 ? -17 : 4.4, b = s < 0 ? -4.4 : 17; east(a, b, foot, TOP, glass, {}, f, 9.3); f.wall([11, b], [9.3, b], foot, TOP, brick, blank); f.wall([9.3, a], [11, a], foot, TOP, brick, blank); for (let i = 0; i < 15; i++) { east(a, b, Y(i) + 0.12, Y(i) + 1.05, dark, blank, n, 11.04); west(a, b, Y(i) + 0.12, Y(i) + 1.05, dark, blank, n, 11.04); }
    slab(f, 11.2, s * 22.8, 0.5, 0.75, -1.6, TOP + 0.1, grey); east(...(s < 0 ? [-35, -22.8] : [22.8, 35]), -1.6, foot, low, { foot: 0 }); }
  for (let i = 0; i < 16; i++) { const y = Y(i), r = rect(10.25, 0, 1.9, 45.6); east(-22.8, 22.8, y - 0.28, y, grey, blank, f, 11.2); f.cap(r, y - 0.28, grey, { up: false, flags: k.F.TRIM }); if (i < 15) f.cap(r, y, grey, { flags: k.F.TRIM }); }
  east(-22.8, 22.8, -1.6, foot, low, { foot: 0 }, f, 9.3); f.wall([11, 22.8], [9.3, 22.8], -1.6, foot, low, blank); f.wall([9.3, -22.8], [11, -22.8], -1.6, foot, low, blank); for (const z of [-17, -10.7, -4.4, 4.4, 10.7, 17]) slab(f, 10.85, z, 0.45, 0.45, -1.6, 2.4, pale, { top: false });
  for (const z of [-28.9, 28.9]) for (let i = 0; i < 15; i++) { west(z - 1.6, z + 1.6, Y(i) + 1.55, Y(i) + 1.97, glass, blank, n, -11.06); east(z - 1.6, z + 1.6, Y(i) + 1.55, Y(i) + 1.97, glass, blank, n, 11.06); } // the slits of the kitchens
  // the ends: two windows, two glass doors and two balconies on every floor, one long canopy over them
  for (const turn of [0, 180]) {
    const g = f.at(0, 0, turn), m = g.near; g.wall([-11, 35], [11, 35], -1.6, foot, low, { foot: 0 }); for (const [a, b] of [[-11, -4.4], [-4.4, 4.4], [4.4, 11]]) g.wall([a, 35], [b, 35], foot, TOP, brick, a > -11 && b < 11 ? {} : blank);
    slab(g, 0, 36.1, 18.8, 2.2, 41.95, 42.38, grey, { sides: j => j === 2 ? false : null }); g.cap(rect(0, 36.1, 18.8, 2.2), 41.95, grey, { up: false, flags: k.F.TRIM });
    for (const s of [-1, 1]) { m.wall([s * 5.4 - 1.13, 35.07], [s * 5.4 + 1.13, 35.07], foot, 41.9, glass); const X = s * 6.1, a = X - 3.15, b = X + 3.15;
      for (let i = 0; i < 15; i++) { const y = Y(i), t = y + 0.98, bar = (p, q, N) => { for (const w of [1, -1]) m.face([[p[0], t, p[1]], [q[0], t, q[1]], [q[0], t + 0.08, q[1]], [p[0], t + 0.08, p[1]]], dark, { out: N.map(v => v * w) }); }; slab(m, X, 35.95, 6.3, 1.9, y - 0.22, y, grey, { sides: j => j === 2 ? false : null }); m.cap(rect(X, 35.95, 6.3, 1.9), y - 0.22, grey, { up: false, flags: k.F.TRIM });
        bar([a, 36.85], [b, 36.85], [0, 0, 1]); bar([a, 35], [a, 36.85], [1, 0, 0]); bar([b, 35], [b, 36.85], [1, 0, 0]); } }
  }
  // the roof: brick parapets that stand back between the ends, two stair heads, a grey shed that slopes down to the lifts, a chimney
  f.cap([[-11, 35], [11, 35], [11, 22.8], [11.2, 22.8], [11.2, -22.8], [11, -22.8], [11, -35], [-11, -35]], TOP, brick); f.parapet([[-11, 35], [11, 35], [11, 17], [9.6, 17], [9.6, -17], [11, -17], [11, -35], [-11, -35], [-11, -22.8], [-10.4, -22.8], [-10.4, 22.8], [-11, 22.8]], TOP, 1.1, brick);
  for (const [x, z, w, d, y] of [[1, -23.3, 5, 6.4, 45.6], [1.5, 22.5, 5, 8.6, 45.8], [2.6, 4.8, 2.6, 2.8, 54.1]]) slab(f, x, z, w, d, TOP, y, brick);
  const A = -6.8, B = 6, z0 = -14.7, z1 = -3.2; f.wall([B, z0], [A, z0], TOP, 51.2, grey, blank); f.wall([B, z1], [B, z0], TOP, [48.2, 51.2], grey, blank); f.wall([A, z0], [A, z1], TOP, [51.2, 48.2], grey, blank); f.face([[A, 48.2, z1], [B, 48.2, z1], [B, 51.2, z0], [A, 51.2, z0]], grey, { flags: k.F.ROOF, out: [0, 1, 0] }); slab(f, -0.4, 1.7, 11.4, 9.8, TOP, 50.9, grey);
}

export function build(k) { for (const make of [universityTowers, madisonTowers]) make(k); }
