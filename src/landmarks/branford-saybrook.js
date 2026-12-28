// Branford and Saybrook Colleges: the Memorial Quadrangle (James Gamble Rogers, 1917-21), round Harkness Tower (harkness.js).
// The measured walls and roofs stay. Added: the Memorial Gateway on High Street, Wrexham Tower (after St Giles, Wrexham), Saybrook's
// arcade on Elm Street and its hall windows, gate porches, oriels, and the forest of chimneys. Heights are off the 2023 laser scan.
import { ngon, offset, rect } from '../landmark-kit.js';
import { BRICK } from './branford-courts.js';
import { BLINDS, DORMERS } from './college-roofs.js';
import { pierpontDoors } from './library-walk-gates.js';
import { davenportGate } from './library-walk-gates.js';
import { archRing, block, chimney, doorway, dormers, downpipe, gardenWall, gatehouse, gateway, grille, ironGate, lantern, lead, noDoor, oakLeaves, onLand, oriel, passage, place, saint, shield } from './college-parts.js';
import { eastGate, westGate } from './saybrook-gates.js';
import { branfordGable, saybrookCorner, saybrookElmGable, saybrookPorch } from './quad-fronts.js';

const BR = [-210.51, 91.64, -28.43], SY = [-182.71, 38.68, -28.42], inB = place(...BR), inS = place(...SY);
const look = { roof: '#7a7168', doorCol: '#96592f', glass: '#48525f' }; // brown-grey shingle tiles, orange oak doors
export const name = 'Branford and Saybrook';
export const styles = { r2837570: ['gothic', look], r2837571: ['gothic', look], m6337: ['gothic', look] };
export const cuts = [inB(rect(48.2, -0.3, 8.4, 8.8)), inB(rect(49.6, 35.35, 3, 1)), inB(rect(38.05, 35.55, 1, 1.2)), inS(rect(-44.9, 19.3, 9.4, 10)), // the gateway's wing, a slip of the scan on the south-east gable, boxes where Library Walk's gate has its gable, Wrexham Tower
  ...[[-32.84, -25.93], [-9.78, 15.32], [11.96, 15.78]].map(([x, z]) => inS(rect(x, z, 0.3, 0.3)))]; // boxes before the windows over the gate on Elm Street and jutting from two towers

// [x, z, top] of every chimney, in each college's own frame
const BRANFORD = [[-45.6, -30.6, 21.4], [-46, -4.6, 20.2], [-42.6, 12.2, 17.4], [-44, 26.6, 18.6], [-49, 32.2, 17.6], [-40.6, 31.4, 17.6], [-16.7, 9.6, 18.9], [-12.3, 13.5, 18.9], [-17, 17.7, 18.9], [-17.4, 27.1, 18.9], [-10.8, 30.3, 18.6], [19.9, 32.6, 17.8], [13.2, 11.4, 18.7], [17.7, 13.2, 18.7], [13, 18.5, 18.6], [16.9, 27.8, 18.6], [42.2, 31.8, 18.6], [44.5, 22, 18.8], [44.6, -28.2, 20.4], [44, -21, 20.4], [45.6, -11.7, 20.4], [49.8, -6, 20.2]];
const SAYBROOK = [[-44.5, -10.7, 23.2], [-41.7, -4.2, 21.6], [-42.3, 8.4, 21.8], [-24.7, -15.8, 23.6], [-40.4, -19.8, 18.6], [-33.3, -19, 19], [43.6, -19.8, 19], [36.6, -17.5, 19], [47.1, -9.3, 23.2], [45.6, -1.5, 21.6], [45, 8, 21.6], [3.3, -6, 21.6], [3.6, 6.1, 21.6]], RIDGE = [[-16.6, -14.4, 22.4], [-2.6, -14.7, 23.4], [6.2, -15.2, 23], [19.7, -14, 22.4], [28.4, -15.6, 23.4]];

