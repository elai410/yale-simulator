// The ground: what is lawn, walk, street, court, wood and water, painted into textures round the player (ground-paint.js paints), and the
// shader that turns that paint into turf, concrete and asphalt with crisp edges. Kerbs are real geometry along the surveyed edges.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { raised } from './bridges.js';
import { U, FOG, SHADOW, styleMat } from './kit.js';
import { LIGHT } from './light.js';
import { NOISE } from './nature.js';
import FOLIAGE, { GROUND_LEAVES, litter } from './season.js';
import { ASPHALT, canvas, collectNoGrass, GLOBAL, GS, GX0, GZ0, paintGroundInto, paintMaskInto, PAVING, ROADS, setPlazas } from './ground-paint.js';
import { onPage } from './paint-thread.js';
import { isMobile } from './touch.js';
export { groundData, groundWays } from './ground-paint.js';

const V3 = THREE.Vector3, FIELD = '#a89c7c', CURB_COL = '#d9d3c6';
export const paintTimes = { mid: 0, local: 0 }; // the most the page had to do for a window in one frame (ms), for profiling: yale.paintTimes

// The whole city is painted once at 0.73 m/px. Two windows of finer paint go with you: 256 m at 12.5 cm/px underfoot, for the paving
// patterns and the edges, and 1 km at 25 cm/px, which carries paint and mask out to the middle distance. A thread paints them (paint-thread.js).
// Phones (SMALL): every painted layer at half the size in each direction.
const SMALL = isMobile() || new URLSearchParams(location.search).has('lab'), PAINT_N = SMALL ? 2048 : 4096;
const LOCAL_N = SMALL ? 1024 : 2048, MID_N = PAINT_N, NEAR_S = 256; export const MID_S = 1024; // texture sizes (px), and what the windows cover (m)
export function groundPaint(renderer, painter = onPage) {
  const target = (n, colour, wrap = THREE.ClampToEdgeWrapping, anisotropy = 8) => new THREE.WebGLRenderTarget(n, n, { colorSpace: colour ? THREE.SRGBColorSpace : THREE.NoColorSpace, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, wrapT: wrap, anisotropy });
  // The city's canvas reaches its texture by way of a plain one. Browsers take an upload into an sRGB texture through the processor (4096 px: 322 ms on a
  // Radeon RX 6750 XT); a plain one stays on the graphics card (4 ms), and one draw writes it on: the same bytes.
  const quad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tPlain: { value: null }, uColour: { value: 1 } }, blending: THREE.NoBlending, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform highp sampler2D tPlain; uniform float uColour; void main(){ vec4 c = texelFetch(tPlain, ivec2(gl_FragCoord.xy), 0); gl_FragColor = vec4(mix(c.rgb, mix(c.rgb / 12.92, pow((c.rgb + 0.055) / 1.055, vec3(2.4)), step(0.04045, c.rgb)), uColour), c.a); }' }));
  const once = (cv, rt) => { // (and the canvas gives its memory back: 64 MB each)
    const t = new THREE.CanvasTexture(cv), u = quad.material.uniforms, was = renderer.getRenderTarget(); t.flipY = t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; u.tPlain.value = t; u.uColour.value = rt.texture.colorSpace === THREE.SRGBColorSpace ? 1 : 0;
    renderer.setRenderTarget(rt); quad.render(renderer); renderer.setRenderTarget(was); t.dispose(); cv.width = cv.height = 1;
  };
  const gRT = target(PAINT_N, true), gTex = gRT.texture, mRT = target(PAINT_N, false, undefined, 1), mTex = mRT.texture; { const [gc, g] = canvas(PAINT_N); paintGroundInto(g, GLOBAL); once(gc, gRT); }
  const globalMask = () => { const [kc, k] = canvas(PAINT_N), [pc, p] = canvas(PAINT_N / 2); paintMaskInto(k, p, GLOBAL); once(kc, mRT); pc.width = pc.height = 1; }; let masked = false; // (painted with the first update, when the landmarks have said where no grass grows)
  // pixels, and the smaller sizes that may follow them, into the texture at (x, y). all: have the card make the smaller sizes (of the whole texture)
  const put = (tex, px, x, y, w, h, all = false) => { tex.generateMipmaps = all; for (let l = 0, o = 0; o < px.length; l++, x >>= 1, y >>= 1, w >>= 1, h >>= 1) renderer.copyTextureToTexture({ x, y }, { isDataTexture: true, image: { data: px.subarray(o, o += w * h * 4), width: w, height: h } }, tex, l); };
  const blank = (n, colour) => { const rt = target(n, colour, THREE.RepeatWrapping), was = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.clear(); renderer.setRenderTarget(was); put(rt.texture, new Uint8Array(4), 0, 0, 1, 1, true); return rt.texture; };
  // A window: S metres wide, N texels, a colour layer (fine: the class in its alpha) and, unless it is fine, a mask layer. Its textures wrap round: a point's
  // texel is its place modulo S. So when the window moves on (more than `far` from its middle, to a multiple of `snap`), whatever stays in view keeps its
  // texels, and only the band that comes into it is painted, over the band that went out: in pieces P metres square at most, one layer of one piece a frame, as
  // they come from the painter. rect: what of it may be shown (x0, z0, x1, z1); it lets go of the old band before the first piece and takes in the new one after the last, both gently.
  // After a leap (nothing in common with what it showed) it opens from its middle, as far as it is painted.
  const paintWindow = ({ S, N, P, snap, far, fine = false }) => {
    const k = N / S, rect = new THREE.Vector4(), tex = blank(N, true), maskTex = fine ? null : blank(N, false), layers = fine ? [tex] : [tex, maskTex], none = { x: null, z: 0 }; let at = none, job = null;
    const pieces = (x0, z0, x1, z1) => { const out = [], next = (v, end) => Math.min(end, (Math.floor(v / P) + 1) * P); for (let z = z0; z < z1; z = next(z, z1)) for (let x = x0; x < x1; x = next(x, x1)) out.push([x, z, next(x, x1) - x, next(z, z1) - z]); return out; }; // (cut on the multiples of P: S is one, so none crosses the seam)
    const wrap = v => (v % S + S) % S * k, all = o => [o.x, o.z, o.x + S, o.z + S];
    const start = pos => {
      const to = { x: Math.round(pos.x / snap) * snap - S / 2, z: Math.round(pos.z / snap) * snap - S / 2 }, l = Math.max(at.x, to.x), t = Math.max(at.z, to.z), r = Math.min(at.x, to.x) + S, b = Math.min(at.z, to.z) + S, keep = at !== none && Math.min(pos.x - l, r - pos.x, pos.z - t, b - pos.z) > S / 8; // l, t, r, b: what both places share. keep: you stand well inside it (if not, that was a leap)
      const todo = !keep ? pieces(...all(to)) : [...pieces(to.x > at.x ? r : to.x, to.z, to.x > at.x ? to.x + S : l, to.z + S), ...pieces(l, to.z > at.z ? b : to.z, r, to.z > at.z ? to.z + S : t)];
      if (!keep) { for (const q of todo) q.push(Math.max(Math.abs(q[0] + q[2] / 2 - to.x - S / 2) - q[2] / 2, Math.abs(q[1] + q[3] / 2 - to.z - S / 2) - q[3] / 2)); todo.sort((p, q) => p[4] - q[4]); rect.set(0, 0, 0, 0); } // (how far off the middle it begins)
      job = { i: 0, all: all(to), keep: keep ? [l, t, r, b] : null, todo, orders: todo.map(([x, z, w, h]) => painter.ask({ x, z, w, h, P, k, fine })), px: null }; at = to;
    };
    const slide = to => { let there = true; to.forEach((v, i) => { const c = rect.getComponent(i), d = v - c, m = S / 64; if (Math.abs(d) > m) there = false; rect.setComponent(i, Math.abs(d) > m ? c + Math.sign(d) * m : v); }); return there; };
    const step = () => { // -> false: nothing put in (its edges slide, or the painter has no piece yet), so the other window may have this picture
      if (job.i === 0 && job.keep && !slide(job.keep)) return false;
      const n = layers.length, j = job.i % n, q = (job.i - j) / n;
      if (q === job.todo.length) { if (slide(job.all)) job = null; return false; }
      if (!j && !(job.px = painter.take(job.orders[q]))) return false;
      const [x, z, w, h] = job.todo[q]; put(layers[j], job.px[j], wrap(x), wrap(z), w * k, h * k, !job.keep && q === job.todo.length - 1); job.i++; // (a window painted all over: the card makes its smaller sizes, once)
      if (j === n - 1) { painter.back(job.px); job.px = null; if (!job.keep) { const r = job.todo[q + 1]?.[4] ?? S / 2, x = at.x + S / 2, z = at.z + S / 2; if (r > 0) rect.set(x - r, z - r, x + r, z + r); } } return true;
    };
    const reset = () => { if (job) painter.drop(job.orders); at = none; job = null; rect.set(0, 0, 0, 0); };
    return { tex, maskTex, rect, reset, done: pos => !job && at !== none && Math.hypot(pos.x - at.x - S / 2, pos.z - at.z - S / 2) < far,
      update(pos) { // -> whether it had something to do. After a leap, or a jump, four pieces a frame
        const off = at === none ? S : Math.hypot(pos.x - at.x - S / 2, pos.z - at.z - S / 2); if (job && off > S / 2) reset(); // (gone from there before it was done)
        if (!job) { if (off < far) return false; start(pos); }
        let did = false; for (let i = job.keep && job.todo.length < 16 ? 1 : 4; i > 0 && job && step(); i--) did = true; return did;
      } };
  };
  const near = paintWindow({ S: NEAR_S, N: LOCAL_N, P: 64, snap: 32, far: 40, fine: true }), mid = paintWindow({ S: MID_S, N: MID_N, P: 128, snap: 128, far: 130 });
  const work = pos => { if (!masked) { globalMask(); masked = true; } const t0 = performance.now(), did = near.update(pos) ? 'local' : mid.update(pos) ? 'mid' : null; if (did) paintTimes[did] = Math.max(paintTimes[did], performance.now() - t0); return !!did; };
  let running = false; const update = pos => { running = true; return work(pos); }; // once a picture
  // Before the first picture, while the rest is built and the shaders are compiled: what the painter brings for pos goes to the graphics card at once.
  // Nothing waits for it: what is not there yet comes in with the first pictures.
  const settle = async pos => { running = false; while (!running && mid.rect.z - mid.rect.x < MID_S) if (!work(pos)) { await new Promise(r => { painter.landed = r; }); painter.landed = null; } };
  const noGrass = lists => { collectNoGrass(lists); painter.tell({ low: lists }); masked = false; };
  const repave = plazas => { setPlazas(plazas); painter.tell({ plazas }); near.reset(); mid.reset(); }; // labs/landmarks.js: other courts, painted at the next update
  return { gTex, mTex, lgTex: near.tex, rectL: near.rect, mgTex: mid.tex, mmTex: mid.maskTex, rectM: mid.rect, update, settle, noGrass, repave, painted: pos => near.done(pos) && mid.done(pos) };
}

