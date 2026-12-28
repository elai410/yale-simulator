// The forest: thousands of trees at three levels of detail, re-picked as you travel.
import * as THREE from 'three';
import { U, FOG, SHADOW, CAMFADE, TOON } from './kit.js';
import { FOLIAGE_GLSL } from './trees.js';
import { crownSnow, FAR_MIXES } from './season.js';
import { blobSectors } from './far-lod.js';
import { isMobile } from './touch.js';

const V3 = THREE.Vector3, SMALL = isMobile();

// Trees draw in three tiers, re-picked every 25 m of travel, each handing over with a dithered crossfade:
//   full Genshin canopies (instanced cards) within LOD.full,
//   8-view baked impostors (one billboard each, the two nearest views blended) out to LOD.imp,
//   one cheap canopy blob each, sized from the LiDAR crown, out to LOD.far.
// Shrub sets (`bush`) only draw up close, within LOD.bush.
export const SUN_EXTENT = 150; // half-width of the sun's shadow box (createApp's sun.extent)
export const LOD = { full: 220, imp: 650, far: 1500, bush: 130, props: 1 };
const PALM_K = 1.4, BAND = 0.8, IMP_BAND = 0.88;
export const LEAF_R = 340;
const MAX_INST = 2500, MAX_IMP = 40000, MAX_FAR = 18000, MAX_BUSH = 6000;

