// The trees: every one the laser scan saw or the map knows, at its measured height and crown, and undergrowth in the woods. Which kind
// it is and exactly where it stands was settled when the data was packed (tools/place.mjs).
import FOLIAGE, { blossom, layLeaves } from './season.js';
import { makeTree } from './trees.js';
import { LEAF_R } from './forest.js';

const KINDS = ['oak', 'redOak', 'elm', 'maple', 'plane', 'linden', 'locust', 'small', 'dogwood', 'pine', 'spruce', 'shrub', 'laurel']; // the pack's numbers (tools/place.mjs)
export const protos = () => KINDS.map(k => { const P = FOLIAGE.trees[k], bush = k === 'shrub' || k === 'laurel'; return { ...makeTree(P, P.seeds[0], { fadeFar: bush ? 160 : LEAF_R }), ...(bush ? { bush: true } : {}) }; });

export function plantCity({ trees, protos, pack: { A }, heightAt, addSeg }) {
  blossom(A); layLeaves(protos.map(p => p.leaf), A);
  const some = (i, k) => (i * k) % 1, s = (v, least = 0.4) => Math.min(3, Math.max(least, v)); // some: 0..1, well spread from one to the next
  for (let i = 0, dm = 0; i < A.x.length; i++) {
    dm += A.dh[i]; const x = A.x[i] / 2, z = A.z[i] / 2, h = dm / 10, crown = A.c[i] / 10, [ph, pc] = protos[A.k[i]].size, least = h / ph < 0.4 ? 0.2 : 0.4; // (least: a young tree far shorter than its model is drawn small, not at the usual limit)
    trees.plant(A.k[i], x, z, s(crown / pc, least), s(h / ph, least), some(i, 0.7548776662) * 6.28, h, Math.max(crown, 1.5));
    addSeg(x, z, x, z, Math.min(0.9, 0.18 + h * 0.018), heightAt(x, z) + h * 0.45); // the trunk only: nothing to bump into up in the crown
  }
  for (let i = 0; i < A.bx.length; i++) { const k = 0.7 + 0.7 * some(i, 0.5698402910); trees.plant(KINDS.length - 2 + A.bk[i], A.bx[i] / 2, A.bz[i] / 2, k * 1.2, k, some(i, 0.7548776662) * 6.28); }
}
