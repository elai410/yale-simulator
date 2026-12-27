// The iron gate to Cross Campus on Elm Street, beside Berkeley College, after street photographs of August 2024 and June 2025; its place off
// the state's aerial photograph of March 2023 (called by berkeley-wlh.js)
import { rect } from '../landmark-kit.js';
import { block, gardenWall, iron, ironGate, onLand } from './college-parts.js';
import { curl, ring, stroke } from './carving.js';

const SIDES = [-1, 1], RAD = Math.PI / 180;
// The gate to Cross Campus, set back from the street: brick piers under stone caps, an iron frame with a round crest, leaves that stand
// open, and railings on a low wall that curve out to the walls on both sides
export function campusGate(k) {
  const q = (px, py) => [-47 + px / 50, 51 + py / 50], f0 = k.at(-34.07, 56.15, -29.5, 0), f = onLand(f0, 0, 0), n = f.near, a = 29.5 * RAD, local = ([x, z]) => { const u = x + 34.07, v = z - 56.15; return [u * Math.cos(a) + v * Math.sin(a), -u * Math.sin(a) + v * Math.cos(a)]; };
  const none = { base: null, cornice: null, crenel: 0, win: { type: 'none' } }, brick = k.style('georgian', { ...none, wall: '#7b4038', trim: '#6d3831' }), stone = k.style('limestone', { ...none, wall: '#b9b1a0', trim: '#b9b1a0', roof: '#b9b1a0', mat: 'plain' }), I = iron(k);
  for (const t of SIDES) { const x = t * 3.757, r = w => rect(x, 0, w, w); f.prism(r(1.5), -1, 4.1, brick, { plain: true, top: false }); f.near.band(r(1.5), -0.3, 1.05, 0.08, brick, { slope: 0.06 }); block(n, x, 0.77, 0.85, 0.06, 1.35, 1.75, stone, 'flrtu');
    if (t > 0) { f.cap(r(1.5), 4.1, brick); continue; } // the right pier's upper half is behind a tree in every picture: plain brick
    f.loft(r(1.5), 4.1, r(1.9), 4.28, stone, { flags: k.F.PLAIN }); f.box(x, 0, 1.9, 1.9, 4.28, 4.42, stone, { plain: true, roof: stone }); f.spire(r(1.9), 4.42, 4.72, stone); block(n, x, 0.77, 0.9, 0.06, 3.3, 3.9, stone, 'flrtu'); }
  for (const t of SIDES) { for (const [x, w] of [[2.94, 0.1], [2.3, 0.12], [1.82, 0.12]]) for (const z of x > 2.9 ? [0] : [-0.2, 0.2]) block(n, t * x, z, w, 0.1, 0, 4.5, I); for (let i = 1; i < 4; i++) block(n, t * (2.3 + i * 0.16), 0, 0.03, 0.03, 0.1, 4.5, I); for (const y of [0.12, 1.4, 2.9, 4.2]) block(n, t * 2.38, 0, 1.2, 0.05, y, y + 0.06, I, 'fbtu'); stroke(n, curl(t * 2.06, 3.7, 0.18, 0, t), 0.2, 0.035, I, true); }
  block(f, 0, 0, 6, 0.4, 4.5, 4.62, I, 'fblrtu'); block(f, 0, 0, 6, 0.4, 4.86, 4.98, I, 'fblrtu'); for (let i = -13; i <= 13; i++) block(n, i * 0.22, 0, 0.04, 0.04, 4.62, 4.86, I, 'fb');
  stroke(n, ring(0, 5.6, 0.52, 18), 0, 0.09, I, true); block(n, 0, 0, 0.3, 0.04, 5.3, 5.85, I, 'fb'); for (const t of SIDES) { stroke(n, [[t * 2.5, 5], [t * 1.8, 5.2], [t * 1.1, 5.3], [t * 0.5, 5.75]], 0, 0.06, I, true); for (const [x, y, r] of [[0.85, 5.2, 0.2], [1.4, 5.16, 0.16], [1.95, 5.1, 0.11]]) stroke(n, curl(t * x, y, r, 180, t), 0, 0.04, I, true); }
  ironGate(f, 3.52, 4.2, -0.1);
  for (const pts of [[[425, 130], [350, 97], [250, 107], [165, 175]], [[875, 365], [925, 450], [940, 530], [925, 600]]]) { const L = pts.map(p => local(q(...p))); gardenWall(f0, L, 0.4, stone, stone, { th: 0.3 });
    for (let i = 0; i < 3; i++) { const [A, B] = [L[i], L[i + 1]], l = Math.hypot(B[0] - A[0], B[1] - A[1]), e = onLand(f0, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, -Math.atan2(B[1] - A[1], B[0] - A[0]) / RAD).near, c = Math.round(l / 0.16); for (const y of [0.62, 1.75]) block(e, 0, 0, l, 0.04, y, y + 0.05, I, 'fbt'); for (let j = 0; j <= c; j++) block(e, (j / c - 0.5) * l, 0, 0.026, 0.026, 0.5, 1.9, I, 'fb'); } }
}