// ---- impostor atlas: each prototype rendered from 8 azimuths (horizontal, orthographic) into one row
const IMP_VIEWS = 8, IMP_CELL = SMALL ? 128 : 256; // (phones: a quarter of the atlas; far trees are a few pixels tall there)
// Trees whose materials can write a G-buffer (trees.js crownMaterial / barkMaterial: uBake) are baked unlit: albedo
// into the colour atlas, the soft crown normal (its length carries the ambient occlusion) and a leaf/bark flag into a
// half-size second atlas. Their impostors are lit when drawn, with the same light model as the full trees, so they
// turn with their tree, follow the time of day for free and never need re-baking. Anything else  is
// baked lit, as before, and re-baked (rebake) when the time of day moves the sun: the night grade, fog and sun
// shadows are switched off while baking (impostors get them at draw time).
function bakeImpostors(renderer, protos, atlas = null, only = null) { // only: re-bake just that row (spreads the cost)
  const baked = protos.map((p, i) => ({ p, i })).filter(({ p }) => !p.bush);
  if (!atlas) {
    const rt = new THREE.WebGLRenderTarget(IMP_VIEWS * IMP_CELL, baked.length * IMP_CELL, { type: THREE.HalfFloatType });
    const rtN = new THREE.WebGLRenderTarget(IMP_VIEWS * IMP_CELL / 2, baked.length * IMP_CELL / 2);
    for (const t of [rt, rtN]) { t.texture.generateMipmaps = true; t.texture.minFilter = THREE.LinearMipmapLinearFilter; t.texture.magFilter = THREE.LinearFilter; }
    atlas = { tex: rt.texture, texN: rtN.texture, rows: baked.length, info: new Map(), rt, rtN };
  }
  const { rt, rtN, info } = atlas;
  const saved = ['uGradeAmt', 'uLampAmt', 'uFogNear', 'uFogFar', 'uShadowOn', 'uCloudShadow'].map(k => [k, U[k].value]), fogX = U.uFogExp.value.x;
  U.uGradeAmt.value = 0; U.uLampAmt.value = 0; U.uFogNear.value = 1e6; U.uFogFar.value = 2e6; U.uShadowOn.value = 0; U.uCloudShadow.value = 0; U.uFogExp.value.x = 0;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  const prevClear = renderer.getClearColor(new THREE.Color()), prevAlpha = renderer.getClearAlpha(), prevFocus = U.uFocus.value.clone();
  const flat = new THREE.Color().setRGB(0.5, 0.5, 0.5);
  if (only === null) { renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.setRenderTarget(rtN); renderer.setClearColor(flat, 1); renderer.clear(); }
  baked.forEach(({ p, i }, row) => {
    if (only !== null && row !== only) return;
    const drawn = p.group.children.filter(m => m.layers.mask & 1), gbuf = drawn.every(m => m.material.uniforms.uBake);
    const box = new THREE.Box3().setFromObject(p.group), leaf = (p.leaves?.material.uniforms.uLeaf.value ?? 0) * Math.sqrt(p.leaves?.material.uniforms.uAspect?.value ?? 1); // elliptical cards reach wider
    const R = Math.max(-box.min.x, box.max.x, -box.min.z, box.max.z) + leaf, y0 = Math.min(box.min.y, 0) - 0.3, H = box.max.y + leaf - y0;
    const pad = 1.06, D = R * 2 + 30;
    const tints = p.group.children.map(m => m.material.uniforms).map(u => [u, u.uTint?.value, u.uTintVar?.value, u.uLodFade?.value.clone()]);
    for (const [u] of tints) { if (u.uTint) u.uTint.value = 0; if (u.uTintVar) u.uTintVar.value = 0; if (u.uLodFade) u.uLodFade.value.set(0, 0, 0); }
    const one = drawn.map(m => { const im = new THREE.InstancedMesh(m.geometry, m.material, 1); im.setMatrixAt(0, m.matrix); im.frustumCulled = false; return im; }); scene.add(...one); // (instanced, as the forest draws them: the same shaders)
    for (const [target, mode, k] of gbuf ? [[rt, 1, 1], [rtN, 2, 0.5]] : [[rt, 0, 1]]) {
      if (gbuf) for (const m of drawn) m.material.uniforms.uBake.value = mode;
      renderer.setClearColor(...(mode === 2 ? [flat, 1] : [0x000000, 0]));
      for (let v = 0; v < IMP_VIEWS; v++) {
        const th = v / IMP_VIEWS * Math.PI * 2;
        cam.left = -R * pad; cam.right = R * pad; cam.bottom = y0; cam.top = y0 + H * pad; cam.updateProjectionMatrix();
        cam.position.set(Math.sin(th) * D, 0, Math.cos(th) * D); cam.lookAt(0, 0, 0);
        U.uFocus.value.copy(cam.position).multiplyScalar(3); // "character" behind the lens: no camera-clearing fades
        target.viewport.set(v * IMP_CELL * k, row * IMP_CELL * k, IMP_CELL * k, IMP_CELL * k); target.scissor.copy(target.viewport); target.scissorTest = true;
        renderer.setRenderTarget(target); if (only !== null) renderer.clear(); renderer.render(scene, cam);
      }
      target.scissorTest = false; target.viewport.set(0, 0, target.width, target.height);
    }
    if (gbuf) for (const m of drawn) m.material.uniforms.uBake.value = 0;
    scene.remove(...one); for (const im of one) im.dispose();
    for (const [u, t, tv, lf] of tints) { if (u.uTint) u.uTint.value = t; if (u.uTintVar) u.uTintVar.value = tv; if (lf) u.uLodFade.value.copy(lf); }
    info.set(i, { row, R: R * pad, y0, H: H * pad, gbuf });
  });
  renderer.setRenderTarget(null); renderer.setClearColor(prevClear, prevAlpha); U.uFocus.value.copy(prevFocus);
  for (const [k, v] of saved) U[k].value = v; U.uFogExp.value.x = fogX;
  return atlas;
}
// One camera-facing (around Y) quad per tree; blends the two baked views nearest the viewing azimuth (in the tree's
// own frame, so the impostor shows the side of the tree you are looking at), lights it like the full tree, applies
// the per-tree hue, and crossfades in/out over the full->impostor and impostor->blob bands.
// Every species shares the one mesh (one draw call): the instance carries its atlas row in the unused corner of its
// matrix (m[3]), and the row looks up its cell size, light tints and crossfade bands.
const ROWS = 16; // room for so many species (the shader's text is the same however many grow here: warm-up.js has it built before they are)
export function impostorMat(atlas, protos) {
  const rows = [...atlas.info.entries()].sort((a, b) => a[1].row - b[1].row), one = new V3(1, 1, 1), N = ROWS; if (rows.length > N) throw new Error('forest: more species than the impostors have room for');
  const lu = rows.map(([k]) => protos[k].leaves?.material.uniforms), all = f => Array.from({ length: N }, (_, i) => rows[i] ? f(rows[i][1], lu[i]) : f({ R: 0, y0: 0, H: 0 }, null));
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uAtlas: { value: atlas.tex }, uAtlasN: { value: atlas.texN }, uRows: { value: atlas.rows }, uDimA: { value: all(f => new V3(f.R, f.y0, f.H)) },
      uBandA: { value: all(() => new THREE.Vector4()) }, uGbufA: { value: all(f => f.gbuf ? 1 : 0) }, uKSA: { value: all((f, u) => u?.uKS?.value ?? one) }, uKLA: { value: all((f, u) => u?.uKL?.value ?? one) } },
    vertexShader: /* glsl */`
      uniform vec3 uDimA[${N}], uKSA[${N}], uKLA[${N}]; uniform vec4 uBandA[${N}]; uniform float uGbufA[${N}];
      varying vec2 vUv; varying float vF, uRow, uGbuf; varying vec3 vWorld, vOrigin, vC0, vC2, uKS, uKL; varying vec4 uBand;
      void main(){
        int row = int(instanceMatrix[0].w + 0.5); vec3 uDim = uDimA[row];
        uRow = float(row); uGbuf = uGbufA[row]; uKS = uKSA[row]; uKL = uKLA[row]; uBand = uBandA[row];
        vec3 o = instanceMatrix[3].xyz; float sxz = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
        vec2 dh = normalize(cameraPosition.xz - o.xz + 1e-4);
        vec3 wp = o + vec3(dh.y, 0.0, -dh.x) * position.x * uDim.x * sxz + vec3(0.0, (uDim.y + position.y * uDim.z) * sy, 0.0);
        vC0 = uGbuf > 0.5 ? instanceMatrix[0].xyz / sxz : vec3(1.0, 0.0, 0.0); vC2 = uGbuf > 0.5 ? normalize(instanceMatrix[2].xyz) : vec3(0.0, 0.0, 1.0);
        vec3 d3 = vec3(dh.x, 0.0, dh.y);
        vF = mod(atan(dot(vC0, d3), dot(vC2, d3)) / (6.2831853 / ${IMP_VIEWS}.0) + ${IMP_VIEWS}.0, ${IMP_VIEWS}.0);
        vUv = vec2(position.x * 0.5 + 0.5, position.y); vWorld = wp; vOrigin = o;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: /* glsl */`${FOG}${SHADOW}${CAMFADE}
      uniform vec3 uLightDir, uShadeColor, uSunTint; uniform float uShade;
      ${TOON}${FOLIAGE_GLSL}
      uniform sampler2D uAtlas, uAtlasN; uniform float uRows;
      varying vec2 vUv; varying float vF, uRow, uGbuf; varying vec3 vWorld, vOrigin, vC0, vC2, uKS, uKL; varying vec4 uBand;
      vec2 cell(float i){ return vec2((mod(i, ${IMP_VIEWS}.0) + clamp(vUv.x, 0.004, 0.996)) / ${IMP_VIEWS}.0, (uRow + clamp(vUv.y, 0.004, 0.996)) / uRows); }
      void main(){
        float i0 = floor(vF), t = vF - i0; vec2 u0 = cell(i0), u1 = cell(i0 + 1.0);
        vec4 c = mix(texture2D(uAtlas, u0), texture2D(uAtlas, u1), t);
        if (c.a < 0.4) discard;
        treeLod(vOrigin, vec3(uBand.xy, -1.0)); treeLod(vOrigin, vec3(uBand.zw, 1.0)); // in from full trees, out to blobs
        vec3 col = c.rgb / c.a;
        if (uGbuf > 0.5) {
          vec4 g = mix(texture2D(uAtlasN, u0), texture2D(uAtlasN, u1), t);
          vec3 nl = g.rgb * 2.0 - 1.0, n = normalize(vC0 * nl.x + vec3(0.0, nl.y, 0.0) + vC2 * nl.z + 1e-5);
          float sh = cloudShadow(vWorld);
          vec3 leaf = foliageLight(treeTint(col, vOrigin.xz), uKS, uKL, n, sh, clamp((length(nl) - 0.35) / 0.65, 0.0, 1.0), normalize(vWorld - cameraPosition));
          vec3 bark = toonShade(col * (0.86 + 0.26 * fHash(vOrigin.xz + 1.3)), n, dot(n, uLightDir), sh, uShade * 0.85);
          leaf = ${crownSnow('leaf', 'col', 'n', 'sh', '0.6')}; col = mix(bark, leaf, smoothstep(0.25, 0.75, g.a));
        } else {
          float th = fHash(vOrigin.xz);
          col *= mix(vec3(1.06, 1.03, 0.86), vec3(0.88, 0.98, 1.05), th) * (0.92 + 0.14 * fract(th * 7.3));
        }
        gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
      }`,
  });
}
// Far canopy: one lumpy ellipsoid per tree, painted as a crown (light top, dark base, soft clumps) by the same light
// model. Its colour is the species' leaf colour, packed into the unused corner of the instance matrix (m[3]).
export function blobMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uLodFade: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */`
      varying vec3 vWorld, vN, vOrigin, vAlb, vLocal;
      void main(){
        mat4 M = instanceMatrix; float code = M[0].w; M[0].w = 0.0;
        vAlb = vec3(floor(code / 65536.0), mod(floor(code / 256.0), 256.0), mod(code, 256.0)) / 255.0;
        vec3 hp = fract((position * 23.0 + M[3].xzx) * 0.1031); hp += dot(hp, hp.zyx + 31.32); float h = fract((hp.x + hp.y) * hp.z);
        vec3 p = position * (0.84 + 0.3 * h); // lumps: no two crowns the same ball
        vec3 s2 = vec3(dot(M[0].xyz, M[0].xyz), dot(M[1].xyz, M[1].xyz), dot(M[2].xyz, M[2].xyz));
        vN = normalize(M[0].xyz * normal.x / s2.x + M[1].xyz * normal.y / s2.y + M[2].xyz * normal.z / s2.z);
        vec4 wp = modelMatrix * M * vec4(p, 1.0); vOrigin = M[3].xyz; vWorld = wp.xyz; vLocal = position;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`${FOG}${SHADOW}${CAMFADE}
      uniform vec3 uLightDir, uShadeColor, uSunTint;
      ${TOON}${FOLIAGE_GLSL}
      varying vec3 vWorld, vN, vOrigin, vAlb, vLocal;
      void main(){
        treeLod(vOrigin, uLodFade);
        { vec3 d = vLocal * 9.0 + vOrigin.xzx; float lf = sin(d.x + sin(d.y * 1.3)) * sin(d.y * 1.2 + 1.7) * sin(d.z * 1.1 + sin(d.x)); // the outline breaks into leaf clumps
          if (abs(dot(normalize(vN), normalize(vWorld - cameraPosition))) < 0.34 + 0.3 * lf) discard; }
        vec3 q = vLocal * 3.3 + vOrigin.xzx * 0.13;
        float nz = sin(q.x + sin(q.y * 1.3)) * sin(q.y + sin(q.z * 1.7)) * sin(q.z + sin(q.x * 1.1)); // soft clumps
        vec3 n = normalize(vN + vec3(0.0, 0.2 + 0.45 * nz, 0.0));
        float ao = smoothstep(-1.1, 0.25, vLocal.y) * (0.72 + 0.28 * nz);
        vec3 alb = treeTint(vAlb, vOrigin.xz) * (0.9 + 0.14 * nz);
        vec3 col = foliageLight(alb, ${FAR_MIXES}, n, cloudShadow(vWorld), ao, normalize(vWorld - cameraPosition));
        col = ${crownSnow('col', 'vAlb', 'n', 'cloudShadow(vWorld)', '0.6')};
        gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
      }`,
  });
}

