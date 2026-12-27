// 17 Hillhouse Avenue: pale stone panels, rows of upright windows on a 76 cm grid in an irregular rhythm, a stone bar and a low light under each.
// Plan and heights off the laser scan; windows read row by row off straightened photographs: the whole back from Temple Street (June 2026,
// checked against September 2025) and the corner by the entrance on Hillhouse Avenue (August 2016). Left plain because no picture shows them: the
// front beyond some 24 m from that corner, its top row next to the corner, both north sides, the south ends. The scan's dent beside the glass bay
// is filled (the picture shows wall there) and the glass bay above the low light over its fourth ledge.
import { pane, stuff, text } from './arts-parts.js';

export const name = '17 Hillhouse Avenue', replaces = ['w217270618', 'm6440']; // (m6440: Helen Hadley Hall behind it, pulled down in 2025; photographs of September 2025 and June 2026)
const FOOT = -1, WEST = 20.9, EAST = 21.3, TOP = 28, M = 0.757, DEEP = 0.34; // heights over the scan's ground
const HEAD = [18.98, 15.82, 12.66, 9.5]; // of the four upper rows; under each head 1.47 of glass, 0.36 of stone, 0.55 of glass

export function build(k) {
  k.home(329, -251); const F = k.F, f = k.at(329.30, -250.59, -15.78, -5.5), P = { flags: F.PLAIN };
  const tones = ['#c6c1b8', '#c1bbb0', '#c5c1b9'].map(c => stuff(k, c, { roof: '#a39d92' })), stone = tones[0], bar = stuff(k, '#cbc7be'), jamb = stuff(k, '#b9afa0'), concrete = stuff(k, '#a8a297'), coping = stuff(k, '#dcd8ce'), roof = stuff(k, '#a39d92');
  const steel = stuff(k, '#2f2c2b'), ledge = stuff(k, '#3b3735'), brown = stuff(k, '#8a7560'), ceiling = stuff(k, '#b5b0a6'), pipe = stuff(k, '#c3c9d0'), navy = stuff(k, '#23355c'), ink = stuff(k, '#35332f'), strip = stuff(k, '#ffe2a8');
  const glass = stuff(k, '#2a2b2d', { glass: '#4a5a6c', win: { type: 'ribbon' } }), low = stuff(k, '#2a2b2d', { glass: '#343c46', win: { type: 'ribbon' } });

  const quad = (g, x0, x1, y0, y1, s = stone, z = 0) => { if (x1 - x0 > 1e-3) g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { ...P, out: [0, 0, 1] }); };
  // One row of a wall that faces +z, from x0 to x1: stone in panels of a few tones between holes [x, width] set DEEP; two: with the bar and the low light
  const row = (g, x0, x1, y0, y1, holes, two = true) => { let x = x0, n = Math.round(y0); const d = -DEEP;
    for (const [a, w] of [...holes].sort((p, q) => p[0] - q[0]).concat([[x1, 0]])) {
      const m = Math.max(1, Math.round((a - x) / 1.9)); for (let i = 0; i < m; i++) quad(g, x + (a - x) * i / m, x + (a - x) * (i + 1) / m, y0, y1, tones[(n++ * 7 + (n >> 2)) % 3]); x = a + w; if (!w) break;
      for (const [q, t] of [[a, 1], [x, -1]]) g.face([[q, y0, 0], [q, y0, d], [q, y1, d], [q, y1, 0]], jamb, { ...P, out: [t, 0, 0] });
      for (const [y, t] of [[y0, 1], [y1, -1]]) g.face([[a, y, 0], [x, y, 0], [x, y, d], [a, y, d]], jamb, { ...P, out: [0, t, 0] });
      const c = a + w / 2, o = { cols: w > 2 ? 2 : 1, proud: 0 }; if (!two) { pane(g, c, y0, d, w, y1 - y0, glass, o); continue; }
      pane(g, c, y0 + 0.91, d, w, 1.47, glass, o); pane(g, c, y0, d, w, 0.55, low, o); quad(g, a, x, y0 + 0.55, y0 + 0.91, bar, -0.1);
      for (const [y, t] of [[y0 + 0.55, -1], [y0 + 0.91, 1]]) g.face([[a, y, -0.1], [x, y, -0.1], [x, y, d], [a, y, d]], bar, { ...P, out: [0, t, 0] }); } };
  // The four upper rows, top to bottom, and the stone between them ('5w': a wide window, '3': a narrow one, in grid steps from an end; at(n, w): where that is)
  const rows = (g, L, top, list, at) => { let y = top; HEAD.forEach((h, i) => { quad(g, 0, L, h, y, tones[i ? 1 : 0]); y = h - 2.38;
    row(g, 0, L, y, h, list[i].split(' ').map(q => { const w = q.endsWith('w') ? 1.46 : 0.7; return [at(parseInt(q), w), w]; })); }); quad(g, 0, L, 6.35, y, tones[1]); };
  const plain = (a, b, y0, y1, s = stone) => f.wall(a, b, y0, y1, s, { plain: true });

  // ---- the back, towards Temple Street: x runs north from the south corner
  { const g = f.at(17.4, 27.1, 90), L = 38.4, at = n => 0.68 + n * M;
    rows(g, L, EAST, ['0 2w 5 7w 10 12w 15w 18 20w 23 25w 28 30 32w 35 37w 40w 43 45w 48', '0w 3 5w 8 10w 13 15 17w 20w 23 25w 28 30 32w 35 37w 40 42w 45 47w', '0 2 5w 10 12 15w 20w 25 27 31 34 37w 42w 46 48', '0w 5 7 10w 15 17 20w 25 27 30w 35w 38 40 42w 47w'], at);
    row(g, 0, L, 4.92, 6.35, [...[5, 8, 11, 14, 17, 20].map(n => [at(n), 0.7]), [at(30), 2.17], [at(36), 2.17]], false); quad(g, 0, L, FOOT, 4.92); }

  // ---- the front on Hillhouse Avenue: x runs south to the entrance corner, from which the windows are counted
  { const L = 37.5, g = f.at(-17.4, 10.4 - L, -90), at = (n, w) => L - 0.7 - n * M - w, hole = 7.41, pier = 0.71;
    rows(g, L, WEST, ['10w 13 15w 18 20 22w 25 27w 30', '0w 3 5w 8 10w 13 15w 18 20 22w 25 27w', '0 5w 8 13 17w 20w 26 28', '0w 12w 17 20 22w 26w'], at);
    row(g, 0, L - hole, 4.92, 6.35, [...[20, 22, 24, 26].map(n => [at(n, 0.7), 0.7]), [at(16, 2.17), 2.17], [at(10, 2.17), 2.17]], false); quad(g, 0, L - hole, FOOT, 4.92); quad(g, L - pier, L, FOOT, 6.35);
    text(g.near, '17', L - 8.95, 6.58, 0.03, 0.22, ink); g.near.box(L - 7.85, 0.03, 0.5, 0.06, 5.35, 5.95, navy, { plain: true }); }

  // ---- the south side of the front wing: two windows, the entrance's other opening
  { const g = f.at(-17.4, 10.4), L = 12.2, open = [1.08, 5.55], w = [[5.98, 1.46]]; quad(g, 0, L, 12.66, WEST); row(g, 0, L, 10.28, 12.66, w); quad(g, 0, L, 9.5, 10.28, tones[1]); row(g, 0, L, 7.12, 9.5, w);
    quad(g, 0, L, 6.35, 7.12, tones[1]); quad(g, 0, open[0], FOOT, 6.35); quad(g, open[1], L, FOOT, 6.35, tones[2]); }

  // ---- the entrance hollowed out behind that corner: glass on two sides, brown walls, strip lights, a low concrete wall across both openings
  { const y0 = 3.6, y1 = 6.35, z0 = 2.99, z1 = 9.69, xa = -16.32, xb = -11.85, ring = [[-17.4, z0], [-15.2, 1.1], [-9.9, 1.1], [-9.9, 6.5], [xb, 6.5], [xb, 10.4], [-17.4, 10.4]];
    f.cap(ring, y0, concrete, { flags: F.PLAIN }); f.cap(ring, y1, ceiling, { flags: F.PLAIN, up: false });
    [jamb, stone, stone, brown, brown].forEach((s, i) => plain(...[[ring[0], ring[1]], [ring[1], ring[2]], [ring[2], [-9.9, 5.3]], [[-9.9, 5.3], ring[3]], [ring[3], ring[4]]][i], y0, y1, s)); plain(ring[4], ring[5], y0, y1, brown);
    pane(f, -12.55, y0, 1.1, 5.2, 2.65, low, { cols: 4 }); pane(f.at(-9.9, 3.6, -90), 0, y0, 0, 3.3, 2.65, low, { cols: 3 });
    for (const [x, z] of [[-15.5, 4], [-15.6, 6.1], [-16, 8.4]]) f.near.face([[x - 0.65, y1 - 0.02, z - 0.05], [x + 0.65, y1 - 0.02, z - 0.05], [x + 0.65, y1 - 0.02, z + 0.05], [x - 0.65, y1 - 0.02, z + 0.05]], strip, { flags: F.PLAIN | F.GLOW, out: [0, -1, 0] });
    f.face([[xa, y0, z1], [xa, y0, 10.4], [xa, y1, 10.4], [xa, y1, z1]], stone, { ...P, out: [1, 0, 0] }); f.face([[-17.4, y0, z1], [xa, y0, z1], [xa, y1, z1], [-17.4, y1, z1]], stone, { ...P, out: [0, 0, -1] });
    f.box(-17.27, (z0 + z1) / 2, 0.26, z1 - z0, FOOT, 5.03, concrete, { plain: true }); f.box((xa + xb) / 2, 10.27, xb - xa, 0.26, FOOT, 5.03, concrete, { plain: true }); }

  // ---- the bay of dark metal and glass in the angle, a ledge at every floor; the photograph ends at the low light of its top storey, so nothing is drawn above that
  { const a = -8.4, b = -5.2, z0 = 10.4, z1 = 12.85, box = [(a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0], w = f.at(a, z0, -90), s = f.at(a, z1), o = { plain: true, sides: i => i === 2 ? false : null }; f.box(...box, FOOT, 19.7, steel, o);
    for (let i = -2; i < 3; i++) { const y = 11.2 + i * 3.16; for (const [g, x, W] of [[w, 1.23, 2.16], [s, 1.65, 2.6]]) pane(g, x, y - 0.86, 0, W, 0.48, low); if (i > 1) break;
      for (const [g, x, W] of [[w, 0.54, 0.86], [w, 1.72, 1.18], [s, 0.95, 1.2], [s, 2.35, 1.2]]) pane(g, x, y, 0, W, 1.72, glass);
      f.box(box[0] - 0.04, box[1] + 0.04, box[2] + 0.08, box[3] + 0.08, y + 2, y + 2.1, ledge, o); } }

  // ---- the other walls, plain, and the roof storey
  for (const [a, b, y1, y0 = FOOT] of [[[-7.6, -27.1], [-17.4, -27.1], WEST], [[-7.6, -19.5], [-7.6, -27.1], WEST], [[-5, -19.5], [-7.6, -19.5], WEST], [[17.4, -11.3], [5.5, -11.3], EAST], [[4.9, 19.5], [4.9, 22.5], EAST], [[4.9, 22.5], [7.7, 22.5], EAST], [[7.7, 22.5], [7.7, 27.1], EAST], [[7.7, 27.1], [17.4, 27.1], EAST],
    [[5.5, -19.5], [-5, -19.5], TOP], [[5.5, -11.3], [5.5, -19.5], TOP], [[5.5, 19.5], [5.5, -11.3], TOP, 20.1], [[-5, -19.5], [-5, 10.4], TOP, 20.1], [[-5.2, 10.4], [-5.2, 19.5], TOP], [[-5.2, 19.5], [5.5, 19.5], TOP]]) plain(a, b, y0, y1);
  // a roof behind its parapet: the slab, and along `edge` (left to right from outside) a pale coping and the inner face
  const deck = (y, top, ring, edge) => { f.cap(ring, y, roof); edge.slice(1).forEach((b, i) => { const a = edge[i], h = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, g = f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), t = top + 0.07;
    quad(g, -h, h, top - 0.05, t, coping, 0.03); g.face([[-h, t, 0.03], [h, t, 0.03], [h, t, -0.35], [-h, t, -0.35]], coping, { flags: F.TRIM, out: [0, 1, 0] }); g.face([[-h, y, -0.35], [h, y, -0.35], [h, t, -0.35], [-h, t, -0.35]], stone, { ...P, out: [0, 0, -1] }); }); };
  const w = [[-5, -19.5], [-7.6, -19.5], [-7.6, -27.1], [-17.4, -27.1], [-17.4, 10.4], [-5, 10.4]], e = [[4.9, 19.5], [4.9, 22.5], [7.7, 22.5], [7.7, 27.1], [17.4, 27.1], [17.4, -11.3], [5.5, -11.3]], c = [[5.5, -19.5], [-5, -19.5], [-5, 10.4], [-5.2, 10.4], [-5.2, 19.5], [5.5, 19.5]];
  deck(20.1, WEST, w, w); deck(20.1, EAST, [...e, [5.5, 19.5]], e); deck(26.9, TOP, c, [...c, c[0]]);
  for (const [x, z, w, d, y] of [[8.1, -8.1, 2.5, 2, 21.6], [6.4, 21.1, 2.9, 2.6, 23]]) f.box(x, z, w, d, 20.1, y, concrete, { plain: true }); // the scan's housings
  for (const [z, r] of [[10.2, 0.2], [6.1, 0.29]]) f.cyl(6.3, z, r, 20.1, 30.4, pipe, { n: 10 }); // the two flues
}
