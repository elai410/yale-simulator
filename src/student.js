// The student you play and the ones you meet: skeleton, looks and geometry. player.js moves and poses them.
// One SkinnedMesh each, drawn with figure.js's material: one draw call (+1 in the shadow pass).
import * as THREE from 'three';
import { rng } from './kit.js';
import { PI, Q, clamp, smooth, lerp, T, seg, v, shade, decal, tube, oval, Rig } from './figure.js';

const WHITE = '#f3efe6', SHOE = '#f2f1ec', SOLE = '#cfcabf', EYE = '#2a201c';
const NAVY = '#00356b', COLLAR = '#f1efe9', TIE = '#1a2a4e', KNIT = '#1d2333', LEATHER = '#4b2f27', HEEL = '#35211b'; // the sweater outfit
const FAIR = '#efc6a4'; // your own student in it; other players keep a skin of their own
const SKINS = ['#f2cba8', '#e3b08a', '#c98d66', '#9a6342', '#f5d9c0', '#6e4630'];

// ---------------------------------------------------------------- the student (~1.74 m, real proportions: head 1/7.5)
// Low-poly on purpose: few sides, flat-shaded facets. Two outfits' worth of parts:
//   - the sweater (the student you start as): a navy sweater with YALE across the chest over a white collar and tie, a pleated
//     tartan skirt to the knee, knee socks and slim strap shoes, long straight hair parted in the middle. (On him: sweater and jeans.)
//   - Matthew Yu's turnaround sheet: boxy hoodie with the white block Y, hood down, kangaroo pocket (or a T-shirt), straight blue
//     jeans, chunky white sneakers, short dark hair or a ponytail.
export const POSE_BONES = ['hips', 'torso', 'head', 'uArmL', 'fArmL', 'uArmR', 'fArmR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'chest', 'neck', 'handL', 'handR'];
export const LEG = [0.41, 0.41], ARM = [0.28, 0.25];
export const HIPS_Y = 0.95, SPINE = 0.05, CHEST = 0.2; // bone offsets (IK walks this chain)
// Two builds over the same bones: Matthew's, for every him and for the hoodie and tee on anyone; and hers in the sweater: a young woman's, at the measured
// averages for her height, with shoulders a little narrower and rounder, hips closer and a longer neck. Arms and legs are as long in both, so a stride, a
// step and a grip fit either. shoulder: aside and up from the chest's pivot; hip: aside; fist: a hand closed round a grip is this much thicker and shorter
// (his: a flat block with straight fingers; hers: the fingers are curled already)
export const HIS = { shoulder: [0.19, 0.21], hip: 0.095, neck: 1.44, head: 1.51, hair: -0.06, fist: [1.9, 0.68] }, HERS = { shoulder: [0.17, 0.183], hip: 0.089, neck: 1.42, head: 1.52, hair: -0.055, fist: [0.95, 0.63] };
const buildOf = L => L.sex === 'f' && L.top === 's' ? HERS : HIS;

// ---- looks (the customiser): sex m|f, top s(weater)|h(oodie)|t(ee), hair colour, clothing colour, as one 14-character string
// shared with net.js, the UI and the server (worker/index.js).
export const DEFAULT_LOOK = 'fs4f352300356b';
const LOOK_RE = /^[mf][sht][0-9a-f]{12}$/;
export function parseLook(s) {
  s = typeof s === 'string' ? s.trim().toLowerCase() : '';
  if (!LOOK_RE.test(s)) s = DEFAULT_LOOK;
  return { sex: s[0], top: s[1], hair: '#' + s.slice(2, 8), color: '#' + s.slice(8, 14), str: s };
}
export const storedLook = () => { try { return localStorage.getItem('triton.look'); } catch { return null; } };
const skinOf = (seed, L) => seed === 11 ? (L.sex === 'f' && L.top === 's' ? FAIR : '#dba67c') : SKINS[Math.floor(rng(seed)() * SKINS.length)];
const _c = new THREE.Color(), _w = new THREE.Color('#ffffff');
const lum = hex => { _c.set(hex); return 0.2126 * _c.r + 0.7152 * _c.g + 0.0722 * _c.b; }; // linear luminance
const tint = (hex, k) => '#' + _c.set(hex).lerp(_w, k).getHexString();

// The skeleton: the same bones in the same order for every look, so a look change only swaps the geometry (and, from one build to the other, where they rest).
const joints = b => { // name, parent, place
  const [sx, sy] = b.shoulder, y = HIPS_Y + SPINE + CHEST + sy;
  return [['root', null, 0, 0, 0], ['hips', 'root', 0, HIPS_Y, 0], ['torso', 'hips', 0, HIPS_Y + SPINE, 0], ['chest', 'torso', 0, HIPS_Y + SPINE + CHEST, 0],
    ['neck', 'chest', 0, b.neck, 0], ['head', 'neck', 0, b.head, 0], ['hoodUp', 'head', 0, b.head, 0], ['hoodDown', 'chest', 0, 1.43, -0.07],
    ...[[1, 'L'], [-1, 'R']].flatMap(([s, k]) => [['uArm' + k, 'chest', sx * s, y, 0], ['fArm' + k, 'uArm' + k, sx * s, y - ARM[0], 0], ['hand' + k, 'fArm' + k, sx * s, y - ARM[0] - ARM[1], 0],
      ['thigh' + k, 'hips', b.hip * s, 0.9, 0], ['shin' + k, 'thigh' + k, b.hip * s, 0.9 - LEG[0], 0], ['foot' + k, 'shin' + k, b.hip * s, 0.9 - LEG[0] - LEG[1], 0]]),
    ['pony', 'head', 0, 1.68, -0.09], // the ponytail: tucked away (scaled to nothing) under a raised hood
    ['hair', 'chest', 0, b.neck, b.hair], // long hair's lengths, and the skirt in four quarters: cloth() swings them
    ...[['FL', 1], ['FR', -1], ['BL', 1], ['BR', -1]].map(([k, s]) => ['skirt' + k, 'hips', b.hip * s, 0.9, 0])];
};
function studentBones(b) {
  const R = new Rig(true), B = {}; for (const [n, p, x, y, z] of joints(b)) B[n] = R.bone(n, p && B[p], x, y, z);
  return { R, B };
}

// ---- the sweater outfit. Cloth is tubes through outlines [y, half width, half depth, middle z], so a sweater bends with the spine
// and a sleeve with the elbow instead of opening at the joint.
const NS = 10; // sides of the sweater
// One sweater, two cuts: his hangs straight, hers follows the waist and ends above the hips. rows: its outline, hem to neck. V: the heights of the neck's opening from its
// point up, and the ring its width is drawn for; cols: how finely the patches on it are cut (V, rib, tie, word). The shirt: `band` round the neck, `point` of the collar,
// the tie and its knot. word: half its width in facets, its heights. sleeve: [y, radius] from the cuff up, the arm's middle, how its top leans in, the elbow's bend
const CUT = {
  his: { rows: [[0.93, 0.172, 0.114, 0], [0.98, 0.176, 0.117, 0], [1.075, 0.174, 0.113, 0], [1.17, 0.178, 0.115, 0], [1.27, 0.188, 0.121, 0.004], [1.345, 0.193, 0.119, 0.002], [1.405, 0.17, 0.1, 0], [1.442, 0.098, 0.078, 0], [1.464, 0.066, 0.063, 0.002]],
    V: [1.338, 1.372, 1.405, 1.442, 1.464], ring: 0.17, cols: [9, 9, 9, 9], band: [[1.452, 0.062, 0.062, 0], [1.492, 0.055, 0.056, 0.002]], point: [[0.06, 1.492, -0.014], [0.052, 1.497, 0.034], [0.011, 1.473, 0.07], [0.047, 1.42, 0.112], [0.085, 1.446, 0.056]],
    tie: [1.35, 1.372, 1.405, 1.436], tieW: 0.075, knot: [0.024, 0.026, 0.016, 1.452, 0.07 * 1.07], word: [1.12, 1.212, 1.27, 1.316],
    x: HIS.shoulder[0], girth: 1.06, sleeve: [[0.905, 0.046], [0.95, 0.05], [1.05, 0.055], [1.13, 0.058], [1.2, 0.06], [1.3, 0.064], [1.36, 0.064], [1.398, 0.052], [1.42, 0.03]], lean: [0.02, 1.28, 1.42], bend: [1.08, 1.18], cuff: [[0.888, 0.046], [0.93, 0.0505]], shirt: [[0.876, 0.041], [0.892, 0.042]] },
  hers: { rows: [[0.985, 0.1555, 0.1165, 0], [1.02, 0.147, 0.1105, 0.001], [1.07, 0.1375, 0.1025, 0.003], [1.13, 0.1375, 0.1035, 0.005], [1.2, 0.147, 0.1135, 0.009], [1.265, 0.159, 0.1235, 0.013], [1.33, 0.164, 0.1175, 0.009], [1.413, 0.1715, 0.093, 0.001], [1.4335, 0.152, 0.0845, -0.002], [1.449, 0.119, 0.0735, -0.003], [1.4625, 0.062, 0.0585, 0]],
    V: [1.33, 1.413, 1.4335, 1.449, 1.4625], ring: 0.16, cols: [6, 4, 4, 6], band: [[1.4475, 0.062, 0.063, 0.002], [1.4795, 0.0522, 0.0548, 0]], point: [[0.0494, 1.4835, 0.0338], [0.0098, 1.4635, 0.0704], [0.0451, 1.4022, 0.1052], [0.0979, 1.4416, 0.0638], [0.0577, 1.4785, -0.0192]],
    tie: [1.339, 1.413, 1.4335, 1.449], tieW: 0.105, knot: [0.0225, 0.023, 0.0145, 1.4532, 0.0665], word: [0.98, 1.202, 1.254, 1.296],
    x: HERS.shoulder[0], girth: 1, sleeve: [[0.875, 0.0355], [1.02, 0.0442], [1.1, 0.0463], [1.2, 0.0502], [1.29, 0.0522], [1.37, 0.0497], [1.4095, 0.0405], [1.4325, 0.016]], lean: [0.025, 1.36, 1.43], bend: [1.05, 1.15], cuff: [[0.862, 0.0365], [0.904, 0.04]], shirt: [[0.851, 0.0318], [0.866, 0.0333]] },
};
const ringAt = (rows, y) => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.map((q, j) => lerp(q, b[j], t)); };
// a point on the sweater's own facets, `off` out from them; u: turns from the front in facets (0 = the front edge, + to the left)
const onCloth = (rows, y, u, off) => {
  const [, rx, rz, cz] = ringAt(rows, y), i = Math.floor(u), t = u - i, P = k => { const a = k / NS * 2 * PI; return [Math.sin(a) * (rx + off), Math.cos(a) * (rz + off) + cz]; }, a = P(i), b = P(i + 1);
  return [lerp(a[0], b[0], t), y, lerp(a[1], b[1], t)];
};
// how the cloth faces there, for a sweater shaded round: as its outline's corners do, eased between them
const facing = (rows, y, u) => {
  let j = 0; while (j < rows.length - 2 && y > rows[j + 1][0]) j++; const i = Math.floor(u), t = u - i, w = clamp((y - rows[j][0]) / (rows[j + 1][0] - rows[j][0]), 0, 1);
  const at = (j, i) => { const a = i / NS * 2 * PI, s = Math.sin(a), c = Math.cos(a), [, rx, rz] = rows[j], p = rows[Math.max(j - 1, 0)], q = rows[Math.min(j + 1, rows.length - 1)], d = k => (q[k] - p[k]) / (q[0] - p[0]); return v(rz * s, -(rz * d(1) * s * s + rx * (d(2) * c + d(3)) * c), rx * c).normalize(); };
  return at(j, i).lerp(at(j, i + 1), t).lerp(at(j + 1, i).lerp(at(j + 1, i + 1), t), w).normalize();
};
const faced = (g, N) => { g.setAttribute('normal', new THREE.Float32BufferAttribute(N.flatMap(n => n.toArray()), 3)); return g; };
// a patch lying on the facets between two edges, u0(y) and u1(y), through the heights `ys` (bottom up); uv: across, up
const patch = (rows, ys, u0, u1, off, n = 9, round = false) => {
  const P = [], UV = [], I = [], F = [];
  ys.forEach((y, j) => { const a = u0(y), b = u1(y), cuts = [...Array(n - 1).keys()].map(i => lerp(a, b, i / (n - 2))); // (cuts at even steps, moved onto the facets' edges nearby)
    for (let k = Math.ceil(a); k <= b; k++) { let q = 1; for (let i = 1; i < n - 2; i++) if (Math.abs(cuts[i] - k) < Math.abs(cuts[q] - k)) q = i; cuts[q] = k; }
    cuts.forEach(u => { P.push(...onCloth(rows, y, u, off)); if (round) F.push(facing(rows, y, u).multiplyScalar(b < a ? -1 : 1)); UV.push(b > a ? (u - a) / (b - a) : 0.5, j / (ys.length - 1)); }); });
  const m = n - 1; for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i, c = a + m; I.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); if (round) faced(g, F); else g.computeVertexNormals();
  return g;
};
const flat = pts => { const g = new THREE.BufferGeometry(), I = []; for (let i = 1; i < pts.length - 1; i++) I.push(0, i, i + 1); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pts.length * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g; };

