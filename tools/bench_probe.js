// Steady frame cost at five fixed views: node tools/cdp_profile.mjs --evalfile tools/bench_probe.js
// Explore camera (rig 0), the given quality (window.__benchQuality, default 'high'); per view: best and median of
// 6 x triton.bench(40) (GPU-synced ms; window.__benchRounds), draw calls and triangles summed over every pass. Works on old builds too.
(async () => {
  const T = window.triton, S = window.yale, q = window.__benchQuality ?? 'high', out = { quality: q };
  await (S.solid?.whenReady ?? 0);
  T.setQuality(q); await T.snap('perf-bench-warm', 30);
  const spawn = S.pos.clone();
  const toward = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z)); // yaw whose forward (-sin, -cos) points at the target
  const stand = (x, z, yaw, pitch = 0.18) => { S.pos.set(x, S.heightAt(x, z), z); T.freeCam = null; T.look(yaw, pitch, 0, 1); };
  const fly = (p, a) => { T.freeCam = { pos: [p[0], S.heightAt(p[0], p[2]) + p[1], p[2]], at: [a[0], S.heightAt(a[0], a[2]) + a[1], a[2]] }; };
  const views = {
    spawn: () => stand(spawn.x, spawn.z, Math.PI / 2), // up Cross Campus to Sterling Library
    tree: () => stand(-70, 165, 2.4), // Old Campus, in the shade of an elm
    street: () => { stand(330, -360, 0); fly([330, 6, -360], [420, 8, -640]); }, // under the trees of Hillhouse Avenue
    quad: () => stand(-75, 215, toward(-75, 215, -174, 122)), // Old Campus, Harkness Tower behind it
    aerial: () => { stand(70, 330, 0); fly([70, 120, 330], [-110, 0, 130]); }, // above the Green, all of Old Campus
  };
  for (const [name, go] of Object.entries(views)) {
    go(); T.step(90); for (let i = 0; i < 600 && S.painted?.() === false; i++) { await new Promise(r => setTimeout(r, 10)); T.step(4); } // the finest ground comes from a thread: its pieces land only between two tasks
    if (window.__benchSnap) await T.snap('perf-' + window.__benchSnap + '-' + name, 10);
    const ms = []; let last;
    const N = window.__benchRounds ?? 6;
    for (let i = 0; i < N; i++) { last = T.bench(40); ms.push(last.ms); }
    ms.sort((a, b) => a - b);
    out[name] = { best: ms[0], median: ms[N >> 1], calls: last.calls, mtris: last.mtris, px: last.px?.join('x'), scene: last.scene?.join('x') };
  }
  T.freeCam = null; S.pos.copy(spawn);
  out.gl = T.renderer.getContext().getError();
  return out;
})()
