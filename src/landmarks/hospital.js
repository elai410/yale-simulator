// The hospital's towers and the glass laboratories on College Street, which close the view to the south west over the Green, and
// before them One Church Street.
import { ngon, offset, rect } from '../landmark-kit.js';

export const name = 'Hospital', replaces = ['w266150495'], cuts = [[[-732.7, 586.6], [-730.7, 587.7], [-731.9, 590], [-733.9, 588.9]], [[42.6, 722], [47, 722], [47, 726.5], [42.6, 726.5]], [[53, 729], [57, 729], [57, 732.6], [53, 732.6]], [[56.6, 724.5], [58.6, 724.5], [58.6, 726.5], [56.6, 726.5]]]; // 100 College Street; the scan's bay window at Smilow, the slab at One Church Street
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, punched = (w, h, sp, sill) => ({ type: 'punched', w, h, sp, sill }), ribbon = (h, sill) => ({ type: 'ribbon', w: 1.4, h, sp: 1.8, sill });
export const styles = {
  r5641557: ['concrete', { ...flat, wall: '#9c8a74', trim: '#877560', glass: '#4d6068', win: punched(1.05, 1.15, 3.4, 1.1), floorH: 4.45 }], // Smilow Cancer Hospital
  w114193509: ['concrete', { ...flat, wall: '#b3a086', trim: '#a08e75', glass: '#3f5c94', win: ribbon(1.5, 1.05), floorH: 4.1 }], // Yale New Haven Hospital
  w1123825887: ['glassy', { ...flat, wall: '#5c6a74', trim: '#4b5963', glass: '#4d6a82', win: { type: 'curtain_wall', w: 1.5, h: 3.4, sp: 1.7, sill: 0.05 }, floorH: 4.3 }], // 101 College Street
  w224146934: ['glassy', { ...flat, wall: '#7f8b88', trim: '#a3aaa8', mat: 'plain', glass: '#3a474f', win: { type: 'curtain_wall', w: 1.5, h: 2.9, sp: 1.7, sill: 1.1 }, floorH: 4.6, first: 6 }], r2894466: ['concrete', { ...flat, wall: '#ab9880', trim: '#9c8a74', mat: 'plain', glass: '#26292e', win: ribbon(1.15, 1.25), floorH: 3.05 }], // One Church Street, the Air Rights Garage
  w114193489: ['glassy', { ...flat, wall: '#8d9092', trim: '#b6b8b6', glass: '#5d6b75', win: { type: 'curtain_wall', w: 1.3, h: 3, sp: 1.5, sill: 0.6 }, floorH: 4.05 }], // 300 George Street
};
const walls = (f, ring, y0, y1, s, o) => f.prism(ring, y0, y1, s, { top: false, ...o }), slab = (f, x, z, w, d, y0, y1, s, o) => f.box(x, z, w, d, y0, y1, s, { plain: true, ...o });
const lines = (f, ring, y0, y1, step, h, out, s) => { const o = offset(ring, out); for (let y = y0; y < y1; y += step) for (let i = 0; i < o.length; i++) f.wall(o[i], o[(i + 1) % o.length], y, y + h, s, { plain: true }); }; // thin ledges drawn round a ring at every floor

