// The shops of Whitney Avenue between Grove Street and Trumbull Street: Burgerway and Haven Hot Chicken behind one white front (15-21), with the brick shops on either side of it; Good Nature Market
// and the Ethiopian restaurant round their little terrace, and The Whale Tea (44-48); Chef Jiang (67) and Hong Kong Market (71). Outlines and heights from the scan, which made steps of
// every front that runs askew; the fronts after street photographs of December 2024 and September 2025.
import { rect } from '../landmark-kit.js';
import { hood, mould, pane, pierced, ribbon, slab, stuff, text } from './arts-parts.js';
import { sign } from './signs.js';

export const name = 'Whitney Avenue shops';
export const replaces = ['w225011551', 'w225011549', 'w225011542', 'w210640600', 'w210640601', 'w225021010', 'm6441-3', 'w225021006'];
const BRICK = { base: null, eave: 0, door: 0, roof: '#77736c' }, sash = (w, h, sp, sill = 0.9) => ({ type: 'sash', w, h, sp, sill });
export const styles = { // two neighbours of brick that the city had made of other stuff
  w225014379: ['georgian', { ...BRICK, wall: '#96543f', trim: '#c9b79a', ground: 'same', floorH: 3.7, win: sash(1.35, 1.9, 2.9) }],
  w210640604: ['georgian', { ...BRICK, wall: '#8f4f3e', trim: '#e6dfcf', roof: '#5f5d5a', roofMat: 'shingle', ground: 'storefront', first: 3.7, floorH: 3, win: sash(1.05, 1.8, 1.5) }],
};

