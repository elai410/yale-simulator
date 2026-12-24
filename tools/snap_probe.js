// Regression snapshots for tools/cdp_profile.mjs --evalfile tools/snap_probe.js: spawn, Hillhouse Avenue and an aerial
// (.snaps/perf-spawn.png, perf-street.png, perf-aerial.png in the served checkout), plus the checks every change must pass:
// GL error 0, a wall that pushes back, a ray that lands on a building.
(async () => {
  const T = window.triton, S = window.yale, o = {};
  await (S.solid.whenReady ?? 0);
  T.setQuality('high'); await T.snap('perf-spawn', 40);
  const cam = async (name, pos, at) => { const h = S.heightAt(pos[0], pos[2]), g = S.heightAt(at[0], at[2]); T.freeCam = { pos: [pos[0], h + pos[1], pos[2]], at: [at[0], g + at[1], at[2]] }; await T.snap(name, 40); };
  await cam('perf-street', [330, 6, -360], [420, 8, -640]);
  await cam('perf-aerial', [70, 120, 330], [-110, 0, 130]);
  T.freeCam = null;
  // collisions: walk a point west across Old Campus into the wall at High Street; a ray from above the Green toward Phelps Hall
  const ray = T.world.raycast({ x: 60, y: S.heightAt(60, 229) + 14, z: 229 }, { x: -0.9998, y: -0.02, z: 0 }, 300);
  o.ray = ray && { d: +ray.d.toFixed(3), wall: ray.wall, y: +ray.y.toFixed(2) };
  let pushes = 0; const p = { x: -95, y: S.heightAt(-95, 185), z: 185 };
  for (let i = 0; i < 400; i++) { p.x -= 0.25; p.y = S.heightAt(p.x, p.z); const r = S.collide(p); if (r.n) pushes++; }
  o.wall = { pushes, stoppedAt: +p.x.toFixed(2), from: -95 };
  o.solid = { tris: S.solid.tris, segs: S.segs.length, openSegs: S.segs.filter(s => s[5] === Infinity).length };
  o.gl = T.renderer.getContext().getError();
  o.measures = performance.getEntriesByType('measure').map(m => m.name.replace('load:', '') + ' ' + m.duration.toFixed(0)).join(', ');
  return o;
})()
