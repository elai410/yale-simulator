// Two fronts of the Memorial Quadrangle after photographs of 15 July 2023: Saybrook's corner of Elm and York Streets, and Branford's gable
// on High Street, north of the Memorial Gateway. A smooth face stands a hand before the measured wall, so the scan's stock windows go under it.
// Called by branford-saybrook.js; frames and heights are the colleges' own.
import { block, chimney, dormers, downpipe, oriel, shield } from './college-parts.js';

// a coped gable, its peak at x = 0: a metres to the left, b to the right, the eaves yl and yr; corner buttresses stepped at `steps`
export function gable(f, a, b, yl, yr, y, back, steps, { stone, lime }) {
  const F = f.k.F, n = f.near, z = 0.3; f.face([[0, y, z], [-a, yl, z], [-a, -1.5, z], [b, -1.5, z], [b, yr, z]], stone, { out: [0, 0, 1] });
  for (const [t, e, h] of [[-1, a, yl], [1, b, yr]]) {
    f.face([[t * e, -1.5, z], [t * e, h, z], [t * e, h, -back], [t * e, -1.5, -back]], stone, { out: [t, 0, 0] });
    const u = (y - h) / e, C = [[t * (e + 0.12), h - 0.12 * u + 0.12], [0, y + 0.16], [0, y - 0.2], [t * (e - 0.12), h + 0.12 * u - 0.3]];
    n.face(C.map(p => [...p, z + 0.09]), lime, { flags: F.TRIM, out: [0, 0, 1] }); n.face([[...C[0], z + 0.09], [...C[1], z + 0.09], [...C[1], -0.2], [...C[0], -0.2]], lime, { flags: F.TRIM, out: [t, 1, 0] });
    if (steps) f.buttress(t * (e - 0.5), z, -1.5, steps.at(-1)[0], 0.95, 0.9, stone, { steps });
  }
}

// Elm and York Streets: a gable with a bay window of two storeys, lancets and a carved band over it; round the corner the wing on York Street.
export function saybrookCorner(Y, s) {
  const { stone, lime, soot, tudor, leaded } = s;
  const g = Y.at(-44.9, -25.96, 180), n = g.near; gable(g, 3.72, 3.95, 13.1, 13.1, 18.15, 2.4, [[6.8, 0.8], [8.7, 0.55], [11.2, 0.3]], s);
  oriel(g, 0, 0.3, 3, 0.75, 5.5, 11.7, [[6.05, 1.55], [9.3, 1.55]], lime, tudor, { c: 0.75, foot: 0.9 }); shield(n, 0, 11.35, 1.08, 0.5, lime);
  g.open(0, 2.6, 0.3, 1.6, 1.7, tudor, { m: 0.16 }); for (const x of [-1.6, 0, 1.6]) n.open(x, 12, 0.3, 0.5, 1.45, leaded, { rise: 0.45, m: 0.14 });
  for (let i = -2; i <= 2; i++) block(n, i * 0.92, 0.36, 0.62, 0.12, 14, 14.6, lime, 'fblrtu'); n.open(0, 15.9, 0.3, 0.26, 0.95, leaded, { m: 0.12 });
  for (const x of [-1.05, 0, 1.05]) block(n, x, 0.92, 0.5, 0.2, 11.7, 12.15, lime, 'fblrt'); // battlements on the bay (June 2025)
  // York Street: the corner wing's three floors, their windows and pipe measured in the photographs of August 2024 and June 2025; two gabled dormers;
  // the chimney rises from a breast that begins at the eaves. (Below the upper floor the trees hide the wall north of the lights drawn here.)
  const w = Y.at(-49.95, -17.1, -90), m = w.near, two = (x, y, h) => { for (const t of [-1, 1]) m.open(x + t * 0.29, y, 0, 0.44, h, leaded, { rise: 0.15, m: 0.13 }); };
  w.wall([-6.4, 0], [6.4, 0], -1.5, 10.35, stone, { plain: true }); m.box(0, 0.06, 12.8, 0.16, 10.05, 10.25, lime, { flags: w.k.F.TRIM });
  for (const x of [-3.8, -0.45]) m.open(x, 8.1, 0, 0.45, 1.35, leaded, { rise: 0.15, m: 0.14 }); m.open(3.3, 8.2, 0, 0.26, 1.15, leaded, { m: 0.1 });
  for (const [x, y, h] of [[1.85, 8.05, 1.35], [5.05, 8.05, 1.35], [-0.6, 4.9, 1.1], [1.8, 4.9, 1.1], [5.2, 4.9, 1.1], [1.75, 1.85, 1.35], [4.85, 1.85, 1.35]]) two(x, y, h); downpipe(w.at(-2.2, 0), 0, 0, 0, 10);
  dormers(Y, [[-48.4, -19.4, -90, 2.6, 2.6, 10.2, 12.5, 14.5, 1], [-48.46, -13.4, -90, 2.6, 2.6, 10.2, 12.5, 14.5, 1]], stone, tudor, { big: 1 });
  block(w, -5.7, -0.68, 2.4, 1.4, 10.2, 13.9, stone); w.loft([[-6.9, 0.02], [-4.5, 0.02], [-4.5, -1.38], [-6.9, -1.38]], 13.9, [[-6.6, -0.1], [-4.8, -0.1], [-4.8, -1.2], [-6.6, -1.2]], 14.6, stone, { flags: w.k.F.PLAIN }); chimney(Y, -49.3, -22.8, 1.1, 1.8, 14.5, 20, stone, { top: soot });
}

