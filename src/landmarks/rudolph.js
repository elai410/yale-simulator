// Rudolph Hall, the old Art and Architecture Building (Paul Rudolph, 1963), at Chapel and York: towers of hammered corduroy
// concrete in pairs, great sheets of bronze glass hung far back between them, smooth trays and bays pushed out in front, and a narrow
// stair that climbs from York Street into a dark slot. Everything here is a box; what counts is which stands in front of which.
// North of it on York Street the Loria Center (Gwathmey Siegel, 2008), its measured rear kept: limestone, zinc and glass.
import { ledge, pane, rail, slab, stuff, text } from './arts-parts.js';

export const name = 'Rudolph Hall and Loria Center';
export const replaces = ['w224889715'];
const loria = (...P) => P.map(([x, z]) => [-363.74 + x * 0.87198 - z * 0.48953, 165.03 + x * 0.48953 + z * 0.87198]); // its measured axes -> world
export const cuts = [loria([12.8, -17], [27, -17], [27, 7.6], [12.8, 7.6]), loria([-4, -9.1], [6.6, -9.1], [6.6, 1.6], [-4, 1.6])]; // the York Street front, the drum on the roof
const ZINC = ['glassy', { wall: '#6a727c', trim: '#a4a9ad', glass: '#55626b', mat: 'metal', roof: '#a9a59c', roofMat: 'flat', base: null, cornice: null, win: { type: 'punched', w: 1.9, h: 1.9, sp: 4.4, sill: 1.1 }, floorH: 4 }];
export const styles = { w224889714: ZINC, m6323: ZINC };

// Where one day's pour of concrete ended and the next began: a fine line round every tower.
const TOWER = [4, 7.5, 11.8, 15.2, 18.9, 23.6, 27.2], NORTH = [3.5, 8.1, 10.7, 13.7, 17.2, 20.1, 22.6, 25.5, 29.3], PAIR = [3.6, 8.7, 11.9, 14.8, 18];
const STUDIOS = [[3.9, 7], [7.9, 12], [13, 17.7], [18, 19.2]]; // the great windows of the recesses, floor by floor
const BAY = [[7.9, 10.6], [11.7, 14.4], [15.5, 17.5]]; // the glass of the projecting bays; the smooth bands lie between

