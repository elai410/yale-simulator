// Yale at 1:1. Every building, street, walk, kerb and tree is where a survey found it: Connecticut's 2023 laser scan (ground,
// building shapes, trees) and pavement survey, and OpenStreetMap (names, uses, crosswalks, benches). The look is Matthew Yu's
// Stanford Simulator, which this grew from: flat warm light, painted ground, windows drawn by the shader.
//   data: tools/fetch_*.py download, tools/build_city.py + tools/pack_*.py pack it into data/pack/ (loader.js unpacks)
//   buildings: city-mesh.js (shapes) + yale-styles.js (what they are made of) + landmarks/ (modelled by hand), put together by
//     threads of their own (city-threads.js, city-build.js) while the page does the rest; city.js draws them
//   ground: ground.js, ground-mesh.js
//   trees: planting.js (what grows where) + forest.js (levels of detail) + trees.js (how a tree is built)
import { city as threads, files, LAB } from './city-threads.js'; // (first: the survey is asked for and the threads get to work before anything else happens here)
import * as THREE from 'three';
import { createApp, sendAhead } from './kit.js';
import { createAvatar } from './player.js';
import { grassLayer, birds } from './nature.js';
import FOLIAGE, { KEY as SEASON_KEY, SEASON, SEASONS } from './season.js';
import { unpack } from './loader.js';
import { REACH, START, TITLE } from './start.js';
import { isMobile } from './touch.js';
import { createWater } from './water.js';
import { swimPose } from './swim.js';
import { terrain } from './terrain.js';
import { addSeg, collide, segs, setSolid, solidFrom, solidIndex, walkOverlay } from './solid.js';
import { unpackRings } from './city-rings.js';
import { addCity, cityMat, setStyles, uClock, uncast, updateParts } from './city.js';
import { muralsOn } from './murals.js';
import { curbLayer, groundData, groundMat, groundPaint, groundWays, laneMarkings, paintTimes, turfField } from './ground.js';
import { groundMesh } from './ground-mesh.js';
import { onPage, paintThread } from './paint-thread.js';
import { deckHeight, deckTops } from './bridges.js';
import { BEDS, TRACKS } from './bridges-data.js';
import { worldEdge } from './world-edge.js';
import { forest, LOD, SUN_EXTENT } from './forest.js';
import { plantCity, protos as treeProtos } from './planting.js';
import { streetProps } from './props.js';
import { warmUp, freeStatic } from './warm-up.js';
import { bbox, pts } from './util.js';

const painter = LAB ? onPage : paintThread(files); // (before the first wait: it wants two of the files too)
const V3 = THREE.Vector3, lab = LAB ? await import('../labs/landmarks.js') : null; // (?lab=: landmarks that can be rebuilt in a running game, labs/landmarks.js)
const city = lab ? lab.city(files, LAB) : threads, PACK = await unpack(files, ['city']), data = PACK.world;
const [LAT0, LON0, KX, KZ] = data.origin, proj = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];
const land = terrain(PACK), { heightAt, GI } = land;
const layers = {}; // drawn meshes by kind, for measuring: yale.layers

