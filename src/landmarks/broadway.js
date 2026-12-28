// Broadway: what the buildings behind the shops are made of. (The shops: broadway-shops.js; the bookstore: yale-bookstore.js; Christ Church: christ-church.js; the shops on York Street: york-street.js)
import { rect } from '../landmark-kit.js';
import { pane, text } from './arts-parts.js';

export const name = 'Broadway';
export const replaces = ['w861195171']; // the food stand on the island
export const cuts = [rect(-288.07, -129.65, 1.2, 1.2)]; // a stray box on a shop's roof
const SHOP = { door: 0, ground: 'storefront', first: 4, base: null, roofMat: 'flat', eave: 0 };
const sash = (w, h, sp, sill = 0.85) => ({ type: 'sash', w, h, sp, sill }), brick = (wall, trim, o = {}) => ['georgian', { ...SHOP, wall, trim, cornice: { h: 0.5, col: trim }, roof: '#77736c', win: sash(1.1, 1.8, 2.5), floorH: 3.7, ...o }];
export const styles = {
  w622912204: brick('#8c5c49', '#5f554c', { floorH: 5.4 }), w622912206: brick('#94644f', '#6a5f55', { floorH: 5.4, ground: undefined, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }),
  m6344: brick('#8f6250', '#6a5f55', { ground: undefined, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }),
  w363790673: ['brownBrick', { wall: '#9a6450', trim: '#c9bda4', roof: '#8a857b', win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 4.6, parapet: 0.4, cornice: { h: 0.3, col: '#b9a88c' } }],
};


