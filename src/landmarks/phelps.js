// Phelps Hall and Gate (Charles C. Haight, 1896), College Street: the way into Old Campus from the Green. A Tudor gatehouse of
// pinkish-brown sandstone, with an octagonal turret under a green copper cap at each corner. The street side has a canted bay over
// the arch, the lawn side two buttresses that end in little gables. Body off the 2023 laser scan (roof 28.3 m); the turrets, which
// the scan leaves out, after photographs.
import { headAt, ngon, rect } from '../landmark-kit.js';

export const name = 'Phelps Hall', replaces = ['w139759941'];
export function build(k) {
  k.home(-62, 228); const f = k.at(-62.2, 228.84, 61.48, 1), W = 8.1, D = 10.9, TX = 7.6, { PLAIN, ROOF, TRIM, TUNNEL } = k.F; // +z looks over College Street, -z over the lawn
  const base = { wall: '#b39d8e', trim: '#c9b3a2', roof: '#b39d8e', roofMat: 'flat', glass: '#39424f', doorCol: '#997c69', base: null, crenel: 0 };
  const S = (o = {}, type = 'none') => k.style('sandstone', { ...base, ...o, win: { type, w: 1, h: 2, sp: 4, sill: 1 } }), stone = S(), light = S({ wall: '#c9b3a2', roof: '#c9b3a2' }), lights = S({}, 'tudor'), pane = S({}, 'curtain_wall'), blind = S({}, 'door'), lead = S({ roof: '#8f8a80' }), copper = S({ wall: '#8dbbb0', roof: '#8dbbb0', trim: '#7fae9f' }), iron = S({ wall: '#2f3134' }), carved = S({ wall: '#a78e7e' }), ledge = S({ trim: '#a08b7d' });
  // a window with a transom: three lights, two, or a single sash
  const win = (s, x, y, z, w, h, turn = 0) => { const q = s.at(x, z, turn), t = y + h * 0.53, a = w / 2; q.open(0, y, 0, w, h, w > 1.3 ? lights : pane, { m: 0.17, proud: 0.1 }); q.near.face([[-a, t - 0.07, 0.16], [a, t - 0.07, 0.16], [a, t + 0.07, 0.16], [-a, t + 0.07, 0.16]], stone, { flags: TRIM, out: [0, 0, 1] }); };
  const strip = (n, x0, x1, y, h, o, m = stone) => n.box((x0 + x1) / 2, D + o / 2, x1 - x0, o, y, y + h, m, { plain: true, roof: m });
  const ROWS = [[8.35, 2.7], [13, 2.8], [17.85, 2.8], [22.6, 2.75]], R = 2.2, SPRING = 3.05, fan = (r, i, n, z) => { const a = (i / n - 0.5) * Math.PI; return [Math.sin(a) * r, SPRING + Math.cos(a) * r, z]; };

  // the body: side walls and roof; the two fronts stand between the turrets
  f.box(0, 0, W * 2, D * 2, -1.5, 28.3, stone, { plain: true, sides: i => i % 2 ? null : false, roof: lead }); f.box(-0.3, -7.2, 3.4, 2.9, 28.3, 29.7, stone, { plain: true, roof: lead });
  for (const t of [-1, 1]) { for (const z of [-0.6, 5.6]) win(f, t * W, 22.6, z, 2.65, 2.75, t * 90); win(f, t * W, 17.85, 6.3, 1.7, 2.8, t * 90); }
  // stepped battlements: half the row as [from, to, top]
  const crest = (s, d, row) => { for (const [a, b, y] of row) for (const q of a ? [-1, 1] : [0]) { const x = q * (a + b) / 2, w = a ? b - a : b * 2; s.box(x, d - 0.2, w, 0.5, 28.2, y, stone, { plain: true, top: false }); s.near.box(x, d - 0.2, w + 0.1, 0.66, y, y + 0.13, light, { plain: true }); } };
  for (const t of [-1, 1]) { const s = f.at(0, 0, t * 90); crest(s, W, [[0, 0.45, 30.2], [0.45, 0.8, 29.65], [0.8, 2.3, 29.1], [2.3, 2.65, 29.65], [2.65, 3.55, 30.2], [3.55, 3.9, 29.65], [3.9, 5.4, 29.1], [5.4, 5.75, 29.65], [5.75, 6.65, 30.2], [6.65, 7, 29.65], [7, 8.8, 29.1]]); s.near.box(0, W + 0.17, 17.6, 0.34, 27.7, 28.2, stone, { plain: true }); }

  for (const t of [1, -1]) { // t = 1: the street, -1: the lawn
    const s = f.at(0, 0, t > 0 ? 0 : 180), n = s.near;
    // the gate: a round arch of three orders under a hood, cut through the whole tower
    s.arches([-6, D], [6, D], -1.5, 28.3, stone, { w: 6.3, spring: SPRING + 1.5, rise: 3.15, depth: 0.36, back: false, trim: light });
    [[3.4, 2.8, 0.35, stone], [3.1, 2.45, 0.7, light], [2.8, R, 1.05, stone]].forEach(([e, r, d, m]) => s.arches([-e, D - d], [e, D - d], -1.5, 6.9 - d / 2, m, { w: r * 2, spring: SPRING + 1.5, rise: r, depth: 0.37, back: false }));
    for (let i = 0; i < 14; i++) { const [a, b] = [i, i + 1], z = D + 0.14; n.face([fan(3.13, a, 14, z), fan(3.13, b, 14, z), fan(3.4, b, 14, z), fan(3.4, a, 14, z)], light, { flags: TRIM, out: [0, 0, 1] }); n.face([fan(3.4, a, 14, D), fan(3.4, b, 14, D), fan(3.4, b, 14, z), fan(3.4, a, 14, z)], light, { flags: TRIM, out: [i - 6.5, 7, 0] }); }

    n.arches([-3.58, D + 0.06], [3.58, D + 0.06], 2.95, 6.95, carved, { w: 6.84, spring: 0.1, rise: 3.42, depth: 0.06, back: false });
    // string courses, the blind panels under the parapet, and the parapet itself, stepped up to a shield in the middle
    for (const [y, h, o] of [[7.05, 0.28, 0.16], [7.95, 0.2, 0.14], [25.8, 0.22, 0.14], [27.7, 0.5, 0.35]]) strip(n, -5.9, 5.9, y, h, o); for (const q of [-1, 1]) { strip(n, q > 0 ? 3.6 : -5.9, q > 0 ? 5.9 : -3.6, 0.7, 0.25, 0.14); strip(n, t > 0 ? (q > 0 ? 3.1 : -5.9) : q > 0 ? 0 : -3.6, t > 0 ? (q > 0 ? 5.9 : -3.1) : q > 0 ? 3.6 : 0, 16.6, 0.2, 0.12); }
    for (let i = 0; i <= 12; i++) n.box((i - 6) * 0.92, D + 0.07, 0.15, 0.14, 26, 27.7, light, { plain: true, top: false });
    crest(s, D, [[0, 0.85, 30.1], [0.85, 1.2, 29.65], [1.2, 2.25, 29.1], [2.25, 2.6, 29.65], [2.6, 3.5, 30.2], [3.5, 3.85, 29.65], [3.85, 4.85, 29.1], [4.85, 5.2, 29.65], [5.2, 6, 30.2]]);
    n.box(0, D + 0.09, 1.15, 0.12, 28.55, 29.85, light, { plain: true });
    for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map(j => { const e = (j / 6 - 0.5) * Math.PI; return [Math.sin(e) * 0.8, 30.2 + Math.cos(e) * 0.62]; }); for (const z of [0.05, -0.45]) n.face([[0, 30.2, D + z], [...a, D + z], [...b, D + z]], light, { out: [0, 0, z] }); n.face([[...a, D + 0.05], [...b, D + 0.05], [...b, D - 0.45], [...a, D - 0.45]], light, { out: [a[0] + b[0], 1, 0] }); }
    n.lathe(0, D - 0.2, [[0.1, 30.8], [0.1, 31], [0.2, 31.15], [0.12, 31.35], [0, 31.7]], light, { n: 8 });

    for (const q of [-1, 1]) {
      for (const [y, h] of ROWS) win(s, q * 5.17, y, D, 0.94, h);
      if (t < 0) { // the lawn: pairs of three-light windows, and a buttress on each side of them ending in a gabled niche
        win(s, q * 5.1, 2, D, 0.94, 3.2); for (const [y, h] of ROWS) { win(s, q * 1.94, y, D, 2.65, h); n.box(q * 0.32, D + 0.09, 0.12, 0.18, y - 0.15, y + h + 0.2, light, { plain: true, top: false }); }
        s.buttress(q * 4, D, -1.5, 17.3, 0.8, 0.9, ledge, { steps: [[1, 1.05], [8.1, 0.9], [17.4, 0.7]] }); const p = s.at(q * 4, D + 0.32);
        p.box(0, 0, 0.85, 0.76, 16.6, 18.2, stone, { plain: true, top: false }); p.near.open(0, 16.9, 0.38, 0.36, 1.25, blind, { rise: 0.3, m: 0.09, proud: 0.05 }); p.at(0, 0, 90).gable(0, 0, 0.8, 0.8, 18.2, 1.2, light, { ov: 0.05 }); p.near.ball(0, 0, 19.55, 0.13, light, { n: 6, m: 4 });
      } else { // the street: small windows beside the gate, and a stone beast on each of the short buttresses
        win(s, q * 4.95, 4.55, D, 0.9, 1.9); win(s, q * 4.95, 1.4, D, 0.9, 1.7); win(s, q * 1.6, 22.6, D, 2.75, 2.75);
        s.buttress(q * 3.85, D, -1.5, 7.9, 0.7, 0.9, ledge, { steps: [[0.8, 0.8], [7.4, 0.55]] }); n.lathe(q * 3.85, D + 0.38, [[0.34, 8.15], [0.3, 8.6], [0.17, 9.05], [0.15, 9.15]], light, { n: 8 }); n.ball(q * 3.85, D + 0.45, 9.3, 0.21, light, { n: 8, m: 5 });
      }
    }
    if (t > 0) { // and a canted bay of three storeys on a corbel, with its own small battlements
      const B = (o, w = 3.2) => [[-w, D], [-w + 1, D + o], [w - 1, D + o], [w, D]], ring = B(1.05), cut = i => i === 3 ? false : null;
      s.prism(ring, 7.7, 21.3, stone, { plain: true, sides: cut }); s.loft(B(0.12, 2.7), 6.55, ring, 7.7, light, { flags: PLAIN }); s.prism(ring, 21.3, 21.75, light, { plain: true, sides: cut });
      for (const y of [7.7, 12.1, 16.9, 20.9]) n.band(ring, y, 0.24, 0.12, stone); for (let i = -2; i <= 2; i++) n.box(i * 0.98, D + 0.92, 0.5, 0.26, 21.75, 22.15, light, { plain: true });
      for (const [y, h] of ROWS.slice(0, 3)) for (const q of [-1, 1]) { win(s, q * 1.03, y, D + 1.05, 1.72, h); win(s, q * 2.7, y, D + 0.525, 0.78, h, q * 46.4); }
    }

    // a turret at each corner, banded with the fronts; panels in its top stage, a copper cap and a spike
    for (const q of [-1, 1]) {
      const c = s.at(q * TX, 10.35), a = 1.7, ring = (r = a) => ngon(0, 0, r / Math.cos(Math.PI / 8), 8), m = c.near;
      c.prism(ring(), -1.5, 32.7, stone, { plain: true, top: false });
      for (const [y, h, o] of [[-1.5, 2.2, 0.16], [7.05, 0.28, 0.16], [16.6, 0.2, 0.1], [25.8, 0.22, 0.14], [27.7, 0.5, 0.35], [32.35, 0.35, 0.12]]) m.band(ring(), y, h, o, stone, { slope: 0.12 });
      for (let i = 0; i < 8; i++) { const v = c.at(0, 0, i * 45); v.near.open(0, 28.75, a, 0.72, 3.1, blind, { m: 0.13, proud: 0.1 }); v.near.face([[-0.36, 30.4, a + 0.05], [0.36, 30.4, a + 0.05], [0.36, 30.55, a + 0.05], [-0.36, 30.55, a + 0.05]], stone, { flags: TRIM, out: [0, 0, 1] }); if (i === 0) for (const [y, h] of t > 0 ? [[2.2, 1.5], [5, 1.7]] : [[2.4, 1.9]]) v.near.open(0, y, a, 0.34, h, pane, { m: 0.12, proud: 0.1 }); }
      const cap = [[1.98, 32.7], [2.05, 32.95], [2, 33.55], [1.8, 34.1], [1.35, 34.55], [0.72, 34.85], [0.36, 35.15], [0.17, 35.6]]; cap.forEach(([r, y], i) => { if (i) c.loft(ring(cap[i - 1][0]), cap[i - 1][1], ring(r), y, copper); });
      c.lathe(0, 0, [[0.17, 35.5], [0.3, 35.75], [0.13, 36], [0.09, 36.5], [0, 37.4]], copper, { n: 6, flags: ROOF });
    }
  }

  // the passage, lantern-lit at night, and its iron gates, folded back against the walls (College Street lies 0.7 m lower than the lawn)
  const z1 = D - 1.42, uv = (a, b) => [[0, a, 9], [9, a, 9], [9, b, 9], [0, b, 9]];
  for (const q of [-1, 1]) f.face([[q * R, -1.5, z1], [q * R, -1.5, -z1], [q * R, SPRING, -z1], [q * R, SPRING, z1]], stone, { flags: PLAIN | TUNNEL, out: [-q, 0, 0], uv: uv(0.6, 3.2) });
  for (let i = 0; i < 8; i++) { const [a, b] = [i, i + 1].map(j => { const x = R * Math.sin((j / 8 - 0.5) * Math.PI); return [x, SPRING + headAt(x, R, R)]; }); f.face([[...a, z1], [...b, z1], [...b, -z1], [...a, -z1]], stone, { flags: PLAIN | TUNNEL, out: [-a[0] - b[0], -1.5, 0], uv: uv(2.4, 2.4) }); }
  for (const q of [-1, 1]) { const g = f.at(q * (R - 0.1), z1 - 0.1, 0, -0.55).near; for (const y of [0.1, 1.6, 3.2]) g.box(0, -1, 0.06, 2.05, y, y + 0.07, iron, { plain: true }); for (let i = 0; i <= 10; i++) g.box(0, -0.02 - i * 0.196, 0.035, 0.035, 0, 3.3 + 0.45 * Math.sin(i / 10 * Math.PI), iron, { plain: true }); }
  f.pave(rect(0, 0, 4.4, 30));
}