// Elm Street between the corner and the next gable: over the West Gate a tall mullioned window, the arms on a panel and a low gable moulding;
// beside it flat windows of two and three lights under the eaves (June 2025: two floors, then dormers)
export function saybrookPorch(Y, s) {
  const { stone, lime, tudor, leaded } = s, g = Y.at(-31.9, -27.42, 180), n = g.near, TRIM = { flags: g.k.F.TRIM, out: [0, 0, 1] };
  block(g, 0, 0.07, 4.3, 0.14, 4.35, 9.95, stone, 'flr'); g.face([[-2.15, 9.95, 0.14], [2.15, 9.95, 0.14], [0, 10.62, 0.14]], stone, { out: [0, 0, 1] });
  for (const x of [-0.72, 0, 0.72]) { g.open(x, 6.35, 0.14, 0.6, 1.45, leaded, { m: 0.12 }); g.open(x, 7.95, 0.14, 0.6, 0.75, leaded, { m: 0.12 }); } block(n, 0, 0.2, 1.1, 0.1, 4.7, 6, lime, 'flrtu'); shield(n, 0, 5.8, 0.25, 0.62, lime);
  for (const t of [-1, 1]) { n.face([[t * 2.2, 9.85, 0.26], [0, 10.55, 0.26], [0, 10.75, 0.26], [t * 2.2, 10.05, 0.26]], lime, TRIM); g.face([[t * 2.2, 10.05, 0.26], [0, 10.75, 0.26], [0, 10.75, -0.9], [t * 2.2, 10.05, -0.9]], lime, { flags: g.k.F.TRIM, out: [t, 3, 0] }); } n.box(0, 0.16, 4.5, 0.3, 4.3, 4.45, lime, { flags: g.k.F.TRIM });
  const w = Y.at(-37.55, -24.46, 180), m = w.near; w.wall([-3.64, 0], [3.64, 0], -1.5, 10.05, stone, { plain: true });
  for (const [x, L] of [[-2.55, 1.35], [1.5, 2.05]]) for (const y of [2.6, 6.05]) w.open(x, y, 0, y < 3 && L > 2 ? 2.7 : L, 1.6, tudor, { m: 0.15 }); m.box(0, 0.06, 7.2, 0.14, 5.5, 5.66, lime, { flags: g.k.F.TRIM });
}

