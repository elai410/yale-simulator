// What New Haven's buildings are made of: a style for every building, from a few presets. Known buildings are listed by their
// OpenStreetMap id; everything else gets a look from its kind (house, shop, garage...) and a steady random number.
//   wall, mat     colour and material: granite (Yale's seam-faced stone), ashlar (cut stone), brick, clapboard, plain, panel, ribs, metal
//   win           { type, w, h, sp: metres between windows, sill } types: see WIN in city.js. shut: shutter colour
//   base/cornice  { h, col } bands at the foot and the top of the walls     eave, parapet (m), crenel: battlements on flat roofs
//   door          0 none, 1 front door facing the street, 2 stone-framed entries along the facade      ground: 'storefront', 'glass'
import { hashOf, pick, shade } from './util.js';

const LIME = '#ddd1b8', SLATE = ['#74767f', '#6c6f79', '#7d7a80', '#70757a'], WHITE = '#f1ece0', LEAD = '#56606e';
const tudor = (w = 1.9, h = 1.75, sp = 3.4, sill = 0.95) => ({ type: 'tudor', w, h, sp, sill }), sash = (w = 1.05, h = 1.75, sp = 2.7, sill = 0.85) => ({ type: 'sash', w, h, sp, sill });

export const PRESETS = {
  // James Gamble Rogers' Collegiate Gothic: seam-faced granite in tans, greys and rust, limestone round every window, slate roofs
  gothic: { wall: '#b6a68b', mat: 'granite', trim: LIME, roof: SLATE[0], roofMat: 'slate', glass: '#4d5663', win: tudor(), floorH: 3.35, base: { h: 0.8, col: '#a69a85' }, eave: 0.22, parapet: 0.75, crenel: 1, door: 2, doorCol: '#5d4230' },
  // the brick and limestone halls: the Law School, Sterling Chemistry, the newest two colleges
  brickGothic: { wall: '#a5694f', mat: 'brick', trim: LIME, roof: SLATE[1], roofMat: 'slate', glass: '#4d5663', win: tudor(1.8, 1.8, 3.3), floorH: 3.4, base: { h: 1, col: '#c9bda4' }, eave: 0.22, parapet: 0.75, crenel: 0, door: 2, doorCol: '#5d4230' },
  // the Georgian courts of Davenport, Pierson, Timothy Dwight, Silliman
  georgian: { wall: '#a9654c', mat: 'brick', trim: WHITE, roof: SLATE[3], roofMat: 'slate', glass: '#4b5563', win: sash(), floorH: 3.2, base: { h: 0.6, col: '#cfc6b4' }, cornice: { h: 0.4, col: WHITE }, eave: 0.35, parapet: 0.8, crenel: 0, door: 2, doorCol: '#2f4a3c' },
  // the Old Campus Victorians
  brownstone: { wall: '#94705a', mat: 'ashlar', trim: '#a9876d', roof: SLATE[2], roofMat: 'slate', glass: '#474f5c', win: { type: 'arched', w: 1.1, h: 2.1, sp: 3.0, sill: 0.9 }, floorH: 3.9, base: { h: 0.9, col: '#83624f' }, eave: 0.3, parapet: 0.7, crenel: 0, door: 2, doorCol: '#4b3527' },
  sandstone: { wall: '#c3a67e', mat: 'ashlar', trim: '#d8c39e', roof: SLATE[0], roofMat: 'slate', glass: '#4b5563', win: tudor(1.6, 1.8, 3.2), floorH: 3.6, base: { h: 0.9, col: '#ad926d' }, eave: 0.25, parapet: 0.8, crenel: 0, door: 2, doorCol: '#4b3527' },
  limestone: { wall: '#dccfb5', mat: 'ashlar', trim: '#e8dfca', roof: '#8c9187', roofMat: 'metal', glass: '#4f5a6a', win: { type: 'arched', w: 1.6, h: 3.0, sp: 4.4, sill: 1.1 }, floorH: 5.0, base: { h: 1.2, col: '#c7bba1' }, cornice: { h: 0.9, col: '#e8dfca' }, eave: 0.5, parapet: 1.1, crenel: 0, door: 0 },
  // mid-century and after
  brownBrick: { wall: '#7c5546', mat: 'brick', trim: '#8d6453', roof: '#77726b', roofMat: 'flat', glass: '#46505e', win: { type: 'punched', w: 1.3, h: 2.2, sp: 2.7, sill: 0.7 }, floorH: 4.0, base: null, eave: 0, parapet: 0.6, crenel: 0, door: 0 },
  concrete: { wall: '#bfb4a2', mat: 'panel', trim: '#cdc4b3', roof: '#a39d92', roofMat: 'flat', glass: '#4c5868', win: { type: 'ribbon', w: 1.5, h: 1.8, sp: 3.2, sill: 0.9 }, floorH: 4.0, eave: 0, parapet: 0.6, crenel: 0, door: 0 },
  glassy: { wall: '#b9bdbd', mat: 'panel', trim: '#dcdedb', roof: '#a9a8a2', roofMat: 'flat', glass: '#5b7384', win: { type: 'curtain_wall', w: 1.5, h: 3, sp: 2.8, sill: 0 }, floorH: 4.2, eave: 0, parapet: 0.6, crenel: 0, door: 0, ground: 'glass' },
  hospital: { wall: '#cfc7b8', mat: 'panel', trim: '#dbd6ca', roof: '#aaa69c', roofMat: 'flat', glass: '#566a7c', win: { type: 'ribbon', w: 1.5, h: 1.7, sp: 3.0, sill: 1.0 }, floorH: 4.1, eave: 0, parapet: 0.8, crenel: 0, door: 0, ground: 'glass' },
};
const P = (name, over = {}) => ({ ...PRESETS[name], ...over });

