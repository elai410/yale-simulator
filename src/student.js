// The student you play and the ones you meet: skeleton, looks and geometry. player.js moves and poses them.
// One SkinnedMesh each, drawn with figure.js's material: one draw call (+1 in the shadow pass).
import * as THREE from 'three';
import { rng } from './kit.js';
import { PI, Q, clamp, smooth, lerp, T, seg, v, shade, decal, tube, oval, Rig } from './figure.js';

const WHITE = '#f3efe6', SHOE = '#f2f1ec', SOLE = '#cfcabf', EYE = '#2a201c';
const NAVY = '#00356b', COLLAR = '#f1efe9', TIE = '#1a2a4e', KNIT = '#1d2333', LOAFER = '#4b2f27', LOAFER_DK = '#2c1b18'; // the sweater outfit
const FAIR = '#efc6a4'; // your own student in it; other players keep a skin of their own
const SKINS = ['#f2cba8', '#e3b08a', '#c98d66', '#9a6342', '#f5d9c0', '#6e4630'];

// ---------------------------------------------------------------- the student (~1.74 m, real proportions: head 1/7.5)
// Low-poly on purpose: few sides, flat-shaded facets. Two outfits' worth of parts:
//   - the sweater (the student you start as): a navy sweater with YALE across the chest over a white collar and tie, a pleated
//     tartan skirt to the knee, knee socks and loafers, long straight hair parted in the middle. (On him: sweater and jeans.)
//   - Matthew Yu's turnaround sheet: boxy hoodie with the white block Y, hood down, kangaroo pocket (or a T-shirt), straight blue
//     jeans, chunky white sneakers, short dark hair or a ponytail.
export const POSE_BONES = ['hips', 'torso', 'head', 'uArmL', 'fArmL', 'uArmR', 'fArmR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'chest', 'neck', 'handL', 'handR'];
export const LEG = [0.41, 0.41], ARM = [0.28, 0.25];
export const HIPS_Y = 0.95, SPINE = 0.05, CHEST = 0.2, SHOULDER = [0.19, 0.21]; // bone offsets (IK walks this chain)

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

// The skeleton: the same bones in the same order for every look, so a look change only swaps the geometry.
function studentBones() {
  const R = new Rig(true), B = {};
  B.root = R.bone('root', null, 0, 0, 0);
  B.hips = R.bone('hips', B.root, 0, HIPS_Y, 0);
  B.torso = R.bone('torso', B.hips, 0, HIPS_Y + SPINE, 0);
  B.chest = R.bone('chest', B.torso, 0, HIPS_Y + SPINE + CHEST, 0);
  B.neck = R.bone('neck', B.chest, 0, 1.44, 0);
  B.head = R.bone('head', B.neck, 0, 1.51, 0);
  B.hoodUp = R.bone('hoodUp', B.head, 0, 1.51, 0);
  B.hoodDown = R.bone('hoodDown', B.chest, 0, 1.43, -0.07);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    B['uArm' + k] = R.bone('uArm' + k, B.chest, SHOULDER[0] * s, 1.41, 0);
    B['fArm' + k] = R.bone('fArm' + k, B['uArm' + k], SHOULDER[0] * s, 1.13, 0);
    B['hand' + k] = R.bone('hand' + k, B['fArm' + k], SHOULDER[0] * s, 0.88, 0);
    B['thigh' + k] = R.bone('thigh' + k, B.hips, 0.095 * s, 0.9, 0);
    B['shin' + k] = R.bone('shin' + k, B['thigh' + k], 0.095 * s, 0.49, 0);
    B['foot' + k] = R.bone('foot' + k, B['shin' + k], 0.095 * s, 0.08, 0);
  }
  B.pony = R.bone('pony', B.head, 0, 1.68, -0.09); // the ponytail: tucked away (scaled to nothing) under a raised hood
  B.hair = R.bone('hair', B.chest, 0, 1.44, -0.06); // long hair's lengths, and the skirt in four quarters: cloth() swings them
  for (const [k, x] of [['FL', 1], ['FR', -1], ['BL', 1], ['BR', -1]]) B['skirt' + k] = R.bone('skirt' + k, B.hips, 0.095 * x, 0.9, 0);
  return { R, B };
}

