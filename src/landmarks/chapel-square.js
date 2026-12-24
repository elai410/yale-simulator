// South of the Green: the Chapel Square block (1966), whose hotel and office tower the measured city lacks, the old Taft hotel at
// College and Chapel, and Crown Towers. All plans and heights are read off the laser scan.
import { rect } from '../landmark-kit.js';

export const name = 'Chapel Square', replaces = ['w218538618', 'w142280418', 'm6333', 'w77226662'];
const HIDE = j => j === 2 ? false : null; // a box set against a wall needs no back
const lines = (f, r, y0, y1, step, h, out, s) => { for (let y = y0; y < y1; y += step) f.band(r, y, h, out, s); };

// The Omni Hotel and 900 Chapel Street stand on one brown brick podium with deep concrete eaves; a garage deck runs along its middle.
function chapelSquare(k) {
  k.home(44, 534); const f = k.at(44.55, 533.74, -28.71, -4), no = { type: 'none' }; // -z looks at the Green over Chapel Street, -x is Temple Street
  const flat = { roof: '#a09a8f', cornice: null, base: null, parapet: 0 }, brick = k.style('brownBrick', { ...flat, wall: '#7b5b4a', trim: '#c2b69f', win: no, first: 4.4, ground: 'storefront', doorCol: '#4d5b50' }), concrete = k.style('concrete', { ...flat, wall: '#c3b7a0', trim: '#c8bca6', mat: 'plain', win: no });
  const deck = k.style('concrete', { ...flat, wall: '#b8ad99', mat: 'plain', glass: '#3b3f42', win: { type: 'ribbon', w: 1, h: 1.35, sp: 6, sill: 1.15 }, floorH: 3.1 }), shade = k.style('glassy', { ...flat, wall: '#3b3a39', trim: '#4a4846', glass: '#363e45', win: { sp: 2.4, sill: 0.05 }, floorH: 3.2 });
  const hotel = k.style('concrete', { ...flat, wall: '#cbc0ad', trim: '#ded5c4', mat: 'plain', glass: '#5a656d', win: { type: 'punched', w: 1.62, h: 1.95, sp: 2.1, sill: 0.62 }, floorH: 2.87 }), hotelEnd = k.style('glassy', { ...flat, wall: '#55504b', trim: '#8d857a', glass: '#4d575e', win: { sp: 2.35, sill: 0.05 }, floorH: 2.87 }), office = k.style('glassy', { ...flat, wall: '#3a3735', trim: '#4b4642', glass: '#393a38', win: { sp: 1.9, sill: 0.05 }, floorH: 3.6 });
  const all = rect(-0.6, 0, 99, 147); f.prism(all, -1.5, 9, brick, { roof: concrete, flags: k.F.STREET }); f.band(all, 7.3, 1.9, 1, concrete); f.near.band(all, 4.5, 0.7, 0.55, concrete);
  for (const [x, z, w, d, y, s] of [[-34.5, 4, 24, 116, 12.3, brick], [9.5, 12, 23, 96, 13.1, brick], [8.5, -18, 19.5, 17, 19.8, brick], [32, 12, 12.4, 108, 20.4, deck]]) f.box(x, z, w, d, 9, y, s, { roof: concrete });
  for (let i = -4; i <= 4; i++) f.near.box(-50.4, i * 15.5, 0.9, 2.2, -1.5, 7.4, concrete, { top: false }); // the piers on Temple Street

  const H = rect(-29.5, 22.2, 40.4, 24.2); f.prism(rect(-29.5, 22.2, 37, 21), 12.3, 15.4, shade, { top: false, foot: 12.3 }); f.cap(H, 15.4, concrete, { up: false, flags: k.F.TRIM }); // the hotel, lifted off the podium
  f.prism(H, 15.4, 58.45, hotel, { top: false, sides: i => i % 2 ? { s: hotelEnd } : { bays: 19 } }); f.prism(H, 58.45, 59.3, concrete, { top: false }); f.cap(H, 58.6, concrete); f.box(-29.5, 21.8, 26, 9.4, 58.6, 63.3, hotelEnd, { plain: true, roof: concrete });
  for (const a of [0, 180]) { const g = f.near.at(-29.5, 22.2, a); for (let i = 0; i <= 19; i++) g.box((i / 19 - 0.5) * 40.1, 12.2, 0.24, 0.34, 15.4, 59.1, concrete, { sides: HIDE }); }

  const O = rect(8.5, -57.2, 66, 21.6); f.box(8.5, -57.2, 62, 18, 9, 12.4, shade, { top: false }); f.cap(O, 12.4, office, { up: false, flags: k.F.PLAIN }); // the office tower: bronze glass, ten floors
  f.prism(O, 12.4, 48.4, office, { top: false }); f.prism(O, 48.4, 49.3, office, { top: false, plain: true }); f.cap(O, 48.5, concrete); f.box(8.5, -53.2, 20.6, 17.6, 12.4, 55.9, brick, { plain: true });
  for (const t of [-1, 1]) for (const z of [-64, -57.2, -50.4]) f.box(8.5 + t * 33.2, z, 0.8, 1.1, 12.4, 50.6, office, { plain: true });
}

