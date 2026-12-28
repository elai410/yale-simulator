// Elm Street west of Park: the black corner house of 338 Elm (after a photograph of 29 December 2022, Yale Alumni Magazine) and the white wall of 344 (Mark Morosse, on secretimages.org, by 2019). The walls and
// roofs behind are the survey's. The restaurant of 338 is said to have closed, so its name, its banner, the ivy and the strings of lights are left out; its Park Street side is after
// Google Street View of August 2024 and June 2025. Its west and south sides, and the fronts of 340 to 342, are in no photograph and stay plain.
import { pane, slab, stuff } from './arts-parts.js';

export const name = 'Elm Street west of Park';
const bare = (wall, o = {}) => ['georgian', { wall, mat: 'brick', trim: wall, roof: '#4a4b4d', roofMat: 'flat', door: 0, base: null, cornice: null, eave: 0, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, ...o }];
const INK = '#363433', IVORY = '#d9d7cf';
export const styles = {
  w249442347: bare(INK), m4891: bare(INK, { mat: 'plain' }), w249314134: bare(IVORY, { mat: 'ashlar', roof: '#81777a', roofMat: 'metal' }),
  m4890: ['georgian', { wall: '#8e9aa6', mat: 'clapboard', trim: '#eeeeea', roof: '#8a837b', roofMat: 'shingle' }], // 340 to 342: its side is seen beside 344
};