// College Street's laboratories: No. 100 (2015), blue glass under pale fins, its front folded inwards; No. 101 (2024), a long slab of
// glass that ends in tan terracotta; and 300 George Street, whose plant floors the measured model lacks.
function laboratories(k) {
  const none = { type: 'none' }, pale = k.style('concrete', { ...flat, wall: '#dfdcd2', mat: 'plain', win: none }), plant = k.style('concrete', { ...flat, wall: '#85898a', trim: '#74787a', win: { type: 'louvre', w: 1, h: 2.2, sp: 1.2, sill: 0.9 }, floorH: 6.2 });
  k.home(-358, 700); let f = k.at(-358.33, 699.76, -29.31, -2.3); // +x looks at College Street
  const blue = k.style('glassy', { ...flat, wall: '#4a6176', trim: '#54697c', roof: '#b0aca2', glass: '#456788', floorH: 4.25, win: { type: 'curtain_wall', w: 1.5, h: 3.6, sp: 1.65, sill: 0.05 } });
  const all = [[-36.5, 27], [34.5, 27.5], [29.5, -6], [35.5, -18.5], [15, -28.5], [-36.5, -27]], back = [[-36.5, 27], [27.4, 27.3], [27.4, -22.4], [15, -28.5], [-36.5, -27]], upper = [[-21, 25], [27, 25], [27, -22], [15, -25], [-21, -24.5]];
  walls(f, all, -1.5, 52.9, blue, { foot: 1.2 }); f.cap(all, 52.4, blue); walls(f, back, 52.9, 56.7, blue, { foot: 52.2 }); f.cap(back, 56.2, blue); walls(f, upper, 56.2, 63.6, plant, { foot: 56.6 }); f.cap(upper, 63.4, blue); f.box(-26.3, -14, 7.5, 16, 56.2, 65.4, plant);
  lines(f, all, 9.4, 53, 4.25, 0.28, 0.4, pale); const lobby = offset(all, 0.35); f.wall(lobby[1], lobby[2], 6.4, 7.6, pale, { plain: true }); f.wall(lobby[2], lobby[3], 6.4, 7.6, pale, { plain: true });
  k.home(-267, 765); f = k.at(-266.62, 765.42, -36.39, -2.9); // -x looks at College Street
  const slab101 = k.style('glassy', { ...styles.w1123825887[1] }), tan = k.style('concrete', { ...flat, wall: '#ae9b84', trim: '#887660', mat: 'panel', glass: '#4b6072', win: punched(3.2, 3, 4.6, 0.7), floorH: 4.3, base: { h: 8.4, col: '#6b5f55' } });
  walls(f, [[-42.4, -24.3], [-42.4, -20.8], [42.6, -20.8], [42.6, -24.3]].reverse(), 10.6, 47.4, slab101, { foot: 0, sides: i => i === 1 ? false : null }); f.cap(rect(0.1, -22.5, 85, 3.6), 46.9, slab101);
  const end = [[-43.2, 28.7], [-30, 28.7], [-30, -14.7], [-49.2, -14.7], [-49.2, -5.8]]; walls(f, end, -1.5, 48.9, tan, { foot: 0, sides: i => i === 1 ? false : null }); f.cap(end, 46.95, tan);
  k.home(-328, 612); f = k.at(-327.94, 612.67, -29.08, -4.7); f.box(0, -8, 57.5, 34, 38.4, 44.4, plant, { foot: 38.6 }); f.box(-1.5, -10, 38, 20.5, 44, 50.6, plant, { foot: 44.2 });
}

// Smilow Cancer Hospital (2009): tan panels with small windows, dark strips of glass up the Park Street side, a thin roof that sails out
// over the street corner, a glass stair with a dark sign head at the back.
function smilow(k) {
  k.home(-700, 605); const f = k.at(-700.6, 605.06, -28.95, 0.8), none = { type: 'none' }; // -x is Park Street, -z the corner of the avenue
  const dark = k.style('glassy', { ...flat, wall: '#4a5552', trim: '#59625f', glass: '#48605f', floorH: 4.45, win: { type: 'curtain_wall', w: 1.2, h: 3.4, sp: 1.4, sill: 0.05 } }), pane = k.style('glassy', { ...flat, wall: '#8b9694', trim: '#b9beba', glass: '#5f7c82', floorH: 4.45, win: { type: 'curtain_wall', w: 1.5, h: 3.7, sp: 1.7, sill: 0.05 } });
  const silver = k.style('glassy', { ...flat, wall: '#a3a7a7', trim: '#8f9494', mat: 'metal', glass: '#4b5d64', win: punched(1.3, 1.3, 3, 1.2), floorH: 4.45 }), thin = k.style('glassy', { ...flat, wall: '#7b7f7d', trim: '#5c605f', mat: 'plain', win: none }), sign = k.style('glassy', { ...flat, wall: '#333c49', mat: 'plain', win: none });
  for (let i = 0; i < 6; i++) f.box(-35.05, -27.5 + i * 9.2, 0.5, 2.7, i % 2 ? 36.6 : 27.7, 62.8, dark, { foot: 23.2, top: false }); f.box(-35.9, -2.3, 2.4, 62.5, 6.6, 19.6, pane, { foot: 6.7 }); f.cap(rect(-35.9, -2.3, 2.4, 62.5), 6.6, thin, { up: false, flags: k.F.TRIM }); f.box(-35.05, -2.3, 0.4, 62, -1.5, 6.6, dark, { foot: 1.2, top: false }); f.box(-35.7, 25.5, 2.2, 9, 27.7, 45.5, silver, { foot: 27.7 }); // the glass bay over the pavement, the silver box
  const sail = [[-38.6, 32], [-29, 32], [-23, -40], [-39.6, -40]]; f.prism(sail, 64.9, 65.35, thin, { plain: true }); f.cap(sail, 64.9, thin, { up: false, flags: k.F.TRIM });
  f.box(-2.9, -25, 6.6, 5.6, 25, 65.5, pane, { foot: 23.2, top: false }); slab(f, -2.9, -25, 7, 6, 65.5, 73, sign); slab(f, -2.7, -21.9, 7, 0.6, 25, 74.4, silver); f.box(5.8, 0.5, 4.6, 1, 25, 68.6, silver, { plain: true }); f.box(-0.7, 1.4, 7.8, 1.2, 33.5, 62.6, dark, { foot: 23.2 });
}

