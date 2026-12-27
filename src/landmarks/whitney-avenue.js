// Houses and shops of Whitney Avenue that the city had wrong: numbers 31, 75 and 77. Outlines and heights from the scan and the 2023 aerial photograph;
// the fronts after street photographs of December 2024, June and September 2025. What none of them shows is plain wall.
import { rect } from '../landmark-kit.js';
import { hood, mould, pane, pierced, ribbon, slab, stuff, text } from './arts-parts.js';

export const name = 'Whitney Avenue';
export const replaces = ['w225011540', 'w225021001', 'w225021007'];
export const styles = {};

const OUT = [0, 0, 1], DEG = 180 / Math.PI;
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true };
  const brick = (c, o) => stuff(k, c, { mat: 'brick', ...o }), white = stuff(k, '#ece7db'), dark = stuff(k, '#33302f'), iron = stuff(k, '#2f3235'), sash = stuff(k, '#ece7db', { win: { type: 'sash' } });
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  // a flat bar from [x, y] to [X, Y] on the wall
  const bar = (g, [x, y], [X, Y], w, z, s) => { const L = Math.hypot(X - x, Y - y), a = -(Y - y) / L * w / 2, b = (X - x) / L * w / 2; g.face([[x - a, y - b, z], [X - a, Y - b, z], [X + a, Y + b, z], [x + a, y + b, z]], s, { ...T, out: OUT }); };

  pennington(); herbs(); steamed();

  // ---- 31 Whitney: a red brick house of two storeys, white cornice, dark shutters, an iron porch, gable walls in steps between pairs of chimneys
  function pennington() {
    k.home(434, -64); const f = k.at(434.63, -64.58, -12.89, -4.5), clay = brick('#9a5747'), lintel = stuff(k, '#8a7468'), slate = stuff(k, '#8d9196'), shut = stuff(k, '#39404c'), A = 6.4, B = 5.8, R = 0.4, E = 9.55, Y = 12.3, H1 = 10.75, H2 = 12.65;
    const at = (x) => E + (Y - E) * (x < R ? (x + A) / (R + A) : (A - x) / (A - R)); // the roof's height over x
    f.prism(rect(0, 0, 2 * A, 2 * B), -2.5, E, clay, { ...PL, top: false }); for (const [a, b] of [[-A, R], [R, A]]) f.face([[a, at(a), -B], [a, at(a), B], [b, at(b), B], [b, at(b), -B]], slate, { flags: F.ROOF, out: [0, 1, 0] });
    const C = 2.95, c = 0.62; for (const t of [-1, 1]) { const z = t * (B - 0.19); for (const [a, b, h] of [[-A, -C, H1], [-C, C, H2], [C, A, H1]]) f.box((a + b) / 2, z, b - a, 0.38, E - 0.02, h, clay, { ...PL, under: false, roof: lintel }); for (const x of [-C, C]) { f.box(x, t * (B - 0.35), 2 * c, 0.7, H1 - 0.6, 13.5, clay, { ...PL, under: false }); f.near.box(x, t * (B - 0.35), 2 * c + 0.16, 0.86, 13.3, 13.6, clay, { ...PL, roof: dark }); } }
    const window = (g, x, y, w, h) => { g.open(x, y, 0, w, h, sash, { m: 0.09, proud: 0.05 }); slab(g.near, x - w / 2 - 0.2, x + w / 2 + 0.2, y - 0.24, y - 0.09, 0, 0.1, lintel, T); quad(g.near, x - w / 2 - 0.2, x + w / 2 + 0.2, y + h + 0.09, y + h + 0.3, 0.012, lintel); };
    // the gable wall over the canal trail
    const N = f.at(0, -B, 180); for (const [x, y, w, h] of [[-1.5, 8.95, 0.85, 1.15], [1.8, 8.95, 0.85, 1.15], [-4.3, 6.15, 1.1, 1.8], [-0.35, 6.95, 0.85, 0.95], [4.6, 6.15, 1.1, 1.75], [-4.4, 3.4, 1.15, 1.45], [-0.3, 3.4, 1.15, 1.45], [4.6, 3.2, 1.1, 1.65], [-0.2, -0.85, 1.15, 1.5]]) window(N, -x, y, w, h);
    // the front
    const g = f.at(-A, 0, -90), n = g.near; for (const x of [-3.65, 0, 3.65]) for (const [y, h] of x ? [[1.55, 3.3], [6.15, 1.75]] : [[6.15, 1.75]]) { window(g, x, y, 1.15, h); for (const t of [-1, 1]) slab(n, x + t * 0.93 - 0.24, x + t * 0.93 + 0.24, y - 0.04, y + h + 0.06, 0, 0.06, shut, T); }
    mould(g, [[-B, -0.4], [-B, 0], [B, 0], [B, -0.4]], [[0.02, 8.85], [0.1, 8.9], [0.1, 9.05], [0.5, 9.1], [0.5, 9.32], [0.62, 9.5], [0.62, 9.6], [0, 9.72]], white);
    quad(g, -0.88, 0.88, 1.35, 4.65, 0.02, white); quad(g, -0.62, 0.62, 4.05, 4.45, 0.04, dark); for (let i = 0; i < 4; i++) for (const t of [-1, 1]) n.box(t * 0.3, 0.03, 0.44, 0.03, 1.5 + i * 0.62, 1.98 + i * 0.62, white, T); // the door and the light over it
    // its porch: panels of iron lace, a flat roof, a stone floor with steps at both ends
    const P = 1.72, Q = 1.45; g.box(0, 0.85, 3.9, 1.7, -0.6, 1.32, lintel, { ...PL, roof: stuff(k, '#b9b0a1') }); for (const t of [-1, 1]) for (let i = 0; i < 2; i++) n.box(t * (1.95 + 0.16 + i * 0.32), 0.95, 0.32, 1.2, -0.6, 1.32 - (i + 1) * 0.17, lintel, PL);
    slab(g, -P - 0.35, P + 0.35, 5.2, 5.36, 0, Q + 0.35, white); g.face([[-P - 0.35, 5.2, 0], [P + 0.35, 5.2, 0], [P + 0.35, 5.2, Q + 0.35], [-P - 0.35, 5.2, Q + 0.35]], dark, { ...T, out: [0, -1, 0] }); slab(g, -P - 0.1, P + 0.1, 5.02, 5.2, 0, Q + 0.12, iron, T);
    const lace = (e, x0, x1, y0, y1, m) => { for (const x of [x0, x1]) quad(e, x - 0.025, x + 0.025, y0, y1, 0, iron); const v = (y1 - y0) / m; for (let i = 0; i < m; i++) { bar(e, [x0, y0 + i * v], [x1, y0 + (i + 1) * v], 0.035, 0, iron); bar(e, [x1, y0 + i * v], [x0, y0 + (i + 1) * v], 0.035, 0, iron); } };
    const both = (x, z, turn, fn) => { fn(n.at(x, z, turn)); fn(n.at(x, z, turn + 180)); };
    for (const t of [-1, 1]) { both(t * (P - 0.2), Q, 0, e => lace(e, -0.2, 0.2, 1.32, 5.02, 8)); both(t * P, Q - 0.2, 90, e => lace(e, -0.2, 0.2, 1.32, 5.02, 8)); both(t * P, 0.2, 90, e => lace(e, -0.2, 0.2, 1.32, 5.02, 8)); }
    both(0, Q, 0, e => { const m = 9, v = 2 * (P - 0.4) / m; quad(e, -P + 0.4, P - 0.4, 4.66, 4.7, 0, iron); for (let i = 0; i < m; i++) { const x = -P + 0.4 + i * v; bar(e, [x, 4.7], [x + v, 5.02], 0.03, 0, iron); bar(e, [x + v, 4.7], [x, 5.02], 0.03, 0, iron); } for (const y of [1.45, 1.85, 2.05]) quad(e, -P + 0.4, P - 0.4, y, y + 0.035, 0, iron); for (let i = 0; i < 6; i++) { const x = -P + 0.62 + i * 0.44; bar(e, [x - 0.14, 1.48], [x + 0.14, 1.85], 0.04, 0, iron); bar(e, [x + 0.14, 1.48], [x - 0.14, 1.85], 0.04, 0, iron); } });
    // the round-headed white dormer over the door; at the back three plain ones, from the scan
    { const h = g.at(0, -0.85), r = 1.05, y = 9.6, arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [r * Math.cos(a), y + 0.55 + 0.95 * Math.sin(a)]; }), pts = [[-r, y], ...arc, [r, y]];
      h.face([...pts].map(([x, y]) => [x, y, 0]), white, { out: OUT }); for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - y - 0.4]; h.face([[...a, 0.06], [...b, 0.06], [...b, -2.6], [...a, -2.6]], white, { out: [m[0], m[1], 0] }); }
      const s = stuff(k, '#c6c3bb'); h.near.face(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [0.68 * Math.cos(a), y + 0.62 + 0.5 * Math.sin(a), 0.02]; }), s, { ...T, out: OUT }); quad(h.near, -0.68, 0.68, y + 0.1, y + 0.62, 0.02, s); }
    for (const z of [-3.8, -0.6, 3.3]) { f.box(4.95, z, 2.7, 1.6, 9.5, 10.85, white, { ...PL, under: false, roof: slate }); }
  }

  // ---- 75 Whitney: Naturegens Herb Store, a narrow brick front with one great arched window; its awning's lettering lies on the slope
  function herbs() {
    k.home(474, -226); const b = k.at(478.72, -223.33, -19.37, -3.2), clay = brick('#8f5547'), tar = stuff(k, '#8a8680'), cut = stuff(k, '#cbbfae'), navy = stuff(k, '#2f3560'), cream = stuff(k, '#efe3c4'), plum = stuff(k, '#5b4878'), grey = stuff(k, '#a9b2bb'), glass = ribbon(k, '#33302f', '#46565f', 2, 1.4), pale = ribbon(k, '#ece7db', '#6f7f88', 2, 1.4), door = ribbon(k, '#a9b2bb', '#46565f', 2, 1.4);
    b.prism([[-13.5, -3.02], [-13.36, 1.87], [-7.9, 1.9], [1.3, 3.2], [3.7, 3.4], [3.3, -3.3], [-6.2, -3.4]], -1.2, 9.4, clay, { ...PL, roof: tar }); b.prism([[3.7, 3.4], [6.6, 3.4], [7.4, 4.3], [12.1, 5], [13.3, 5], [12.3, 2.3], [11.9, -5], [5.2, -4.7], [5.2, -3.4], [3.3, -3.3]], -1.2, 6.7, clay, { ...PL, roof: tar });
    const g = k.at(466.25, -228.33, -107.9, -3.3), n = g.near, H = 2.44; pierced(g, -H, H, 3.2, 9.7, 0.12, clay, [{ x: -0.05, w: 1.9, sill: 4.8, spring: 7.25 }], { depth: 0.1, trim: white }); slab(g, -H, H, 9.62, 9.78, -0.3, 0.5, cut, T); for (const t of [-1, 1]) g.face([[t * H, -1, 0], [t * H, -1, 0.12], [t * H, 9.7, 0.12], [t * H, 9.7, 0]], clay, { out: [t, 0, 0] });
    // the arch: white columns, blocks, a fan of leaded glass over a pair of glazed doors
    const X = -0.05; quad(g, X - 0.95, X + 0.95, 4.8, 7.25, 0.03, white); for (const t of [-1, 1]) { pane(g, X + t * 0.44, 4.95, 0.045, 0.74, 1.8, pale, { proud: 0 }); slab(n, X + t * 1.1 - 0.12, X + t * 1.1 + 0.12, 4.8, 7.1, 0.12, 0.1, white, T); slab(n, X + t * 1.28 - 0.32, X + t * 1.28 + 0.32, 7.1, 7.34, 0.12, 0.16, white, T); }
    hood(g, X, 7.25, 0.12, 0.93, 1.24, 0.08, white, { n: 12, sides: 'out' }); g.face(Array.from({ length: 13 }, (_, i) => [X + 0.95 * Math.cos(i / 12 * Math.PI), 7.25 + 0.95 * Math.sin(i / 12 * Math.PI), 0.03]), stuff(k, '#6f7f88'), { ...T, out: OUT });
    for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; bar(n, [X + 0.3 * Math.cos(a), 7.25 + 0.3 * Math.sin(a)], [X + 0.95 * Math.cos(a), 7.25 + 0.95 * Math.sin(a)], 0.035, 0.045, white); } hood(n, X, 7.25, 0.035, 0.3, 0.34, 0.01, white, { n: 6, sides: 'out' }); slab(n, X - 0.14, X + 0.14, 8.45, 8.85, 0.12, 0.14, white, T);
    slab(g, -H, H, 4.56, 4.78, 0.12, 0.08, cut, T); slab(n, -2.2, -1.45, 4.95, 5.95, 0.12, 0.04, plum, T); text(n, 'MANDY', -1.82, 5.2, 0.17, 0.13, white, { center: true, bold: 0.18 });
    // below: stone piers, the shop's dark glass, a grey door with panes
    quad(g, -H, H, -1, 3.2, 0.12, cut, F.PLAIN); quad(g, -2.08, 0.25, 0.05, 3.2, 0.13, dark); pane(g, -1.42, 0.3, 0.14, 1.22, 2.7, glass, { proud: 0 }); pane(g, -0.25, 0.15, 0.14, 0.86, 2.4, glass, { proud: 0 }); quad(g, 0.62, 1.72, 0.05, 2.75, 0.13, grey); pane(g, 1.17, 0.95, 0.14, 0.86, 1.65, door, { cols: 2, rows: 1, proud: 0 }); for (const y of [1.45, 2.05]) quad(n, 0.74, 1.6, y, y + 0.05, 0.15, grey);
    const A = 4.54, B = 3.0, O = 1.05; g.face([[-H, B, O], [H, B, O], [H, A, 0.14], [-H, A, 0.14]], navy, { ...T, out: [0, 1, 1] }); g.face([[-H, B, O], [H, B, O], [H, A, 0.13], [-H, A, 0.13]], navy, { ...T, out: [0, -1, -1] }); for (const t of [-1, 1]) for (const o of [-1, 1]) n.face([[t * H, B, O], [t * H, B, 0.13], [t * H, A, 0.13]], navy, { ...T, out: [o, 0, 0] });
    const slope = { k, face: (P, s, o) => n.face(P.map(([x, y, z]) => [x, y, O + 0.012 + z - (y - B) * (O - 0.14) / (A - B)]), s, { ...o, out: [0, 1, 1] }) }; text(slope, 'NATUREGENS HERB STORE', 0, 3.6, 0, 0.27, cream, { center: true, bold: 0.17 }); quad(slope, -H, H, B, B + 0.14, 0, stuff(k, '#8d8560'));
    n.box(0.95, O + 0.1, 1.3, 0.06, 2.75, 3.52, plum, T); ['THERAPEUTIC', 'MASSAGE', 'ACUPUNCTURE'].forEach((l, i) => text(n, l, 0.95, 3.3 - i * 0.22, O + 0.14, 0.11, white, { center: true, bold: 0.16 })); g.pave(rect(0, 0.8, 5, 1.6)); g.light(0, 2.3, 1.6, 5, 3, 0.35);
  }

  // ---- 77 Whitney: Steamed, a white clapboard gable over dark red awnings, a little terrace beside the steps
  function steamed() {
    k.home(473, -232); const f = k.at(473.39, -232.53, -16.22, -3.1), wood = stuff(k, '#e4e2dc', { mat: 'clapboard' }), shingle = stuff(k, '#77787a', { roofMat: 'shingle' }), red = stuff(k, '#7c2b30'), low = brick('#8f5547'), step = stuff(k, '#b7b0a5'), blinds = stuff(k, '#ece7db', { glass: '#8d979c', win: { type: 'sash' } }), glass = ribbon(k, '#ece7db', '#46565f', 2, 1.4), dim = ribbon(k, '#4a3a33', '#46565f', 2, 1.4);
    const W = 3.95, E = 6.1; f.prism(rect(0, 0, 11, 2 * W), 0.6, E, wood, { ...PL, top: false, under: false }); f.prism(rect(0, 0, 11, 2 * W), -1.2, 0.6, low, { ...PL, top: false }); f.gable(0, 0, 11, 2 * W, E, 1.65, shingle, { ov: 0.3, ends: wood });
    const window = (h, x, y, w, t) => { h.open(x, y, 0, w, t, blinds, { m: 0.12, proud: 0.05 }); }, N = f.at(0, -W, 180); for (const d of [3.2, 6.5, 7.4]) window(N, 5.5 - d, 4.55, 0.7, 1.15); for (const d of [2.7, 5.9, 7.3, 8.2]) window(N, 5.5 - d, 2, 0.7, 1.25);
    const g = f.at(-5.5, 0, -90), n = g.near; mould(g, [[-W - 0.3, 0], [W + 0.3, 0]], [[0, 5.92], [0.1, 5.96], [0.28, 6.02], [0.28, 6.14], [0, 6.2]], white); // the closed pediment
    for (const t of [-1, 1]) { g.face([[t * (W + 0.3), 5.98, 0.2], [0, 7.76, 0.2], [0, 7.5, 0.2], [t * (W - 0.3), 5.98, 0.2]], white, { ...T, out: OUT }); slab(n, t * (W - 0.1) - 0.1, t * (W - 0.1) + 0.1, 0.6, 5.94, 0, 0.05, white, T); }
    quad(g, -0.62, 0.42, 6.42, 6.98, 0.03, white); quad(n, -0.5, 0.3, 6.52, 6.88, 0.045, stuff(k, '#8d9196')); for (const x of [-2.75, -0.15, 2.6]) window(g, x, 4.62, 0.76, 1.15);
    // the shop: a floor above the pavement, windows over white panels, the door to the right
    quad(g, -3.6, 0.6, 1.45, 3.7, 0.02, white); pane(g, -2.05, 2.4, 0.03, 2.7, 1.15, glass, { cols: 3, proud: 0 }); pane(g, 0.05, 2.4, 0.03, 0.8, 1.15, glass, { proud: 0 }); quad(g, 1.35, 3.05, 1.45, 3.8, 0.03, white); quad(g, 1.62, 2.78, 1.45, 3.6, 0.04, dark); pane(g, 2.2, 2.2, 0.05, 0.9, 1.2, dim, { proud: 0 });
    const awning = (x0, x1, y0, y1, o, s) => { for (const t of [1, -1]) { g.face([[x0, y0 + 0.2, o], [x1, y0 + 0.2, o], [x1, y1, 0.03], [x0, y1, 0.03]], s, { ...T, out: [0, t, t] }); g.face([[x0, y0, o], [x1, y0, o], [x1, y0 + 0.2, o], [x0, y0 + 0.2, o]], s, { ...T, out: [0, 0, t] }); for (const x of [x0, x1]) n.face([[x, y0, o], [x, y0, 0], [x, y1, 0], [x, y0 + 0.2, o]], s, { ...T, out: [t, 0, 0] }); } };
    awning(-W - 0.1, 0.95, 3.2, 4.3, 1.5, red); awning(0.95, 3.6, 3.75, 4.3, 1.25, red); slab(g, 0.85, 3.7, 4.3, 4.42, 0, 1.3, white, T); g.face([[0.85, 4.42, 1.3], [3.7, 4.42, 1.3], [3.5, 4.62, 0], [1.05, 4.62, 0]], red, { ...T, out: [0, 1, 1] }); g.face([[0.85, 4.3, 1.3], [3.7, 4.3, 1.3], [3.7, 4.3, 0], [0.85, 4.3, 0]], white, { ...T, out: [0, -1, 0] });
    const slope = { k, face: (P, s, o) => n.face(P.map(([x, y, z]) => [x, y, 1.515 + z - (y - 3.4) * 1.47 / 0.9]), s, { ...o, out: [0, 1, 1] }) }; text(slope, 'STEAMED', -3.05, 3.55, 0, 0.3, white, { center: true, bold: 0.17 }); quad(slope, -1.9, -1.0, 3.42, 4.08, 0, white); quad(slope, -1.82, -1.08, 3.47, 4.03, 0.01, red); text(slope, 'DINING TAKE OUT', -0.02, 3.72, 0, 0.13, white, { center: true, bold: 0.17 }); text(n, '77', 2.2, 3.79, 1.265, 0.13, white, { center: true, bold: 0.17 });
    // terrace and steps
    g.box(-1.6, 0.9, 4.9, 1.8, -1, 0.75, low, { ...PL, roof: step }); for (const t of [0, 180]) { const e = n.at(-1.6, 1.74, t); for (const y of [1.1, 1.5]) quad(e, -2.45, 2.45, y, y + 0.04, 0, iron); for (let i = 0; i <= 14; i++) quad(e, i * 0.35 - 2.465, i * 0.35 - 2.435, 0.75, 1.54, 0, iron); }
    g.box(2.2, 0.5, 1.7, 1, -1, 1.45, step, { ...PL, roof: step }); g.at(2.2, 1, 0, -0.25).steps(0, 0, 1.7, 8, step, { rise: 0.19, run: 0.27 });
    for (const t of [-1, 1]) for (const o of [90, -90]) { const e = n.at(2.2 + t * 0.85, 0, o), s = o > 0 ? -1 : 1; bar(e, [s * 0.9, 2.35], [s * 3, 1.0], 0.045, 0, iron); for (let i = 0; i < 6; i++) { const u = 0.95 + i * 0.4, y = 2.32 - (u - 0.9) * 0.643; quad(e, s * u - 0.015, s * u + 0.015, y - 1.1, y, 0, iron); } }
    g.light(0, 2.6, 1.5, 6, 3, 0.4);
  }
}
