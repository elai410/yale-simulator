// First-draw stalls. A compiled program still costs the driver a pipeline build the first time it draws in a given target
// (measured: about a second in a frame, on a busy GPU, when the first coloured bike came into view, and again for its
// shadow). So after the first frames every kind of thing in the scene (material x plain / instanced / coloured instances /
// skinned x vertex layout) is drawn once, three vertices into one scissored pixel of the same targets, a few kinds a frame: the
// stalls happen in the first seconds, a few ms at a time, not mid-ride. `?nowarm` in the URL turns it off (for comparing).
import * as THREE from 'three';
import { appRenderer, depthMat, styleMat, U } from './kit.js';
import { cityMat, firstMat, partMat } from './city.js';
import { barkMaterial, canopyCasterMat, crownMaterial } from './trees.js';
import { blobMaterial, impostorMat } from './forest.js';
import { bakeMat } from './sky-clouds.js';
import { grassLayer } from './nature.js';
import { terrain } from './terrain.js';
import FOLIAGE from './foliage-presets.js';
import * as ground from './ground.js';
import * as edge from './world-edge.js';
import * as props from './props.js';
import * as player from './player.js';

// ---- before the world
// The big shaders take a graphics driver a second or two each, all of them about ten seconds of work, three or four side by side, and
// nothing is drawn before the last is done. So they are handed over first of all, while the world is on its way from the server and
// being built. What is compiled here are stand-ins: materials from the same functions as the real ones, on the same kind of object
// (plain, instanced, instanced with colours, skinned). three.js goes by a shader's text: when the real material comes, its program is
// there or under way. One that is missing here still works: it is built when it first turns up, as they all were before.
export function shadersFirst() {
  const t0 = performance.now(), g = new THREE.BufferGeometry(), scene = new THREE.Scene(), W = '#fff', any = () => ({ value: new THREE.Vector3() });
  const plain = m => new THREE.Mesh(g, m), inst = m => new THREE.InstancedMesh(g, m, 1), tinted = m => { const o = inst(m); o.setColorAt(0, new THREE.Color()); return o; }, skinned = m => new THREE.SkinnedMesh(g, m);
  const list = [ // in the order the driver should take them: what is waited for while the world is built (the sun's pass and the trees' far pictures, forest.js), then the longest
    () => [plain, inst, tinted, skinned].map(kind => kind(depthMat)),
    () => [inst(crownMaterial({ size: 1, leaf: [W, W, W], baseY: 0, topY: 1 })), inst(barkMaterial({ bark: [W, W], topY: 1, crownY: 1 }))],
    () => [firstMat, cityMat, partMat, ground.groundMat({}, any())].map(plain).concat(inst(canopyCasterMat)),
    () => { // the grass: its text holds the height field's and the mask's
      const G = { meta: { origin_ground: 0, nx: 2, nz: 2, d: 1, x0: 0, z0: 0 }, F: new Float32Array(4) }, turf = ground.turfField?.({}, terrain({ inner: G, outer: G }).field);
      return turf ? ['near', 'far'].map(k => plain(grassLayer({ ...FOLIAGE.grass, [k]: { ...FOLIAGE.grass[k], radius: 1, spacing: 1 } }, turf, k).material)) : [];
    },
    () => [styleMat(W, W, 0, 1, { side: THREE.DoubleSide }), ground.laneMat?.(), bakeMat({ value: null })].map(m => m && plain(m)),
    () => [inst(impostorMat({ info: new Map(), rows: 0 }, [])), inst(blobMaterial())],
    () => props.PROP_MAT ? [inst(props.PROP_MAT), tinted(props.PROP_MAT)] : [],
    () => (edge.shaders?.() ?? []).map(plain),
    () => { const m = player.avatarMat?.(); return m ? [plain(m), skinned(m)] : []; },
  ];
  for (const make of list) try { scene.children.push(...make().filter(Boolean)); } catch (e) { console.warn('shadersFirst', e); }
  const renderer = appRenderer(true), rt = new THREE.WebGLRenderTarget(1, 1); renderer.setRenderTarget(rt); renderer.compile(scene, new THREE.Camera()); renderer.setRenderTarget(null); rt.dispose();
  performance.measure('load:shadersFirst', { start: t0, end: performance.now(), detail: renderer.info.programs.length });
}
try { shadersFirst(); } catch (e) { console.warn('shadersFirst', e); } // at once, before the data is asked for (no WebGL: createApp says so)

// ---- after the first frames

