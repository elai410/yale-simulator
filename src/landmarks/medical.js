// The medical campus, south west of the Green: Sterling Hall of Medicine with its dome, the brick halls round it, the Anlyan Center,
// Public Health and the power house's stacks. (hospital.js: the hospital's towers and the glass laboratories.)
import { ngon, rect } from '../landmark-kit.js';

const RAD = Math.PI / 180, SHM = [-544.6, 807.4, -67.56, -0.5]; // Sterling Hall of Medicine's frame: the middle of the dome, +z down to Cedar Street
const place = r => r.map(([u, v]) => { const c = Math.cos(SHM[2] * RAD), s = Math.sin(SHM[2] * RAD); return [SHM[0] + u * c + v * s, SHM[1] - u * s + v * c]; });
export const name = 'Medical campus';
export const cuts = [rect(0.6, 0.5, 7, 8), rect(0.3, 8, 10, 2.4), rect(-13.4, 3.1, 2, 2), rect(24, 15.2, 0.6, 0.6)].map(place); // the scan's lumps of a dome and a portico, the roof left of them, and a chimney stuck in the attic's front
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, punched = (w, h, sp, sill) => ({ type: 'punched', w, h, sp, sill }), sash = (w, h, sp, sill = 0.9) => ({ type: 'sash', w, h, sp, sill });
const brick = (wall, win, floorH = 3.9, over = {}) => ['georgian', { ...flat, wall, trim: '#d6cbb5', win, floorH, cornice: { h: 0.8, col: '#d3c7b0' }, ...over }];
export const styles = {
  w180193233: brick('#8f5746', sash(1.25, 2.1, 2.9, 0.95), 4, { base: { h: 1.2, col: '#cdc2ab' } }), r5638036: brick('#925846', sash(1.5, 1.7, 3, 0.85), 3.4), w232590353: brick('#8c5846', sash(1.3, 1.8, 3), 3.5),
  ...Object.fromEntries('w232595689 w239805615 w232595695 w232595693 w249130436 w232595711 r6686998 w232590354 w232595697 w232595703 w232595688 w232595699 w232595712 w232595707 w232595687 w363786862 r14221317 w249130434 w174763823 w174712784 w232590357 w232590358'.split(' ').map((id, i) => [id, brick(['#8c5a48', '#91604d', '#875544', '#95624f'][i % 4], sash(1.3, 1.9, 3), 3.8)])), // the old hospital's and the school's brick halls
  m6642: ['concrete', { ...flat, wall: '#b3a28a', win: { type: 'none' } }], // odds and ends of the scan between them
  w232595700: ['brownBrick', { ...flat, wall: '#935844', trim: '#7c4c3d', win: punched(1.7, 1.7, 3.4, 0.9), floorH: 4.2 }],
  w232595709: ['brickGothic', { ...flat, wall: '#96584a', trim: '#e3dccd', glass: '#5c7080', win: { type: 'grid', w: 2.7, h: 2.5, sp: 4.3, sill: 0.7 }, floorH: 4.6, base: { h: 5.2, col: '#d2c6b2' }, cornice: { h: 4.4, col: '#c9b698' } }], // Anlyan Center
  w239527110: ['concrete', { ...flat, wall: '#c6b69b', trim: '#b8a88e', mat: 'plain', glass: '#3c444b', win: punched(0.75, 1.2, 3.65, 0.9), floorH: 4.1 }], // Public Health
};
const DARK = ['glassy', { ...flat, wall: '#4c4a44', trim: '#57554e', glass: '#3c464e', win: { type: 'curtain_wall', w: 1.7, h: 5.4, sp: 1.83, sill: 0.4 }, floorH: 7 }];
const walls = (f, ring, y0, y1, s, o) => f.prism(ring, y0, y1, s, { top: false, ...o });
const slab = (f, x, z, w, d, y0, y1, s, o) => f.box(x, z, w, d, y0, y1, s, { plain: true, ...o });

