// Tsai CITY, the Tsai Center for Innovative Thinking (Weiss/Manfredi, 2020): an oval pavilion in the plaza behind Becton. Its skin is clear glass, 6.7 m high,
// that ripples in and out round the whole oval, two panes to a wave, dark joints between them; a thin pale rim above, a ledge below. What you see is what stands
// inside: white columns, yellow walls, a gallery half way up, the tall room at the south end with its orange chairs. A planted roof with one round skylight.
export const name = 'Tsai CITY';
export const replaces = ['w981830373'];

const A = 23.6, B = 9.2, WAVES = 36, STEPS = 6; // half its length and width; ripples, and plan points to each
// n points evenly spaced along the oval, `out` from its line, swaying by `wave`; +z is south, they run left to right as seen from outside
const oval = (n, out = 0, wave = 0) => {
  const N = 1440, at = [0], p = i => { const a = -i / N * 2 * Math.PI; return [B * Math.cos(a), A * Math.sin(a)]; }; for (let i = 1; i <= N; i++) { const a = p(i - 1), b = p(i); at.push(at[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  let j = 0; return Array.from({ length: n }, (_, i) => { const s = i / n * at[N]; while (at[j + 1] < s) j++; const [x, z] = p(j + (s - at[j]) / (at[j + 1] - at[j])), u = x / (B * B), w = z / (A * A), L = Math.hypot(u, w), o = out + wave * Math.cos(i / n * WAVES * 2 * Math.PI); return [x + u / L * o, z + w / L * o]; });
};
const across = (z, d) => (B - d) * Math.sqrt(Math.max(0, 1 - (z / (A - d)) ** 2)); // half the width at z, d in from the line

export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, GLOW = F.TRIM | F.GLOW, tone = (col, glow = '#000000', o = {}) => k.style('concrete', { wall: col, trim: col, roof: col, mat: 'plain', roofMat: 'flat', glass: '#b9b4a8', doorCol: glow, base: null, cornice: null, door: 0, eave: 0, ...o, win: { type: 'none', w: 1, h: 2, sp: 9, sill: 1, ...o.win } });
  const rim = tone('#d3d4d1'), base = tone('#aaa7a1'), floor = tone('#cbc8c1', '#6b5230'), white = tone('#ece9e2', '#a98a55'), yellow = tone('#f6ad3a', '#c98a1c'), cloth = tone('#f8bb48', '#d99a20'), joint = tone('#2f3437'), orange = tone('#d9602f', '#7a3010'), oak = tone('#d8ad72', '#7a5524'), sedum = tone('#8f9f63'), sky = tone('#dfe8ea', '#8f8f80'), doors = tone('#d3d4d1', '#000000', { glass: '#4a5a62', win: { type: 'curtain_wall' } });
  k.home(210, -215); const t = k.at(209.7, -215.03, -11, -1.3), n = t.near, N = WAVES * STEPS;
  // a wall bent smoothly along a closed line of plan points; pane: how long one is, for the glass
  const skin = (f, p, y0, y1, s, flags = F.TRIM, pane = 0) => { const q = f.part, m = p.length, id = []; let u = 0;
    for (let i = 0; i <= m; i++) { const a = p[(i + m - 1) % m], b = p[i % m], c = p[(i + 1) % m], d = Math.hypot(c[0] - a[0], c[1] - a[1]), D = f.dir([(a[1] - c[1]) / d, 0, (c[0] - a[0]) / d]); if (i) u += Math.hypot(b[0] - a[0], b[1] - a[1]); q.face(D[0], D[1], D[2], s, flags | F.ROUND); for (const y of [y0, y1]) id.push(q.v(...f.pt([b[0], y, b[1]]), u, y - y0, y1 - y0, pane)); }
    for (let i = 0; i < m; i++) { const a = p[i], b = p[(i + 1) % m], D = f.dir([a[1] - b[1], 0, b[0] - a[0]]), L = Math.hypot(...D), e = i * 2; q.face(D[0] / L, 0, D[2] / L, s, flags | F.ROUND); q.facing(id[e], id[e + 2], id[e + 3]); q.facing(id[e], id[e + 3], id[e + 1]); } };

  // the ledge and what it stands on; the rim and the planted roof
  const line = o => oval(N, o, 0.27), low = line(0.14), glass = line(0), top = line(0.1);
  skin(t, line(-0.2), -3.2, 0.3, base); skin(t, low, 0.3, 0.52, rim); t.cap(low, 0.3, rim, { ...T, up: false }); t.cap(low, 0.52, floor, { flags: GLOW });
  skin(t, top, 7.2, 7.5, rim); t.cap(top, 7.2, white, { flags: GLOW, up: false }); t.cap(top, 7.5, rim); const bed = oval(72, -1.1); skin(t, bed, 7.4, 7.66, rim); t.cap(bed, 7.66, sedum, T); t.cyl(0, -8.4, 1.35, 7.6, 8.05, sky, { ...T, n: 20 });
  // the glass: clear but for what the sky leaves on it (city.js, PANE), a dark joint every half wave
  const pane = glass.reduce((L, p, i) => L + Math.hypot(p[0] - glass[(i + 1) % N][0], p[1] - glass[(i + 1) % N][1]), 0) / (WAVES * 2); skin(n, glass, 0.52, 7.2, joint, F.PANE, pane);
  for (let i = 1; i < N; i += STEPS / 2) t.lathe(...glass[i], [[0.03, 0.52], [0.03, 7.2]], joint, { n: 4, ...T }); // (a post, not a strip: a strip seen edge-on breaks up into dots)

  // inside: a white column at every wave; yellow rooms either side of the way through, stairs along them, the gallery over all of it
  for (const [x, z] of oval(WAVES, -1.1)) t.lathe(x, z, [[0.1, 0.5], [0.1, 7.2]], white, { n: 6, flags: GLOW });
  const O = { flags: GLOW, top: false }, room = (q, z0, z1, m) => t.prism([[q * 3.4, z0], ...Array.from({ length: m + 1 }, (_, i) => { const z = z0 + (z1 - z0) * i / m; return [q * across(z, 2.2), z]; }), [q * 3.4, z1]], 0.52, 7.2, yellow, O);
  const G = [...Array.from({ length: 25 }, (_, i) => { const z = 6.2 - i / 24 * (A - 1.3 + 6.2); return [across(z, 1.3), z]; }), ...Array.from({ length: 24 }, (_, i) => { const z = 6.2 - (23 - i) / 24 * (A - 1.3 + 6.2); return [-across(z, 1.3), z]; }), ...[-0.6, -0.2, 0.2, 0.6].map(u => [u * across(6.2, 1.3), 6.2 + 2 * (1 - u * u)])];
  t.prism(G, 3.55, 3.95, white, { flags: GLOW, roof: floor });
  for (const q of [-1, 1]) { room(q, 5.6, 0.6, 3); room(q, -3.9, -17, 8);
    for (let i = 0; i < 6; i++) { const at = j => { const z = -4.4 - j * 1.7; return [q * (across(z, 2.2) + 0.08), 0.6 + j * 0.56, z]; }, a = at(i), b = at(i + 1), up = p => [p[0], p[1] + 0.34, p[2]]; n.face([a, b, up(b), up(a)], white, { flags: GLOW, out: [q, 0, 0] }); }
    // a curtain drawn back beside the tall room, in folds
    const fold = Array.from({ length: 25 }, (_, i) => { const z = 9.6 - i * 0.24, x = q * (across(z, 1.55) + (i % 2 ? 0.09 : -0.09)); return [x, z]; }); for (let i = 0; i < 24; i++) for (const o of [1, -1]) n.face([[fold[i][0], 1.7, fold[i][1]], [fold[i + 1][0], 1.7, fold[i + 1][1]], [fold[i + 1][0], 7.2, fold[i + 1][1]], [fold[i][0], 7.2, fold[i][1]]], cloth, { flags: GLOW, out: [q * o, 0, 0] });
    // the ways in, one on either long side: a pale frame through the glass, two leaves under a light
    const e = t.at(q * (B - 0.55), -1.65, q * 90); e.box(0, 0.2, 3.9, 1.7, -0.6, 3.45, rim, { ...T, roof: rim }); e.open(0, 0.08, 1.05, 3.3, 3.05, doors, { m: 0.08, proud: 0.03 }); }
  t.box(0, -17.1, across(-17.1, 2.2) * 2, 0.2, 0.52, 7.2, yellow, O); for (const y of [1.4, 4.75]) n.box(0, -17.25, 3.6, 0.12, y, y + 1.3, white, { flags: GLOW });
  t.box(0, 5.2, 6.8, 0.2, 0.52, 3.55, white, O); n.box(-1.2, 5.35, 1.9, 0.1, 1.7, 2.8, joint, T);
  // the plaza north of it: a pale curb round each planted bed, with low light posts behind it
  for (const [side, line] of [[1, [[209.4, -262], [211.4, -260], [212.6, -258], [213.1, -255], [213.1, -252], [212.8, -250], [212.1, -247], [211.1, -244], [209.7, -241], [207.9, -238], [205.5, -235], [203.5, -233]]], [-1, [[234, -259], [229.6, -256.1], [226.5, -255], [224.1, -253], [222.2, -250], [221.1, -247], [220.4, -244], [220.1, -241], [220.2, -238], [220.9, -235], [222.1, -230], [223, -226]]], [1, [[227.5, -260], [221, -260.1], [217.8, -261.1], [214.3, -263], [211.2, -266], [208.7, -269], [206.2, -271]]]]) {
    const w = k.at(0, 0, 0, 0).near, m = line.length, P = line.map(([x, z], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(m - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * side, (b[0] - a[0]) / L * side]; return { x, z, n, y: k.ground(x, z) + 0.17, at: (d, h) => [x + n[0] * d, h, z + n[1] * d] }; });
    for (let i = 0; i + 1 < m; i++) { const a = P[i], b = P[i + 1]; for (const [d, e, h, out] of [[-0.02, -0.02, -0.6, [-a.n[0], 0, -a.n[1]]], [-0.02, 0.32, 0, [0, 1, 0]], [0.32, 0.32, -0.6, [a.n[0], 0, a.n[1]]]]) w.face([a.at(d, a.y), b.at(d, b.y), b.at(e, b.y + h), a.at(e, a.y + h)], rim, { ...T, out }); }
    for (let i = 1; i + 1 < m; i += 2) { const [x, y, z] = P[i].at(0.75, P[i].y - 0.4); w.lathe(x, z, [[0.075, y], [0.075, y + 0.98]], rim, { n: 8, ...T }); w.lathe(x, z, [[0.075, y + 0.98], [0.075, y + 1.1], [0, y + 1.1]], sky, { n: 8, flags: GLOW }); } }
  // the tall room: tables on wheels with orange chairs, yellow armchairs along the glass; more tables up on the gallery
  const chair = (f, x, z, s, y = 0.52) => { f.box(x, z, 0.46, 0.46, y + 0.42, y + 0.5, s, { flags: GLOW }); }, set = (x, z, deg, y = 0.52) => { const f = n.at(x, z, deg); f.box(0, 0, 1.7, 0.8, y + 0.7, y + 0.76, oak, { flags: GLOW }); for (const q of [-1, 1]) { f.box(q * 0.6, 0, 0.07, 0.6, y, y + 0.7, rim, { ...T, top: false }); chair(f, q * 0.4, q * 0.75, orange, y); f.box(q * 0.4, q * 0.97, 0.44, 0.05, y + 0.5, y + 0.9, orange, { flags: GLOW }); } };
  for (const [x, z, d] of [[-3.6, 9.2, 0], [0.4, 10.4, 90], [4, 9.4, 0], [-3, 13, 90], [1.2, 14, 0], [4, 12.8, 90], [-0.6, 17.4, 0]]) set(x, z, d); for (const [x, z] of [[-1.7, 3.2], [1.8, 1], [-1.6, -2.4], [1.4, -19.6]]) set(x, z, 0, 3.95); set(0, -19.8, 90);
  for (let i = 0; i < 12; i++) { const z = 9.6 + (i >> 1) * 1.9, q = i % 2 ? 1 : -1, f = n.at(q * across(z, 2.4), z, q * -90 + q * (z - 9) * 5); f.box(0, 0, 0.68, 0.62, 0.8, 0.98, yellow, { flags: GLOW }); f.box(0, -0.3, 0.7, 0.12, 0.9, 1.4, yellow, { flags: GLOW }); }
}