// ---- the sweater outfit. Cloth is tubes through outlines [y, half width, half depth, middle z], so a sweater bends with the spine
// and a sleeve with the elbow instead of opening at the joint.
const NS = 10; // sides of the sweater
const HER = [[0.945, 0.151, 0.114, 0], [0.99, 0.156, 0.117, 0], [1.075, 0.148, 0.106, 0.002], [1.17, 0.153, 0.107, 0.006], [1.27, 0.167, 0.114, 0.012], [1.345, 0.17, 0.106, 0.006], [1.405, 0.15, 0.09, 0], [1.442, 0.088, 0.072, 0], [1.464, 0.06, 0.058, 0.002]];
const HIM = [[0.93, 0.172, 0.114, 0], [0.98, 0.176, 0.117, 0], [1.075, 0.174, 0.113, 0], [1.17, 0.178, 0.115, 0], [1.27, 0.188, 0.121, 0.004], [1.345, 0.193, 0.119, 0.002], [1.405, 0.17, 0.1, 0], [1.442, 0.098, 0.078, 0], [1.464, 0.066, 0.063, 0.002]];
const ringAt = (rows, y) => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a.map((q, j) => lerp(q, b[j], t)); };
// a point on the sweater's own facets, `off` out from them; u: turns from the front in facets (0 = the front edge, + to the left)
const onCloth = (rows, y, u, off) => {
  const [, rx, rz, cz] = ringAt(rows, y), i = Math.floor(u), t = u - i, P = k => { const a = k / NS * 2 * PI; return [Math.sin(a) * (rx + off), Math.cos(a) * (rz + off) + cz]; }, a = P(i), b = P(i + 1);
  return [lerp(a[0], b[0], t), y, lerp(a[1], b[1], t)];
};
// a patch lying on the facets between two edges, u0(y) and u1(y), through the heights `ys` (bottom up); uv: across, up
const patch = (rows, ys, u0, u1, off) => {
  const P = [], UV = [], I = [], n = 9;
  ys.forEach((y, j) => { const a = u0(y), b = u1(y), cuts = [...Array(n - 1).keys()].map(i => lerp(a, b, i / (n - 2))); // (cuts at even steps, moved onto the facets' edges nearby)
    for (let k = Math.ceil(a); k <= b; k++) { let q = 1; for (let i = 1; i < n - 2; i++) if (Math.abs(cuts[i] - k) < Math.abs(cuts[q] - k)) q = i; cuts[q] = k; }
    cuts.forEach(u => { P.push(...onCloth(rows, y, u, off)); UV.push(b > a ? (u - a) / (b - a) : 0.5, j / (ys.length - 1)); }); });
  const m = n - 1; for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i, c = a + m; I.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
};
const flat = pts => { const g = new THREE.BufferGeometry(), I = []; for (let i = 1; i < pts.length - 1; i++) I.push(0, i, i + 1); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pts.length * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g; };