await createApp({
  // the film chain (kit.js LitePipeline): bloom = halation, diffusion = mist, glowKnee = [start, full, everything's share]
  floor: 'none', shade: 0.58, shadeModel: 1, grain: 0.02, bloom: 1, glowKnee: [0.35, 1.1, 0.04], bloomLite: true, diffusion: 0.24, vignette: 0.18, exposure: 1.07,
  grade: { lift: [0.002, 0.007, 0.02], gain: [0.02, 0.008, 0], sat: 1.05 }, // print shoulder + cool toe, warm gain, mid saturation
  fogNear: 200, fogFar: 4000, fogPow: 1.5,
  rig: 0, zoom: 1, pauseMenu: true, bounds: REACH, start: START, walkSpeed: 4.8, sprintSpeed: 9.5, avatar: createAvatar, wind: [0.8, 0.5],
  sun: { dir: [-0.5, 0.55, -0.5], extent: SUN_EXTENT, size: 4096 }, // 7 cm texels on High (Q.shadow caps it per tier): eave shadows on walls stay clean-edged
  tod: { hour: 15.5 }, // sky.js: the sun/palette follow a 0-24 h clock (real arc, 21 June); 15:30 = clear, warm afternoon
  palette: { skyTop: '#3b78cc', skyMid: '#8db6e4', horizon: '#efe0c9', floor: '#ffffff', shade: '#7f86bd', sun: '#fff0d6' },
  async build({ scene, camera, renderer }) {
    const world = { colliders: [], solids: [], noCast: [], height: heightAt };
    let tStage = performance.now(); const stage = n => { const t = performance.now(); performance.measure('load:' + n, { start: tStage, end: t }); tStage = t; }; // boot stages: performance.getEntriesByType('measure')

    // what does not wait for the buildings: the country round the city (West Rock, East Rock, the harbour, the outskirts), the shape of the land, the trees
    const edge = worldEdge(scene, PACK.edge, land, layers); stage('edge');
    const ground = groundMesh(scene, land, edge.ground); layers.ground = ground.meshes; world.noCast.push(...ground.meshes, ...edge.meshes); stage('land');
    const before = scene.children.length, protos = treeProtos(), trees = forest(scene, protos, world.noCast, renderer, { ground: heightAt, layers }); stage('forest');
    plantCity({ trees, protos, pack: PACK.trees, heightAt, addSeg }); layers.trees = scene.children.slice(before); stage('plant');

    // the buildings' outlines: the ground darkens against their walls, and the maps show them
    const outlines = await city.outlines, outline = unpackRings(outlines); painter.tell({ outlines }); stage('outlinesWait');
    const B = data.buildings.map((b, i) => { const rings = outline[i] ?? []; b.r = rings.map(r => r.flatMap(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)])); return { ...b, idx: i, rings, box: rings.length ? bbox(rings.flat()) : [0, 0, 0, 0] }; }).filter(b => b.rings.length);
    groundData({ B, world: data, paving: PACK.paving }); stage('groundData');

    // the ground's paint, once it is known where walks pass through buildings and what the landmarks have round them; kerbs and lane markings
    const passages = await city.passages, { paves, lights, low, errors } = await city.extras; for (const e of errors) console.error(e); stage('landmarksWait');
    const beds = BEDS.map(b => ({ r: pts(b), col: '#8f897e' })), courts = [...beds, ...paves], turfFar = { value: new V3(0, 0, 1e6) }; groundWays(passages, courts); painter.tell({ gates: passages, plazas: courts }); // nature.js turfFar: where the outer blade ring is
    const gp = groundPaint(renderer, painter), gm = groundMat(gp, turfFar); gp.noGrass(low); gp.settle(lab ? START : TITLE); ground.paint(gm); stage('groundPaint'); // (asked for now: the painter works on it while the rest is built)
    const tops = deckTops(heightAt), deck = new THREE.Mesh(new THREE.BufferGeometry(), gm), deckAt = deckHeight(heightAt), street = (x, z) => deckAt(x, z, 0, 0, true) ?? heightAt(x, z), ways = slack => ({ low: street, high: (x, z, dx, dz) => deckAt(x, z, 0, 0, true) === null ? deckAt(x, z, dx, dz, false, slack) : null }); // the roads that leave the ground (street: what stands in a street stands on its deck; ways: for kerbs and lines, which may run along a highway)
    deck.geometry.setAttribute('position', new THREE.BufferAttribute(tops.P, 3)); deck.geometry.setAttribute('normal', new THREE.BufferAttribute(tops.N, 3)); deck.geometry.setIndex(new THREE.BufferAttribute(tops.I, 1)); deck.geometry.computeBoundingSphere(); scene.add(deck); world.noCast.push(deck); layers.bridges = [deck];
    const curbs = curbLayer(ways(1.5)); scene.add(curbs.mesh); world.noCast.push(curbs.mesh); layers.curbs = [curbs.mesh]; world.kerbAt = curbs.top; // (kit.js: the scooter's wheels climb them)
    const lanes = laneMarkings(ways(), PACK.props.A, TRACKS.map(pts), heightAt); scene.add(lanes); world.noCast.push(...lanes.children); layers.lanes = lanes.children; stage('lanes');

    // grass everywhere the survey found open ground
    // Opaque brush dabs in the ground's own paint, grouped in clumps (foliage-presets.js, tuned in labs/grasslab.html): a dense near
    // ring, and a sparse ring of larger dabs around it that carries the lawn out.
    const turf = turfField(gp, land.field), blades = grassLayer(FOLIAGE.grass, turf, 'near'), far = grassLayer(FOLIAGE.grass, turf, 'far'); scene.add(blades, far); world.noCast.push(blades, far); layers.grass = [blades, far];
    const GRASS_AHEAD = [FOLIAGE.grass.near.radius * 0.45, FOLIAGE.grass.far.radius * 0.62]; stage('grass'); // the rings sit ahead of the view: few dabs behind the camera

    const props = streetProps(scene, { pack: PACK.props, ground: street, addSeg, layers, lights: lab ? [] : lights }); stage('props');
    // Every material exists by now: hand the shaders to the driver, which compiles them on its own threads while the rest of the
    // world is built here (kit.js waits for them before the first frame). Into a render target, as the scene is drawn (kit.js).
    { const rt = new THREE.WebGLRenderTarget(1, 1); renderer.setRenderTarget(rt); renderer.compile(scene, camera); renderer.setRenderTarget(null); rt.dispose(); stage('compileStart'); }
    sendAhead(renderer, scene); stage('sendWorld');

    // the buildings themselves
    const { chunks, styles, murals: painted } = await city.meshes; stage('cityWait');
    if (styles) setStyles(styles); const walls = addCity(scene, chunks, lab ? null : START); layers.buildings = walls; world.noCast.push(...uncast(walls)); const murals = muralsOn({ scene, renderer, noCast: world.noCast, painter }); murals.set('', painted()); stage('cityMeshes');

    // collision: every drawn building triangle. Walls stop you by their real height, roofs, ledges and stairs hold you up, rays
    // (camera, web) find real geometry. Feet and wheels pass their current height (y): they stand on whatever is within a step of it.
    const SOLID = lab ? solidIndex([...walls, deck], { ...START, r: 80 }) : solidFrom([...walls, deck], await city.near, city.whole); setSolid(SOLID); stage('solidIndex');
    if (!lab) { for (const k in city) delete city[k]; PACK.edge = PACK.paving = PACK.trees = PACK.props = null; } // all of it is in the world now: what it came in can go
    const walk = walkOverlay([], heightAt), water = createWater({ scene, noCast: world.noCast });
    world.water = (x, z) => water.at(x, z); // kit.js: { y: surface, depth, deep } or null
    const groundAt = (x, z) => { const b = water.at(x, z); return b?.dig ? b.bottom : heightAt(x, z); };
    world.height = (x, z, y) => { const g = groundAt(x, z); return y === undefined ? g : Math.max(g, walk.at(x, z, y), SOLID.surfaceAt(x, z, y)); };
    world.ceiling = (x, z, y0, y1) => SOLID.ceilingAt(x, z, y0, y1);
    world.raycast = (o, d, dist) => SOLID.raycast(o, d, dist);
    world.cameraRay = ray => SOLID.raycast(ray.ray.origin, ray.ray.direction, ray.far)?.d ?? Infinity;
    scene.add(birds({ count: 40, center: [0, 100], spread: 500, y: [30, 75], radius: [20, 70] })); stage('rest');

    let ready = false; // the first update builds every kerb tile in range at once
    world.collide = collide; // player.js: checks the called scooter's parking spot against walls and trunks
    const look = new V3(), nearAhead = new V3(), farAhead = new V3(), nearC = new V3(), feet = [], warm = warmUp(scene, camera, renderer);
    world.update = (dt, t, st) => {
      yale.pos = st.pos; const lv = window.triton.live, hr = lv?.time ? lv.realHour() : window.triton.tod?.hour ?? 12; uClock.value.set(hr / 12 % 1, hr % 1); // the tower clocks tell the time shown at the top of the screen
      if (!st.swept) collide(st.pos);
      camera.getWorldDirection(look); look.y = 0; look.normalize();
      nearAhead.copy(look).multiplyScalar(GRASS_AHEAD[0]); farAhead.copy(look).multiplyScalar(GRASS_AHEAD[1]); nearC.copy(st.pos).add(nearAhead);
      blades.userData.follow(st.pos, nearAhead); far.userData.follow(st.pos, farAhead, nearC);
      { // what presses the grass: the shoes (on foot), the scooter's two wheels (ridden or parked)
        const pl = window.triton.player, bk = pl?.bike; feet.length = 0;
        if (!pl?.riding) { const lf = pl?.avatar?.legs?.feet; if (lf?.[0]?.w && Math.hypot(lf[0].w.x - st.pos.x, lf[0].w.z - st.pos.z) < 1.5) feet.push([(lf[0].w.x + lf[1].w.x) / 2, (lf[0].w.z + lf[1].w.z) / 2], [lf[0].w.x, lf[0].w.z], [lf[1].w.x, lf[1].w.z]); else feet.push([st.pos.x, st.pos.z]); } // player.js plants the feet at world points
        if (bk && bk.pop > 0.5) { const fx = Math.sin(bk.yaw) * 0.53, fz = Math.cos(bk.yaw) * 0.53; feet.push([bk.x + fx, bk.z + fz], [bk.x - fx, bk.z - fz]); }
        blades.userData.tread(dt, feet);
      }
      trees.refresh(st.pos); props(st.pos); ground.update(st.pos); if (lab || window.triton.title !== true) gp.update(st.pos); lanes.userData.update(st.pos); curbs.update(st.pos, !ready); ready = true;
      warm();
    };
    world.beforeRender = (cam, pos) => { trees.cull(cam, pos, world.sunCentre); updateParts(cam, renderer); murals.update(cam); edge.update(cam); }; // kit.js: once per frame, after the camera is placed
    world.canopyScene = trees.canopy; // kit.js renderShadows: the crowns' canopy map (komorebi)
    world.shadowPass = on => { trees.shadowPass(on); props.shadowPass(on); }; // kit.js renderShadows, around the sun's depth pass
    // Quality detail (0.45 low .. 1 high): grass density, full-tree and far-blob ranges, prop draw distances.
    world.setDetail = k => {
      blades.userData.density(k < 0.5 ? 0.45 : 0.4 + 0.6 * k); far.userData.density(k < 0.5 ? 0.25 : 0.2 + 0.8 * k);
      LOD.full = 220 * (0.55 + 0.45 * k); LOD.imp = 650 * (0.6 + 0.4 * k); LOD.far = 1500 * (0.55 + 0.45 * k); LOD.bush = 130 * (0.5 + 0.5 * k); LOD.props = 0.5 + 0.5 * k;
      for (const m of trees.leafMats) m.uniforms.uFadeFar.value = LOD.full * 1.06;
      if (yale.pos) trees.refresh(yale.pos, true);
      water.setLow(k < 0.5); // Low: flat colour and the foam line
    };
    world.relight = () => { for (let i = 0; i < trees.atlas.rows; i++) setTimeout(() => trees.atlas.rebake(i), i * 20); }; // time of day: impostors re-baked a row at a time when the sun moves
    const yale = window.yale = { water, solid: SOLID, segs, collide, layers, paintTimes, painted: () => gp.painted(yale.pos), data, B, heightAt, walk, originGround: GI.origin_ground, trees, props, curbs, murals, city: { mat: cityMat, tunnels: passages }, proj, pos: null,
      go(x, z) { this.pos.set(x, heightAt(x, z), z); } };
    if (lab) yale.labDone = lab.install(yale, { scene, world, city, walls, gp, beds, relight: props.relight });
    return world;
  },
});
const { yale, triton } = window;
// water: each frame, after the avatar is posed and the camera placed: splashes and rings, the swim stroke (swim.js), the camera kept above the surface
triton.onFrame((dt, t) => { const w = yale.water; try { swimPose(triton.player, w, dt); w.update(dt, triton, triton.camera); } catch (e) { console.error(e); } });
if (isMobile()) freeStatic(triton, mb => { yale.freedMB = mb; });
// minimap: painted once from the map data, top-left; M opens the full map, Y toggles north-up. areas: every spot has a name; entering an important place
// shows a title banner (yale.area). ui: the title screen, character editor and account panel; if it cannot load, index.html drops the
// title after a few seconds and the game plays. net: online players, silent unless the page is served with the Cloudflare worker.
if (!lab) { // (the landmark lab is only looked at)
  triton.settings.addRow('display', { type: 'select', label: 'Season', options: SEASONS, get: () => SEASON, set: v => { // (an input event comes first, then a change event: only one of them may load the page)
    if (v === SEASON || triton.leaving) return; triton.leaving = true; const url = new URL(location.href), d = triton.camera.getWorldDirection(new V3()); url.searchParams.delete('season');
    try { localStorage.setItem(SEASON_KEY, v); if (triton.title === false) sessionStorage.setItem('triton.back', JSON.stringify({ x: yale.pos.x, z: yale.pos.z, yaw: Math.atan2(-d.x, -d.z) })); } catch {}
    location.replace(url); } });
  import('./minimap.js').then(m => m.minimap(yale, triton)).catch(e => console.warn('minimap failed', e));
  import('./areas.js').then(m => m.areas(yale, triton)).catch(e => console.warn('areas failed', e));
  import('./ui.js').then(m => m.ui(yale, triton)).catch(e => console.warn('ui failed', e));
  import('./net.js').then(m => m.multiplayer(yale, triton)).catch(e => console.warn('multiplayer failed', e));
  import('./hop.js').then(m => m.courtyardRun(yale, triton)).catch(e => console.warn('courtyard run failed', e)); // (hop.js: ON = false switches it off)
}
// local-only tools (labs/dev.js): never in the public build (tools/build.mjs stubs labs/)
if (!lab && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) import('../labs/dev.js').then(m => m.devTools(yale, triton)).catch(e => console.warn('dev tools failed', e));
