// The four courts of Branford College, after photographs of 2010 to 2025, the plans of 2019 in Yale's study of Beatrix Farrand's landscapes and
// the state's aerial pictures of 2019 and 2023. Linonia: brick striped with pale sandstone, cobbles between flagged walks, a round stone bench
// under the honey locust. The Great Court: flagged walks, mulch round the trees, beds along the walls, the terrace with its balustrade.
// Calliope: a round terrace before the gate tower and the twin gables with the oak door. Brothers in Unity: only its paving and the bed of its
// tree, for no photograph shows its walls. What is further off than a wall is near detail in the city's own mesh: no draw call.
// The measured walls behind all this are dressed in branford-saybrook.js.
import { ngon, rect } from '../landmark-kit.js';
import { archRing, balustrade, block, downpipe, gardenWall, lantern, onLand, place, skin } from './college-parts.js';

export const name = 'Courts of Branford';
const BR = [-210.51, 91.64, -28.43], inB = place(...BR);
export const cuts = [inB(rect(25.4, 13.2, 1.6, 2)), ...[-2.78, -0.3, 2.8].map(x => inB(rect(x, 29.2, 0.6, 1.4)))]; // what the scan made of Linonia's north gable, behind a tree, and of Calliope's twin gables
export const BRICK = { wall: '#9c6350', trim: '#d0c3a8', roof: '#7a7168', base: null, crenel: 0, glass: '#48525f' }; // Linonia's walls, for the gables of branford-saybrook.js too

const FLAG = '#cdc3b0', COBBLE = '#6d777c', SLATE = '#a3aaa8', MULCH = '#76604f', TURN = { n: 0, e: -90, s: 180, w: 90 };
const some = i => (i * 0.6180339887 + 0.137) % 1; // 0..1, well spread from one to the next
const GRANITE_SEATS = false; // in the Great Court: the map's three wooden benches still stand there (tools/place.mjs takes them away: data/raw/pack-requests/branford.md)