export function build(k) {
  const P = k.F.PLAIN, base = { wall: '#b6a68b', trim: '#d5c8ae', roof: '#7a7168', glass: '#3c4552', doorCol: '#96592f', base: null, crenel: 0, win: { type: 'none' } }, S = (o = {}, win) => k.style('gothic', { ...base, ...o, ...(win && { win: { w: 2, h: 5, sp: 9, sill: 1, type: win } }) });
  const stone = S(), lime = S({ wall: '#cbbea4', mat: 'ashlar' }), soot = S({ wall: '#6f6558', trim: '#8f8372' }), grey = S({ wall: '#bdb09a', mat: 'ashlar', trim: '#cfc4ae' }), warm = S({ wall: '#c2b190', mat: 'ashlar', trim: '#d0c1a1' });
  const tudor = S({}, 'tudor'), tracery = S({}, 'tracery'), leaded = S({}, 'arched'), louvre = S({ doorCol: '#76857a' }, 'louvre'), niche = S({ doorCol: '#857a67', trim: '#cbbea4' }, 'door'), oak = S({}, 'door'), dark = S({ doorCol: '#35312e' }, 'door'), wall = k.style('gothic', look), brick = k.style('brickGothic', { ...BRICK, win: { type: 'none' } });

  // ---- Branford
  k.home(-216, 99); const B = k.at(...BR, 2);
  for (const [x, z, y] of BRANFORD) chimney(B, x, z, 1.05, 1.7, y - 9, y, stone, { top: soot });
  dormers(B, DORMERS.branford.filter(r => r[1] !== -27.65), stone, tudor, { chimneys: BRANFORD, blinds: BLINDS.branford, front: (x, z) => x > 18 && z > 12 ? brick : stone }); // (Linonia Court is of brick; the hall's north gable on York Street is drawn in saybrook-york.js)
  // High Street: a low granite wall along the pavement, on York Street too, with a gap for the small gate (York Street's front: branford-york.js)
  for (const [x, z, a] of [[51.37, 24, 90], [51.61, -23.46, 90]]) noDoor(B, x, z, a, wall); block(B, -41.15, -26.85, 0.12, 3.3, 7.2, 10.5, stone, 'r'); // (and no window half behind the porch's battlements)
  B.near.wall([2.72, 2.5], [-4.04, 2.5], 3.95, 13.82, wall, { bays: 2, foot: 0 }); // the gate tower to the great court: two whole windows a floor (the scan's wall ends in the middle of one)
  block(B, 6.49, 27.05, 5.74, 1.9, -1, 3, stone, 'blt'); block(B, -41.6, -33, 1.2, 5.28, 10.8, 12, stone, 'u'); // a wall the scan left hanging over a lawn, brought down to it; the underside of a gable that stands out
  for (const w of [[[-53.6, -24.4], [-53.6, -9.7]], [[-53.6, -8.7], [-53.6, -3.1]]]) gardenWall(B, w, 1.12, stone, lime); // (level with Saybrook's, which it runs on from)
  for (const w of [[[-53.6, 4.65], [-53.6, 35.2], [-49.6, 35.2]], [[54.4, -33.4], [54.4, -4.75], [52, -4.75]], [[51.6, 14.9], [54.4, 14.9], [54.4, 33.2], [51.6, 33.2]]]) gardenWall(B, w, 1.05, stone, lime);
  // the stair turret on York Street's gate tower
  { const t = B.at(-45.95, 2.65), r = rect(0, 0, 4.6, 3.7); t.prism(r, 17.2, 20.7, stone, { plain: true }); t.near.band(r, 20.4, 0.25, 0.12, lime); t.parapet(r, 20.7, 0.6, stone, { crenel: 1.2, merlon: 0.55 }); for (const a of [0, 90, 180, 270]) t.near.at(0, 0, a).open(0, 18.2, a % 180 ? 2.3 : 1.85, 0.5, 1.5, leaded, { rise: 0.45, m: 0.14 }); }
  // the ways through: under the gate tower between the two courts, to the south court, out to Library Walk
  gateway(B, -0.41, 13.86, 0, lime, { W: 5.4, H: 3.86, dep: 0.2 }); gateway(B, -0.78, 2.54, 180, lime, { W: 5.4, H: 3.86, dep: 0.2 }); gateway(B, 33.35, 14.17, 0, lime, { ring: true }); gateway(B, 33.55, 4.84, 180, lime, { W: 4.4, over: 0.42, dep: 0.2 });
  davenportGate(B, -39.44, 36.9, stone, lime, tudor, leaded); for (const [x, z] of [[38.8, 26.35], [-38.62, 27.35]]) gateway(B, x, z, 180, lime, { ring: true });
  // the gabled porch in the corner of Branford Court: the passage to Saybrook on its south side, iron gates in the great arch of its gable
  gateway(B, -32.93, -28.35, 0, lime, { W: 4.6, H: 4.3 }); { const q = onLand(B, -30.34, -31.05, 90); doorway(q, 2.3, 1.85, 1.75, lime, dark, { W: 4.5, H: 3.96, dep: 0.2 }); grille(q, 2.3, 1.85, 1.75, 0.12); }
  // the gate on Library Walk: a gable with an oriel over the arch, facing its twin at Jonathan Edwards; a low wall along the walk
  { const g = gatehouse(B, 38.1, 37.2, 0, 2.6, 1.85, 1.55, stone, lime, { a: 2.5, y: 9.4, el: 6.8, back: 3.9 }), { Z, up } = g; oriel(g, 0, Z, 2.2, 0.62, 3.9 + up, 6.6 + up, [[4.35 + up, 1.7]], lime, tudor, { c: 0.5, foot: 0.6 }); g.near.open(0, 7.35 + up, Z, 0.3, 0.9, leaded, { rise: 0.15, m: 0.14 }); lantern(g, 0, 2.6, 0.25, { r: 0.15, h: 0.42, hang: 0.35 }); pierpontDoors(g, 2.6, 1.85, 1.55); }
  for (const w of [[[36.3, 39.4], [-37.2, 39.4]], [[40.2, 39.4], [50.4, 39.4], [50.4, 35.9]]]) gardenWall(B, w, 0.9, stone, lime);
  memorialGateway(B); wrexham(); branfordGable(B, { stone, lime, tudor, tracery, leaded, niche });

  // the Memorial Gateway on High Street, in the low wing under Harkness Tower: "For God, for Country and for Yale"
  function memorialGateway(B) {
    const g = onLand(B, 51.95, -0.35, 90), n = g.near, y = 2 - g.y, D = 7.4, w = 3, sp = 2.5, ri = 1.9, top = 9.3 + y; // y: from the college's ground to High Street's
    // the wing itself: a slate roof between the tower and the High Street range, a plain wall to the court
    g.at(0, -D / 2).gable(0, 0, 8.3, D, top, 3, stone, { ov: 0.15, ends: false }); g.arches([-4.15, 0], [4.15, 0], -1, top, warm, { w: w + 1.56, spring: sp + 1, rise: ri + 0.9, depth: 0.32, back: false });
    g.at(0, -D, 180).arches([-4.15, 0], [4.15, 0], -1.5, top, stone, { w, spring: sp + 1.5, rise: ri, depth: 0.4, back: false, trim: warm }); archRing(n.at(0, -D, 180), 0, 0, w, -1, sp, ri, 0.3, 0.1, warm);
    passage(g, w, sp, ri, -1.02, -D + 0.4, stone);
    // three deep orders of carving, stepping in
    g.arches([-2.5, -0.3], [2.5, -0.3], -1, 5.7, warm, { w: w + 1.04, spring: sp + 1, rise: ri + 0.6, depth: 0.28, back: false }); g.arches([-2.25, -0.56], [2.25, -0.56], -1, 5.3, warm, { w: w + 0.52, spring: sp + 1, rise: ri + 0.3, depth: 0.28, back: false }); g.arches([-2, -0.82], [2, -0.82], -1, 5, warm, { w, spring: sp + 1, rise: ri, depth: 0.2, back: false });
    archRing(n, 0, 0, w + 1.6, 1.2, sp, ri + 0.92, 0.2, 0.14, warm, { jambs: false }); for (const [e, z] of [[1.04, -0.3], [0.52, -0.56]]) archRing(n, 0, z, w + e + 0.06, 0.3, sp, ri + e * 0.58 + 0.04, 0.09, 0.07, stone);
    for (const t of [-1, 1]) {
      shield(n, t * 1.95, 6.05, 0, 0.66, warm); n.buttress(t * 2.92, 0, -1, 5.4, 0.34, 0.3, warm, { steps: [[1.3, 0.36], [5.4, 0.28]] }); saint(n, t * 2.92, 4.8, 0.12, 0.95, warm, grey); lantern(g, t * 2.92, 2.6, 0.2, { r: 0.21, h: 0.66, reach: 0.4 });
      n.box(t * 3.6, 0.2, 0.55, 0.42, -1, 6.35, warm, { plain: true }); // the pilasters at either end
    }
    // the inscription, and over it seven canopied niches with six lancets between
    n.box(0, 0.1, 7.5, 0.24, 6.42, 6.64, warm, { flags: k.F.TRIM }); n.box(0, 0.05, 5.4, 0.12, 6.08, 6.4, niche, { plain: true, roof: warm }); n.box(0, 0.12, 7.6, 0.26, top - 0.2, top, warm, { flags: k.F.TRIM });
    for (let i = -3; i <= 3; i++) { const x = i * 0.98; n.open(x, 7.05, 0, 0.44, 1.4, niche, { m: 0, proud: 0.04 }); n.box(x, 0.09, 0.24, 0.2, 6.64, top - 0.86, warm, { plain: true, top: false }); n.loft(rect(x, 0.12, 0.2, 0.2), 6.75, rect(x, 0.18, 0.46, 0.34), 7.05, warm, { flags: P, top: true }); n.loft(rect(x, 0.12, 0.26, 0.24), top - 0.92, rect(x, 0.17, 0.6, 0.4), top - 0.7, warm, { flags: P }); n.box(x, 0.17, 0.6, 0.4, top - 0.7, top - 0.42, warm, { plain: true }); n.spire(rect(x, 0.17, 0.44, 0.34), top - 0.42, top + 0.12, warm, { flags: P, at: [x, 0.06] }); if (i < 3) n.open(x + 0.49, 7, 0, 0.3, 1.5, leaded, { rise: 0.26, m: 0.08, proud: 0.05 }); }
    ironGate(g, w, 3, -0.95, { spring: 3.3, rise: 0 }); lantern(g, 0, 3.05, -1.7, { r: 0.18, hang: 0.55 });
    g.pave([[-2.1, 3], [2.1, 3], [1.7, -D - 4], [-1.7, -D - 4]], '#cfc6b6');
  }

  // Wrexham Tower: two tall belfry lights a side over paired lights and niches, stepped buttresses, four octagonal corner turrets
  function wrexham() {
    k.home(-231, 34); const T = k.at(...SY, 1.9).at(-44.95, 19.2), A = 4.25; block(k.at(...SY, 1.9), -40, 15.46, 1.7, 0.12, -1.5, 12.3, stone, 'f'); // where the York Street wing's end shows beside the tower
    T.box(0, 0, A * 2, A * 2, -1.5, 30, grey, { plain: true });
    for (const [y, o] of [[10.6, 0.2], [17.9, 0.2], [22.1, 0.2], [29.1, 0.38]]) T.near.band(rect(0, 0, A * 2, A * 2), y, 0.3, o, lime, { slope: 0.2 });
    T.parapet(rect(0, 0, A * 2 + 0.3, A * 2 + 0.3), 30, 1.5, lime, { th: 0.4, crenel: 1.3, merlon: 0.75 });
    for (const a of [0, 90, 180, 270]) {
      const s = T.at(0, 0, a), n = s.near, low = a === 180 ? 19 : -1.5; // the York Street wing hides the north side up to there
      for (const t of [-1, 1]) { s.buttress(t * (A - 0.5), A - 0.02, low, 30.4, 1.04, 1, grey, { steps: [[10.9, 1.15], [18.2, 0.92], [24.6, 0.7], [30.6, 0.5]] }); n.pinnacle(t * (A - 0.5), A + 0.62, 24.3, 0.46, 3.6, lime); if (a !== 180) saint(n, t * (A - 0.5), 16.6, A + 0.9, 1.5, lime); }
      s.buttress(0, A - 0.02, 18, 30.4, 0.55, 0.4, lime, { steps: [[22.4, 0.42], [30.4, 0.34]] }); s.pinnacle(0, A + 0.02, 30.4, 0.62, 3.9, lime); for (const x of [-1.75, 1.75]) n.pinnacle(x, A + 0.05, 31.2, 0.44, 3.2, lime);
      for (const x of [-1.72, 1.72]) {
        s.open(x, 23, A, 1.6, 5.5, louvre, { rise: 1.4, m: 0.32, proud: 0.12 }); block(n, x, A + 0.16, 0.16, 0.1, 23, 28.1, lime, 'flr'); block(n, x, A + 0.15, 1.6, 0.08, 25.2, 25.38, lime, 'ftu'); for (const q of [-0.42, 0.42]) n.open(x + q, 18.7, A, 0.55, 2.5, q < 0 ? niche : leaded, { rise: 0.5, m: 0.14, proud: 0.09 });
        if (a !== 180) { s.open(x, 13.6, A, 1.35, 3.6, tracery, { rise: 1.05, m: 0.26, proud: 0.1 }); s.open(x, 11.3, A, 1.35, 1.7, tudor, { m: 0.2, proud: 0.08 }); }
      }
    }
    for (const [x, z] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) { // the corner turrets
      const t = T.at(x * 3.4, z * 3.4), n = t.near, r = ngon(0, 0, 1.13, 8);
      t.prism(r, 28.5, 34, lime, { plain: true }); for (const y of [31.4, 33.8]) n.band(r, y, 0.22, 0.12, lime); t.spire(ngon(0, 0, 0.86, 8), 34, 36, lime, { flags: P });
      for (let i = 0; i < 8; i++) { const q = n.at(0, 0, i * 45), v = n.at(0, 0, i * 45 + 22.5); q.open(0, 32, 1.04, 0.42, 1.6, niche, { rise: 0.35, m: 0.08, proud: 0.07 }); v.pinnacle(0, 1.12, 33.3, 0.24, 1.7, lime); }
      n.box(0, 0, 0.12, 0.12, 35.8, 36.9, lime, { plain: true }); n.box(0, 0, 0.5, 0.12, 36.3, 36.42, lime, { plain: true });
    }
  }

  // ---- Saybrook
  k.home(-181, 40); const Y = k.at(...SY, 1.9);
  for (const [x, z, y] of SAYBROOK) chimney(Y, x, z, 1.1, 1.8, y - 9, y, stone, { top: soot }); for (const [x, z, y] of RIDGE) chimney(Y, x, z, 2, 1.15, y - 9, y, stone, { top: soot, flues: 3 });
  const later = new Set([-4.31]); // the York Street gable that saybrook-york.js draws after the photographs
  for (const z of [-13.2, -14.1, -19.6]) later.add(z); // and the dormers of the corner wing in quad-fronts.js
  dormers(Y, DORMERS.saybrook.filter(([x, z]) => x > -48.05 || !later.has(z)), stone, tudor, { chimneys: [...SAYBROOK, ...RIDGE], blinds: BLINDS.saybrook });
  // High Street
  noDoor(Y, 52.26, -3.92, 90, wall);
  for (const w of [[[-53.1, -26.95], [-33.95, -26.95]], [[-29.85, -26.95], [-20.6, -26.95]]]) gardenWall(Y, w, 1.32, stone, lime); // (higher here than before the arches: photograph of June 2025; the York Street side is in saybrook-york.js)
  for (const w of [[[-20.6, -26.95], [32.2, -26.95]], [[36.9, -26.95], [55.35, -26.95], [55.35, 15.6], [52.4, 15.6]]]) gardenWall(Y, w, 1.05, stone, lime);
  // the High Street tower's octagonal stair turret and its great chimney
  { const t = Y.at(45.6, 24.6), r = ngon(0, 0, 2.15, 8); t.prism(r, 8, 27.9, stone, { plain: true }); for (const y of [19.2, 24.2, 27.4]) t.near.band(r, y, 0.25, 0.13, lime); t.parapet(r, 27.9, 0.7, stone, { th: 0.3, crenel: 0.82, merlon: 0.6 }); t.spire(ngon(0, 0, 1.75, 8), 27.95, 29.9, lead(k)); for (const [a, y] of [[0, 25], [90, 25], [180, 25], [270, 25], [0, 20.4], [90, 20.4], [0, 15.4], [0, 11]]) t.near.at(0, 0, a).open(0, y, 2.15 * Math.cos(Math.PI / 8), 0.4, 1.7, leaded, { rise: 0.35, m: 0.13 }); chimney(Y, 44.7, 16.9, 3.1, 1.15, 21, 26.8, stone, { top: soot, flues: 3 }); }
  // the great hall over Branford Court: four tall windows between lead pipes, on the terrace of saybrook-courts.js
  Y.box(3.23, 23.4, 19.58, 0.56, -1.5, 6.86, stone, { plain: true }); Y.near.box(3.17, 23.44, 19.8, 0.7, 6.86, 7.06, lime, { flags: k.F.TRIM });
  for (const [x, w, h] of [[-4.5, 2.7, 4.75], [0.75, 3.5, 4.95], [6, 2.7, 4.75], [11, 2.9, 4.95]]) Y.open(x, 1.75, 23.68, w, h, tracery, { rise: 0.55, m: 0.24, proud: 0.12 }); for (const x of [-1.9, 3.5, 8.5]) downpipe(Y, x, 23.66, 0, 6.8);
  // its gate tower: oak doors standing open in a pointed arch, three lancets under the battlements; the oriel over the low range
  { const q = gateway(Y, -9.99, 22.41, 0, lime, { W: 4.5, H: 4.2 }); oakLeaves(q, 2.6, 2.6, -0.3); Y.box(-9.3, 22.36, 4.7, 0.3, 10.55, 13.7, stone, { plain: true }); for (const x of [-1.25, 0, 1.25]) Y.near.open(-9.3 + x, 11.1, 22.51, 0.5, 1.95, leaded, { rise: 0.5, m: 0.15 }); }
  oriel(Y, -24.16, 25.08, 3.1, 0.95, 3.75, 6.85, [[4.4, 1.7]], lime, tudor, { foot: 0.95 });
  gateway(Y, -10.14, 13.99, 180, lime, { ring: true }); gateway(Y, -4.29, -8.28, -90, lime, { ring: true }); gateway(Y, 6.43, -8.21, 90, lime, { ring: true }); gateway(Y, 34.75, 26.29, 0, lime, { ring: true }); gateway(Y, 34.8, 15.12, 180, lime, { ring: true }); gateway(Y, -31.67, -15.04, 0, lime, { ring: true });
  // Elm Street's gate, and its twin with the door shut
  westGate(Y, -31.48, -27.43, 180, lime); eastGate(Y, 34.55, -26.18, 180, lime, S({ doorCol: '#5a3828' }, 'door')); Y.wall([-33.96, -27.42], [-33.97, -24.37], 3.8, [5.85, 9.8], stone);
  saybrookCorner(Y, { stone, lime, soot, tudor, leaded }); saybrookPorch(Y, { stone, lime, tudor, leaded }); saybrookElmGable(Y, { stone, lime, leaded, dark });
  // Elm Street: nine great pointed arches along the ground floor
  { const e = Y.at(-0.6, -21.5, 180), n = e.near; e.arches([-19.9, 0.55], [19.9, 0.55], -1.5, 3.92, stone, { n: 9, w: 3.1, spring: 3.3, rise: 1.72, depth: 0.5, back: false, trim: lime });
    e.box(0, 0.03, 39.8, 0.08, -1.5, 3.92, stone, { plain: true }); n.box(0, 0.32, 40, 0.68, 3.88, 4.03, lime, { flags: k.F.TRIM });
    for (let i = -4; i <= 4; i++) { const x = i * 39.8 / 9; e.open(x, 0.9, 0.08, 2.3, 2, tudor, { rise: 0, m: 0.16, proud: 0.05 }); archRing(n, x, 0.55, 3.14, 0, 1.8, 1.75, 0.2, 0.08, lime, { jambs: false }); } }
}
