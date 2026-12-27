// Connecticut Hall (1752), the oldest building at Yale: red brick under a gambrel roof, black shutters, a door to each of its two
// staircases. Plan, windows, dormers and chimneys after the measured drawings of 1934 (Historic American Buildings Survey: 100 by 40
// feet), heights off the 2023 laser scan. McClellan Hall (1925) was built across the lawn as its twin, with chimneys in the gables;
// since 2017 its front has a third door, right of the middle. Shutters, doors, lamps and pipes after photographs of 2017 to 2024.
import { rect } from '../landmark-kit.js';
import { lantern } from './college-parts.js';

export const name = 'Connecticut Hall', replaces = ['w139759948', 'w139759943'];
export function build(k) {
  const { PLAIN, ROOF, TRIM } = k.F, base = { wall: '#9c6553', trim: '#ece6da', roof: '#8b918b', glass: '#46515c', base: null, cornice: null, crenel: 0 };
  const S = (o = {}, type = 'none') => k.style('georgian', { ...base, ...o, win: { type, w: 1, h: 2, sp: 4, sill: 1 } });
  const ALL = { brick: S({ roof: '#85594a', roofMat: 'flat', trim: '#8c5847' }), white: S({ wall: '#efe9dc', mat: 'plain', roof: '#efe9dc', roofMat: 'flat' }), slate: S({ wall: '#747f80', mat: 'plain' }), sash: S({}, 'sash'), door: S({ doorCol: '#2b332f' }, 'door'), oak: S({ doorCol: '#8a6242' }, 'door'), dark: S({ wall: '#46515c', mat: 'plain' }), shut: S({ wall: '#2a2d2e', mat: 'plain' }), pipe: S({ wall: '#3d3a38', mat: 'plain', roof: '#3d3a38', roofMat: 'flat' }), panel: S({ wall: '#7a5636', mat: 'plain' }), sign: S({ wall: '#26436b', mat: 'plain' }), foot: S({ wall: '#8f7566', mat: 'ashlar', roof: '#a08a7a', roofMat: 'flat' }), green: S({ wall: '#8fb0a2', mat: 'plain', roof: '#8fb0a2', roofMat: 'flat' }), lead: S({ wall: '#83888b', mat: 'plain', roof: '#83888b', roofMat: 'flat' }) };
  // a moulding on the wall z of a front: from height a to b, standing d out
  const bar = (s, x, z, w, d, a, b, m) => { s.box(x, z + d / 2, w, d, a, b, m, { plain: true, roof: m, sides: i => i === 2 ? false : null }); s.cap(rect(x, z + d / 2, w, d), a, m, { up: false }); };

  function hall(f, { L, E, R, cols, doors, front = [], dormers, ends, stacks, gable, look = {} }) { // the ridge runs along z; L, W: half length and width; E, R: eaves and ridge; the roof breaks at (B, Y)
    const M = { ...ALL, ...look }, W = 6.1, B = 3.58, Y = 12.4, foot = W + 0.5, at = y => foot - (y - E) * (foot - B) / (Y - E); // at: how far out the lower slope lies at height y
    const FLOORS = [[0.8, 1.8], [3.45, 1.8], [6.05, E - 6.95]];
    // a sash window in a white frame, with a slightly arched head and a shutter each side (-1: left only, 1: right only)
    const win = (s, x, y, z, w, h, sh = 0, arch = true) => { const n = s.near, a = w / 2 + 0.09; s.open(x, y, z, w, h, M.sash, { m: 0.09, proud: 0.085 });
      n.face([[x - (sh > 0 ? 0 : a + 0.45), y - 0.05, z + 0.05], [x + (sh < 0 ? 0 : a + 0.45), y - 0.05, z + 0.05], [x + (sh < 0 ? 0 : a + 0.45), y + h + 0.03, z + 0.05], [x - (sh > 0 ? 0 : a + 0.45), y + h + 0.03, z + 0.05]], M.shut, { out: [0, 0, 1] });
      n.box(x, z + 0.07, w + 0.3, 0.14, y - 0.17, y - 0.08, M.white, { plain: true, sides: i => i === 2 ? false : null }); if (arch) n.face([[x - a, y + h + 0.08, z + 0.085], [x + a, y + h + 0.08, z + 0.085], [x + w * 0.3, y + h + 0.18, z + 0.085], [x - w * 0.3, y + h + 0.18, z + 0.085]], M.white, { flags: TRIM, out: [0, 0, 1] }); };

    for (const t of [90, -90]) {
      const s = f.at(0, 0, t), n = s.near, V = L + (gable ? 0 : 0.16), ways = t > 0 ? [...doors, ...front] : doors;
      s.wall([-L, W], [L, W], -1.5, E, M.brick, { plain: true });
      s.face([[-V, E, foot], [V, E, foot], [V, Y, B], [-V, Y, B]], M.slate, { flags: ROOF, out: [0, 1, 1] }); s.face([[-V, Y, B], [V, Y, B], [V, R, 0], [-V, R, 0]], M.slate, { flags: ROOF, out: [0, 1, 0.1] });
      bar(s, 0, W, L * 2 + 0.24, 0.16, E - 0.78, E - 0.36, M.white); bar(s, 0, W, L * 2 + 0.6, 0.46, E - 0.36, E - 0.02, M.white); bar(n, 0, W + 0.44, L * 2 + 0.6, 0.12, E - 0.04, E + 0.1, M.green);
      bar(n, 0, W, L * 2 + 0.1, 0.05, 3.02, 3.16, M.brick); bar(n, 0, W, L * 2 + 0.1, 0.05, 5.66, 5.8, M.brick); bar(n, 0, W, L * 2 + 0.12, 0.06, -1, 0.3, M.foot);
      for (const [x, w, sh] of cols) FLOORS.forEach(([y, h], i) => { if (i || !ways.includes(x)) win(s, x, y, W, w, h, sh, i < 2); });
      for (const x of ways) { s.open(x, 0.12, W, 1.28, 2.3, gable ? M.oak : M.door, { m: 0.2, proud: 0.12, rise: t < 0 && !gable ? 0.14 : 0 }); n.box(x, W + 0.35, 2, 0.7, -1, 0.1, M.foot, { plain: true });
        if (gable) { // in a tall white frame under a cornice, twelve panes over a panel, a lamp on each side
          bar(n, x, W, 1.86, 0.16, 2.6, 2.98, M.white); bar(n, x, W, 2.16, 0.34, 2.98, 3.16, M.white); for (const q of [-1, 1]) { n.box(x + q * 0.79, W + 0.08, 0.26, 0.16, 0.1, 2.62, M.white, { plain: true, sides: i => i === 2 ? false : null }); lantern(s, x + q * 1.22, 2.1, W, { r: 0.1, h: 0.34, reach: 0.14 }); }
          const Z = W + 0.13, pane = (a, b, c, d, z, m) => n.face([[x + a, c, z], [x + b, c, z], [x + b, d, z], [x + a, d, z]], m, { flags: PLAIN, out: [0, 0, 1] }); pane(-0.46, 0.46, 0.98, 2.26, Z, M.dark); for (const u of [-0.155, 0.155]) pane(u - 0.02, u + 0.02, 0.98, 2.26, Z + 0.015, M.panel); for (const v of [1.3, 1.62, 1.94]) pane(-0.46, 0.46, v - 0.02, v + 0.02, Z + 0.015, M.panel); pane(-0.44, 0.44, 0.34, 0.82, Z, M.panel); } }
      if (gable && t > 0) n.box(14.05, W + 0.03, 0.44, 0.06, 1.75, 2.5, M.sign, { plain: true }); // the nameplate
      for (const q of [-1, 1]) { n.box(q * 5.92, W + 0.09, 0.12, 0.12, -0.6, E - 1.05, M.pipe, { plain: true }); n.loft(rect(q * 5.92, W + 0.1, 0.13, 0.13), E - 1.05, rect(q * 5.92, W + 0.15, 0.32, 0.26), E - 0.72, M.pipe, { top: true }); for (const y of [1.6, 4.6]) n.box(q * 5.92, W + 0.08, 0.2, 0.14, y, y + 0.08, M.pipe, { plain: true }); } // the two rainwater pipes
      for (const [x, w, ...lights] of dormers) { // white dormers with little pediments, just behind the gutter
        const d = s.at(x, at(9.3) - 0.1, 0, 9.3), g = d.at(0, -0.95, 90); d.box(0, -0.9, w, 1.8, -0.2, 1.62, M.white, { plain: true, top: false, sides: i => i === 2 ? false : i % 2 ? { s: M.slate } : null });
        g.gable(0, 0, 1.96, w, 1.62, w * 0.3, M.slate, { ov: 0.13, ends: M.white }); for (const c of lights.length ? lights : [0]) d.open(c, 0.22, 0, lights.length ? 0.56 : 0.86, 1.3, M.sash, { m: 0.07, proud: 0.05 }); }
    }
    for (const t of [0, 180]) { // the gable ends
      const s = f.at(0, 0, t), n = s.near, p = gable ? [[W, 9.35], [3.95, 12.55], [3.95, 14.95], [0, 14.95]] : [[W, E + 0.6], [B, Y - 0.02], [0, R - 0.02]];
      for (const q of [-1, 1]) for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], A = [q * a[0], L], C = [q * b[0], L]; if (a[0] === b[0]) continue; q < 0 ? s.wall(A, C, -1.5, [a[1], b[1]], M.brick, { plain: true }) : s.wall(C, A, -1.5, [b[1], a[1]], M.brick, { plain: true });
        if (gable) { // a parapet a brick and a half thick, coped with lead
          s.face([[A[0], a[1], L], [C[0], b[1], L], [C[0], b[1], L - 0.5], [A[0], a[1], L - 0.5]], M.lead, { flags: ROOF, out: [q, 1, 0] }); s.face([[A[0], a[1], L - 0.5], [C[0], b[1], L - 0.5], [C[0], b[1] - 2.6, L - 0.5], [A[0], a[1] - 1, L - 0.5]], M.brick, { out: [0, 0, -1] }); }
        else { const z = L + 0.16, u = i ? 0 : 0.5, y0 = a[1] - (i ? 0 : 0.6); s.face([[A[0] + q * u, y0 + 0.02, z], [C[0], b[1] + 0.04, z], [C[0], b[1] - 0.3, z], [A[0] + q * u, y0 - 0.28, z]], M.white, { flags: TRIM, out: [0, 0, 1] }); n.face([[A[0] + q * u, y0 - 0.28, z], [C[0], b[1] - 0.3, z], [C[0], b[1] - 0.3, L], [A[0] + q * u, y0 - 0.28, L]], M.white, { flags: TRIM, out: [-q, -1, 0] }); } }
      for (const q of [-1, 1]) { if (gable) for (const z of [L, L - 0.5]) s.face([[q * W, E - 1, L], [q * W, E - 1, L - 0.5], [q * W, 9.35, L - 0.5], [q * W, 9.35, L]], M.brick, { out: [q, 0, 0] }); else bar(n, q * (W - 0.1), L, 1.1, 0.3, E - 0.36, E - 0.02, M.white); }
      bar(n, 0, L, W * 2, 0.05, 3.02, 3.16, M.brick); if (!gable) bar(n, 0, L, W * 2, 0.05, 5.66, 5.8, M.brick); bar(n, 0, L, W * 2, 0.06, -1, 0.3, M.foot);
      for (const [x, w, sh] of ends) for (const [y, h] of [...FLOORS, [8.85, 1.45]]) win(s, x, y, L, w, h, sh, gable || y < 6);
      for (let i = 0; i < 14; i++) { const [a, b] = [i, i + 1].map(j => j / 7 * Math.PI), at = (e, r, z) => [Math.sin(e) * r, 11.83 + Math.cos(e) * r, L + z]; n.face([[0, 11.83, L + 0.05], at(a, 0.45, 0.05), at(b, 0.45, 0.05)], M.dark, { out: [0, 0, 1] }); n.face([at(a, 0.42, 0.09), at(b, 0.42, 0.09), at(b, 0.58, 0.09), at(a, 0.58, 0.09)], gable ? M.white : M.brick, { flags: TRIM, out: [0, 0, 1] }); }
      if (gable) for (const a of [0, 60, 120]) n.at(0, L + 0.07, 0, 11.83).face([0, 180].flatMap(e => [-4, 4].map(q => [Math.sin((a + e + q) * Math.PI / 180) * 0.43, Math.cos((a + e + q) * Math.PI / 180) * 0.43, 0])), M.white, { flags: TRIM, out: [0, 0, 1] }); // the round attic window
      if (gable) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; n.box(Math.sin(a) * 0.72, L + 0.07, i % 2 ? 0.3 : 0.18, 0.14, 11.83 + Math.cos(a) * 0.72 - (i % 2 ? 0.09 : 0.15), 11.83 + Math.cos(a) * 0.72 + (i % 2 ? 0.09 : 0.15), M.white, { plain: true }); }
    }
    for (const [x, z, w, d, y0, y1, cap] of stacks) { // chimneys, corbelled out at the top
      f.box(x, z, w, d, y0, y1, M.brick, { plain: true, roof: cap ? M.lead : M.brick }); const r = rect(x, z, w, d); if (cap) f.near.band(r, y1 - 0.3, 0.32, 0.1, M.lead); else for (const [y, h, o] of [[y1 - 0.62, 0.1, 0.05], [y1 - 0.42, 0.3, 0.1]]) f.near.band(r, y, h, o, M.brick); }
  }

  // Connecticut Hall: the middle column is a pair of narrow closet windows with one shutter each
  const C = [2.74, 5, 7.58, 10.15, 12.42], both = v => v.flatMap(([x, ...r]) => [[-x, ...r], [x, ...r]]);
  k.home(-122, 258); hall(k.at(-121.2, 258.76, -29.59, 1.35), { L: 15.24, E: 8.7, R: 14.2, cols: [[-0.78, 0.56, -1], [0.78, 0.56, 1], ...both(C.map(x => [x, 0.96]))], doors: [-7.58, 7.58], dormers: [[0, 2.1, -0.46, 0.46], ...both(C.map(x => [x, 1.42]))],
    ends: both([[1.4, 0.98], [4.2, 0.98]]), stacks: [-2.6, 2.6].flatMap(x => [[x, -14.55, 1.85, 0.8, 11.5, 16.6], [x, 0, 1.85, 1, 11.5, 16.6], [x, 14.55, 1.85, 0.8, 11.5, 16.6]]) });

  // McClellan Hall: its windows partly in pairs, its doors in white frames with a cornice
  k.home(-159, 238); hall(k.at(-158.9, 237.87, -27.46, 1.65), { L: 15, E: 8.7, R: 14.6, gable: true, front: [1.3], look: { shut: S({ wall: '#2c4038', mat: 'plain' }), brick: S({ wall: '#a87563', roof: '#85594a', roofMat: 'flat', trim: '#8c5847' }) }, cols: [...both([[1.3, 0.96], [7.6, 0.96], [10.2, 0.96], [12.6, 0.96]]), ...[-4.45, 4.45].flatMap(x => [[x - 0.72, 0.9], [x + 0.72, 0.9, 1]])], doors: [-10.2, 10.2],
    dormers: both([[1.3, 1.42], [4.45, 2.2, -0.5, 0.5], [7.6, 1.42], [10.2, 1.42], [12.6, 1.42]]), ends: [[-4.35, 0.95], [-0.72, 0.9], [0.72, 0.9, 1], [4.35, 0.95]], stacks: [...[-1, 1].flatMap(q => [-3, 3].map(x => [x, q * 14.72, 1.9, 0.62, 11.4, 16.9, true])), [0, -4.1, 1.6, 1, 13.5, 15.8], [0, 4.1, 1.6, 1, 13.5, 15.8]] });
}