// Sterling Hall of Medicine (Day and Klauder, 1925): a limestone court curving back from Cedar Street to a portico of four Corinthian
// columns, over it an eight-sided drum and a green dome. +z looks down at the street.
function sterlingHall(k) {
  k.home(-544, 808); const f = k.at(...SHM), n = f.near, ZC = 20.6; // the court is a half circle about (0, ZC)
  const look = { ...flat, wall: '#cfc6b3', trim: '#dad1be', roof: '#a39c90', glass: '#56646f', floorH: 4, parapet: 0 }, stone = k.style('limestone', { ...look, win: sash(1.1, 1.9, 3.6, 1) });
  const tall = k.style('limestone', { ...look, win: { type: 'sash', w: 1.3, h: 2.8 } }), door = k.style('limestone', { ...look, doorCol: '#5a4a3c', win: { type: 'door' } }), wheel = k.style('limestone', { ...look, glass: '#4a4f50', win: { type: 'rose' } }), red = k.style('georgian', { wall: '#955b48' }), dark = k.style(...DARK);
  const copper = k.style('limestone', { ...look, roof: '#7c9890', roofMat: 'tile' }), pale = k.style('limestone', { ...look, wall: '#e2dac5', trim: '#e6dfcc', mat: 'plain', win: { type: 'none' } }), iron = k.style('limestone', { ...look, wall: '#d8cdb2', trim: '#d8cdb2', mat: 'plain', glass: '#6b675b', doorCol: '#f0d9a6', win: { type: 'none' } });
  // half the plan mirrored: the flat pavilion's corner, the curve in seven pieces (from a0 to a1 degrees off the axis), the wall behind the portico
  const plan = (R, a0, a1, xl, xr) => { const l = Array.from({ length: 8 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 7) * RAD; return [-R * Math.sin(a), ZC - R * Math.cos(a)]; }), z = l[0][1]; return [[xl, 4], [xl, z], ...l, ...l.map(p => [-p[0], p[1]]).reverse(), [xr, z], [xr, 4]]; };
  const main = plan(14.95, 78, 29.2, -26.5, 25.3), attic = plan(15.4, 67.5, 28.3, -26, 24.95), blank = { plain: true }, one = { bays: 1, low: 5 };
  walls(f, main, -1.5, 13.8, stone, { foot: 1.5, sides: i => i === 19 ? false : i === 1 || i === 17 ? { bays: 2, low: 8.5 } : i === 9 ? { bays: 3, low: 4.5 } : [3, 5, 7, 11, 13, 15].includes(i) ? one : blank });
  walls(f, attic, 13.8, 18.7, stone, { foot: 14.1, sides: i => i === 19 ? false : i === 1 || i === 17 ? { bays: 2 } : [4, 7, 11, 14].includes(i) ? { bays: 1 } : blank });
  const behind = [[-27.9, 0.8], [-27.9, 11.5], [-16, 11.5], [-10, 6.5], [-3, 5.5], [-3, -7.3], [-4.2, -7.7], [-8.2, -6.4], [-9.5, -4.8], [-21.6, -0.4]]; walls(f, behind, 3.5, 18.2, red, { foot: 1.5, sides: i => i > 0 && i < 5 ? false : null }); f.cap(behind, 18.2, stone);
  f.cap(main, 14.2, stone); f.cap(attic, 17.9, stone); f.band(main, 13.6, 0.85, 0.6, stone); f.band(attic, 18.3, 0.5, 0.35, stone); n.band(main, 9.2, 0.22, 0.12, stone); n.band(main, 10.15, 0.18, 0.1, stone); n.band(main, 1, 0.9, 0.15, stone);
  const gablet = (g, y, w, h, d) => { g.face([[-w / 2, y, d], [w / 2, y, d], [0, y + h, d]], stone, { flags: k.F.TRIM, out: [0, 0, 1] }); for (const t of [-1, 1]) g.face([[t * w / 2, y, d], [0, y + h, d], [0, y + h, 0], [t * w / 2, y, 0]], stone, { flags: k.F.TRIM, out: [t, 1, 0] }); g.face([[-w / 2, y, d], [w / 2, y, d], [w / 2, y, 0], [-w / 2, y, 0]], stone, { flags: k.F.TRIM, out: [0, -1, 0] }); };
  for (const t of [-1, 1]) {
    for (const i of [3, 5, 7]) { const a = main[i], b = main[i + 1], g = f.at(t * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -t * Math.atan2(a[0] + b[0], 2 * ZC - a[1] - b[1]) / RAD); g.open(0, 2.3, 0, 1.3, 2.8, tall, { m: 0.18, proud: 0.08 }); if (i === 7) gablet(g.near, 5.6, 2.3, 0.75, 0.4); }
    const x = t < 0 ? -20.6 : 20, g = f.at(x, 17.49), arch = [[-2.4, 1], [2.4, 1], ...Array.from({ length: 11 }, (_, i) => [2.4 * Math.cos(i * Math.PI / 10), 6.1 + 2.4 * Math.sin(i * Math.PI / 10)])]; // a brick arch let into each pavilion
    g.face(arch.map(p => [p[0], p[1], 0.05]), red, { out: [0, 0, 1] }); g.open(0, 1.4, 0.05, 1.8, 3, tall, { m: 0.18, proud: 0.07 }); g.open(0, 5.7, 0.05, 1.3, 1.9, tall, { m: 0.15, proud: 0.07 }); gablet(g.near, 4.7, 2.7, 0.7, 0.4);
    for (const px of [-t * 5.2, t * 4.7]) { slab(f, x + px, 17.65, 1.15, 0.35, -1.5, 13.6, stone); slab(n, x + px, 17.7, 1.4, 0.55, 12.2, 13.5, stone); }
  }
  // the portico
  slab(f, 0, 9.9, 15.6, 4.9, -1.5, 1.8, stone); f.at(0, 12.35, 0, 1).steps(0, 0, 15.6, 5, stone); for (const x of [-6.2, -2.1, 2.1, 6.2]) { f.column(x, 11.05, 1.8, 12, 0.62, stone, { n: 12, order: 'corinthian' }); slab(n, x, 7.65, 1.1, 0.3, 1.8, 12, stone); }
  for (const t of [-1, 1]) slab(f, t * 7.4, 7.2, 2, 1.2, 14.2, 18.4, stone); // blocks where the portico's roof meets the attic
  slab(f, 24.8, 15.3, 1.2, 2, 14.2, 19.2, stone); // the attic's end, round a corner of the measured roof
  const beam = rect(0, 9.75, 14.2, 4.3); walls(f, beam, 12, 13.8, stone, blank); f.cap(beam, 12, stone, { up: false, flags: k.F.TRIM }); f.band(beam, 13.6, 0.85, 0.55, stone); f.at(0, 9.2, 90).gable(0, 0, 5.5, 14.9, 14.4, 3.7, stone, { ov: 0.4 });
  f.open(0, 1.8, 7.55, 1.8, 3.5, door, { m: 0.3, proud: 0.12 }); for (const x of [-4.77, 4.77]) f.open(x, 2.5, 7.55, 1.3, 2.5, tall, { m: 0.2, proud: 0.08 }); slab(n, 0, 8.05, 3.5, 1, 5.7, 6.75, stone); gablet(n.at(0, 7.55), 8.9, 2.2, 0.7, 0.35);
  // the drum, a carved wheel on each side; the dome; the lantern with its weather vane
  const drum = ngon(0, -0.3, 7.7, 8); walls(f, drum, 17.8, 22.9, stone, blank); f.cap(drum, 23, stone); f.band(drum, 22.3, 0.75, 0.5, stone); n.band(drum, 18.9, 0.3, 0.2, stone);
  for (let i = 0; i < 8; i++) { const g = f.at(0, -0.3, i * 45).at(0, 7.114); slab(g.near, 0, 0, 2.5, 0.12, 19.35, 21.85, pale); g.open(0, 19.65, 0.06, 1.9, 1.9, wheel, { m: 0.12, proud: 0.05 }); }
  f.cyl(0, -0.3, 6.85, 22.9, 23.4, stone, { n: 24 }); f.dome(0, -0.3, 6.6, 23.4, 5.2, copper, { n: 24, m: 6 });
  f.cyl(0, -0.3, 1.6, 28.2, 28.9, pale, { n: 12 }); walls(f, ngon(0, -0.3, 1.15, 8), 28.8, 31.4, pale, blank); f.dome(0, -0.3, 1.25, 31.4, 1.1, pale, { n: 12, m: 3, flags: k.F.PLAIN }); for (let i = 0; i < 4; i++) slab(n.at(0, -0.3, 45 + i * 90), 0, 1.15, 0.4, 0.7, 28.8, 30.9, pale); n.band(ngon(0, -0.3, 1.15, 8), 31.1, 0.35, 0.25, pale);
  n.ball(0, -0.3, 32.7, 0.3, pale); slab(n, 0, -0.3, 0.12, 0.12, 32.8, 35.6, dark); n.face([[-1, 34.6, -0.3], [0.9, 34.5, -0.3], [0.9, 35.1, -0.3]], dark, { out: [0, 0, 1] }); n.face([[-1, 34.6, -0.3], [0.9, 34.5, -0.3], [0.9, 35.1, -0.3]], dark, { out: [0, 0, -1] });
  // the pale iron gates at both ends of the court: urns on open-work piers, a swept arch with a lantern
  for (const t of [-1, 1]) { const g = n.at(t * 12.6, 21.2, 0, 1), y = x => 4.5 + 1.5 * (1 - Math.cos(Math.PI * (1 - Math.min(1, Math.abs(x) / 1.6)))) / 2;
    for (const x of [-2, 2]) { slab(g, x, 0, 0.8, 0.8, -2.5, 0.6, stone); slab(g, x, 0, 0.7, 0.7, 0.6, 4.1, iron); g.band(rect(x, 0, 0.7, 0.7), 3.9, 0.3, 0.12, iron); g.lathe(x, 0, [[0.12, 4.1], [0.12, 4.35], [0.3, 4.75], [0.3, 4.95], [0.05, 5.4]], iron, { n: 8 }); }
    for (let i = 0; i < 8; i++) { const a = -1.6 + i * 0.4, b = a + 0.4; for (const z of [-1, 1]) g.face([[a, y(a), z * 0.06], [b, y(b), z * 0.06], [b, y(b) + 0.45, z * 0.06], [a, y(a) + 0.45, z * 0.06]], iron, { out: [0, 0, z] }); g.face([[a, y(a) + 0.45, 0.06], [b, y(b) + 0.45, 0.06], [b, y(b) + 0.45, -0.06], [a, y(a) + 0.45, -0.06]], iron, { out: [0, 1, 0] }); }
    walls(g, ngon(0, 0, 0.3, 6), 6.1, 6.9, iron, { plain: true, flags: k.F.GLOW }); g.spire(ngon(0, 0, 0.42, 6), 6.9, 7.3, iron); g.cap(ngon(0, 0, 0.3, 6), 6.1, iron, { up: false });
    const w = t < 0 ? 11.4 : 10.2, x = t * (2.4 + w / 2); slab(g, x, 0, w, 0.45, -2.5, 0.45, stone); for (const h of [0.6, 1.45]) slab(g, x, 0, w, 0.1, h, h + 0.1, iron); for (let i = Math.floor(w / 0.42); i >= 0; i--) g.face([[x - w / 2 + i * 0.42, 0.45, 0], [x - w / 2 + i * 0.42 + 0.17, 0.45, 0], [x - w / 2 + i * 0.42 + 0.17, 1.5, 0], [x - w / 2 + i * 0.42, 1.5, 0]], iron, { out: [0, 0, 1] }); }
}

