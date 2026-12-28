// Whitney Avenue and Trumbull Street behind Hillhouse: the Berzelius tomb (photographs of 2006, 2007 and October 2024), the New Haven Museum (October 2024)
// and the Latter-day Saints' church at 84 Trumbull Street (a drone's view of August 2020). Plans and heights off the laser scan. Plain, because no
// photograph shows them: the backs of all three, the museum's sides, the church's east side and what stands under its porch.
import { offset, rect } from '../landmark-kit.js';
import { stuff } from './arts-parts.js';
import { archivolt, balustrade, belt, block, edges, land, windows } from './hillhouse-parts.js';

export const name = 'Trumbull Street and Whitney Avenue', replaces = ['w209424666', 'm6138', 'w143303781', 'w225322473']; // (m6138: half of the tomb's front, which the scan had as a building of its own)
// houses no photograph shows whole: only their colours (110 Whitney from the air, 2020; the Whitney Grove terraces)
const brick = (wall, o = {}) => ['brownBrick', { wall, trim: '#d2ccc0', roof: '#7d7c7a', cornice: null, win: { type: 'sash', w: 1, h: 1.7, sp: 2.9, sill: 0.85 }, floorH: 3.3, door: 0, ...o }];
export const styles = {
  w225915747: brick('#7c463d', { trim: '#d9d4ca', roof: '#8b8882', roofMat: 'slate' }), ...Object.fromEntries(['w210640606', 'w210640607', 'w210640608'].map(i => [i, brick('#99604f', { win: { type: 'grid', w: 1.4, h: 1.4, sp: 2.9, sill: 0.9 } })])),
};
const bare = { plain: true, top: false };

export function build(k) { const c = (hex, o) => stuff(k, hex, o); berzelius(k, c); museum(k, c); church(k, c); }

