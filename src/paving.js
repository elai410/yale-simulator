// Unpacks the survey of everything paved (tools/pack_paving.py). Plain arithmetic, no three.js: tools/place.mjs reads it too.
// The survey in 128 m cells: polygons (walks, asphalt) and kerb lines, the road on the kerb's (-dz, dx) side.
export function decodePaving({ meta: m, A }) {
  const out = []; let p = 0, r = 0, k = 0, v = 0;
  for (let c = 0; c < A.cn.length; c++) {
    const i = A.ck[c * 2], j = A.ck[c * 2 + 1], x0 = m.x0 + i * m.t, z0 = m.z0 + j * m.t; const read = n => { const q = new Float32Array(n * 2); let x = 0, z = 0; for (let a = 0; a < n; a++, v++) { x += A.dx[v]; z += A.dz[v]; q[a * 2] = x0 + x / m.u; q[a * 2 + 1] = z0 + z / m.u; } return q; };
    const cell = { i, j, box: [x0 - 1, z0 - 1, x0 + m.t + 1, z0 + m.t + 1], walk: [], asph: [], kerbs: [] }, shape = [];
    for (let q = 0; q < A.cn[c]; q++, p++) { const rings = []; for (let h = 0; h < A.pr[p]; h++) rings.push(A.rl[r++]); shape.push([A.pc[p], rings]); }
    for (const [cls, ns] of shape) (cls ? cell.asph : cell.walk).push(ns.map(read));
    for (let q = 0; q < A.kn[c]; q++, k++) cell.kerbs.push(read(A.kl[k]));
    out.push(cell);
  }
  return out;
}