// a part shaded round, by its outline's own normals, instead of in facets: skin, hair, wool
const soft = (R, g, ...rest) => { R.flat = false; R.add(g.toNonIndexed(), ...rest); R.flat = true; R.parts.at(-1).round = true; };
// one shade for each four-sided facet: its two triangles, never quite in one plane, would else fall on either side of the light's edge and look torn
const even = g => { if (g.round) return; const N = g.attributes.normal, a = v(), b = v(); for (let i = 0; i + 5 < N.count; i += 6) { a.fromBufferAttribute(N, i); b.fromBufferAttribute(N, i + 3); if (a.dot(b) > 0.4) { a.add(b).normalize(); for (let k = 0; k < 6; k++) N.setXYZ(i + k, a.x, a.y, a.z); } } };

function sweater(R, B, L, fem) {
  const C = fem ? CUT.hers : CUT.his, { rows, V, ring } = C, dark = lum(L.color) < 0.012, RIB = L.color === NAVY ? '#002a58' : dark ? tint(L.color, 0.06) : shade(L.color, 0.72), PRINT = lum(L.color) > 0.55 ? '#005a9c' : WHITE;
  const body = (x, y) => { const c = smooth(1.06, 1.17, y); return [[B.chest, c], [B.torso, 1 - c]]; }, rings = rs => rs.map(([y, rx, rz, cz]) => oval(NS, y, rx, rz, cz));
  const wool = (g, ...rest) => fem ? soft(R, g, ...rest) : R.add(g, ...rest), hull = tube(rings(rows)); if (fem) faced(hull, rows.flatMap(([y]) => Array.from({ length: NS + 1 }, (_, i) => facing(rows, y, i)))); wool(hull, body, L.color);
  { const a = rows[0], b = rows[1], y1 = lerp(a[0], b[0], 0.86); wool(tube(rings([[a[0] - 0.004, a[1] - 0.001, a[2] - 0.001, a[3]], [a[0], a[1] + 0.004, a[2] + 0.004, a[3]], [y1, ringAt(rows, y1)[1] + 0.004, ringAt(rows, y1)[2] + 0.004, a[3]]])), body, RIB); } // the ribbed hem
  // the neck: a V with its ribbed edge, the shirt and the tie in it, and the collar's two points over the wool
  const V0 = V[0], V1 = V[4], wide = y => ring / ringAt(rows, y)[1], edge = y => 0.42 * Math.pow(clamp((y - V0) / (V1 - V0), 0, 1), 0.8) * wide(y), tie = y => C.tieW * (1 - 3 * (y - C.tie[0])) * wide(y);
  wool(patch(rows, V, y => -edge(y), edge, 0.002, C.cols[0], fem), B.chest, COLLAR);
  for (const s of [1, -1]) wool(patch(rows, [V0 - 0.014, ...V], y => s * edge(y), y => s * (edge(y) + 0.085 * wide(y) * (fem ? clamp((y - V0 + 0.014) / 0.014, 0.03, 1) : 1)), 0.0035, C.cols[1], fem), B.chest, RIB);
  wool(patch(rows, C.tie, y => -tie(y), tie, 0.005, C.cols[2], fem), B.chest, TIE);
  { const [a, b, c, y, z] = C.knot; R.add(T(new THREE.BoxGeometry(a, b, c), 0, y, z, 1, 1, 1, -0.5), B.chest, TIE); }
  R.add(tube(C.band.map(([y, rx, rz, cz]) => oval(8, y, rx, rz, cz))), B.chest, COLLAR);
  for (const s of [1, -1]) R.add(flat(C.point.map(([x, y, z]) => [x * s, y, z])), B.chest, COLLAR);
  wool(decal(patch(rows, C.word.slice(1), () => -C.word[0], () => C.word[0], 0.0035, C.cols[3], fem), 'YALE'), B.chest, PRINT, L.color); // YALE across the chest
  // sleeves, ribbed cuffs, a line of shirt
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const x = C.x * s, U = B['uArm' + k], A = B['fArm' + k], [e0, e1] = C.bend, [by, l0, l1] = C.lean, arm = (_, y) => { const q = smooth(e0, e1, y); return [[U, q], [A, 1 - q]]; }, cloth = (rs, lid) => tube(rs.map(([y, r]) => oval(7, y, r * C.girth, r * C.girth, 0, x - by * s * smooth(l0, l1, y))), { top: lid });
    wool(cloth(C.sleeve, true), arm, L.color); wool(cloth(C.cuff), A, RIB); wool(cloth(C.shirt), A, COLLAR);
  }
}

