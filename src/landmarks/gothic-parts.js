// Parts that Rogers, Pope and Vaughan used again and again, for the Law School, the Humanities Quadrangle, the gymnasium and Christ
// Church. Each takes a frame of the kit (landmark-kit.js) and draws on a wall that faces +z at z.
import { headAt } from '../landmark-kit.js';

const N = 8, TRIM = 16, PLAIN = 4;
// the outline of an arched opening, foot to foot over its head: r half the width, q the rise of the head
const curve = (x, r, y0, spring, q) => [[x - r, y0], ...Array.from({ length: N + 1 }, (_, j) => { const p = r * Math.sin((j / N - 0.5) * Math.PI); return [x + p, y0 + spring + headAt(p, r, q)]; }), [x + r, y0]];

// The stepped mouldings of a deep doorway or window: n orders inside an opening w wide, each `step` narrower and `deep` further in.
// Returns the plane, half width and rise that are left, for whatever fills the opening.
export function orders(f, x, z, w, y0, spring, rise, s, { n = 2, step = 0.3, deep = 0.35 } = {}) {
  let r = w / 2, q = rise, P = curve(x, r, y0, spring, q);
  for (let i = 0; i < n; i++) {
    const R = (r * r + q * q) / (2 * r), c = R - r, r1 = r - step, q1 = q > r ? Math.sqrt((R - step) ** 2 - c * c) : q * r1 / r, Q = curve(x, r1, y0, spring, q1);
    for (let j = 0; j + 1 < P.length; j++) {
      f.face([[...P[j], z], [...P[j + 1], z], [...Q[j + 1], z], [...Q[j], z]], s, { out: [0, 0, 1] });
      f.face([[...Q[j], z], [...Q[j + 1], z], [...Q[j + 1], z - deep], [...Q[j], z - deep]], s, { out: [x - (Q[j][0] + Q[j + 1][0]) / 2 || 1e-3, j && j < P.length - 2 ? -1 : 0, 0] });
    }
    r = r1; q = q1; P = Q; z -= deep;
  }
  return { z, r, q };
}

// One stage of a buttress that ends in a small gable: w wide, from y0 to y1, standing d out from the wall; the coping is `trim`.
export function gabled(f, x, z, w, y0, y1, d, s, trim, { h = w * 0.8, cope = 0.22 } = {}) {
  const a = w / 2, e = cope;
  f.box(x, z + d / 2, w, d, y0, y1, s, { plain: true, top: false, sides: j => j === 2 ? false : null });
  f.face([[x - a, y1, z + d], [x + a, y1, z + d], [x, y1 + h, z + d]], s, { out: [0, 0, 1] });
  for (const q of [-1, 1]) {
    f.face([[x + q * a, y1, z], [x + q * a, y1, z + d], [x, y1 + h, z + d], [x, y1 + h, z]], trim, { flags: TRIM, out: [q, 1, 0] });
    if (e) f.near.face([[x + q * (a + 0.06), y1 - e, z + d + 0.07], [x + q * (a + 0.06), y1 + 0.04, z + d + 0.07], [x, y1 + h + 0.12, z + d + 0.07], [x, y1 + h - e * 1.3, z + d + 0.07]], trim, { flags: TRIM, out: [0, 0, 1] });
  }
}

// The coping of a gable wall whose top runs from (x0, y0) up to (x1, y1), over a wall from z0 (front) back to z1.
export function rake(f, x0, y0, x1, y1, z0, z1, h, s) {
  const o = [Math.sign(x0 - x1) * Math.abs(y1 - y0), Math.abs(x1 - x0), 0];
  f.face([[x0, y0 + h, z0], [x1, y1 + h, z0], [x1, y1 + h, z1], [x0, y0 + h, z1]], s, { flags: TRIM, out: o });
  f.face([[x0, y0, z0], [x1, y1, z0], [x1, y1 + h, z0], [x0, y0 + h, z0]], s, { flags: TRIM, out: [0, 0, 1] });
  f.face([[x0, y0, z1], [x1, y1, z1], [x1, y1 + h, z1], [x0, y0 + h, z1]], s, { flags: TRIM, out: [0, 0, -1] });
}
