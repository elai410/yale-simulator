// The city behind Yale: downtown New Haven's towers, as they stand over the roofs seen from Cross Campus, Old Campus and the Green.
// Plans and heights are the laser scan's; what the scan cannot tell (grooves, frames, round shafts, crowns) is modelled here.
import { offset, rect } from '../landmark-kit.js';

export const name = 'Skyline', replaces = ['w218090237', 'w169018090', 'w114615867', 'w39264081', 'm6357'];
// What the other towers are made of. (Their shapes are the scan's.)
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, punched = (w, h, sp, sill) => ({ type: 'punched', w, h, sp, sill }), sash = (w, h, sp, sill = 0.8) => ({ type: 'sash', w, h, sp, sill });
const court = ['brownBrick', { ...flat, wall: '#c8b399', base: { h: 20, col: '#b5694a' }, trim: '#d9cdb5', win: sash(1.2, 1.9, 2.9), floorH: 4.1, cornice: { h: 1.5, col: '#cfc1a8' } }];
export const styles = {
  w141129258: court, m5992: court, // Center Court
  w268206544: ['concrete', { ...flat, wall: '#a68b73', trim: '#93795f', mat: 'ribs', glass: '#4b535a', win: punched(1.5, 1.9, 4.6, 0.6), floorH: 2.9 }], // Crawford Manor (Paul Rudolph, 1966), fluted block
  w114615870: ['brownBrick', { ...flat, wall: '#7f6152', trim: '#a08d7c', win: { type: 'ribbon', w: 1.5, h: 1.45, sp: 2, sill: 0.95 }, floorH: 2.75 }], w1588999029: ['brownBrick', { ...flat, wall: '#8c6553', trim: '#c3b5a2', win: punched(2, 1.5, 3.4, 0.9), floorH: 2.6 }], // Tower One, Tower East
  w224144507: ['georgian', { ...flat, wall: '#9c5c48', win: sash(1.7, 1.7, 3.2), floorH: 3.3, base: { h: 5, col: '#d3c7b0' } }], // New Haven Hotel
};