// The Taft (1911): dark brick between a limestone foot with shops and a head of white terracotta arches under a deep cornice.
function taft(k) {
  k.home(-105, 407); const f = k.at(-104.83, 406.6, -29.42, 0.7), sash = (w, h, sill) => ({ type: 'sash', w, h, sp: 3.3, sill }); // -x is College Street, -z Chapel Street
  const pale = { wall: '#d9ccb3', mat: 'ashlar', trim: '#e6dcc6', base: null, cornice: null, roof: '#a19b90', roofMat: 'flat' }, brick = k.style('georgian', { wall: '#7b5344', trim: '#dccfb7', base: null, cornice: null, roof: '#a19b90', roofMat: 'flat', floorH: 3.36, win: sash(1.35, 1.95, 0.75), door: 0 });
  const foot = k.style('limestone', { ...pale, win: { type: 'punched', w: 1.5, h: 3.2, sp: 3.3, sill: 1 }, floorH: 5.6, first: 4.6, ground: 'storefront', doorCol: '#4a5a4c' }), mezz = k.style('limestone', { ...pale, win: sash(1.3, 1.7, 0.8), floorH: 3.4 }), head = k.style('limestone', { ...pale, win: { type: 'arched', w: 1.9, h: 4.9, sp: 3.3, sill: 0.5 }, floorH: 6.2 }), stone = k.style('limestone', { ...pale, win: { type: 'none' } });
  const parts = [[[[-18.6, 16.3], [-1.7, 16.3], [-1.7, -14.4], [-18.6, -14.4]], 47.6, 46.4], [[[-18.8, -14.4], [5.2, -14.4], [5.2, -31.3], [-18.8, -31.3]], 50.6, 49.4], [[[-18.8, 31.3], [21.7, 31.3], [21.7, 16.3], [-18.8, 16.3]], 51.9, 50.8]];
  for (const [r, top, y] of parts) {
    f.prism(r, -1.5, 10.2, foot, { top: false, foot: 0, flags: k.F.STREET }); f.prism(r, 10.2, 13.9, mezz, { top: false, foot: 10.4 }); f.prism(r, 13.9, 37.45, brick, { top: false, foot: 13.9 });
    f.prism(r, 37.45, 44.3, head, { top: false, foot: 37.8 }); f.prism(r, 44.3, top, stone, { top: false }); f.cap(r, y, stone);
    f.band(r, 13.3, 0.6, 0.35, stone); f.band(r, 37.1, 0.5, 0.35, stone); f.band(r, 44.4, 1.1, 1.1, stone, { slope: 0.2 }); f.near.band(r, 43.6, 0.8, 0.45, stone); f.near.band(r, top - 0.4, 0.4, 0.2, stone);
  }
  f.box(1.7, 0.7, 6.9, 30.2, -1.5, 10.7, foot, { flags: k.F.STREET, roof: stone }); f.box(-6.4, -5.4, 6, 9.8, 46.4, 54.4, brick); f.box(-6.4, 5.4, 5.8, 13, 46.4, 51, stone); f.box(0.5, 23.4, 9, 8.2, 50.8, 56.1, brick);
  f.box(-20.3, 0.5, 3, 31.6, 3.3, 4.1, stone); f.cap(rect(-20.3, 0.5, 3, 31.6), 3.3, stone, { up: false, flags: k.F.TRIM }); for (let i = 0; i < 7; i++) f.near.box(-21.5, -14.5 + i * 5, 0.35, 0.35, -1.5, 3.3, stone, { top: false }); // the long marquee
}

// Crown Towers (1967): strips of glass and balconies in brown brick, behind a cream concrete frame whose ribs open out under the roof.
function crownTowers(k) {
  k.home(-391, 472); const f = k.at(-390.98, 471.67, -28.19, -0.7), H = 2.72, W = 41.4, D = 21.4, q = rect(0, 0, W, D);
  const base = { wall: '#7d5f50', trim: '#8f7767', roof: '#99938a', floorH: H }, strip = (glass, w) => k.style('brownBrick', { ...base, glass, win: { type: 'punched', w, h: 2.27, sp: 4.2, sill: 0.2 } }), window = strip('#83919a', 2.1), balcony = strip('#454a4d', 2.5), end = strip('#7b8991', 1.7), cream = k.style('concrete', { wall: '#d6c8ab', mat: 'plain', trim: '#d6c8ab', roof: '#a39c90', win: { type: 'none' } });
  for (const [a, n, w, d] of [[0, 9, W, D / 2], [90, 4, D, W / 2], [180, 9, W, D / 2], [270, 4, D, W / 2]]) {
    const g = f.at(0, 0, a), b = w / n; for (let i = 0; i < n; i++) g.wall([(i - n / 2) * b, d], [(i + 1 - n / 2) * b, d], -1.5, 60.4, n < 5 ? end : i % 2 || i === 0 || i === 8 ? window : balcony, { bays: 1, foot: 2.4 }); // which bays have balconies: the third, fifth and seventh
    for (let i = 0; i < n; i++) { const x = (i - n / 2) * b, r = (w, z) => rect(x, d + z, w, w); g.box(x, d + 0.2, i ? 0.5 : 1.3, i ? 0.7 : 1.3, -1.5, 57.6, cream, { top: false }); g.loft(rect(x, d + 0.2, i ? 0.5 : 1.3, i ? 0.7 : 1.3), 57.6, r(i ? 1.7 : 2.4, 0.55), 60.6, cream, { flags: k.F.PLAIN }); }
  }
  lines(f.near, q, 2.1, 60, H, 0.22, 0.14, cream); f.box(0, 0, W + 3, D + 3, 60.6, 61.7, cream); f.cap(rect(0, 0, W + 3, D + 3), 60.6, cream, { up: false, flags: k.F.TRIM }); for (const x of [-13.9, 13.8]) f.box(x, 1, 6.5, 4.8, 61.7, 64.3, window, { plain: true });
}

export function build(k) { for (const make of [chapelSquare, taft, crownTowers]) make(k); }