export function build(k) {
  k.home(-216, 99); const B = k.at(...BR, 2), F = k.F, flat = c => k.style('limestone', { wall: c, mat: 'plain', trim: c, roof: c, roofMat: 'flat', base: null, cornice: null, win: { type: 'none' } });
  const S = (o = {}, type = 'none') => k.style('gothic', { wall: '#b6a68b', trim: '#d5c8ae', roof: '#7a7168', glass: '#48525f', base: null, crenel: 0, ...o, win: { w: 2, h: 5, sp: 9, sill: 1, type } });
  const stone = S(), lime = S({ wall: '#cbbea4', mat: 'ashlar', roof: '#cbbea4', roofMat: 'flat' }), tudor = S({}, 'tudor'), tracery = S({}, 'tracery'), red = S({ doorCol: '#96482f' }, 'door'), oak = S({ doorCol: '#b9702f' }, 'door'), glazed = S({ trim: '#964830' }, 'tudor'), brick = k.style('brickGothic', { ...BRICK, win: { type: 'none' } });
  const sand = flat('#c7b799'), kerb = flat('#b3a992'), leaf = [flat('#5f8248'), flat('#6f9150'), flat('#56763f')], ivy = flat('#587c42'), granite = flat('#5b6064');
  const pave = (r, c = FLAG) => B.pave(r, c), box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const bush = (x, z, r, h) => { const i = Math.round(Math.abs(x * 7 + z * 13)), f = onLand(B, x, z, i * 40).near; for (const [a, q, y, c] of [[-0.3, 0.72, 1, 0], [0.42, 0.6, 0.74, 1]]) f.lathe(a * r, a * r * 0.4, [[r * q * 0.85, -0.2], [r * q, h * y * 0.45], [r * q * 0.62, h * y * 0.86], [0, h * y]], leaf[(i + c) % 3], { n: 6, soft: true }); };
  const cover = (x, z, w, d) => { const f = onLand(B, x, z).near; f.loft(rect(0, 0, w, d), -0.3, rect(0, 0, w - 0.3, d - 0.3), 0.17, ivy, { flags: F.PLAIN, top: true }); };
  // a planted bed: earth inside a low kerb of stone along the sides that are numbered
  const bed = (r, sides = []) => { pave(r, MULCH); for (const i of sides) { const [a, b] = [r[i], r[(i + 1) % r.length]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); block(onLand(B, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI).near, 0, 0, L + 0.1, 0.13, -0.3, 0.1, kerb, 'fbt'); } };

  linonia(); great(); calliope(); brothers();

  // ---- Linonia Court
  function linonia() {
    const crown = (x, z) => 3.4 + onLand(B, x, z).y - B.y, N = [33.35, 14.15, crown(33.35, 14.7), 1.3], E = [38.8, 26.4, crown(38.8, 25.9), 1.3], gates = [N, E];
    // where the walls run, left to right as seen from the court: [x0, z0, x1, z1, foot, top, top at the other end]
    const rows = [[20.2, 13.2, 22, 13.2, -1.5, 9.9], [22, 13.2, 22, 14.4, -1.5, 7.3], [22, 14.4, 25.1, 14.4, -1.5, 7.3, 10.4], [25.1, 14.4, 28.2, 14.4, -1.5, 10.4, 7.3], [28.2, 14.4, 28.2, 14.15, -1.5, 7.3], [28.2, 14.15, 39.1, 14.15, -1.5, 6.6], [39.1, 14.15, 39.1, 15.7, -1.5, 12.2], [39.1, 15.7, 40.6, 15.7, -1.5, 12.2],
      [40.6, 15.7, 40.6, 16.3, -1.5, 12.2], [40.6, 16.3, 40.5, 26.4, -1.5, 9.1], [40.5, 26.4, 37.5, 26.4, -1.5, 5.2], [37.5, 26.4, 37.5, 26.22, -1.5, 5.6], [37.5, 26.22, 35.7, 26.22, -1.5, 5.7, 8.4], [35.7, 26.22, 33.45, 26.22, -1.5, 8.4, 5.5], [33.45, 26.22, 33.45, 27.85, -1.5, 5.2], [33.45, 27.85, 21.6, 27.85, -1.5, 3.6], [20.1, 27, 20.2, 13.2, -1.5, 9.9]];
    skin(B, rows, brick, { gates, plain: true });
    // each wall as [its side, where it stands, from, to, top, its windows: along, sill, width, height, look]
    const pair = (u, y, w = 1.9, h = 1.5, s = tudor) => [u, y, w, h, s], walls = [
      ['n', 14.4, 22, 28.2, 7.3, [pair(24.1, 1.35, 1.2, 1.7), pair(26.4, 1.35, 1.6, 1.7), pair(25.1, 4.6, 2.5, 1.6), pair(25.1, 7.4, 1.2, 1.2)], []],
      ['n', 14.15, 28.2, 39.1, 6.6, [pair(29.8, 1.35, 1.2, 1.7), pair(29.8, 4.6, 1.3, 1.4), pair(33.35, 5, 1.3, 1.1), pair(37.2, 4.75, 2.1, 1.35)], [[N[0], 1.75, 3.95], [37.6, 1.7, 4.3]]],
      ['e', 40.55, 16.3, 26.4, 9.1, [pair(18.9, 1.35, 2.6, 1.75, tracery), pair(24.6, 1.35, 1.9), pair(18.9, 4.55, 2), pair(23.6, 4.55, 2), pair(18.9, 7.2, 1.7, 1.2), pair(23.6, 7.2, 1.7, 1.2)], [[21.8, 0.75, 3.2, 2]]],
      ['s', 26.22, 33.45, 37.5, 5.5, [pair(35.6, 1.3, 1.6, 2)], [[38.8, 1.5, 9]]],
      ['s', 26.4, 37.5, 40.5, 5.2, [], [[38.8, 1.45, 4]]], ['e', 39.1, 14.15, 15.7, 12.2, [], [[14.9, 0.8, 4.4]]], ['n', 15.7, 39.1, 40.6, 12.2, [], [[39.8, 0.8, 5.2]]], ['n', 13.2, 20.2, 22, 9.9, [], []],
      ['s', 27.85, 21.6, 33.45, 3.6, [pair(32.4, 1.3, 1.3, 1.45), pair(29.5, 1.3, 0.62, 1.2), pair(26.4, 1.3, 1.8, 1.45), pair(23.1, 1.3, 1.2, 1.45)], [[31.05, 0.5, 3], [27.95, 0.5, 3], [24.8, 0.5, 3]]],
      ['w', 20.15, 13.2, 27, 9.9, [16.7, 20.8, 24.7].flatMap(z => [pair(z, 1.35), pair(z, 4.55), pair(z, 7.5, 1.7, 1.3)]), []]];
    let c = 0; for (const [side, at, u0, u1, top, wins, keep] of walls) {
      const mid = (u0 + u1) / 2, sg = side === 'n' || side === 'e' ? 1 : -1, f = B.at(...(side === 'n' || side === 's' ? [mid, at] : [at, mid]), TURN[side]), n = f.near, L = u1 - u0;
      for (const [u, y, w, h, s] of wins) f.open((u - mid) * sg, y, 0.09, w, h, s, { m: 0.2, proud: 0.07 });
      // pale sandstone in the brick: courses of uneven length and height, broken off at windows, longer blocks up both corners
      const holes = [...wins.map(([u, y, w, h]) => [(u - mid) * sg, w / 2 + 0.2, y - 0.2, y + h + 0.2]), ...keep.map(([u, r, y, y0 = -2]) => [(u - mid) * sg, r, y0, y])], piece = (a, b, y, h) => { if (b - a > 0.15) n.face([[a, y, 0.115], [b, y, 0.115], [b, y + h, 0.115], [a, y + h, 0.115]], sand, { flags: F.TRIM, out: [0, 0, 1] }); };
      for (let y = 1.15; y < top - 0.5;) {
        const h = 0.17 + 0.2 * some(++c), solid = holes.filter(q => q[2] < y + h && q[3] > y).sort((p, q) => p[0] - q[0]); let a = -L / 2 + (c % 2 ? 0 : 0.5 * some(c * 3));
        while (a < L / 2) { const b = Math.min(L / 2, a + 1.1 + 2.6 * some(c * 7 + a)); let p = a; for (const [x, r] of solid) if (x + r > p && x - r < b) { piece(p, Math.min(b, x - r), y, h); p = Math.max(p, x + r); } piece(p, b, y, h); a = b + 0.3 + 1.1 * some(++c); }
        y += h + 0.2 + 0.2 * some(c * 5);
      }
      { let a = -L / 2; for (const [x, r, y0] of [...holes.filter(q => q[2] < 0.8), [L / 2, 0, 0]].sort((p, q) => p[0] - q[0])) { if (x - r - a > 0.2) { block(n, (a + x - r) / 2, 0.09, x - r - a, 0.16, -0.6, 0.78, lime, 'flr'); block(n, (a + x - r) / 2, 0.12, x - r - a, 0.24, 0.78, 0.93, lime, 'ftulr'); } a = x + r; } } // the plinth of stone and its moulding
    }
    // the north range: its gable's roof and coping, and the main roof that the scan's tree had hidden
    B.face([[22, 6.55, 14.3], [28.4, 6.7, 14.1], [25.3, 10.55, 10.1], [22, 7.6, 13.1]], stone, { flags: F.ROOF, out: [0, 1, 1] });
    for (const t of [-1, 1]) { B.face([[25.1 + t * 3.2, 7.2, 14.6], [25.1, 10.4, 14.6], [25.1, 10.4, 10], [25.1 + t * 3.2, 7.2, 13.2]], stone, { flags: F.ROOF, out: [t, 1, 0] }); cope(25.1, 14.5, t, 3.2, 7.25, 10.45, 1); }
    // the way to the Great Court: a hood over its arch, a lantern; the bay window of five lights; the oak door across the corner, under a tablet
    { const q = onLand(B, 33.35, 14.24), e = 0.94; archRing(q.near, 0, 0, 3.16, 2.3, 2.46, e + 0.35, 0.13, 0.2, lime, { jambs: false }); lantern(q, 0, 3.98, 0.02, { r: 0.12, h: 0.32, reach: 0.26 }); }
    { const r = [[35.95, 14.1], [36.65, 15.5], [39.15, 15.5], [39.15, 14.1]], n = B.near; B.prism(r, -1.5, 3.35, lime, { plain: true, top: false }); B.loft(r, 3.35, [[36.45, 14.1], [36.95, 14.75], [39.15, 14.75], [39.15, 14.1]], 4.15, lime, { flags: F.PLAIN, top: true }); for (const [y, h, o] of [[0.78, 0.15, 0.08], [3.2, 0.2, 0.14]]) n.band(r, y, h, o, lime); B.open(37.85, 1.2, 15.5, 2.25, 1.85, tracery, { m: 0.12, proud: 0.05 }); n.open(36.3, 1.2, 14.8, 0.95, 1.85, tracery, { turn: -63.4, m: 0.1, proud: 0.05 }); }
    corner([39.05, 15.6], [40.65, 17.2], [40.65, 15.6], 4.5, true); corner([21.65, 27.9], [20.05, 26.3], [20.05, 27.9], 3.5, false);
    block(B.near.at(40.46, 21.8, -90), 0, 0.03, 1.15, 0.07, 2.2, 2.85, lime, 'fblrtu', F.TRIM); // Linonia's name
    for (const [x, z, t, y] of [[31.55, 14.24, 0, 6.5], [35.7, 14.24, 0, 6.5], [40.46, 17.45, -90, 9], [40.46, 25.9, -90, 9], [20.24, 22.75, 90, 9.8], [20.24, 14.6, 90, 9.8]]) downpipe(B.at(x, z, t), 0, 0, -0.2, y);
    for (const x of [24.8, 27.95, 31.05]) B.near.at(x, 27.76, 180).buttress(0, 0, -0.6, 2.9, 0.62, 0.5, brick, { steps: [[0.9, 0.62], [2.9, 0.5]] });
    // the ground: flagged walks round three panels of cobbles, planted beds along the walls
    pave([[20.2, 13.3], [22, 13.3], [22, 14.4], [40.5, 14.2], [40.5, 26.4], [33.5, 26.4], [33.5, 27.9], [21.6, 27.8], [20.2, 27]]);
    for (const r of [[[24.7, 17.5], [30.6, 17.5], [30.7, 17.9], [24.9, 23.1], [24.7, 22.8]], [[32.5, 18.1], [33.1, 17.7], [33.7, 18], [37.8, 23.8], [37.8, 24.1], [26.3, 24.1], [26.1, 23.8]], [[35.3, 17.5], [38.8, 17.5], [39.1, 17.8], [39.1, 23.5], [38.8, 23.4]], box(27.9, 25.5, 33.4, 27.8)]) pave(r, COBBLE);
    bed([[23.1, 14.5], [31.7, 14.2], [31.7, 15.2], [31.1, 15.9], [23.2, 15.9]], [1, 2, 3, 4]); bed([[35, 14.2], [36, 14.2], [36.7, 15.6], [38.7, 15.6], [38.4, 16.1], [35.6, 16.1], [35, 15.3]], [3, 4, 5, 6]);
    bed([[20.2, 17.3], [21.8, 17.3], [23.3, 19.1], [23.3, 24.3], [21.9, 25.6], [20.2, 25.6]], [0, 1, 2, 3, 4]); bed([[22.8, 27.8], [22.8, 26.9], [24.4, 25.5], [27.8, 25.5], [27.8, 27.8]], [0, 1, 2]); bed([[33.6, 25.4], [36.7, 25.4], [37.4, 26.1], [37.4, 26.3], [33.6, 26.3]], [0, 1]); bed([[40.4, 17.8], [40.1, 18.1], [40.1, 23.6], [40.4, 23.9]], [1]);
    cover(29.5, 15, 3.4, 1.1); cover(37.2, 15.85, 2.4, 0.4); cover(35.3, 25.9, 3, 0.6); for (const [x, z, r, h] of [[24.6, 15.2, 0.5, 0.7], [26.7, 15.1, 0.75, 1.5], [21.2, 18.6, 0.75, 1.1], [21.9, 20.2, 0.85, 1.25], [21.1, 21.8, 0.7, 1], [22, 23.2, 0.8, 1.2], [21.2, 24.6, 0.65, 0.9], [24.2, 26.7, 0.6, 0.8], [26.3, 26.8, 0.7, 0.75]]) bush(x, z, r, h);
    // the round bench of stone about the honey locust (where the scan has the tree), and three stone posts with a rail for bicycles
    { const f = onLand(B, 31.8, 21.9), n = f.near; pave(ngon(31.8, 21.9, 0.98, 16), MULCH); n.lathe(0, 0, [[0.86, 0.34], [1.24, 0.34], [1.34, 0.41], [1.3, 0.5], [0.86, 0.5], [0.86, 0.34]], sand, { n: 20 }); for (let i = 0; i < 7; i++) { const q = n.at(0, 0, i * 360 / 7 + 12); block(q, 0, 1.06, 0.2, 0.36, -0.2, 0.35, sand, 'fblr'); } }
    for (const x of [28.6, 30.7, 32.8]) { const n = onLand(B, x, 26.9, 180).near; block(n, 0, 0, 0.27, 0.27, -0.3, 0.78, lime, 'fblr'); n.spire(rect(0, 0, 0.27, 0.27), 0.78, 1, lime, { flags: F.PLAIN }); if (x < 32) block(n.at(-1.05, 0), 0, 0, 1.9, 0.05, 0.55, 0.6, granite, 'fbt'); }

    // one side of a gable's coping; and a wall across a corner of the court with a red panelled door in it, its top sloping back into the corner c
    function cope(x, z, t, a, y0, y1, out) { const p = [[x + t * (a + 0.08), y0 - 0.02, z + out * 0.1], [x, y1 + 0.12, z + out * 0.1], [x, y1 - 0.16, z + out * 0.1], [x + t * (a - 0.12), y0 - 0.16, z + out * 0.1]], n = B.near; n.face(p, lime, { flags: F.TRIM, out: [0, 0, out] }); n.face([p[0], p[1], [x, y1 + 0.12, z - out * 0.3], [p[0][0], p[0][1], z - out * 0.3]], lime, { flags: F.TRIM, out: [t, 1, 0] }); }
    function corner(a, b, c, top, carved) {
      B.wall(a, b, -1.5, top, lime, { plain: true }); B.face([[a[0], top, a[1]], [b[0], top, b[1]], [c[0], top + 0.7, c[1]]], lime, { flags: F.TRIM, out: [0, 1, 0] });
      const f = onLand(B, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), n = f.near; f.open(0, 0.14, 0.02, 1.15, 2.35, red, { rise: 0.85, m: 0.02, proud: 0.02 }); archRing(n, 0, 0, 1.18, 0, 1.64, 0.87, 0.2, 0.12, lime); n.cyl(0, 0, 1.1, -0.3, 0.14, sand, { n: 8, from: -90, to: 90 });
      if (carved) { block(n, 0, 0.03, 1.1, 0.08, 3.35, 4.05, sand, 'flrtu', F.TRIM); lantern(f, 0, 2.7, 0.03, { r: 0.11, h: 0.3, reach: 0.25 }); }
    }
  }

  // ---- the Great Court
  function great() {
    // flagged walks: along the ranges, the arc through the lawn, round places where the ways cross in the south corners
    for (const r of [box(-41.4, -2.2, 41.3, -0.1), [[-35.6, -2.9], [-34.7, -4.5], [-31.9, -4.5], [-29.5, -2.2], [-29.5, -0.4], [-31, 1.5], [-31, 4.4], [-34.8, 4.4], [-34.8, 1.5], [-35.9, 0]], [[29.7, -2.2], [32, -4.3], [34.2, -4.3], [36.4, -2.4], [36.4, 0], [34.8, 2], [34.8, 4.8], [32, 4.8], [31.3, 2], [29.7, -0.3]], box(-3.4, -0.3, 2.3, 2.4), box(-33.7, -28, -31.8, -4.3), box(32.2, -33.5, 34.3, -4.3), [[-29.8, -31.2], [-15.1, -31.2], [-10.5, -30.6], [11.5, -30.6], [15.3, -30.6], [35.1, -30.6], [35.1, -29.3], [17.3, -29.3], [9.5, -28.5], [-10.7, -28.5], [-18, -29.6], [-29.8, -29.8]]]) pave(r);
    const arc = [[-31.8, -7], [-31.4, -10], [-30, -14], [-27.6, -18], [-24.2, -22], [-20.2, -25.4], [-15.4, -28], [-10.7, -28.9]], wide = (l, w) => { const e = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p, [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]]; }); return [...e.map(([p, o]) => [p[0] + o[0], p[1] + o[1]]), ...e.reverse().map(([p, o]) => [p[0] - o[0], p[1] - o[1]])]; };
    pave(wide(arc, 1.5)); pave(wide([[9.5, -28.9], [14.6, -28], [19.8, -25.4], [24.4, -21.8], [28, -17.6], [30.6, -13], [31.9, -8.6], [32.2, -5]], 1.6));
    for (const [x, z] of [[-13.1, -23.2], [15.5, -22.8], [-9.3, -3.7], [8.1, -3.7], [25, -7.4], [-28.2, -6]]) pave(ngon(x, z, x < -28 ? 3.1 : 1.35, 16), MULCH); // round the trees, widest under the old elm

    // beds along the south range, on both sides of the gate tower, and in the corners
    bed([[-30.4, 0], [-3.6, 0], [-3.6, 2.4], [-30.6, 2.2]], [0]); bed([[2.5, 0], [29.7, 0], [31, 1.9], [31, 3], [2.5, 2.4]], [0]); bed([[34.4, -8.6], [35.4, -9.8], [40.9, -9.8], [40.9, -2.4], [36.6, -2.4], [34.4, -4.4]], [0, 1, 4, 5]); bed([[34.5, -28.3], [40.9, -28.3], [40.9, -23.8], [35.6, -23.2], [34.5, -24.5]], [0, 2, 3, 4]);
    for (const [i, x] of [-29, -26.6, -23.6, -21.9, -18, -15.4, -12.7, -10, -7.4, -5, 4, 6.4, 9, 11.7, 14.2, 17, 19.2, 23, 25.6, 28.2].entries()) bush(x, 1.35 + 0.3 * some(i), 0.7 + 0.3 * some(i * 3), 0.8 + 0.7 * some(i * 5));
    for (const [x, z, r, h] of [[36.2, -8.2, 0.8, 1], [38.4, -8.6, 0.9, 1.3], [36.4, -5.8, 0.75, 0.9], [39.6, -4, 0.8, 1.1], [35.8, -27, 0.8, 1.1], [38, -26.6, 0.95, 1.4], [36.4, -24.8, 0.8, 1], [39.4, -24.9, 0.75, 1.2]]) bush(x, z, r, h);
    pave(box(-20.7, -0.1, -19.5, 2.4)); pave(box(20.5, -0.1, 21.7, 2.6)); // to the two doors
    // low planting before the north ranges (none near the steps of the hall's terrace); shrubs in the north corners of the lawn
    for (const [x0, x1] of [[-23.8, -17], [17, 24.3], [26.3, 31.6]]) bed(box(x0, -32.3, x1, -31.1), [2]); for (const [i, x] of [-22.8, -20.8, -18.6, 18.4, 20.6, 22.8, 27.4, 29.2, 30.8].entries()) bush(x, -31.65, 0.45 + 0.12 * some(i), 0.5 + 0.2 * some(i * 3));
    bed([[-31.4, -27.6], [-29.4, -27.6], [-28.7, -24.4], [-26.6, -21], [-28.4, -18.4], [-31, -18.6], [-31.4, -19.7]]); for (const [x, z, r, h] of [[-30.4, -23, 0.85, 1.3], [-29.2, -21.4, 0.7, 0.9], [-30, -19.8, 0.75, 1], [-28.2, -19.9, 0.6, 0.7], [24.7, -28, 0.9, 1.3], [25.8, -26.3, 1, 1.5], [26.9, -28.2, 0.85, 1.2], [24.4, -24.9, 0.8, 1]]) bush(x, z, r, h);

    // the west terrace: flags, a stone wall with a coping, a bed behind it, three round tables
    pave(box(-41.3, -25.8, -34.9, -3.2), SLATE); bed(box(-37.3, -25.2, -35.4, -7.4), [3]); gardenWall(B, [[-35.1, -25.5], [-35.1, -7.1]], 0.55, stone, lime, { th: 0.36 }); gardenWall(B, [[-35.1, -5.1], [-35.1, -4.1], [-36.1, -3.1], [-41, -3.1]], 0.55, stone, lime, { th: 0.36 }); for (const [i, z] of [-24.2, -21.8, -19.2, -16.6, -14, -11.4, -8.8].entries()) bush(-36.3, z, 0.55 + 0.15 * some(i), 0.8 + 0.4 * some(i * 3));
    for (const z of [-22.9, -19.3, -15.3]) { const n = onLand(B, -39.3, z).near; n.cyl(0, 0, 0.09, -0.2, 0.7, granite, { n: 6, cap: false }); n.lathe(0, 0, [[0.6, 0.69], [0.68, 0.71], [0.68, 0.76], [0, 0.76]], lime, { n: 12 }); }

    // the east terrace: canted corners of stone, a balustrade on either side of the way in; red glazed doors and an oak one in the range behind it
    pave([[41.3, -20.7], [37, -20.7], [35.9, -19.6], [35.9, -13.3], [37, -12.2], [41.3, -12.2]], SLATE); pave(box(34.2, -17.2, 36.1, -15.7)); for (const z of [-22.7, -10.4]) pave(box(34.2, z - 0.45, 41.2, z + 0.45));
    bed([[34.4, -20.9], [35.3, -21.9], [40.9, -21.9], [40.9, -21.1], [36.9, -21.1], [35.7, -19.8], [35.7, -17.3], [34.4, -17.3]], [0, 1, 7]); bed([[34.4, -15.6], [35.7, -15.6], [35.7, -13.1], [36.9, -11.9], [40.9, -11.9], [40.9, -11.1], [35.3, -11.1], [34.4, -12.1]], [6, 5]); for (const [x, z] of [[35.05, -20], [35.05, -18.4], [35.05, -14.6], [35.05, -13], [38, -21.5], [39.7, -21.5], [38, -11.5], [39.7, -11.5]]) bush(x, z, 0.4, 0.55);
    for (const w of [[[41.2, -20.9], [37, -20.9], [35.9, -19.75]], [[35.9, -13.25], [37, -12.1], [41.2, -12.1]]]) gardenWall(B, w, 0.82, stone, lime, { th: 0.4 });
    for (const [a, b] of [[-19.75, -17.2], [-15.7, -13.25]]) { const y = onLand(B, 35.9, (a + b) / 2).y - B.y; block(B.near, 35.9, (a + b) / 2, 0.4, b - a, y - 0.6, y + 0.2, stone, 'lrfbt'); balustrade(B, [35.9, a], [35.9, b], y + 0.18, 0.77, lime, { gap: 0.36, th: 0.26 }); }
    { const f = onLand(B, 41.42, -16, -90), n = f.near; block(f, -0.8, 0.06, 10.6, 0.12, -1, 3.05, stone, 'flrt'); for (const [x, w] of [[0.1, 2], [3, 2]]) f.open(x, 0.1, 0.12, w, 2.2, glazed, { m: 0.12, proud: 0.05 }); f.open(-2.3, 0.05, 0.12, 1.05, 2.3, oak, { rise: 0.4, m: 0.2, proud: 0.05 }); f.open(-4.6, 1, 0.12, 1.5, 1.4, tudor, { m: 0.16, proud: 0.05 }); lantern(f, 1.55, 1.95, 0.14, { r: 0.13, h: 0.36 }); block(n, -0.8, 0.12, 10.7, 0.2, 3.02, 3.15, lime, 'flrtu', F.TRIM); }
    if (GRANITE_SEATS) { // blocks of dark granite on a square of the same, north-east on the lawn
      const n = onLand(B, 21.1, -28, -22).near; n.pave(rect(0, 0, 4, 3.4), '#7d8488'); for (const [x, z, w, d, h] of [[-1.4, 0, 0.5, 1.7, 0.45], [1.4, 0, 0.5, 1.7, 0.45], [0, -1.2, 1.9, 0.5, 0.45], [0, 0, 0.8, 0.8, 0.72]]) block(n, x, z, w, d, -0.2, h, granite, 'fblrt');
    }
  }

  // ---- Calliope Court
  function calliope() {
    // the south range: a front of ashlar with two gables, its roofs running back into the great one; the door between them
    const f = B.at(0, 27.2, 180), n = f.near, y0 = 5.2, y1 = 7.7, a = 1.85, X = [-2.25, 2.35], at = (x, y, z) => [x, y, z]; // seen from the court: +x is west
    f.face([[-4.1, -1.5, 0], [4.2, -1.5, 0], [4.2, y0, 0], [-4.1, y0, 0]], stone, { out: [0, 0, 1] }); for (const [x, t] of [[-4.1, -1], [4.2, 1]]) f.face([[x, -1.5, 0], [x, y0, 0], [x, y0, -2.4], [x, -1.5, -2.4]], stone, { out: [t, 0, 0] });
    for (const x of X) { f.face([[x - a, y0, 0], [x + a, y0, 0], [x, y1, 0]], stone, { out: [0, 0, 1] }); for (const t of [-1, 1]) { f.face([[x + t * (a + 0.1), y0 - 0.12, 0.1], [x, y1, 0.1], [x, y1, -4.3], [x + t * (a + 0.1), y0 - 0.12, -2.4]], stone, { flags: F.ROOF, out: [t, 1, 0] }); const p = [at(x + t * (a + 0.12), y0 - 0.1, 0.12), at(x, y1 + 0.12, 0.12), at(x, y1 - 0.2, 0.12), at(x + t * (a - 0.12), y0 - 0.1, 0.12)]; n.face(p, lime, { flags: F.TRIM, out: [0, 0, 1] }); n.face([p[0], p[1], [x, y1 + 0.12, -0.3], [p[0][0], p[0][1], -0.3]], lime, { flags: F.TRIM, out: [t, 1, 0] }); } }
    f.face([[-0.6, y0, 0.12], [0.7, y0, 0.12], [0.7, y0 + 2.6, -4], [-0.6, y0 + 2.6, -4]], stone, { flags: F.ROOF, out: [0, 1, 1] }); block(n, 0.05, 0.1, 1.25, 0.2, y0 - 0.16, y0, lime, 'fut', F.TRIM); block(n, 0.05, 0.05, 8.4, 0.12, 3.5, 3.64, lime, 'ftu', F.TRIM);
    for (const [x, y, w, h] of [[-2.25, 3.95, 1.45, 1.4], [2.35, 3.95, 1.3, 1.3], [0.05, 3.85, 1.15, 1.1], [-2.6, 1, 0.8, 1.35], [2.6, 1, 0.75, 1.2]]) f.open(x, y, 0, w, h, tudor, { m: 0.16, proud: 0.06 });
    { const q = onLand(B, -0.05, 27.2, 180), m = q.near; q.open(0, 0.1, 0.03, 1.15, 2.2, oak, { rise: 0.4, m: 0.02, proud: 0.03 }); archRing(m, 0, 0, 1.2, 0, 1.9, 0.42, 0.2, 0.12, lime); for (const t of [-1, 1]) block(m, t * 0.95, 0.09, 0.1, 0.18, 2.1, 2.72, lime, 'flru', F.TRIM); block(m, 0, 0.09, 2, 0.18, 2.62, 2.74, lime, 'flrtu', F.TRIM); lantern(q, 0, 2.62, 0.1, { r: 0.1, h: 0.28, reach: 0.2 }); block(m, 0, 0.03, 0.62, 0.08, 3.02, 3.42, lime, 'flrtu', F.TRIM); block(m, 1.35, 0.02, 0.7, 0.05, 2.05, 2.5, lime, 'flrtu', F.TRIM); block(m, 0, 0.35, 1.7, 0.7, -0.3, 0.1, kerb, 'flrt'); }
    for (const x of [-0.7, 0.85]) downpipe(f, x, 0, -0.2, y0 - 0.1);

    // the terrace before the gate tower, rounded into the lawn, the walk to the door; to the north-west a walk round a walled bed; beds along the walls
    pave([[-3.8, 14], [3.3, 14], [3.3, 12.8], [6.6, 12.8], [6.6, 17.4], [1.9, 17.4], ...Array.from({ length: 9 }, (_, i) => { const t = (i + 0.5) / 9 * Math.PI; return [-0.75 + 2.75 * Math.cos(t), 16.9 + 2.75 * Math.sin(t)]; }), [-3.4, 17.2], [-10, 17.2], [-10, 11.6], [-8.4, 11.6], [-8.4, 15.1], [-3.8, 15.1]]); pave(box(-1.45, 19, 0.35, 27.4));
    bed(box(-8.3, 11.6, -4.8, 14.9)); gardenWall(B, [[-8.3, 12], [-8.3, 14.95], [-4.9, 14.95]], 0.45, stone, lime, { th: 0.3 }); bed(box(6.8, 12.8, 9.8, 15.6), [2, 3]); bed([[-9.9, 18], [-8.8, 18], [-8.6, 24.6], [-6.2, 25.6], [-1.7, 25.6], [-1.7, 27.3], [-9.9, 27.3]], [0, 1, 2, 3, 4]); bed([[9.8, 16.2], [7.6, 16.2], [7.4, 18.6], [8.7, 20], [8.5, 24.8], [6.4, 25.6], [0.6, 25.6], [0.6, 27.3], [9.8, 27.3]], [0, 1, 2, 3, 4, 5, 6]);
    for (const [x, z, r, h] of [[-3, 26.4, 0.95, 1.15], [-4.7, 26.5, 0.8, 0.95], [-6.4, 26.6, 0.7, 0.8], [2, 26.5, 0.8, 1], [3.8, 26.4, 0.95, 1.2], [5.6, 26.6, 0.75, 0.8], [8.7, 18.9, 0.85, 1.5], [9.2, 21.6, 0.5, 0.7], [9.1, 24, 0.55, 0.8], [-9.3, 19.6, 0.5, 0.7], [-6.7, 13.4, 0.7, 0.8], [8.3, 14, 0.8, 1]]) bush(x, z, r, h);
  }

  // ---- Brothers in Unity Court, from above only: pale flags round panels of blue-grey ones, two walks from a round place at the north door
  function brothers() {
    pave([[-40, 12.7], [-20.6, 12.6], [-20.6, 27.4], [-40, 27.4]]); pave(box(-38, 16.1, -24.2, 23.6), SLATE); pave(ngon(-33.25, 14.9, 2.05, 18));
    for (const [x0, z0, x1, z1] of [[-33.9, 16, -37, 23.7], [-32.3, 16, -24.3, 22.8]]) { const L = Math.hypot(x1 - x0, z1 - z0), a = -(z1 - z0) / L * 0.7, b = (x1 - x0) / L * 0.7; pave([[x0 + a, z0 + b], [x1 + a, z1 + b], [x1 - a, z1 - b], [x0 - a, z0 - b]]); }
    pave(ngon(-32.1, 21, 1.2, 16), MULCH); bed(box(-31, 12.7, -28.5, 14.4), [1, 2, 3]); bed(box(-26.9, 12.7, -21.6, 14.4), [2, 3]); bed(box(-37.8, 12.7, -35.4, 14.2), [1, 2, 3]); bed(box(-40, 17.8, -38.8, 25), [0, 1, 2]); bed(box(-23, 17, -20.7, 25), [0, 2, 3]);
    for (const [x, z, r, h] of [[-29.6, 13.5, 0.6, 0.8], [-25.2, 13.5, 0.7, 1], [-23, 13.6, 0.6, 0.8], [-36.6, 13.4, 0.55, 0.7], [-39.4, 19.4, 0.5, 0.8], [-39.4, 21.8, 0.5, 0.9], [-39.4, 24, 0.45, 0.7], [-21.8, 18.6, 0.75, 1.1], [-21.8, 20.8, 0.8, 1.3], [-21.8, 23, 0.75, 1.1]]) bush(x, z, r, h);
  }
}
