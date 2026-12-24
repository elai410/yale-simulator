// Broadway: the materials of its shops, two of the longer fronts, the narrow gable of 21, and Mory's white clapboard house on York Street. (Christ Church: christ-church.js)
import { rect } from '../landmark-kit.js';
import { rake } from './gothic-parts.js';

export const name = 'Broadway';
export const cuts = [rect(-288.07, -129.65, 1.2, 1.2), rect(-243.25, -71.5, 3.9, 4.6)]; // a stray box on a shop's roof; the front of 21, half of whose gable went to the house beside it
const SHOP = { door: 0, ground: 'storefront', first: 4, base: null, roofMat: 'flat', eave: 0 };
const sash = (w, h, sp, sill = 0.85) => ({ type: 'sash', w, h, sp, sill }), brick = (wall, trim, o = {}) => ['georgian', { ...SHOP, wall, trim, cornice: { h: 0.5, col: trim }, roof: '#77736c', win: sash(1.1, 1.8, 2.5), floorH: 3.7, ...o }];
export const styles = {
  w213227596: ['georgian', { wall: '#ebe5d8', mat: 'clapboard', trim: '#f4efe4', roof: '#62625f', roofMat: 'shingle', base: { h: 0.4, col: '#a59a8b' }, cornice: { h: 0.22, col: '#f4efe4' }, win: { type: 'shutter', w: 0.95, h: 1.5, sp: 2.5, sill: 0.8 }, shut: '#2f4438', floorH: 2.75, eave: 0.3, door: 0, parapet: 0.4 }],
  // the street, by the New Haven Building Archive's descriptions and an aerial photograph: Saarinen's co-op, now the bookstore, of the colleges' own rubble concrete; the
  // glass shop at 65; the brick house at 57; the long front at 43 (see below); an Italianate house with two rows of white arches, and the narrow Gothic gable of 21 beside it
  w213227600: ['concrete', { ...SHOP, wall: '#b39c7c', mat: 'granite', trim: '#6b5f51', roof: '#7a6f64', cornice: { h: 0.7, col: '#a08c70' }, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 6.4, first: 5 }],
  w622912203: ['limestone', { ...SHOP, wall: '#d3cab9', trim: '#a9a9a4', roof: '#c3bfb4', cornice: { h: 0.8, col: '#ddd3bf' }, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 5.8, first: 4.8 }],
  w622912205: brick('#a15e48', '#d8c9ae', { roof: '#a7a194', win: { type: 'arched', w: 1.15, h: 2, sp: 2.6, sill: 0.8 } }), w622912204: brick('#8c5c49', '#5f554c', { floorH: 5.4 }), w622912206: brick('#94644f', '#6a5f55', { floorH: 5.4, ground: undefined, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }),
  w622912207: brick('#a5634c', '#dccfb5', { win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, first: 4.2, floorH: 6 }), w399722190: brick('#8f6250', '#6a5f55', { roof: '#6f6e6c', win: { type: 'punched', w: 1.3, h: 1.6, sp: 3.6, sill: 1 }, ground: undefined, first: undefined }), w622912213: brick('#9c5b46', '#d8c9ae'), w622912214: brick('#b39474', '#dccfb5', { mat: 'plain' }),
  w622912208: brick('#a5644f', '#eadfcb', { roof: '#a5a49e', roofMat: 'metal', win: { type: 'arched', w: 1.05, h: 1.75, sp: 2.1, sill: 0.6 }, floorH: 2.65, first: 3.7, eave: 0.35 }),
  w622912209: ['brickGothic', { ...SHOP, wall: '#9a775a', trim: '#cfc1a5', roof: '#6d7074', roofMat: 'slate', win: { type: 'tudor', w: 1.55, h: 1.9, sp: 2.7, sill: 0.8 }, floorH: 3.1, first: 3.6, eave: 0.15 }], w622912210: brick('#8a4d42', '#cdbb9b', { roof: '#b9a98a', win: sash(1.5, 1.7, 3.4) }), w622912211: brick('#a46850', '#d8c9ae', { win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 4.6, first: 3.8 }), w622912212: brick('#9d604a', '#d8c9ae'),
  m6344: brick('#8f6250', '#6a5f55', { ground: undefined, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }),
  w363790673: ['brownBrick', { wall: '#9a6450', trim: '#c9bda4', roof: '#8a857b', win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 4.6, parapet: 0.4, cornice: { h: 0.3, col: '#b9a88c' } }],
};


