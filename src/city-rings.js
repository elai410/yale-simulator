// The buildings' outlines on their way from the thread that found them (city-build.js) to the page (yale.js).
export function packRings(rings) { // Map(building -> [[x, z]...][]) as three arrays: ring r belongs to building own[r], its corners are xz[2 start[r]] ... xz[2 start[r + 1]]
  const own = [], start = [0], xz = []; for (const [o, list] of rings) for (const r of list) { own.push(o); for (const p of r) xz.push(p[0], p[1]); start.push(xz.length / 2); }
  return { own: Int32Array.from(own), start: Uint32Array.from(start), xz: Float32Array.from(xz) };
}
export function unpackRings({ own, start, xz }) { // -> building -> [[x, z]...][]
  const out = []; for (let r = 0; r < own.length; r++) { const q = []; for (let i = start[r]; i < start[r + 1]; i++) q.push([xz[i * 2], xz[i * 2 + 1]]); (out[own[r]] ??= []).push(q); }
  return out;
}