// Kerbs: a ~13 cm concrete step along every surveyed street edge, broken where a walk, drive or crossing meets the road (the
// ramp: the kerb sinks into the ground there). One 128 m cell at a time, within 150 m of you.
export function curbLayer({ low, high }) { // low: the height of a street there, on the ground or its own bridge. high: that of a highway in the air which runs this way, or null (its own kerbs are behind its parapet: left out)
  const T = 128, RAD = 150, SEC = [[0, -0.06], [0.025, 0.13], [0.17, 0.14], [0.34, -0.04]]; // from the road outward: [offset, height] of the face's foot and top, the back of the top, the back's foot
  const build = c => {
    const pos = [], nrm = [], idx = [], runs = [];
    for (const q of c.kerbs) {
      const n = q.length / 2; if (n < 2) continue; let len = 0; const S = [0]; for (let i = 1; i < n; i++) S.push(len += Math.hypot(q[i * 2] - q[i * 2 - 2], q[i * 2 + 1] - q[i * 2 - 1]));
      const edge = i => { const x = q[i * 2] - c.box[0], z = q[i * 2 + 1] - c.box[1]; return Math.min(x, z, 130 - x, 130 - z) < 1.6; }, shut = Math.hypot(q[0] - q[n * 2 - 2], q[1] - q[n * 2 - 1]) < 0.05, a0 = !shut && !edge(0), a1 = !shut && !edge(n - 1), ring = [];
      const at = (x, z, dx, dz, s) => { const l = Math.hypot(dx, dz) || 1, ox = dz / l, oz = -dx / l, k = Math.min(a0 ? s / 0.7 : 1, a1 ? (len - s) / 0.7 : 1, 1); ring.push([x, z, ox, oz, 0, Math.max(0, k), dx, dz]); };
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 2, b = Math.min(n - 1, i + 1) * 2, dx = q[b] - q[a], dz = q[b + 1] - q[a + 1]; at(q[i * 2], q[i * 2 + 1], dx, dz, S[i]);
        if (i + 1 < n) { const L = S[i + 1] - S[i], ex = q[i * 2 + 2] - q[i * 2], ez = q[i * 2 + 3] - q[i * 2 + 1]; const mids = [a0 && S[i] < 0.7 && S[i + 1] > 0.7 ? 0.7 : 0, a1 && S[i] < len - 0.7 && S[i + 1] > len - 0.7 ? len - 0.7 : 0]; for (let s = 6; s < L; s += 6) mids.push(S[i] + s); for (const s of mids.filter(Boolean).sort((u, w) => u - w)) { const t = (s - S[i]) / L; at(q[i * 2] + ex * t, q[i * 2 + 1] + ez * t, ex, ez, s); } } } // (points every 6 m, so a long kerb follows the ground)
      const P = ring.map(r => [r[0], r[1], r[6], r[7]]), up = raised(P, low, high); ring.forEach(r => { r[4] = low(r[0], r[1]); });
      const i0 = pos.length / 3; ring.forEach(([x, z, ox, oz, g, k]) => { for (let s = 0; s < 3; s++) for (const e of [s, s + 1]) { const [d, y] = SEC[e], m = s === 0 ? [-ox, 0.15, -oz] : s === 1 ? [0, 1, 0] : [ox * 0.7, 1, oz * 0.7], l = Math.hypot(...m); pos.push(x + ox * d, g + (y > 0 ? (y + 0.02) * k - 0.02 : y), z + oz * d); nrm.push(m[0] / l, m[1] / l, m[2] / l); } });
      for (let i = 0; i + 1 < ring.length; i++) if (!up[i] && !up[i + 1]) { const p = ring[i], q = ring[i + 1]; runs.push(p[0], p[1], q[0], q[1], p[4], q[4], p[5], q[5]); for (let s = 0; s < 3; s++) { const a = i0 + i * 6 + s * 2, b = a + 6; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx: new Uint32Array(idx), runs: new Float32Array(runs) };
  };
  const mat = styleMat(CURB_COL, CURB_COL, 0, 1, { side: THREE.DoubleSide }), mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat), tiles = new Map(); mesh.frustumCulled = false; let last = '', want = [];
  const merge = () => {
    let n = 0, m = 0; for (const t of tiles.values()) { n += t.pos.length; m += t.idx.length; } const P = new Float32Array(n), N = new Float32Array(n), I = new Uint32Array(m); let o = 0, e = 0;
    for (const t of tiles.values()) { P.set(t.pos, o); N.set(t.nrm, o); for (let i = 0; i < t.idx.length; i++) I[e + i] = t.idx[i] + o / 3; o += t.pos.length; e += t.idx.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); mesh.geometry.dispose(); mesh.geometry = g;
  };
  const near = (k, pos, r) => Math.hypot(Math.max(k.box[0] - pos.x, 0, pos.x - k.box[2]), Math.max(k.box[1] - pos.z, 0, pos.z - k.box[3])) < r;
  const update = (pos, all = false) => {
    const key = `${Math.round(pos.x / 16)},${Math.round(pos.z / 16)}`; let gone = false;
    if (key !== last) { last = key; want = PAVING.filter(k => k.kerbs.length && near(k, pos, RAD)); for (const k of tiles.keys()) if (!near(k, pos, RAD + 60)) { tiles.delete(k); gone = true; } }
    let built = false; for (const k of want) { if (tiles.has(k)) continue; tiles.set(k, build(k)); built = true; if (!all) break; }
    if (built || gone) merge();
  };
  // How high the drawn kerb is at (x, z), for what rolls over it (the scooter), or -1e9 where there is none. A wheel asks some 40 times
  // a picture, so the pieces within 3.5 m wait in a short list, made anew when the place asked about is 1.8 m on.
  const close = []; let cx = 1e9, cz = 1e9;
  const top = (x, z) => {
    if (Math.abs(x - cx) > 1.8 || Math.abs(z - cz) > 1.8) {
      cx = x; cz = z; close.length = 0;
      for (const [c, { runs: R }] of tiles) if (near(c, { x, z }, 3.5)) for (let i = 0; i < R.length; i += 8) {
        const ax = R[i], az = R[i + 1], dx = R[i + 2] - ax, dz = R[i + 3] - az, L = Math.hypot(dx, dz); if (L < 1e-4) continue; const t = Math.min(L, Math.max(0, ((x - ax) * dx + (z - az) * dz) / L));
        if (Math.hypot(x - ax - dx / L * t, z - az - dz / L * t) < 3.5) close.push([ax, az, dx / L, dz / L, L, R[i + 4], R[i + 5], R[i + 6], R[i + 7]]);
      }
    }
    let h = -1e9;
    for (const [ax, az, ux, uz, L, g0, g1, k0, k1] of close) {
      const px = x - ax, pz = z - az; if (px * uz - pz * ux < 0) continue; const t = Math.min(L, Math.max(0, px * ux + pz * uz)), d = Math.hypot(px - ux * t, pz - uz * t); if (d > SEC[3][0]) continue; // (on its pavement side; at a corner round it)
      const s = d < SEC[1][0] ? 0 : d < SEC[2][0] ? 1 : 2, y = SEC[s][1] + (SEC[s + 1][1] - SEC[s][1]) * (d - SEC[s][0]) / (SEC[s + 1][0] - SEC[s][0]), w = t / L, k = k0 + (k1 - k0) * w;
      h = Math.max(h, g0 + (g1 - g0) * w + (y > 0 ? (y + 0.02) * k - 0.02 : y));
    }
    return h;
  };
  return { mesh, update, top };
}