// The skirt: 24 knife pleats, tartan, from under the sweater's hem to the top of the knee. Each quarter hangs from its own bone (cloth()).
// Below it: legs, dark shorts, knee socks and shoes.
const PLEATS = 24, SKIRT = [[0.535, 0.2135, 0.186, 1], [0.67, 0.208, 0.1775, 0.82], [0.8, 0.2, 0.1625, 0.55], [0.905, 0.1855, 0.1385, 0.24], [1, 0.1425, 0.1055, 0]];
// Her shoes: slim Mary Janes. One shell from the heel to an almond toe, cut low enough to show the sock, its lowest facets the thin sole; a small heel, a strap and its
// button. Rows from the heel forward: z, half width, underside, top, how far the middle swings aside, how high its side stands. The sock runs on into them: y, z, tilt in degrees, half width, half depth
const LAST = [[-0.0634, 0.0151, 0.024, 0.0492, 0, 0.0396], [-0.0532, 0.026, 0.021, 0.0674, 0, 0.0503], [-0.0227, 0.029, 0.02, 0.0589, 0, 0.0449], [0.0204, 0.0272, 0.018, 0.0514, 0, 0.0391], [0.0634, 0.0351, 0.009, 0.0481, 0.0006, 0.0358], [0.0895, 0.0406, 0.004, 0.0492, 0.0012, 0.0364], [0.0964, 0.0417, 0.003, 0.0605, 0.0012, 0.0375], [0.1281, 0.0417, 0.002, 0.0487, 0.0006, 0.031], [0.1587, 0.0333, 0.004, 0.0364, -0.0024, 0.0241], [0.1814, 0.0199, 0.007, 0.0268, -0.0054, 0.0193], [0.1927, 0.0073, 0.01, 0.0193, -0.0064, 0.0161]];
const SOCK = [[0.037, 0.0998, 84, 0.035, 0.0161], [0.053, 0.0551, 72, 0.0323, 0.0286], [0.064, 0.0078, 38, 0.0323, 0.0536], [0.086, -0.004, 14, 0.0321, 0.0439], [0.118, -0.004, 0, 0.0331, 0.0379], [0.225, -0.012, 0, 0.0463, 0.0508], [0.295, -0.017, 0, 0.0565, 0.0615], [0.355, -0.016, 0, 0.0585, 0.063], [0.425, -0.006, 0, 0.054, 0.0579]];
const tilted = (n, x, [y, z, deg, rx, rz], off = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI, a = deg * PI / 180, f = Math.cos(t) * (rz + off); return [x + Math.sin(t) * (rx + off), y + Math.sin(a) * f, z + Math.cos(a) * f]; });
function skirt(R, B, skin) {
  const loops = SKIRT.map(([y, rx, rz, d]) => Array.from({ length: PLEATS * 2 }, (_, i) => { const a = (i >> 1) + (i & 1 ? 0.74 : 0), k = i & 1 ? 1 - 0.1 * d : 1, t = a / PLEATS * 2 * PI; return [Math.sin(t) * rx * k, y, Math.cos(t) * rz * k]; }));
  const hang = (x, y, z) => { // near the waist it belongs to the hips; lower down to the quarter it hangs in
    const a = Math.atan2(x, z), l = smooth(-0.62, 0.62, Math.sin(a)), f = smooth(-0.75, 0.75, Math.cos(a)), k = 1 - smooth(0.85, 0.975, y);
    return [[B.hips, 1 - k], [B.skirtFL, k * l * f], [B.skirtFR, k * (1 - l) * f], [B.skirtBL, k * l * (1 - f)], [B.skirtBR, k * (1 - l) * (1 - f)]];
  };
  R.add(tube(loops, { uv: (i, j) => [((i >> 1) + (i & 1 ? 0.8 : 0)) / 2, SKIRT[j][0] / 0.112] }), hang, '#ffffff', 2, (x, y, z, f) => (f >> 1) % (PLEATS * 2) & 1 ? 0.62 : 1); // the folds' insides are darker
  R.add(tube([oval(8, 0.815, 0.151, 0.106), oval(8, 0.965, 0.136, 0.097)]), B.hips, KNIT);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const x = HERS.hip * s, th = B['thigh' + k], sh = B['shin' + k], ft = B['foot' + k], leg = (_, y) => { const q = smooth(0.44, 0.54, y); return [[th, q], [sh, 1 - q]]; };
    const limb = rows => tube(rows.map(([y, a, b, z]) => oval(8, y, a, b, z, x)));
    R.add(limb([[0.62, 0.0835, 0.0865, 0], [0.8, 0.0875, 0.091, 0], [0.88, 0.06, 0.068, 0]]), th, KNIT); // shorts
    soft(R, limb([[0.4, 0.0525, 0.056, -0.006], [0.45, 0.0532, 0.0562, -0.003], [0.5, 0.0565, 0.0602, 0.003], [0.565, 0.0655, 0.0685, 0.002], [0.65, 0.0812, 0.0842, 0]]), leg, skin);
    soft(R, tube(SOCK.map(r => tilted(8, x, r))), (_, y, z) => { const q = smooth(0.06, 0.12, y - 0.35 * z); return [[sh, q], [ft, 1 - q]]; }, KNIT);
    R.add(limb([[0.399, 0.0588, 0.063, -0.0095], [0.431, 0.0573, 0.0612, -0.006]]), sh, '#28304a'); // the sock's turned top
    R.add(tube(LAST.map(([z, w, y0, y1, c, ys]) => [[0.7, y0], [1, y0 + 0.006], [0.96, ys], [0.5, y1], [-0.5, y1], [-0.96, ys], [-1, y0 + 0.006], [-0.7, y0]].map(([k, y]) => [x + (k * w + c) * s, y, z])), { bottom: true, top: true }), ft, LEATHER, 0, (_, y, z, f) => f < (LAST.length - 1) * 16 && [0, 6, 7].includes((f >> 1) % 8) ? 0.62 : 1);
    R.add(tube([[0, 0.9], [0.024, 1]].map(([y, q]) => [[0.0235, -0.0135], [0.0272, -0.0385], [0.0151, -0.0613], [-0.0151, -0.0613], [-0.0272, -0.0385], [-0.0235, -0.0135]].map(([a, z]) => [x + a * q, y, -0.036 + (z + 0.036) * q])), { bottom: true }), ft, HEEL);
    R.add(tube([tilted(8, x, [0.0575, 0.0343, 58, 0.0321, 0.0397], 0.0012), tilted(8, x, [0.0553, 0.0473, 64, 0.0321, 0.0314], 0.0012)]), ft, LEATHER, 0, () => 0.86);
    R.add(flat([0, 1, 2, 3, 4, 5].map(i => { const t = i / 6 * 2 * PI; return [x + (0.0343 - 0.25 * 0.0048 * Math.sin(t)) * s, 0.067 + 0.0048 * Math.sin(t), 0.0428 + 0.0048 * Math.cos(t)]; })), ft, '#b89a63');
  }
}