export function forest(scene, protos, noCast, renderer, { ground, layers }) {
  const atlas = bakeImpostors(renderer, protos);
  const prelit = new Set([...atlas.info.values()].filter(inf => !inf.gbuf).map(inf => inf.row));
  atlas.rebake = (row = null) => { if (row === null ? prelit.size : prelit.has(row)) bakeImpostors(renderer, protos, atlas, row); }; // time of day: only the rows baked lit 
  const quad = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0);
  const canopy = new THREE.Scene(); canopy.userData.version = 0; canopy.matrixAutoUpdate = false; // komorebi: the crowns' blobs, drawn only into the canopy map (kit.js renderShadows)
  const sets = protos.map(({ group, leaves, always, bush, size, leaf, tall }, k) => {
    const cap = bush ? MAX_BUSH : MAX_INST;
    const parts = group.children.map(m => {
      const im = new THREE.InstancedMesh(m.geometry, m.material, cap);
      im.frustumCulled = false; im.count = 0; im.isLeaves = m === leaves; (m.userData.canopy ? canopy : scene).add(im);
      im.layers.mask = m.layers.mask; im.caster = !!m.userData.shadowOnly; // shadow-only casters (trees.js) stay on layer 1
      if (im.isLeaves) im.renderOrder = 2; // alpha-tested cards after all plain opaques (cheaper on tile GPUs)
      (layers[bush ? 'bushes' : im.isLeaves ? 'leaves' : 'treeBodies'] ??= []).push(im);
      if (im.isLeaves || bush || m.userData.noCast) noCast.push(im);
      return im;
    });
    const imp = atlas.info.get(k) ?? null; // its row in the impostor atlas
    const lc = new THREE.Color(leaf?.[1] ?? '#4f7a3c'), code = Math.round(lc.r * 255) * 65536 + Math.round(lc.g * 255) * 256 + Math.round(lc.b * 255); // far blob colour
    // drawn: what the camera sees, filled by view (cull). casters: the shadow-only parts, filled by place (castAround).
    const drawn = parts.filter(im => !im.caster), casters = parts.filter(im => im.caster);
    return { items: [], always, bush, parts, drawn, casters, imp, size, code, tall, cast: drawn.some(im => !noCast.includes(im)), shown: new Int32Array(cap).fill(-1), near: [] };
  });
  // Canopy blobs with smooth sphere normals: rounder (80 faces) out to MID_R, 20 faces beyond, where they are a
  // few pixels across. Both share one material, so the near/far switch is invisible.
  const blobMat = blobMaterial();
  const blobMesh = detail => {
    const g = new THREE.IcosahedronGeometry(1, detail), bp = g.attributes.position, bn = g.attributes.normal;
    for (let i = 0; i < bp.count; i++) { const l = Math.hypot(bp.getX(i), bp.getY(i), bp.getZ(i)); bn.setXYZ(i, bp.getX(i) / l, bp.getY(i) / l, bp.getZ(i) / l); }
    const m = new THREE.InstancedMesh(g, blobMat, MAX_FAR); m.frustumCulled = false; m.count = 0; scene.add(m); noCast.push(m); return m;
  };
  const blobs = [blobMesh(1), blobMesh(0)], blobCull = blobSectors(THREE, blobs, MAX_FAR);
  layers.blobs = blobs;
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new V3(), p = new V3();
  const plant = (k, x, z, sxz, sy, rot, h = 1, crown = 1) => {
    const y = ground(x, z) - 0.2;
    const m = mtx.compose(p.set(x, y, z), q.setFromEuler(e.set(0, rot, 0)), sc.set(sxz, sy, sxz)).toArray();
    const vr = sets[k].tall ? h * 0.42 : Math.min(crown * 0.85, h * 0.33), bm = sets[k].bush ? null : mtx.compose(p.set(x, y + h - vr, z), q.setFromEuler(e.set(0, rot, 0)), sc.set(crown, vr, crown)).toArray(); // blob spans the canopy, not the trunk
    if (bm) bm[3] = sets[k].code;
    const S = sets[k], H = S.size[0] * sy * 0.5, it = { x, z, m, bm, cy: y + H, r: Math.hypot(H, S.size[1] * sxz) + 1 }; S.items.push(it);
    const key = (Math.floor(x / 100) + 500) * 1000 + Math.floor(z / 100) + 500; (S.cells ??= new Map()).has(key) ? S.cells.get(key).push(it) : S.cells.set(key, [it]);
  };
  // Two cadences: full trees/shrubs re-pick every 25 m (they only touch nearby grid cells). Impostors and blobs
  // span hundreds of metres, so they re-pick every 120 m, and that work is spread over a few frames (one tree
  // set per frame, into back buffers, swapped in together) so no single frame hitches.
  let last = null, lastFar = null, farJob = null;
  const cellsAround = (s, pos, R, fn) => {
    const ci = Math.floor(pos.x / 100), cj = Math.floor(pos.z / 100), cr = Math.ceil(R / 100);
    for (let i = ci - cr; i <= ci + cr; i++) for (let j = cj - cr; j <= cj + cr; j++)
      for (const it of s.cells?.get((i + 500) * 1000 + j + 500) ?? []) fn(it, Math.hypot(it.x - pos.x, it.z - pos.z));
  };
  const fullR = s => s.bush ? LOD.bush : s.always ? LOD.full * PALM_K : LOD.full; // palms: tall, so their full detail reaches further
  const impR = s => s.always ? LOD.far : LOD.imp; // palms stay impostors (trunk and crown) all the way out: a canopy blob would be a ball in the air
  const impSets = sets.filter(s => s.imp);
  const impMesh = new THREE.InstancedMesh(quad, impostorMat(atlas, protos), MAX_IMP), impBack = new Float32Array(MAX_IMP * 16);
  impMesh.frustumCulled = false; impMesh.count = 0; impMesh.renderOrder = 1; scene.add(impMesh); noCast.push(impMesh); layers.impostors = [impMesh];
  const blobBack = blobs.map(b => new Float32Array(b.instanceMatrix.array.length));
  const farStep = () => { // impostors one set per call, then blobs one set per call, then swap everything in
    const { pos, k } = farJob, K = impSets.length;
    if (k < K) {
      const s = impSets[k]; let ni = farJob.ni ?? 0;
      cellsAround(s, pos, impR(s) + 130, (it, d) => {
        if (d >= fullR(s) * BAND - 130 && d < impR(s) + 130 && ni < MAX_IMP) { impBack.set(it.m, 16 * ni); impBack[16 * ni++ + 3] = s.imp.row; } // overlap band, padded for travel
      });
      farJob.ni = ni; farJob.k++; return;
    }
    const nb = farJob.nb ??= [0, 0];
    if (k < 2 * K) {
      if (!impSets[k - K].always) cellsAround(impSets[k - K], pos, LOD.far, (it, d) => {
        if (d >= LOD.imp * IMP_BAND - 130 && d < LOD.far) { const t = d < LOD.imp * 1.25 ? 0 : 1; if (nb[t] < MAX_FAR) blobBack[t].set(it.bm, 16 * nb[t]++); }
      });
      farJob.k++; return;
    }
    { const n = farJob.ni ?? 0, a = impMesh.instanceMatrix;
      a.array.set(impBack.subarray(0, n * 16)); impMesh.count = n; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n * 16); a.needsUpdate = true; }
    for (const s of sets) {
      if (s.imp) impMesh.material.uniforms.uBandA.value[s.imp.row].set(fullR(s) * BAND, fullR(s), impR(s) * (s.always ? 0.95 : IMP_BAND), impR(s));
      for (const im of s.parts) im.material.uniforms.uLodFade.value.set(fullR(s) * BAND, fullR(s), 1); // full trees (and shrubs) dissolve out
    }
    blobs.forEach((b, t) => blobCull.set(t, blobBack[t], nb[t], pos, t ? LOD.imp * 1.25 : LOD.imp * IMP_BAND - 130)); // cull() puts the ones in view in the buffer
    blobMat.uniforms.uLodFade.value.set(LOD.imp * IMP_BAND, LOD.imp, -1); // blobs dissolve in as impostors leave
    farJob = null;
  };
  const refresh = (pos, force = false) => {
    if (farJob && !force) farStep();
    if (force || !lastFar || Math.hypot(pos.x - lastFar.x, pos.z - lastFar.z) >= 120) {
      lastFar = { x: pos.x, z: pos.z }; farJob = { pos: { x: pos.x, z: pos.z }, k: 0 };
      if (force) while (farJob) farStep(); // forced (load, quality change): do it all now
    }
    if (!force && last && Math.hypot(pos.x - last.x, pos.z - last.z) < 25) return;
    last = { x: pos.x, z: pos.z };
    for (const s of sets) {
      const near = [], R = fullR(s) + 25; // padded for the 25 m of travel before the next pick
      cellsAround(s, pos, R, (it, d) => { if (d < R) near.push([d, it]); });
      near.sort((a, b) => a[0] - b[0]);
      s.near = near.slice(0, s.bush ? MAX_BUSH : MAX_INST).map(e => e[1]); s.shown.fill(-1);
      // Instance buffers sized to this pick, not to the cap: cull() rewrites them whenever the view moves, and three sends the whole
      // buffer each time (2500-6000 slots a part, ~5 MB a frame across the sets: the 0.1-2 s frames of a fast ride were these uploads).
      const slots = Math.max(8, s.near.length);
      for (const im of s.parts) if (im.instanceMatrix.count !== slots) { im.dispose(); im.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(slots * 16), 16); im.count = 0; }
    }
    cullAt = false; castAt = null; // re-cull against the camera, and re-pick the casters, next frame
  };
  // Shadow casters (trunks and limbs into the sun's depth map, crowns into the canopy map) are every near tree that can
  // reach the sun's shadow box (pos: its middle, kit.js renderShadows), whichever of them the view is drawing: re-picked
  // after the box has moved 20 m or the light has turned (canopy.userData.version tells kit.js to redraw the canopy map).
  let castAt = null;
  const castAround = pos => {
    const L = U.uLightDir.value;
    if (castAt && Math.hypot(pos.x - castAt.x, pos.z - castAt.z) < 20 && Math.abs(L.x - castAt.lx) + Math.abs(L.y - castAt.ly) + Math.abs(L.z - castAt.lz) < 0.02) return;
    castAt = { x: pos.x, z: pos.z, lx: L.x, ly: L.y, lz: L.z };
    // The shadow map's box, in the sun camera's axes (kit.js renderShadows), wider by the travel before the next pick.
    const lh = Math.hypot(L.x, L.z), ll = L.length() || 1, rx = lh ? L.z / lh : 1, rz = lh ? -L.x / lh : 0, ux = -rz * L.y / ll, uy = (rz * L.x - rx * L.z) / ll, uz = rx * L.y / ll;
    for (const s of sets) {
      if (!s.casters.length) continue;
      let n = 0;
      if (U.uShadowOn.value > 0.01 && L.y > 0) for (const it of s.near) {
        const dx = it.x - pos.x, dz = it.z - pos.z, lim = SUN_EXTENT + it.r + 32;
        if (Math.abs(dx * rx + dz * rz) > lim || Math.abs(dx * ux + it.cy * uy + dz * uz) > lim) continue;
        for (const im of s.casters) im.instanceMatrix.array.set(it.m, n * 16);
        n++;
      }
      for (const im of s.casters) { im.count = n; const a = im.instanceMatrix; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n * 16); a.needsUpdate = true; }
    }
    canopy.userData.version++;
  };
  // Every frame, just before drawing: only the near trees inside the view (or, for trees that cast, whose shadow
  // can reach into it) go into the instance buffers, so the camera and shadow passes skip everything behind you.
  const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(), shp = new THREE.Sphere();
  const cullE = new Float64Array(16); let cullAt = false, cullX = 0, cullZ = 0, cullL = 0;
  const still = e => { for (let i = 0; i < 16; i++) if (!(Math.abs(e[i] - cullE[i]) < 1e-5)) return false; return true; };
  const cull = (camera, pos, sunAt) => {
    camera.updateMatrixWorld();
    blobCull.update(camera); castAround(sunAt ?? pos);
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const e = pm.elements, L = U.uLightDir.value, keyL = L.x + L.y * 3 + L.z * 7;
    if (cullAt && cullX === pos.x && cullZ === pos.z && cullL === keyL && still(e)) return; // nothing moved
    cullE.set(e); cullAt = true; cullX = pos.x; cullZ = pos.z; cullL = keyL;
    frustum.setFromProjectionMatrix(pm);
    const lh = Math.hypot(L.x, L.z), sx = -L.x / (lh || 1), sz = -L.z / (lh || 1);
    const slope = Math.min(4, lh / Math.max(0.05, L.y)), shadows = U.uShadowOn.value > 0.01 && L.y > 0; // shadow length per metre of height
    // The shadow map's box, in the sun camera's axes (kit.js renderShadows): trees outside it can't write to it.
    const ll = L.length() || 1, rx = lh ? L.z / lh : 1, rz = lh ? -L.x / lh : 0, ux = -rz * L.y / ll, uy = (rz * L.x - rx * L.z) / ll, uz = rx * L.y / ll;
    const inSun = it => { const dx = it.x - pos.x, dz = it.z - pos.z, lim = SUN_EXTENT + it.r + 4; return Math.abs(dx * rx + dz * rz) < lim && Math.abs(dx * ux + it.cy * uy + dz * uz) < lim; };
    for (const s of sets) {
      let n = 0, dirty = false;
      // Those in the shadow map's box first: the shadow pass draws only that many (shadowPass below).
      for (let pass = s.cast && shadows ? 0 : 1; pass < 2; pass++) { if (pass) s.nCast = n;
      for (let i = 0; i < s.near.length; i++) {
        const it = s.near[i];
        if (s.cast && shadows && inSun(it) === (pass === 1)) continue;
        let vis = frustum.intersectsSphere(sph.set(p.set(it.x, it.cy, it.z), it.r));
        if (!vis && s.cast && shadows && Math.hypot(it.x - pos.x, it.z - pos.z) < 140) { // its shadow: a sphere stretched along the light
          const len = Math.min(120, (it.cy + it.r - ground(it.x, it.z)) * slope) * 0.5;
          vis = frustum.intersectsSphere(shp.set(p.set(it.x + sx * len, it.cy, it.z + sz * len), it.r + len));
        }
        if (!vis) continue;
        if (s.shown[n] !== i) { s.shown[n] = i; dirty = true; for (const im of s.drawn) im.instanceMatrix.array.set(it.m, n * 16); }
        n++;
      } }
      s.nAll = n;
      if (n !== s.drawn[0].count) dirty = true;
      if (dirty) for (const im of s.drawn) { im.count = n; im.instanceMatrix.needsUpdate = true; }
      if (s.cast && (dirty || s.nCast !== s.wasCast)) { s.wasCast = s.nCast; canopy.userData.version++; } // (a set whose drawn parts cast themselves: none today)
    }
  };
  const shadowPass = on => { for (const s of sets) if (s.cast && s.nAll !== undefined) for (const im of s.drawn) im.count = on ? s.nCast : s.nAll; };
  const leafMats = protos.filter(p => !p.bush).map(p => p.leaves?.material).filter(Boolean);
  return { plant, refresh, cull, shadowPass, frustum, sets, leafMats, atlas, canopy };
}
