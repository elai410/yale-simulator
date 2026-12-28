// Between Temple Street and Whitney Avenue: 433 Temple Street and 70 Whitney Avenue, back to back behind the same white frame; the hot pot restaurant, which runs through from the avenue to
// the car park; 421 Temple Street with its pale west wall (its mural left out) and Katahdin's long brick shop front on the avenue. The measured walls stay, plain, and the fronts
// hang on them. Outlines and heights from the scan, the fronts after street photographs of December 2024.
import { rect } from '../landmark-kit.js';
import { mould, pane, pierced, rail, ribbon, slab, ledge, lamp, stuff, text } from './arts-parts.js';

export const name = 'Temple Street and Whitney Avenue fronts';
const RED = '#ae675c', BROWN = '#86594b', PALE = '#cdc6bd';
const look = wall => ['georgian', { wall, base: null, cornice: null, eave: 0, parapet: 0, door: 0, roof: '#8a857d', roofMat: 'flat', win: { type: 'none' } }];
export const styles = { w210640598: look(RED), w347339751: look(RED), w210640602: ['georgian', { ...look(PALE)[1], mat: 'plain' }] };
export const cuts = [rect(426.4, -221.8, 0.5, 0.5)]; // the raised end of the red yard wall, a plain box in the scan

const Y = -3.3, OUT = [0, 0, 1], PL = { plain: true };
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, brick = c => stuff(k, c, { mat: 'brick' });
  const paint = brick(RED), brown = brick(BROWN), old = brick('#845348'), temple = brick('#8c4a40'), pale = stuff(k, PALE), cream = stuff(k, '#ebe5d6'), stone = stuff(k, '#d3cbbb'), black = stuff(k, '#2f2e30'), steel = stuff(k, '#a3a6a6'), slate = stuff(k, '#6d7078'), white = stuff(k, '#efece4'), grey = stuff(k, '#cbc7be');
  const blue = stuff(k, '#35508c'), red = stuff(k, '#b8403d'), gold = stuff(k, '#dcb65c'), awn = stuff(k, '#4d5862'), glass = c => ribbon(k, c, '#4a5963', 2, 1.4), dark = glass('#2f2e30'), light = glass('#a3a6a6');
  // a frame on a wall between two places in the world, left to right as you face it: x from 0 to its length
  const on = ([ax, az], [bx, bz], y = Y) => { k.home((ax + bx) / 2, (az + bz) / 2); return [k.at(ax, az, Math.atan2(az - bz, bx - ax) * 180 / Math.PI, y), Math.hypot(bx - ax, bz - az)]; };
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  const hole = (x0, x1, sill, top) => ({ x: (x0 + x1) / 2, w: x1 - x0, sill, spring: top, rise: 0 });
  // glass in upright panes, with a row of low ones along its foot or its head
  const glazing = (g, x0, x1, y0, y1, z, s, cols, { foot = 0, head = 0 } = {}) => { const m = (x0 + x1) / 2, w = x1 - x0; for (const [a, b] of [[y0, y0 + foot], [y0 + foot, y1 - head], [y1 - head, y1]]) if (b > a) pane(g, m, a, z, w, b - a, s, { cols, proud: 0 }); };
  const door = (g, x, w, h, z, frame, s) => { quad(g, x - w / 2, x + w / 2, -0.4, h, z, frame); pane(g, x, 0.25, z + 0.015, w - 0.2, h - 0.35, s, { proud: 0 }); };
  const awning = (g, x0, x1, y0, y1, d, s) => { mould(g, [[x0, 0], [x1, 0]], [[d, y0], [d, y0 + 0.25], [0, y1]], s); g.face([[x0, y0, 0], [x1, y0, 0], [x1, y0, d], [x0, y0, d]], s, { ...T, out: [0, -1, 0] }); };
  const D = 0.28, IN = 0.06; // how far the brick skins stand out, and where their glass lies

  // The front that 433 Temple and 70 Whitney share: a white frame with a cornice round brick and broad windows. bays: the upper windows [from, to, panes]
  const framed = (g, L, clay, bays, head) => {
    const P = 0.62, a = bays[0][0], b = bays.at(-1)[1];
    pierced(g, P, L - P, 4.65, 6.15, D, cream, bays.map(([p, q]) => hole(p, q, 4.65, 6.15)), { depth: D - IN }); for (const [p, q, n] of bays) glazing(g, p, q, 4.65, 6.15, IN, dark, n, { foot: 0.42 });
    for (const [p, q] of [[P, a], [b, L - P]]) quad(g, p, q, 4.65, 6.15, D + 0.01, clay, F.PLAIN);
    quad(g, P, L - P, head, 4.65, D, clay, F.PLAIN); slab(g, a - 0.15, b + 0.15, 4.5, 4.65, D, 0.08, cream, T);
    for (const x of [0, L - P]) { slab(g, x, x + P, 1.05, 6.15, -0.2, D + 0.26, cream); slab(g, x, x + P, -1.2, 1.05, -0.2, D + 0.24, clay); }
    slab(g, 0, L, 6.15, 6.85, -0.2, D + 0.26, cream); mould(g, [[0, -0.2], [0, D], [L, D], [L, -0.2]], [[0.06, 6.8], [0.14, 6.88], [0.18, 7.05], [0.34, 7.12], [0.34, 7.25], [0, 7.32]], cream);
    slab(g, 0, L, 7.25, 7.92, -0.3, 0.3 + D, clay, { sides: null }); slab(g, -0.03, L + 0.03, 7.92, 8.06, -0.34, 0.38 + D, stone, { ...T, sides: null });
  };

  // ---- 70 Whitney Avenue
  { const [g, L] = on([443.76, -213.9], [449.46, -236.4]), n = g.near, H = 3.05;
    framed(g, L, old, [[1.0, 5.15, 4], [5.4, 9.45, 4], [9.75, 13.75, 4], [14.05, 18.05, 4], [18.35, L - 1, 4]], 3.45);
    pierced(g, 0.62, L - 0.62, -1.2, 3.45, D, old, [hole(0.95, 9.35, -1.2, H), hole(9.8, 13.7, -1.2, H), hole(14.25, L - 0.95, 0.42, H)], { depth: D - IN });
    // the south shop: a door in a grey frame, a glazed one beside it, then glass over a brick sill
    quad(g, 0.95, 3.65, -1.2, H, IN, steel); door(g, 1.7, 0.9, 2.2, IN + 0.01, black, dark); door(g, 2.95, 0.9, 2.2, IN + 0.01, steel, light); for (const x of [1.7, 2.95]) pane(g, x, 2.35, IN + 0.01, 0.9, 0.6, light, { proud: 0 });
    quad(g, 3.65, 9.35, -1.2, 0.4, D - 0.02, old, F.PLAIN); slab(g, 3.65, 9.35, 0.4, 0.5, IN, D - IN, steel, T); glazing(g, 3.65, 4.8, 0.5, H, IN, light, 1); slab(g, 4.8, 5.1, 0.5, H, IN, 0.1, steel, T); glazing(g, 5.1, 9.35, 0.5, H, IN, light, 4); slab(g, 0.95, 9.35, H, 3.42, D, 0.05, slate, T);
    // the optician's: the door between two cream piers with lanterns, glass to the north corner
    for (const x of [9.35, 13.7]) { slab(g, x - 0.02, x + 0.5, 1.1, 3.05, IN, D - IN + 0.05, cream); lamp(n, x + 0.24, 2.1, D + 0.05, black, stuff(k, '#d9c28c', { doorCol: '#ffd98a' }), { r: 0.11, h: 0.3, reach: 0.2 }); }
    glazing(g, 9.85, 11.1, 0.15, H, IN, dark, 1); quad(g, 11.1, 12.3, -1.2, H, IN, steel); door(g, 11.7, 0.95, 2.25, IN + 0.01, steel, dark); pane(g, 11.7, 2.4, IN + 0.01, 0.95, 0.6, dark, { proud: 0 }); glazing(g, 12.3, 13.7, 0.15, H, IN, dark, 1); for (const [p, q] of [[9.8, 11.1], [12.3, 13.7]]) quad(g, p, q, -1.2, 0.15, IN, steel);
    glazing(g, 14.25, 18.5, 0.42, H, IN, light, 2); slab(g, 18.5, 18.8, 0.42, H, IN, 0.1, steel, T); glazing(g, 18.8, L - 0.95, 0.42, H, IN, light, 2); slab(g, 9.33, L - 0.65, H, 3.42, D, 0.08, steel, T);
    // its signs: a blue board with pointed ends, a red ribbon under it, a small blue one that stands out at the corner
    const z = D + 0.1, B = [[13.5, 3.66], [19.8, 3.66], [20.15, 3.98], [19.8, 4.3], [13.5, 4.3], [13.15, 3.98]]; g.face(B.map(p => [...p, z]), blue, { ...T, out: OUT }); slab(g, 13.5, 19.8, 3.66, 4.3, D, 0.09, blue, T);
    text(n, 'KENNEDY', 15.45, 3.86, z + 0.015, 0.26, gold, { center: true, bold: 0.17 }); text(n, 'PERKINS', 17.85, 3.86, z + 0.015, 0.26, gold, { center: true, bold: 0.17 });
    n.face(Array.from({ length: 14 }, (_, i) => [16.65 + 0.24 * Math.cos(i / 7 * Math.PI), 3.98 + 0.24 * Math.sin(i / 7 * Math.PI), z + 0.015]), white, { ...T, out: OUT });
    for (const [x, a, b] of [[14.05, 'FINE EYEWEAR', 'EYE EXAMS'], [19.25, 'CONTACT LENSES', 'SUNGLASSES']]) { text(n, a, x, 4.03, z + 0.015, 0.085, white, { center: true, bold: 0.17 }); text(n, b, x, 3.85, z + 0.015, 0.085, white, { center: true, bold: 0.17 }); }
    for (const y of [3.06, 3.42]) g.face([[13.3, y, D + 0.1], [20, y, D + 0.1], [19.7, 3.24, D + 0.1], [13.6, 3.24, D + 0.1]], red, { ...T, out: OUT }); text(n, 'THE HOME OF FINE EYEWEAR', 16.65, 3.16, D + 0.115, 0.16, white, { center: true, bold: 0.17 });
    g.box(L - 0.3, D + 0.75, 0.1, 1.1, 3.35, 3.95, blue, PL); slab(n, L - 0.33, L - 0.27, 3.95, 4, D, 1.3, black, T); g.box(0.3, D + 0.75, 0.1, 1.1, 3.6, 4.1, white, PL); slab(n, 0.27, 0.33, 4.1, 4.15, D, 1.3, black, T); }

  // ---- the hot pot restaurant beside it, plain brick
  { const [g, L] = on([441.46, -204.8], [443.76, -213.9]), n = g.near, W = [[0.45, 2.75], [3.3, 5.8], [6.35, 8.8]], H = 3.1;
    slab(g, 0, L, 7.25, 7.92, -0.3, 0.3 + D, brown, { sides: null }); slab(g, 0, L, 7.92, 8.06, -0.34, 0.38 + D, stone, { ...T, sides: null }); g.wall([0, -0.3], [0, D], -1.2, 7.25, brown, PL);
    pierced(g, 0, L, 3.45, 7.25, D, brown, W.map(([p, q]) => hole(p, q, 4.65, 6.35)), { depth: D - IN }); for (const [p, q] of W) glazing(g, p, q, 4.65, 6.35, IN, dark, 2, { foot: 0.42 });
    slab(g, 0.3, 8.95, 4.5, 4.63, D, 0.07, stone, T); slab(g, 0.3, 8.95, 6.38, 6.45, D, 0.05, stone, T); slab(g, 0, L, 7.02, 7.16, D, 0.07, brown, T);
    pierced(g, 0, L, -1.2, 3.45, D, brown, [hole(0.35, 1.6, -1.2, H), hole(2, 8.7, 0.95, H)], { depth: D - IN });
    quad(g, 0.35, 1.6, -1.2, H, IN, black); door(g, 0.97, 1.05, 2.3, IN + 0.01, black, dark); awning(g.at(0, D), 0.2, 1.8, 2.5, 3.1, 0.7, black); glazing(g, 2, 3.55, 0.95, H, IN, dark, 1); glazing(g, 3.55, 6.2, 0.95, H, IN, dark, 2); glazing(g, 6.2, 8.7, 0.95, H, IN, dark, 2); for (const x of [3.55, 6.2]) slab(g, x - 0.07, x + 0.07, 0.95, H, IN, 0.08, black, T);
    g.box(1.75, D + 0.95, 0.14, 1.4, 3.4, 4.35, white, PL); slab(n, 1.72, 1.78, 4.35, 4.4, D, 1.7, black, T); for (const t of [-1, 1]) text(n.at(1.75 + t * 0.08, D + 0.95, t * 90), 'HOT POT', 0, 3.52, 0, 0.2, black, { center: true, bold: 0.17 }); }

  // ---- 421 Temple Street on the avenue: Katahdin, six broad windows over two shop windows
  { const [g, L] = on([435.5, -181.4], [441.4, -204.8]), H = 2.75, W = Array.from({ length: 6 }, (_, i) => [0.65 + i * 4, 3.6 + i * 4]);
    slab(g, 0, L, 6.3, 8.6, -0.3, 0.3 + D, brown, { sides: null }); slab(g, -0.03, L + 0.03, 8.6, 8.7, -0.33, 0.36 + D, stuff(k, '#6f6a66'), { ...T, sides: null }); for (const t of [0, 1]) g.wall(t ? [L, D] : [0, -0.3], t ? [L, -0.3] : [0, D], -1.2, 6.3, brown, PL);
    pierced(g, 0, L, 3.4, 6.3, D, brown, W.map(([p, q]) => hole(p, q, 4.75, 6.3)), { depth: D - IN }); for (const [p, q] of W) { glazing(g, p, q, 4.75, 6.3, IN, dark, 3, { foot: 0.4 }); slab(g, p - 0.12, q + 0.12, 4.53, 4.75, D, 0.07, stone, T); }
    pierced(g, 0, L, -1.2, 3.4, D, brown, [hole(2.2, 3.2, -1.2, 2.2), hole(4.7, 11.3, 0.55, H), hole(12.75, 15.9, -1.2, H), hole(17.2, 23.45, 0.55, H)], { depth: D - IN });
    quad(g, 2.2, 3.2, -1.2, 2.2, IN, steel); door(g, 2.7, 0.8, 2.1, IN + 0.01, steel, light); for (const [p, q] of [[4.7, 11.3], [17.2, 23.45]]) { glazing(g, p, q, 0.55, H, IN, light, 4); slab(g, p, q, 0.47, 0.57, D, 0.05, stone, T); }
    quad(g, 12.75, 15.9, -1.2, H, IN, steel); glazing(g, 12.85, 13.75, 0.3, H, IN + 0.01, light, 1); glazing(g, 13.85, 15.0, 0.1, 2.2, IN + 0.01, dark, 2); glazing(g, 15.1, 15.8, 0.3, H, IN + 0.01, light, 1);
    awning(g.at(0, D), 12.7, 15.95, 2.25, 3.05, 0.6, awn); slab(g, 12.7, 15.95, 2.42, 3.1, D, 0.62, awn); text(g.near, 'KATAHDIN', 14.32, 2.62, D + 0.635, 0.27, grey, { center: true, bold: 0.13 }); }

  // ---- 433 Temple Street: the same frame, narrow windows between and beside the broad ones; the entry stands back in the dark
  { const [g, L] = on([417.2, -252.4], [408, -235.3]), H = 2.95;
    framed(g, L, temple, [[1, 2.5, 1], [2.75, 7.6, 3], [7.85, 9.55, 1], [9.85, 11.55, 1], [11.8, 16.65, 3], [16.9, L - 1, 1]], 3.1);
    pierced(g, 0.62, L - 0.62, -1.2, 3.1, D, temple, [hole(0.95, 8.6, 0.55, H), hole(8.6, 11.7, -1.2, H), hole(11.7, L - 0.95, 0.55, H)], { depth: D - IN }); slab(g, 0.65, L - 0.65, H, 3.1, D, 0.07, cream, T);
    glazing(g, 0.95, 8.6, 0.55, H, IN, dark, 5, { head: 0.5 }); glazing(g, 11.7, L - 0.95, 0.55, H, IN, dark, 4, { head: 0.5 }); slab(g, 8.6, 10.4, -1.2, H, IN, D - IN - 0.02, slate); quad(g, 10.4, 11.7, -1.2, H, IN, stuff(k, '#242426')); }

  // ---- its long red wall on the car park: a grey door, four small white shutters, two dark windows, the opening above the iron stair
  const vent = (g, x) => { slab(g, x - 0.36, x + 0.36, 1.55, 2.4, 0, 0.06, white, T); }, win = (g, x0, x1, y0, y1, n) => { g.open((x0 + x1) / 2, y0, 0, x1 - x0, y1 - y0, dark, { m: 0.04, proud: 0.04 }); if (n > 1) quad(g.near, (x0 + x1) / 2 - 0.03, (x0 + x1) / 2 + 0.03, y0, y1, 0.055, black); };
  { const [g, L] = on([408.03, -235.24], [426.57, -226.01]), n = g.near;
    quad(g, 0.5, 1.7, -0.6, 2.15, 0.04, slate); for (const x of [4.1, 7.9, 11.7, 15.5]) vent(g, x); win(g, 11.8, 12.8, 4.65, 6.25); win(g, 16.6, 17.5, 4.65, 6.25);
    quad(g, L - 1.75, L - 0.75, 4.15, 6.3, 0.04, black); ledge(g, L - 2.4, L - 0.05, 4, 4.12, 0, 1.15, black, T); awning(g, L - 2, L - 0.5, 6.45, 6.9, 0.9, slate); rail(n, [L - 2.4, 4.12, 0.05], [L - 2.4, 4.12, 1.1], black); rail(n, [L - 2.4, 4.12, 1.1], [L - 1.1, 4.12, 1.1], black); }
  { const [g] = on([426.5, -226.12], [425, -219.85]), n = g.near; // the inner corner: the stair comes down along this wall
    const N = 16, x0 = 1.15, x1 = 3.9, st = i => [x0 + (x1 - x0) * i / N, 4.06 * (1 - i / N)]; for (let i = 0; i < N; i++) { const [x, y] = st(i); n.box(x + 0.12, 0.6, 0.24, 0.9, y - 0.26, y - 0.21, black, T); }
    for (const z of [0.13, 1.07]) for (const e of [-1, 1]) g.face([[x0, 3.78, z + e * 0.02], [x0, 4.1, z + e * 0.02], [x1, 0.04, z + e * 0.02], [x1, -0.28, z + e * 0.02]], black, { ...T, out: [0, 0, e] }); rail(n, [x0, 4.06, 1.07], [x1, 0, 1.07], black, { n: 4 });
    { const P = [[2.1, 7.75], [4.2, 8.8], [6.4, 9.15]], B = -1.6; for (const [z, o] of [[0, 1], [B, -1]]) g.face([...P.map(p => [...p, z]), [6.4, 7.6, z], [2.1, 7.6, z]], paint, { out: [0, 0, o] }); // the wall climbs towards its south end
      for (const i of [0, 1]) { const [a, b] = [P[i], P[i + 1]]; g.face([[...a, 0], [...b, 0], [...b, B], [...a, B]], paint, { ...T, out: [0, 1, 0] }); } g.face([[6.4, 7.6, 0], [6.4, 9.15, 0], [6.4, 9.15, B], [6.4, 7.6, B]], paint, { out: [1, 0, 0] }); }
    win(g, 4.45, 5.5, 4.85, 6.45); quad(g, 4.1, 5.2, -0.6, 2.35, 0.04, black); }
  { const [g] = on([423.44, -218.7], [421.24, -209.8]); // the restaurant's back door
    for (const [p, q] of [[0.25, 2.4], [3.15, 5.25], [6, 8.1]]) win(g, p, q, 4.85, 6.75, 2); quad(g, 0.1, 1, -0.6, 2.35, 0.04, black); awning(g, -0.1, 1.4, 2.45, 3.3, 0.8, stuff(k, '#26304d')); vent(g, 2.2); vent(g, 7.7); }

  // ---- 421 Temple Street from the car park: one flat pale wall, windows in dark frames, the glazed entrance under its black canopy
  { const [g, L] = on([423.5, -208.5], [413.5, -190.3], -3.64), n = g.near; g.box(L / 2, -0.45, L, 1.1, -1.2, 9.15, pale, PL); const w = g.at(0, 0.1);
    for (const [p, q] of [[1, 3.2], [4.5, 6.9], [8.5, 10.9], [12.4, 14.9], [16.4, 19]]) win(w, p, q, 5.05, 6.6, 2); win(w, 9.3, 10.3, 1.6, 3.2); win(w, 12.5, 13.7, 1.6, 3.2); win(w, 16.5, 19.3, 1.6, 3.2, 2);
    const [e, E] = on([419.33, -206.22], [418.2, -201.8], -3.64); quad(e, 0, E, -0.6, 3.5, 0.03, black); quad(e, 0.3, E - 0.3, -0.6, 0.75, 0.05, pale, F.PLAIN); glazing(e, 0.45, 1.55, 0.8, 3.3, 0.05, light, 1); glazing(e, 1.65, 3.45, 0.8, 3.3, 0.05, light, 2, { head: 0.45 }); glazing(e, 3.55, E - 0.3, 0.8, 3.3, 0.05, light, 1);
    e.box(E / 2, -1.2, E + 0.5, 3.6, 3.5, 4.2, black, PL); e.box(2.55, 0.55, 2.7, 1.1, -0.6, 0.78, grey, PL); e.at(2.55, 1.1).steps(0, 0, 2.4, 4, grey); for (const x of [1.3, 3.8]) rail(e.near, [x, 0.78, 1.05], [x, 0.1, 2.4], cream);
    for (const [p, q] of [[1, 3.8], [9, 15.6]]) { g.box((p + q) / 2, 1.5, q - p, 0.2, -0.6, 0.35, grey, PL); rail(n, [p, 0.35, 1.5], [q, 0.35, 1.5], cream); } }
}