// Long straight hair, parted in the middle: a shell round the head, open at the face, that falls behind the shoulders in a narrowing curtain to the middle of the
// back; on her right a lock comes forward over the shoulder. Rows: height, half width, half depth, middle z, half opening angle from the back in degrees,
// thickness, how much higher the sides end than the middle.
const LOCKS = [[1.115, 0.0651, 0.05, -0.0736, 46, 0.006, 0.045], [1.175, 0.0903, 0.073, -0.0544, 48, 0.012, 0.026], [1.25, 0.1019, 0.08, -0.051, 51, 0.016, 0.008], [1.33, 0.105, 0.078, -0.054, 53, 0.018, 0], [1.405, 0.0942, 0.082, -0.0457, 66, 0.019, 0], [1.485, 0.0815, 0.086, -0.021, 99, 0.017, 0], [1.54, 0.0845, 0.099, -0.0146, 113, 0.016, 0], [1.59, 0.0893, 0.1055, -0.0175, 122, 0.015, 0],
  [1.635, 0.0918, 0.1118, -0.012, 136, 0.015, 0], [1.675, 0.0875, 0.1075, -0.0098, 158, 0.014, 0], [1.708, 0.0755, 0.0915, -0.009, 176, 0.013, 0], [1.734, 0.0535, 0.0655, -0.008, 179, 0.01, 0], [1.7515, 0.003, 0.003, -0.006, 179, 0.003, 0]];
function longHair(R, B, hair) {
  const n = 12, m = 2, fall = (x, y) => { const h = smooth(1.4, 1.53, y), s = 0.85 * (1 - smooth(1.17, 1.42, y)); return [[B.head, h], [B.chest, (1 - h) * (1 - s)], [B.hair, (1 - h) * s]]; };
  const loops = LOCKS.map(([y, rx, rz, cz, deg, th, up], j) => {
    const o = deg * PI / 180, out = [], at = (a, r) => [-Math.sin(a) * (rx - r), y + up * (a / o) ** 2, cz - Math.cos(a) * (rz - r)];
    for (let i = 0; i <= n; i++) { const p = at(lerp(o, -o, i / n), 0); if (!j) p[1] += [0.012, -0.012, 0.022, -0.006, 0.018, -0.024, 0.01, -0.016, 0.02, -0.004, 0.024, -0.014, 0.012][i]; out.push(p); } // the ends: soft uneven points
    for (let i = m; i >= 0; i--) out.push(at(lerp(o, -o, i / m), th));
    return out;
  });
  const strand = (x, y, z, f) => 1 - 0.13 * ((Math.floor(f / 2) % (n + m + 2)) * 7 % 3 === 1) - 0.05 * (y < 1.3); // strands: every few facets a shade darker
  soft(R, tube(loops, { bottom: true }), fall, hair, 0, strand);
  const lock = (rows, k) => tube(rows.map(([x, y, z, a, b]) => Array.from({ length: k }, (_, i) => { const t = i / k * 2 * PI; return [x + Math.sin(t) * a, y + (y > 1.64 ? Math.cos(t) * 0.007 : 0), z + Math.cos(t) * b]; })), { bottom: true, top: true });
  // the parting's two sweeps, from the crown down past the temples: they frame the face
  const along = (x, y) => { const h = smooth(1.42, 1.53, y); return [[B.head, h], [B.chest, 1 - h]]; }, sweep = [[0.0835, 1.525, 0.0185, 0.0122, 0.0195], [0.0827, 1.57, 0.0315, 0.0135, 0.0245], [0.0812, 1.612, 0.0435, 0.0145, 0.0265], [0.0728, 1.656, 0.0662, 0.0182, 0.0245], [0.0438, 1.692, 0.0732, 0.026, 0.0195], [0.007, 1.711, 0.0595, 0.026, 0.019]];
  for (const s of [1, -1]) soft(R, lock([...(s > 0 ? [[0.0966, 1.385, -0.0508, 0.002, 0.004], [0.0815, 1.455, -0.012, 0.0095, 0.015]] : [[0.0808, 1.478, 0.0275, 0.006, 0.01]]), ...sweep].map(([x, ...r]) => [x * s, ...r]), 5), along, hair, 0, (x, y, z, f) => (f >> 1) % 5 === 1 ? 0.9 : 1);
  // the lock over her right shoulder
  soft(R, lock([[-0.106, 1.19, 0.1135, 0.004, 0.003], [-0.111, 1.25, 0.1165, 0.0125, 0.008], [-0.1095, 1.315, 0.1125, 0.019, 0.012], [-0.1035, 1.385, 0.0945, 0.022, 0.016], [-0.0955, 1.44, 0.0655, 0.021, 0.021], [-0.0845, 1.48, 0.0325, 0.0175, 0.024], [-0.0825, 1.55, 0.0225, 0.008, 0.014]], 6),
    along, hair, 0, (x, y, z, f) => (f >> 1) % 6 % 4 === 1 ? 0.88 : 1);
}