// 60 College Street, the School of Public Health (Philip Johnson, 1964): blank concrete between tall fins that stand up over the roof.
function publicHealth(k) {
  k.home(-398, 751); const f = k.at(-397.46, 751.27, -31.63, -2.6), s = k.style('concrete', { ...flat, wall: '#cbbba0', mat: 'plain', win: { type: 'none' } });
  f.box(0, 0.95, 62.6, 17.7, -1.5, 6.9, k.style(...DARK), { foot: 0.3 }); // the glass hall under the raised floors
  for (const x of [-30.35, -25.6, -18.3, -11, -3.7, 3.5, 10.8, 18.3, 25.6, 30.35]) for (const t of [-1, 1]) slab(f, x, t < 0 ? -8.9 : 9.4, Math.abs(x) > 30 ? 2.2 : 2.05, 3.4, -4.5, 38.3, s, { roof: s });
}

// The power house's stacks, seen over the roofs from everywhere: two of brick, two slim ones of steel.
function stacks(k) {
  const red = k.style('brownBrick', { wall: '#8a5543', win: { type: 'none' } }), steel = k.style('glassy', { wall: '#b4b6b2', mat: 'plain', win: { type: 'none' } }), cap = k.style('brownBrick', { wall: '#5f4238', win: { type: 'none' } });
  for (const [x, z, h] of [[-473.5, 873.5, 38.6], [-462, 891, 40]]) { k.home(x, z); const f = k.at(x, z, 0, 0); f.lathe(0, 0, [[2.35, -1.5], [1.75, h - 3]], red, { n: 14 }); f.lathe(0, 0, [[1.8, h - 3], [1.8, h - 0.4], [1.5, h], [0, h]], cap, { n: 14 }); }
  k.home(-445, 847); const f = k.at(-445, 847, 0, 0); for (const x of [-1.25, 1.25]) f.cyl(x, x * -0.35, 0.85, 0, 41, steel, { n: 10 });
}

export function build(k) { for (const make of [sterlingHall, publicHealth, stacks]) make(k); }