export function warmUp(scene, camera, renderer) { // call the returned function once a frame
  const warm = { main: null, depth: null, queue: null, kinds: null, frame: 0, off: new URLSearchParams(location.search).has('nowarm') };
  scene.onBeforeRender = (r, s, cam, rt) => { // where the scene really goes: the post chain's target, and the sun's depth target with its material
    if (s !== scene || !rt) return;
    if (scene.overrideMaterial) { warm.depth ??= { cam, rt, mat: scene.overrideMaterial }; warm.shadowTex = U.uShadowMap.value; } else if (cam === camera) warm.main ??= { cam, rt };
  };
  const kindOf = o => (o.isInstancedMesh ? 1 : 0) | (o.instanceColor ? 2 : 0) | (o.isSkinnedMesh ? 4 : 0);
  const standIn = o => { // the same object, drawn as one triangle (one instance), wherever the camera looks
    const p = Object.create(o), g = Object.create(o.geometry); g.drawRange = { start: 0, count: 3 };
    p.geometry = g; p.visible = true; p.frustumCulled = false; p.children = []; if (o.isInstancedMesh) p.count = 1;
    return p;
  };
  const drawOnce = (W, list, mat) => {
    const st = Object.create(scene), rt0 = renderer.getRenderTarget(), ac = renderer.autoClear; st.children = list; st.overrideMaterial = mat;
    W.rt.scissor.set(0, 0, 1, 1); W.rt.scissorTest = true; renderer.autoClear = false;
    renderer.setRenderTarget(W.rt); renderer.render(st, W.cam);
    W.rt.scissorTest = false; W.rt.scissor.set(0, 0, W.rt.width, W.rt.height); renderer.autoClear = ac; renderer.setRenderTarget(rt0);
  };
  return () => {
    if (warm.off || !warm.main || ++warm.frame < 4) return;
    if (warm.depth && U.uShadowMap.value !== warm.shadowTex) return; // a new shadow map (the tier changed) that nothing has been drawn into yet: sampling it is an error
    if (!warm.queue) { // one object for each kind: the one with the fewest vertices (its buffers go up with it)
      const by = new Map(), kinds = new Map();
      scene.traverse(o => {
        if (!o.isMesh || !o.geometry?.attributes?.position || !o.material) return;
        const k = kindOf(o), key = [o.material].flat().map(m => m.uuid).join() + ':' + k + ':' + Object.keys(o.geometry.attributes).sort().join(), n = o.geometry.attributes.position.count, e = by.get(key);
        if (!e || n < e.n) by.set(key, { o, n });
        const d = kinds.get(k); if (!d || n < d.n) kinds.set(k, { o, n });
      });
      warm.queue = [...by.values()].map(e => e.o); warm.kinds = [...kinds.values()].map(e => e.o);
    }
    if (warm.kinds && warm.depth) { drawOnce(warm.depth, warm.kinds.map(standIn), warm.depth.mat); warm.kinds = null; return; }
    if (warm.queue.length) drawOnce(warm.main, warm.queue.splice(0, 3).map(standIn), null);
    else if (!warm.kinds) { warm.off = true; scene.onBeforeRender = () => {}; }
  };
}

// Phones: once the world is drawn and the collision index is built, the copies of the static geometry kept on the JS side are
// let go: the GPU has them. Kept: what is still read later (camera-collision proxies in world.solids, skinned and dynamic meshes,
// per-instance data).
export function freeStatic(triton, note) {
  // three.js runs an attribute's onUpload after it puts the data on the GPU; asking for one more upload (a few geometries
  // a tick, so no frame carries them all) is how an already-drawn mesh gets there. Never-drawn meshes drop theirs when first drawn.
  const drop = function () { this.array = null; };
  const free = () => {
    const keep = new Set(), todo = [];
    for (const m of triton.world.solids) m.traverse?.(o => { if (o.geometry) keep.add(o.geometry); });
    triton.scene.traverse(o => {
      const g = o.geometry; if (!g || keep.has(g) || o.isSkinnedMesh || o.isPoints || o.isLine || g.userData.keep || g.morphAttributes?.position) return;
      keep.add(g);
      if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
      const list = [...Object.values(g.attributes), g.index].filter(a => a && a.array && a.array.byteLength >= 200e3 && !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage); // big and static only: small pools (splashes, bands) are rewritten as they go
      if (list.length) todo.push(list);
    });
    let bytes = 0;
    const step = setInterval(() => {
      for (const list of todo.splice(0, 12)) for (const a of list) { if (!a.array) continue; bytes += a.array.byteLength; a.onUpload(drop); a.needsUpdate = true; }
      if (!todo.length) { clearInterval(step); note(Math.round(bytes / 1048576)); }
    }, 120);
  };
  let tries = 0;
  const wait = setInterval(() => {
    const ready = triton.bench && performance.getEntriesByName('load:solidReady').length;
    if (ready || ++tries > 60) { clearInterval(wait); if (ready) setTimeout(free, 4000); }
  }, 2000);
}