// Lane markings on car roads are real geometry (thin strips draped on the road), not paint: a 12 cm line cannot live
// in a 12-25 cm texel. Laid out from each road's OSM cross-section (tools/roadwidth.py): kerb to kerb are parking, bike
// lane, the backward lanes, the forward lanes, bike lane, parking. Two-way roads get a double yellow centre line, lanes
// running the same way a dashed white divider, bike lanes a solid white line. Lanes share whatever width is left once
// bike lanes and parking are taken. The shader keeps a line at least a pixel wide (and fades it by as much), so it
// neither aliases nor shimmers at distance, and antialiases its own edges.
const offsetLine = (p, d) => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return [q[0] - dz / l * d, q[1] + dx / l * d];
});
export const laneMat = () => new THREE.ShaderMaterial({ // (a function of its own: warm-up.js has the shader built ahead)
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  uniforms: { ...U },
  vertexShader: /* glsl */`attribute vec4 aAcross; attribute float aKind; varying vec3 vWorld; varying float vSide, vAlpha, vKind;
    void main(){ vec3 wp = position; float d = distance(wp, cameraPosition), hw = max(aAcross.z, d * 0.0007); // never thinner than about a pixel
      wp.xz += aAcross.xy * aAcross.w * hw; wp.y += d * 0.0004; vWorld = wp; vSide = aAcross.w; vKind = aKind;
      vAlpha = aAcross.z / hw * (1.0 - smoothstep(380.0, 520.0, d)); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
  fragmentShader: /* glsl */`${FOG}${SHADOW}
    uniform vec3 uLightDir, uShadeColor, uSunTint; uniform float uShade;
    varying vec3 vWorld; varying float vSide, vAlpha, vKind;
    ${LIGHT}
    ${NOISE}
    void main(){
      float a = vAlpha * (1.0 - smoothstep(1.0 - 1.5 * fwidth(vSide), 1.0, abs(vSide)));
      float wear = vnoise(vWorld.xz * 0.9) * 0.6 + vnoise(vWorld.xz * 3.7 + 4.0) * 0.4; // road paint scuffs thin in soft patches
      a *= mix(0.72, 0.97, smoothstep(0.3, 0.6, wear));
      vec3 col = vKind > 0.5 ? vec3(0.86, 0.64, 0.17) : vec3(0.9, 0.89, 0.84);
      if (vKind > 1.5) { // ties, one every 0.6 m, melting into an even tone where they get finer than the pixels
        float w = fwidth(vKind) / 0.6, t = abs(fract((vKind - 2.0) / 0.6) - 0.5), tie = 1.0 - smoothstep(0.2 - 0.7 * w, 0.2 + 0.7 * w, t), n = floor((vKind - 2.0) / 0.6);
        a = vAlpha * (1.0 - smoothstep(1.0 - 1.5 * fwidth(vSide), 1.0, abs(vSide))) * mix(tie, 0.4, smoothstep(0.35, 0.8, w)); col = vec3(0.30, 0.255, 0.22) * (0.9 + 0.2 * vnoise(vec2(n * 1.7, vWorld.x)));
      }
      gl_FragColor = vec4(applyFog(light(col, vec3(0.0, 1.0, 0.0), 0.0), vWorld), a);
    }`,
});
// what is left of a street's line without its gaps, [from, how long, from, how long ...] in metres along it
const pieces = (p, gaps) => {
  if (!gaps) return [p]; const S = [0], out = []; for (let i = 1; i < p.length; i++) S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const at = s => { let i = 1; while (i < p.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; };
  for (let i = 0, s = 0; i <= gaps.length; i += 2) { const e = gaps[i] ?? S.at(-1); if (e - s > 0.2) out.push([at(s), ...p.filter((_, j) => S[j] > s + 0.01 && S[j] < e - 0.01), at(e)]); s = e + gaps[i + 1]; }
  return out;
};
// low, high(x, z, dx, dz): the height a line running that way lies at, under a bridge or over it. cross, gapOf, gapAt, gapLen: the crosswalks, and where the lines of a street stop (tools/place.mjs); tracks: railway lines, [[x, z] ...], always on the land itself
export function laneMarkings({ low, high }, { cross: crossings, gapOf, gapAt, gapLen }, tracks = [], land = low) {
  const CELL = 800, STEP = 5, cells = new Map();
  const cell = (x, z) => { const k = Math.floor(x / CELL) * 100003 + Math.floor(z / CELL); let c = cells.get(k); if (!c) cells.set(k, c = { P: [], N: [], C: [], I: [] }); return c; };
  const deck = (x, z, dx, dz) => high(x, z, dx, dz) ?? low(x, z);
  const quad = (ax, az, bx, bz, hw, col, at = low) => { // one strip segment: both ends carry the across direction and half width
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1e-3) return;
    const c = cell((ax + bx) / 2, (az + bz) / 2), i0 = c.P.length / 3, nx = -dz / l, nz = dx / l;
    for (const [x, z, e] of [[ax, az, 0], [bx, bz, l]]) { const y = at(x, z, dx, dz) + 0.03; for (const sgn of [-1, 1]) { c.P.push(x, y, z); c.N.push(nx, nz, hw, sgn); c.C.push(col < 2 ? col : col + e); } }
    c.I.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
  };
  const line = (p, hw, col, dash = null) => { // walk the polyline in STEP pieces (so it follows the ground); dash = [on, off] m
    let s = 0; const Q = [], from = [], cuts = p.slice(1).map((b, k) => Math.max(1, Math.ceil(Math.hypot(b[0] - p[k][0], b[1] - p[k][1]) / STEP))); // points along it, to tell what lies up on a highway
    cuts.forEach((m, k) => { const [ax, az] = p[k], [bx, bz] = p[k + 1]; from.push(Q.length); for (let i = 0; i < m; i++) Q.push([ax + (bx - ax) * i / m, az + (bz - az) * i / m, bx - ax, bz - az]); });
    if (p.length > 1) Q.push([...p.at(-1), Q.at(-1)[2], Q.at(-1)[3]]); const up = raised(Q, low, high), over = (k, t) => { const i = from[k] + Math.min(cuts[k] - 1, Math.floor(t * cuts[k])); return up[i] && up[i + 1] ? deck : low; };
    for (let k = 0; k + 1 < p.length; k++) {
      const [ax, az] = p[k], [bx, bz] = p[k + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-3) continue;
      for (let t = 0; t < L;) {
        let e = Math.min(L, t + STEP), on = true;
        if (dash) { const ph = (s + t) % (dash[0] + dash[1]); on = ph < dash[0]; e = Math.min(e, t + (on ? dash[0] - ph : dash[0] + dash[1] - ph) + 1e-4); }
        if (on) quad(ax + (bx - ax) * t / L, az + (bz - az) * t / L, ax + (bx - ax) * e / L, az + (bz - az) * e / L, hw, col, over(k, (t + e) / 2 / L));
        t = e;
      }
      s += L;
    }
  };
  const gaps = new Map(); gapOf.forEach((w, i) => { if (!gaps.has(w)) gaps.set(w, []); gaps.get(w).push(gapAt[i] / 10, gapLen[i] / 10); });
  ROADS.forEach(({ w, cls, p, lanes: L }, i) => {
    if (cls !== 1 || !L) return;
    const n = L.back + L.fwd, half = w / 2 - 0.3; // 0.3 m gutter each side
    if (!n) return;
    let x = -half + (L.pl ? 2.2 : 0) + (L.bl ? 1.7 : 0);
    const lw = (half - (L.pr ? 2.2 : 0) - (L.br ? 1.7 : 0) - x) / n;
    if (lw < 2.4) return; // squeezed by a mapped sidewalk: paint nothing rather than lanes that don't fit
    const P = pieces(p, gaps.get(i)), along = (x, hw, col, dash) => { for (const q of P) line(offsetLine(q, x), hw, col, dash); };
    if (L.bl > 1) for (const e of [-0.13, 0.13]) along(-L.bl / 10 + e, 0.065, 1); else if (L.bl) along(x, 0.07, 0); // (over 1: a bike lane against the traffic, behind a double yellow this many decimetres left of the middle)
    for (let k = 1; k < n; k++) {
      x += lw;
      if (k === L.back) { along(x - 0.13, 0.065, 1); along(x + 0.13, 0.065, 1); } // double yellow
      else along(x, 0.075, 0, [3, 9]);
    }
    if (L.br) along(x + lw, 0.07, 0);
  });
  // crosswalks: broad bars along the traffic, or a pair of lines across the road; from kerb to kerb (tools/place.mjs)
  for (let i = 0; i < crossings.length; i += 5) {
    const ax = crossings[i] / 10, az = crossings[i + 1] / 10, dx = crossings[i + 2] / 10 - ax, dz = crossings[i + 3] / 10 - az, L = Math.hypot(dx, dz), tx = dx / L, tz = dz / L;
    if (crossings[i + 4]) { const n = Math.max(2, Math.floor((L - 0.4) / 1.2)), o = (L - (n - 1) * 1.2) / 2; for (let i = 0; i < n; i++) { const s = o + i * 1.2, x = ax + tx * s, z = az + tz * s; quad(x - tz * 1.5, z + tx * 1.5, x + tz * 1.5, z - tx * 1.5, 0.3, 0); } }
    else for (const e of [-1.5, 1.5]) line([[ax + tx * 0.35 - tz * e, az + tz * 0.35 + tx * e], [ax + tx * (L - 0.35) - tz * e, az + tz * (L - 0.35) + tx * e]], 0.15, 0);
  }
  for (const p of tracks) { let s = 0; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 10); for (let k = 0; k < n; k++, s += L / n) quad(ax + (bx - ax) * k / n, az + (bz - az) * k / n, ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n, 1.3, 2 + s % 0.6, land); } } // (kind 2 and up: ties, counted in metres along the track)
  const group = new THREE.Group(), mat = laneMat(); group.name = 'lane markings';
  for (const c of cells.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); g.setAttribute('aAcross', new THREE.Float32BufferAttribute(c.N, 4)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(c.C, 1));
    g.setIndex(c.I); g.computeBoundingSphere(); g.boundingSphere.radius += 2;
    const m = new THREE.Mesh(g, mat); m.renderOrder = 1; group.add(m);
  }
  cells.clear(); group.userData.update = pos => { for (const m of group.children) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - pos.x, b.center.z - pos.z) < b.radius + 540; } }; // lines fade out by 520 m
  return group;
}

// ---- the ground's material
// Grass blade colours, shared by the blades and the ground beneath them so gaps never show "floor".
const LUSH = FOLIAGE.grass.lush, DRY = FOLIAGE.grass.dry; // shared by the grass blades and the ground paint under them
// GLSL: blend weight of the high-res local window (fades out over its outer 8%).
// GLSL: how much of a window's paint shows at p: all of it inside, fading out over a twelfth of its width along the edges of what may be shown (R: x0, z0, x1, z1).
export const WINDOW_W = /* glsl */`float windowW(vec2 p, vec4 R, float S){ vec2 e = min(p - R.xy, R.zw - p); return smoothstep(0.0, 0.08 * S, min(e.x, e.y)); }`;
// GLSL: smooth reconstruction of the painted ground up close. Plain bilinear turns each texel into a visible
// facet once it covers 20+ px (saw-tooth path and lawn edges); a cubic B-spline (4 taps) gives smooth curved borders
// that stay crisp. Those end where the texels are small (SMOOTH), and a card has to guess how a read's place runs across the
// screen when it stands inside a check that pixels side by side decide differently: along the rings 70, 140 and 200 m off
// it guessed otherwise in every frame, and the ground sparkled. So it is told (gx, gy). Many phones' chips are slow at reads
// that are told: there the smooth ones never end instead, and there is nothing to guess (standing on it, little ground is that far off).
const CUBIC = /* glsl */`${isMobile() ? `
#define SMOOTH(d) true
#define READ(t, uv, gx, gy) texture2D(t, uv)` : `
#define SMOOTH(d) (cd < d)
#define READ(t, uv, gx, gy) textureGrad(t, uv, gx, gy)`}
vec4 cubicW(float v){ vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v, s = n * n * n; float x = s.x, y = s.y - 4.0 * s.x, z = s.z - 4.0 * s.y + 6.0 * s.x; return vec4(x, y, z, 6.0 - x - y - z) / 6.0; }
vec4 texBspline(sampler2D t, vec2 uv, float N, vec2 gx, vec2 gy){
  uv = uv * N - 0.5; vec2 f = fract(uv); uv -= f;
  vec4 xc = cubicW(f.x), yc = cubicW(f.y), c = uv.xxyy + vec2(-0.5, 1.5).xyxy, s = vec4(xc.xz + xc.yw, yc.xz + yc.yw);
  vec4 o = (c + vec4(xc.yw, yc.yw) / s) / N; float sx = s.x / (s.x + s.y), sy = s.z / (s.z + s.w);
  return mix(mix(READ(t, o.yw, gx, gy), READ(t, o.xw, gx, gy), sx), mix(READ(t, o.yz, gx, gy), READ(t, o.xz, gx, gy), sx), sy); }`;
export function groundMat(gp, turfFar) {
  const C = hex => ({ value: new THREE.Color(hex) }), G = FOLIAGE.grass;
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uGround: { value: gp.gTex }, uMaskTex: { value: gp.mTex }, uGroundL: { value: gp.lgTex }, uRectL: { value: gp.rectL },
      uGroundM: { value: gp.mgTex }, uMaskM: { value: gp.mmTex }, uRectM: { value: gp.rectM },
      uRect: { value: new THREE.Vector3(GX0, GZ0, GS) }, uField: C(FIELD), uAsphalt: C(ASPHALT),
      uTurfFar: turfFar, uGustK: { value: new THREE.Vector2(G.shared.gust, G.shared.sheen) },
      uLitter: litter, uLushA: C(LUSH[0]), uLushB: C(LUSH[1]), uLushS: C(LUSH[2]), uDryA: C(DRY[0]), uDryB: C(DRY[1]), uDryS: C(DRY[2]) },
    vertexShader: /* glsl */`varying vec3 vWorld, vN;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */`${FOG}${SHADOW}
    uniform vec3 uLightDir, uShadeColor, uSunTint, uField, uAsphalt, uLushA, uLushB, uLushS, uDryA, uDryB, uDryS; uniform float uShade, uTime;
    uniform sampler2D uGround, uMaskTex, uGroundL, uGroundM, uMaskM; uniform vec3 uRect, uTurfFar; uniform vec4 uRectL, uRectM; uniform vec2 uWind, uGustK;
    varying vec3 vWorld, vN;
    ${LIGHT}
    ${WINDOW_W}
    ${CUBIC}
    ${NOISE}${GROUND_LEAVES.head}
    void main(){
      vec2 p = vWorld.xz, uv = (p - uRect.xy) / uRect.z;
      bool inside = all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)));
      float cd = distance(vWorld, cameraPosition);
      // paint: the campus texture, the 1 km window over it, the sharp local window over that (B-spline where texels
      // get big on screen: no texel stairs). mask: campus (lush in G), the 1 km window's presence and class over it.
      vec3 col = texture2D(uGround, uv).rgb; vec4 mg = texture2D(uMaskTex, uv); if (!inside) { col = uField; mg = vec4(1.0, 1.0, 0.0, 1.0); }
      vec2 mk = mg.rb, dx = dFdx(p), dy = dFdy(p), mx = dx / ${MID_S}.0, my = dy / ${MID_S}.0, lx = dx / ${NEAR_S}.0, ly = dy / ${NEAR_S}.0;
      vec2 um = p / ${MID_S}.0, ul = p / ${NEAR_S}.0; float wm = windowW(p, uRectM, ${MID_S}.0), wl = windowW(p, uRectL, ${NEAR_S}.0); // (their textures wrap round)
      if (wm > 0.0) {
        mk = mix(mk, (SMOOTH(140.0) ? texBspline(uMaskM, um, ${MID_N}.0, mx, my) : READ(uMaskM, um, mx, my)).rb, wm);
        if (wl < 1.0) col = mix(col, (SMOOTH(200.0) ? texBspline(uGroundM, um, ${MID_N}.0, mx, my) : READ(uGroundM, um, mx, my)).rgb, wm);
      }
      float cls = mk.y; if (wl > 0.0) { vec4 near = SMOOTH(70.0) ? texBspline(uGroundL, ul, ${LOCAL_N}.0, lx, ly) : READ(uGroundL, ul, lx, ly); col = mix(col, near.rgb, wl); cls = mix(cls, near.a, wl); } // (its class is the finer one)
      float p120 = vnoise(p / 120.0), p45 = vnoise(p / 45.0 + 7.0), p12 = vnoise(p / 12.0 + 3.0);
      col *= mix(vec3(1.04, 1.0, 0.9), vec3(0.94, 1.0, 1.04), p120 * 0.7 + p45 * 0.3);   // paint: warm/cool tint drift
      col *= 0.92 + 0.1 * p45 + 0.06 * p12;                                              // and value blotches
      // Surface class, thresholded with a pixel of antialiasing: these edges are vector-crisp however close you stand.
      float aw = clamp(fwidth(cls) * 0.8, 0.003, 0.2);
      float paved = smoothstep(0.25 - aw, 0.25 + aw, cls), asph = smoothstep(0.75 - aw, 0.75 + aw, cls);
      // Turf, in the grass dabs' own colours (nature.js).
      vec2 wd = normalize(uWind), mow;
      float detail = 1.0 - smoothstep(70.0, 180.0, cd);
      // (Per pixel this shader is the frame's largest cost, and most of it is turf noise: each term below is skipped where its
      // weight is exactly 0, so the picture is the same to the bit. TURF_REF: the plain version, for checking that.)
      #ifdef TURF_REF
      float lush = lushWarpRef(p, mg.g, detail * smoothstep(0.72, 0.97, mk.x)), te = turfCover(p, mk.x, lush) * (1.0 - paved), bn = turfBareN(p);
      #else
      float lush = 0.0, te = 0.0, bn = 0.0;
      if (paved < 1.0) { lush = lushWarp(p, mg.g, detail * smoothstep(0.72, 0.97, mk.x)); if (lush < 1.0) bn = turfBareN(p); te = turfCoverB(p, mk.x, lush, bn) * (1.0 - paved); }
      #endif
      // paved walks: calm, with a faintly darker edge. Bare dirt patches: a darker rim inside their outline, a few pebbles.
      col *= 1.0 - 0.09 * paved * smoothstep(0.47, 0.3, mk.y);
      if (lush < 1.0 && paved < 1.0) { float peb = smoothstep(0.8, 0.84, vnoise(p * 6.3 + 1.0)) * smoothstep(60.0, 20.0, cd);
        col *= 1.0 - smoothstep(0.66, 0.68, bn) * (1.0 - lush) * (0.14 * smoothstep(0.72, 0.68, bn) + 0.16 * peb); }
      if (te > 0.0) {
        // one paint with the dabs (nature.js grass): the half-tone mix in its patch and clump tint, lighter inside a gust
        float near = 1.0 - smoothstep(22.0, 55.0, cd); vec3 clump = near > 0.0 ? turfClump(p) : vec3(0.5), tint = turfTint(p, lush, clump, near > 0.0 ? near * turfClumpK(length(gClumpTo)) : 0.0, mow);
        vec3 turf = turfColor(mix(uDryB, uLushB, lush), mix(uDryS, uLushS, lush), tint, gustAt(p, wd, uTime * uGustK.x), uGustK.y);
        if (near > 0.0) turf = mix(turf, mix(uDryA, uLushA, lush) * tint, mix(0.6, 0.4, lush) * near * turfHeart(lush, mow, clump)); // the shaded heart of a tuft, between its dabs
        #ifdef TURF_REF
        turf *= 1.0 + mix(0.1, 0.04, lush) * (1.0 - smoothstep(30.0, 85.0, cd)) * (1.0 - 0.5 * mow.x) * turfBrush(p, wd); // brushed along the wind
        turf *= 1.0 - 0.16 * turfRim(p, lush) - 0.22 * lush * smoothstep(0.04, 0.22, mk.y); // darker toward a dirt patch; lawn: a trimmed, darker edge a few cm wide
        #else
        if (cd < 85.0) turf *= 1.0 + mix(0.1, 0.04, lush) * (1.0 - smoothstep(30.0, 85.0, cd)) * (1.0 - 0.5 * mow.x) * turfBrush(p, wd); // brushed along the wind
        turf *= 1.0 - 0.16 * (lush < 1.0 ? smoothstep(0.6, 0.66, bn) * (1.0 - lush) : 0.0) - 0.22 * lush * smoothstep(0.04, 0.22, mk.y); // (turfRim) darker toward a dirt patch; lawn: a trimmed, darker edge a few cm wide
        #endif
        col = mix(col, turf, te);
      }
      // Asphalt is a material, not paint: one calm grey with broad soft wear and a paler, worn margin along its edge.
      if (asph > 0.0) {
        float wear = vnoise(p * 0.055 + 11.0) * 0.55 + vnoise(p * 0.21 + 4.0) * 0.45;
        vec3 ac = uAsphalt * (0.93 + 0.14 * wear) * (1.0 + 0.1 * smoothstep(1.0, 0.8, mk.y));
        col = mix(col, ac, asph);
      }${GROUND_LEAVES.main}
      // steep ground (a cut beside a sunken road, a terrace edge): a concrete retaining wall in courses, not a slope with paths
      // smeared down it. By the facet's own slope (vertex normals are smoothed); a bank of grass stays grass up to some 45 degrees,
      // and there the smoothed slope decides, or a long bank would be a patchwork of green and concrete triangles
      float wall = mix(smoothstep(0.86, 0.72, abs(normalize(cross(dFdx(vWorld), dFdy(vWorld))).y)), smoothstep(0.74, 0.62, normalize(vN).y), te);
      if (wall > 0.0) {
        float course = smoothstep(0.0, 0.04, abs(fract(vWorld.y / 0.6) - 0.5) - 0.44);
        col = mix(col, vec3(0.42, 0.39, 0.33) * (0.92 + 0.1 * vnoise(p * 2.5 + vWorld.y)) * (1.0 - 0.22 * course), wall);
      }
      gl_FragColor = vec4(applyFog(light(col, normalize(vN), 0.0), vWorld), 1.0);
    }`,
  });
}