export function build(k) {
  const plain = { plain: true }, front = { plain: true, sides: j => j === 2 ? false : null }, T = { flags: k.F.TRIM }, CREAM = '#e2d8c4', WHITE = '#f4efe4';
  const st = (o = {}) => k.style('georgian', { wall: '#efe9dc', trim: WHITE, base: null, cornice: null, ...o }), win = (type, o) => st({ win: { type, w: 1, h: 2, sp: 9, sill: 1 }, ...o }), tone = c => st({ wall: c, roof: c, trim: c, mat: 'plain' });
  const cream = tone(CREAM), green = tone('#33463d'), light = win('sash'); // painted walls; Mory's dark green; white sash windows

  { k.home(-285, -140); const h = k.at(-285.47, -143.15, 37.9, 2.2); h.box(-4.75, 6.2, 12.6, 0.7, -1.5, 11.95, cream, front); h.box(5.8, 5.7, 8.7, 0.5, -1.5, 11.95, cream, { plain: true, sides: j => j > 1 ? false : null }); } // 57 Broadway's painted side wall
  k.at(-220.4, -41.7, 60.05).pave(rect(45.1, 0.5, 90.2, 1.7)); // York Street's pavement reaches the shop windows

  // ---- 21 Broadway: a narrow Gothic house, its gable to the street under a stone coping
  { k.home(-245, -71); const h = k.at(-241.02, -74.66, -54.24, 2.1), s = k.style(...styles.w622912209), z = 8, M = 1.14, roof = q => ({ flags: k.F.ROOF, out: [q, 1, 0] });
    h.wall([-1.35, z], [3.64, z], -1.5, 10.2, s, { foot: 0, bays: 2, flags: k.F.STREET }); h.wall([-1.35, 7.5], [-1.35, z], -1.5, [9.97, 10.22], s, plain); h.wall([3.64, z], [3.64, -1.4], -1.5, 10, s, plain); h.wall([3.64, -1.4], [1.2, -1.4], 7.9, 10, s, plain);
    h.face([[-1.35, 10.2, z], [3.64, 10.2, z], [M, 13.4, z]], s, { out: [0, 0, 1] }); h.face([[-1.95, 9.24, -1.4], [3.64, 10, -1.4], [M, 13.2, -1.4]], s, { out: [0, 0, -1] });
    for (const q of [-1, 1]) { const x = M + q * 2.5; h.face([[x, 9.97, z + 0.08], [M, 13.17, z + 0.08], [M, 13.45, z + 0.08], [x, 10.25, z + 0.08]], s, { ...T, out: [0, 0, 1] }); h.face([[x, 10.25, z + 0.08], [M, 13.45, z + 0.08], [M, 13.17, 7.55], [x, 9.97, 7.55]], s, { ...T, out: [q, 1, 0] }); }
    h.face([[3.64, 9.97, z + 0.08], [3.64, 10.25, z + 0.08], [3.64, 9.97, 7.55]], s, { ...T, out: [1, 0, 0] }); h.face([[M, 13.2, 7.6], [M, 13.2, -1.4], [-1.95, 9.24, -1.4], [-1.95, 9.24, 7.58]], s, roof(-1)); h.face([[M, 13.2, 7.6], [M, 13.2, -1.4], [3.68, 9.94, -1.4], [3.68, 9.94, 7.6]], s, roof(1)); }

  // ---- 43 Broadway: one long building with three fronts, of dark metal and glass, of white-framed windows, and of plain brick
  { k.home(-268, -94); const h = k.at(-251.21, -111.50, 38.74, 2.2).at(-21.35, 0, 267.67), grey = tone('#6c6f70'), clay = st({ wall: '#9f5f49', mat: 'brick' }), glaze = win('curtain_wall', { trim: '#565a5c', glass: '#5f7480' }), shop = win('curtain_wall', { trim: '#d9cfba', glass: '#56646e' });
    for (const [x, s] of [[-13.1, grey], [0, cream], [13.1, clay]]) h.box(x, 0.1, 13, 0.7, -1.5, 11.9, s, { ...front, top: false }); h.near.box(0, 0.2, 39.4, 0.8, 11.9, 12.1, cream, plain); h.near.box(0, 0.25, 13.1, 0.9, 11, 11.5, cream, front);
    h.open(-13.1, 0.5, 0.45, 12.2, 10.4, glaze, { m: 0.1 }); h.near.box(-13.1, 0.55, 12.6, 0.3, 4.4, 5.1, grey, front); for (const x of [0, 13.1]) { for (const u of [-1.5, -0.5, 0.5, 1.5]) h.open(x + u * 3, 0.45, 0.45, 2.75, 3.1, shop, { m: 0.1 }); h.near.box(x, 0.6, 12.4, 0.35, 3.9, 4.6, x ? green : grey, front); }
    for (let i = 0; i < 7; i++) h.open((i - 3) * 1.75, 6, 0.45, 1.3, 3.6, light, { m: 0.12 }); for (let i = 0; i < 4; i++) for (const y of [5.4, 8.5]) h.near.open(13.1 + (i - 1.5) * 3, y, 0.45, 1.15, 1.9, light, { m: 0.14 }); }

  // ---- Mory's: a white clapboard house, gable to York Street, and its door under a bracketed hood
  { k.home(-172, -139); const h = k.at(-186.50, -142.59, -28.73, 2.4), g = h.at(19.05, 0.5, 90), white = st({ roof: '#62625f', roofMat: 'shingle', mat: 'plain' }), door = win('door', { doorCol: '#33463d' });
    for (const q of [-1, 1]) rake(g, q * 4.2, 5.45, 0, 8.15, 0.16, -0.1, 0.3, white); g.near.open(0, 6.1, 0.05, 0.8, 1.1, light, { m: 0.1 });
    const p = g.at(-5.42, 0); p.box(0, 0.15, 1.96, 0.3, -1.5, 3.3, white, { ...front, top: false }); p.open(0, 0.25, 0.3, 1.05, 2.05, door, { m: 0.12 }); p.near.open(0, 2.5, 0.3, 1.1, 0.5, win('arched'), { rise: 0.48, m: 0.08 }); p.at(0, 0.62, 90).gable(0, 0, 1.5, 2.9, 3.12, 0.8, white, { ov: 0.14 }); // the hood over the door, on two brackets
    for (const q of [-1, 1]) p.near.loft(rect(q * 0.89, 0.38, 0.14, 0.18), 1.75, rect(q * 0.89, 0.78, 0.18, 0.96), 3.1, white, T); p.box(0, 0.75, 2.2, 1.5, -1.5, 0.14, tone('#aba091'), front);
    const s = g.near.at(3.4, 1.1); s.box(0, 0, 0.1, 0.1, -1.4, 2.7, green, plain); s.box(0.45, 0, 0.9, 0.06, 2.55, 2.62, green, plain); s.box(0.5, 0, 0.75, 0.06, 1.75, 2.45, green, plain); for (const q of [-1, 1]) s.face([[0.2, 1.95, q * 0.05], [0.8, 1.95, q * 0.05], [0.8, 2.25, q * 0.05], [0.2, 2.25, q * 0.05]], white, { out: [0, 0, q] }); } // the hanging sign
}