// The face: eight outlines from the chin to the hairline, each y and then four points [x, z] from the middle out (mirrored), and how much the outer three rise (the jaw).
// Eyes, brows and mouth are cut to shape and lie on it.
const FACE = [[1.5225, 0.009, 0.0665, 0.0205, 0.0575, 0.034, 0.039, 0.045, 0.01, 0.0025, 0.0115, 0.02], [1.532, 0.011, 0.0835, 0.0245, 0.073, 0.0405, 0.0455, 0.053, 0.004, 0.003, 0.013, 0.0225], [1.556, 0.0135, 0.0885, 0.036, 0.0745, 0.0545, 0.037, 0.0605, -0.008, 0, 0.003, 0.009], [1.583, 0.0145, 0.0905, 0.0445, 0.076, 0.0655, 0.033, 0.066, -0.018],
  [1.613, 0.014, 0.0895, 0.0495, 0.0745, 0.072, 0.0285, 0.0725, -0.024], [1.645, 0.0155, 0.0915, 0.0498, 0.076, 0.072, 0.0275, 0.0735, -0.03], [1.682, 0.0165, 0.0865, 0.0425, 0.069, 0.064, 0.0245, 0.0665, -0.03], [1.707, 0.014, 0.0605, 0.034, 0.048, 0.05, 0.02, 0.052, -0.028]];
const onFace = (x, y, off) => {
  let j = 0; while (j < FACE.length - 2 && y > FACE[j + 1][0]) j++; const at = r => { const a = Math.abs(x); return a <= r[1] ? r[2] : lerp(r[2], r[4], (a - r[1]) / (r[3] - r[1])); };
  return [x, y, lerp(at(FACE[j]), at(FACE[j + 1]), (y - FACE[j][0]) / (FACE[j + 1][0] - FACE[j][0])) + off];
};
function face(R, B, skin, hair) {
  soft(R, tube([[1.395, 0.054, 0.056, -0.004], [1.45, 0.048, 0.0507, -0.001], [1.5, 0.0465, 0.05, 0.002], [1.545, 0.0485, 0.0525, 0.006]].map(([y, a, b, z]) => oval(8, y, a, b, z))), (x, y) => { const c = 1 - smooth(1.39, 1.44, y), h = smooth(1.485, 1.545, y); return [[B.chest, c], [B.head, h], [B.neck, 1 - c - h]]; }, skin);
  soft(R, tube(FACE.map(([y, ...p]) => { const half = [0, 1, 2, 3].map(i => [p[i * 2], y + (i && p[7 + i] || 0), p[i * 2 + 1]]); return [...half, ...half.map(([x, y, z]) => [-x, y, z]).reverse()]; }), { bottom: true, top: true }), B.head, skin);
  { const t = [0, 1.617, 0.0895], n = [0, 1.5895, 0.1035], b = [0, 1.5815, 0.0915], w = 0.0098; for (const s of [1, -1]) { const e = [w * s, 1.5835, 0.0895]; R.add(flat([t, n, e]), B.head, shade(skin, 0.95)); R.add(flat([b, n, e]), B.head, shade(skin, 0.93)); } } // the nose
  const cut = (pts, off, col) => R.add(flat(pts.map(([x, y]) => onFace(x, y, off))), B.head, col), round = (x, y, rx, ry, n) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n * 2 * PI; return [x + Math.sin(t) * rx, y + Math.cos(t) * ry]; });
  for (const s of [1, -1]) {
    const X = 0.0325, Y = 1.6145, at = l => l.map(([x, y]) => [(X + x) * s, Y + y]), band = (up, low, off, col) => { for (let i = 0; i < up.length - 1; i++) cut(at([up[i], up[i + 1], low[i + 1], low[i]]), off, col); };
    cut(at([[-0.0135, -0.0012], [-0.006, 0.0072], [0.004, 0.0082], [0.0135, 0.0022], [0.0065, -0.0062], [-0.004, -0.0066]]), 0.0012, '#f0e6dd'); // the white, the iris, the pupil and its glint, the lashes over them
    cut(round((X + 0.0005) * s, Y + 0.0006, 0.0072, 0.0076, 7), 0.0019, '#3f7096'); cut(round((X + 0.0005) * s, Y + 0.0006, 0.0034, 0.0038, 6), 0.0026, '#1c2430');
    cut([[0.0012, 0.0022], [0.0034, 0.0022], [0.0034, 0.0046], [0.0012, 0.0046]].map(([x, y]) => [X * s + x, Y + y]), 0.0033, '#f6f1ea');
    band([[-0.0145, -0.0002], [-0.0065, 0.0092], [0.0045, 0.0106], [0.0172, 0.0056]], [[-0.013, -0.0014], [-0.006, 0.0064], [0.004, 0.0074], [0.0132, 0.0018]], 0.004, '#231a19');
    band([[-0.014, 0.0275], [0.0015, 0.0315], [0.0168, 0.0265]], [[-0.0135, 0.0235], [0.002, 0.028], [0.0165, 0.0252]], 0.0015, shade(hair, 0.9));
  }
  const M = 1.5605; cut([[0, -0.0004], [0.0165, 0.0012], [0.0052, 0.0056], [0, 0.0042], [-0.0052, 0.0056], [-0.0165, 0.0012]].map(([x, y]) => [x, M + y]), 0.0018, '#b5625d');
  cut([[0, -0.0004], [-0.0165, 0.0012], [-0.0085, -0.0056], [0, -0.0072], [0.0085, -0.0056], [0.0165, 0.0012]].map(([x, y]) => [x, M + y]), 0.0018, '#c5746c');
}

// her hands, at rest: the palm running into three fingers held together, the first finger a little apart, the thumb
function hands(R, B, skin) {
  for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
    const x = HERS.shoulder[0] * s, hd = B['hand' + n], P = (a, y, z) => v(x - a * s, y, z); // a: toward the palm
    soft(R, tube([[0.711, 0.048, -0.0034, 0.0076, 0.0174], [0.7305, 0.024, -0.0017, 0.0118, 0.0255], [0.7705, 0.0022, 0.0011, 0.0155, 0.0336], [0.8258, 0, 0.0011, 0.0166, 0.0309], [0.862, 0, 0, 0.0186, 0.026]].map(([y, a, z, rx, rz]) => oval(6, y, rx, rz, z, x - a * s)), { bottom: true }), hd, skin);
    R.add(seg(P(0.0022, 0.775, 0.0252), P(0.0409, 0.7106, 0.0267), 0.0114, 0.0067, 4), hd, skin); R.add(seg(P(0.0022, 0.8326, 0.0218), P(0.0213, 0.766, 0.0454), 0.0128, 0.0074, 4), hd, skin);
  }
}