// one row per building or group: [style, ids]. (Landmark modules replace some of these outright.)
const GRANITES = ['#b6a68b', '#b0a18c', '#bba785', '#ab9f8e'];
const KNOWN = new Map(); const known = (style, ...ids) => ids.forEach((id, i) => KNOWN.set(id, { style, i }));
known(P('gothic'), 'r2837570', 'r2837571', 'r3634728', 'r6084168', 'w139420893', 'w139759952', 'w363808899', 'r2840328', 'r2840329', 'w139420880', 'w217270625', 'r2845114', 'w217341973', 'w49602467');
known(P('brickGothic'), 'r2840491', 'r5424657', 'r5424658', 'r14221283');
known(P('georgian'), 'r2858948', 'r5421070', 'r2868459', 'r5405274', 'r5730472', 'w212496510');
known(P('georgian', { wall: '#a4604a', roof: '#6b5f58', roofMat: 'shingle', win: sash(1.0, 1.6, 2.5) }), 'w139759948'); // Connecticut Hall, 1752
known(P('brownstone'), 'w139753873', 'w139753858', 'w139753868', 'w139753861');
known(P('sandstone'), 'w139759941', 'w230503538', 'w139753884', 'w139759942', 'w139759946', 'w139759943', 'r6686912');
known(P('brownstone', { wall: '#a35f49', mat: 'brick', trim: '#b98f72', base: { h: 0.9, col: '#8c6a56' } }), 'w139759953', 'w139759938'); // Farnam, Lawrance
known(P('sandstone', { wall: '#b99a78' }), 'w139759934'); // Durfee
known(P('limestone'), 'w363426802', 'w139759935');
known(P('concrete', { wall: '#b5a184', mat: 'granite', trim: '#c3b394', win: { type: 'slit', w: 1.6, h: 2.2, sp: 2.6, sill: 0.5 }, floorH: 3.2 }), 'r5463394', 'r5463395'); // Saarinen's Morse and Ezra Stiles
known(P('brownBrick'), 'w228325196', 'w217341968', 'w228473395');
known(P('concrete', { wall: '#a99c8c', mat: 'ribs', win: { type: 'curtain_wall', w: 2.4, h: 3, sp: 3.6, sill: 0 } }), 'w224889715'); // Rudolph Hall's corduroy concrete
known(P('glassy', { wall: '#77797a', trim: '#8d8f8e', win: { type: 'curtain_wall', w: 1.5, h: 3, sp: 3.0, sill: 0 } }), 'w139753883'); // British Art Center: matte steel
known(P('glassy', { wall: '#e3e1da', glass: '#6a8595' }), 'r3959340', 'w719112933');
known(P('sandstone', { wall: '#d2b98f', roof: '#8a8f92', roofMat: 'metal' }), 'w217341970'); // Kroon Hall

