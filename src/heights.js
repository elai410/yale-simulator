// Ground heights: one for every corner of the ground as it is drawn over the city, and a 16 m grid out to the ridges and the
// harbour (Connecticut's 2023 LiDAR, bare earth). y = 0 is the ground at the world origin, Cross Campus. Plain arithmetic, for
// the page (terrain.js) and its threads alike.
export const TERRAIN_TILE = 300, TERRAIN_STEP = 4; // drawn tiles near you: 300 m, a vertex every 4 m (tools/pack_terrain.py)
// A square of the ground is drawn as two triangles, split between the corners that lie more nearly level: the edge of a cut or a
// bank then runs along the slope instead of zigzagging across it. a b / c d: its corners' heights; true: split from a to d.
export const splitAD = (a, b, c, d) => Math.abs(a - d) < Math.abs(b - c) - 0.05;

export function heights({ inner, outer }) { // (the grids of loader.js; they are changed in place)
  const grid = ({ meta: m, F, split }) => { for (let i = 0; i < F.length; i++) F[i] -= m.origin_ground; return { ...m, F, split, x1: m.x0 + (m.nx - 1) * m.d, z1: m.z0 + (m.nz - 1) * m.d }; };
  const GI = grid(inner), GO = grid(outer);
  const within = (G, x, z, pad = 0) => x >= G.x0 + pad && z >= G.z0 + pad && x <= G.x1 - pad && z <= G.z1 - pad;
  const sample = (G, x, z) => { // on the two triangles a square is drawn as: whatever stands on the ground stands on the one you see
    const gx = Math.min(Math.max((x - G.x0) / G.d, 0), G.nx - 1.001), gz = Math.min(Math.max((z - G.z0) / G.d, 0), G.nz - 1.001);
    const i = gx | 0, j = gz | 0, fx = gx - i, fz = gz - j, k = j * G.nx + i, F = G.F;
    const a = F[k], b = F[k + 1], c = F[k + G.nx], d = F[k + G.nx + 1];
    if (splitAD(a, b, c, d)) return fx >= fz ? a + (b - a) * fx + (d - b) * fz : a + (d - c) * fx + (c - a) * fz;
    return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
  };
  const heightAt = (x, z) => within(GI, x, z) ? sample(GI, x, z) : sample(GO, x, z);
  return { GI, GO, within, heightAt };
}
