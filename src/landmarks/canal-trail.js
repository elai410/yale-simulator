// The Farmington Canal trail beside Benjamin Franklin College, down in the old cutting: the trap-rock wall under Canal Street, the underpass below Prospect and
// Trumbull Street, the wall under Prospect Street's sidewalk, and the bluestone steps from the college down to the trail. The streets above reach the
// walls' edges on decks of their own (../trail-decks.js), which were measured in the laser scan together with these walls.
import { TRAIL } from '../trail-decks.js';

export const name = 'Canal trail';
const END = [194.21, -404.57]; // where the railing along Prospect Street gives way to the wall of Franklin's garden
const NORTH = [[189.2, -378.9], [184.2, -379.3], [179.6, -381.3], [176, -383.6]], SOUTH = [[201.5, -353.3], [202.4, -356.4], [203.9, -358.3], [207, -359.1]]; // the two mouths of the underpass, left to right as you face them

export function build(k) {
  const F = k.F, w = k.at(0, 0, 0, 0), n = w.near, UP = [0, 1, 0], flat = { mat: 'plain', eave: 0, parapet: 0, base: null, cornice: null, crenel: 0, win: { type: 'none' } }, one = (wall, o) => k.style('concrete', { ...flat, wall, trim: wall, roof: wall, ...o });
  const rock = one('#867a68', { mat: 'granite', trim: '#9b907d', roof: '#9b907d' }), conc = one('#bcb3a4'), under = one('#8f887d'), iron = one('#2f3337'), asphalt = one('#6e6f72'), blue = one('#a3a9ab'), lime = one('#cdc4b2', { mat: 'ashlar' });
  const [cap, west, east] = TRAIL, level = (D, i, t) => { // the height of deck D's line at the point nearest to (i, t)
    let best = 1e9, y = 0; for (let j = 1; j < D.length; j++) { const [a, b] = [D[j - 1], D[j]], dx = b[0] - a[0], dz = b[2] - a[2], u = Math.min(1, Math.max(0, ((i - a[0]) * dx + (t - a[2]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(i - a[0] - dx * u, t - a[2] - dz * u); if (d < best) { best = d; y = a[1] + (b[1] - a[1]) * u; } } return y; };
  const top = (x, z) => Math.max(x < 189.5 || z > -376 ? z < -384.5 ? level(west, x, z) : level(cap, x, -367) : level(east, x, z), k.ground(x, z) - 3); // (the street's edge above a wall)
  const bar = (f, a, b, y0, y1, t, s) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / L * t / 2, z = (b[0] - a[0]) / L * t / 2, P = (p, e, y) => [p[0] + x * e, p[1] + y, p[2] + z * e]; // a level or sloping bar from a to b, y0 to y1 over them
    for (const e of [-1, 1]) f.face([P(a, e, y0), P(b, e, y0), P(b, e, y1), P(a, e, y1)], s, { out: [x * e, 0, z * e] }); f.face([P(a, -1, y1), P(b, -1, y1), P(b, 1, y1), P(a, 1, y1)], s, { flags: F.ROOF | F.FLAT, out: UP }); };
  const railing = (a, b, y0, h) => { // black iron: two rails, posts, thin uprights close by
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), at = t => a.map((v, i) => v + (b[i] - v) * t), posts = Math.max(1, Math.round(L / 2.4)), m = Math.round(L / 0.3); bar(n, a, b, y0 + h - 0.07, y0 + h, 0.08, iron); bar(n, a, b, y0 + 0.1, y0 + 0.15, 0.05, iron);
    for (let i = 0; i < posts; i++) { const p = at((i + 0.5) / posts); n.at(p[0], p[2], 0, p[1]).box(0, 0, 0.09, 0.09, y0, y0 + h + 0.06, iron, { plain: true }); }
    const tx = (b[0] - a[0]) / L * 0.012, tz = (b[2] - a[2]) / L * 0.012; for (let i = 0; i < m; i++) { const [x, y, z] = at((i + 0.5) / m); for (const e of [-1, 1]) n.face([[x - tx, y + y0 + 0.12, z - tz], [x + tx, y + y0 + 0.12, z + tz], [x + tx, y + y0 + h - 0.05, z + tz], [x - tx, y + y0 + h - 0.05, z - tz]], iron, { out: [-tz * e, 0, tx * e] }); }
  };
  // A wall along a line (left to right as you face it): down into the ground, a low parapet over the street, a railing on that. open: only the bridge's edge, over an underpass
  const wall = (line, { open = false, high = 0.42, rail = 0.78 } = {}) => line.slice(1).forEach((b, i) => {
    const side = j => { const p = line[j], q = line[j + 1], L = p && q && Math.hypot(q[0] - p[0], q[1] - p[1]); return L ? [-(q[1] - p[1]) / L, (q[0] - p[0]) / L] : null; }, miter = j => { const o = side(j - 1) ?? side(j), q = side(j) ?? o, m = 1 + o[0] * q[0] + o[1] * q[1]; return [(o[0] + q[0]) / m, (o[1] + q[1]) / m]; }, turn = new Map([[line[i], miter(i)], [b, miter(i + 1)]]); // (the back of the wall meets at its bends)
    const a = line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), out = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L], [ya, yb] = [a, b].map(p => top(...p)), s = open ? conc : rock, W = 0.4, P = (p, d, y) => [p[0] - turn.get(p)[0] * d, y, p[1] - turn.get(p)[1] * d]; k.home((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    const foot = open ? Math.min(ya, yb) - 1.05 : Math.min(...[0.5, 2].flatMap(d => [a, b].map(p => k.ground(p[0] + out[0] * d, p[1] + out[2] * d)))) - 0.7;
    w.wall(a, b, foot, [ya + high, yb + high], s, { plain: true }); w.face([P(a, W, ya - 0.15), P(b, W, yb - 0.15), P(b, W, yb + high), P(a, W, ya + high)], s, { out: out.map(v => -v) });
    w.face([P(a, -0.05, ya + high), P(b, -0.05, yb + high), P(b, W, yb + high), P(a, W, ya + high)], s, { flags: F.ROOF | F.FLAT, out: UP }); if (rail) railing(P(a, W / 2, ya + high), P(b, W / 2, yb + high), 0, rail);
    if (open) w.face([P(a, 0, foot), P(b, 0, foot), P(b, W, foot), P(a, W, foot)], under, { out: [0, -1, 0] });
  });
  wall([NORTH.at(-1), ...west.map(p => [p[0], p[2]])]); wall([END, ...east.slice(1, 3).map(p => [p[0], p[2]]).reverse(), NORTH[0]]); wall([...east.slice(3).map(p => [p[0], p[2]]).reverse(), END], { high: 0.04, rail: 0 }); // (from END on the college's own garden wall stands on it: murray-franklin-street.js)
  wall([[200.8, -341], SOUTH[0]]); wall([SOUTH.at(-1), [211, -358.3], [216.7, -356.1], [221.5, -354.2]]);
  wall(NORTH, { open: true }); wall(SOUTH, { open: true });

  // The underpass: stone on both sides, the bridge's flat underside with its beams, and the trail's own asphalt (the land's paint down here is the street's above)
  const low = -0.62, floor = -4.78, sides = [[SOUTH[0], NORTH.at(-1)], [NORTH[0], SOUTH.at(-1)]], ring = [...NORTH, ...SOUTH]; k.home(192, -368);
  for (const [a, b] of sides) w.wall(a, b, floor - 0.6, low, rock, { plain: true });
  w.cap(ring, low, under, { flags: F.PLAIN, up: false }); w.cap(ring, low + 0.05, under); w.cap(ring, floor, asphalt); // (the one facing up keeps the sun off the beams)
  for (let i = 1; i < 8; i++) { const at = ([a, b], t) => [a[0] + (b[0] - a[0]) * t, low - 0.35, a[1] + (b[1] - a[1]) * t], t = i / 8, a = at(sides[0], t), b = at(sides[1], 1 - t); bar(n, a, b, 0, 0.36, 0.4, under); n.face([a, b].flatMap((p, j) => (j ? [1, -1] : [-1, 1]).map(e => [p[0] + e * 0.13, p[1], p[2] + e * 0.15])), under, { out: [0, -1, 0] }); }
  for (const t of [0.25, 0.75]) w.light(201 + (180 - 201) * t, floor, -356 + (-381 + 356) * t, 7, 4, 0.5);

  // The steps: a landing where the walk from the college arrives, down to the trail on one side, a bluestone terrace on the other, limestone walls round it
  const s = k.at(177, -394.9, -49.4, -3.62), d = s.near, down = -0.9, slab = (x0, x1, y) => s.box((x0 + x1) / 2, 0, x1 - x0, 2.4, down - 0.5, y, blue, { plain: true });
  k.home(177, -395); slab(-1.2, 5.6, 0); for (let i = 0; i < 5; i++) slab(-1.2 - (i + 1) * 0.5, -1.2 - i * 0.5, down * (i + 1) / 6); slab(-6, -3.7, down);
  const low_ = (x0, z0, x1, z1, y0, y1) => s.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1, lime, { plain: true, roof: lime });
  low_(-3.6, 1.2, 5.95, 1.55, -1.8, 0.45); low_(5.6, -1.55, 5.95, 1.2, -1.8, 0.45); low_(1.3, -1.55, 5.6, -1.2, -1.2, 0.45); low_(-6.35, -1.55, -1.3, -1.2, -1.8, 0.45); low_(-6.35, -1.2, -6, 1.55, -1.8, 0.45);
  for (const z of [-1.05, 1.05]) { const [a, b] = [[-1.1, 0.85, z], [-3.8, 0.85 + down, z]].map(p => d.pt(p)); bar(n, a, b, 0, 0.05, 0.05, iron); for (const [x, y] of [[-1.1, 0], [-3.8, down]]) d.box(x, z, 0.05, 0.05, y, y + 0.88, iron, { plain: true }); }
}
