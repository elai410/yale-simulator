// Trumbull College along Elm Street after street photographs of June 2025 (called by trumbull-je-hopper.js, in its frame T): the
// towers' bay windows over pairs of wide arched windows, the low aisle of the hall, the two gates' surroundings, the walls along the pavement.
import { archRing, block, iron, lantern, onLand, oriel } from './college-parts.js';
import { curl, stroke } from './carving.js';

// One street end over its gabled slab (drawn by `end`): two arched windows in limestone with a pier between them, a bay on a corbel with a
// narrow light on either side, small lancets above, stepped buttresses at the corners. rows: sills and heights in the bay.
function front(f, a, b, s, { x = 0, rows, top, lan, battled = false, flank = rows.length }) {
  const { TG, lime, tudor, leaded } = s, n = f.near, z = 0.3, w = 3.6;
  for (const t of [-1, 1]) { block(f, x + t * 1.72, z + 0.03, 2.75, 0.1, 0.75, 3.55, lime, 'flrt'); f.open(x + t * 1.72, 1.55, z + 0.08, 2.05, 1.55, tudor, { rise: 0.42, m: 0.16, proud: 0.05 }); archRing(n, x + t * 1.72, z + 0.08, 2.4, 2.35, 2.75, 0.55, 0.14, 0.12, lime, { jambs: false, n: 3 }); }
  block(n, x, z + 0.14, 0.72, 0.2, 0.75, 3.5, lime, 'flr');
  oriel(f, x, z, w, 0.8, 4.3, top, rows, lime, tudor, { c: 0.55, foot: 0.85 }); for (const [y, h] of rows.slice(0, flank)) for (const t of [-1, 1]) n.open(x + t * 2.3, y, z, 0.5, h, tudor, { m: 0.13 });
  if (battled) { block(n, x, z + 0.72, w - 0.9, 0.14, top, top + 0.55, lime, 'fblrt'); for (const t of [-1, 1]) for (const e of [1, 2.2]) block(n, x + t * e * 0.52, z + 0.8, 0.28, 0.03, top + 0.12, top + 0.42, TG, 'f'); }
  for (let i = 0; i < 4; i++) n.open(x + (i - 1.5) * 1.35, lan, z, 0.48, 1.35, leaded, { rise: 0.3, m: 0.12 });
  for (const t of [-1, 1]) f.buttress(t < 0 ? -a + 0.55 : b - 0.55, z, -1.5, 10.6, 0.95, 0.62, TG, { steps: [[3.7, 0.62], [7.4, 0.42], [10.6, 0.22]] });
}

// a mullioned window of nx lights in ny tiers, w wide and h high in all, in one stone frame
function lights(f, x, y, z, w, h, nx, ny, { lime, leaded }) { block(f.near, x, z + 0.03, w + 0.36, 0.08, y - 0.18, y + h + 0.18, lime, 'flrtu'); const a = w / nx, b = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) f.open(x + (i + 0.5) * a - w / 2, y + j * b + 0.05, z + 0.06, a - 0.12, b - 0.12, leaded, { m: 0.06, proud: 0.02 }); }

// an iron panel between two stone piers of the pavement's wall, L long
function railing(g, L, s, lime, stone) {
  const n = g.near; g.box(0, 0, L, 0.36, -0.9, 0.22, stone, { plain: true, top: false }); block(n, 0, 0, L, 0.4, 0.22, 0.32, lime, 'fbt'); for (const y of [0.42, 0.98]) block(n, 0, 0, L, 0.045, y, y + 0.05, s, 'fbtu');
  const m = Math.round(L / 0.42), d = L / m; for (let i = 0; i < m; i++) { const x = (i + 0.5) * d - L / 2; block(n, x - d / 2, 0, 0.035, 0.035, 0.32, 1.12, s, 'fblr'); stroke(n, curl(x, 0.72, 0.15, 90, i % 2 ? 1 : -1), 0, 0.025, s, true); }
}