export function build(k) {
  k.at(-220.4, -41.7, 60.05).pave(rect(45.1, 0.5, 90.2, 1.7)); // York Street's pavement reaches the shop windows
  // The pavements are red brick: before the shops, the Bookstore and Stiles, on the island, round the soldiers' monument, and before 296 and 316 Elm (state aerial
  // picture, March 2023, and photographs at each). Streets are painted over paving, so on their side these shapes run out into the road.
  const w = k.at(0, 0, 0, 0), BRICK = '#a4654f', EARTH = '#6b5443', at = (X, Z, m, l) => l.map(([x, y]) => [X + x / m, Z + y / m]);
  w.pave([[-375.5, -269.5], [-397, -268], [-397, -255], [-386, -242], [-380, -240], [-362, -216], [-352.5, -203], [-352.5, -200], [-344, -188], [-330, -171], [-314, -150], [-305.5, -138.5], [-299, -127.5], [-281, -105.5], [-278.5, -99], [-270.5, -87.5], [-267.5, -87], [-256.5, -72.5], [-241, -51.5], [-231, -40], [-226.7, -42.3], [-239.2, -59.3], [-244, -71], [-255.5, -85], [-266, -99], [-278, -115], [-290, -131], [-297, -141], [-306, -152], [-321, -172], [-326, -177], [-332, -186], [-337, -191], [-339, -199], [-345, -208.5], [-344.3, -207], [-357.9, -223.9], [-368.6, -240.4], [-380.4, -257.5], [-372.5, -262.9]], BRICK, 'pavers');
  w.pave(at(-350, -150, 10, [[318, 395], [375, 352], [500, 385], [600, 462], [705, 600], [805, 730], [868, 820], [870, 870], [835, 895], [790, 903], [735, 885], [640, 800], [520, 640]]), BRICK, 'pavers');
  const HEDGE = [[-317, -110.8], [-313, -110.5], [-309, -109.5], [-306, -106.5], [-305.3, -103], [-306, -100], [-303.5, -96.5], [-294, -83.5], [-294.8, -82.5], [-300, -89], [-310, -102], [-317.2, -110]], BED = [[-290.3, -78], [-288, -79], [-280, -70], [-276, -66.5], [-270, -67.5], [-264, -69.5], [-263.9, -65.5], [-265.5, -62.8], [-268, -61.5], [-272, -61.1], [-277.3, -63.9], [-283.3, -69], [-290, -77]];
  w.pave(HEDGE, EARTH); w.pave(BED, EARTH); w.pave([[-265.1, -55.6], [-257.6, -59.8], [-250.9, -49.1]], EARTH);
  for (const l of [[[0, 625], [110, 505], [220, 350], [265, 330], [300, 360], [272, 397], [60, 643], [62, 697], [30, 745], [0, 765]], [[272, 397], [265, 345], [305, 365], [312, 450], [302, 570], [325, 665], [345, 690], [374, 758], [480, 895], [420, 870], [380, 838], [268, 620]], [[62, 697], [380, 838], [480, 895], [765, 1030], [808, 975], [905, 1085], [875, 1190], [600, 1065], [190, 830], [145, 845], [30, 790], [0, 775], [0, 750], [30, 745]]]) w.pave(at(-345, -125, 20, l), BRICK, 'pavers');
  w.pave([[-342, -93], [-347, -95], [-352.5, -91], [-350, -84], [-343.5, -81.5], [-337.5, -83.25], [-341.9, -90.15]], BRICK, 'pavers'); w.pave([[-304.6, -76.25], [-299, -71], [-293, -64.5], [-292, -62], [-302, -63], [-306, -69], [-306.7, -73.5]], BRICK, 'pavers'); // ... and to the kerb at both its ends (Google Street View, June 2025)
  w.pave([[-304.8, -54.6], [-315.9, -60.3], [-317, -65], [-304, -58.8]], BRICK, 'pavers'); w.pave([[-349.6, -74.6], [-362.6, -81.2], [-364.5, -86.5], [-350, -80.5]], BRICK, 'pavers');

  // ---- the island. The food stand (Ay! Arepa since 2023): eight sides, navy, a dark metal roof reaching far out over the brick. After photographs from the west (Yale Alumni Magazine 3777, 2021,
  // and 4170, 2023); its other sides have not been seen and are plain panels
  k.home(-275, -71); const flat = (c, o = {}) => k.style('georgian', { wall: c, trim: c, roof: c, mat: 'plain', roofMat: 'plain', base: null, cornice: null, door: 0, win: { type: 'none' }, ...o }), plain = { plain: true }, y = 2.4;
  const navy = flat('#28324a'), metal = flat('#33363c'), soffit = flat('#4a4c52'), glass = flat('#28324a', { glass: '#4b565e', win: { type: 'ribbon', w: 1, h: 2, sp: 2, sill: 0 } }), granite = flat('#c4c1b8'), black = flat('#26272a'), leaves = ['#4a6b3a', '#557842', '#3f5f36'].map(c => flat(c));
  { const f = k.at(-274.5, -75.5, 24.82, y), eave = [[-6.8, 8.6], [-6.8, 2.2], [-4.7, 0.1], [-0.9, 0.1], [1, 2.4], [1, 8.8], [-0.9, 10.9], [-4.5, 11]], C = [-2.9, 5.5], pull = (a, b) => eave.map(([x, z]) => [C[0] + (x - C[0]) * a, C[1] + (z - C[1]) * b]), body = pull(0.54, 0.67), top = pull(0.55, 0.68), lip = pull(0.6, 0.72);
    f.prism(body, -1, 2.95, navy, plain); f.prism(eave, 2.72, 2.95, metal, { plain: true, roof: metal }); f.face(eave.map(([x, z]) => [x, 2.71, z]), soffit, { out: [0, -1, 0] }); f.loft(eave, 2.95, top, 3.75, metal); f.prism(lip, 3.68, 3.95, metal, { plain: true, roof: metal });
    for (const [x, z, r] of [[-3.3, 4, 0.36], [-2.6, 6.6, 0.3]]) f.near.lathe(x, z, [[r, 3.9], [r, 4.5], [r * 1.35, 4.5], [r * 1.35, 4.68], [0, 4.75]], black, { n: 12 });
    const face = (a, b) => f.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), [, A, B, D, E] = body;
    { const g = face(D, B).near, W = len(D, B); for (const q of [-1, 1]) { pane(g, q * W * 0.235, 0.75, 0, W * 0.44, 1.95, glass); g.box(q * W * 0.235, 0.02, W * 0.4, 0.03, 0.12, 0.62, flat('#1d2540'), plain); } g.box(0, 1.15, 0.72, 0.05, 2.3, 2.68, flat('#ece9e2'), plain); } // two tall panes over navy panels, the small sign hung under the eave
    for (const [a, b] of [[B, A], [E, D]]) { const g = face(a, b).near; pane(g, 0, 0.12, 0.02, 0.86, 2, glass); pane(g, 0, 2.2, 0, 0.86, 0.45, glass); for (const q of [-1, 1]) g.box(q * 0.47, 0.03, 0.08, 0.06, 0, 2.7, navy, plain); g.box(0.3, 0.07, 0.03, 0.06, 0.9, 1.3, granite, plain); } } // a glazed door in the slanting side on each hand
  // granite posts along the shops' side of the island; along Elm Street black rails between them, before a clipped hedge (Commons, 15 July 2023)
  const post = (x, z, l) => { const g = k.at(x, z, 0, k.ground(x, z)).near; g.loft(rect(0, 0, 0.3, 0.3), -0.3, rect(0, 0, 0.22, 0.22), 0.92, granite); g.spire(rect(0, 0, 0.22, 0.22), 0.92, 1.02, granite); };
  for (const [x, z] of at(-300, -112, 20, [[18, 45], [48, 72], [75, 92], [103, 118], [175, 182], [200, 202], [222, 228], [268, 275], [292, 300], [313, 326], [333, 358], [475, 545], [493, 570], [560, 662], [598, 718], [617, 742], [640, 770], [677, 808], [720, 850]])) post(x, z);
  const rails = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 4.4), p = i => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; for (let i = 0; i <= n; i++) post(...p(i));
    for (let i = 0; i < n; i++) { const [x, z] = p(i + 0.5), g = k.at(x, z, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, k.ground(x, z)).near, W = L / n / 2; for (const h of [0.18, 0.8]) g.box(0, 0, L / n - 0.2, 0.05, h, h + 0.05, black, plain); for (const q of [-1, 0, 1]) g.box(q * W * 0.95, 0, 0.05, 0.05, 0, 0.84, black, plain);
      for (const o of [-1, 1]) for (const q of [-1, 1]) for (const t of [0, 1]) g.face([[q * W * 0.95, t ? 0.2 : 0.78, 0], [0, t ? 0.78 : 0.2, 0], [0, t ? 0.82 : 0.24, 0], [q * W * 0.95, t ? 0.24 : 0.82, 0]], black, { out: [0, 0, o] }); } };
  rails([-316.6, -108.3], [-295.6, -83]); rails([-289.4, -75.6], [-279, -65.4]);
  { const tip = [[-279, -65.4], [-275.5, -62.6], [-272, -60.8], [-268.2, -60.8], [-265.2, -62.2], [-263.5, -65.2]]; for (let i = 0; i + 1 < tip.length; i++) rails(tip[i], tip[i + 1]); } // and on round the end towards York Street (Google Street View, June 2025)
  const hedge = (a, b, W, h) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 4); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; k.at(x, z, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, k.ground(x, z)).loft(rect(0, 0, L / n + 0.05, W), -0.2, rect(0, 0, L / n + 0.05, W * 0.86), h, leaves[1], { top: true }); } };
  hedge([-312, -104.2], [-294.9, -82.9], 1.4, 1.05); hedge([-289.2, -77], [-282.6, -69.8], 1.1, 0.95);
  const shrub = (x, z, r, h, c) => k.at(x, z, 0, k.ground(x, z)).near.lathe(0, 0, [[r * 0.8, -0.2], [r, h * 0.42], [r * 0.85, h * 0.76], [r * 0.45, h * 0.95], [0, h]], leaves[c % 3], { n: 8, soft: true });
  for (const [x, z, r, h] of [[-309.4, -105.8, 1.9, 1.6], [-314.1, -109.2, 1.35, 1.5], [-280, -66.9, 0.8, 1.1], [-278, -65.2, 0.9, 1.5], [-275.6, -63.4, 0.9, 1.3], [-273.2, -63, 1, 2.1], [-270.6, -62.6, 0.9, 1.4], [-271, -65, 1.1, 2.4], [-267.6, -63.6, 1, 1.9], [-266, -66.2, 1, 2.2], [-268.8, -66.9, 0.9, 1.6], [-265.2, -68.3, 0.8, 1.2]]) shrub(x, z, r, h, Math.round(x * 7) & 3);
  // the little island at York Street: bare mulch, and on it a brick planter with a clipped hedge and a black sign seen from both sides (Google Street View, June 2025; a second, smaller line on the sign cannot be read)
  { k.home(-257, -55); const g = k.at(-257.95, -55.2, 63.4), n = g.near, red = k.style('georgian', { wall: '#96604e', trim: '#96604e', roof: EARTH, cornice: null, base: null, door: 0, win: { type: 'none' } }), gold = flat('#d9b56a');
    g.loft(rect(0, 0, 2.9, 1.4), -0.3, rect(0, 0, 3.1, 1.6), 0.95, red); g.loft(rect(0, 0, 3.2, 1.7), 0.95, rect(0, 0, 3.4, 1.9), 1.2, leaves[1]); g.loft(rect(0, 0, 3.4, 1.9), 1.2, rect(0, 0, 3.3, 1.8), 1.58, leaves[1], { top: true });
    n.box(0, 0, 2.7, 0.08, 1.78, 2.42, black, plain); for (const q of [-1, 1]) n.box(q * 1.3, 0, 0.1, 0.1, 1.5, 2.48, black, plain); for (const t of [0, 180]) text(n.at(0, 0, t), 'THE SHOPS AT YALE', 0, 2.02, 0.05, 0.2, gold, { center: true }); }
  // black metal tables, each with four benches on bent legs, where the aerial picture has them; two under blue umbrellas
  for (const [x, z, a, u] of [[-300.8, -100.8, 10], [-292.4, -99.5, 25], [-297.2, -96.4, 5], [-288.9, -94.5, 30], [-278, -80.9, 15, 1], [-282.6, -77.9, 20, 1]]) { const g = k.at(x, z, a, k.ground(x, z)), n = g.near; n.box(0, 0, 1.15, 1.15, 0.72, 0.77, black, plain);
    for (let i = 0; i < 4; i++) { const q = n.at(0, 0, i * 90); q.box(0, 0.92, 1.05, 0.27, 0.42, 0.47, black, plain); for (const t of [-0.32, 0.32]) { q.box(t, 0.5, 0.05, 0.9, 0.02, 0.07, black, plain); q.box(t, 0.92, 0.05, 0.05, 0.04, 0.43, black, plain); q.box(t, 0.25, 0.05, 0.05, 0.04, 0.73, black, plain); } }
    if (u) { n.cyl(0, 0, 0.03, 0.7, 2.6, black, { n: 6 }); g.lathe(0, 0, [[1.35, 2.12], [1.35, 2.2], [0, 2.75]], flat('#3f74b5'), { n: 8 }); g.lathe(0, 0, [[0.05, 2.62], [1.33, 2.14]], flat('#35639c'), { n: 8 }); } }
}