// Elm Street, the tall gable between the porch and the great arches (June 2025): a round bay of two storeys on a rounded corbel, a pair of lights
// either side under it, three narrow windows low down. Leaves hide the peak and the left edge: plain.
export function saybrookElmGable(Y, s) {
  const { stone, lime, leaded, dark } = s, g = Y.at(-24.8, -24.65, 180), n = g.near, z = 0.3; gable(g, 4.3, 4.2, 13.65, 13.65, 19.1, 0.6, [[4.9, 0.5], [12.4, 0.3]], s);
  const bow = (w, d) => { const R = (w * w / 4 + d * d) / (2 * d), A = Math.asin(w / 2 / R); return Array.from({ length: 6 }, (_, i) => { const a = (i / 2.5 - 1) * A; return [Math.sin(a) * R, z + Math.cos(a) * R - R + d]; }); }, c = g.at(-0.4, 0), m = c.near, r = bow(2.9, 0.75);
  c.prism(r, 8.4, 14.6, stone, { plain: true, sides: j => j === 5 ? false : null }); c.loft(bow(1.3, 0.12), 7.2, r, 8.4, lime, { flags: g.k.F.PLAIN }); for (const [y, h] of [[8.35, 0.18], [9.5, 0.14], [11.5, 0.16], [12.4, 0.14], [14.5, 0.16]]) m.band(r, y, h, 0.08, lime);
  for (const y of [9.75, 12.65]) for (let i = 0; i < 5; i++) { const [p, q] = [r[i], r[i + 1]]; m.open((p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, 0.46, 1.55, leaded, { rise: 0.14, m: 0.08, proud: 0.05, turn: Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI }); }
  for (const x of [-2, 1]) for (const t of [-0.27, 0.27]) n.open(x + t, 5.6, z, 0.42, 1.3, leaded, { rise: 0.14, m: 0.12 }); for (const x of [-1.9, -0.4, 1.1]) n.open(x, 2.75, z, 0.46, 1.25, leaded, { m: 0.13 });
  n.box(0, z + 0.05, 7.6, 0.12, 4.75, 4.9, lime, { flags: g.k.F.TRIM });
  Y.at(-29.62, -25.26, 90).near.open(0, 1.3, 0, 0.95, 1.8, dark, { rise: 0.45, m: 0.16 }); // a small dark arch beside the porch
}

// High Street: a bay window of two storeys high up under a traceried window, flat mullioned lights below it
export function branfordGable(B, s) {
  const { stone, lime, tudor, tracery, leaded, niche } = s, g = B.at(53.06, -9.28, 90), n = g.near; gable(g, 3.88, 3.75, 14, 14.2, 19.05, 1.4, [[5.2, 0.95], [9.2, 0.7], [13, 0.4]], s);
  oriel(g, 0, 0.3, 3, 0.8, 8.1, 14.3, [[8.6, 1.6], [11.6, 1.7]], lime, tudor, { c: 0.8, foot: 1.05 }); shield(n, 0, 10.95, 1.13, 0.5, lime);
  g.open(0, 14.75, 0.3, 1.5, 2.4, tracery, { rise: 1.1, m: 0.24, proud: 0.09 }); for (const t of [-1, 1]) n.open(t * 3.1, 11.5, 0.72, 0.4, 1.7, niche, { rise: 0.35, m: 0.1 });
  for (const [x, w] of [[-1.75, 0.62], [0, 1.5], [1.75, 0.62]]) g.open(x, 5, 0.3, w, 1.7, w > 1 ? tudor : leaded, { m: 0.15 }); for (const x of [-1.35, 1.35]) g.open(x, 1.75, 0.3, 1.35, 1.75, tudor, { m: 0.15 });
  for (const y of [1.3, 4.5]) n.box(0, 0.34, 5.6, 0.14, y, y + 0.16, lime, { flags: g.k.F.TRIM });
}