function berzelius(k, c) {
  k.home(441, -264); const f = k.at(441.15, -264.1, -20.32, -2.1), stone = c('#c5c0b5'), rail = c('#cbc7be'), black = c('#2f3236'), grille = c('#b3aea3', { glass: '#8b8a84', win: { type: 'grid' } }), marble = c('#cfccc6');
  const R = [[-8.5, -0.6], [-8.5, 11.6], [8.5, 11.6], [8.5, -0.6], [4.9, -0.6], [4.9, -12.5], [-5.4, -12.5], [-5.4, -0.6]], g = f.at(-0.25, -12.5, 180), n = g.near, T = { flags: k.F.TRIM };
  f.prism(R, -2.5, 9.2, stone, { plain: true }); f.near.band(R, 1.05, 0.16, 0.1, stone); f.near.band(R, -0.1, 0.35, 0.14, stone); f.near.band(R, 8, 0.12, 0.08, stone); f.band(R, 8.95, 0.42, 0.8, stone, { slope: 0.1 }); f.near.band(R, 8.6, 0.35, 0.4, stone);
  for (const [e, L] of edges(f, R)) for (let i = 0, m = Math.round(L / 0.55); i < m; i++) block(e.near, (i + 0.5) / m * L - L / 2, 0.38, 0.2, 0.3, 8.7, 8.95, stone, 'flru');
  // the parapet: a stone wall with balusters let into it, three to the front
  f.prism(R, 9.37, 10.05, stone, { plain: true }); f.band(R, 10.75, 0.18, 0.08, rail);
  for (const [e, L] of edges(f, R)) { const m = L > 11 ? 4 : L > 9 ? 3 : 1, w = L / m; for (let i = 0; i < m; i++) { const x = (i + 0.5) * w - L / 2, o = Math.min(1.7, w * 0.5); for (const q of [-1, 1]) { const a = (w - o) / 2; block(e, x + q * (o + a) / 2, -0.4, a, 0.4, 10.05, 10.75, stone, 'fb'); } for (let j = 0; j < 7; j++) block(e.near, x + ((j + 0.5) / 7 - 0.5) * o, -0.26, 0.13, 0.13, 10.05, 10.75, rail, 'fblr'); } }
  f.cap(offset(R, -0.4), 10.75, rail, { up: false });
  // the door: black leaves in a tall frame, a hood on brackets, carved panels over it
  block(g, 0, 0, 2.9, 0.22, -0.2, 4.1, stone, 'flr'); block(g, 0, 0.2, 1.85, 0.05, 0, 3.65, black, 'f'); block(g, 0, 0, 3, 0.2, 4.1, 4.8, stone, 'flr'); block(g, 0, 0, 3.5, 0.6, 4.8, 5.08, stone, 'flrtu'); for (const q of [-1, 1]) { block(n, q * 1.42, 0, 0.26, 0.42, 3.9, 4.8, stone, 'flru'); for (let i = 0; i < 4; i++) block(n, q * 0.42, 0.24, 0.62, 0.05, 0.2 + i * 0.72, 0.8 + i * 0.72, black, 'flrt'); }
  block(n, 0, 0.24, 0.06, 0.03, 0, 3.05, stone, 'f'); block(n, 0, 0.24, 1.8, 0.05, 3.05, 3.12, stone, 'ft'); block(n, 0, 0, 3.1, 0.14, 5.45, 6.45, stone, 'flrtu'); block(n, 0, 0.14, 2.7, 0.04, 5.6, 6.3, rail, 'flrtu'); block(n, 0, 0.18, 0.6, 0.1, 5.65, 6.25, stone, 'flrtu');
  { const lo = land(g, 0, 3); for (let i = 0; i < 5; i++) block(g, 0, 0, 3.2 + i * 0.5, 1.3 + i * 0.34, lo - 0.5, -i * (0 - lo) / 5, marble); for (const q of [-1, 1]) block(g, q * 2.05, 0, 0.75, 1.5, lo - 0.5, 0.25, marble); }
  // carved ovals in the band at the foot, and grilles in the side walls
  for (const q of [-1, 1]) for (let i = 0; i < 5; i++) block(n, q * (1.95 + i * 0.68), 0, 0.5, 0.06, 0.38, 0.94, rail, 'flrtu');
  for (const [x, t] of [[4.9, 90], [-5.4, 270]]) { const e = f.at(x, -6.6, t); for (const d of [-3.7, -0.2, 3.3]) for (const [y, h] of [[1.85, 1.95], [5.3, 2]]) { e.open(d, y, 0, 0.8, h, grille, { m: 0.09, proud: 0.03 }); for (const u of [0.25, 0.5, 0.75]) block(e.near, d, 0.02, 0.8, 0.05, y + h * u - 0.04, y + h * u + 0.04, rail, 'f'); for (const u of [-0.2, 0.2]) block(e.near, d + u, 0.02, 0.06, 0.05, y, y + h, rail, 'f'); } }
  // the iron fence on its low kerb round the lawn, curving in to the walk (off the air photograph of 2023; no photograph shows a gate there)
  { const iron = c('#2b2e31'), lawn = [[[14.5, 7.6], [10.85, -21.9], [4.73, -22], [4.32, -21.25], [3.64, -20.45], [2.7, -19.85]], [[-1.9, -19.75], [-2.6, -20.15], [-3.67, -21.1], [-4.06, -21.95], [-10.4, -22.1], [-15.7, 11.8]]];
    for (const line of lawn) for (let j = 0; j + 1 < line.length; j++) { const [p, q] = [line[j], line[j + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 2.4)), w = L / m, e = f.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI), N = e.near;
      for (let i = 0; i < m; i++) { const x = (i + 0.5) * w - L / 2, y = land(e, x, 0) + 0.3, r = Math.round(w / 0.24); block(N, x, -0.15, w + 0.02, 0.3, y - 0.7, y, stone, 'fbtlr'); for (const h of [0.12, 0.8]) block(N, x, -0.02, w, 0.04, y + h, y + h + 0.04, iron, 'fbt'); block(N, x - w / 2, -0.04, 0.08, 0.08, y, y + 1.1, iron, 'fblrt'); if (i === m - 1) block(N, x + w / 2, -0.04, 0.08, 0.08, y, y + 1.1, iron, 'fblrt'); for (let u = 1; u < r; u++) block(N, x + (u / r - 0.5) * w, -0.012, 0.026, 0.024, y, y + 0.93, iron, 'fb'); } } }
}