// Where grass grows, for the blades (nature.js grassLayer): the city's mask, the 1 km window over it; the sample's lush is kept.
// field: the height field of terrain.js. (Its text is all warm-up.js needs to have the grass shaders built ahead: gp may be empty there.)
export const turfField = (gp, field) => ({ height: field, lush: { glsl: name => `float ${name}(vec2 p){ return gLushRaw; }\n` }, mask: {
  uniforms: { uMaskTex: { value: gp.mTex }, uMaskRect: { value: new V3(GX0, GZ0, GS) }, uMaskM: { value: gp.mmTex }, uRectM: { value: gp.rectM } },
  glsl: name => /* glsl */`uniform sampler2D uMaskTex, uMaskM; uniform vec3 uMaskRect; uniform vec4 uRectM;
    ${WINDOW_W}
    float gLushRaw;
    float ${name}(vec2 p){ // no blades on steep cuts (drawn as retaining walls); terrainH is the height field's, emitted first
      vec2 uv = (p - uMaskRect.xy) / uMaskRect.z, um = p / ${MID_S}.0; float wm = windowW(p, uRectM, ${MID_S}.0);
      vec4 m = any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0))) ? vec4(1.0, 1.0, 0.0, 1.0) : texture2D(uMaskTex, uv);
      gLushRaw = m.g; if (wm > 0.0) m.r = mix(m.r, texture2D(uMaskM, um).r, wm);
      if (m.r < 0.5) return 0.0; // paving, water, buildings: nothing more to work out
      float h = terrainH(p); gTurfGrad = vec2(terrainH(p + vec2(0.6, 0.0)) - h, terrainH(p + vec2(0.0, 0.6)) - h) / 0.6; // (nature.js: the dabs are lit as this slope is)
      return m.r * smoothstep(1.2, 0.9, length(gTurfGrad)); }\n`,
} });