// The merged geometry of one student for a look, skinned to `bones` (studentBones order).
function studentGeom(bones, B, skin, L) {
  const R = new Rig(true); R.bones = bones;
  const fem = L.sex === 'f', tee = L.top === 't', knit = L.top === 's', hair = L.hair;
  if (knit) sweater(R, B, L, fem);
  if (knit && fem) { skirt(R, B, skin); longHair(R, B, hair); face(R, B, skin, hair); hands(R, B, skin); R.parts.forEach(even); return R.geometry(); }
  const C = THREE.CylinderGeometry, S = THREE.SphereGeometry, X = THREE.BoxGeometry;
  // the cloth's two-tone: a darker shade for hems, cuffs and the pocket, a lighter one for the pocket's lip
  const dflt = L.color === '#00356b', dark = lum(L.color) < 0.012;
  const HOODIE = L.color, HOODIE_DK = dflt ? '#002854' : dark ? tint(L.color, 0.05) : shade(L.color, 0.6), HOODIE_LT = dflt ? '#063c78' : tint(L.color, dark ? 0.12 : 0.1);
  const PRINT = lum(L.color) > 0.55 ? '#005a9c' : WHITE; // the block Y: white, or blue on a pale top (brighter than Yale blue: the glow of a white shirt in the sun washes that to brown)
  const DENIM = '#33568a', DENIM_DK = '#284673', LIP = shade(skin, 0.82);
  const ZK = tee ? 0.6 : 0.64; // top depth / width
  // the top's radius by height: the boxy hoodie; a tee sits closer; hers tapers a little to the waist and is narrower at the shoulder
  const w = tee ? 0.93 : 1, k0 = w * (fem ? 0.96 : 1), k1 = w * (fem ? 0.9 : 1), k2 = w * (fem ? 0.92 : 1);
  const rH = y => (y < 1.2 ? 0.176 + 0.006 * (y - 0.92) / 0.28 : 0.182 + 0.012 * Math.min(1, (y - 1.2) / 0.16))
    * (y < 1.2 ? lerp(k0, k1, clamp((y - 0.95) / 0.25, 0, 1)) : lerp(k1, k2, Math.min(1, (y - 1.2) / 0.16)));
  const lw = fem ? 0.94 : 1, aw = fem ? 0.9 : 1; // leg and arm girth

  // jeans seat + waist (hips)
  R.add(T(new C(fem && !tee ? 0.142 : 0.158, 0.148, 0.16, 8), 0, 0.905, 0, 1, 1, 0.7), B.hips, DENIM); // (her hoodie is cut closer: the jeans' top edge stays under it)
  R.add(T(new C(0.12, 0.09, 0.06, 8), 0, 0.82, 0.0, 1, 1, 0.75), B.hips, DENIM_DK); // crotch
  if (!knit) {
    // top: lower body (spine), upper body + shoulder slope (chest), hem; the hoodie's kangaroo pocket
    R.add(T(new C(rH(1.2), rH(0.95), 0.27, 8), 0, 1.075, 0, 1, 1, ZK), B.torso, HOODIE);
    R.add(T(new C(rH(0.95) - 0.004, rH(0.95) - 0.006, 0.055, 8), 0, 0.925, 0, 1, 1, ZK + 0.01), B.torso, HOODIE_DK);
    if (!tee) {
      R.add(T(new X(0.24 * k0, 0.11, 0.012), 0, 1.03, rH(1.03) * ZK + 0.001, 1, 1, 1, -0.04), B.torso, HOODIE_DK);
      R.add(T(new X(0.2 * k0, 0.012, 0.014), 0, 1.088, rH(1.09) * ZK + 0.003, 1, 1, 1, -0.04), B.torso, HOODIE_LT);
    }
    R.add(T(new C(rH(1.36), rH(1.2), 0.18, 8), 0, 1.28, 0, 1, 1, ZK), B.chest, HOODIE);
    R.add(T(new C(tee ? 0.074 : 0.09, rH(1.36), 0.09, 8), 0, 1.405, 0, 1, 1, ZK + 0.04), B.chest, HOODIE);
    // the block Y: a curved decal on the chest, alpha-tested
    { const y = 1.265, rr = rH(y) + 0.006; R.add(decal(T(new C(rr, rr, 0.2, 8, 1, true, -0.55, 1.1), 0, y, 0, 1, 1, ZK), 'Y'), B.chest, PRINT, HOODIE); }
    if (tee) { // crew neck: a ribbed ring round the base of the neck
      R.add(T(new THREE.TorusGeometry(0.064, 0.015, 4, 8).rotateX(PI / 2), 0, 1.452, 0.004, 1, 1, 0.92, 0.12), B.chest, HOODIE_DK);
    } else {
      // hood, down: a thick collar roll and the flap lying on the upper back
      R.add(T(new THREE.TorusGeometry(0.1, 0.05, 5, 8, PI * 1.2).rotateX(-PI / 2).rotateY(-0.1 * PI), 0, 1.44, 0.0, 1, 1.1, 0.95), B.hoodDown, HOODIE);
      R.add(T(new S(0.13, 7, 5), 0, 1.36, -0.13, 1.05, 0.75, 0.42), B.hoodDown, HOODIE_DK);
      R.add(T(new S(0.115, 7, 5), 0, 1.365, -0.125, 0.98, 0.7, 0.4), B.hoodDown, HOODIE);
      // hood, up (only when toggled)
      R.add(T(new S(0.13, 10, 8, PI / 2 + 0.95, 2 * PI - 1.9, 0, 0.72 * PI), 0, 1.63, -0.01, 1, 1.08, 1.05), B.hoodUp, HOODIE);
    }
  }
  // neck, head (skull + jaw + nose + ears), face, hair
  R.add(T(new C(0.046, 0.052, 0.11, 6), 0, 1.485, 0.0), B.neck, skin);
  R.add(T(new S(0.098, 8, 6), 0, 1.625, 0.0, 0.9, 1.06, 1.0), B.head, skin);
  R.add(T(new C(0.078, 0.046, 0.085, 6), 0, 1.55, 0.016, 1, 1, 1.05), B.head, skin);
  R.add(T(new THREE.ConeGeometry(0.016, 0.04, 4).rotateX(PI / 2 + 0.35), 0, 1.6, 0.098), B.head, shade(skin, 0.95));
  for (const s of [1, -1]) {
    R.add(T(new S(0.022, 5, 4), 0.088 * s, 1.61, -0.005, 0.5, 1, 0.8), B.head, shade(skin, 0.93));
    R.add(T(new X(0.022, 0.012, 0.01), 0.034 * s, 1.622, 0.088), B.head, EYE);          // eyes
    if (fem) {
      R.add(T(new X(0.03, 0.006, 0.012), 0.035 * s, 1.647, 0.09, 1, 1, 1, 0, 0, -0.1 * s), B.head, hair); // finer brows
      R.add(T(new X(0.018, 0.1, 0.056), 0.094 * s, 1.607, 0.014, 1, 1, 1, 0, 0, 0.06 * s), B.head, hair);   // side locks to the jaw, over the ears
    } else {
      R.add(T(new X(0.032, 0.008, 0.012), 0.035 * s, 1.648, 0.09, 1, 1, 1, 0, 0, -0.1 * s), B.head, hair); // brows, a touch raised inside: friendly
      R.add(T(new X(0.01, 0.035, 0.022), 0.085 * s, 1.625, 0.018), B.head, hair);        // sideburns
    }
  }
  R.add(T(new X(0.03, 0.006, 0.01), 0, 1.565, 0.086), B.head, LIP);
  R.add(T(new S(0.106, 8, 5, 0, 2 * PI, 0, 0.5 * PI).rotateX(-0.55), 0, 1.632, -0.012, 0.95, 1.05, 1.06), B.head, hair); // cap, hairline up off the brow
  if (fem) {
    R.add(T(new S(0.103, 7, 5, PI * 0.9, PI * 1.2, PI * 0.28, PI * 0.5), 0, 1.622, -0.012, 0.97, 1.0, 1.08), B.head, hair); // back and sides, down to the nape
    for (const [x, y, z, sx, sy, sz, ry, rz] of [[-0.03, 1.714, 0.045, 0.1, 0.034, 0.085, 0.25, 0.22], [0.045, 1.708, 0.05, 0.075, 0.034, 0.08, -0.25, -0.3], [0.0, 1.724, -0.005, 0.11, 0.04, 0.11, 0.4, 0]])
      R.add(T(new X(1, 1, 1), x, y, z, sx, sy, sz, 0.25, ry, rz), B.head, hair); // a side-parted fringe swept across the brow
    // ponytail: gathered high at the back with a tie in the top's colour, the tail clear of the hood roll
    R.add(seg(v(0, 1.7, -0.075), v(0, 1.682, -0.135), 0.04, 0.033, 6), B.pony, hair);
    R.add(seg(v(0, 1.688, -0.118), v(0, 1.68, -0.142), 0.037, 0.037, 6), B.pony, HOODIE);
    R.add(seg(v(0, 1.69, -0.135), v(0, 1.64, -0.185), 0.034, 0.04, 6), B.pony, hair);
    R.add(seg(v(0, 1.64, -0.185), v(0, 1.505, -0.2), 0.04, 0.015, 6), B.pony, hair);
  } else {
    R.add(T(new S(0.1, 7, 5, PI * 0.9, PI * 1.2, PI * 0.3, PI * 0.42), 0, 1.62, -0.012, 0.95, 1.0, 1.06), B.head, hair); // back and sides
    for (const [x, y, z, sx, sy, sz, ry] of [[-0.04, 1.712, 0.05, 0.07, 0.035, 0.07, 0.3], [0.03, 1.718, 0.045, 0.08, 0.04, 0.08, -0.2], [0.0, 1.725, 0.0, 0.1, 0.04, 0.1, 0.5], [0.06, 1.69, 0.07, 0.05, 0.03, 0.05, 0.2], [-0.065, 1.69, 0.068, 0.045, 0.03, 0.05, -0.3]])
      R.add(T(new X(1, 1, 1), x, y, z, sx, sy, sz, 0.25, ry, 0), B.head, hair); // chunky tufts on top, swept forward
  }
  // arms: sleeves, elbows, cuffs (a tee: short sleeves over bare arms), hands (palm, curled fingers, thumb)
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const x = HIS.shoulder[0] * s * (fem ? 0.945 : 1), uA = B['uArm' + k], fA = B['fArm' + k], hd = B['hand' + k];
    if (!knit) R.add(T(new S((tee ? 0.06 : 0.066) * aw, 6, 4), x * (tee ? 0.95 : 0.97), tee ? 1.368 : 1.385, 0), uA, HOODIE);
    if (tee) {
      R.add(seg(v(x, 1.375, 0), v(x, 1.262, 0), 0.063 * aw, 0.064 * aw, 6), uA, HOODIE);
      R.add(seg(v(x, 1.27, 0), v(x, 1.245, 0), 0.065 * aw, 0.065 * aw, 6), uA, HOODIE_DK); // sleeve hem, above the elbow
      R.add(seg(v(x, 1.262, 0), v(x, 1.135, 0), 0.051 * aw, 0.046 * aw, 6), uA, skin);
      R.add(T(new S(0.044 * aw, 6, 4), x, 1.13, 0), fA, skin);
      R.add(seg(v(x, 1.13, 0), v(x, 0.875, 0), 0.046 * aw, 0.035 * aw, 6), fA, skin);
    } else if (!knit) {
      R.add(seg(v(x, 1.4, 0), v(x, 1.135, 0), 0.07 * aw, 0.06 * aw, 6), uA, HOODIE);
      R.add(T(new S(0.06 * aw, 6, 4), x, 1.13, 0), fA, HOODIE);
      R.add(seg(v(x, 1.13, 0), v(x, 0.925, 0), 0.06 * aw, 0.055 * aw, 6), fA, HOODIE);
      R.add(seg(v(x, 0.93, 0), v(x, 0.885, 0), 0.054 * aw, 0.052 * aw, 6), fA, HOODIE_DK);
    }
    R.add(T(new X(0.03, 0.075, 0.072), x, 0.84, 0.004), hd, skin);
    R.add(T(new X(0.028, 0.055, 0.066), x - 0.002 * s, 0.79, 0.012, 1, 1, 1, 0.35, 0, 0), hd, skin);
    R.add(T(new X(0.022, 0.045, 0.022), x + 0.004 * s, 0.835, 0.045, 1, 1, 1, -0.4, 0, 0), hd, skin);
    // legs: straight jeans, knee, hem over the sneaker; sneakers: chunky upper, toe cap, collar, light sole
    const lx = 0.095 * s, th = B['thigh' + k], sh = B['shin' + k], ft = B['foot' + k];
    R.add(seg(v(lx, 0.95, 0), v(lx, 0.49, 0), 0.088 * lw, 0.07 * lw, 7), th, DENIM);
    R.add(T(new S(0.068 * lw, 6, 4), lx, 0.49, 0), sh, DENIM);
    R.add(seg(v(lx, 0.49, 0), v(lx, 0.12, 0), 0.068 * lw, 0.068 * lw, 7), sh, DENIM);
    R.add(seg(v(lx, 0.14, 0), v(lx, 0.1, 0), 0.071 * lw, 0.072 * lw, 7), sh, DENIM_DK);
    R.add(T(new X(0.108, 0.085, 0.2), lx, 0.065, 0.012), ft, SHOE);
    R.add(T(new C(0.054, 0.054, 0.108, 6, 1).rotateZ(PI / 2), lx, 0.06, 0.12, 1, 0.75, 1), ft, SHOE);
    R.add(T(new X(0.07, 0.03, 0.09), lx, 0.105, 0.045, 1, 1, 1, -0.25), ft, '#e4e2dc'); // tongue / laces
    R.add(T(new X(0.118, 0.028, 0.29), lx, 0.014, 0.038), ft, SOLE);
  }
  return R.geometry();
}