const HOUSE = ['#efe6d6', '#e8dcc6', '#dfe2dc', '#f1e6d2', '#d9cbb3', '#cfd6d2', '#b9c3c1', '#c9b89a', '#a9b0a0', '#d8c7c0', '#b7a68e', '#f3efe6'], SHUT = ['#2f3f39', '#33404f', '#5a2f2c', '#3a3a3c'];
// own: [preset, changes] from a landmark module (its `styles`), before anything here
export function styleOf(b, own = null) {
  if (own) { const [p, o = {}] = [own].flat(1); return { ...PRESETS[p], ...o, win: { ...PRESETS[p].win, ...o.win } }; }
  const h = s => hashOf(b.id + s), r = h(''), r2 = h('w'), r3 = h('r'), r4 = h('c'), K = KNOWN.get(b.id);
  if (K) { const S = { ...K.style, win: { ...K.style.win } }; if (S.mat === 'granite' && S.wall === GRANITES[0]) S.wall = pick(r, GRANITES); return S; }
  const big = b.h > 16, lv = b.l && b.h / b.l;
  if (b.k === 0) { // Yale, not listed: by its roof and height
    if (b.p) return P(r < 0.45 ? 'gothic' : r < 0.8 ? 'georgian' : 'brickGothic', { crenel: 0 });
    return r < 0.3 ? P('brownBrick') : r < 0.6 ? P('concrete') : r < 0.8 ? P('glassy') : P('georgian', { roofMat: 'flat', roof: '#a19b90' });
  }
  if (b.k === 1) { // New Haven's houses: clapboard, some brick
    const brick = r4 > 0.8, wall = brick ? pick(r, ['#a5654d', '#9a5a46', '#b0745a']) : pick(r, HOUSE);
    return { wall, mat: brick ? 'brick' : 'clapboard', trim: '#f4efe4', roof: pick(r3, ['#6f6a66', '#7a6a60', '#5f646a', '#807870', '#6a5d58']), roofMat: 'shingle', glass: '#4f5a6a',
      win: { type: r2 < 0.45 && !brick ? 'shutter' : 'sash', w: pick(r2, [0.9, 1.0, 1.1]), h: 1.5, sp: pick(r4, [2.4, 2.7, 3.0]), sill: 0.75 }, floorH: lv && lv > 2.4 && lv < 4 ? lv : 2.95, base: { h: 0.55, col: '#b5aa9b' }, cornice: { h: 0.22, col: '#f4efe4' }, eave: pick(r2, [0.3, 0.4, 0.45]), parapet: 0.5, door: 1, doorCol: pick(r3, ['#6b2f2b', '#2f4a3c', '#2c3e55', '#4a3a2c', '#7a4a2e']), shut: pick(r3, SHUT) };
  }
  if (b.k === 2) return P('hospital', { wall: pick(r, ['#cfc7b8', '#c4b8a6', '#d9d4c9', '#b98f76']) });
  if (b.k === 3) return { wall: pick(r, ['#b9b0a1', '#c4bcad', '#a99f92', '#9d6b56']), mat: 'plain', trim: '#cdc6b9', roof: b.p ? '#77706a' : '#a39d92', roofMat: b.p ? 'shingle' : 'flat', glass: '#4b5462', win: b.h > 7 ? { type: 'ribbon', w: 1, h: 1.1, sp: 5, sill: 1.3 } : { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 3.3, eave: 0.25, parapet: 0.5, door: 0 };
  if (b.k === 5) { // churches and civic buildings; schools are plain brick
    if (b.c) return P('georgian', { win: sash(1.4, 1.8, 3), wall: pick(r2, ['#a5654d', '#b57f63', '#94604c']), ...(b.p ? {} : { roofMat: 'flat', roof: '#a19b90' }) });
    if (b.p) return P(r < 0.5 ? 'brownstone' : 'georgian', { win: { type: 'lancet', w: 1.5, h: 3.8, sp: 4.2, sill: 1.6 }, floorH: 7, crenel: 0, ...(r < 0.5 ? {} : { win: { type: 'arched', w: 1.5, h: 3.4, sp: 4, sill: 1.4 }, floorH: 6.5 }) });
    return P(r < 0.5 ? 'limestone' : 'concrete', { floorH: 4.4 });
  }
  if (big) { const t = r < 0.3 ? P('glassy') : r < 0.65 ? P('concrete', { wall: pick(r2, ['#c7bba8', '#b9a892', '#cfc8bb']) }) : P('georgian', { roofMat: 'flat', roof: '#a19b90', win: sash(1.4, 1.8, 3.0), wall: pick(r2, ['#a5654d', '#b57f63', '#94604c']) }); return { ...t, door: 0, ground: 'storefront' }; }
  // shops, offices, flats downtown: mostly brick, a cornice, shop windows on the street
  const wall = pick(r, ['#a9674e', '#9c5b46', '#b67c60', '#8e5847', '#c3a98a', '#d2c6b0', '#b9a894']), brick = !['#c3a98a', '#d2c6b0', '#b9a894'].includes(wall);
  return { wall, mat: brick ? 'brick' : 'plain', trim: pick(r3, ['#e2d6c0', '#efe8da', '#cbb99c', '#5f5a55']), roof: b.p ? '#726b66' : '#a19b90', roofMat: b.p ? 'shingle' : 'flat', glass: '#4e5a6a',
    win: r2 < 0.75 ? sash(pick(r2, [1.0, 1.15, 1.3]), 1.8, pick(r4, [2.5, 2.8, 3.1])) : { type: 'arched', w: 1.1, h: 2, sp: 2.8, sill: 0.8 }, floorH: 3.6, base: null, cornice: { h: 0.55, col: r3 < 0.5 ? '#e2d6c0' : shade(wall, 0.82) }, eave: 0.35, parapet: 0.7, door: 0, ground: 'storefront', first: 4.2, doorCol: pick(r3, ['#2f4a3c', '#33404f', '#6b2f2b', '#3a3a3c']) };
}