const len = (r, i) => { const a = r[i], b = r[(i + 1) % r.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
const roof = (f, ring, y, h, s, th = 0.4) => { f.cap(ring, y, s); f.parapet(ring, y, h, s, { th }); }; // a flat roof behind its parapet
const lines = (f, ring, y0, y1, step, h, out, s, flags = 0) => { const o = offset(ring, out); for (let y = y0; y < y1; y += step) for (let i = 0; i < o.length; i++) f.wall(o[i], o[(i + 1) % o.length], y, y + h, s, { plain: true, flags }); }; // the edges of the floors, drawn round a ring

// Connecticut Financial Center (157 Church Street, 1990), the tallest: 117 m. Bundles of narrow windows with deep grooves between
// them, two corners cut back in steps, a great window high in the stone gable, and an open belvedere under a low pyramid.
function financialCenter(k) {
  k.home(256, 395); const f = k.at(256.15, 395.16, -29, -4.3), SP = 1.5, G = 1.1; // -x looks across Church Street at the Green, +z at the courthouse
  const look = { wall: '#b7a797', mat: 'panel', trim: '#c5b7a6', glass: '#38404b', roof: '#8c877f', base: null, cornice: null, floorH: 3.85 }, win = (w, h, sill, type = 'punched') => ({ win: { type, w, h, sp: SP, sill } });
  const stone = k.style('limestone', { ...look, ...win(1, 1, 1, 'none') }), shaft = k.style('limestone', { ...look, ...win(1.06, 2.3, 0.8) }), slots = k.style('limestone', { ...look, ...win(0.92, 3.3, 0.25) }), pyramid = k.style('limestone', { ...look, roof: '#8b7365', roofMat: 'metal' });
  const dark = k.style('glassy', { wall: '#4a4745', trim: '#5b5450', glass: '#333b46', win: { sp: 1.4, sill: 0.05 } });
  // one side of the plan, from (x, z) along (dx, dz): so many windows in each bundle, a groove a metre deep between two
  const side = (x, z, dx, dz, runs) => runs.flatMap((n, i) => { const P = []; if (i) { P.push([x + dz, z - dx], [x + dx * G + dz, z + dz * G - dx]); x += dx * G; z += dz * G; } P.push([x, z]); x += dx * (n * SP + 1); z += dz * (n * SP + 1); P.push([x, z]); return P; });
  const west = side(-32.2, -1.55, 0, 1, [4, 4]), step = [[22.9, 9.6], [24.6, 9.6], [24.6, 6.9], [26.4, 6.9], [26.4, 2.3]], north = [...side(32.2, 2.3, 0, -1, [4, 4]), ...side(29, -16, -1, 0, [4, 4, 12, 4, 4]), [-24.4, -14], [-24.4, -10.2], [-26.2, -10.2], [-27.9, -8.5], [-27.9, -3.4]];
  const all = [...side(-30.25, 15.5, 1, 0, [4, 4, 12, 4, 4]), [21.15, 13.2], [22.9, 13.2], ...step, ...north, [-30.35, -3.4], ...west], GABLE = 8; // GABLE: the middle bundle's edge
  const up = (r, y0, y1, s, own) => f.prism(r, y0, y1, s, { top: false, foot: 10.25, sides: i => len(r, i) < 1.3 ? { s: dark, plain: true } : own?.(i) });
  up(all, -1.5, 10.25, stone); up(all, 10.25, 75.7, shaft); up(all, 75.7, 79.55, slots); up(all, 79.55, 87.25, slots, i => i === GABLE ? { plain: true } : null);
  // above the 21st floor it parts into four: the low back, two shoulders with small pyramids of their own, the gable between them
  const back = [...step, ...north], L = [...side(-30.25, 15.5, 1, 0, [4, 4]), [-15.15, -3.5], [-30.35, -3.5], ...west], R = [...side(6.05, 15.5, 1, 0, [4, 4]), [21.15, 13.2], [22.9, 13.2], [22.9, -3.5], [6.05, -3.5]], C = [[-15.15, 14.5], [-14.05, 14.5], [-14.05, 15.5], [4.95, 15.5], [4.95, 14.5], [6.05, 14.5], [6.05, -3.6], [-15.15, -3.6]];
  up(back, 87.25, 91, stone, i => i === back.length - 1 ? false : null); f.cap(back, 89.5, stone);
  for (const [r, x] of [[L, -22.8], [R, 13.8]]) { up(r, 87.25, 91.1, slots); up(r, 91.1, 95.1, stone); f.cap(r, 93.4, stone); const q = rect(x, 5.8, 11.8, 11.6); f.prism(q, 93.4, 97.3, stone, { plain: true, top: false }); f.spire(offset(q, 0.4), 97.3, 102, pyramid); }
  up(C, 87.25, 100.4, stone); f.cap(C, 99.5, stone);
  f.open(-4.55, 81.6, 15.5, 10.2, 9.9, dark, { m: 0.55, proud: 0.12 });
  const crown = rect(-4.5, 6, 17.6, 13.8); for (const x of [-1, 0, 1]) for (const z of [-1, 1]) f.box(-4.5 + x * 7.6, 6 + z * 5.7, x ? 2.4 : 0.9, x ? 2.4 : 0.9, 99.5, 105.6, stone, { plain: true, top: false });
  f.prism(crown, 105.5, 107, stone, { plain: true, top: false }); f.cap(crown, 105.5, dark, { up: false, flags: k.F.PLAIN }); f.spire(offset(crown, 0.35), 107, 112.7, pyramid); f.box(-4.5, 6, 0.3, 0.3, 112, 121.5, dark, { plain: true });
  for (const [r, y] of [[all, 10], [all, 75.5]]) lines(f.near, r, y, y + 1, 2, 0.5, 0.12, stone, k.F.TRIM);
  const door = f.at(-32.2, 6, -90); door.box(0, 0.25, 9, 0.7, -1.5, 10.6, stone, { plain: true }); door.open(0, 0, 0.6, 4.6, 8.4, dark, { m: 0.4, proud: 0.1 });
}

// 360 State Street (Becker + Becker, 2010): a slab of 31 floors on a brick garage; white frames two storeys to a cell, dark panels between.
function state360(k) {
  k.home(352, 563); const f = k.at(352.19, 563.62, -29.66, -5.7), H = 3.13; // +x is State Street and the railway, +z Chapel Street
  const flat = { roof: '#a39f97', trim: '#e2dccf', floorH: H, parapet: 0 }, white = k.style('concrete', { ...flat, wall: '#e4dfd3', mat: 'plain', win: { type: 'none' } }), bays = k.style('concrete', { ...flat, wall: '#8f8977', trim: '#a9a391', glass: '#54686f', win: { type: 'punched', w: 2.3, h: 1.95, sp: 3.75, sill: 0.75 } });
  const dark = k.style('concrete', { ...flat, wall: '#8a8180', trim: '#6d6666', glass: '#587078', win: { type: 'punched', w: 2, h: 2.15, sp: 3.3, sill: 0.6 } }), edge = k.style('concrete', { ...flat, wall: '#4b484a', mat: 'plain', win: { type: 'none' } });
  const brick = k.style('brownBrick', { wall: '#9f6a56', trim: '#c9b79f', roof: '#a19b90', glass: '#434d4c', win: { type: 'punched', w: 5.9, h: 2.5, sp: 7.3, sill: 0.45 }, floorH: 3.6, first: 5, ground: 'storefront', doorCol: '#3d5a78', cornice: { h: 1.4, col: '#8c5a45' } }), smoke = k.style('glassy', { wall: '#3f4144', trim: '#46484b', glass: '#6d675b', win: { sp: 2.2, sill: 0.05 }, floorH: 3 });
  const shops = { flags: k.F.STREET }; // the garage, its shops, and the glass market hall on the corner
  f.prism([[-42.6, 30.6], [38, 30.6], [38, 6.4], [-42.6, 6.4]], -1.5, 21, brick, { top: false, ...shops }); f.cap(rect(-2.3, 18.5, 80.6, 24.2), 19.8, brick); f.prism([[-42.5, -12.5], [37.4, -12.5], [37.4, -30.8], [-42.5, -30.8]], -1.5, 16.7, brick, { top: false, ...shops }); f.cap(rect(-2.5, -21.6, 79.9, 18.3), 15.6, brick);
  f.box(38.3, 26.8, 8.9, 8.6, -1.5, 25.4, smoke, { flags: 0 }); f.near.band(rect(38.3, 26.8, 8.9, 8.6), 24.7, 0.9, 0.25, edge);
  for (const [x0, x1] of [[4.5, 27.3], [-31.5, -8.8]]) { // the two white frames
    const w = x1 - x0, m = (x0 + x1) / 2, q = rect(m, -2.95, w, 20.9); f.prism(q, 14, 96.8, bays, { top: false, foot: 14.4 }); roof(f, q, 96.8, 0.9, white);
    for (const a of [0, 180]) { const g = f.at(m, -2.95, a); for (let i = 0; i < 4; i++) g.box((i / 3 - 0.5) * (w - 1), 10.66, i % 3 ? 0.8 : 1, 0.4, 14, 97.9, white, { sides: j => j === 2 ? false : null }); for (let y = 20.1; y < 98; y += 2 * H) g.box(0, 10.58, w - 0.4, 0.4, y, y + 0.7, white, { sides: j => j % 2 || j === 2 ? false : null }); }
  }
  for (const [x, w, z, d, y] of [[32.6, 10.6, -3.1, 18, 88.2], [-37.05, 11.1, -3.1, 18, 88.2], [-2.15, 13.3, -2.95, 19.6, 88]]) { const q = rect(x, z, w, d); f.prism(q, 14, y - 0.9, dark, { top: false, foot: 14.4 }); roof(f, q, y - 0.9, 0.9, edge); lines(f.near, q, 17.3, y - 1, H, 0.28, 0.1, edge); }
  f.box(-2.15, -3.2, 13.3, 11.6, 87, 97.2, white); f.box(-2.7, -3.3, 24.6, 7.8, 96.8, 102.6, white);
  f.box(32.6, -3.1, 11.2, 18.6, -1.5, 17.4, white); const g = f.at(38.2, -3.1, 90); for (let i = 0; i < 5; i++) g.open((i - 2) * 3.4, i === 2 ? 0 : 1, 0, 2.2, i === 2 ? 15 : 14, smoke, { m: 0.2, proud: 0.1 }); g.near.box(0, 1.6, 7, 3.2, 4.6, 4.9, edge);
}

// Knights of Columbus (Kevin Roche John Dinkeloo, 1969): four round shafts of dark brown tile carry the floors on beams of rusting steel.
function knights(k) {
  k.home(-15, 858); const f = k.at(-14.83, 858.14, 15.23, -4.2), no = { type: 'none' };
  const tile = k.style('brownBrick', { wall: '#65463c', roof: '#5f4a43', win: no }), steel = k.style('brownBrick', { wall: '#523a32', mat: 'plain', trim: '#5a4037', roof: '#6b5a52', win: no }), glass = k.style('glassy', { wall: '#3d3532', trim: '#4a3c36', glass: '#3b4753', floorH: 4.05, win: { sp: 1.65, sill: 0.05 } });
  for (const x of [-15.4, 15.4]) for (const z of [-15.2, 15.2]) f.cyl(x, z, 4.45, -1.5, 98.2, tile, { n: 22 });
  const inner = rect(0, 0, 25.6, 25.6), outer = rect(0, 0, 29.4, 29.4); f.prism(inner, 12.6, 94, glass, { top: false, foot: 12.6 }); f.prism(rect(0, 0, 19, 19), -1.5, 12.6, glass, { top: false, foot: 0 }); f.box(0, 0, 9, 14, -1.5, 12.6, tile, { top: false });
  for (let i = 0; i < 20; i++) f.band(inner, 12.6 + i * 4.05, 1.05, 1.9, steel); f.cap(outer, 12.55, steel, { up: false, flags: k.F.TRIM });
  f.prism(outer, 94, 97.4, steel, { top: false }); f.cap(outer, 94, steel, { up: false, flags: k.F.TRIM }); f.cap(outer, 96.9, steel); f.box(0, -4, 12, 9, 96.9, 98.6, steel);
}

// 195 Church Street (1974), once the New Haven Savings Bank: a folded wall of pinkish concrete that ends in a sharp prow over the street
// corner, its stairs in a blank shaft on the Green's side.
function savingsBank(k) {
  k.home(296, 301); const f = k.at(295.55, 300.13, -27.73, -4.4), look = { wall: '#ab958a', trim: '#998479', mat: 'plain', roof: '#99928a', cornice: null, parapet: 0, floorH: 3.95 }, one = { bays: 1 }, blank = { plain: true };
  const wall = k.style('concrete', { ...look, glass: '#37414c', win: { type: 'punched', w: 1.18, h: 2.3, sp: 1.52, sill: 0.8 } }), shop = k.style('concrete', { ...look, glass: '#3d4750', win: { type: 'curtain_wall', w: 1.5, h: 3, sp: 3, sill: 0.05 } }), house = k.style('concrete', { ...look, wall: '#c8b48c', roof: '#7f9a8c', roofMat: 'metal', win: { type: 'none' } });
  const tower = [[-25.2, 1.6], [-12.6, 3], [-10.7, 3], [-8.4, 7.3], [-0.5, 8.9], [2.5, 6.3], [2.5, 3], [9.3, 3], [16.7, 1.7], [26.3, -4], [32.7, -4], [32.8, -6.3], [24.3, -18.4], [14.2, -18.45], [4.05, -18.5], [-6.1, -18.55], [-16.2, -18.6], [-27.4, -12.2], [-32.6, -11.9], [-35.1, -11.7], [-32.9, -8.8]];
  const own = i => [2, 4, 5, 18, 19].includes(i) ? blank : i === 3 ? one : null; // the stair shaft, and the solid tip of the prow
  f.prism(tower, 8.3, 71.8, wall, { top: false, foot: 8.6, sides: own }); f.cap(tower, 70.4, wall); f.prism(tower, -1.5, 8.3, shop, { top: false, foot: 0, sides: i => i > 16 && i < 20 ? false : own(i) }); // (the street runs on under the prow)
  f.wall([-27.4, -12.2], [-25.2, 1.6], -1.5, 8.3, shop, { foot: 0 }); f.cap([[-27.4, -12.2], [-35.1, -11.7], [-25.2, 1.6]], 8.3, wall, { up: false, flags: k.F.PLAIN }); f.box(-33.2, -11, 1.6, 1.6, -1.5, 8.3, wall, { plain: true, top: false });
  f.prism([[-10.7, 2.9], [-8.4, 7.25], [-0.5, 8.85], [2.5, 6.25], [2.5, 0.5], [-10.7, 0.5]], 70.4, 75.4, wall, { plain: true, roof: house }); // the shaft runs on above the roof, and plant rooms with sloping copper
  for (const [x, z, w, d, y0, y1] of [[-10.6, -9.6, 10.5, 6, 76.5, 82], [1, -5.2, 11, 7.6, 77.5, 81.5], [10.4, -9.4, 12, 9.6, 75.5, 78.5]]) { f.prism(rect(x, z, w, d), 70.4, y0, house, { top: false }); const a = w / 2, b = d / 2; f.wall([x - a, z + b], [x + a, z + b], y0, [y0, y1], house); f.wall([x + a, z - b], [x - a, z - b], y0, [y1, y0], house); f.wall([x + a, z + b], [x + a, z - b], y0, y1, house); f.face([[x - a, y0, z + b], [x + a, y1, z + b], [x + a, y1, z - b], [x - a, y0, z - b]], house, { flags: k.F.ROOF, out: [0, 1, 0] }); }
  for (const [x, w, z, d, y] of [[-15.6, 32, 8.9, 14, 22.8], [26.6, 16.8, 6.4, 20, 22.8], [9.3, 17.8, 9, 12, 7.6]]) { f.prism(rect(x, z, w, d), -1.5, y, y > 9 ? wall : shop, { top: false, foot: 0.7 }); f.cap(rect(x, z, w, d), y - 0.9, wall); } // the low wings behind it
}

export function build(k) { for (const make of [financialCenter, state360, knights, savingsBank]) make(k); }