function museum(k, c) {
  k.home(445, -394); const f = k.at(445.21, -393.71, -29.78, -2.6), brick = c('#8a5243', { mat: 'brick', roof: '#8a8a88' }), white = c('#d9d5cb'), stone = c('#cfc4b2'), slate = c('#767674', { roofMat: 'slate' }), dark = c('#2f3a3a'), glass = c('#d9d5cb', { glass: '#48515c', win: { type: 'sash' } }), step = c('#b09a8a');
  const g = f.at(22.2, 0, 90), n = g.near, W = 8, bars = { bars: [4, 5], trim: white, m: 0.12, sill: false };
  // two brick wings with gables, the hall behind the arcade between them, lower rooms at the back
  for (const q of [-1, 1]) f.prism(rect(12, q * 12.4, 20.4, 8.9), -1.5, 9, brick, bare); f.prism(rect(10.6, 0, 17.6, 16), -1.5, 9, white, bare); f.prism(rect(-6, 0.3, 15.6, 11), -1.5, 10.4, brick, { plain: true }); f.prism(rect(-17.6, 0.1, 9.6, 17.2), -1.5, 5.1, brick, { plain: true });
  f.at(12, 0, 90).gable(0, 0, 34.4, 20.4, 9.3, 5.3, slate, { ov: 0.3, hip: 9.3, ends: brick }); for (const q of [-1, 1]) { f.gable(12, q * 12.4, 20.4, 8.9, 9.4, 2.75, slate, { ov: 0.35, ends: brick }); }
  belt(f, [[1.8, 16.9], [22.2, 16.9], [22.2, -16.9], [1.8, -16.9]], 9, 0.42, 0.42, white); f.near.band([[1.8, 16.9], [22.2, 16.9], [22.2, -16.9], [1.8, -16.9]], 8.35, 0.65, 0.08, white); belt(f, [[1.8, 16.85], [22.2, 16.85], [22.2, -16.85], [1.8, -16.85]], -1.5, 2.85, 0.1, stone, 't');
  for (const s of [-1, 1]) { const e = g.at(s * 12.4, 0), N = e.near; for (const q of [-1, 1]) { for (let i = 0; i < 12; i++) block(N, q * (4.45 - (i % 2 ? 0.24 : 0.3)), 0, i % 2 ? 0.48 : 0.62, 0.05, 1.35 + i * 0.58, 1.35 + i * 0.58 + 0.53, stone, 'flrtu');
      const a = [q * 4.9, 9.4], b = [0, 12.32]; e.face([[...a, 0.4], [...b, 0.4], [0, 11.9, 0.4], [q * 4.2, 9.4, 0.4]], white, { out: [0, 0, 1] }); e.face([[q * 4.2, 9.4, 0.4], [0, 11.9, 0.4], [0, 11.9, 0], [q * 4.2, 9.4, 0]], white, { out: [0, -1, 0] }); for (let i = 1; i < 11; i++) block(N, q * i * 0.4, 0, 0.16, 0.3, 11.62 - i * 0.236, 11.86 - i * 0.236, white, 'flru'); }
    for (const x of [-2.25, 0, 2.25]) { windows(e, [x], 2.3, 1.05, 2.25, glass, { ...bars, rise: 0.5 }); windows(e, [x], 6.2, 1.05, 1.85, glass, bars); block(N, x, 0, 0.24, 0.1, 4.72, 5.05, stone, 'flrtu'); block(N, x, 0, 0.24, 0.1, 8.1, 8.35, stone, 'flru'); } block(N, 0, 0, 8.8, 0.06, 2.02, 2.16, stone, 'ftu');
    const C = r => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI; return [Math.cos(a) * r, 10.45 + Math.sin(a) * r]; }); N.face(C(0.68).map(p => [...p, 0.04]), white, { out: [0, 0, 1] }); N.face(C(0.5).map(p => [...p, 0.08]), dark, { out: [0, 0, 1] }); for (const x of [-0.17, 0.17]) block(N, x, 0.08, 0.04, 0.03, 10, 10.9, white, 'f'); for (const y of [10.28, 10.62]) block(N, 0, 0.08, 0.94, 0.03, y - 0.02, y + 0.02, white, 'f'); }
  // the arcade: brick piers and arches faced with six tall white pillars, a white wall behind
  for (let i = 0; i < 6; i++) { const x = -7.9 + i * 3.16; block(g, x, -1.1, 1, 1.05, 1.35, 6.9, brick, 'fblr'); block(g, x, -0.1, 0.56, 0.42, 1.35, 8.4, white, 'flr'); block(n, x, -0.12, 0.76, 0.6, 1.35, 2.1, white, 'flrt'); block(n, x, -0.12, 0.72, 0.56, 7.95, 8.4, white, 'flru'); block(n, x, -1.12, 1.08, 1.1, 6.78, 6.95, white, 'fblrtu'); }
  g.at(0, -0.55).arches([-7.9, 0], [7.9, 0], 1.35, 8.45, brick, { n: 5, w: 2.16, spring: 5.55, rise: 1.08, depth: 1.05 }); block(g, 0, -0.1, 16.4, 0.3, 8.4, 9.05, white, 'flru'); block(g, 0, -0.1, 16.6, 0.9, 9.05, 9.42, white, 'flrtu'); for (let i = 0; i < 40; i++) block(n, -7.8 + i * 0.4, 0.2, 0.17, 0.3, 8.85, 9.05, white, 'flru'); for (let i = 0; i < 5; i++) block(n, (i - 2) * 3.16, -0.02, 0.26, 0.1, 7.95, 8.4, white, 'flr');
  { const b = g.at(0, -2.6), N = b.near; for (const x of [-6.32, -3.16, 3.16, 6.32]) { windows(b, [x], 2.3, 1.05, 2, glass, { ...bars, rise: 0.5, shut: dark, leaf: 0.5 }); balustrade(g.at(0, -0.35), [x - 1.1, 0], [x + 1.1, 0], 1.45, 0.62, dark, { gap: 0.18, post: 0.05, t: 0.03 }); } for (let i = -2; i < 3; i++) windows(b, [i * 3.16], 6, 1, 1.5, glass, { ...bars, shut: dark, leaf: 0.46 });
    block(b, 0, 0, 1.6, 0.1, 1.35, 3.9, dark, 'f'); block(N, 0, 0.1, 0.05, 0.03, 1.35, 3.85, white, 'f'); for (const q of [-1, 1]) { block(b, q * 0.98, 0, 0.34, 0.22, 1.35, 4.4, white, 'flr'); b.face([[q * 1.3, 4.95, 0.2], [q * 0.28, 5.55, 0.2], [q * 0.28, 5.2, 0.2], [q * 0.9, 4.95, 0.2]], white, { out: [0, 0, 1] }); } block(b, 0, 0, 2.3, 0.26, 4.4, 4.95, white, 'flrtu'); windows(b, [0], 3.95, 1.5, 0.36, glass, { bars: [6, 1], trim: white, m: 0.04, sill: false, z: 0.04 }); }
  { const lo = Math.min(0, land(g, 0, 4)), m = 7; block(g, 0, -2.6, 17.6, 4.2, lo - 0.6, 1.35, step, 'flrt'); for (let i = 1; i < m; i++) block(g, 0, 1.6, 16.4 + i * 0.12, i * 0.34, lo - 0.6, 1.35 - i * (1.35 - lo) / m, step); }
  // three dormers and the cupola
  for (const z of [-6.55, 0, 6.55]) { const d = g.at(-z, -3.1), a = 0.85; block(d, 0, -2.6, 1.7, 2.6, 9.9, 11.95, white, 'flr'); windows(d, [0], 10.35, 1.05, 1.4, glass, { bars: [3, 4], trim: white, m: 0.1, sill: false }); d.at(0, -1.35, 90).gable(0, 0, 3, 1.7, 11.95, 0.42, slate, { ov: 0.12, ends: white }); }
  { const s = f.at(12.3, 0), N = s.near, oct = (r, t = 22.5) => Array.from({ length: 8 }, (_, i) => { const a = (t + i * 45) * Math.PI / 180; return [Math.sin(a) * r, Math.cos(a) * r]; }), box = rect(0, 0, 3.6, 3.6); s.prism(box, 12.5, 16.3, white, bare); s.band(box, 16.05, 0.32, 0.3, stone); s.cap(offset(box, 0.05), 16.36, white);
    for (const [e, L] of edges(s, box)) { balustrade(e, [-1.75, -0.05], [1.75, -0.05], 16.36, 0.62, white, { gap: 0.22, post: 0.26, t: 0.09 }); const C = r => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * Math.PI; return [Math.cos(a) * r, 15.1 + Math.sin(a) * r, 0.04]; }); e.near.face(C(0.52), stone, { out: [0, 0, 1] }); e.near.face(C(0.42).map(p => [p[0], p[1], 0.07]), dark, { out: [0, 0, 1] }); }
    s.prism(oct(1.35), 16.3, 20, white, bare); s.band(oct(1.35), 19.8, 0.3, 0.26, stone); edges(s, oct(1.35)).forEach(([e], i) => { if (i % 2) windows(e, [0], 17.1, 0.62, 2, glass, { rise: 0.3, bars: [2, 4], trim: white, m: 0.08, sill: false }); });
    s.loft(oct(1.5), 20.1, oct(0.62), 20.9, stone); s.loft(oct(0.62), 20.9, oct(0.32), 21.6, stone); s.loft(oct(0.4), 21.6, oct(0.05), 22.5, stone); s.cyl(0, 0, 0.03, 22.4, 24, dark, { n: 5 }); block(N, 0, 0, 0.9, 0.03, 23.5, 23.75, dark, 'fbtu'); }
}

