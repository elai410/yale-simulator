// The grounds of the Old Campus, after photographs: the low wooden fence between the lawn and the walks before the halls, heir of the old
// Yale Fence on which every class had its place, open wherever a path comes through; and along College Street, before Farnam and Lawrance,
// the brownstone wall just high enough to sit on, with a bed of ivy behind it.
import { flat } from './old-campus-parts.js';

const X0 = -62, Z0 = 228, DEG = -28.5, C = Math.cos(DEG * Math.PI / 180), S = Math.sin(DEG * Math.PI / 180), W = (x, z) => [X0 + x * C + z * S, Z0 - x * S + z * C];
const lerp = (P, z) => { let i = 0; while (i < P.length - 2 && z > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); };
export const name = 'Old Campus grounds';

export function build(k) {
  const style = o => k.style('brownstone', { base: null, cornice: null, crenel: 0, ...o, win: { type: 'none', w: 1, h: 2, sp: 4, sill: 1 } }), P = { plain: true }, { PLAIN, TRIM } = k.F;
  const wood = style(flat('#b39d83')), stone = style(flat('#8f7467', 'ashlar')), cope = style(flat('#9b877b')), ivy = style(flat('#4b6e47'));
  const start = (x, z) => { k.home(...W(x, z)); return k.at(X0, Z0, DEG, 0); }, land = (x, z) => k.ground(...W(x, z)); // x to College Street, z to Chapel Street, y above the sea

  // ---- the fence: square posts with a flat cap, two round rails, from [x, z] to [x, z] (on: it goes on from the last post of the one before) ----
  const fence = (a, b, on) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.7)), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, f = start((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).near, Q = Array.from({ length: n + 1 }, (_, i) => { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; return [x, land(x, z), z]; });
    for (const [x, y, z] of on ? Q.slice(1) : Q) { f.box(x, z, 0.15, 0.15, y - 0.3, y + 0.8, wood, { plain: true, top: false }); f.box(x, z, 0.21, 0.21, y + 0.79, y + 0.85, wood, P); }
    for (let i = 0; i < n; i++) for (const [h, r] of [[0.68, 0.06], [0.31, 0.05]]) for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const [p, q] = [Q[i], Q[i + 1]], at = ([x, y, z], c, d) => [x - uz * c * r, y + h + d * r, z + ux * c * r]; f.face([at(p, u, 0), at(q, u, 0), at(q, 0, v), at(p, 0, v)], wood, { flags: TRIM, out: [-uz * u, v, ux * u] }); } };
  for (const [a, b, on] of [[-98.2, -80], [-80, -62.1, true], [-56, -33.5], [-33.5, -11, true]]) fence([-12.3 - (a + 96) * 0.0057, a], [-12.3 - (b + 96) * 0.0057, b], on); // Farnam, Lawrance
  fence([-13.8, 12], [-14.05, 33.2]); fence([-14.1, 37.4], [-14.25, 52.4]); // Welch
  fence([-86.4, -7.8], [-86.4, 13]); fence([-86.4, 13], [-86.4, 34.75], true); fence([-86.4, 34.75], [-73.8, 34.75], true); // Dwight, Linsly-Chittenden, and round the corner before McClellan

  // ---- the wall on College Street: [z, the inner edge of the pavement] ----
  const kerb = [[-97, 13.12], [-90, 12.98], [-70, 12.76], [-60, 12.62], [-50, 12.38], [-14, 12.34]], IN = 9.5, T = 0.38;
  for (const [a, b] of [[-97, -81.7], [-78.3, -46.5], [-46.5, -14]]) { const n = Math.ceil((b - a) / 3.5), f = start(12, (a + b) / 2), Q = Array.from({ length: n + 1 }, (_, i) => { const z = a + (b - a) * i / n, x = lerp(kerb, z); return [x, Math.max(land(10, z) + 0.02, land(x, z) + 0.45), z]; });
    for (let i = 0; i < n; i++) { const [[x, y, z], [X, Y, Z]] = [Q[i], Q[i + 1]], g = land(IN, z) + 0.06, G = land(IN, Z) + 0.06, top = [[x + 0.04, y + 0.08, z], [X + 0.04, Y + 0.08, Z], [X - T, Y + 0.08, Z], [x - T, y + 0.08, z]];
      f.face([[x, y - 1.6, z], [X, Y - 1.6, Z], [X, Y, Z], [x, y, z]], stone, { flags: PLAIN, out: [1, 0, 0] }); f.face(top, cope, { flags: PLAIN, out: [0, 1, 0] }); f.face([[x + 0.04, y - 0.06, z], [X + 0.04, Y - 0.06, Z], top[1], top[0]], cope, { flags: TRIM, out: [1, 0, 0] }); f.face([top[3], top[2], [X - T, Y - 0.1, Z], [x - T, y - 0.1, z]], cope, { flags: TRIM, out: [-1, 0, 0] });
      f.face([[x - T, y, z], [X - T, Y, Z], [IN, G, Z], [IN, g, z]], ivy, { flags: PLAIN, out: [0, 1, 0] }); }
    for (const [[x, y, z], t] of [[Q[0], -1], [Q[n], 1]]) if (Math.abs(z + 46.5) > 1) { const m = z - t * T / 2, w = x + 0.04 - IN; f.box(IN + w / 2, m, w, T, y - 1.6, y + 0.08, stone, { plain: true, roof: cope }); } // its ends turn back to the hall
    f.pave([...Q.map(([x, , z]) => [x, z]), ...Q.map(([, , z]) => [IN, z]).reverse()], null); }
}
