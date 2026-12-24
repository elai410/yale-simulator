// Osborn Memorial Laboratories (1913), the gate of Science Hill: two long Collegiate Gothic wings in brownish-pink stone, one on
// Prospect Street and one on Sachem Street, and between them at the corner a castle gate with two octagonal towers, a two-storey
// oriel over the arch, and a passage through to the court. Plan and heights are off the 2023 laser scan and photographs; the scan
// has no north turret and spikes beside the gate, so the whole building is made here.
import { ngon, rect } from '../landmark-kit.js';

export const name = 'Osborn Memorial Laboratories', replaces = ['w217341973'];
const PLINTH = 1.9, FIRST = 5.8, TOP = 11.1, EAVE = 15.3, RIDGE = 20.1, COS = Math.cos(Math.PI / 8);

export function build(k) {
  k.home(319.5, -658.7); const f = k.at(319.52, -658.73, -14.48, 1.5), F = k.F; // +x runs east along Sachem Street
  const base = { wall: '#967f77', mat: 'ashlar', trim: '#b09990', roof: '#8d9693', glass: '#33363b', doorCol: '#3c3936', base: null, crenel: 0, door: 0 }, S = (win = { type: 'none' }, o = {}) => k.style('gothic', { ...base, ...o, win });
  const stone = S(), pale = S(undefined, { wall: '#b39c92', trim: '#b39c92', roof: '#ab958b' }), dark = S(undefined, { wall: '#866f67', trim: '#7e6860' }), deck = S(undefined, { roofMat: 'flat', roof: '#9b968c' }), copper = S(undefined, { trim: '#8fa79b', mat: 'plain' }), lamp = S(undefined, { wall: '#3f3a36', mat: 'plain', doorCol: '#ffc98a' });
  const cellar = S({ type: 'punched', w: 0.85, h: 0.75, sp: 2.05, sill: 0.75 }, { floorH: 1.95 }), timber = { trim: '#7a675f' }, big = S({ type: 'curtain_wall', w: 2, h: 3, sp: 9, sill: 1 }), great = S({ type: 'curtain_wall', w: 2, h: 3, sp: 9, sill: 1 }, timber), leaded = S({ type: 'tudor', w: 2, h: 3, sp: 9, sill: 1 }), door = S({ type: 'door', w: 2, h: 3, sp: 9, sill: 0 }, { doorCol: '#5a4334' });
  const rows = (sp, w) => [S({ type: 'grid', w, h: 3.05, sp, sill: 0.2 }, { ...timber, floorH: 3.9 }), S({ type: 'tudor', w: 1.95, h: 2.45, sp, sill: 0.65 }, { floorH: 3.7 })], RANGE = rows(4.1, 2.35), GABLED = rows(3.7, 1.85), plain = { plain: true };

  // A frame whose x runs along the wall from a to b (left to right from outside) and whose z points outward, and the wall's length.
  const side = (a, b, h = f) => [h.at(a[0], a[1], -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), Math.hypot(b[0] - a[0], b[1] - a[1])];
  const course = (g, x0, x1, y, h, o, s = pale) => { for (const [p, out] of [[[y, o, y + h, o], [0, 0, 1]], [[y + h, o, y + h + o * 0.5, 0], [0, 1, 0.1]], [[y, o, y, 0], [0, -1, 0]]]) g.face([[x0, p[0], p[1]], [x1, p[0], p[1]], [x1, p[2], p[3]], [x0, p[2], p[3]]], s, { flags: F.TRIM, out }); };
  // One face of a wing: a plinth with cellar windows, tall mullioned windows, great segmental ones between buttresses, and three-light
  // windows close under the eaves.
  const front = (g, L, { sp = 4.1, low = -1.5, butt = true, arched = true, top = EAVE, plainTop = false } = {}) => {
    const n = Math.max(1, Math.floor((L - 1) / sp)), X = i => (L - n * sp) / 2 + (i + 0.5) * sp, [ground, upper] = sp > 4 ? RANGE : GABLED;
    g.wall([0, 0], [L, 0], low, PLINTH, cellar, { foot: 0 }); g.wall([0, 0], [L, 0], PLINTH, FIRST, ground); g.wall([0, 0], [L, 0], FIRST, TOP, arched ? stone : ground, { foot: FIRST + 0.35 }); g.wall([0, 0], [L, 0], TOP, top, plainTop ? stone : upper);
    if (arched) for (let i = 0; i < n; i++) g.open(X(i), 6.35, 0, 2.4, 3.95, great, { rise: 0.8, m: 0.17, proud: 0.1 });
    if (butt) for (let i = butt === 'inner' ? 1 : 0; i <= (butt === 'inner' ? n - 1 : n); i++) { const x = X(i) - sp / 2; if (x > 0.3 && x < L - 0.3) g.buttress(x, 0, low, 10.75, 0.95, 1.15, stone, { steps: [[PLINTH, 1.2], [6.1, 1.02], [10.75, 0.72]] }); }
    course(g.near, 0, L, PLINTH - 0.12, 0.2, 0.14); course(g.near, 0, L, TOP - 0.1, 0.22, 0.12);
  };
  // The slate from an eave up to the flat deck behind it, with its copper gutter.
  const slope = (g, x0, x1, { gut = [x0, x1], run = RIDGE - EAVE } = {}) => { g.face([[x0, EAVE - 0.35, 0.35], [x1, EAVE - 0.35, 0.35], [x1, RIDGE, -run], [x0, RIDGE, -run]], stone, { flags: F.ROOF, out: [0, 1, 1] }); course(g.near, gut[0], gut[1], EAVE - 0.5, 0.2, 0.4, copper); };
  const pipe = (g, x) => g.near.box(x, 0.12, 0.13, 0.13, 0, EAVE - 0.4, copper, { flags: F.TRIM, top: false });
  // A cross gable flush with the wall below it: its roof running back, coping stones up its edges, a small window in its point.
  const gable = (g, x, w, rise, back, { both = false, win = 1.5, y = EAVE } = {}) => {
    g.at(x, -back / 2, 90).gable(0, 0, back, w, y, rise, stone, { ov: 0 });
    for (const e of both ? [0, 1] : [0]) { const h = e ? g.at(x, -back, 180) : g.at(x, 0);
      for (const t of [-1, 1]) for (const [z0, z1, a, b, out] of [[0.13, 0.13, 0, -0.45, [0, 0, 1]], [0.13, -0.4, 0, 0, [t, 1, 0]], [-0.4, -0.4, 0, -0.45, [0, 0, -1]]]) h.face([[t * (w / 2 + 0.25), y - 0.1 + a, z0], [0, y + rise + 0.32 + a, z0], [0, y + rise + 0.32 + b, z1], [t * (w / 2 + 0.25), y - 0.1 + b, z1]], pale, { flags: F.TRIM, out });
      h.near.pinnacle(0, -0.13, y + rise + 0.2, 0.3, 0.9, pale); if (win) h.open(0, y + rise * 0.3, 0, win, 1.5, leaded, { m: 0.16, proud: 0.08 }); }
  };
  // Battlements along a ring: a low wall with a notch in the middle of every side, or every so many metres.
  const battle = (g, ring, y, h, merlon, { gap = 0.5, step = 0, out = 0.24, s = pale } = {}) => {
    g.parapet(ring, y, h, s, { th: 0.42 }); g.near.band(ring, y - 0.3, 0.42, out, dark, { slope: 0.1 });
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = step ? Math.max(1, Math.round(L / step)) : 1, [e] = side(a, b, g); // (rings here run left to right as seen from outside)
      for (let j = 0; j <= n; j++) { const x0 = j ? (j - 0.5) * L / n + gap / 2 : 0, x1 = j < n ? (j + 0.5) * L / n - gap / 2 : L; if (x1 - x0 > 0.1) e.box((x0 + x1) / 2, -0.21, x1 - x0, 0.42, y + h, y + h + merlon, s, { ...plain, roof: s, sides: q => q === 1 && j === n || q === 3 && !j ? false : null }); } });
  };
  const turret = (g, x, z, r, y0, y, tops, { bands = [], turn = 0 } = {}) => { const o = q => ngon(x, z, q / COS, 8, turn); g.prism(o(r), y0, y, stone, { ...plain, top: false }); for (const b of bands) g.near.band(o(r), b, 0.25, 0.14, dark, { slope: 0.1 }); g.loft(o(r), y - 0.45, o(r + 0.24), y, dark, { flags: F.TRIM }); battle(g, o(r + 0.24), y, tops[0], tops[1], { gap: 0.42, out: 0.05 }); g.cap(o(r), y + 0.5, deck); };

  // --- the wing on Prospect Street, a pavilion with a gable at each end
  const west = side([-40.6, -17.9], [-40.6, 4]), park = side([-23.2, -2.4], [-23.2, -26.4]);
  front(...west); slope(west[0], -4.3, 26.3, { gut: [0, 21.9] }); pipe(west[0], 0.35); pipe(west[0], 21.5);
  for (const z of [-26.4, 4]) { const [g, L] = side([-41.2, z], [-41.2, z + 8.9]); front(g, L, { sp: 3.7, butt: false, arched: false, plainTop: true }); g.open(L / 2, 11.75, 0, 2.5, 2.5, leaded, { proud: 0.1 }); for (const t of [-1, 1]) g.open(L / 2 + t * 2.75, 11.75, 0, 0.8, 2.5, big, { proud: 0.1 }); }
  { const [g] = side([-41.2, -26.4], [-41.2, 12.9]); gable(g, 4.3, 8.9, RIDGE - EAVE, 18, { both: true }); gable(g, 34.85, 8.9, RIDGE - EAVE, 12); } // (the northern roof runs right through to the court)
  { const [g, L] = side([-41.2, 12.9], [-32.3, 12.9]); front(g, L, { butt: false, arched: false }); }
  { const [g, L] = side([-23.2, -26.4], [-41.2, -26.4]); front(g, L, { arched: false, butt: false }); }
  for (const z of [-17.9, 4]) for (const t of z < 0 ? [1] : [-1]) f.wall(t > 0 ? [-41.2, z] : [-40.6, z], t > 0 ? [-40.6, z] : [-41.2, z], -1.5, EAVE, stone, plain); // the pavilions' short returns
  front(...park); slope(park[0], -2.6, 20, { gut: [0, 15.4] }); gable(park[0], 10.6, 5, 3.1, 4.4, { win: 1.6 }); for (const x of [6.6, 14.8, 22.95]) pipe(park[0], x);
  f.prism([[-35.8, -22], [-28, -22], [-28, 0.2], [-29.2, 0.4], [-29.2, 8.5], [-35.8, 8.5]], 15, RIDGE, stone, { ...plain, roof: deck });

  // its north end: a battlemented block with a tall octagonal turret on one side and a smaller one on the other, and a low porch
  { const q = [[-34.8, -22.4], [-30.7, -22.4], [-30.7, -28], [-34.8, -28]]; f.prism(q, -1.5, 22.6, stone, { ...plain, roof: deck }); battle(f, q, 22.6, 0.7, 0.9, { step: 1.9, out: 0.12 }); }
  turret(f, -36.6, -27, 2, -1.5, 27.9, [1.35, 1.1], { bands: [22.6] }); turret(f, -30.4, -26.6, 1.42, -1.5, 25.6, [1, 0.9], { bands: [21.4] });
  { const h = f.at(-27.8, -31.3, 180); h.near.open(0, 2.15, 0, 1.5, 2.35, door, { rise: 0.6, m: 0.2, proud: 0.14 }); for (const x of [-1.6, 0, 1.6]) h.open(x, 6.2, 0, 0.7, 1.9, big, { rise: 0.35, m: 0.14, proud: 0.1 }); for (const y of [4.4, 9.2, 13, 17]) { h.open(4.7, y, -3.3, 1.5, 1.7, leaded, { proud: 0.08 }); h.open(8.8, y + 1.5, -2.3, 0.6, 1.3, big, { m: 0.13, proud: 0.09 }); } }
  f.prism(rect(-27.8, -29, 4.9, 4.6), -1.5, 9.6, stone, { ...plain, roof: deck }); battle(f, rect(-27.8, -29, 4.9, 4.6), 9.6, 0.5, 0.7, { step: 1.7, out: 0.12 });

  // --- the wing on Sachem Street
  const south = side([-13.3, 30.1], [31.2, 30.1]), lawn = side([31.1, 12.4], [-8.1, 12.4]); // the street; the court
  for (const [x0, x1] of [[0, 10], [10, 15.5], [15.5, 28.9], [28.9, 33.4], [33.4, 44.5]]) front(south[0].at(x0, 0), x1 - x0, { butt: x1 - x0 > 6 ? 'inner' : false });
  slope(south[0], -5, 47); gable(south[0], 12.75, 5.5, 3.7, 5, { win: 1.6 }); gable(south[0], 31.15, 4.5, 3, 4.2, { win: 1.6 }); for (const x of [0.3, 10, 15.5, 28.9, 33.4]) pipe(south[0], x);
  { const [g, L] = side([-22.8, 31], [-13.3, 31]); front(g, L, { sp: 3.7, butt: false, arched: false }); gable(g, L / 2, L, RIDGE - EAVE, 11); } // the gable beside the gate
  f.wall([-13.3, 31], [-13.3, 30.1], -1.5, EAVE, stone, plain); front(...side([-22.8, 24], [-22.8, 31]), { sp: 3.7, butt: false, arched: false }); f.wall([-22.8, 21.5], [-22.8, 24], -1.5, EAVE, stone, plain);
  for (const [x0, x1] of [[0, 10.1], [10.1, 14.5], [14.5, 25.1], [25.1, 30.4], [30.4, 39.2]]) front(lawn[0].at(x0, 0), x1 - x0, { butt: x1 - x0 > 6 ? 'inner' : false });
  slope(lawn[0], -5, 41.5, { gut: [0, 39.2] }); gable(lawn[0], 12.3, 4.4, 3, 4.2, { win: 1.6 }); gable(lawn[0], 27.75, 5.3, 3.6, 5, { win: 1.6 }); for (const x of [10.1, 14.5, 25.1, 30.4]) pipe(lawn[0], x);
  f.prism([[-18, 18.6], [-13.3, 18], [-10.4, 17.1], [32, 17.1], [32, 25.3], [-18, 25.3]], 15, RIDGE, stone, { ...plain, roof: deck });

  // the short wing at its east end, gable to the court, and the battlemented tower on the corner
  { const [g, L] = side([41.2, 3.9], [31.1, 3.9]), [e, M] = side([41.2, 22.5], [41.2, 3.9]), [w, N] = side([31.1, 3.9], [31.1, 12.4]);
    front(g, L, { low: -5, butt: 'inner', plainTop: true }); for (const x of [-2.1, -1.3, 0, 1.3, 2.1]) g.open(L / 2 + x * 1.08, 11.8, 0, 0.68, 2.7, big, { rise: 0.34, m: 0.13, proud: 0.09 }); g.open(L / 2, 16.6, 0, 2.4, 1.7, leaded, { proud: 0.08 });
    front(e, M, { low: -5 }); front(w, N, { butt: false }); gable(g, L / 2, L, 5.05, 19, { win: 0 }); course(e.near, 0, M, EAVE - 0.5, 0.2, 0.36, copper); course(w.near, 0, N, EAVE - 0.5, 0.2, 0.36, copper);
    const q = [[31.2, 31.3], [40.9, 31.3], [40.9, 22.4], [31.2, 22.4]]; f.prism(q, EAVE, 21.6, stone, { ...plain, roof: deck }); f.wall([31.2, 30.1], q[0], -1.5, EAVE, stone, plain); f.wall([40.9, 22.5], [41.2, 22.5], -5, EAVE, stone, plain); // (its short returns beside the wings)
    for (const [i, low] of [[0, -1.5], [1, -5]]) { const [h, W] = side(q[i], q[i + 1]); front(h, W, { sp: 3.7, low, butt: false, arched: false }); course(h.near, 0, W, 16, 0.22, 0.12); h.open(W / 2, 17, 0, 2.5, 2.4, leaded, { proud: 0.08 }); for (const t of [-1, 1]) h.open(W / 2 + t * 3, 17, 0, 0.8, 2.4, big, { proud: 0.08 }); }
    side(q[2], q[3])[0].open(2.6, 20.1 - 0.9, 0, 1.7, 1.5, leaded, { proud: 0.08 }); battle(f, q, 21.6, 0.9, 1.1, { step: 2.3, gap: 0.6 });
    const r = rect(32.87, 24.07, 3.46, 3.46); f.prism(r, 21, 24.1, stone, { ...plain, roof: deck }); battle(f, r, 24.1, 0.6, 0.8, { step: 1.7, out: 0.12 }); }

  // octagonal chimneys along the decks, two by two
  for (const [x, z, a, y] of [[-15.2, 22, 0, 23.6], [-4, 21.6, 0, 22.8], [5, 21.6, 0, 22.8], [13.1, 21.8, 0, 22.8], [22, 21.6, 0, 22.8], [-32.6, -9.6, 90, 22.8], [-32.6, 1.2, 90, 22.8]]) for (const t of [-0.62, 0.62]) { const o = q => ngon(x + (a ? 0 : t), z + (a ? t : 0), q / COS, 8); f.prism(o(0.5), RIDGE, y, stone, { ...plain, roof: deck }); f.near.band(o(0.5), y - 0.5, 0.35, 0.12, pale); f.near.band(o(0.5), RIDGE, 0.5, 0.14, pale, { slope: 0.1 }); }

  // --- the gate, in a frame that faces the street corner
  const g = f.at(-28.8, 18.9, -45), HALL = -20.4, W = 1.75, small = (h, y, w = 0.78, t = 1.55, x = 0, z = 2.95) => h.open(x, y, z, w, t, big, { m: 0.14, proud: 0.09 });
  for (const t of [-1, 1]) { const x = t * 4.72, o = r => ngon(x, -2.95, r / COS, 8), h = g.at(x, -2.95);
    g.prism(o(3.2), -1.5, 11.2, stone, { ...plain, top: false }); g.loft(o(3.2), 11.2, o(2.95), 11.55, dark, { flags: F.TRIM }); turret(g, x, -2.95, 2.95, 11.5, 25.7, [1.25, 1.1]);
    for (const [a, y] of t < 0 ? [[0, 19.4], [45, 22.5], [-45, 22.5], [-90, 19.4]] : [[0, 22.5], [-45, 19.4], [45, 19.4], [90, 22.5]]) small(h.at(0, 0, a), y);
    small(h, 2.1, 0.7, 1.3, 0, 3.2); small(h.at(0, 0, t * 45), 7, 0.7, 1.4, 0, 3.2); }
  // the arch, in three orders; the wall over it; two pairs of little windows; the parapet with a carved shield
  for (const [w, z, s] of [[5, 0, stone], [4.55, -0.35, pale], [4.05, -0.7, stone]]) g.at(0, z).arches([-3.5, 0], [3.5, 0], -1.5, 5.1, s, { w, spring: 3.7, rise: w / 2, depth: 0.35, back: false, trim: pale }); g.at(0, -1.05).arches([-3.5, 0], [3.5, 0], -1.5, 5.1, stone, { w: W * 2, spring: 3.7, rise: W, depth: 0.6, back: false });
  g.wall([-3.5, 0], [3.5, 0], 5.1, 18.1, stone, plain); g.wall([4.7, -5.9], [-4.7, -5.9], 14, 18.1, stone, plain); g.cap(rect(0, -2.95, 9.4, 5.9), 18.1, deck);
  for (const x of [-1.05, 1.05]) g.open(x, 16.15, 0, 1.45, 1.1, leaded, { m: 0.14, proud: 0.08 });
  g.near.band(rect(0, -2.95, 7, 5.9), 17.9, 0.36, 0.24, dark, { slope: 0.1 }); g.parapet(rect(0, -2.95, 7, 5.9), 18.1, 1, pale, { th: 0.42 });
  for (const z of [-0.21, -5.69]) { for (const x of [-2.93, 2.93]) g.box(x, z, 1.14, 0.42, 19.1, 20.1, pale, { ...plain, roof: pale }); g.box(0, z, 3.9, 0.42, 19.1, 20.1, pale, { ...plain, roof: pale }); g.box(0, z, 2.3, 0.42, 20.1, 20.75, pale, { ...plain, roof: pale }); }
  { const n = g.near; n.box(0, 0.05, 1.5, 0.1, 18.4, 20.45, dark, plain); n.face([[-0.42, 19.9, 0.2], [0.42, 19.9, 0.2], [0.42, 19.25, 0.2], [0, 18.75, 0.2], [-0.42, 19.25, 0.2]], pale, { out: [0, 0, 1] }); for (const x of [-0.62, 0.62]) n.cyl(x, 0.1, 0.11, 18.4, 20.4, pale, { n: 8 }); }

  // the oriel: canted, five lights wide and one deep, two storeys, on a moulded corbel with two brackets
  { const plan = (w, d, c) => [[-w, 0], [-w + c, d], [w - c, d], [w, 0]], full = plan(3.2, 0.95, 0.75), shell = (h, q, y0, y1, s, o = plain) => { for (let i = 0; i < 3; i++) h.wall(q[i], q[i + 1], y0, y1, s, o); }, lofted = (a, y0, b, y1, s) => { for (let i = 0; i < 3; i++) g.face([[a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]]], s, { flags: F.TRIM, out: [i - 1, y1 > y0 && b[1][1] > a[1][1] ? -0.4 : 0.4, 1] }); };
    lofted(plan(2.7, 0.12, 0.1), 4.75, plan(3.1, 0.82, 0.65), 5.3, dark); lofted(plan(3.1, 0.82, 0.65), 5.3, plan(3.35, 1.08, 0.82), 5.6, pale); lofted(plan(3.35, 1.08, 0.82), 5.6, full, 5.95, pale);
    shell(g, full, 5.9, 14.3, stone); for (const y of [10.45, 11.35]) for (let i = 0; i < 3; i++) course(side(full[i], full[i + 1], g)[0].near, 0, Math.hypot(full[i + 1][0] - full[i][0], full[i + 1][1] - full[i][1]), y, 0.18, 0.12);
    const [front3, L] = side(full[1], full[2], g), cants = [side(full[0], full[1], g), side(full[2], full[3], g)], light = (h, x, w) => { for (const [y, t, bar] of [[6.15, 4.15, 2.35], [11.65, 2.3, 1.05]]) { h.open(x, y, 0, w, t, big, { rise: w / 2, m: 0.09, proud: 0.05 }); h.near.box(x, 0.06, w, 0.1, y + bar, y + bar + 0.13, pale, { flags: F.TRIM }); } };
    for (const x of [-1.92, -1.04, 0, 1.04, 1.92]) light(front3, L / 2 + x, 0.72); for (const [h, M] of cants) light(h, M / 2, 0.74);
    for (const x of [-2.36, -1.48, -0.52, 0.52, 1.48, 2.36]) front3.near.box(L / 2 + x, 0.08, Math.abs(x) % 1 > 0.5 ? 0.2 : 0.14, 0.16, 5.95, 14.1, pale, { ...plain, top: false });
    lofted(full, 14.1, plan(3.36, 1.12, 0.84), 14.4, dark); const top = plan(3.36, 1.12, 0.84); shell(g, top, 14.4, 15.2, pale); g.cap(top, 15, deck);
    const inner = plan(3.0, 0.78, 0.6), rim = (y0, y1, a, b) => { for (const [p, q] of [[top, 1], [inner, -1]]) for (let i = 0; i < 3; i++) { const P = p[i], Q = p[i + 1], m = (P2, t) => [P2[0] + (Q[0] - P[0]) * t, P2[1] + (Q[1] - P[1]) * t]; const A = i === 1 ? m(P, a) : P, B = i === 1 ? m(P, b) : Q; if (i === 1 || a === 0) q > 0 ? g.wall(A, B, y0, y1, pale, plain) : g.wall(B, A, y0, y1, pale, plain); } };
    rim(14.4, 15.2, 0, 1); g.face([[top[0][0], 15.2, top[0][1]], [top[1][0], 15.2, top[1][1]], [inner[1][0], 15.2, inner[1][1]], [inner[0][0], 15.2, inner[0][1]]], pale, { flags: F.TRIM, out: [0, 1, 0] }); g.face([[top[1][0], 15.2, top[1][1]], [top[2][0], 15.2, top[2][1]], [inner[2][0], 15.2, inner[2][1]], [inner[1][0], 15.2, inner[1][1]]], pale, { flags: F.TRIM, out: [0, 1, 0] }); g.face([[top[2][0], 15.2, top[2][1]], [top[3][0], 15.2, top[3][1]], [inner[3][0], 15.2, inner[3][1]], [inner[2][0], 15.2, inner[2][1]]], pale, { flags: F.TRIM, out: [0, 1, 0] });
    for (const [x, w] of [[-1.95, 1.05], [0, 1.9], [1.95, 1.05]]) g.box(x, 0.95, w, 0.34, 15.2, 15.85, pale, { ...plain, roof: pale }); for (const x of [-1.85, 1.85]) { g.near.box(x, 0.3, 0.62, 0.6, 4.35, 4.95, pale, plain); g.near.box(x, 0.18, 0.5, 0.36, 3.95, 4.35, pale, plain); } }
  for (const x of [-3.05, 3.05]) { g.near.box(x, 0.3, 0.3, 0.3, 3.1, 3.6, lamp, { plain: true, flags: F.GLOW }); g.near.spire(rect(x, 0.3, 0.42, 0.42), 3.6, 3.85, lamp); g.near.box(x, 0.12, 0.06, 0.24, 3.3, 3.36, lamp, plain); }

  // the passage, lantern-lit, and the lecture hall over it with its battlemented front on the court
  g.wall([-W, -1.6], [-W, HALL + 0.5], -1.5, 2.2, stone, { flags: F.TUNNEL, plain: true, foot: -0.3 }); g.wall([W, HALL + 0.5], [W, -1.6], -1.5, 2.2, stone, { flags: F.TUNNEL, plain: true, foot: -0.3 });
  for (let i = 0; i < 8; i++) { const p = a => [W * Math.sin(a), 2.2 + W * Math.cos(a)], [x0, y0] = p((i / 4 - 1) * Math.PI / 2), [x1, y1] = p(((i + 1) / 4 - 1) * Math.PI / 2); g.face([[x0, y0, -1.6], [x1, y1, -1.6], [x1, y1, HALL + 0.5], [x0, y0, HALL + 0.5]], stone, { flags: F.PLAIN | F.TUNNEL, out: [-(x0 + x1), -1.5, 0] }); }
  g.pave([[-W, 0.6], [W, 0.6], [W, HALL - 0.6], [-W, HALL - 0.6]], '#cdbfae');
  { const hall = [[10.6, -19.2], [7.2, -19.1], [7.2, HALL], [-7.2, HALL], [-7.2, -19.1], [-11.6, -19.05]], c = g.at(0, HALL, 180);
    hall.slice(0, -1).forEach((a, i) => { const b = hall[i + 1]; if (i === 2) return; g.wall(a, b, -1.5, 15.6, stone, plain); }); c.arches([-7.2, 0], [7.2, 0], -1.5, 6.6, stone, { w: W * 2, spring: 3.7, rise: W, depth: 0.6, back: false, trim: pale }); c.wall([-7.2, 0], [7.2, 0], 6.6, 15.6, stone, plain);
    for (const x of [-1.95, 1.95]) { c.open(x, 7.9, 0, 2.4, 4.1, leaded, { m: 0.2, proud: 0.12 }); c.near.box(x, 0.12, 3.1, 0.24, 12.3, 12.5, pale, { flags: F.TRIM }); for (const t of [-1, 1]) c.near.box(x + t * 1.48, 0.12, 0.14, 0.24, 11.7, 12.3, pale, { flags: F.TRIM }); }
    g.cap([...hall, [-12, -14.6], [-9, -5.9], [9, -5.9], [13, -12]], 15.6, deck); hall.slice(0, -1).forEach((a, i) => { const b = hall[i + 1], [h, L] = side(a, b, g); if (L < 0.5) return; course(h.near, 0, L, 14.6, 0.3, 0.16, dark); h.wall([0, 0], [L, 0], 15.6, 16.2, pale, plain); h.wall([L, -0.42], [0, -0.42], 15.6, 16.2, pale, plain); h.face([[0, 16.2, 0], [L, 16.2, 0], [L, 16.2, -0.42], [0, 16.2, -0.42]], pale, { flags: F.TRIM, out: [0, 1, 0] });
      const n = Math.max(1, Math.round(L / 2.6)); for (let j = 0; j < n; j++) h.box((j + 0.5) * L / n, -0.21, L / n - 0.6, 0.42, 16.2, 17, pale, { ...plain, roof: pale }); }); }
  turret(f, -27.6, 2, 1.6, 15, 21.6, [0.7, 0.8]); turret(f, -11.6, 16.8, 1.6, 15, 21.6, [0.7, 0.8]);
}
