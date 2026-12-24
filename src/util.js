// Small shared helpers: plan geometry (rings of [x, z] in metres), hashes and colours.

export const pts = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] / 10, a[i + 1] / 10]); return o; };
export const signedArea = r => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export const ccw = r => signedArea(r) < 0 ? r.slice().reverse() : r;
export const centroid = r => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
export const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
export const bbox = r => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, z] of r) { if (x < a) a = x; if (z < b) b = z; if (x > c) c = x; if (z > d) d = z; } return [a, b, c, d]; };
export const segDist = (px, pz, r) => { // distance from a point to a closed ring
  let best = Infinity;
  for (let i = 0; i < r.length; i++) {
    const [ax, az] = r[i], [bx, bz] = r[(i + 1) % r.length], ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez;
    const t = L2 ? Math.min(1, Math.max(0, ((px - ax) * ex + (pz - az) * ez) / L2)) : 0;
    best = Math.min(best, Math.hypot(px - ax - ex * t, pz - az - ez * t));
  }
  return best;
};
export const hashOf = id => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
export const pick = (r, list) => list[Math.floor(r * list.length) % list.length];
// Colours, '#rrggbb' or '#rgb', to the linear light the shaders reckon in and back: THREE.Color's own arithmetic, for threads that load no three.js.
const LINEAR = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4); });
const toByte = c => Math.round(Math.min(1, Math.max(0, c < 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 0.41666) - 0.055)) * 255);
export const col3 = hex => {
  const n = parseInt(hex.slice(1), 16); if (hex[0] !== '#' || !(hex.length === 7 || hex.length === 4) || Number.isNaN(n)) throw new Error(`not a colour: ${hex}`);
  return (hex.length === 7 ? [n >> 16, n >> 8 & 255, n & 255] : [(n >> 8) * 17, (n >> 4 & 15) * 17, (n & 15) * 17]).map(b => LINEAR[b]);
};
export const shade = (hex, k) => '#' + col3(hex).map(c => toByte(c * k).toString(16).padStart(2, '0')).join('');
