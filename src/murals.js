// The murals in full. Each has a light picture on its wall from the start (landmarks/signs.js), and from afar there is no more to see. The full one is fetched
// as you walk up to it (data/murals/, made by tools/signs.py) and laid a centimetre in front of the light one, into which it fades over its last metres.
// So neither the first download nor whoever never comes by pays for it: a hundred square metres of painted wall take some 50,000 triangles.
import { lens, partMesh, pictureMat, uPicture } from './city.js';
import { toCard } from './kit.js';
import { fetchBytes, V } from './loader.js';

const SHOW = 65, FADE = 15, AHEAD = 65; // metres: how far it is seen, the stretch over which it fades, and how much sooner it is fetched
const AGAIN = 20000; // ms: a file that did not come is asked for again after so long

// noCast: what throws no shadow. painter: paint-thread.js. The murals (signs.js): { id, at: its foot's middle, u: to the right along the wall, n: off the wall, m: metres a step,
// rows: its colours in the style table, flags, mid: its middle, r: half its diagonal }.
// -> { set(whose, murals): those of one landmark (labs/landmarks.js) or of all; update(camera): once a frame; ready(point, fov): resolves when all to be seen from there hang }
export function muralsOn({ scene, renderer, noCast, painter }) {
  const by = new Map(); let all = [];
  const far = (M, p) => Math.hypot(p.x - M.mid[0], p.y - M.mid[1], p.z - M.mid[2]) - M.r, faces = (M, p) => (p.x - M.mid[0]) * M.n[0] + (p.z - M.mid[2]) * M.n[2] > 0; // (from behind its wall there is nothing to see)
  const made = async ({ id, at, u, n, m, rows, flags }) => { const bytes = await fetchBytes(`data/murals/${id}.tpk.gz${V}`); if (!bytes) throw new Error(`the mural ${id} did not come`); return partMesh(await painter.mural(bytes, { at, u, n, m, rows, flags }), false, pictureMat); };
  const hang = M => M.job ??= made(M).then(mesh => { if (M.gone) return mesh.geometry.dispose(); mesh.visible = false; toCard(renderer, [mesh]); scene.add(mesh); noCast.push(mesh); M.mesh = mesh; }).catch(e => { console.warn(e); setTimeout(() => { M.job = null; }, AGAIN); });
  return {
    set(whose, list) {
      for (const M of by.get(whose) ?? []) { M.gone = true; if (M.mesh) { M.mesh.removeFromParent(); M.mesh.geometry.dispose(); const i = noCast.indexOf(M.mesh); if (i >= 0) noCast.splice(i, 1); } }
      by.set(whose, list.map(M => ({ ...M }))); all = [...by.values()].flat();
    },
    update(camera) {
      if (!all.length) return; const k = lens(camera), show = SHOW * k; uPicture.value.set(show - FADE * k, show);
      for (const M of all) { const d = far(M, camera.position); if (M.mesh) { M.mesh.visible = d < show && faces(M, camera.position); M.mesh.renderOrder = -1.001 + d * 1e-4; } else if (d < show + AHEAD) hang(M); }
    },
    meshes: () => all.flatMap(M => M.mesh ?? []),
    ready: ([x, y, z], fov = 90) => { const show = SHOW * lens({ fov }); return Promise.all(all.filter(M => far(M, { x, y, z }) < show).map(hang)); },
  };
}
