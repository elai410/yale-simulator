// Dwight Hall (Henry Austin, 1842-46), once the College Library: the first Gothic building at Yale, brown Portland sandstone from the
// Connecticut river. A tall narrow hall with a great window and two octagonal turrets at either end, copper domes on the turrets and a
// comb of openwork copper along the gables; aisles, two-storeyed links, and a gabled library for each student society on the wings.
// The massing is off the 2023 laser scan, turrets and openings after photographs from 1870 to today.
import { ngon, rect } from '../landmark-kit.js';

export const name = 'Dwight Hall', replaces = ['w139753858'];
export function build(k) {
  k.home(-159, 172); const f = k.at(-157.96, 172.52, 61.41, 2).at(-0.15, 0), { PLAIN, TRIM } = k.F; // +z is the lawn, +x Elm Street
  const base = { wall: '#8d7569', mat: 'ashlar', trim: '#9b877a', roof: '#6b7580', glass: '#68747f', doorCol: '#5d4334', base: null, cornice: null, crenel: 0 }, flat = (wall, mat = 'plain', o = {}) => ({ wall, mat, trim: wall, roof: wall, roofMat: 'flat', ...o });
  const S = (o = {}, type = 'none') => k.style('brownstone', { ...base, ...o, win: { type, w: 1, h: 2, sp: 4, sill: 1 } });
  const stone = S({ roof: '#9b877a', roofMat: 'flat' }), slate = S(), trim = S(flat('#9b877a')), great = S({ glass: '#7b8a94' }, 'tracery'), lights = S({}, 'tudor'), pane = S({}, 'curtain_wall'), door = S({}, 'door'), copper = S(flat('#7fae9f')), leaf = S(flat('#6d9c8f')), iron = S(flat('#35383b')), lamp = S(flat('#ead7ad', 'plain', { doorCol: '#ffcf8a' }));

  const bar = (s, x0, x1, z, y, h, o, m = trim) => { s.box((x0 + x1) / 2, z + o / 2, x1 - x0, o, y, y + h, m, { plain: true, roof: m, sides: i => i === 2 ? false : null }); s.cap(rect((x0 + x1) / 2, z + o / 2, x1 - x0, o), y, m, { up: false }); }; // a moulding on a wall
  const rake = (s, a, b, z0, z1, h, m = trim) => { const P = (p, y, z) => [p[0], p[1] + y, z]; for (const [z, o] of [[z1, 1], [z0, -1]]) s.face([P(a, 0, z), P(b, 0, z), P(b, h, z), P(a, h, z)], m, { flags: TRIM, out: [0, 0, o] }); for (const [y, o] of [[h, 1], [0, -1]]) s.face([P(a, y, z0), P(b, y, z0), P(b, y, z1), P(a, y, z1)], m, { flags: TRIM, out: [0, o, 0] }); for (const [p, o] of [[a, -1], [b, 1]]) s.face([P(p, 0, z0), P(p, 0, z1), P(p, h, z1), P(p, h, z0)], m, { flags: TRIM, out: [o, 0, 0] }); }; // a coping up a slope
  const label = (s, x, y, z, w, drop = 0.35) => { const n = s.near; bar(n, x - w / 2, x + w / 2, z, y, 0.16, 0.16); if (drop) for (const t of [-1, 1]) n.box(x + t * (w / 2 - 0.08), z + 0.07, 0.16, 0.14, y - drop, y, trim, { plain: true }); }; // a square drip-mould
  const pier = (s, x, z, w, y1) => { const n = s.near, a = 1.22; s.box(x, z, w * a, w * a, -1.5, 4, stone, { plain: true, top: false }); s.loft(rect(x, z, w * a, w * a), 4, rect(x, z, w, w), 4.35, trim); s.box(x, z, w, w, 4.2, y1, stone, { plain: true }); n.band(rect(x, z, w, w), y1 - 0.42, 0.14, 0.09, trim); n.band(rect(x, z, w, w), y1 - 0.12, 0.2, 0.09, trim); n.band(rect(x, z, w * a, w * a), -1.5, 2.5, 0.12, trim); n.loft(rect(x, z, w + 0.1, w + 0.1), y1 + 0.08, rect(x, z, w * 0.4, w * 0.4), y1 + 0.3, trim, { top: true }); };
  const flight = (s, x, z, w, y, n) => s.at(x, z, 0, y - n * 0.17).steps(0, 0, w, n, trim, { rise: 0.17, run: 0.32 });

  // the hall and its aisles
  f.at(0, 0.4, 90).gable(0, 0, 27, 6.5, 16.2, 2, slate, { ov: 0.2, ends: stone });
  for (const t of [-1, 1]) {
    const L = (z0, z1, x, y0, y1) => t > 0 ? f.wall([x, z0], [x, z1], y0, y1, stone, { plain: true }) : f.wall([-x, z1], [-x, z0], y0, y1, stone, { plain: true }); L(13.9, -13.1, 3.25, 8, 16.2); L(13.4, -12.6, 7.15, -1.5, 8.8);
    f.face([[t * 3.25, 11.1, 13.2], [t * 7.4, 8.65, 13.2], [t * 7.4, 8.65, -12.4], [t * 3.25, 11.1, -12.4]], slate, { flags: k.F.ROOF, out: [0, 1, 0] });
    for (const [z, a] of [[13.4, 0], [-12.6, 180]]) { const e = f.at(0, z, a), q = a ? -t : t, A = [q * 3.25, 11.35], B = [q * 7.15, 9.1]; q > 0 ? e.wall([3.25, 0], [7.15, 0], -1.5, [A[1], B[1]], stone, { plain: true }) : e.wall([-7.15, 0], [-3.25, 0], -1.5, [B[1], A[1]], stone, { plain: true }); q > 0 ? rake(e.near, A, B, -0.4, 0.09, 0.3) : rake(e.near, B, A, -0.4, 0.09, 0.3); bar(e.near, q > 0 ? 4 : -6.4, q > 0 ? 6.4 : -4, 0, -1.5, 2.5, 0.12); pier(e, q * 6.75, -0.35, 0.95, 10.4); }
    const c = f.at(t * 3.25, 0, t * 90); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 4.42 - t * 0.4; c.open(x, 12.05, 0, 1.15, 3.3, lights, { rise: 1, m: 0.24, proud: 0.12 }); if (i) { const b = x - 2.21; c.box(b, 0.24, 0.62, 0.48, 9.4, 16.5, stone, { plain: true, sides: j => j === 2 ? false : null }); c.near.pinnacle(b, 0.22, 16.5, 0.46, 2, trim); } } bar(c.near, -13.4, 13.4, 0, 15.95, 0.2, 0.16); bar(c.near, -12.6, 13, 0, 11.35, 0.18, 0.12);
  }

  // The two ends, the lawn's with the doorway: q stands on the wall between the turrets, looking out.
  for (const front of [true, false]) { const q = f.at(0, front ? 13.9 : -13.1, front ? 0 : 180), n = q.near;
    // the great window, deep in an arch of three orders
    q.arches([-2.6, 0], [2.6, 0], 5.9, 16.2, stone, { w: 3.5, spring: 6.9, rise: 2.75, depth: 0.2, back: false, trim }); q.arches([-1.9, -0.2], [1.9, -0.2], 5.9, 16, trim, { w: 3.04, spring: 6.9, rise: 2.45, depth: 0.2, back: false }); q.wall([-1.7, -0.4], [1.7, -0.4], 5.7, 15.7, trim, { plain: true }); q.open(0, 6.25, -0.4, 2.4, 8.3, great, { rise: 1.95, m: 0.2, proud: 0.1 }); n.box(0, -0.27, 2.4, 0.1, 9.1, 9.3, trim, { plain: true });
    q.face([[-1.75, 5.85, 0.05], [1.75, 5.85, 0.05], [1.5, 6.2, -0.35], [-1.5, 6.2, -0.35]], trim, { flags: TRIM, out: [0, 1, 1] }); bar(n, -2.6, 2.6, 0, 5.55, 0.32, 0.16);
    if (front) { // the door, set back under a square label, eight steps up from the grass
      q.arches([-2.6, 0], [2.6, 0], 1.3, 5.7, stone, { w: 3, spring: 3.5, rise: 0, depth: 0.55, back: false, trim }); q.box(0, -0.3, 5.2, 0.6, -1.5, 1.3, stone, { plain: true, roof: trim }); q.wall([-1.5, -0.55], [1.5, -0.55], 1.2, 4.9, trim, { plain: true }); q.open(0, 1.3, -0.55, 2.2, 2.95, door, { rise: 0.85, m: 0.2, proud: 0.1 }); label(q, 0, 5, 0, 3.7); flight(q, 0, 0, 4.3, 1.3, 8);
      for (const t of [-1, 1]) { const g = n.at(t * 1.95, 0.32), h = r => ngon(0, 0, r, 6); g.prism(h(0.16), 3.1, 3.6, lamp, { plain: true, top: false, flags: k.F.GLOW }); g.loft(h(0.08), 2.96, h(0.18), 3.1, iron, { flags: PLAIN }); g.spire(h(0.22), 3.6, 3.9, iron, { flags: PLAIN }); g.box(0, -0.16, 0.05, 0.34, 3.72, 3.78, iron, { plain: true }); }
    } else { q.wall([-2.6, 0], [2.6, 0], -1.5, 5.7, stone, { plain: true }); bar(n, -2.6, 2.6, 0, -1.5, 2.6, 0.14); }
    // the gable: a coping with a boss, and the copper comb stepping up it to a spirelet
    for (const t of [-1, 1]) { const A = [t * 2.6, 16.6], B = [0, 18.2]; t > 0 ? rake(q, B, A, -0.4, 0.16, 0.36) : rake(q, A, B, -0.4, 0.16, 0.36); const y = x => 18.55 - x * 0.615;
      for (let i = 0; i < 3; i++) { const x = 0.78 + i * 0.68, Y = y(x) + 1.42, c = n.at(t * x, -0.12); for (const e of [-0.2, 0.2]) c.box(e, 0, 0.1, 0.16, y(x) - 0.3, Y - 0.3, copper, { plain: true, top: false }); c.box(0, 0, 0.5, 0.2, Y - 0.32, Y, copper, { plain: true }); c.cap(rect(0, 0, 0.5, 0.2), Y - 0.32, copper, { up: false }); c.box(0, 0, 0.58, 0.26, Y, Y + 0.08, leaf, { plain: true }); } }
    n.ball(0, 0.2, 18.1, 0.24, trim, { n: 8, m: 5 }); { const c = n.at(0, -0.12); for (const e of [-0.24, 0.24]) c.box(e, 0, 0.13, 0.22, 18.3, 20.1, copper, { plain: true, top: false }); c.box(0, 0, 0.62, 0.24, 19.75, 20.1, copper, { plain: true }); c.at(0, 0, 90).gable(0, 0, 0.3, 0.7, 20.1, 0.42, leaf, { ov: 0.05, ends: copper }); c.spire(rect(0, 0, 0.44, 0.3), 20.2, 21.6, copper); c.box(0, 0, 0.07, 0.07, 21.4, 22, copper, { plain: true }); c.box(0, 0, 0.36, 0.08, 21.7, 21.8, copper, { plain: true }); }
    // the turrets
    for (const t of [-1, 1]) { const T = q.at(t * 3.35, -0.4), m = T.near, o = (r, n = 8) => ngon(0, 0, r / Math.cos(Math.PI / n), n);
      T.prism(o(1.06), -1.5, 10.5, stone, { plain: true, top: false }); T.prism(o(0.97), 10.5, 22.95, stone, { plain: true }); for (const [y, r, h, u] of [[-1.5, 1.06, 2.6, 0.14], [5.55, 1.06, 0.32, 0.15], [10.3, 1, 0.34, 0.16], [11.8, 0.97, 0.26, 0.14], [16.3, 0.97, 0.3, 0.15], [20.5, 0.97, 0.3, 0.15]]) m.band(o(r), y, h, u, trim, { slope: 0.1 });
      T.loft(o(0.97), 22.7, o(1.2), 23.05, trim, { flags: PLAIN }); T.prism(o(1.24), 23.05, 23.3, copper, { plain: true });
      const D = [[1.04, 23.3], [1.02, 23.7], [0.9, 24.3], [0.66, 24.85], [0.34, 25.25], [0.13, 25.5]]; for (let i = 0; i + 1 < D.length; i++) T.loft(o(D[i][0]), D[i][1], o(D[i + 1][0]), D[i + 1][1], copper); // the dome, a leaf on every rib
      for (let a = 0; a < 8; a++) for (let i = 0; i < 4; i++) { const [r, y] = [[1.12, 23.62], [1.05, 24.1], [0.88, 24.6], [0.6, 25.05]][i]; m.at(0, 0, a * 45 + 22.5).box(0, r * 1.04, 0.17, 0.2, y - 0.1, y + 0.13, leaf, { plain: true, sides: j => j === 2 ? false : null }); }
      m.lathe(0, 0, [[0.13, 25.45], [0.11, 25.75], [0.24, 25.85], [0.1, 26], [0.1, 26.6], [0.2, 26.75], [0.12, 26.95], [0, 27]], copper, { n: 8 }); for (const a of [0, 90]) for (const e of [-1, 1]) m.at(0, 0, a).ball(e * 0.27, 0, 26.35, 0.17, leaf, { n: 6, m: 4 });
      for (const a of [-45, 45]) { const v = T.at(0, 0, a); v.open(0, 7.3, 1.06, 0.26, 2.1, pane, { m: 0.1, proud: 0.05 }); v.open(0, 17.4, 0.97, 0.26, 1.9, pane, { m: 0.1, proud: 0.05 }); } T.open(0, 12.9, 0.97, 0.26, 2.2, pane, { m: 0.1, proud: 0.05 });
      for (const a of [-45, 0, 45]) { const v = m.at(0, 0, a); v.box(0, 1.0, 0.13, 0.1, 21.3, 22.2, iron, { plain: true }); v.box(0, 1.0, 0.5, 0.1, 21.72, 21.88, iron, { plain: true }); if (!a) for (const e of [-1, 1]) v.at(e * 0.09, 0.99).box(0, 0, 0.15, 0.08, 11.02, 11.38, iron, { plain: true }); } } // cross-shaped loops
  }

  for (const t of [-1, 1]) {
    // the links: three windows over a door between two, on the lawn; two rows on High Street
    const l = f.at(t * 10.75, -0.95), a = 14.1; l.box(0, 0, 7.4, a, -1.5, 8.2, stone, { plain: true, top: false, sides: i => i % 2 ? false : null }); l.cap(rect(0, 0, 7.4, a), 7.95, slate);
    for (const [e, w] of [[l.at(0, a / 2), t], [l.at(0, -a / 2, 180), 0]]) { const n = e.near; bar(e, -3.45, 3.45, 0, 7.85, 0.45, 0.14); bar(n, -3.45, 3.45, 0, 7.2, 0.18, 0.1); bar(n, -3.45, 3.45, 0, -1.5, 2.3, 0.12); bar(n, -3.45, 3.45, 0, 4.5, 0.16, 0.08); n.box(0, -0.155, 7.4, 0.37, 7.95, 8.32, trim, { plain: true });
      for (const x of [-2.3, 0, 2.3]) { e.open(x, 5.25, 0, 1.05, 1.65, lights, { m: 0.17, proud: 0.09 }); if (x || !w) e.open(x, 1.75, 0, 1.05, 1.95, lights, { m: 0.17, proud: 0.09 }); else { e.open(x, 0.95, 0, 1.1, 2.6, door, { rise: 0.3, m: 0.18, proud: 0.09 }); flight(e, x, 0.12, 1.9, 0.95, 6); } label(e, x, 3.95, 0, 1.6, 0); } }
    // the wings: a great window over a door at the lawn's end, a row of buttresses with their heads above the eaves on either side
    // (three bays of the south one stand against Linsly-Chittenden: no windows there)
    const P = f.at(t * 18.2, 0); P.box(0, 0, 8, 18.8, -1.5, 8.8, stone, { plain: true, top: false, sides: i => i === 0 ? false : null }); P.at(0, 0, 90).gable(0, 0, 18.8, 8, 8.8, 1.5, slate, { ov: 0.12, ends: stone });
    for (const [e, main] of [[P.at(0, 9.4), 1], [P.at(0, -9.4, 180), 0]]) { const n = e.near, y0 = main ? 1.25 : 4;
      if (main) { e.arches([-4, 0], [4, 0], 1.25, 8.8, stone, { w: 2.9, spring: 5.35, rise: 1.15, depth: 0.35, back: false, trim }); e.box(0, -0.2, 8, 0.4, -1.5, 1.25, stone, { plain: true, roof: trim }); e.wall([-1.5, -0.35], [1.5, -0.35], 1.2, 7.9, trim, { plain: true }); e.open(0, 1.25, -0.35, 1.95, 2.35, door, { rise: 0.5, m: 0.2, proud: 0.09 }); flight(e, 0, 0, 3.2, 1.25, 7); } else e.near.open(0, 1, 0, 1.4, 1.8, lights, { m: 0.17, proud: 0.09 });
      e.open(0, 4.3, main ? -0.35 : 0, 2.4, 3.3, lights, { rise: 0.95, m: 0.2, proud: 0.1 }); n.box(0, main ? -0.24 : 0.12, 2.4, 0.09, 5.75, 5.9, trim, { plain: true }); for (const q of [-1, 1]) { const A = [q * 4.1, 8.75], B = [0, 10.3]; q > 0 ? rake(n, B, A, -0.35, 0.1, 0.3) : rake(n, A, B, -0.35, 0.1, 0.3); pier(e, q * 3.75, -0.3, 0.88, 10.7); bar(n, q > 0 ? 1.7 : -3.2, q > 0 ? 3.2 : -1.7, 0, -1.5, 2.5, 0.12); }
      if (main) label(e, 0, 8.02, 0, 3.4, 0); }
    for (const u of [-1, 1]) { const e = P.at(u * 4, 0, u * 90), inner = u !== t; bar(e.near, -8.6, 8.6, 0, 8.55, 0.22, 0.12); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 2.9; if (i) { const b = x - 1.45; e.box(b, 0.2, 0.64, 0.56, inner ? 7.6 : -1.5, 9.75, stone, { plain: true }); e.near.box(b, 0.2, 0.74, 0.7, 9.6, 9.8, trim, { plain: true }); if (!inner) e.near.box(b, 0.42, 0.7, 0.5, -1.5, 3.9, stone, { plain: true, roof: trim }); } if (!inner && (t > 0 || i > 2)) e.open(x, 3.4, 0, 1.15, 3.4, lights, { rise: 0.7, m: 0.18, proud: 0.09 }); } if (!inner) bar(e.near, -8.6, 8.6, 0, -1.5, 2.5, 0.1); }
  }
  f.box(17.95, 0, 1.7, 1.8, 9.4, 11.3, stone, { plain: true }); f.near.box(17.95, 0, 1.94, 2.04, 11.3, 11.6, trim, { plain: true }); // the north wing's chimney
}
