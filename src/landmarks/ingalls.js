// Ingalls Rink, "the Whale" (Eero Saarinen, 1956-58), Sachem Street: a concrete backbone arches 100 m from tip to tip, and a roof of
// timber on steel cables hangs from it to two low walls bent like an eye. Heights and plan are off the 2023 laser scan; the horn, the
// lamps on it and the glass front, which the scan missed, were measured in four photographs whose cameras it fixes.

export const name = 'Ingalls Rink', replaces = ['w76235245'];
const mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = Math.min(Math.max((v - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); }, range = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const NECK = 40.6, GLASS = 42.5; // where the eye ends and the two porches begin; the glass front behind the porch

// The top of the backbone: a parabola that turns up again into a horn at each end (the southern one is the higher).
const spine = z => { const a = Math.abs(z), p = 18 - 0.0108 * a * a, q = z > 0 ? 4.25 + 0.0192 * Math.max(a - 39, 0) ** 2 : 3.9 + 0.0149 * Math.max(a - 39.5, 0) ** 2, h = Math.max(3 - Math.abs(p - q), 0) / 3; return Math.max(p, q) + h * h * 0.75; };
const keel = z => spine(z) - 1.4 + 0.65 * Math.min(Math.abs(z) / 36, 1) ** 1.5 - 0.3 * step(42, 49, Math.abs(z)); // where the roof meets its side
const half = z => Math.max(Math.sqrt(3600 - Math.min(z * z, 2500)) - 29.5, 14.4), rim = z => 1.25 + 1.9 * Math.cos(Math.min(Math.abs(z) / 42, 1) * Math.PI / 2) ** 1.4; // the eye: two arcs of 60 m; the height of its edge
const edgeZ = x => 49.6 - 0.285 * (Math.abs(x) - 0.6); // the porch's front edge
// The roof over (x, z): it hangs like a cloth from the keel to the rim.
function roof(x, z) {
  const a = Math.abs(z), g = Math.sign(z) || 1, t = a > NECK ? (a - NECK) / (edgeZ(x) - NECK) : 0, zc = a > NECK ? g * mix(NECK, 49.6, t) : z, W = half(zc), u = Math.min((Math.abs(x) - 0.6) / (W - 0.6), 1), e = rim(zc) + 0.25 * t;
  return e + (keel(zc) - e) * (1 - u) ** (t ? mix(2, 1.5, t) : 1.9 + 0.4 * Math.min(a / 30, 1) ** 2);
}

export function build(k) {
  k.home(199.8, -700.2); const f = k.at(199.81, -700.16, -6.34, 3), F = k.F; // +z looks south down the plaza to Sachem Street; the backbone runs along x = 0
  const make = (wall, o = {}) => k.style('concrete', { wall, trim: wall, roof: wall, mat: 'plain', win: { type: 'none' }, ...o });
  const bone = make('#b8a48f'), wallS = make('#c8bfae', { mat: 'ribs' }), fin = make('#d5cdbf'), soffit = make('#efe1c6'), skin = make('#525c6c', { mat: 'metal' }), dark = make('#434b58'), steel = make('#3a3d44', { doorCol: '#ffd9a0' });
  const glass = k.style('glassy', { wall: '#5d4c3d', trim: '#5d4c3d', glass: '#2c2d31', win: { type: 'curtain_wall' } }), oak = make('#d8a463');
  const smooth = { flags: F.PLAIN | F.ROUND };

  for (const t of [-1, 1]) {
    // half the roof, with a seam from backbone to wall every 1.4 m (city.js draws sheet metal's seams every 0.45 m of a vertex's u)
    const zs = range(30, -NECK, NECK), us = [0, 0.05, 0.12, 0.21, 0.32, 0.45, 0.6, 0.79, 1], end = g => range(5, 0, 1).slice(1).map(q => us.map(u => { const x = mix(0.6, 14.3, u), z = g * mix(NECK, edgeZ(x), q); return [t * x, roof(x, z), z]; }));
    const rows = [...end(-1).reverse(), ...zs.map(z => us.map(u => { const x = mix(0.6, half(z) - 0.35, u); return [t * x, roof(x, z), z]; })), ...end(1)], q = f.part, at = q.n;
    f.sheet(rows, skin, smooth); rows.flat().forEach((p, i) => { q.W[(at + i) * 4] = p[2] * 45 / 1.4; });
    // the wall under it leans out and curls over into a thick rim
    const wz = range(26, -44.6, 44.6), off = z => 2.2 - 1.9 * step(30, 41, Math.abs(z)), sec = z => { const W = half(z), e = rim(z) + 0.1, o = off(z); return [[W - o - 0.15, -4], [W - o, e - 1.9], [W - o * 0.84, e - 1.35], [W - o * 0.5, e - 0.95], [W - 0.12, e - 0.74]].map(([x, y]) => [t * x, y, z]); };
    const w0 = q.n; f.sheet(wz.map(sec), wallS, { ...smooth, out: [t, -0.3, 0] }); for (let i = 0; i < wz.length * 5; i++) q.W[(w0 + i) * 4] = wz[i / 5 | 0] * 60; // boarded concrete
    const band = (o0, y0, o1, y1, out) => f.sheet(wz.map(z => [[t * (half(z) - o0), rim(z) + y0, z], [t * (half(z) - o1), rim(z) + y1, z]]), bone, { ...smooth, out }); band(0.12, -0.64, 0, 0.12, [t, 0, 0]); band(0, 0.12, 0.5, 0.12, [0, 1, 0]);
  }

  // the backbone, 1.2 m wide, deeper where it flies out over the porches
  const bz = [...range(8, -50.6, -42.5), ...range(34, -42.5, 42.5).slice(1, -1), ...range(8, 42.5, 50.7)], bw = z => 0.6 - 0.16 * step(38, 50, Math.abs(z)), under = z => { const a = Math.abs(z); return a < GLASS ? keel(z) - 0.5 : mix(z > 0 ? 2.95 : 2.5, z > 0 ? 5.1 : 4.2, ((a - GLASS) / 8.2) ** 1.15); };
  for (const t of [-1, 1]) f.sheet(bz.map(z => [[t * bw(z), under(z), z - (Math.abs(z) > 50 ? Math.sign(z) * 0.3 : 0)], [t * bw(z), spine(z), z]]), bone, { flags: F.PLAIN, out: [t, 0, 0] });
  f.sheet(bz.map(z => [[-bw(z), spine(z), z], [bw(z), spine(z), z]]), bone, smooth);
  for (const g of [-1, 1]) { const z = g > 0 ? 50.7 : -50.6, w = bw(z), y = under(z), e = bz.filter(v => v * g >= GLASS - 0.01);
    f.face([[-w, y, z - g * 0.3], [w, y, z - g * 0.3], [w, spine(z), z], [-w, spine(z), z]], bone, { out: [0, 0, g] }); f.sheet(e.map(v => [[-bw(v), under(v), v - (Math.abs(v) > 50 ? g * 0.3 : 0)], [bw(v), under(v), v - (Math.abs(v) > 50 ? g * 0.3 : 0)]]), bone, { ...smooth, out: [0, -1, 0] }); }

  // the two porches: a plaster ceiling under the roof, a dark edge, a glass front, and a fin on each side that sweeps out at its foot
  const T = 0.42; // how thick the roof is at its edge
  for (const g of [1, -1]) {
    const foot = g > 0 ? -1.85 : -2.9, head = foot + 2.15, xs = range(8, 0, 1).map(u => mix(0.4, 14.3, u ** 1.25)), under = (x, z) => roof(Math.max(x, 0.6), z) - T;
    for (const t of [-1, 1]) {
      f.sheet(range(5, 0, 1).map(q => xs.map(x => { const z = g * mix(GLASS - 0.1, edgeZ(x), q); return [t * x, under(x, z), z]; })), soffit, { ...smooth, out: [0, -1, 0] });
      f.sheet([0, 1].map(q => xs.map(x => { const z = g * (edgeZ(x) + 0.04 * q); return [t * x, roof(Math.max(x, 0.6), z) - T * 1.05 * (1 - q) + 0.03 * q, z]; })), dark, { ...smooth, out: [0.2 * t, 0, g] });
      f.face([[t * 12.9, -4.5, g * (GLASS - 0.2)], [t * 13.35, -4.5, g * 45.4], [t * 14.2, 1.5, g * 45.4], [t * 13.85, 1.4, g * (GLASS - 0.2)]], fin, { out: [-t, 0, 0] });
      const skirt = [[14.75, 1.5], [14.72, 0.75], [14.58, 0.2], [14.6, -0.5], [14.85, -1.2], [15.4, -1.72], [16.3, -2.05], [17.5, -2.25], [17.5, -4.5]].map(([x, y]) => [t * x, y + (g > 0 ? 0 : (y < 0 ? 0.35 * y : 0))]), front = [[t * 13.35, -4.5], [t * 14.2, 1.5], ...skirt];
      for (const [z, o] of [[45.4, g], [44.6, -g]]) f.face(front.map(([x, y]) => [x, y, g * z]), fin, { out: [0, 0, o] });
      f.sheet(skirt.map(([x, y]) => [[x, y, g * 44.6], [x, y, g * 45.4]]), fin, { ...smooth, out: [t, 0.6, 0] }); f.box(t * 14.95, g * 45, 0.62, 0.8, 0.78, 1.52, fin, { plain: true, roof: fin }); f.box(t * 15.13, g * 45, 0.26, 0.8, 1.5, 1.8, fin, { plain: true, roof: fin });
      f.face([[t * 14.2, 1.5, g * 45.4], [t * 14.75, 1.5, g * 45.4], [t * 14.75, 1.5, g * 44.6], [t * 14.2, 1.5, g * 44.6]], fin, { out: [0, 1, 0] });
    }
    // fifteen bays of glass; nine of them are pairs of oak doors
    const wide = y => 12.95 + (y + 4.5) * 0.161, B = 1.8, pane = (x0, x1, y0, top, s, v0 = y0) => { const a = [x0, x1].map(x => Math.min(Math.max(x, -wide(y0)), wide(y0))), b = [x0, x1].map(x => Math.min(Math.max(x, -wide(1)), wide(1))), y = b.map(x => top ?? under(Math.abs(x), g * GLASS) + 0.06), w = x1 - x0, m = (x0 + x1) / 2, z = g * GLASS, uv = (x, v) => [g * (m - x), v - v0, Math.max(...y) - v0, w];
      if (b[1] - b[0] > 0.05) { const c = [[a[0], y0], [a[1], y0], [b[1], y[1]], [b[0], y[0]]].slice(a[1] - a[0] > 0.01 ? 0 : 1); f.face(c.map(p => [...p, z]), s, { flags: F.ONE, out: [0, 0, g], uv: c.map(p => uv(...p)) }); } };
    for (let i = -8; i <= 8; i++) { const x = i * B, door = g > 0 && Math.abs(i) < 5; pane(x - B / 2, x + B / 2, head, null, glass);
      pane(x - B / 2, x + B / 2, foot - 0.6, head, glass, foot);
      if (door) { for (const q of [-1, 0, 1]) f.near.box(x + q * 0.8, GLASS + 0.07, q ? 0.13 : 0.24, 0.1, foot - 0.5, head - 0.06, oak, { plain: true, top: false }); for (const [y, h] of [[foot - 0.3, 0.5], [foot + 0.98, 0.12], [head - 0.2, 0.14]]) f.near.box(x, GLASS + 0.06, 1.6, 0.08, y, y + h, oak, { plain: true }); }
      if (Math.abs(x + B / 2) < 13) f.near.box(x + B / 2, g * (GLASS + 0.05), 0.09, 0.22, foot - 0.5, under(Math.abs(x + B / 2), g * GLASS) + 0.02, glass, { plain: true, top: false }); }
    f.near.box(0, g * (GLASS + 0.04), wide(head) * 2 - 0.1, 0.12, head - 0.06, head + 0.08, glass, { plain: true });
    // low ventilators like flying saucers on the roof
    for (const x of g > 0 ? [-12.6, 12.6] : [-12.6, 12.6, -4.2]) { const z = x === -4.2 ? -7.5 : g * 30.5, y = roof(Math.abs(x), z); f.near.lathe(x, z, [[0.72, y - 0.6], [0.72, y + 0.42], [1.12, y + 0.62], [1.12, y + 0.72], [0.7, y + 0.98], [0, y + 1.06]], dark, { n: 12, soft: true }); }
  }

  // the horn's lamps: a blade of steel let into the concrete carries four long pods
  const neck = [[6.95, 50.72, 5.2, 50.42, 0.43, 0.03], [7.32, 51.5, 6.5, 51.15, 0.3, 0.1], [7.7, 52.3, 7.22, 52.1, 0.16, 0.12], [8.02, 53.2, 7.72, 53.15, 0.13, 0.13]].map(([y1, z1, y0, z0, a, b]) => [[-a, y1, z1], [a, y1, z1], [b, y0, z0], [-b, y0, z0]]);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) f.face([neck[i][j], neck[i][(j + 1) % 4], neck[i + 1][(j + 1) % 4], neck[i + 1][j]], steel, { out: [[0, 1, -0.3], [1, 0, 0.2], [0, -1, 0.6], [-1, 0, 0.2]][j] });
  for (const [x, y] of [[-1.05, 8.42], [-0.5, 8.12], [0.5, 8.12], [1.05, 8.42]]) {
    const c = [x, y, 53.55], ax = [Math.sign(x) * 0.07, 0.4, 0.914], r = 0.38, side = [1, 0, -Math.sign(x) * 0.077], up = [0, 0.914, -0.4], on = (d, a) => c.map((v, i) => v + ax[i] * d + (side[i] * Math.cos(a) + up[i] * Math.sin(a)) * r), tip = d => c.map((v, i) => v + ax[i] * d);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI / 3, o = [0, 1, 2].map(j => side[j] * Math.cos(a + 0.52) + up[j] * Math.sin(a + 0.52)); f.face([on(0, a), on(0, b), tip(1.45)], steel, { out: o }); f.face([on(0, a), on(0, b), tip(-0.8)], steel, { out: o }); }
    const L = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [c[0] + Math.cos(a) * 0.17, c[1] - 0.27 + Math.sin(a) * 0.1, c[2] + 0.42 + Math.sin(a) * 0.14]; }); f.near.face(L, steel, { flags: F.PLAIN | F.GLOW, out: [0, -1, 0.6] });
    f.near.box(x * 0.62, 53.3, Math.abs(x) * 0.8, 0.14, 7.86, 8.04, steel, { plain: true });
  }
}