function sweater(R, B, L, fem) {
  const rows = fem ? HER : HIM, dark = lum(L.color) < 0.012, RIB = L.color === NAVY ? '#002a58' : dark ? tint(L.color, 0.06) : shade(L.color, 0.72), PRINT = lum(L.color) > 0.55 ? '#005a9c' : WHITE;
  const body = (x, y) => { const c = smooth(1.06, 1.17, y); return [[B.chest, c], [B.torso, 1 - c]]; }, rings = rs => rs.map(([y, rx, rz, cz]) => oval(NS, y, rx, rz, cz));
  R.add(tube(rings(rows)), body, L.color);
  { const a = rows[0], b = rows[1], y1 = lerp(a[0], b[0], 0.86); R.add(tube(rings([[a[0] - 0.004, a[1] - 0.001, a[2] - 0.001, a[3]], [a[0], a[1] + 0.004, a[2] + 0.004, a[3]], [y1, ringAt(rows, y1)[1] + 0.004, ringAt(rows, y1)[2] + 0.004, a[3]]])), body, RIB); } // the ribbed hem
  // the neck: a V with its ribbed edge, the shirt and the tie in it, and the collar's two points over the wool
  const V0 = 1.338, V1 = 1.464, edge = y => 0.42 * Math.pow(clamp((y - V0) / (V1 - V0), 0, 1), 0.8) * (0.17 / ringAt(rows, y)[1]), ys = [V0, 1.372, 1.405, 1.442, V1];
  R.add(patch(rows, ys, y => -edge(y), edge, 0.002), B.chest, COLLAR);
  for (const s of [1, -1]) R.add(patch(rows, [V0 - 0.014, ...ys], y => s * edge(y), y => s * (edge(y) + 0.085 * (0.17 / ringAt(rows, y)[1])), 0.0035), B.chest, RIB);
  R.add(patch(rows, [V0 + 0.012, 1.372, 1.405, 1.436], y => -0.075 * (1 - 3 * (y - 1.35)) * (0.17 / ringAt(rows, y)[1]), y => 0.075 * (1 - 3 * (y - 1.35)) * (0.17 / ringAt(rows, y)[1]), 0.005), B.chest, TIE);
  R.add(T(new THREE.BoxGeometry(0.024, 0.026, 0.016), 0, 1.452, 0.07 * (fem ? 1 : 1.07), 1, 1, 1, -0.5), B.chest, TIE);
  R.add(tube([oval(8, 1.452, 0.062, 0.062, 0), oval(8, 1.492, 0.055, 0.056, 0.002)]), B.chest, COLLAR);
  for (const s of [1, -1]) R.add(flat([[0.06 * s, 1.492, -0.014], [0.052 * s, 1.497, 0.034], [0.011 * s, 1.473, 0.07], [0.047 * s, 1.42, 0.112], [0.085 * s, 1.446, 0.056]]), B.chest, COLLAR);
  // YALE across the chest
  { const w = fem ? 1.04 : 1.12; R.add(decal(patch(rows, [1.212, 1.27, 1.316], () => -w, () => w, 0.0035), 'YALE'), B.chest, PRINT, L.color); }
  // sleeves, ribbed cuffs, a line of shirt
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const x = SHOULDER[0] * s * (fem ? 0.93 : 1), g = fem ? 0.93 : 1.06, U = B['uArm' + k], A = B['fArm' + k], arm = (_, y) => { const q = smooth(1.08, 1.18, y); return [[U, q], [A, 1 - q]]; };
    R.add(tube([[0.905, 0.046], [0.95, 0.05], [1.05, 0.055], [1.13, 0.058], [1.2, 0.06], [1.3, 0.064], [1.36, 0.064], [1.398, 0.052], [1.42, 0.03]].map(([y, r]) => oval(7, y, r * g, r * g, 0, x - 0.02 * s * smooth(1.28, 1.42, y))), { top: true }), arm, L.color);
    R.add(tube([oval(7, 0.888, 0.046 * g, 0.046 * g, 0, x), oval(7, 0.93, 0.0505 * g, 0.0505 * g, 0, x)]), A, RIB);
    R.add(tube([oval(7, 0.876, 0.041 * g, 0.041 * g, 0, x), oval(7, 0.892, 0.042 * g, 0.042 * g, 0, x)]), A, COLLAR);
  }
}