function church(k, c) {
  k.home(383, -294); const f = k.at(382.76, -294.4, -17.5, -2.8), F = k.F, brick = c('#9c5648', { mat: 'brick', roof: '#5f6166' }), shingle = c('#7d6d60', { roofMat: 'slate' }), green = c('#4e6a68'), white = c('#d8d4ca'), stone = c('#b9aea0'), glass = c('#d8d4ca', { glass: '#55616a', win: { type: 'sash' } }), slab = c('#5f6166');
  const g = f.at(0, -7.9, 180), n = g.near, X = 10.65, B = rect(0, 1, 2 * X, 17.8), w = { bars: [1, 2], trim: white, m: 0.1 };
  f.prism(B, -1.5, 13.2, brick, bare); f.cap([[-X, -4.95], [-X, 6.95], [X, 6.95], [X, -4.95]], 16.9, slab); // a steep shingled slope to the street and one behind, green metal at the ends
  for (const [z, y, q] of [[-7.9, -4.95, -1], [9.9, 6.95, 1]]) f.face([[-X, 13.2, z], [X, 13.2, z], [X, 17.7, y], [-X, 17.7, y]], shingle, { flags: F.ROOF, out: [0, 0.6, q] });
  for (const q of [-1, 1]) f.face([[q * X, 13.2, -7.9], [q * X, 13.2, 9.9], [q * X, 17.7, 6.95], [q * X, 17.7, -4.95]], green, { out: [q, 0, 0] }); for (const [z, q] of [[-4.95, 1], [6.95, -1]]) f.face([[-X, 16.9, z], [X, 16.9, z], [X, 17.7, z], [-X, 17.7, z]], slab, { out: [0, 0, q] }); for (const q of [-1, 1]) f.face([[q * X, 16.9, -4.95], [q * X, 16.9, 6.95], [q * X, 17.7, 6.95], [q * X, 17.7, -4.95]], slab, { out: [-q, 0, 0] });
  block(g, 0, 0, 2 * X + 0.2, 0.4, 12.85, 13.25, stone, 'flrtu');
  for (let i = -4; i < 5; i++) { const x = i * 2.32; for (const y of [2, 5.7, 9.4]) if (y > 2 || Math.abs(i) > 1) { windows(g, [x], y, 1.1, 2.1, glass, { ...w, sill: false }); block(n, x, 0, 1.6, 0.1, y + 2.15, y + 2.45, stone, 'flrtu'); block(n, x, 0, 1.5, 0.16, y - 0.28, y - 0.1, stone, 'flrtu'); }
    const a = 0.38, b = 0.72, q = t => [13.2 + 4.5 * t, -2.95 * t]; g.face([[x - 0.5, q(a)[0] + 0.05, q(a)[1] + 0.07], [x + 0.5, q(a)[0] + 0.05, q(a)[1] + 0.07], [x + 0.5, q(b)[0] + 0.05, q(b)[1] + 0.07], [x - 0.5, q(b)[0] + 0.05, q(b)[1] + 0.07]], c('#8fa3a8'), { out: [0, 0.6, 1] }); }
  // the porch: white pillars, a railed balcony on it
  { const lo = Math.min(0, land(g, 0, 2.6)), H = 5.5; block(g, 0.25, 0, 8.7, 2.1, H, 6.1, white, 'flrtu'); block(g, 0.25, 0, 9, 2.25, 5.95, 6.12, white, 'flrtu'); block(g, 0.25, 0, 8.7, 2.1, lo - 0.6, 0.6, stone, 'flrt'); for (const x of [-3.7, -1.1, 1.6, 4.2]) block(g, x, 1.55, 0.42, 0.42, 0.6, H, white, 'fblr'); for (const [a, b] of [[[-4, 0.1], [-4, 2]], [[-4, 2], [4.5, 2]], [[4.5, 2], [4.5, 0.1]]]) balustrade(g, a, b, 6.12, 0.8, white, { gap: 0.3, t: 0.08 }); for (let i = 1; i < 4; i++) block(g, 0.25, 2.1, 4, i * 0.32, lo - 0.6, 0.6 - i * (0.6 - lo) / 4, stone); }
  // the west side: windows here and there, and a white bay
  { const e = f.at(-X, -7.9, 270), N = e.near; for (const [z, y, W, h] of [[7.3, 11.3, 1, 1.5], [11.6, 11.1, 1, 1.5], [4, 8.6, 1, 1.6], [15.4, 8.5, 1, 1.6], [10.6, 8, 1.3, 0.9], [15, 5.5, 1, 1.6], [10.3, 5, 1.3, 0.9], [14.7, 2.2, 1, 1.6], [10.2, 2.2, 1.2, 0.9]]) windows(e, [z], y, W, h, glass, w);
    const P = [[5.8, 0], [6.1, 0.8], [7.5, 0.8], [7.8, 0]]; e.prism(P, 4.7, 7.5, white, { plain: true }); e.loft(offset(P, 0.15), 7.5, [[6.4, 0], [6.6, 0.1], [7, 0.1], [7.2, 0]], 8.4, slab, { top: true }); e.loft([[6.4, 0], [6.6, 0.1], [7, 0.1], [7.2, 0]], 4, P, 4.7, white); windows(e.at(6.8, 0.8), [0], 5.2, 0.85, 1.8, glass, { bars: [1, 2], trim: white, m: 0.07, sill: false }); }
}