// Everybody dressed alike shares one geometry (most players keep the look they start with). In another skin only the colours are made anew:
// that takes one millisecond, a whole student 11 to 18, and nobody's arrival should cost a picture.
const WARDROBE = new Map(); // look + skin -> { g, look, skin, n: how many wear it }
const tone = (skin, k) => new Float32Array(new THREE.Color(k < 1 ? shade(skin, k) : skin).toArray()), SHADES = [1, 0.95, 0.93, 0.82]; // (the shades of skin studentGeom paints with)
const reskin = (w, skin) => {
  const g = new THREE.BufferGeometry().setIndex(w.g.index), was = w.g.attributes.aCol.array, C = was.slice(); for (const k in w.g.attributes) g.setAttribute(k, w.g.attributes[k]);
  for (const k of SHADES) { const p = tone(w.skin, k), q = tone(skin, k); for (let i = 0; i < C.length; i += 3) if (was[i] === p[0] && was[i + 1] === p[1] && was[i + 2] === p[2]) C.set(q, i); }
  return g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
};
const twin = L => { for (const w of WARDROBE.values()) if (w.look === L.str) return w; };
const dress = (bones, B, skin, L) => {
  const k = L.str + skin; let e = WARDROBE.get(k); if (!e) { const t = twin(L); WARDROBE.set(k, e = { g: t ? reskin(t, skin) : studentGeom(bones, B, skin, L), look: L.str, skin, n: 0 }); } e.n++; return e.g;
};
const undress = (skin, L) => {
  const k = L.str + skin, e = WARDROBE.get(k); if (!e || --e.n) return; WARDROBE.delete(k);
  if (twin(L)) { e.g.setIndex(null); for (const a in e.g.attributes) if (a !== 'aCol') e.g.deleteAttribute(a); } // (dispose() clears all that a geometry holds: what others still wear must not go with it)
  e.g.dispose();
};