const OUT = [0, 0, 1];
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, front = { plain: true, sides: i => i === 2 ? false : null };
  const brick = c => stuff(k, c, { mat: 'brick' }), white = stuff(k, '#ece7db'), chalk = stuff(k, '#e6e1d6', { mat: 'brick' }), shade = stuff(k, '#cfc8ba'), tar = stuff(k, '#77736c'), dark = stuff(k, '#33302f'), timber = stuff(k, '#4a3a33'), steel = stuff(k, '#9da1a1'), stone = stuff(k, '#c9bca2'), red = stuff(k, '#b8402f', { doorCol: '#d4543e' }), gold = stuff(k, '#d8b45c'), yellow = stuff(k, '#efbd3a');
  const glass = (frame, w = 1.4) => ribbon(k, frame, '#46565f', 2, w), black = glass('#33302f'), grey = glass('#9da1a1'), pale = glass('#ece7db'), wood = glass('#4a3a33'), win = stuff(k, '#ece7db', { win: { type: 'sash' } }), winDark = stuff(k, '#4a3a33', { win: { type: 'sash' } }), arch = stuff(k, '#ece7db', { win: { type: 'arched' } });
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  // a shop's glass between x0 and x1, set back in its frame, over a low sill wall; top: the height of its transom's foot
  const shop = (g, x0, x1, y0, y1, style, { cols = Math.max(1, Math.round((x1 - x0) / 1.3)), z = 0.02, transom = 0.62 } = {}) => { const w = x1 - x0, m = (x0 + x1) / 2; pane(g, m, y0, z, w, y1 - y0 - transom, style, { cols, proud: 0 }); if (transom) pane(g, m, y1 - transom, z, w, transom, style, { cols, proud: 0 }); };
  const door = (g, x, y, w, h, frame, style, z = 0.03) => { quad(g, x - w / 2 - 0.07, x + w / 2 + 0.07, y - 0.4, y + h + 0.07, z, frame); pane(g, x, y + 0.28, z + 0.015, w - 0.12, h - 0.34, style, { proud: 0 }); };
  const window = (g, x, y, w, h, s = win) => { g.open(x, y, 0, w, h, s, { m: 0.09, proud: 0.05 }); slab(g.near, x - w / 2 - 0.15, x + w / 2 + 0.15, y - 0.2, y - 0.09, 0, 0.12, s, T); };
  // an awning along a line of plan points, with its hanging edge and its underside
  const awning = (g, line, y0, y1, out, s) => { mould(g, line, [[out, y0], [out, y0 + 0.2], [0.02, y1]], s); mould(g, line, [[0.02, y1 - 0.06], [out - 0.01, y0]], s, { ends: false }); };
  // a sign that stands out from the wall, lettered on both sides
  const hanging = (g, x, y0, y1, w, s, ink, lines, h) => { g.box(x, 0.35 + w / 2, 0.14, w, y0, y1, s, PL); slab(g.near, x - 0.03, x + 0.03, y1 - 0.12, y1 - 0.06, 0, 0.4, dark, T); for (const t of [-1, 1]) lines.forEach((l, i) => text(g.at(x + t * 0.08, 0.35 + w / 2, t * 90).near, l, 0, (y0 + y1) / 2 + (lines.length / 2 - i - 1) * h * 1.35 + h * 0.18, 0, h, ink, { center: true, bold: 0.17 })); };
  const lamps = (g, xs, y, s) => { for (const x of xs) { slab(g.near, x - 0.02, x + 0.02, y + 0.3, y + 0.34, 0, 0.5, s, T); g.near.lathe(x, 0.5, [[0.17, y], [0.04, y + 0.2], [0.03, y + 0.32]], s, { n: 6, flags: F.TRIM }); } };

  south(); west(); north();

  // ---- the east side by Grove Street
  function south() {
    k.home(420, -36); const f = k.at(427.57, -24.46, -27.41, -4.6), S = f.at(-10.46, -3.7, -73.61), clay = brick('#9b5a46'), umber = brick('#7d4c3d'), rust = brick('#94503d'), panes = stuff(k, '#9b5a46', { mat: 'brick', trim: '#cbbfa9', win: sash(0.8, 1.65, 2.05, 0.95), floorH: 3.6 });
    const q = (x, z) => [(x + 10.46) * 0.2822 + (z + 3.7) * 0.9594, -(x + 10.46) * 0.9594 + (z + 3.7) * 0.2822]; // from the outline's axes to the street front's: +x runs south along it, +z is the street
    // the long brick row, 15 m deep, turned round the corner into Grove Street: seven shops between piers, windows over them, a high parapet
    const row = (g, L, n, doorAt, names = {}) => { const w = L / n; g.wall([0, 0], [L, 0], 3.95, 7.15, panes, { bays: n * 2 }); g.wall([0, 0], [L, 0], 7.15, 8.55, clay, PL); g.wall([0, 0], [L, 0], 3.35, 3.95, clay, PL);
      for (const [y, h, d] of [[3.72, 0.2, 0.12], [7.1, 0.22, 0.16], [8.5, 0.14, 0.1]]) slab(g, 0, L, y, y + h, 0, d, y > 8 ? stone : clay, T);
      for (let i = 0; i <= n; i++) slab(g, Math.max(0, i * w - 0.28), Math.min(L, i * w + 0.28), -1, 3.35, -0.4, 0.4, clay, PL);
      for (let i = 0; i < n; i++) { const a = i * w + 0.28, b = (i + 1) * w - 0.28, e = g.at(0, -0.35); quad(e, a, b, -1, 3.35, 0, timber); if (i === doorAt) { quad(g, a, b, 2.5, 3.35, -0.02, clay); door(e, (a + b) / 2, 0.05, 1.2, 2.2, timber, wood); continue; }
        shop(e, a + 0.1, b - 1.25, 0.45, 2.75, wood, { transom: 0 }); door(e, b - 0.65, 0.05, 0.9, 2.2, timber, wood); quad(e, a, b, 2.72, 3.35, 0.1, i % 3 ? white : dark); if (names[i]) text(e.near, names[i], (a + b) / 2, 2.88, 0.12, 0.3, dark, { center: true, bold: 0.18 }); } };
    row(S, 30.3, 7, 3, { 1: 'COSTA PIZZA', 2: 'BARBER SHOP' }); const c = [-1.5, 26.7], e = [14.2, 26.9]; row(f.at(...c, -0.73), 15.7, 4, -1);
    f.wall([-1.9, 25.4], c, -1, 8.55, clay, PL); const back = [e, [14.3, 16.3], [13.6, 16.1], [13.7, -2.1], [8.9, -2.2], [8.9, -3.7]]; for (let i = 0; i + 1 < back.length; i++) f.wall(back[i], back[i + 1], -1, 8.2, panes, { foot: 0.3 }); f.wall([8.9, -3.7], [-10.46, -3.7], -1, 8.2, clay, PL); f.cap([[-10.46, -3.7], [-1.9, 25.4], c, ...back], 8.2, tar);
    slab(S, -0.05, 0.6, 8.55, 9.2, -0.5, 0.55, clay, { roof: stone }); // the end pier

    // the white front and the brown one, one storey over the shops: 17.3 m between the alley and the printer's
    const A = q(9, -3.7), ring = [[-18.2, 0], [-0.9, 0], [-0.9, -6], [q(-4.6, -3.7)[0], q(-4.6, -3.7)[1] - 0.4], A, q(9, -14.6), q(6.1, -14.5), q(6.1, -20.2)], G = S.at(0, 0, 0, 0.35); G.prism(ring, -1.2, 7.4, umber, { ...PL, roof: tar, sides: i => i ? null : false });
    const w = G.at(-5.65, 0), H = 4.75; quad(w, -H, H, 3.75, 7.55, 0, chalk, F.PLAIN); slab(w, -H, H, 7.5, 7.72, -0.2, 0.42, dark); slab(w, -H, H, 3.62, 3.8, 0, 0.16, dark);
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 1.56; window(w, x, 4.6, 0.86, 1.6); hood(w, x, 6.33, 0, 0.42, 0.58, 0.07, chalk, { n: 7, sides: 'out' }); w.near.face(Array.from({ length: 8 }, (_, j) => [x + 0.42 * Math.cos(j / 7 * Math.PI), 6.33 + 0.42 * Math.sin(j / 7 * Math.PI), 0.012]), shade, { ...T, out: OUT }); }
    // below: dark brick and black timber, two roll-up doors of glass
    const base = brick('#4b3a35'); quad(w, -H, H, -1.2, 3.62, 0, base, F.PLAIN); for (const x of [-H + 0.2, 0, H - 0.2]) slab(w, x - 0.2, x + 0.2, -1.2, 3.62, 0, 0.12, base); slab(w, -H, H, 2.78, 2.9, 0, 0.1, dark);
    const roll = (x0, x1) => { quad(w, x0 - 0.12, x1 + 0.12, -0.2, 2.78, 0.02, dark); pane(w, (x0 + x1) / 2, 0.1, 0.035, x1 - x0, 2.6, black, { cols: 2, rows: 1, proud: 0 }); for (const y of [0.62, 1.14, 1.66, 2.18]) quad(w.near, x0, x1, y - 0.03, y + 0.03, 0.045, dark); };
    roll(-3.35, -1.35); roll(1.3, 3.35); door(w, -4.0, 0.05, 0.85, 2.3, dark, black); door(w, -0.72, 0.05, 0.75, 2.3, steel, pale); door(w, 0.72, 0.05, 0.72, 2.3, timber, black); door(w, 3.95, 0.05, 0.8, 2.3, dark, black);
    quad(w, -3.95, -0.45, 2.98, 3.42, 0.03, stuff(k, '#d9a79b')); sign(w, 'haven-band', -2.2, 2.95, 0.045, { ink: '#a53327' }); sign(w, 'burgerway', 2.35, 2.95, 0.14, { ink: '#d8492f', lit: true });
    hanging(w, -H + 0.12, 3.95, 5.05, 1.05, white, red, ['HAVEN', 'HOT', 'CHICKEN'], 0.14); hanging(w, H - 0.1, 2.75, 3.5, 1.05, white, red, ['BURGER', 'WAY'], 0.16);
    { const m = w.at(-0.02, 0.5), g = stuff(k, '#2f5a41'); m.box(0, 0.1, 0.16, 0.62, 4.9, 7.1, g, PL); for (const t of [-1, 1]) { const s = m.at(t * 0.09, 0.1, t * 90); quad(s, -0.22, 0.22, 4.95, 7.05, 0, white); s.face([[-0.5, 4.9, 0], [0, 4.25, 0], [0.5, 4.9, 0]], g, { ...T, out: OUT }); [...'MOFONGO'].forEach((l, i) => text(s.near, l, 0, 6.77 - i * 0.285, 0.012, 0.21, i > 4 ? gold : g, { center: true, bold: 0.18 })); } } // the arrow of the restaurant upstairs
    w.light(0, 2.4, 1.5, 6, 3, 0.4);

    // the brown front beside it: three windows under keystones, and the pizzeria's deep porch
    const b = G.at(-14.3, 0), B = 3.9; pierced(b, -B, B, -1.2, 7.9, 0, umber, [{ x: 0.2, w: 6.2, sill: -1.2, spring: 2.85, rise: 0 }], { depth: 0.9 }); slab(b, -B, B, 7.85, 8, -0.2, 0.32, stone, T); slab(b, -3.2, 3.6, 2.85, 3.15, 0, 0.1, rust);
    for (const x of [-2.45, 0, 2.45]) { b.open(x, 4.3, 0, 1.25, 1.8, winDark, { m: 0.07, proud: 0.04 }); slab(b.near, x - 0.85, x + 0.85, 4.05, 4.22, 0, 0.12, stone, T); slab(b.near, x - 0.13, x + 0.13, 6.2, 6.55, 0, 0.06, stone, T); }
    const p = b.at(0, -0.9); quad(p, -2.95, 3.35, -1.2, 2.85, 0, base, F.PLAIN); shop(p, -1.7, 2, 0.8, 2.5, wood, { transom: 0, cols: 2 }); door(p, -2.35, 0.05, 0.9, 2.2, timber, wood); door(p, 2.7, 0.05, 0.9, 2.2, timber, wood); hanging(b, -B + 0.1, 3.9, 5.15, 1.5, white, red, ['TOWN', 'PIZZA'], 0.29);

    // the printer's red house: an arched window between two doors
    const D = S.at(-21.55, 0, 0, 0.6), house = [[-24.9, 0], [-18.2, 0], q(6.1, -20.2), q(16.1, -20.4), q(16.2, -26.4)]; S.prism(house, -0.6, 7.75, rust, { ...PL, roof: tar, sides: i => i ? null : false }); const R = 3.35;
    pierced(D, -R, R, -1.2, 7.75, 0, rust, [{ x: 0, w: 1.7, sill: 0.45, spring: 2.05 }], { depth: 0.2, n: 6 }); D.open(0, 0.45, -0.19, 1.7, 2.45, arch, { rise: 0.85, m: 0.03, proud: 0.02 }); for (const x of [-2.2, 2.2]) { slab(D, x - 0.72, x + 0.72, -1.2, 2.75, 0, 0.1, stone, T); door(D, x, 0.1, 0.9, 2.25, white, pale, 0.12); }
    for (const x of [-2.1, 0, 2.1]) window(D, x, 4.3, 0.9, 1.7); slab(D, -R, R, 7.0, 7.25, 0, 0.2, white, T); slab(D, -R, R, 7.7, 7.85, -0.2, 0.34, stone, T); slab(D, -R, R, 3.6, 3.78, 0, 0.1, stone, T); hanging(D, -1.05, 3.1, 4, 1.35, stuff(k, '#3f4b86'), white, ['PRINTING', 'GRAPHICS'], 0.17); for (const x of [-23.6, -19]) S.box(x, -3, 0.75, 1.3, 7, 9.7, rust, { ...PL, roof: tar });
  }

  // ---- the west side opposite Audubon Street
  function west() {
    k.home(428, -150); const f = k.at(415.43, -161.64, -14, -3.45), cream = stuff(k, '#d3c5a9'), maroon = stuff(k, '#8d2f35'), green = stuff(k, '#35584a'), X = 15.85, H = 4.4, clay = brick('#8f5040');
    const NOTCH = [13.7, 12.6], line = [[X, 22.6], [X, 15.3], NOTCH, [X, 9.9], [X, 3.7]], ring = [[-15, 24.1], [-13.1, 24.1], [-13.1, 22.6], ...line, [-10.4, 3.7], [-10.4, 11], [-15, 12.2]];
    f.prism(ring, -1, H, cream, { ...PL, roof: tar, sides: i => i > 2 && i < 7 ? false : null }); mould(f, [[-13.1, 22.6], ...line], [[0, H - 0.16], [0.1, H - 0.12], [0.1, H + 0.06], [-0.2, H + 0.06]], dark);
    const span = (a, b) => [f.at(a[0], a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI), Math.hypot(b[0] - a[0], b[1] - a[1])], TOP = 2.75;
    // each stretch: a cream wall above, posts, and what stands between them
    const stretch = (a, b, holes) => { const [g, L] = span(a, b); pierced(g, 0, L, -1, H, 0, cream, holes.map(([x0, x1, sill]) => ({ x: (x0 + x1) / 2, w: x1 - x0, sill, spring: TOP, rise: 0 })), { depth: 0.16 }); return [g, L]; };
    { const [g, L] = stretch(line[0], line[1], [[0.45, 3.55, 1.05], [3.75, 5.75, -1], [5.95, 6.95, 0.5]]), e = g.at(0, -0.16), i = g.at(0, -0.9); // Good Nature Market
      slab(g, 0.45, 3.55, -1, 1.02, -0.16, 0.12, clay, T); quad(g, 0.45, 3.55, -1, 1.05, 0.012, clay, F.PLAIN); shop(e, 0.45, 3.55, 1.05, TOP, grey, { cols: 4, transom: 0 }); quad(e, 3.75, 5.75, -1, TOP, 0, steel); door(e, 4.3, 0.05, 0.95, 2.2, white, pale); shop(e, 4.95, 5.75, 0.35, TOP, grey, { cols: 1 }); shop(e, 5.95, 6.95, 0.5, TOP, grey, { cols: 1 });
      slab(g, 1.15, 6.15, 3.42, 4.02, 0, 0.07, maroon, T); for (const y of [3.47, 3.93]) quad(g.near, 1.25, 6.05, y, y + 0.035, 0.08, white); sign(g, 'good-nature', 3.65, 3.42, 0.085, { ink: '#f1ead9' }); lamps(g, [1.9, 3.65, 5.4], 4.18, white); awning(g, [[0, 0], [3.7, 0]], 2.3, 2.55, 1.5, maroon); g.light(3.6, 2.3, 1.6, 6, 3, 0.4); }
    { const [g, L] = stretch(line[1], line[2], [[0.35, L0(1, 2) - 0.45, 0.5]]); shop(g.at(0, -0.16), 0.35, L - 0.45, 0.5, TOP, grey, { cols: 2 }); }
    { const [g, L] = stretch(line[2], line[3], [[0.45, L0(2, 3) - 0.15, 0.5]]); shop(g.at(0, -0.16), 0.45, L - 0.15, 0.5, TOP, grey, { cols: 2 }); slab(g, 0.55, L - 0.25, 3.45, 3.98, 0, 0.06, dark, T); text(g.near, 'HABESHA', L / 2 + 0.1, 3.6, 0.075, 0.25, gold, { center: true, bold: 0.16 }); lamps(g, [1.1, 2.4], 4.18, white); }
    { const [g, L] = stretch(line[3], line[4], [[0.15, 1.55, 0.5], [1.7, 2.75, -1], [2.95, 5.55, 0.5]]), e = g.at(0, -0.16); shop(e, 0.15, 1.55, 0.5, TOP, grey, { cols: 1 }); quad(e, 1.7, 2.75, -1, TOP, 0, steel); door(e, 2.22, 0.05, 0.85, 2.2, steel, grey); shop(e, 2.95, 5.55, 0.5, TOP, grey, { cols: 2 });
      slab(g, 0.5, 5.4, 3.42, 4.02, 0, 0.07, dark, T); text(g.near, 'HABESHA ETHIOPIAN', 2.95, 3.6, 0.085, 0.27, gold, { center: true, bold: 0.16 }); lamps(g, [1.4, 2.95, 4.5], 4.18, white); }
    awning(f, [[X - 3, 22.6], line[0], line[1], [NOTCH[0] + 0.02, NOTCH[1] + 0.02]], 2.62, 3.3, 0.95, maroon); awning(f, [[NOTCH[0] + 0.02, NOTCH[1] - 0.02], line[3], line[4]], 2.62, 3.3, 0.8, green);
    function L0(i, j) { return Math.hypot(line[i][0] - line[j][0], line[i][1] - line[j][1]); }

    // the terrace: teal umbrellas over small tables, red chairs
    const n = f.near, teal = stuff(k, '#4fa3a8'), ground = (x, z) => { const p = f.pt([x, 0, z]); return k.ground(p[0], p[2]) - f.y; };
    for (const [x, z, u] of [[18.3, 20.6, 0], [18.3, 17.6, 1], [18.2, 14.4, 1]]) { const y = ground(x, z); n.cyl(x, z, 0.4, y + 0.7, y + 0.74, steel, { n: 8, flags: F.TRIM }); n.box(x, z, 0.05, 0.05, y, y + (u ? 2.5 : 0.7), steel, { ...T, top: false }); if (u) { n.lathe(x, z, [[1.15, y + 2.08], [0, y + 2.6]], teal, { n: 8, flags: F.TRIM }); n.lathe(x, z, [[0, y + 2.58], [1.15, y + 2.07]], teal, { n: 8, flags: F.TRIM }); }
      for (const t of [-1, 1]) { const c = z + t * 0.78; n.box(x, c, 0.42, 0.42, y + 0.42, y + 0.46, red, T); n.box(x, c + t * 0.2, 0.42, 0.04, y + 0.46, y + 0.86, red, T); for (const s of [-1, 1]) n.box(x + s * 0.18, c, 0.035, 0.36, y, y + 0.42, red, { ...T, top: false }); } }

    // The Whale Tea and its neighbour: brick, five white windows, a dark band with their names, the parapet in steps
    const Z0 = 3.55, Z1 = -6.95, L = Z0 - Z1, g = f.at(X - 0.02, Z0, 90), wall = [[X - 0.02, Z0], [X - 0.02, Z1], [7.7, Z1], [6.9, 3.8]]; f.prism(wall, -1, 6.9, clay, { ...PL, roof: tar, sides: i => i ? null : false }); quad(g, 0, L, 3.8, 6.75, 0, clay, F.PLAIN);
    for (const [a, b, y] of [[0, 1.3, 7.75], [1.3, 7.1, 7.5], [7.1, 9.1, 7.25], [9.1, L, 6.95]]) slab(g, a, b, 6.75, y, -0.3, 0.3, clay, { roof: stone, sides: null }); quad(g, 0, L, -1, 3.8, -0.002, dark, F.PLAIN);
    for (const [x, w] of [[1.75, 1.15], [4.05, 1.15], [6.45, 1.1], [8.25, 1.05], [9.85, 0.6]]) window(g, x, 4.55, w, 1.75); slab(g, 0, L, 3.72, 3.86, 0, 0.14, dark, T);
    for (const x of [0.14, 5.35, L - 0.14]) slab(g, x - 0.14, x + 0.14, -1, 2.9, 0, 0.1, clay, PL); slab(g, 0, L, 2.9, 3.72, 0, 0.08, dark); shop(g, 0.45, 3.35, 0.55, 2.8, black, { cols: 2, transom: 0 }); door(g, 4.2, 0.05, 1, 2.3, dark, black); shop(g, 5.7, 8, 0.55, 2.8, black, { cols: 2, transom: 0 }); door(g, 8.7, 0.05, 0.95, 2.3, dark, black);
    sign(g, 'whale-tea', 3.15, 3.0, 0.1, { ink: '#d8b45c' }); hood(g.near, 0.95, 3.32, 0.09, 0.2, 0.27, 0.02, gold, { to: 360, n: 12, sides: 'out' }); g.near.face([[0.8, 3.3, 0.1], [0.86, 3.23, 0.1], [1.0, 3.22, 0.1], [1.09, 3.33, 0.1], [0.95, 3.42, 0.1], [0.83, 3.38, 0.1]], gold, { ...T, out: OUT }); text(g, 'SUB', 6.35, 3.07, 0.1, 0.46, yellow, { bold: 0.18 }); text(g, 'WAY', 7.6, 3.07, 0.1, 0.46, white, { bold: 0.18 }); g.light(4, 2.4, 1.5, 6, 3, 0.35);
  }

  // ---- the east side towards Trumbull Street
  function north() {
    k.home(466, -206); const f = k.at(476.45, -203.42, -23.62, -3.35), clay = brick('#8a4336'), old = brick('#875443');
    // Chef Jiang: one storey of white brick, glass from end to end, its name in red on a dark board
    { const a = [-17, 1.9], b = [-15.3, 14.2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), H = 4.75, TOP = 3.05; f.prism([a, b, [16.1, 16.5], [16.9, 6.4], [17.4, 4.9]], -1, 4.2, old, { ...PL, roof: tar, sides: i => i ? null : false }); f.prism([[-8.7, 2.6], [-2.2, 3.2], [-3.2, 14.9], [-9.9, 14.3]], 4.2, 7.2, old, { ...PL, roof: tar });
      pierced(g, 0, L, -1, H, 0, chalk, [{ x: L / 2 + 0.1, w: L - 0.9, sill: 0.3, spring: TOP, rise: 0 }], { depth: 0.22 }); for (const x of [0, L]) g.box(x + (x ? -0.15 : 0.15), -1.2, 0.3, 2.4, 4, H, chalk, PL); quad(g.at(0, -0.3, 180), -L, 0, 4, H, 0, chalk, F.PLAIN); slab(g, 0, L, H, H + 0.1, -0.35, 0.42, dark, T); slab(g, 0.4, L - 0.2, TOP, TOP + 0.16, 0, 0.22, steel, T);
      const e = g.at(0, -0.22), x0 = 0.55, x1 = L - 0.35; shop(e, x0, 5.6, 0.3, TOP, grey, { cols: 4 }); quad(e, 5.6, 7.3, 0.3, TOP, 0, steel); shop(e, 5.7, 7.2, 2.45, TOP, grey, { cols: 1, transom: 0 }); door(g, 6.6, 0.05, 0.95, 2.25, steel, black, -0.14); pane(e, 5.88, 0.3, 0.02, 0.32, 2.05, black, { proud: 0 }); shop(e, 7.3, 8.6, 0.3, TOP, grey, { cols: 1 }); shop(e, 9.95, x1, 0.3, TOP, grey, { cols: 1 });
      quad(e, 8.6, 9.95, 0.3, TOP, 0.005, dark); shop(e, 8.65, 9.9, 2.45, TOP, grey, { cols: 1, transom: 0 }); for (let i = 0; i < 5; i++) quad(e, 8.72 + i * 0.25, 8.86 + i * 0.25, 0.35, 2.38, 0.02, steel); // the bars before the old door
      const m = 6.35; slab(g, m - 3.15, m + 3.15, 3.42, 4.42, 0, 0.12, timber, T); sign(g, 'chef-jiang', m + 0.5, 3.38, 0.14, { ink: '#dd4a3c', lit: true }); { const r = 0.4, P = Array.from({ length: 14 }, (_, i) => [m - 2.55 + r * Math.cos(i / 7 * Math.PI), 3.92 + r * Math.sin(i / 7 * Math.PI), 0.14]); g.face(P, white, { ...T, out: OUT }); hood(g.near, m - 2.55, 3.92, 0.14, 0.25, 0.33, 0.01, red, { from: 200, to: 400, n: 8, sides: 'out' }); } g.light(6, 2.4, 1.5, 6, 3, 0.4); }

    // Hong Kong Market: brick with sunk courses, two stacks of white bay windows, a blue awning along the shop
    { const a = [-19.5, -16.6], b = [-17.8, -3.9], L = 12.81, g = f.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), blue = stuff(k, '#333f74'), H = 12.1, far = [12.8, -2.6], side = f.at(...b, -Math.atan2(far[1] - b[1], far[0] - b[0]) * 180 / Math.PI), LS = 30.6, backs = [[12.8, -8.5], [12.4, -13], [6.8, -12.9], [-4.2, -13.8], [-13.7, -15.9]];
      const lots = stuff(k, '#8a4336', { mat: 'brick', trim: '#e2dccd', win: sash(0.9, 1.7, 3.4, 1), floorH: 3.4 }); f.prism([a, b, far, ...backs], -1, 11.6, clay, { ...PL, roof: tar, sides: i => i < 2 ? false : i === 2 ? { s: lots, plain: false, foot: 0.6 } : null });
      const holes = [{ x: 1.75, w: 1.35, sill: -1, spring: 2.95, rise: 0 }, { x: 5.5, w: 2.9, sill: 0.55, spring: 2.95, rise: 0 }, { x: 8.2, w: 2.1, sill: -1, spring: 2.95, rise: 0, depth: 0.6 }, { x: 10.75, w: 2.6, sill: 0.55, spring: 2.95, rise: 0 }]; pierced(g, 0, L, -1, 11.6, 0, clay, holes, { depth: 0.18 });
      { const e = g.at(0, -0.18), i = g.at(0, -0.6); for (const h of [holes[1], holes[3]]) { shop(e, h.x - h.w / 2, h.x + h.w / 2, 0.55, 2.95, grey, { cols: 2 }); slab(g, h.x - h.w / 2, h.x + h.w / 2, -1, 0.55, -0.1, 0.16, stone, T); } quad(i, 7.15, 9.25, -1, 2.95, 0, steel); shop(i, 7.25, 9.15, 2.4, 2.95, grey, { cols: 2, transom: 0 }); door(i, 8.35, 0.05, 1, 2.2, white, pale); pane(i, 7.52, 0.3, 0.02, 0.4, 1.95, grey, { proud: 0 });
        quad(e, 1.07, 2.43, -1, 2.95, 0, white); door(e, 1.75, 0.05, 0.9, 2.1, white, black); for (const x of [0.88, 2.62]) slab(g, x - 0.2, x + 0.2, -1, 2.95, 0, 0.1, white, T); }
      slab(g, 0, L, 3.7, 4.42, 0, 0.18, white, T); awning(g, [[-0.02, -0.05], [-0.02, 0], [L + 0.02, 0], [L + 0.02, -1.6]], 2.95, 3.72, 0.9, blue); sign(g, 'hong-kong-market', 7.75, 3.7, 0.3, { ink: '#c33a31' });
      const CORN = 11.25; mould(g, [[0, -0.1], [0, 0], [L, 0], [L, -0.6]], [[0.02, CORN], [0.12, CORN + 0.1], [0.12, CORN + 0.55], [0.45, CORN + 0.8], [0.45, CORN + 1], [-0.3, CORN + 1.05]], white);
      for (const [x, w] of [[0.55, 0.85], [3.05, 0.75], [L - 0.5, 0.9]]) { slab(g, x - w / 2, x + w / 2, 4.42, 10.75, 0, 0.14, clay, PL); slab(g, x - w / 2 - 0.08, x + w / 2 + 0.08, 4.25, 4.6, 0, 0.24, white, T); slab(g, x - w / 2 - 0.08, x + w / 2 + 0.08, 10.7, CORN, 0, 0.26, white, T); }
      for (const x of [1.8, 8.4]) for (const y of [5.3, 8.65]) window(g, x, y, 0.62, 1.1); for (const [x0, x1] of [[1.05, 2.6], [7.7, 9.1]]) for (const y of [4.95, 7.2, 7.9, 10.3]) slab(g.near, x0, x1, y, y + 0.07, 0, 0.04, clay, T);
      const bay = (h, x, w, d, y0, y1, floors, iron) => { const c = 0.62, r = w / 2, R = [[x - r, 0], [x - r + c, d], [x + r - c, d], [x + r, 0]]; h.prism(R, y0, y1, white, { ...PL, top: false, sides: i => i === 3 ? false : null }); const s = Math.hypot(c, d), t = Math.atan2(c, d) * 180 / Math.PI;
        for (const y of floors) { h.at(x, d).open(0, y, 0, w - 2 * c - 0.3, 1.95, win, { m: 0.08, proud: 0.03 }); for (const q of [-1, 1]) h.at(x + q * (r - c / 2), d / 2, q * (90 - t)).open(0, y, 0, s - 0.3, 1.95, win, { m: 0.06, proud: 0.03 }); mould(h.near, R, [[0, y - 0.45], [0.08, y - 0.4], [0.08, y - 0.3], [0, y - 0.25]], white); }
        if (iron) { const Q = [[x - r - 0.1, 0.1], [x - r + c - 0.15, d + 0.32], [x + r - c + 0.15, d + 0.32], [x + r + 0.1, 0.1]]; h.cap([[x - r - 0.1, 0], ...Q, [x + r + 0.1, 0]], y0 + 0.06, dark, { flags: F.TRIM }); for (let i = 0; i < 3; i++) { const [p, q] = [Q[i], Q[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), v = h.near.at(p[0], p[1], -Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); for (const t of [0, 180]) { const o = v.at(t ? l : 0, 0, t); quad(o, 0, l, y0 + 0.86, y0 + 0.92, 0.01, dark); for (let j = 0; j * 0.17 < l; j++) quad(o, j * 0.17, j * 0.17 + 0.025, y0 + 0.06, y0 + 0.88, 0.01, dark); } } } };
      bay(g, 5.45, 3.2, 0.75, 4.35, 11.35, [5.15, 8.6], true); bay(g, 10.5, 2.7, 0.75, 4.35, 11.35, [5.15, 8.6], true);
      // the driveway's side: the white band runs on to the first of three more stacks of bays
      pierced(side, 0, LS, -1, 11.6, 0, clay, [{ x: 2.65, w: 2.9, sill: 0.75, spring: 2.95, rise: 0 }], { depth: 0.18 }); shop(side.at(0, -0.18), 1.2, 4.1, 0.75, 2.95, pale, { cols: 2 }); slab(side, 0, 5.6, 3.3, 4.05, 0, 0.12, white, T); slab(side, 0, LS, 11.35, 11.75, 0, 0.14, stone, T);
      for (const x of [7.2, 14.4, 21.6]) bay(side, x, 2.9, 0.75, 3.3, 10.6, [4.35, 7.8], false); for (const x of [10.8, 18, 25.4, 28.4]) for (const y of [4.7, 8.1]) window(side, x, y, 0.75, 1.4); g.light(7.7, 2.4, 1.5, 7, 4, 0.4); }
  }
}
