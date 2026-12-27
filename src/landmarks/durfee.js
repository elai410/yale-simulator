// Durfee Hall (Russell Sturgis, 1871), along Elm Street: rough brownstone between bands of grey stone, under a steep slate roof. On the
// lawn five entries, each under a pointed porch with a traceried stair window over it, lie between two broad gables; the front to Elm Street
// has no entries, only an even row of windows and, at the foot of it, the doors of the Women's Center and of Durfee's shop. Round turrets
// with stone caps stand at the corners of the gables, and brick chimneys go up in slim pairs. Plan and ridge off the 2023 laser scan, the
// rest after photographs from 1900 to 2025.
import { headAt, ngon, rect } from '../landmark-kit.js';
import { rail, text } from './arts-parts.js';
import { arc, flat, hall } from './old-campus-parts.js';

export const name = 'Durfee Hall', replaces = ['w139759934'];

export function build(k) {
  const { PLAIN, ROOF, TRIM } = k.F, P = { plain: true }, { S, plate, glass, sash, bar, bay, runs, dormer, gabled, cope } = hall(k, { frame: '#3f3c3c', tones: ['#47525e', '#54606c', '#3f4a56'] });
  const stone = S({ wall: '#8e7872', mat: 'granite', trim: '#acada5', roof: '#7d8580' }), slate = S(flat('#7f8782', 'plain', { roofMat: 'slate' })), pale = S(flat('#acada5')), tracery = S(flat('#a2a99f')), dim = S(flat('#8a857b')), buff = S(flat('#c3b496')), mullion = S(flat('#6f6b66'));
  const red = S(flat('#97493b')), scale = S(flat('#7f382c')), brick = S(flat('#9c5a4d', 'brick')), shade = S(flat('#3b3838')), gutter = S(flat('#5d4742')), oak = S({ trim: '#6f452c', doorCol: '#a5602f' }, 'door'), iron = S(flat('#2c2e31')), wood = S(flat('#b39d83')), grey = S(flat('#a7a49c'));
  const navy = S(flat('#22304f')), white = S(flat('#f0ede4')), green = S(flat('#343b32')), board = S(flat('#54473c')), sky = S(flat('#8fa3b1'));
  k.home(-57, 93); const f = k.at(-56.81, 93.16, -28.49, 1.6), A = -27.4, B = 27.8, W = 21.6, IN = 15.9, EAVE = 13.9, BREAK = 16.6, TOP = 22, SLOPE = 1.25;
  const ENTRY = [-21.5, -10.6, 0, 10.6, 21.5], LAWN = [-24.7, -18.2, -13.85, -7.35, -3.25, 3.25, 7.35, 13.85, 18.2, 24.7], ELM = [-24.7, -18.2, -13.86, -9.24, -4.62, 0, 4.62, 9.24, 13.86, 18.2, 24.7];

  // the stones of an arch w wide and q high, t thick, every other one of them pale, the rest left to the wall
  const stones = (s, x, y, z, w, q, t, n) => { const at = (i, e) => { const a = (i / n - 0.5) * Math.PI, u = (w / 2 + e) * Math.sin(a); return [x + u, y + headAt(u, w / 2 + e, q + e), z]; }; for (let i = 0; i < n; i += 2) s.near.face([at(i, 0), at(i + 1, 0), at(i + 1, t), at(i, t)], buff, { out: [0, 0, 1] }); };
  // red brick in the head of an arch, laid like fish scales
  const scales = (s, x, y, z, w, h, q, rows) => { plate(s, x, y, z, arc(w, h, q, 3), red); for (let j = 0; j < rows; j++) { const v = 0.08 + j * 0.27, r = (Math.abs(q - h) < 0.2 ? Math.sqrt(Math.max(0, 1 - ((v + 0.2) / h) ** 1.6)) : 0.94) * w / 2, n = Math.floor(r / 0.15); for (let i = -n; i <= n; i++) plate(s.near, x + i * 0.25 * r / (n * 0.25 + 0.12), y + v, z + 0.02, [[-0.08, 0.14], [0, 0], [0.08, 0.14]], scale); } };
  // two sashes with a stone colonnette between them, under a flat lintel, brick scales and an arch
  const two = (s, x, y, z, h) => { plate(s, x, y + h, z + 0.09, arc(2, 0.2), pale); scales(s, x, y + h + 0.2, z + 0.05, 1.9, 0.44, 0.42, 1); stones(s, x, y + h + 0.22, z + 0.06, 1.96, 0.44, 0.3, 9); plate(s, x, y, z + 0.05, arc(1.9, h), shade); s.near.box(x, z + 0.1, 0.15, 0.14, y, y + h, mullion, { plain: true, top: false }); for (const q of [-1, 1]) sash(s, x + q * 0.48, y + 0.04, z + 0.08, 0.76, h - 0.08); };
  const three = (s, x, z) => { for (const q of [-1, 1]) { const u = x + q * 0.78; plate(s.near, u, 9.9, z + 0.05, [[-0.52, 1.36], [0.52, 1.36], [0.52, 1.98], [-0.52, 1.98]], buff); sash(s, u, 9.9, z + 0.08, 0.66, 1.72, 0.2, 1); } }; // single sashes with shouldered heads
  const attic = (s, x, z, big) => { const w = big ? 2.6 : 2.1, h = big ? 1.75 : 1.4; plate(s, x, 13.05, z + 0.05, arc(1.84, 1.4), shade); s.near.box(x, z + 0.08, 0.16, 0.1, 13.05, 14.45, mullion, { plain: true, top: false }); for (const q of [-1, 1]) sash(s, x + q * 0.49, 13.05, z + 0.08, 0.74, 1.4); plate(s, x, 14.45, z + 0.09, arc(w, 0.18), pale); plate(s, x, 14.63, z + 0.05, arc(w, h + 0.05, h, 3), pale); scales(s, x, 14.63, z + 0.07, w - 0.46, h - 0.22, h - 0.22, big ? 5 : 4); };
  const trefoil = (s, x, y, z, r, m) => { for (const [a, b] of [[-0.8, 0], [0.8, 0], [0, 0.95]]) plate(s.near, x + a * r, y + b * r, z, ngon(0, 0, r, 8), m); };

  // ---- the roof and the two ends ----
  { const z0 = -5.8, z1 = 6.1, zm = 0.15; for (const [e, g, t] of [[z1, z1 - SLOPE, 1], [z0, z0 + SLOPE, -1]]) { f.face([[A, EAVE, e], [B, EAVE, e], [B, BREAK, g], [A, BREAK, g]], slate, { flags: ROOF, out: [0, 0.2, t] }); f.face([[A, BREAK, g], [B, BREAK, g], [B, TOP, zm], [A, TOP, zm]], slate, { flags: ROOF, out: [0, 1, t] }); f.near.box(0, e + t * 0.08, 2 * IN, 0.24, EAVE - 0.1, EAVE + 0.06, slate, P); }
    for (const [x, t] of [[A, -1], [B, 1]]) { f.face([[x, -2.5, z0], [x, -2.5, z1], [x, EAVE, z1], [x, EAVE, z0]], stone, { out: [t, 0, 0] }); f.face([[x, EAVE, z0], [x, EAVE, z1], [x, BREAK, z1 - SLOPE], [x, TOP, zm], [x, BREAK, z0 + SLOPE]], stone, { out: [t, 0, 0] });
      const s = f.at(0, 0, t * 90), z = t * x, g = t > 0 ? -zm : zm, n = s.near; for (const [w0, y0, w1, y1] of [[5.95, EAVE, 5.95 - SLOPE, BREAK], [5.95 - SLOPE, BREAK, 0, TOP]]) for (const q of [-1, 1]) n.face([[g + q * w0, y0, z + 0.07], [g + q * w1, y1, z + 0.07], [g + q * w1, y1 - 0.4, z + 0.07], [g + q * (w0 - (y0 === EAVE ? 0.3 : 0.32)), y0 - (y0 === EAVE ? 0 : 0.4), z + 0.07]], pale, { out: [0, 0, 1] }); // its coping
      for (const [y, h] of [[2.35, 0.26], [6.2, 0.3], [9.6, 0.24], [12.5, 0.3]]) bar(n, g - 5.95, g + 5.95, z, y, h, 0.1, pale); if (t < 0) for (const u of [-2.9, 3.1]) { two(s, u, 2.65, z, 2.35); two(s, u, 6.5, z, 2.1); two(s, u, 9.9, z, 1.7); for (const q of [-1, 1]) sash(s, u + q * 0.5, 13.05, z + 0.08, 0.7, 1.4); plate(s, u, 14.45, z + 0.07, arc(1.9, 0.2), pale); } else for (const u of [-2.6, 2.6]) { for (const [y, h] of [[6.9, 1.8], [10, 1.5], [13.1, 1.4]]) { sash(s, u, y, z + 0.08, 0.8, h); plate(n, u, y + h, z + 0.07, arc(1.2, 0.3), buff); } } } }

  // ---- the two long fronts ----
  for (const lawn of [true, false]) { const s = lawn ? f : f.at(0, 0, 180), n = s.near, z = lawn ? 6.1 : 5.8, Z = z + 0.6, [a, b] = lawn ? [A, B] : [-B, -A], doors = lawn ? ENTRY : [];
    s.wall([a, z], [b, z], -2.5, EAVE, stone, P);
    for (const t of [-1, 1]) { const x = t * W; bay(s, x, 11.4, z, Z, -2.5, 12.9, stone); dormer(s, x, Z, 11.4, 12.9, 15.2, 6.15, 6.6, { m: stone, cap: slate, edge: pale, ov: 0.1, th: 0.36 });
      if (lawn) { // between the two great arches of the gable: a sash, a blind trefoil, a sash, a small light
        sash(s, x, 13.05, Z + 0.07, 0.8, 1.35); plate(s, x, 14.4, Z + 0.06, arc(1.1, 1.05), pale); trefoil(s, x, 14.75, Z + 0.08, 0.2, dim); sash(s, x, 15.6, Z + 0.07, 0.8, 1.45); plate(n, x, 17.05, Z + 0.06, arc(1.1, 0.24), buff); plate(s, x, 17.95, Z + 0.05, arc(1.05, 1.2, 0.75), pale); trefoil(s, x, 18.35, Z + 0.07, 0.17, shade);
      } else { bar(n, x - 5.5, x + 5.5, Z, 15.3, 0.24, 0.1, pale); bar(n, x - 2.9, x + 2.9, Z, 18, 0.2, 0.08, pale); for (const q of [-1, 1]) { sash(s, x + q * 0.8, 16.25, Z + 0.07, 0.72, 1.6); s.box(x + q * 0.6, Z - 0.6, 0.62, 0.86, 20, 22.6, brick, { plain: true, roof: dim }); n.box(x + q * 0.6, Z - 0.6, 0.82, 1.06, 22.1, 22.4, dim, P); } } }
    // courses of grey stone: they stop at the porches and step round the gables
    for (const [y, h, o] of [[-2.5, 4.85, 0.1], [2.35, 0.26, 0.2], [6.2, 0.3, 0.1], [9.6, 0.24, 0.1]]) runs(a, b, y < 6 ? doors : [], 1.3, (u, v) => { for (const [p, q, e] of [[Math.max(u, -IN), Math.min(v, IN), z], [u, Math.min(v, -IN), Z], [Math.max(u, IN), v, Z]]) if (q - p > 0.2) bar(n, p, q, e, y, h, o, h > 1 ? stone : pale); });
    for (const [p, q, e] of [[-IN, IN, z], [-W - 5.8, -W + 5.8, Z], [W - 5.8, W + 5.8, Z]]) { bar(s, p, q, e, 12.3, 0.3, 0.22, pale); bar(s, p, q, e, 12.6, 0.26, 0.4, gutter); }
    for (const x of lawn ? LAWN : ELM) { const out = Math.abs(x) > IN, e = out ? Z : z; two(s, x, 2.65, e, 2.35); two(s, x, 6.5, e, 2.1); three(s, x, e);
      if (!out) { dormer(s, x, z, 3, 12.86, 14.75, 2.35, 3, { m: stone, cap: slate, edge: pale, ov: 0.12, th: 0.3 }); attic(s, x, z); } else if (lawn) attic(s, x, e, true); else { for (const q of [-1, 1]) sash(s, x + q * 0.5, 13.05, e + 0.08, 0.72, 1.4); plate(s, x, 14.45, e + 0.07, arc(2, 0.2), pale); }
      if (lawn) { plate(n, x, 0.45, e + 0.13, arc(1.1, 0.95), shade); plate(n, x, 0.52, e + 0.15, arc(0.9, 0.75), S(flat('#4a525b'))); } else if (x && x !== 4.62) plate(n, x, -0.7, e + 0.13, arc(1.3, 1.75), shade); }

    // lights in the slates, on the steep part (y under the break) and above it
    const pane = (x, y, w, h) => { const zm = lawn ? 0.15 : -0.15, on = (v, o) => (v < BREAK ? z - SLOPE * (v - EAVE) / (BREAK - EAVE) : z - SLOPE - (z - SLOPE - zm) * (v - BREAK) / (TOP - BREAK)) + o; for (const [g, o, m] of [[0.1, 0.07, dim], [0, 0.1, sky]]) n.face([[x - w / 2 - g, y - g, on(y - g, o)], [x + w / 2 + g, y - g, on(y - g, o)], [x + w / 2 + g, y + h + g, on(y + h + g, o)], [x - w / 2 - g, y + h + g, on(y + h + g, o)]], m, { flags: PLAIN, out: [0, 0.5, 1] }); };
    for (const x of lawn ? [-10.6, 0, 10.6] : [-11.55, -2.31, 6.93]) { pane(x, 14.35, 1.7, 1.1); for (const q of lawn ? [-1, 1] : []) plate(n, x + q * 0.42, 13.05, z + 0.05, arc(0.42, 0.6), shade); }
    for (const x of lawn ? [-12.6, -5.3, 5.3, 12.6] : [-6.9, 2.3, 11.5]) pane(x, 17.3, 0.9, 0.8);

    // the turrets on the corners of the gables, each on a round shaft that runs down the corner; the one over Battell's gate has lost its cap
    for (const x of [-27.3, -IN, IN, 27.3]) { const cut = !lawn && x === -27.3, c = s.at(x, Z - 0.12); n.at(x, Z - 0.12).lathe(0, 0, [[0.2, 0], [0.2, 12.05]], stone, { n: 6 }); c.lathe(0, 0, [[0.2, 11.9], [0.52, 12.85], [0.52, 13.1], [0.36, 13.15], ...(cut ? [[0.36, 15.2], [0.46, 15.3], [0.46, 15.45], [0, 15.45]] : [[0.36, 16.6], [0.47, 16.75], [0.47, 16.95], [0.36, 17], [0.05, 18.9], [0, 19.2]])], pale, { n: 8 }); }

    if (!lawn) continue;
    for (const x of ENTRY) { const G = Math.abs(x) > IN, e = G ? Z : z, H = e + 0.6;
      // the porch: a steep pale gable round a pointed, cusped arch with a dark glazed head, two oak doors, four steps up between thin rails
      gabled(s, x, e, 0.6, 2.7, 1.86, 3.1, 3.75, 1.7, 4.35, 6.5, tracery); for (const t of [-1, 1]) { s.box(x + t * 1.14, e + 0.27, 0.42, 0.54, -1.5, 3.1, tracery, { plain: true, top: false }); n.box(x + t * 1.14, e + 0.3, 0.54, 0.68, 2.9, 3.12, pale, P); n.box(x + t * 1.2, e + 0.34, 0.5, 0.7, 4.02, 4.3, pale, P); n.face([[x + t * 0.93, 3.75, H - 0.02], [x + t * 0.5, 4.02, H - 0.02], [x + t * 0.76, 4.62, H - 0.02], [x + t * 0.95, 4.6, H - 0.02]], tracery, { out: [0, 0, 1] }); }
      cope(s, x, e, 0.62, 2.9, 4.35, 6.5, 0.2, pale); s.open(x, 0.75, e, 1.76, 2.3, oak, { m: 0.05, proud: 0.06 }); for (const t of [-1, 1]) plate(n, x + t * 0.42, 1.75, e + 0.09, arc(0.5, 1.1), shade); plate(s, x, 3.05, e + 0.07, arc(1.86, 0.4), shade); bar(n, x - 0.93, x + 0.93, e, 3.45, 0.3, 0.3, tracery); glass(s, x, 3.75, e + 0.07, arc(1.8, 1.62, 1.6, 3));
      s.box(x, e + 0.3, 1.86, 0.6, -1.5, 0.75, grey, P); s.at(x, e + 0.6, 0, -0.09).steps(0, 0, 2.7, 5, grey, { rise: 0.165, run: 0.34 }); for (const t of [-1, 1]) rail(n, [x + t * 1.22, 0.68, e + 0.75], [x + t * 1.22, -0.1, e + 2.2], iron, { n: 1, t: 0.05 }); plate(n, x - 1.14, 2.35, e + 0.56, arc(0.26, 0.4), navy);
      // the stair window over it: two lights, a blind panel with a roundel, two taller lights with pointed heads
      plate(s, x, 6.5, e + 0.1, arc(1.94, 4.55, 1.35, 3), tracery); stones(s, x, 9.7, e + 0.07, 1.98, 1.37, 0.34, 11); for (const q of [-1, 1]) { glass(s, x + q * 0.45, 6.6, e + 0.15, arc(0.74, 0.95)); trefoil(s, x + q * 0.42, 7.78, e + 0.13, 0.15, dim); glass(s, x + q * 0.45, 8.65, e + 0.15, arc(0.74, 1.2)); glass(s, x + q * 0.43, 9.9, e + 0.15, arc(0.66, 0.72, 0.6, 2)); } plate(n, x, 8.18, e + 0.14, ngon(0, 0, 0.17, 8), dim); for (const y of [7.55, 8.5, 9.8]) bar(n, x - 0.97, x + 0.97, e, y, 0.08, 0.17, tracery); s.near.cyl(x, e + 0.15, 0.06, 8.6, 9.8, tracery, { n: 6, cap: false });
      // chimneys in pairs: slim brick shafts, a dark corbelled band, a stage of brick, a pyramid of stone
      for (const q of [-1, 1]) { const u = x + q * 1.2, v = G ? 5.2 : 3.6, box = (w, d, y0, y1, m, h = f) => h.box(u, v, w, d, y0, y1, m, { plain: true, roof: m, top: false }); box(0.72, 1.2, 17, 22.35, brick); f.loft(rect(u, v, 0.72, 1.2), 22.35, rect(u, v, 0.98, 1.46), 22.6, dim, { flags: PLAIN }); box(0.98, 1.46, 22.6, 22.85, gutter); f.cap(rect(u, v, 0.98, 1.46), 22.85, gutter); box(0.76, 1.24, 22.85, 23.5, brick); f.loft(rect(u, v, 0.92, 1.4), 23.5, rect(u, v, 0.06, 0.2), 24.9, pale, { flags: PLAIN, top: true }); f.near.cap(rect(u, v, 0.92, 1.4), 23.5, pale, { up: false }); } }
  }

  // ---- the foot of the lawn front: the wooden fence along the grass, open at the path ----
  { const land = (x, z) => { const p = f.pt([x, 0, z]); return k.ground(p[0], p[2]) - 1.6; }, n = f.near;
    for (const [a, b, z] of [[-15.4, -3.2, 13.1], [2, 16.6, 12.9]]) { const N = Math.round((b - a) / 2.7), Q = Array.from({ length: N + 1 }, (_, i) => { const x = a + (b - a) * i / N; return [x, land(x, z)]; }); for (const [x, y] of Q) { n.box(x, z, 0.15, 0.15, y - 0.3, y + 0.8, wood, { plain: true, top: false }); n.box(x, z, 0.21, 0.21, y + 0.79, y + 0.85, wood, P); }
      for (let i = 0; i < N; i++) for (const [h, r] of [[0.68, 0.06], [0.31, 0.05]]) for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const [[x, y], [X, Y]] = [Q[i], Q[i + 1]]; n.face([[x, y + h, z + u * r], [X, Y + h, z + u * r], [X, Y + h + v * r, z], [x, y + h + v * r, z]], wood, { flags: TRIM, out: [0, v, u] }); } } }

  // ---- the foot of the Elm Street front: two shop doors below the course, a notice board between them, tables on the flagstones ----
  { const s = f.at(0, 0, 180, -1.02), n = s.near, z = 5.93; // y from the pavement
    for (const [x, w, str, h] of [[0, 2.5, "YALE WOMEN'S CENTER", 0.13], [4.62, 1.9, "DURFEE'S", 0.17]]) { s.box(x, z + 0.02, w, 0.08, 0, 2.75, green, P); for (const t of [-1, 1]) { sash(s, x + t * (w / 2 - 0.32), 0.85, z + 0.09, 0.44, 1.4); plate(n, x + t * (w / 2 - 0.32), 0.15, z + 0.08, arc(0.44, 0.55), shade); } plate(n, x, 0.05, z + 0.08, arc(1.02, 2.2), shade); plate(n, x, 0.08, z + 0.1, arc(0.9, 2.1), green); plate(n, x, 1.55, z + 0.12, arc(0.62, 0.46), S(flat('#5a6872'))); plate(n, x, 0.3, z + 0.12, arc(0.6, 0.4), shade); plate(n, x, 0.9, z + 0.12, arc(0.6, 0.45), shade);
      n.box(x, z + 0.07, w, 0.1, 2.34, 2.75, navy, P); text(n, str, x, 2.48, z + 0.13, h, white, { center: true, gap: 0.3, bold: 0.13 }); }
    n.box(2.5, z + 0.05, 1.9, 0.1, 0.75, 2.05, board, P); for (const [i, c] of ['#e8e2d2', '#7fa9c9', '#e5b567', '#d97f6a', '#efe9da', '#8dbb9a', '#c9d5de', '#e8e2d2', '#d9b3c0', '#7f93b5'].entries()) plate(n, 1.78 + (i % 5) * 0.36, i < 5 ? 1.45 : 0.86, z + 0.115, arc(0.24, 0.32 + (i % 3) * 0.05), S(flat(c)));
    for (const x of [1.95, 3.35]) { const c = z + 1.05; n.cyl(x, c, 0.36, 0.7, 0.74, grey, { n: 10 }); n.cyl(x, c, 0.03, 0.03, 0.7, iron, { n: 5, cap: false }); n.cyl(x, c, 0.22, 0, 0.03, iron, { n: 8 }); for (const t of [-1, 1]) { const h = n.at(x + t * 0.55, c, -t * 90); h.box(0, 0, 0.42, 0.42, 0.42, 0.46, board, P); h.box(0, -0.2, 0.42, 0.04, 0.6, 0.85, board, P); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) h.box(u * 0.19, v * 0.19, 0.03, 0.03, 0, v < 0 ? 0.85 : 0.42, iron, { plain: true, top: false }); } }
    s.pave([[-2, 5.7], [6.4, 5.7], [6.4, 8.6], [-2, 8.6]], '#c9c4b8', 'slabs'); s.pave([[-2, 8.5], [0, 8.5], [0, 13], [-2, 13]], '#c9c4b8', 'slabs'); }
}