// One student: the skinned mesh, its bones, and the look controls (look swap = geometry swap; mesh and bones stay, and rest where the new look's build has them).
export function buildStudent(seed, look) {
  let L = parseLook(look), skin = skinOf(seed, L), build = buildOf(L), hoodUp = false;
  const { R, B } = studentBones(build);
  R.parts.push(dress(R.bones, B, skin, L));
  const mesh = R.build();
  const st = {
    mesh, B,
    get skin() { return skin; },
    get look() { return L.str; },
    get hair() { return L.hair; },
    get build() { return build; }, // where the shoulders and hips are, for whoever poses this student
    get her() { return L.sex === 'f'; },
    applyHood() { // the hood only exists on the hoodie; the ponytail tucks inside it when it is up
      const up = hoodUp && L.top === 'h';
      B.hoodUp.scale.setScalar(up ? 1 : 1e-4); B.hoodDown.scale.setScalar(up ? 1e-4 : 1); B.pony.scale.setScalar(up ? 1e-4 : 1);
    },
    hood(up = true) { if (L.top !== 'h') return; hoodUp = !!up; st.applyHood(); },
    setLook(s, resetHood = false) {
      const N = parseLook(s);
      if (resetHood) hoodUp = false;
      if (N.str !== L.str) { const was = [skin, L]; L = N; skin = skinOf(seed, L); mesh.geometry = dress(R.bones, B, skin, L); undress(...was); if (buildOf(L) !== build) refit(build = buildOf(L)); }
      st.applyHood();
      return L.str;
    },
  };
  const refit = b => { const at = {}; joints(b).forEach(([n, p, x, y, z], i) => { at[n] = v(x, y, z); if (p) B[n].position.copy(at[n]).sub(at[p]); mesh.skeleton.boneInverses[i].makeTranslation(-x, -y, -z); }); };
  // Skirt and long hair, after the pose is on the bones (P) and before the draw. The skirt's front quarters are pushed by whichever leg is
  // ahead, its back quarters by the one behind, and otherwise it hangs straight down and streams a little with speed; the hair's lengths
  // lift with speed, bounce with each step, and follow her back as it turns, a little late. Each eases after its target, but never inside a leg. speed: m/s; vy: up or down.
  const sk = [[0, 0], [0, 0], [0, 0], [0, 0]], lock = [0, NaN, NaN, 0]; // lock: how far the hair is lifted, which way her back faced, how high the hips were, how far the hair is behind
  st.cloth = (P, dt, speed = 0, vy = 0, yaw = 0) => {
    if (L.sex !== 'f' || L.top !== 's') return;
    const [aL, bL] = swing(P.q[7], _s0), [aR, bR] = swing(P.q[10], _s1), hang = down(P.q[0]), e = 1 - Math.exp(-16 * dt), air = clamp(-vy * 0.05, -0.12, 0.35), wind = Math.min(0.22, speed * 0.016);
    for (let i = 0; i < 4; i++) {
      const left = !(i & 1), front = i < 2, near = left ? aL : aR, far = left ? aR : aL, c = sk[i];
      const free = hang - wind + (front ? air : -air), leg = front ? Math.max(near * 0.92, far * 0.3) + 0.03 : Math.min(near * 0.92, far * 0.3) - 0.03;
      c[0] += ((front ? Math.max(free, leg) : Math.min(free, leg)) - c[0]) * e; c[0] = front ? Math.max(c[0], leg) : Math.min(c[0], leg);
      const out = 0.9 * (left ? Math.max(0, bL) : Math.min(0, bR)); c[1] += (out - c[1]) * e; c[1] = left ? Math.max(c[1], out) : Math.min(c[1], out);
      B[QUARTER[i]].quaternion.setFromEuler(_es.set(-c[0], 0, c[1]));
    }
    const c = _sq.copy(P.q[0]).multiply(P.q[1]).multiply(P.q[13]), back = yaw + 2 * Math.atan2(c.y, c.w), off = back - lock[1], late = lock[3] = clamp(lock[3] + clamp(Math.atan2(Math.sin(off), Math.cos(off)) || 0, -8 * dt, 8 * dt), -0.5, 0.5) * Math.exp(-10 * dt); lock[1] = back;
    const dip = dt > 0 ? clamp((P.hp.y - lock[2]) / dt, -1, 1) || 0 : 0; lock[2] = P.hp.y;
    lock[0] += (Math.min(0.42, speed * 0.034) + clamp(-vy * 0.06, -0.1, 0.6) - dip * Math.min(0.45, speed * 0.1) - lock[0]) * (1 - Math.exp(-7 * dt));
    B.hair.quaternion.setFromEuler(_es.set(Math.max(-0.04, lock[0]), 0, late * 0.5));
  };
  st.applyHood();
  return st;
}
const QUARTER = ['skirtFL', 'skirtFR', 'skirtBL', 'skirtBR'], _es = new THREE.Euler(), _sv = v(), _sq = new Q(), _s0 = [0, 0], _s1 = [0, 0];
const swing = (q, out) => { _sv.set(0, -1, 0).applyQuaternion(q); out[0] = Math.atan2(_sv.z, -_sv.y); out[1] = Math.atan2(_sv.x, Math.max(0.5, -_sv.y)); return out; }; // a thigh's swing: forward, to the left
const down = q => { _sv.set(0, -1, 0).applyQuaternion(_sq.copy(q).invert()); return Math.atan2(_sv.z, -_sv.y); }; // straight down, as the hips see it
