// Church Street north of the Green: One Century Tower on the corner of Grove Street, The Eli two doors on, and what their neighbours
// are made of.
import { offset, rect } from '../landmark-kit.js';

export const name = 'Church Street', replaces = ['w216882330', 'm6341']; // The Eli
const flat = { roof: '#a19b91', roofMat: 'flat', cornice: null, base: null, eave: 0, door: 0, ground: 'same' }, none = { type: 'none' }, punched = (w, h, sp, sill) => ({ type: 'punched', w, h, sp, sill }), pairs = (w, h, sp, sill) => ({ type: 'grid', w, h, sp, sill });
const century = ['brownBrick', { ...flat, wall: '#986758', trim: '#6f827d', glass: '#48646b', win: pairs(2.05, 2.15, 2.8, 0.8), floorH: 3.95, first: 5.2, ground: 'storefront', doorCol: '#5f7f7d', base: { h: 5.2, col: '#b3a897' }, parapet: 0 }];
const exchange = ['concrete', { ...flat, wall: '#b9ac98', trim: '#a3a79f', glass: '#547079', win: punched(1.3, 3.4, 6.2, 0.2), floorH: 3.9 }];
const gold = ['glassy', { ...flat, wall: '#a08f5c', trim: '#94834f', glass: '#cbb04a', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 1.6, sill: 0.05 }, floorH: 3.5, base: { h: 6.7, col: '#978f82' } }];
export const styles = {
  w216542582: century, m6359: century, w216542581: ['brownBrick', { ...century[1], ground: 'same', win: { type: 'ribbon', w: 1, h: 1.2, sp: 5, sill: 1.3 }, floorH: 3.2 }], // One Century Tower, the rest of its podium, its garage
  w216519509: exchange, m6350: exchange, w114670806: gold, w216879435: gold, // the telephone exchange; the Gold Building
  w141164127: ['concrete', { ...flat, wall: '#b8a68c', trim: '#a8977e', glass: '#3a4148', win: punched(2.3, 2.1, 3.4, 1), floorH: 4.3 }], // the county courthouse, 235 Church Street
};

// One Century Tower: a cross laid over a square, so that every corner steps back twice. The three top floors are glass in a net of
// thin brick lines; above them a screen of dark metal leans in towards the machines on the roof.
function centuryTower(k) {
  k.home(427, 62); const f = k.at(426.65, 62.45, -28.66, -4.8), look = { ...century[1], ground: 'same', base: null }; // -x is Church Street, -z Grove Street
  const net = k.style('brownBrick', { ...look, win: pairs(2.45, 3.3, 2.8, 0.35) }), metal = k.style('concrete', { ...look, wall: '#5d6b6c', trim: '#5d6b6c', roof: '#5d6b6c', roofMat: 'metal', win: none });
  const stone = k.style('concrete', { ...look, wall: '#8b9890', trim: '#8b9890', roof: '#8b9890', mat: 'plain', win: none }), glass = k.style('glassy', { ...look, wall: '#4c4a45', trim: '#75695a', glass: '#4a565a', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 1.375, sill: 0.05 }, floorH: 3.4 });
  const plan = [[5, 14.35], [-0.88, 14.35], [-0.88, 15.42], [-5.08, 15.42], [-5.08, 16.92], [-18.12, 16.92], [-18.12, 14.35], [-28.72, 14.35], [-28.72, 3.32], [-30.2, 3.32], [-30.14, -14.02], [-28.12, -14.02], [-28.12, -23.42], [-18.42, -23.42], [-18.42, -26.52], [-4.58, -26.42], [-4.58, -24.5], [-4.08, -22.72], [5.02, -22.72], [4.92, -14.12], [7.52, -14.12], [7.42, 3.12], [6.42, 6.22], [5, 6.22]];
  f.prism(plan, 66.95, 79.8, net, { top: false, foot: 67.05 }); f.cap(plan, 79.15, net);
  const top = [[0.6, 11], [-8.7, 11], [-8.7, 14.2], [-15.4, 14.2], [-15.4, 11], [-22.9, 11], [-22.9, 0.6], [-25.8, 0.6], [-25.8, -9.8], [-22.6, -9.8], [-22.6, -19.3], [-14.2, -19.3], [-14.2, -24.6], [-8.7, -24.6], [-8.7, -20.6], [1, -20.6], [1, -9.8], [3.6, -9.8], [3.6, 1], [0.6, 1]];
  f.loft(offset(top, 1.7), 79.1, offset(top, 0), 86, metal, { top: true });
  // the entrance on Church Street: a deep grid of grey-green stone, four openings wide and three high, bronze doors at its foot
  const g = f.at(-30.05, -5.4, -90).near; g.wall([-5.5, 0.12], [5.5, 0.12], -0.5, 10.3, glass, { foot: 0 });
  for (let i = 0; i < 5; i++) g.box((i - 2) * 2.75, 0.45, 0.55, 0.9, -1.5, 10.7, stone, { plain: true, sides: j => j === 2 ? false : null });
  for (const y of [3.45, 6.8, 10.1]) { g.wall([-5.5, 0.82], [5.5, 0.82], y, y + 0.55, stone, { plain: true }); for (const up of [false, true]) g.face([[-5.5, up ? y + 0.55 : y, 0.1], [5.5, up ? y + 0.55 : y, 0.1], [5.5, up ? y + 0.55 : y, 0.82], [-5.5, up ? y + 0.55 : y, 0.82]], stone, { flags: k.F.TRIM, out: [0, up ? 1 : -1, 0] }); }
}