// Yale New Haven Hospital: the measured pavilions wear their blue ribbon windows; the Children's Hospital has a helicopter deck in a blue roof.
function hospital(k) {
  k.home(-740, 672); const f = k.at(-695.34, 670.93, -28.9, 1), none = { type: 'none' }, blue = k.style('glassy', { ...flat, roof: '#5f7890', roofMat: 'metal', win: none }), deck = k.style('concrete', { ...flat, wall: '#8d8b86', roof: '#8d8b86', win: none }), white = k.style('concrete', { ...flat, wall: '#dcd8cd', roof: '#dcd8cd', mat: 'plain', win: none });
  const x = -52, z = 33; f.loft(ngon(x, z, 17, 8), 48.6, ngon(x, z, 11.5, 8), 55.2, blue); f.prism(ngon(x, z, 11.8, 8), 55, 55.6, deck, { plain: true }); f.box(x, z, 9, 2.6, 55.5, 55.72, white, { plain: true }); f.box(x, z, 2.6, 9, 55.5, 55.76, white, { plain: true });
}

// One Church Street (Douglas Orr, 1961, for the First New Haven National Bank): eight floors of glass behind white piers and fins, and
// behind them a taller slab of granite without a single window.
function oneChurch(k) {
  k.home(50, 734); const f = k.at(51.37, 738.06, -28.55, -5.4), n = f.near, none = { type: 'none' }, white = k.style('concrete', { ...flat, wall: '#dfdcd2', mat: 'plain', win: none }), granite = k.style('concrete', { ...flat, wall: '#b4aba0', trim: '#aaa196', win: none });
  const glass = k.style(...styles.w224146934), edge = k.style('glassy', { ...flat, wall: '#7b7f7d', trim: '#5c605f', mat: 'plain', win: none }), slabs = rect(-4.85, -9.1, 28.1, 10.8), out = { sides: j => j === 2 ? false : null, top: false };
  walls(f, slabs, -1.5, 55.3, granite); f.cap(slabs, 54.4, granite); f.parapet(slabs, 54.4, 0.9, granite, { th: 0.5 });
  f.wall([-26.05, -7.3], [-26.05, 13.4], -1.5, 38.3, glass, { foot: 0 }); // the west side, which the scan broke up
  for (let i = 0; i < 9; i++) slab(f, -21.75 + i * 5.29, 14.75, i % 8 ? 0.85 : 1.1, 0.5, -1.5, 38.2, white, out); // eight bays to the south
  for (const [x, turn, z0, z1] of [[-26.05, -90, -7.1, 13.2], [21.05, 90, 0, 14.3]]) for (let i = 0, m = Math.round((z1 - z0) / 1.7); i <= m; i++) { const z = z0 + (z1 - z0) * i / m, g = (i % m ? n : f).at(x, z, turn); slab(g, 0, 0.25, i % m ? 0.32 : 0.8, 0.5, i % m ? 5.4 : -1.5, 38.2, white, out); }
  const roof = [[-26.6, 13.9], [-22.9, 13.9], [-22.9, 15.4], [21.7, 15.4], [21.7, -3.7], [-26.6, -3.7]]; f.prism(roof, 38.15, 38.85, edge, { plain: true, top: false }); f.cap(roof, 38.85, granite); n.cap(roof, 38.15, white, { up: false, flags: k.F.TRIM });
}

export function build(k) { for (const make of [laboratories, smilow, hospital, oneChurch]) make(k); }
