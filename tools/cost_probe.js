// What costs what in a frame: node tools/cdp_profile.mjs --evalfile tools/cost_probe.js
// Timer queries are useless on tile-based GPUs (work is deferred past the query), so this is differential: frames
// rendered back to back and synced once (throughput ms/frame), best of several rounds (the best round is the one the
// rest of the machine disturbed least), with one thing switched off at a time.
// window.__passView: 'spawn' | 'tree' | 'quad' | 'aerial' (default 'tree'); window.__benchQuality (default 'high').
(async () => {
  const T = window.triton, S = window.yale, R = T.renderer, gl = R.getContext(), view = window.__passView ?? 'tree';
  await (S.solid?.whenReady ?? 0);
  T.setQuality(window.__benchQuality ?? 'high'); await T.snap('perf-cost-warm', 30);
  const stand = (x, z, yaw) => { S.pos.set(x, S.heightAt(x, z), z); T.freeCam = null; T.look(yaw, 0.18, 0, 1); };
  if (view === 'tree') stand(-70, 165, 2.4); // Old Campus, in the shade of an elm
  else if (view === 'quad') stand(-75, 215, 0.815); // Old Campus, Harkness Tower behind it
  else if (view === 'aerial') { stand(70, 330, 0); T.freeCam = { pos: [70, S.heightAt(70, 330) + 120, 330], at: [-110, S.heightAt(-110, 130), 130] }; } // above the Green
  else stand(S.pos.x, S.pos.z, Math.PI / 2); // where you start, looking up Cross Campus
  if (window.__scenePx) T.composer?.setScenePixels(window.__scenePx); // e.g. 1e6: what is left is the cost that does not scale with pixels (vertices, draw calls)
  T.step(90); for (let i = 0; i < 600 && S.painted?.() === false; i++) { await new Promise(r => setTimeout(r, 10)); T.step(4); } // the finest ground comes from a thread: its pieces land only between two tasks
  const px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const once = (n = 24) => { T.step(3); sync(); const a = performance.now(); T.step(n); sync(); return (performance.now() - a) / n; };
  // CPU side of a frame: time inside step() with nothing to wait for (no sync), minus nothing: JS + GL command building
  const cpuOnce = (n = 24) => { sync(); const a = performance.now(); T.step(n); return (performance.now() - a) / n; };
  const layerObjs = k => [S.layers[k]].flat().filter(x => x && 'visible' in x);
  // by material, not by object: world.update re-shows terrain tiles, prop cells and tree sets every frame
  const hide = objs => { const mats = new Set(); for (const o of objs) o.traverse(x => { for (const m of [x.material].flat()) if (m) mats.add(m); });
    const was = [...mats].map(m => m.visible); for (const m of mats) m.visible = false; return () => [...mats].forEach((m, i) => { m.visible = was[i]; }); };
  const P = T.passes ?? {}, U = T.U, sky = T.scene.children.find(o => o.isMesh && o.material?.depthWrite === false && o.geometry?.type === 'SphereGeometry') ?? T.scene.children[0];
  const all = Object.keys(S.layers).flatMap(layerObjs);
  const cases = {
    base: () => () => {},
    'no sun shadows (uShadowOn 0)': () => { const v = U.uShadowOn.value; U.uShadowOn.value = 0; return () => { U.uShadowOn.value = v; }; },
    'no glow/post pyramid': () => { const g = P.glow ?? P.bloom; if (!g) return () => {}; const v = g.enabled, s = g.strength; g.strength = 0; g.enabled = false; return () => { g.enabled = v; g.strength = s; }; },
    'no sky': () => hide([sky]),
    'no character': () => hide([T.player?.avatar?.body, T.player?.bike?.group ?? T.player?.bike].filter(x => x && 'visible' in x)),
    'no world layers at all': () => hide(all),
    'nothing drawn in the scene pass': () => hide(T.scene.children),
  };
  for (const k of Object.keys(S.layers)) cases['no ' + k] = () => hide(layerObjs(k));
  const res = Object.fromEntries(Object.keys(cases).map(k => [k, Infinity])), cpu = { base: Infinity };
  for (let round = 0; round < 3; round++) for (const [k, f] of Object.entries(cases)) {
    const undo = f(); T.step(4); res[k] = Math.min(res[k], once()); undo();
    if (k === 'base') cpu.base = Math.min(cpu.base, cpuOnce());
  }
  T.freeCam = null;
  const b = res.base, out = { view, baseMs: +b.toFixed(2), cpuMsPerFrame: +cpu.base.toFixed(2), px: [R.domElement.width, R.domElement.height].join('x'), saves: {} };
  for (const [k, v] of Object.entries(res).sort((x, y) => x[1] - y[1])) if (k !== 'base') out.saves[k] = +(b - v).toFixed(2);
  out.gl = gl.getError();
  return out;
})()