export function build(k) {
  const F = k.F, OUT = [0, 0, 1], paint = (c, o) => stuff(k, c, o), glazed = c => stuff(k, c, { glass: '#4b565e', win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0 } });
  const along = (A, B, g) => k.at(A[0], A[1], Math.atan2(A[1] - B[1], B[0] - A[0]) * 180 / Math.PI, g), wall = (o, a, b, g) => along(...[a, b].map(([x, z]) => { const p = o.pt([x, 0, z]); return [p[0], p[2]]; }), g); // x along a front from its left end, z out over the pavement
  const quad = (f, P, s) => f.face(P, s, { flags: F.PLAIN, out: OUT }), glass = (f, x0, x1, y0, y1, z, s, cols = 1, rows = 1) => pane(f, (x0 + x1) / 2, y0, z, x1 - x0, y1 - y0, s, { cols, rows, proud: 0.02 });
  const ink = paint(INK, { mat: 'brick' }), frame = paint('#25262a'), edge = paint('#3b3431'), white = paint('#ecebe6'), dark = glazed('#25262a');

  // ---- 338 Elm
  { k.home(-388, -88); const o = k.at(-385, -93, -29.67, 1.8), f = wall(o, [6.1, 1.6], [-12.6, 1.8], 1.8), n = f.near, L = 18.7;
    f.pave([[0, 0], [L, 0], [L, 1], [0, 1]]); slab(f, 4.1, 13.9, 8.3, 9.2, 0, 0.08, ink); // the parapet steps up in the middle
    for (let i = 0; i < 5; i++) glass(f, 1.8 + i * 3.48, 2.75 + i * 3.48, 4.6, 6.75, 0.04, dark, 2, 4);
    for (const [a, b] of [[4.8, 7.9], [10.9, 14.1], [15, 17.9]]) { glass(f, a, b, 1.35, 2.9, 0.04, dark, 2); slab(n, a - 0.05, b + 0.05, 1.22, 1.35, 0, 0.1, frame); }
    { const a = 2, b = 18.4, Z = 1.15; quad(f, [[a, 2.45, Z], [b, 2.45, Z], [b, 3.6, 0.04], [a, 3.6, 0.04]], white); f.face([[a, 2.44, Z], [b, 2.44, Z], [b, 3.58, 0.04], [a, 3.58, 0.04]], white, { flags: F.PLAIN, out: [0, -1, -0.5] }); // a striped awning
      for (let i = 0; i < 41; i++) { const x = a + i * 0.4; quad(n, [[x, 2.46, Z + 0.01], [x + 0.2, 2.46, Z + 0.01], [x + 0.2, 3.61, 0.05], [x, 3.61, 0.05]], frame); } }
    const e = wall(o, [6.1, 6], [6.1, 1.6], 1.8); glass(e, 1.7, 2.8, 5.45, 7.2, 0.04, glazed('#6d4238'), 3, 3); slab(e.near, 0, 4.4, 4.85, 5.05, 0, 0.07, ink);
    const p = wall(o, [8, 13.9], [7.9, 6], 1.8), q = wall(o, [7.9, 6], [6.1, 6], 1.8); slab(p.near, 0, 7.9, 4.35, 4.6, 0, 0.07, ink); slab(p, -0.02, 7.92, 6.75, 6.9, 0, 0.1, edge);
    quad(p, [[2.1, -0.3, 0.03], [3.9, -0.3, 0.03], [3.9, 2.05, 0.03], [2.1, 2.05, 0.03]], paint('#191a1c')); slab(p.near, 2, 4, 2.05, 2.25, 0, 0.06, frame); for (const [a, b] of [[0.3, 1.5], [4.05, 4.75]]) { slab(p, a, b, -0.3, 0.5, 0.25, 0.55, frame); p.near.dome((a + b) / 2, 0.52, 0.42, 0.45, 0.5, paint('#7c7a4c'), { n: 7, m: 3, flags: F.PLAIN }); } // a dark entry, two troughs of plants
    q.near.face(Array.from({ length: 12 }, (_, i) => [0.95 + 0.34 * Math.cos(i * Math.PI / 6), 5.5 + 0.34 * Math.sin(i * Math.PI / 6), 0.03]), frame, { flags: F.PLAIN, out: OUT }); // a round window
    // the glazed corner: dark frames, a flat roof with a deep edge, a base striped aslant in black and white
    for (const [a, b, w, door] of [[[7.9, 5.9], [7.9, 1.6], 4.3, 9], [[7.9, 1.6], [6.1, 1.6], 1.8, 1]]) { const g = wall(o, a, b, 1.8), m = g.near, c = door === 1 ? 2 : 3;
      slab(g, -0.1, w + 0.1, 3.72, 4.1, 0, 0.22, edge); glass(g, 0.06, w - 0.06, 2.95, 3.7, 0.05, dark, c); glass(g, 0.06, w - 0.06, door === 1 ? 0.05 : 0.45, 2.9, 0.05, dark, c); if (door === 1) continue;
      slab(g, 0, w, -0.6, 0.45, 0, 0.09, white); for (let i = 0; i < 6; i++) { const x = 0.1 + i * 0.7; quad(m, [[x, 0.02, 0.1], [x + 0.32, 0.02, 0.1], [x + 0.55, 0.44, 0.1], [x + 0.23, 0.44, 0.1]], frame); } } }

  // ---- 344 Elm: no window, rough white blocks, a ring drawn by darker joints, a brown edge under the metal roof, a bed of gravel behind a stone kerb
  { k.home(-425, -106); const o = k.at(-421.62, -96.16, -29.67, 1.9), f = wall(o, [3.5, -10.6], [-6.2, -10.2], 1.9), n = f.near, joint = paint('#6d6a66'), X = 4.2, Y = 1.95;
    slab(f, -0.15, 9.85, 3.72, 3.98, 0, 0.3, paint('#5b382c'));
    for (let i = 0; i < 18; i++) { const y = Y - 1.7 + i * 0.2, d = Math.abs(y - Y), R = Math.sqrt(Math.max(0, 1.7 ** 2 - d * d)), r = d < 1.3 ? Math.sqrt(1.3 ** 2 - d * d) : 0; if (R < 0.1) continue; for (const [a, b] of r ? [[-R, -r], [r, R]] : [[-R, R]]) quad(n, [[X + a, y, 0.09], [X + b, y, 0.09], [X + b, y + 0.03, 0.09], [X + a, y + 0.03, 0.09]], joint); }
    f.pave([[0, 0], [9.7, 0], [9.7, 1.25], [0, 1.25]], '#a89a86'); f.pave([[-0.1, 1.39], [9.8, 1.39], [9.8, 2.7], [-0.1, 2.7]]); f.box(4.85, 1.32, 9.9, 0.14, -0.3, 0.12, paint('#8f8d88'), { plain: true }); for (const x of [-0.03, 9.73]) n.box(x, 0.65, 0.14, 1.3, -0.3, 0.12, paint('#8f8d88'), { plain: true }); }
}
