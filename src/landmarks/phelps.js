// Phelps Hall and Gate (Charles C. Haight, 1896), College Street: the way into Old Campus from the Green. A Tudor gatehouse of
// pinkish-brown sandstone, with an octagonal turret under a green copper cap at each corner. The street side has a canted bay over
// the arch, the lawn side two buttresses that end in little gables. Body off the 2023 laser scan (roof 28.3 m); the turrets, which
// the scan leaves out, after photographs, and so are the vaulted passage with its oak doors, lanterns and iron gates, the carving, and the
// iron fire stair in the corner beside Welch Hall.
import { headAt, ngon, rect } from '../landmark-kit.js';
import { curl, letters, ring as loop, stroke } from './carving.js';
import { block, lantern } from './college-parts.js';
import { arc, hall } from './old-campus-parts.js';

export const name = 'Phelps Hall', replaces = ['w139759941'];
export function build(k) {
  k.home(-62, 228); const f = k.at(-62.2, 228.84, 61.48, 1), W = 8.1, D = 10.9, TX = 7.6, { PLAIN, ROOF, TRIM, TUNNEL } = k.F, { plate, glass } = hall(k, { frame: '#3a3c3b' }); // +z looks over College Street, -z over the lawn
  const base = { wall: '#a7806f', trim: '#b79383', roof: '#a7806f', roofMat: 'flat', glass: '#39424f', doorCol: '#997c69', base: null, crenel: 0 };
  const S = (o = {}, type = 'none') => k.style('sandstone', { ...base, ...o, win: { type, w: 1, h: 2, sp: 4, sill: 1 } }), stone = S(), light = S({ wall: '#ba9482', roof: '#ba9482', mat: 'plain' }), dark = S({ wall: '#3a3c3b', mat: 'plain' }), letter = S({ trim: '#6f5145' }), oak = S({ trim: '#8a5b2c', doorCol: '#a8692f' }, 'door'), gold = S({ trim: '#8a5b2c', doorCol: '#c08a42' }, 'door'), blue = S({ wall: '#28406e', mat: 'plain' }), steel = S({ wall: '#54585c', trim: '#54585c', roof: '#54585c', mat: 'plain' }), slit = S({}, 'curtain_wall'), blind = S({ doorCol: '#8d6857' }, 'door'), lead = S({ roof: '#8f8a80' }), copper = S({ wall: '#8dbbb0', roof: '#8dbbb0', trim: '#7fae9f' }), iron = S({ wall: '#2f3134', trim: '#2f3134', mat: 'plain' }), carved = S({ wall: '#8d6857', mat: 'plain' }), ledge = S({ wall: '#ab8270', trim: '#96705f' });
  // a window: so many lights side by side between dark frames, each a sash under a fixed pane; round: with arched heads
  const win = (s, x, y, z, w, h, turn = 0, round = false, n = w > 2 ? 3 : w > 1.3 ? 2 : 1) => { const q = s.at(x, z, turn), c = h * 0.57, u = w / n; plate(q, 0, y - 0.16, 0.05, arc(w + 0.32, h + 0.3), light); plate(q, 0, y - 0.03, 0.08, arc(w + 0.06, h + 0.06), dark);
    for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * u; glass(q, X, y, 0.11, arc(u - 0.07, c - 0.05)); glass(q, X, y + c, 0.11, arc(u - 0.07, h - c, round ? Math.min(0.3, u * 0.4) : 0)); } };
  const strip = (n, x0, x1, y, h, o, m = stone) => n.box((x0 + x1) / 2, D + o / 2, x1 - x0, o, y, y + h, m, { plain: true, roof: m });
  const ROWS = [[8.35, 2.7], [13, 2.8], [17.85, 2.8], [22.6, 2.75]], R = 2.2, SPRING = 3.05, fan = (r, i, n, z) => { const a = (i / n - 0.5) * Math.PI; return [Math.sin(a) * r, SPRING + Math.cos(a) * r, z]; };

  // the body: side walls and roof; the two fronts stand between the turrets
  f.box(0, 0, W * 2, D * 2, -1.5, 28.3, stone, { plain: true, sides: i => i % 2 ? null : false, roof: lead }); f.box(-0.3, -7.2, 3.4, 2.9, 28.3, 29.7, stone, { plain: true, roof: lead });
  for (const t of [-1, 1]) { for (const z of [-0.6, 5.6]) win(f, t * W, 22.6, z, 2.65, 2.75, t * 90); win(f, t * W, 17.85, 6.3, 1.7, 2.8, t * 90, true); }
  // stepped battlements: half the row as [from, to, top]
  const crest = (s, d, row) => { for (const [a, b, y] of row) for (const q of a ? [-1, 1] : [0]) { const x = q * (a + b) / 2, w = a ? b - a : b * 2; s.box(x, d - 0.2, w, 0.5, 28.2, y, stone, { plain: true, top: false }); s.near.box(x, d - 0.2, w + 0.1, 0.66, y, y + 0.13, light, { plain: true }); } };
  for (const t of [-1, 1]) { const s = f.at(0, 0, t * 90); crest(s, W, [[0, 0.45, 30.2], [0.45, 0.8, 29.65], [0.8, 2.3, 29.1], [2.3, 2.65, 29.65], [2.65, 3.55, 30.2], [3.55, 3.9, 29.65], [3.9, 5.4, 29.1], [5.4, 5.75, 29.65], [5.75, 6.65, 30.2], [6.65, 7, 29.65], [7, 8.8, 29.1]]); s.near.box(0, W + 0.17, 17.6, 0.34, 27.7, 28.2, stone, { plain: true }); }

  // a slab of wall from -X to X and y0 to y1, its face at z and `deep` thick, with a round arch of half width r cut through it (the kit's own arches have half as many sides)
  const arch = (s, X, y0, y1, z, r, deep, m, trim = m) => { const N = 18, C = Array.from({ length: N + 1 }, (_, i) => { const x = r * Math.sin((i / N - 0.5) * Math.PI); return [x, SPRING + headAt(x, r, r)]; }), P = { flags: PLAIN };
    for (let i = 0; i < N; i++) { const [a, b] = [C[i], C[i + 1]]; s.face([[...a, z], [...b, z], [b[0], y1, z], [a[0], y1, z]], m, { ...P, out: [0, 0, 1] }); if (deep) s.face([[...a, z], [...b, z], [...b, z - deep], [...a, z - deep]], trim, { ...P, out: [-a[0] - b[0], -1, 0] }); }
    for (const t of [-1, 1]) { s.face([[t * X, y0, z], [t * r, y0, z], [t * r, y1, z], [t * X, y1, z]], m, { ...P, out: [0, 0, 1] }); if (deep && y0 < SPRING) s.face([[t * r, y0, z], [t * r, y0, z - deep], [t * r, SPRING, z - deep], [t * r, SPRING, z]], trim, { ...P, out: [-t, 0, 0] }); } };
  for (const t of [1, -1]) { // t = 1: the street, -1: the lawn
    const s = f.at(0, 0, t > 0 ? 0 : 180), n = s.near;
    // the gate: a round arch of three orders under a hood, cut through the whole tower
    arch(s, 6, -1.5, 28.3, D, 3.15, 0.36, stone, light);
    [[3.4, 2.8, 0.35, stone], [3.1, 2.45, 0.7, light], [2.8, R, 1.05, stone]].forEach(([e, r, d, m]) => arch(s, e, -1.5, 6.9 - d / 2, D - d, r, 0.37, m));
    for (let i = 0; i < 18; i++) { const [a, b] = [i, i + 1], z = D + 0.14; n.face([fan(3.13, a, 18, z), fan(3.13, b, 18, z), fan(3.4, b, 18, z), fan(3.4, a, 18, z)], light, { flags: TRIM, out: [0, 0, 1] }); n.face([fan(3.4, a, 18, D), fan(3.4, b, 18, D), fan(3.4, b, 18, z), fan(3.4, a, 18, z)], light, { flags: TRIM, out: [i - 8.5, 9, 0] }); }

    arch(n, 3.58, SPRING, 6.95, D + 0.06, 3.42, 0, carved);
    // the carving in the corners over the arch: a shield among curling leaves
    for (const q of [-1, 1]) { const z = D + 0.1, C = (x, y, r, from, dir, w = 0.1) => stroke(n, curl(q * x, y, r, q * from, q * dir), z, w, light); plate(n, q * 2.83, 5.72, z + 0.02, [[-0.27, 0.72], [0.27, 0.72], [0.27, 0.25], [0, 0], [-0.27, 0.25]], light);
      for (const v of [[3.2, 5.2, 0.32, 0, 1], [3.36, 4.55, 0.24, 180, -1], [3.38, 6.62, 0.2, 90, -1], [2.3, 6.55, 0.34, 100, -1], [2.32, 5.95, 0.24, 20, 1], [1.62, 6.58, 0.29, 90, 1], [1.05, 6.72, 0.17, 90, -1], [3.42, 3.95, 0.16, 0, 1], [2.88, 5.32, 0.19, 0, -1]]) C(...v); }
    // string courses, the blind panels under the parapet, and the parapet itself, stepped up to a shield in the middle
    for (const [y, h, o] of [[7.05, 0.28, 0.16], [7.95, 0.2, 0.14], [25.8, 0.22, 0.14], [27.7, 0.5, 0.35]]) strip(n, -5.9, 5.9, y, h, o); for (const q of [-1, 1]) { strip(n, q > 0 ? 3.6 : -5.9, q > 0 ? 5.9 : -3.6, 0.7, 0.25, 0.14); strip(n, t > 0 ? (q > 0 ? 3.1 : -5.9) : q > 0 ? 0 : -3.6, t > 0 ? (q > 0 ? 5.9 : -3.1) : q > 0 ? 3.6 : 0, 16.6, 0.2, 0.12); }
    for (let i = 0; i <= 12; i++) { n.box((i - 6) * 0.92, D + 0.07, 0.15, 0.14, 26, 27.7, light, { plain: true, top: false }); if (i < 12) { plate(n, (i - 5.5) * 0.92, 26.1, D + 0.03, arc(0.8, 1.56), light); plate(n, (i - 5.5) * 0.92, 26.1, D + 0.05, arc(0.66, 1.42, 0.33, 2), carved); } }
    crest(s, D, [[0, 0.85, 30.1], [0.85, 1.2, 29.65], [1.2, 2.25, 29.1], [2.25, 2.6, 29.65], [2.6, 3.5, 30.2], [3.5, 3.85, 29.65], [3.85, 4.85, 29.1], [4.85, 5.2, 29.65], [5.2, 6, 30.2]]);
    n.box(0, D + 0.09, 1.15, 0.12, 28.55, 29.85, light, { plain: true });
    for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map(j => { const e = (j / 6 - 0.5) * Math.PI; return [Math.sin(e) * 0.8, 30.2 + Math.cos(e) * 0.62]; }); for (const z of [0.05, -0.45]) n.face([[0, 30.2, D + z], [...a, D + z], [...b, D + z]], light, { out: [0, 0, z] }); n.face([[...a, D + 0.05], [...b, D + 0.05], [...b, D - 0.45], [...a, D - 0.45]], light, { out: [a[0] + b[0], 1, 0] }); }
    n.lathe(0, D - 0.2, [[0.1, 30.8], [0.1, 31], [0.2, 31.15], [0.12, 31.35], [0, 31.7]], light, { n: 8 });

    for (const q of [-1, 1]) {
      for (const [i, [y, h]] of ROWS.entries()) win(s, q * 5.17, y, D, 0.94, h, 0, i % 2 > 0);
      if (t < 0) { // the lawn: pairs of three-light windows, and a buttress on each side of them ending in a gabled niche
        win(s, q * 5.1, 2, D, 0.94, 3.2); for (const [i, [y, h]] of ROWS.entries()) { win(s, q * 1.94, y, D, 2.65, h, 0, i % 2 > 0); n.box(q * 0.32, D + 0.09, 0.12, 0.18, y - 0.15, y + h + 0.2, light, { plain: true, top: false }); }
        s.buttress(q * 4, D, -1.5, 17.3, 0.8, 0.9, ledge, { steps: [[1, 1.05], [8.1, 0.9], [17.4, 0.7]] }); const p = s.at(q * 4, D + 0.32);
        p.box(0, 0, 0.85, 0.76, 16.6, 18.2, stone, { plain: true, top: false }); p.near.open(0, 16.9, 0.38, 0.36, 1.25, blind, { rise: 0.3, m: 0.09, proud: 0.05 }); p.at(0, 0, 90).gable(0, 0, 0.8, 0.8, 18.2, 1.2, light, { ov: 0.05 }); p.near.ball(0, 0, 19.55, 0.13, light, { n: 6, m: 4 });
      } else { // the street: small windows beside the gate, and on either side an eight-sided shaft with a niched head and a stone ball
        win(s, q * 4.95, 4.55, D, 0.9, 1.9, 0, true); win(s, q * 4.95, 1.4, D, 0.9, 1.7); win(s, q * 1.6, 22.6, D, 2.75, 2.75, 0, true);
        const c = s.at(q * 3.85, D + 0.12), R8 = r => ngon(0, 0, r / Math.cos(Math.PI / 8), 8), m = c.near; c.prism(R8(0.58), -1.7, 0.8, stone, { plain: true, top: false }); c.loft(R8(0.58), 0.8, R8(0.48), 1.05, light, { flags: TRIM }); c.prism(R8(0.48), 1.05, 6.75, stone, { plain: true, top: false }); c.loft(R8(0.48), 6.6, R8(0.6), 6.95, ledge, { flags: TRIM }); c.prism(R8(0.55), 6.95, 7.95, stone, { plain: true }); m.band(R8(0.55), 7.8, 0.2, 0.1, ledge, { slope: 0.1 });
        for (const a of [-90, -45, 0, 45, 90]) for (const e of [-1, 1]) plate(m.at(0, 0, a), e * 0.1, 7.12, 0.57, arc(0.14, 0.5, 0.08, 1), carved); m.loft(R8(0.45), 8, R8(0.26), 8.75, light, { flags: TRIM }); m.band(R8(0.26), 8.7, 0.12, 0.08, ledge); m.ball(0, 0, 9.08, 0.27, ledge, { n: 10, m: 6 });
      }
    }
    if (t > 0) { // and a canted bay of three storeys on a corbel, with its own small battlements
      const B = (o, w = 3.2) => [[-w, D], [-w + 1, D + o], [w - 1, D + o], [w, D]], ring = B(1.05), cut = i => i === 3 ? false : null;
      s.prism(ring, 7.7, 21.3, stone, { plain: true, sides: cut }); s.loft(B(0.12, 2.7), 6.55, ring, 7.7, light, { flags: PLAIN }); s.prism(ring, 21.3, 21.75, light, { plain: true, sides: cut });
      for (const y of [7.62, 12.1, 16.9, 20.9]) n.band(ring, y, y < 8 ? 0.12 : 0.24, 0.12, stone); for (let i = -2; i <= 2; i++) n.box(i * 0.98, D + 0.92, 0.5, 0.26, 21.75, 22.15, light, { plain: true });
      for (const [i, [y, h]] of ROWS.slice(0, 3).entries()) for (const q of [-1, 1]) { win(s, q * 1.03, y, D + 1.05, 1.72, h, 0, i % 2 > 0); win(s, q * 2.7, y, D + 0.525, 0.78, h, q * 46.4, i % 2 > 0); } letters(n, 'LVX ET VERITAS', 0, 7.83, D + 1.07, 0.28, letter, { w: 0.045 });
    }

    if (t < 0) letters(n, 'PHELPS HALL', 0, 7.44, D + 0.02, 0.4, letter); plate(n, 4.75, t > 0 ? 3.55 : 2.2, D + 0.06, arc(0.5, 0.34), blue);
    // a turret at each corner, banded with the fronts; panels in its top stage, a copper cap and a spike
    for (const q of [-1, 1]) {
      const c = s.at(q * TX, 10.35), a = 1.7, ring = (r = a) => ngon(0, 0, r / Math.cos(Math.PI / 8), 8), m = c.near;
      c.prism(ring(), -1.5, 32.7, stone, { plain: true, top: false });
      for (const [y, h, o] of [[-1.5, 2.2, 0.16], [7.05, 0.28, 0.16], [16.6, 0.2, 0.1], [25.8, 0.22, 0.14], [27.7, 0.5, 0.35], [32.35, 0.35, 0.12]]) m.band(ring(), y, h, o, stone, { slope: 0.12 });
      for (let i = 0; i < 8; i++) { const v = c.at(0, 0, i * 45); v.near.open(0, 28.75, a, 0.72, 3.1, blind, { m: 0.13, proud: 0.1 }); v.near.face([[-0.36, 30.4, a + 0.05], [0.36, 30.4, a + 0.05], [0.36, 30.55, a + 0.05], [-0.36, 30.55, a + 0.05]], stone, { flags: TRIM, out: [0, 0, 1] }); if (i === 0) for (const [y, h] of t > 0 ? [[2.2, 1.5], [5, 1.7]] : [[2.4, 1.9]]) v.near.open(0, y, a, 0.34, h, slit, { m: 0.1, proud: 0.06 }); }
      const cap = [[1.98, 32.7], [2.05, 32.95], [2, 33.55], [1.8, 34.1], [1.35, 34.55], [0.72, 34.85], [0.36, 35.15], [0.17, 35.6]]; cap.forEach(([r, y], i) => { if (i) c.loft(ring(cap[i - 1][0]), cap[i - 1][1], ring(r), y, copper); });
      c.lathe(0, 0, [[0.17, 35.5], [0.3, 35.75], [0.13, 36], [0.09, 36.5], [0, 37.4]], copper, { n: 6, flags: ROOF });
    }
  }

  // the passage, lantern-lit at night (College Street lies 0.7 m lower than the lawn): three vaulted bays between heavy ribs, wider than the arches at its ends
  const Z1 = D - 1.42, B = 2.85, RIB = 2.45, uv = (a, b, L) => [[0, a, 9], [L, a, 9], [L, b, 9], [0, b, 9]];
  const P = r => [[-r, -1.5], ...Array.from({ length: 15 }, (_, i) => { const x = r * Math.sin((i / 14 - 0.5) * Math.PI); return [x, SPRING + headAt(x, r, r)]; }), [r, -1.5]]; // its section, foot to foot
  const tube = (r, z0, z1) => { const p = P(r); for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]]; f.face([[...a, z0], [...b, z0], [...b, z1], [...a, z1]], stone, { flags: PLAIN | TUNNEL, out: [-a[0] - b[0], i && i < 15 ? -1.5 : 0, 0], uv: uv(Math.max(a[1], 0.6), Math.max(b[1], 0.6), z0 - z1) }); } };
  const step = (r0, r1, z, o) => { const p = P(r0), q = P(r1); for (let i = 0; i + 1 < p.length; i++) f.face([[...p[i], z], [...p[i + 1], z], [...q[i + 1], z], [...q[i], z]], light, { flags: PLAIN | TUNNEL, out: [0, 0, o], uv: uv(1.5, 2.4, 1) }); };
  for (const [z0, z1] of [[Z1, 3.55], [2.85, -2.85], [-3.55, -Z1]]) { tube(B, z0, z1); step(z0 === Z1 ? R : RIB, B, z0, -1); step(z1 === -Z1 ? R : RIB, B, z1, 1); lantern(f, 0, 3.75, (z0 + z1) / 2, { r: 0.2, h: 0.78, hang: 1.2 });
    for (const q of [-1, 1]) f.at(q * B, (z0 + z1) / 2, -q * 90).near.box(0, 0.05, z0 - z1, 0.1, SPRING - 0.1, SPRING + 0.08, light, { plain: true }); }
  for (const z of [3.2, -3.2]) { tube(RIB, z + 0.35, z - 0.35); for (const q of [-1, 1]) f.near.box(q * (RIB + 0.2), z, 0.56, 0.84, -1.5, 0.75, light, { plain: true }); }
  // oak doors in the side walls: [side, z, sill, width, height, arched head]
  for (const [q, z, y, w, h, e, m] of [[-1, 6.4, -0.2, 1.1, 2.5, 0.75, oak], [1, 6.4, -0.2, 1.1, 2.5, 0.75, oak], [-1, 0, -0.05, 2.7, 2.75, 1.05, gold], [1, 1.2, 0, 1.05, 2.5, 0.75, oak], [1, -7.3, 0.12, 1.15, 2.35, 0, gold]]) { const s = f.at(q * B, z, -q * 90), n = s.near; plate(s, 0, y - 1.2, 0.03, arc(w + 0.7, h + 1.55, e ? e + 0.32 : 0, 3), light); s.open(0, y, 0.05, w, h, m, { rise: e, m: 0.05, proud: 0.03 }); n.box(0, 0.16, w + 0.3, 0.3, y - 1.2, y, light, { plain: true });
    if (e) { const a = arc(w + 0.62, e + 0.36, e + 0.35, 5).slice(2).map(([x, v]) => [x, y + h - e + v]); stroke(n, a, 0.12, 0.12, ledge); } for (const c of w > 2 ? [-0.92, -0.38, 0.38, 0.92] : [-0.24, 0.24]) for (const v of [1.32, 1.68]) plate(n, c, y + v, 0.1, arc(w > 2 ? 0.34 : 0.28, 0.24), dark); }
  { const n = f.at(B, -1.2, -90).near; plate(n, 0, 0.95, 0.06, arc(0.95, 1.5), steel); plate(n, 0, 1.02, 0.08, arc(0.81, 1.36), S({ wall: '#b9c3bd', mat: 'plain' })); } // the notice case

  // the iron gates. On the street two tall leaves with bands of scrollwork stand open under a curved overthrow; on the lawn plain barred ones.
  const bar = (g, x, y0, y1, w = 0.032) => block(g, x, 0, w, w, y0, y1, iron, 'fb');
  for (const q of [-1, 1]) { const y = -0.62, L = 1.92, g = f.at(q * (R - 0.09), Z1 - 0.12, q * 80 + (q > 0 ? 0 : 180), y).near, m = q > 0 ? 1 : -1, X = u => m * u; // the leaf runs from its hinge along +x (left leaf: -x)
    for (const u of [0.04, L]) block(g, X(u), 0, 0.075, 0.075, 0.02, u > 1 ? 3.05 : 3.35, iron, 'fblrt'); for (const v of [0.1, 0.32, 1.12, 1.32, 2.2, 2.92]) block(g, X(L / 2), 0, L, 0.045, v, v + 0.05, iron, 'fbtu'); for (let i = 1; i < 11; i++) bar(g, X(i * L / 11), 0.1, i % 2 ? 2.22 : 2.94);
    for (let i = 0; i < 6; i++) stroke(g, loop(X(0.18 + i * 0.31), 1.24, 0.085, 6), 0, 0.022, iron, true); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) stroke(g, curl(X(0.32 + i * 0.42), 2.58 + e * 0.17, 0.15, e > 0 ? 180 : 0, i % 2 ? 1 : -1, 1.2, 7), 0, 0.028, iron, true); }
  { const g = f.at(0, Z1 - 0.12, 0, -0.62).near, Y = x => 2.98 + 0.72 * Math.cos(x / R * Math.PI / 2) ** 0.8, A = (d, m = 12) => Array.from({ length: m + 1 }, (_, i) => { const x = (i / m * 2 - 1) * (R - 0.06); return [x, Y(x) + d]; });
    for (const d of [0, 0.3]) for (const z of [-0.03, 0.03]) stroke(g, A(d), z, 0.055, iron, true); for (let i = 0; i < 16; i++) { const x = (i - 7.5) * 0.265; stroke(g, loop(x, Y(x) + 0.15, 0.1, 6), 0, 0.024, iron, true); }
    for (const [x, h] of [[0, 1.5], [-0.75, 0.95], [0.75, 0.95], [-1.45, 0.75], [1.45, 0.75]]) { bar(g, x, Y(x), Y(x) + h, 0.04); for (const e of [-1, 1]) { stroke(g, curl(x + e * 0.19, Y(x) + 0.5, 0.17, e * 180, e, 1.3, 8), 0, 0.028, iron, true); if (h > 0.9) stroke(g, curl(x + e * 0.13, Y(x) + 0.82, 0.12, e * 180, -e, 1.2, 7), 0, 0.025, iron, true); } if (h > 1) for (const e of [-1, 1]) stroke(g, curl(e * 0.1, Y(0) + 1.12, 0.1, e * 180, e, 1.1, 6), 0, 0.022, iron, true); } }
  for (const q of [-1, 1]) { const L = 1.85, g = f.at(q * (R - 0.09), -Z1 + 0.12, q > 0 ? -78 : 62 + 180, 0.06).near, m = q > 0 ? 1 : -1; for (const u of [0.04, L]) block(g, m * u, 0, 0.08, 0.08, 0.02, 2.75, iron, 'fblrt'); for (const v of [0.12, 1.15, 2.25, 2.42]) block(g, m * L / 2, 0, L, 0.05, v, v + 0.055, iron, 'fbtu'); for (let i = 1; i < 12; i++) bar(g, m * i * L / 12, 0.1, i % 2 ? 2.62 : 2.42); block(g, m * (L - 0.22), 0, 0.26, 0.09, 1, 1.32, iron, 'fbtu'); }

  // the iron fire stair on the lawn, in the corner between the tower and Welch Hall: ten flights to and fro inside four posts, hoops at the top
  { const s = f.at(-10.55, -9.05, 180), n = s.near, a = 0.98, b = 1.2, y0 = -0.4, H = 2.42, N = 10, F = { flags: TRIM };
    for (const x of [-a, a]) for (const z of [-b, b]) s.box(x, z, 0.13, 0.13, y0 - 0.6, y0 + N * H + 1, steel, { plain: true, top: false });
    for (let i = 0; i < N; i++) { const y = y0 + i * H, d = i % 2 ? -1 : 1, x = d * a * 0.45; // a flight along x, then a landing
      if (i) s.box(-d * a * 0.72, 0, a * 0.6, 2 * b, y - 0.08, y, steel, { plain: true }); const P0 = [-d * a * 0.42, y], P1 = [d * a * 0.42, y + H]; const [z0, z1] = d > 0 ? [0.05, b] : [-b, -0.05]; for (const o of [1, -1]) s.face([[P0[0], P0[1], z0], [P0[0], P0[1], z1], [P1[0], P1[1], z1], [P1[0], P1[1], z0]], steel, { ...F, out: [-d * o, o, 0] });
      for (const z of [-b, b]) { stroke(n, [[P0[0], y + 1], [P1[0], y + H + 1]], z, 0.05, steel, true); stroke(n, [[-a, y + H - 0.05], [a, y + H - 0.05]], z, 0.1, steel, true); stroke(n, [[-a, y + 1.02], [a, y + 1.02]], z, 0.045, steel, true); } for (const x of [-a, a]) { const e = n.at(x, 0, 90); stroke(e, [[-b, y + H - 0.05], [b, y + H - 0.05]], 0, 0.1, steel, true); stroke(e, i % 2 ? [[-b, y], [b, y + H]] : [[b, y], [-b, y + H]], 0, 0.045, steel, true); } }
    for (const z of [-b, b]) stroke(n, Array.from({ length: 9 }, (_, i) => { const t = (i / 4 - 1) * Math.PI / 2; return [a * Math.sin(t), y0 + N * H + 1 + 0.75 * Math.cos(t)]; }), z, 0.1, steel, true); }
  f.pave(rect(0, 0, 5.4, 19.4), '#a5a29d', 'pavers'); f.pave(rect(0, 12.9, 6.4, 6.4), '#c9c2b6', 'slabs'); f.pave(rect(0, -12.9, 6.4, 6.4), '#b9b8b4', 'slabs');
}