// The skirt: 24 knife pleats, tartan, from under the sweater's hem to the top of the knee. Each quarter hangs from its own bone (cloth()).
// Below it: legs, dark shorts, knee socks and loafers.
const PLEATS = 24, SKIRT = [[0.53, 0.212, 0.186, 1], [0.64, 0.204, 0.176, 0.86], [0.75, 0.192, 0.16, 0.66], [0.85, 0.175, 0.138, 0.4], [0.925, 0.151, 0.112, 0.12], [0.975, 0.138, 0.1, 0]];
function skirt(R, B, skin) {
  const loops = SKIRT.map(([y, rx, rz, d]) => Array.from({ length: PLEATS * 2 }, (_, i) => { const a = (i >> 1) + (i & 1 ? 0.74 : 0), k = i & 1 ? 1 - 0.1 * d : 1, t = a / PLEATS * 2 * PI; return [Math.sin(t) * rx * k, y, Math.cos(t) * rz * k]; }));
  const hang = (x, y, z) => { // near the waist it belongs to the hips; lower down to the quarter it hangs in
    const a = Math.atan2(x, z), l = smooth(-0.62, 0.62, Math.sin(a)), f = smooth(-0.75, 0.75, Math.cos(a)), k = 1 - smooth(0.85, 0.975, y);
    return [[B.hips, 1 - k], [B.skirtFL, k * l * f], [B.skirtFR, k * (1 - l) * f], [B.skirtBL, k * l * (1 - f)], [B.skirtBR, k * (1 - l) * (1 - f)]];
  };
  R.add(tube(loops, { uv: (i, j) => [((i >> 1) + (i & 1 ? 0.8 : 0)) / 2, SKIRT[j][0] / 0.112] }), hang, '#ffffff', 2, (x, y, z, f) => (f >> 1) % (PLEATS * 2) & 1 ? 0.62 : 1); // the folds' insides are darker
  R.add(T(new THREE.CylinderGeometry(0.136, 0.142, 0.15, 8), 0, 0.89, 0, 1, 1, 0.72), B.hips, KNIT);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    const x = 0.095 * s, th = B['thigh' + k], sh = B['shin' + k], ft = B['foot' + k], leg = (_, y) => { const q = smooth(0.44, 0.54, y); return [[th, q], [sh, 1 - q]]; }, C = THREE.CylinderGeometry, X = THREE.BoxGeometry;
    const limb = rows => tube(rows.map(([y, r, z = 0]) => oval(8, y, r, r * 1.04, z, x)));
    R.add(limb([[0.62, 0.073], [0.8, 0.074], [0.88, 0.05]]), th, KNIT); // shorts
    R.add(limb([[0.4, 0.05, -0.004], [0.455, 0.051, -0.001], [0.5, 0.054, 0.003], [0.56, 0.058], [0.65, 0.069]]), leg, skin);
    R.add(limb([[0.08, 0.037, -0.004], [0.16, 0.04, -0.005], [0.27, 0.053, -0.011], [0.35, 0.057, -0.011], [0.42, 0.053, -0.005]]), sh, KNIT);
    R.add(limb([[0.405, 0.057, -0.006], [0.435, 0.056, -0.004]]), sh, '#28304a'); // the sock's turned top
    // loafers: heel and quarters, a round toe, the vamp with its strap, a thin dark sole
    R.add(T(new X(0.076, 0.05, 0.13), x, 0.046, -0.012), ft, LOAFER);
    R.add(T(new C(0.0385, 0.0385, 0.076, 7, 1).rotateZ(PI / 2), x, 0.034, 0.115, 1, 0.84, 1.25), ft, LOAFER);
    R.add(T(new X(0.07, 0.034, 0.105), x, 0.052, 0.072, 1, 1, 1, 0.3), ft, LOAFER);
    R.add(T(new X(0.075, 0.03, 0.026), x, 0.063, 0.062, 1, 1, 1, 0.3), ft, LOAFER_DK);
    R.add(T(new X(0.078, 0.016, 0.24), x, 0.008, 0.035), ft, LOAFER_DK);
    R.add(T(new X(0.074, 0.02, 0.06), x, 0.016, -0.05), ft, LOAFER_DK);
  }
}

// Long straight hair, parted in the middle: a shell round the head, open at the face, that falls behind the shoulders to the middle of the
// back; on her right a lock comes forward over the shoulder. Rows: height, half width, half depth, middle z, half opening angle
// from the back in degrees, thickness.
const LOCKS = [[1.15, 0.112, 0.128, 0, 52, 0.02], [1.21, 0.126, 0.14, 0, 55, 0.026], [1.29, 0.134, 0.143, 0, 60, 0.028], [1.37, 0.134, 0.138, -0.002, 68, 0.028], [1.43, 0.126, 0.13, -0.006, 86, 0.026], [1.49, 0.114, 0.125, -0.01, 106, 0.022], [1.55, 0.109, 0.122, -0.012, 117, 0.02], [1.61, 0.108, 0.121, -0.012, 126, 0.018],
  [1.655, 0.105, 0.118, -0.011, 143, 0.017], [1.692, 0.095, 0.109, -0.009, 170, 0.016], [1.72, 0.077, 0.09, -0.008, 179, 0.014], [1.742, 0.048, 0.058, -0.007, 179, 0.01], [1.751, 0.016, 0.02, -0.006, 179, 0.004]];