// The Eli (227 Church Street, 1938), built for the telephone company: limestone piers run up without a break between strips of dark
// windows and pale panels. Shoulders at the 13th floor, a cross above them, a low crown and a flagpole.
function theEli(k) {
  k.home(364, 150); const f = k.at(363.68, 150.01, -29.37, -3.8), SP = 2.72, A = 51.4, B = 60.8, plain = { plain: true }; // -x is Church Street
  const stone = k.style('limestone', { ...flat, wall: '#b9ab93', trim: '#cdc2ad', win: none }), strip = k.style('limestone', { ...flat, wall: '#bfbbb0', mat: 'plain', trim: '#bfbbb0', glass: '#3f4650', win: punched(1.3, 2.6, SP, 0.55), floorH: 3.72 }), bronze = k.style('glassy', { ...flat, wall: '#4c4a45', trim: '#75695a', glass: '#4a565a', win: { type: 'curtain_wall', w: 1.4, h: 3, sp: 1.4, sill: 0.05 } });
  // each side: how it is turned, its distance from the middle, half its length, its strips and half their width, the lone strip in each shoulder, the distance above the shoulders
  for (const [turn, D, H, n, m, c, E] of [[-90, 18.6, 15.4, 7, 10.2, 12.3, 18.6], [90, 18.6, 15.4, 7, 10.2, 12.3, 18.6], [0, 15.4, 18.6, 10, 13.6, 16.1, 11.9], [180, 15.4, 18.6, 10, 13.6, 16.1, 11.9]]) {
    const g = f.at(0, 0, turn), half = n * SP / 2, edge = half - 0.71, on = D === E, y0 = turn === -90 ? 11 : -1.5;
    const glass = (x, z, bays, a, b) => g.wall([x - bays * SP / 2 - 0.15, z - 0.35], [x + bays * SP / 2 + 0.15, z - 0.35], a, b, strip, { bays, foot: 0.3, low: a > 0 ? a : 0 }), pier = (a, b, z, u, v, out = 2) => g.box((a + b) / 2, z - 0.175, Math.abs(b - a), 0.35, u, v, stone, { plain: true, top: false, sides: j => j === 2 || j === out ? false : null });
    glass(0, D, n, y0, on ? 59.4 : A); for (let i = 1; i < n; i++) pier((i - n / 2) * SP - 0.71, (i - n / 2) * SP + 0.71, D, y0, on ? 57 : 49.6);
    if (!on) { glass(0, E, n, A, 59.4); for (let i = 1; i < n; i++) pier((i - n / 2) * SP - 0.71, (i - n / 2) * SP + 0.71, E, A, 57); g.wall([-H, D], [H, D], 49.6, A, stone, plain); }
    for (const s of [-1, 1]) { const out = s < 0 ? 3 : 1; glass(s * c, D, 1, -1.5, A); pier(s * edge, s * (c - 0.65), D, -1.5, 49.6); pier(s * (c + 0.65), s * H, D, -1.5, 49.6, out); pier(s * edge, s * m, E, on ? 49.6 : A, 57, out); if (on) g.wall(s < 0 ? [-H, D] : [m, D], s < 0 ? [-m, D] : [H, D], 49.6, A, stone, plain); }
    g.wall([-m, E], [m, E], 57, B, stone, plain); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * SP; g.near.wall([x - 0.65, E + 0.07], [x + 0.65, E + 0.07], 57.5, 59.1, strip, plain); } // the carved panels that end the strips
  }
  const cross = (a, b, c, d) => [[-a, d], [-c, d], [-c, b], [c, b], [c, d], [a, d], [a, -d], [c, -d], [c, -b], [-c, -b], [-c, -d], [-a, -d]], arms = cross(18.6, 11.9, 13.6, 10.2);
  f.cap(rect(0, 0, 37.2, 30.8), A, stone); f.prism(arms, A, B, stone, { plain: true, sides: i => i === 11 || i === 5 || i === 2 || i === 8 ? false : null }); f.prism(cross(15.9, 8.6, 13.6, 7), B, 67.4, stone, plain); f.box(0, 0.4, 15, 8.6, 67.4, 69, stone, plain); f.near.box(-13, 0, 0.15, 0.15, 67.4, 77, stone, plain);
  const g = f.at(-18.6, 0, -90); g.box(0, 0.5, 22, 1, -1.5, 11.7, stone, { plain: true, sides: j => j === 2 ? false : null }); g.near.box(0, 1.05, 22.2, 0.2, 11.15, 11.75, stone, plain); for (const x of [-5.4, 0, 5.4]) g.near.open(x, 0, 1, 2, 9.4, bronze, { m: 0.25, proud: 0.1 }); // the portal block
}

export function build(k) { centuryTower(k); theEli(k); }