export function trumbullStreet(T, end, s) {
  const { TG, lime, tudor, leaded } = s, k = T.k, black = iron(k), LAN = { w: 0, lan: 0 };
  // the towers either side of the hall, their bays three storeys high under a pierced parapet; the last block's two
  const tall = { rows: [[4.8, 1.45], [7.7, 1.4], [10.5, 1.35]], top: 12.2, lan: 13.4, battled: true, flank: 1 };
  { const f = T.at(-25.76, 21.24); end(f, 4.41, 3.12, [15.3, 16.4], 19, TG, LAN); front(f, 4.41, 3.12, s, { ...tall, x: -0.6 }); }
  { const f = T.at(26.76, 21.59); end(f, 4.46, 4.25, [14.96, 15.14], 18.7, TG, LAN); front(f, 4.46, 4.25, s, tall); }
  { const f = T.at(46.6, 21.92); end(f, 3.9, 3.9, [12.6, 12.6], 16.2, TG, { ...LAN, back: 0.7 }); front(f, 3.9, 3.9, s, { rows: tall.rows.slice(0, 2), top: 9.8, lan: 10.9 }); }

  // the hall's aisle: eight low arches with windows in them, small buttresses between, a coping; behind it the hall's lancets in threes
  { const a = T.at(2, 21.98), n = a.near, P = 3.65, back = -0.34; a.arches([-14.6, 0], [14.6, 0], -1.6, 4.3, TG, { n: 8, w: 2.6, spring: 3.15, rise: 0.85, depth: 0.4, back: false, trim: lime });
    block(a, 0, back - 0.02, 29.2, 0.04, -1.5, 3, TG, 'f'); for (const t of [-1, 1]) block(a, t * 14.9, -0.18, 0.6, 0.36, -1.5, 4.3, TG, 'flr'); block(a, 0, -0.3, 30.4, 1.1, 4.2, 4.44, lime, 'flrtu');
    for (let i = 0; i < 8; i++) { const x = (i - 3.5) * P, two = i < 2; archRing(n, x, 0, 2.6, 0, 1.55, 0.85, 0.22, 0.1, lime, { jambs: false, n: 4 }); a.open(x, 0.95, back, two ? 1.05 : 2.1, two ? 0.95 : 0.85, tudor, { rise: two ? 0 : 0.42, m: two ? 0.2 : 0.12, proud: 0.05 }); }
    for (let i = -4; i <= 4; i++) { block(n, i * P, 0.16, 0.42, 0.34, -1.2, 2.3, TG, 'flr'); n.face([[i * P - 0.24, 2.3, 0.36], [i * P + 0.24, 2.3, 0.36], [i * P + 0.24, 2.8, 0], [i * P - 0.24, 2.8, 0]], lime, { flags: k.F.TRIM, out: [0, 1, 1] }); }
    const h = T.at(0.35, 15.84); block(h, 0, 0.15, 34.4, 0.34, 2.9, 8.3, TG, 'flrt'); block(h, 0, 0.2, 34.6, 0.5, 8.1, 8.4, lime, 'flrt');
    for (let i = 0; i < 9; i++) for (const e of [-1, 0, 1]) { const low = i < 2; h.open((i - 4) * 3.72 + e * 0.64, low ? 5.4 : 4.1, 0.32, 0.44, low ? 1.7 : 3, leaded, { rise: 0.2, m: 0.1 }); } }
  // its west end: a higher bay with one leaded window under a string course; its east end: a bay with a window of nine lights, a pierced parapet set back above
  { const g = T.at(-14.65, 21.72), n = g.near; block(g, 0, 0.12, 3.9, 0.26, -1.5, 5.55, TG, 'flr'); g.open(0.1, 2.95, 0.25, 2.7, 1.2, tudor, { m: 0.18 }); for (const y of [2.5, 4.75]) block(n, 0, 0.3, 3.95, 0.14, y, y + 0.14, lime, 'flrtu'); }
  { const g = T.at(19.95, 21.75), n = g.near; block(g, 0, -0.3, 4.7, 1, -1.5, 4.75, TG, 'flrt'); lights(g, 0, 1.25, 0.2, 2, 2.4, 3, 3, s); block(n, 0, 0, 4.76, 0.5, 4.6, 4.8, lime, 'flrt');
    const p = T.at(19.9, 18.15), m = p.near; block(p, 0, 0.1, 4.8, 0.3, 4.4, 7.4, TG, 'flrt'); block(m, 0, 0.27, 4, 0.06, 5.75, 6.75, lime, 'flrt'); for (let i = -3; i <= 3; i++) m.open(i * 0.54, 5.9, 0.3, 0.34, 0.6, leaded, { rise: 0.2, m: 0.05, proud: 0.03 }); block(m, 0, 0.15, 4.9, 0.44, 7.2, 7.45, lime, 'flrt'); }

  // the gate by the hall: a stone front rising to a low gable, two pierced panels
  { const g = T.at(-18.66, 23.09), n = g.near, z = 0.3, TRIM = { flags: k.F.TRIM, out: [0, 0, 1] }, W = 3.45, lo = 4.9, hi = 5.95; for (const t of [-1, 1]) block(g, t * (W + 2.25) / 2, z / 2, W - 2.25, z, -1.5, 3.9, TG, 'flr'); const o = { out: [0, 0, 1] };
    g.face([[-W, 3.85, z], [W, 3.85, z], [W, lo, z], [0, hi, z], [-W, lo, z]], TG, o); for (const t of [-1, 1]) { g.face([[t * W, 3.85, z], [t * W, lo, z], [t * W, lo, -0.4], [t * W, 3.85, -0.4]], TG, { out: [t, 0, 0] }); n.face([[t * (W + 0.1), lo - 0.06, z + 0.12], [0, hi - 0.06, z + 0.12], [0, hi + 0.2, z + 0.12], [t * (W + 0.1), lo + 0.2, z + 0.12]], lime, TRIM); g.face([[t * (W + 0.1), lo + 0.2, z + 0.12], [0, hi + 0.2, z + 0.12], [0, hi + 0.2, -0.4], [t * (W + 0.1), lo + 0.2, -0.4]], lime, { flags: k.F.TRIM, out: [t, 3, 0] });
      block(n, t * 1.2, z + 0.03, 1.75, 0.08, 4.1, 4.82, lime, 'flrt'); for (let i = -1; i <= 1; i++) n.open(t * 1.2 + i * 0.54, 4.2, z + 0.07, 0.42, 0.46, leaded, { rise: 0.2, m: 0.04, proud: 0.03 }); } }
  // the two-storey link with the other gate: three windows of four lights over two tall ones, a small door
  { const g = T.at(36.4, 21.6), n = g.near; block(g, -1.15, 0.15, 7.2, 0.34, -1.5, 6.3, TG, 'flr'); for (const x of [-3.7, -0.4]) { lights(g, x, 1.65, 0.32, 2.05, 1.7, 3, 2, s); g.open(x, 4.75, 0.32, 2.3, 1.1, tudor, { m: 0.17 }); } block(g, 4.2, 0.15, 3.5, 0.3, 4.55, 6.3, TG, 'flr'); g.open(3.75, 4.75, 0.3, 2.3, 1.1, tudor, { m: 0.17 });
    n.open(-0.4, 0.55, 0.32, 1.15, 0.85, s.oaken, { m: 0.12 }); block(n, 0, 0.32, 9.6, 0.12, 6.16, 6.32, lime, 'flrtu'); lantern(onLand(T, 34.35, 21.92), 0, 1.25, 0); lantern(onLand(T, 40.29, 21.6), 0, 2.35, -0.9, { hang: 0.8 }); }

  // along the pavement: stone walls, four iron panels between piers before the arches, a dark gate at the hall's end
  { const wall = (x0, x1) => s.gardenWall(T, [[x0, 23.7], [x1, 23.7]], 0.95, TG, lime); wall(-14.9, -4.9); wall(9.5, 17.6); wall(20.1, 37.6); wall(43, 57.4); s.gardenWall(T, [[57.4, 23.7], [57.4, -8]], 0.95, TG, lime);
    for (let i = 0; i < 4; i++) railing(onLand(T, -3.1 + i * 3.6, 23.7), 3.1, black, lime, TG); for (let i = 0; i <= 4; i++) { const p = onLand(T, -4.9 + i * 3.6, 23.7); p.box(0, 0, 0.62, 0.62, -0.9, 1.22, TG, { plain: true, top: false }); p.near.box(0, 0, 0.74, 0.74, 1.22, 1.36, lime, { flags: k.F.TRIM }); }
    const q = onLand(T, 18.85, 23.7), m = q.near; block(q, 0, 0, 2.5, 0.08, 0.05, 1.75, black, 'fbt'); for (let i = -3; i <= 3; i++) block(m, i * 0.4, 0.06, 0.07, 0.06, 0.05, 1.82, s.dark, 'flrt'); for (const y of [0.5, 1.2]) block(m, 0, 0.06, 2.5, 0.06, y, y + 0.08, s.dark, 'ftu'); }
}