function longHair(R, B, hair) {
  const n = 14, m = 6, fall = (x, y) => { const h = smooth(1.4, 1.53, y), s = 0.85 * (1 - smooth(1.17, 1.42, y)); return [[B.head, h], [B.chest, (1 - h) * (1 - s)], [B.hair, (1 - h) * s]]; };
  const loops = LOCKS.map(([y, rx, rz, cz, deg, th], j) => {
    const o = deg * PI / 180, out = [], at = (a, r) => [-Math.sin(a) * (rx - r), y, cz - Math.cos(a) * (rz - r)];
    for (let i = 0; i <= n; i++) { const a = lerp(o, -o, i / n), p = at(a, 0); if (!j) p[1] += i & 1 ? 0.016 : -0.004; out.push(p); } // the ends, cut a little uneven
    for (let i = m; i >= 0; i--) out.push(at(lerp(o, -o, i / m), th));
    return out;
  });
  const strand = (x, y, z, f) => 1 - 0.13 * ((Math.floor(f / 2) % (n + m + 2)) * 7 % 3 === 1) - 0.05 * (y < 1.3); // strands: every few facets a shade darker
  R.add(tube(loops, { bottom: true }), fall, hair, 0, strand);
  // the parting's two sweeps, from the crown down past the temples: they frame the face
  for (const s of [1, -1]) R.add(tube([[0.096, 1.5, 0.028, 0.016, 0.022], [0.1, 1.56, 0.036, 0.017, 0.026], [0.096, 1.615, 0.046, 0.019, 0.03], [0.08, 1.665, 0.062, 0.022, 0.028], [0.046, 1.702, 0.072, 0.03, 0.022], [0.012, 1.727, 0.06, 0.03, 0.02]]
    .map(([x, y, z, a, b]) => Array.from({ length: 5 }, (_, i) => { const t = i / 5 * 2 * PI; return [x * s + Math.sin(t) * a, y + (y > 1.64 ? Math.cos(t) * 0.012 : 0), z + Math.cos(t) * b]; })), { bottom: true, top: true }), B.head, hair, 0, (x, y, z, f) => f % 5 < 2 ? 0.9 : 1);
  // the lock over her right shoulder
  R.add(tube([[-0.128, 1.262, 0.098, 0.008, 0.006], [-0.129, 1.305, 0.106, 0.019, 0.013], [-0.122, 1.37, 0.099, 0.027, 0.018], [-0.112, 1.425, 0.074, 0.03, 0.025], [-0.102, 1.48, 0.044, 0.027, 0.029], [-0.098, 1.54, 0.026, 0.02, 0.03]]
    .map(([x, y, z, a, b]) => Array.from({ length: 6 }, (_, i) => { const t = i / 6 * 2 * PI; return [x + Math.sin(t) * a, y, z + Math.cos(t) * b]; })), { bottom: true, top: true }), (x, y) => { const h = smooth(1.42, 1.53, y); return [[B.head, h], [B.chest, 1 - h]]; }, hair, 0, (x, y, z, f) => f % 4 < 1 ? 0.88 : 1);
}

// The face under it: skull, jaw, nose, eyes with their lashes, brows, mouth
function face(R, B, skin, hair, fair) {
  const S = THREE.SphereGeometry, X = THREE.BoxGeometry;
  R.add(T(new THREE.CylinderGeometry(0.043, 0.049, 0.12, 7), 0, 1.485, 0), B.neck, skin);
  R.add(T(new S(0.097, 10, 7), 0, 1.625, 0, 0.9, 1.05, 1), B.head, skin);
  R.add(tube([[1.508, 0.026, 0.03, 0.046], [1.522, 0.044, 0.052, 0.028], [1.555, 0.068, 0.074, 0.016], [1.6, 0.081, 0.088, 0.008]].map(([y, a, b, z]) => oval(10, y, a, b, z)), { bottom: true }), B.head, skin);
  R.add(T(new THREE.ConeGeometry(0.0135, 0.034, 4).rotateX(PI / 2 + 0.4), 0, 1.597, 0.099), B.head, shade(skin, 0.95));
  for (const s of [1, -1]) {
    R.add(T(new X(0.024, 0.0155, 0.01), 0.0335 * s, 1.6205, 0.0893), B.head, '#f0e6dd'); // the white, the iris, the lashes over them
    R.add(T(new X(0.0145, 0.015, 0.011), 0.0335 * s, 1.6203, 0.0895), B.head, '#3f7096');
    R.add(T(new X(0.0062, 0.0085, 0.012), 0.0335 * s, 1.6203, 0.0896), B.head, '#1c2430');
    R.add(T(new X(0.029, 0.0045, 0.014), 0.0345 * s, 1.6298, 0.0893, 1, 1, 1, 0, 0, 0.03 * s), B.head, '#231a19');
    R.add(T(new X(0.029, 0.005, 0.011), 0.035 * s, 1.6525, 0.0885, 1, 1, 1, 0, 0, -0.02 * s), B.head, shade(hair, 0.9));
    R.add(T(new X(0.0165, 0.006, 0.011), 0.0075 * s, 1.5625, 0.0885, 1, 1, 1, 0, 0, 0.2 * s), B.head, '#bf6a63');
  }
}