export function build(k) {
  k.home(-374, 190);
  const f = k.at(-374.23, 190.2, -29.31, 0.9), F = k.F, TR = { flags: F.TRIM }; // +x: York Street, +z: Chapel Street
  const ribs = stuff(k, '#968f85', { mat: 'ribs', roof: '#a5a097' }), smooth = stuff(k, '#b0aba1'), seam = stuff(k, '#777168'), dark = stuff(k, '#38342f'), riser = stuff(k, '#75726c', { roof: '#a7a49d' });
  const glass = stuff(k, '#35302b', { glass: '#3e2914', win: { type: 'ribbon' } }), green = stuff(k, '#6b7f4c'), cloth = stuff(k, '#a85a43'), cream = stuff(k, '#e9dfcb'), blue = stuff(k, '#34435c');

  // Boxes by their bounds: x0..x1, z0..z1, y0..y1. sides: only these are drawn (f +z, r +x, b -z, l -x).
  const boxes = g => (x0, x1, z0, z1, y0, y1, s = ribs, sides = 'frbl', o = {}) => g.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1, s, { plain: true, sides: i => sides.includes('frbl'[i]) ? null : false, ...o }), box = boxes(f);
  const under = (g, x0, x1, z0, z1, y, s) => g.face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], s, { out: [0, -1, 0] });
  const tray = (x0, x1, z0, z1, y0, y1, s = smooth, sides = 'frbl') => { box(x0, x1, z0, z1, y0, y1, s, sides); under(f, x0, x1, z0, z1, y0, s); };
  const seams = (x0, x1, z0, z1, y0, y1, J, sides) => { const e = 0.035, q = (a, b, out) => { for (const y of J) if (y > y0 + 0.5 && y < y1 - 0.5) f.near.face([[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 0.07, b[1]], [a[0], y + 0.07, a[1]]], seam, { ...TR, out }); };
    if (sides.includes('f')) q([x0 - e, z1 + e], [x1 + e, z1 + e], [0, 0, 1]); if (sides.includes('r')) q([x1 + e, z1 + e], [x1 + e, z0 - e], [1, 0, 0]); if (sides.includes('b')) q([x1 + e, z0 - e], [x0 - e, z0 - e], [0, 0, -1]); if (sides.includes('l')) q([x0 - e, z0 - e], [x0 - e, z1 + e], [-1, 0, 0]); };
  const pier = (x0, x1, z0, z1, y1, J, sides = 'frbl', y0 = -1.5) => { box(x0, x1, z0, z1, y0, y1, ribs, sides); seams(x0, x1, z0, z1, y0, y1, J, sides); };
  const facing = (side, x0, x1, z0, z1, d = 0) => side === 'f' ? [f.at((x0 + x1) / 2, z1 + d), x1 - x0] : side === 'r' ? [f.at(x1 + d, (z0 + z1) / 2, 90), z1 - z0] : side === 'b' ? [f.at((x0 + x1) / 2, z0 - d, 180), x1 - x0] : [f.at(x0 - d, (z0 + z1) / 2, 270), z1 - z0];

  // A projecting bay: bands of glass that turn the corner, smooth trays between them; then a last strip of glass under a lid.
  const bay = (x0, x1, z0, z1, sides) => {
    let y = 6.9; const lit = (a, b) => { for (const s of sides) { const [g, w] = facing(s, x0, x1, z0, z1, -0.14); pane(g, 0, a, 0, w, b - a, glass, { cols: Math.max(1, Math.round(w / 1.2)) }); } };
    for (const [a, b] of BAY) { tray(x0, x1, z0, z1, y, a, smooth, sides); lit(a, b); y = b; }
    return top => { tray(x0, x1, z0, z1, 17.5, 18.6, smooth, sides); lit(18.6, 19); tray(x0 - 0.05, x1 + 0.12, z0 - (sides.includes('b') ? 0.12 : 0), z1 + (sides.includes('f') ? 0.12 : 0), 19, 19.5, smooth, sides); box(x0, x1 - 0.1, z0 + 0.06, z1 - 0.06, 3.4, 6.3, ribs, sides); tray(x0, x1, z0, z1, 2.3, 3.4, smooth, sides); };
  };
  // Posts and dark slots under a smooth beam: the top of nearly every parapet. g faces +z; d: how deep the slots are.
  const slots = (g, x0, x1, y0, y1, y2, d = 0.5) => { slab(g, x0, x1, y1, y2, -d, d, smooth); g.face([[x0, y1, -d], [x1, y1, -d], [x1, y1, -0.06], [x0, y1, -0.06]], dark, { out: [0, -1, 0] }); g.face([[x0, y0, -d], [x1, y0, -d], [x1, y1, -d], [x0, y1, -d]], dark, { out: [0, 0, 1] });
    g.face([[x0, y0, -d], [x1, y0, -d], [x1, y0, 0], [x0, y0, 0]], smooth, { out: [0, 1, 0] }); const n = Math.max(1, Math.round((x1 - x0) / 2.7)); for (let i = 0; i <= n; i++) slab(g, ...[-0.16, 0.16].map(t => Math.min(x1 - 0.16, Math.max(x0 + 0.16, x0 + (x1 - x0) * i / n)) + t), y0, y1, -d, d - 0.04, smooth, { top: false }); };
  // The long ribbed box that hangs out under the roof, on a smooth tray, with slots at its top.
  const gallery = (g, x0, x1, d) => { ledge(g, x0, x1, 23, 23.55, 0, d, smooth); slab(g, x0 + 0.06, x1 - 0.06, 23.55, 25.9, 0, d - 0.06, ribs); slots(g.at(0, d), x0, x1, 25.9, 26.5, 27, d); };
  // The glass of a recess, with its smooth floor edges.
  const studio = (g, x0, x1, cols, T = STUDIOS) => { T.forEach(([a, b], i) => { const w = x1 - x0, m = (x0 + x1) / 2; pane(g, m, a, 0, w, b - a, glass, { cols }); if (b - a > 2) slab(g, x0, x1, a, a + 0.42, 0, 0.1, dark); const u = T[i + 1]?.[0] ?? b + 0.8; ledge(g, x0, x1, b, u, 0, u - b < 0.5 ? 0.12 : 0.4, u - b < 0.5 ? dark : smooth); }); };

  // ---- the masses behind
  box(-8.4, 16.5, 7.45, 13.4, -3, 27); box(16.5, 19.9, 7.45, 13.4, -1.5, 19.5, ribs, 'fb'); // the long south range; at its York end an open loggia runs through under the roof
  box(16.5, 19.9, 8.95, 11.9, 19.5, 27, ribs, 'fb', { top: false }); f.cap([[16.4, 13.5], [20, 13.5], [20, 7.4], [16.4, 7.4]], 27, ribs); under(f, 16.5, 19.9, 7.45, 13.4, 23, smooth);
  for (const [z, t] of [[11.9, 0], [8.95, 180]]) pane(f.at(18.2, z, t), 0, 19.55, 0, 3.3, 3.1, glass, { cols: 2 });
  box(4.4, 16.45, -9, 7.45, -3, 6.9, ribs, 'frb'); tray(4.4, 16.45, -10.5, 7.45, 6.9, 23.2, ribs, 'frb'); box(16.4, 18.7, -9, -3.95, -1.5, 20, ribs, 'fb'); box(4.2, 12.3, -13.2, -4, 20, 26.4); // behind York Street
  box(-16.4, 4.4, -10.4, 7.45, -3, 27); box(-16.4, 4.3, -4, 7.9, 27, 28.3, smooth); for (const z of [-2, 6.5]) box(-10, -4.8, z - 1.2, z + 1.2, 28.3, 29.5, smooth); // the middle
  box(-16.4, -8.5, 7, 17.6, -3, 28.3);

  // ---- the corner tower, Chapel and York: two piers with a panel between, a bay and the high gallery on either flank
  pier(19.9, 22.85, 11.95, 13.4, 28.2, TOWER); pier(19.9, 22.85, 7.45, 8.9, 28.2, TOWER); pier(19.9, 22.3, 8.9, 11.95, 26, TOWER, 'r'); box(19.9, 22.38, 8.9, 11.95, 26, 26.45, smooth); box(21, 22.38, 8.9, 11.95, 22.1, 22.6, smooth, 'r');
  bay(16.6, 21.4, 13.4, 14.2, 'fr')(); bay(16.45, 20.6, 6.7, 7.45, 'rb')();
  gallery(f.at(6.5, 13.4), -14.9, 14.9, 0.85); gallery(f.at(15.5, 7.45, 180), -6.1, 6, 0.95);
  const door = f.at(19.2, 13.4); pane(door, 0, 0.3, 0, 2.4, 1.95, glass, { cols: 2 }); box(16.6, 21.4, 13.4, 14.3, -1.5, 0.3, smooth, 'fr');
  const flag = f.at(22.3, 10.42, 90); flag.near.face([[-1.05, 6, 0.14], [1.05, 6, 0.14], [1.05, 11.1, 0.14], [-1.05, 11.1, 0.14]], cloth, { ...TR, out: [0, 0, 1] }); for (const y of [5.95, 11.05]) flag.near.box(0, 0.1, 2.3, 0.07, y, y + 0.07, dark, TR);
  ['YALE', 'SCHOOL OF', 'ARCHITECTURE'].forEach((t, i) => text(flag.near, t, -0.86, 10.1 - i * 0.36, 0.19, 0.17, cream, { bold: 0.14 }));

  // ---- York Street: the recess with the studios, the slotted parapet, the planter where the bicycles stand
  const york = f.at(16.45, 1.95, 90); studio(york, -4.75, 4.75, 4); slab(york, -4.75, 13.15, 20, 22.25, 0, 0.6, ribs);
  const top = f.at(17.05, -1.9, 90); slots(top, -9.35, 9.4, 22.25, 22.95, 23.2, 0.6); slots(top, -9.35, 9.4, 23.2, 23.5, 23.8, 0.6);
  box(16.45, 18.3, -3.95, 6.7, -1.5, 2.1, ribs, 'r'); tray(16.45, 19, -3.95, 6.7, 2.05, 2.7, smooth, 'r'); f.near.box(17.9, 1.4, 1.5, 10, 2.7, 3.05, green, { plain: true, roof: green });
  // the lower pair of piers north of it, with a bay on each flank under a thick lid
  for (const z of [-5.25, -9]) pier(18.6, 22.2, z, z + 1.3, 19.2, PAIR); pier(18.6, 21.2, -7.7, -5.25, 18.3, PAIR, 'r'); box(18.6, 21.28, -7.7, -5.25, 17.4, 18.35, smooth);
  bay(16.45, 20.5, -3.95, -2.8, 'fr'); tray(16.45, 21.6, -3.95, -2.55, 17.5, 18.6, smooth, 'fr'); bay(15.75, 20.5, -10.3, -9, 'rb'); tray(15.75, 21.6, -10.55, -9, 17.5, 18.6, smooth, 'rb');
  const plaque = f.near.at(21.2, -6.5, 90); plaque.box(0, 0.05, 1.5, 0.1, 1.7, 2.45, blue, TR); text(plaque, 'RUDOLPH HALL', 0, 2.02, 0.15, 0.13, cream, { center: true, bold: 0.15 });

  // ---- the stair: broad steps on the pavement, then up between the towers, past a lone pier, to a wall of glass at the back of the slot
  const flight = (g, w, n, rise, run) => { for (let i = 0; i < n; i++) { const y = (n - i) * rise, z = (i + 1) * run; g.box(0, z - run / 2, w, run, 0, y, riser, { plain: true, sides: j => j === 2 ? false : null }); g.near.face([[-w / 2, y - 0.06, z + 0.02], [w / 2, y - 0.06, z + 0.02], [w / 2, y + 0.004, z + 0.02], [-w / 2, y + 0.004, z + 0.02]], smooth, { ...TR, out: [0, 0, 1] }); } }; // each step with a pale edge
  flight(f.at(22.2, -10.4, 90, 0.42), 8.2, 3, 0.15, 0.45); box(20.4, 22.2, -14.5, -6.3, -1.5, 0.87, riser, 'f'); flight(f.at(15, -10.95, 90, 0.87), 3.9, 18, 0.16, 0.3); box(12.6, 15, -12.9, -9, 0, 3.75, riser, '');
  for (const z of [-12.35, -9.2]) rail(f.near, [20.6, 0.95, z], [15, 3.75, z], dark, { n: 4 }); pane(f.at(18.2, -9, 180), 0, 3.6, 0, 3.4, 3.2, glass, { cols: 3 });
  pier(14.9, 15.72, -10.95, -10, 17.6, NORTH, 'frbl', 0); tray(14.7, 17.6, -11.25, -10.3, 17.5, 18.3, smooth, 'frbl'); box(14.76, 17.54, -11.19, -10.3, 18.3, 22.2, ribs, 'rbl');
  const hall = f.at(12.6, -10.95, 90); pane(hall, 0, 3.75, 0, 3.9, 2.4, glass, { cols: 4 }); ledge(hall, -1.95, 1.95, 6.15, 6.5, 0, 0.5, dark); pane(hall, 0, 6.5, 0, 3.9, 2.5, glass, { cols: 4 }); box(4.2, 12.6, -12.9, -9, 9, 26.4, ribs, 'r'); seams(4.2, 12.6, -12.9, -10.5, 9, 26, NORTH, 'r'); pane(hall, 0.75, 18.6, 0, 2.3, 2.5, glass, { cols: 2 }); tray(12.6, 14, -12.9, -10.5, 23.2, 24.3, smooth, 'r');
  // the tall pier stands on a smooth frame, open for three storeys
  tray(18.5, 21.4, -14.5, -12.5, 7.7, 8.1, smooth, 'frb'); pier(18.5, 21.4, -14.5, -12.5, 31, NORTH, 'frbl', 8.1); box(18.5, 21.4, -12.87, -12.5, -1.5, 7.7, smooth); pane(f.at(18.7, -13.7, 90), 0, 0.9, 0, 1.6, 6.8, glass, { rows: 3 }); box(18.4, 21.45, -14.5, -12.5, -1.5, 0.89, smooth, 'r');
  pier(17.6, 22.9, -19.2, -14.5, 25.6, NORTH); pier(9.5, 18.5, -20.2, -12.9, 29.7, NORTH, 'frb'); pier(2.1, 9.5, -20.5, -13.2, 31.8, NORTH, 'frbl'); box(6, 10, -18.4, -15, 31.8, 32.7, smooth);
  box(17.8, 20.4, -19.2, -18.1, 25.6, 29.9); for (const s of 'fr') { const [g, w] = facing(s, 17.8, 20.6, -18.1, -14.75); pane(g, 0, 25.6, 0, w, 4.4, glass, { cols: 2 }); } tray(17.6, 20.8, -18.2, -14.6, 30, 30.9, smooth); // the glazed room on top
  rail(f.near, [22.7, 25.6, -14.7], [22.7, 25.6, -19], dark, { n: 4 });
  for (const [x0, x1, y0, y1] of [[5.6, 9.7, 26.4, 28.6], [6.2, 9.7, 29.1, 30.6]]) { for (const s of 'fr') { const [g, w] = facing(s, x0, x1 - 0.2, -14, y0 > 28 ? -12.7 : -12); pane(g, 0, y0, 0, w, y1 - y0, glass, { cols: 2 }); } tray(x0 - 0.2, x1, -14, y0 > 28 ? -12.5 : -11.8, y1, y1 + 0.5, smooth, 'frl'); }

  // ---- Chapel Street: the pair of piers in front, the studios over a sunken court, and at the west end three slabs one behind the other
  for (const x of [10.3, 15.1]) pier(x, x + 1.5, 13.4, 17.8, 24.7, TOWER); pier(11.8, 15.1, 13.4, 17.2, 23, TOWER, 'f'); box(11.8, 15.1, 13.4, 17.28, 22.6, 23.4, smooth); pane(f.at(13.45, 17.2), 0, 0.4, 0, 0.9, 3.2, glass);
  tray(16.6, 17.5, 14.3, 17.1, 18.2, 19.2, smooth, 'frb'); box(16.6, 17.42, 14.36, 17.04, 19.2, 21.4, ribs, 'frb'); slots(f.at(17.5, 15.7, 90), -1.4, 1.4, 21.4, 22.2, 22.8, 0.9);
  const slit = f.at(16.62, 14.75, 90); pane(slit, 0, 7.4, 0, 0.95, 3.2, glass); pane(slit, 0, 11.7, 0, 0.95, 6.5, glass, { rows: 2 }); for (const y of [6.6, 10.6]) ledge(slit, -0.5, 0.5, y, y + (y > 9 ? 1.1 : 0.8), 0, 0.3, smooth);
  const chapel = f.at(2, 13.4); studio(chapel, -8.3, 8.3, 7, [[3.9, 7], [7.9, 10.6], [11.7, 14.4], [15.5, 18.6]]); slab(chapel, -8.3, 8.3, 19.4, 21.6, 0, 0.6, ribs); slots(chapel.at(0, 0.6), -8.3, 8.3, 21.6, 22.3, 22.7, 0.6);
  pier(-8.35, -6.3, 13.4, 18.4, 29.8, TOWER); pier(-12.1, -8.5, 14, 20.7, 29.4, TOWER); pier(-16.3, -13.7, 17.4, 20.9, 29.5, TOWER); box(-13.75, -12.05, 14, 20.1, -1.5, 28.4, ribs, 'f'); // the slabs
  tray(-8.55, -7.3, 18.4, 20.1, 26.4, 27.8, smooth, 'frl'); const stairs = f.at(-8.5, 19.5, 90); pane(stairs, 0, 2.2, 0, 0.32, 7.8, glass, { rows: 9 }); slab(stairs, -0.36, -0.2, 1, 10.2, 0, 0.22, smooth);
  const wall = (a, b, h) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); g.box(0, 0, L, 0.4, -3, h, ribs, { plain: true }); }; wall([-17.2, 22.2], [10.3, 17.6], 2); // the garden wall

  // ---- the back
  for (const [z0, z1, y] of [[7.2, 14.6, 28], [-10, -2.4, 27.9]]) { box(-22.2, -16.4, z0 + 0.05, z1 - 0.05, -1.5, 27.1, ribs, 'fbl'); for (const z of [z0, z1 - 1.5]) pier(-22.75, -20, z, z + 1.5, y, TOWER); }
  const west = f.at(-16.4, 2.4, 270); studio(west, -4.8, 4.8, 4); slots(west.at(0, 0.6), -4.8, 4.8, 26, 26.8, 27.3, 0.6); slab(west, -4.8, 4.8, 20, 26, 0, 0.6, ribs);
  const north = f.at(-6, -10.4, 180); for (const [a, b] of [[12.5, 15], [16.2, 18.7], [19.9, 22.4]]) { pane(north, 0, a, 0, 7, b - a, glass, { cols: 5 }); ledge(north, -3.6, 3.6, a - 0.6, a, 0, 0.35, smooth); }

  // ---- the Loria Center: a limestone box held out over the pavement, zinc beside and beneath it, a curved room of glass over the door
  k.home(-361, 164);
  const L = f.at(-3.18, -27.08, 0, 0.2), lbox = boxes(L), Y = (x, z) => L.at(x, z, 90), zinc = stuff(k, ZINC[1].wall, { mat: 'metal', roof: ZINC[1].roof }), lime = stuff(k, '#e3dfd6', { mat: 'ashlar', roof: '#b9b2a5' }), steel = stuff(k, '#a4a9ad'), clear = stuff(k, '#b4b8b9', { glass: '#4f5c65', win: { type: 'ribbon' } });
  lbox(12.7, 23.4, -2.45, 1.5, -1.5, 23.6, zinc, 'fr'); lbox(12.7, 23.5, -2.45, 1.6, 23.6, 24.6, steel, 'fr'); lbox(12.7, 18.7, 1.5, 7.8, -1.5, 23.8, zinc, 'fr'); lbox(12.7, 18.8, 1.6, 7.8, 23.8, 24.6, steel, 'fr'); lbox(12.7, 22.3, -14.9, -2.4, -1.5, 6.8, zinc, 'rb');
  // its front with the six windows let into it, and the corner cut away for more
  const front = Y(26.2, -9), hole = (y0, y1, x0, x1) => front.face([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], lime, { out: [0, 0, 1] }); hole(6.7, 12.7, -6.6, 6.6); hole(22, 24.5, -6.6, 6.6); hole(12.7, 22, -6.6, -3.56); hole(12.7, 22, 0.02, 5.3);
  lbox(12.7, 26.2, -15.6, -2.4, 6.7, 12.7, lime, 'fb'); lbox(12.7, 25.8, -14.3, -2.4, 12.7, 22, lime, ''); lbox(12.7, 26.2, -15.6, -2.4, 22, 24.5, lime, 'fb'); lbox(12.7, 26.2, -14.3, -2.4, 12.7, 22, lime, 'f', { top: false }); lbox(12.7, 23.4, -15.6, -14.3, 12.7, 22, lime, 'rb', { top: false }); under(L, 12.7, 26.2, -15.6, -2.4, 6.7, steel); under(L, 23.4, 26.2, -15.6, -14.3, 22, lime);
  const inset = front.at(0, -0.35); inset.face([[-3.56, 12.7, 0], [0.02, 12.7, 0], [0.02, 22, 0], [-3.56, 22, 0]], steel, { out: [0, 0, 1] }); for (const [x, o] of [[-3.56, 1], [0.02, -1]]) front.face([[x, 12.7, 0], [x, 12.7, -0.35], [x, 22, -0.35], [x, 22, 0]], lime, { out: [o, 0, 0] }); front.face([[-3.56, 22, 0], [0.02, 22, 0], [0.02, 22, -0.35], [-3.56, 22, -0.35]], lime, { out: [0, -1, 0] });
  const corner = [Y(25.9, -14.82), L.at(24.6, -15.3, 180)];
  for (const [a, b] of [[12.75, 14.6], [16.4, 18.2], [20.1, 21.95]]) { for (const x of [-2.9, -0.64]) pane(inset, x, a, 0, 1.28, b - a, clear, { cols: 2 }); corner.forEach((g, i) => pane(g, 0, a, 0, i ? 2.5 : 0.98, b - a, clear, { cols: i ? 2 : 1 })); }
  for (const [y0, y1] of [[12.7, 12.75], [14.6, 16.4], [18.2, 20.1]]) corner.forEach((g, i) => slab(g, i ? -1.3 : -0.52, i ? 1.2 : 0.5, y0, y1, -0.3, 0.33, steel));
  // zinc: strip windows low down, a tall grid beside the box, three windows above it, more by the tower next door
  pane(Y(22.3, -8.7), 0, 0.5, 0, 12, 1.9, clear, { cols: 8, rows: 2 }); const tall = Y(23.4, -0.8); pane(tall, 0, 0.4, 0, 3.05, 10.2, clear, { cols: 2, rows: 11 }); for (const y of [13, 16.9, 20.8]) pane(tall, 0.62, y, 0, 1.85, 2, clear, { cols: 2 });
  const back = Y(18.7, 7.05); for (const [a, b] of [[2.2, 6.3], [8, 10.4], [11.8, 14.4], [15.7, 18.2], [19.4, 22.3]]) { pane(back, 0, a, 0, 1.4, b - a, clear, { rows: b - a > 4 ? 2 : 1 }); slab(back, -0.72, 0.72, b, b + 1.3, 0, 0.12, steel); } pane(back, 4.4, 19.7, 0, 1.8, 2.6, clear, { cols: 1, rows: 4 });
  const arc = [[23.4, 1.5], [23.4, 3.3], [23.05, 4.3], [22.3, 5.15], [21.2, 5.7], [19.9, 5.95], [18.7, 6]]; L.prism([...arc, [18.7, 1.5]], 6.8, 16.5, zinc, { plain: true, sides: i => i > 5 ? false : null }); L.cap([...arc, [18.7, 1.5]], 6.8, zinc, { flags: F.PLAIN | F.FLAT, up: false });
  arc.slice(0, -1).forEach((a, i) => { const b = arc[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]); pane(L.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], a[0] - b[0]) * 180 / Math.PI), 0, 8, 0, w - (i ? 0 : 0.1), 6.3, clear, { cols: i ? 1 : 2, rows: 6 }); });
  lbox(18.7, 19.7, 1.5, 7.8, -1.5, 3.9, zinc, 'rf'); pane(Y(19.7, 3.6), 0, 0.25, 0, 3, 2.4, clear, { cols: 4 }); pane(Y(18.7, 3.7), 0, 4.1, 0, 3.6, 2.5, clear, { cols: 3 }); L.pave([[18.7, 7.9], [25.9, 7.9], [25.9, -3.6], [23.2, -3.6], [23.2, 1.5], [18.7, 1.5]]); // the pavement runs up to the glass door
  // on the roof: the drum, and the boxes of the plant
  const drum = Array.from({ length: 13 }, (_, i) => { const a = (90 - i * 15) * Math.PI / 180; return [4.5 + 4.3 * Math.sin(a), -1.5 + 4.3 * Math.cos(a)]; }); L.prism([...drum, [0.2, -9], [8.8, -9]], 11, 33, zinc, { plain: true }); lbox(-4, 0.3, -7.4, -1.7, 0, 13, zinc, 'bl');
  for (const [x, z, w, d] of [[16.5, -6.1, 1.6, 3.9], [19.1, -10.4, 1.6, 4.1], [19.1, -5.3, 1.6, 4.1], [22.8, -10.3, 2.4, 2.8]]) L.near.box(x, z, d, w, 24, 25.2, steel, { plain: true });
}