// palm, curled fingers, thumb
function hands(R, B, skin, k) {
  const X = THREE.BoxGeometry;
  for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
    const x = SHOULDER[0] * s * 0.93, hd = B['hand' + n];
    R.add(T(new X(0.03, 0.075, 0.072), x, 0.842, 0.004, k, 1, k), hd, skin);
    R.add(T(new X(0.028, 0.055, 0.066), x - 0.002 * s, 0.793, 0.012, k, 1, k, 0.35), hd, skin);
    R.add(T(new X(0.022, 0.045, 0.022), x + 0.004 * s, 0.837, 0.042, k, 1, k, -0.4), hd, skin);
  }
}

// The merged geometry of one student for a look, skinned to `bones` (studentBones order).
function studentGeom(bones, B, skin, L) {
  const R = new Rig(true); R.bones = bones;
  const fem = L.sex === 'f', tee = L.top === 't', knit = L.top === 's', hair = L.hair;
  if (knit) sweater(R, B, L, fem);
  if (knit && fem) { skirt(R, B, skin); longHair(R, B, hair); face(R, B, skin, hair, true); hands(R, B, skin, 0.9); return R.geometry(); }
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
  R.add(T(new C(0.158, 0.148, 0.16, 8), 0, 0.905, 0, 1, 1, 0.7), B.hips, DENIM);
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
    const x = SHOULDER[0] * s * (fem ? 0.945 : 1), uA = B['uArm' + k], fA = B['fArm' + k], hd = B['hand' + k];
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

// One student: the skinned mesh, its bones, and the look controls (look swap = geometry swap; mesh and bones stay).
export function buildStudent(seed, look) {
  const { R, B } = studentBones();
  let L = parseLook(look), skin = skinOf(seed, L), hoodUp = false;
  R.parts.push(dress(R.bones, B, skin, L));
  const mesh = R.build();
  const st = {
    mesh, B,
    get skin() { return skin; },
    get look() { return L.str; },
    get hair() { return L.hair; },
    applyHood() { // the hood only exists on the hoodie; the ponytail tucks inside it when it is up
      const up = hoodUp && L.top === 'h';
      B.hoodUp.scale.setScalar(up ? 1 : 1e-4); B.hoodDown.scale.setScalar(up ? 1e-4 : 1); B.pony.scale.setScalar(up ? 1e-4 : 1);
    },
    hood(up = true) { if (L.top !== 'h') return; hoodUp = !!up; st.applyHood(); },
    setLook(s, resetHood = false) {
      const N = parseLook(s);
      if (resetHood) hoodUp = false;
      if (N.str !== L.str) { const was = [skin, L]; L = N; skin = skinOf(seed, L); mesh.geometry = dress(R.bones, B, skin, L); undress(...was); }
      st.applyHood();
      return L.str;
    },
  };
  // Skirt and long hair, after the pose is on the bones (P) and before the draw. The skirt's front quarters are pushed by whichever leg is
  // ahead, its back quarters by the one behind, and otherwise it hangs straight down and streams a little with speed; the hair's lengths
  // lift with speed and trail the turns. Each eases after its target, but never inside a leg. speed: m/s; vy: up or down.
  const sk = [[0, 0], [0, 0], [0, 0], [0, 0]], lock = [0, 0]; let yaw0 = null;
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
    const turn = yaw0 === null || dt <= 0 ? 0 : clamp(Math.atan2(Math.sin(yaw - yaw0), Math.cos(yaw - yaw0)) / dt, -6, 6); yaw0 = yaw;
    const step = Math.sin(aL * 3) * Math.min(1, speed / 5) * 0.07, h = 1 - Math.exp(-7 * dt);
    lock[0] += (Math.min(0.42, speed * 0.034) + clamp(-vy * 0.06, -0.1, 0.6) - lock[0]) * h; lock[1] += (clamp(turn * 0.05, -0.25, 0.25) + step - lock[1]) * h;
    B.hair.quaternion.setFromEuler(_es.set(Math.max(-0.04, lock[0]), 0, lock[1]));
  };
  st.applyHood();
  return st;
}
const QUARTER = ['skirtFL', 'skirtFR', 'skirtBL', 'skirtBR'], _es = new THREE.Euler(), _sv = v(), _sq = new Q(), _s0 = [0, 0], _s1 = [0, 0];
const swing = (q, out) => { _sv.set(0, -1, 0).applyQuaternion(q); out[0] = Math.atan2(_sv.z, -_sv.y); out[1] = Math.atan2(_sv.x, Math.max(0.5, -_sv.y)); return out; }; // a thigh's swing: forward, to the left
const down = q => { _sv.set(0, -1, 0).applyQuaternion(_sq.copy(q).invert()); return Math.atan2(_sv.z, -_sv.y); }; // straight down, as the hips see it
