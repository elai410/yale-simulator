// Christ Church (Henry Vaughan, 1898), English Gothic in dark red-brown stone with its great tower, where Broadway meets Elm Street; and the
// Civil War monument (1905) on the green in front of it.
import { ngon, rect } from '../landmark-kit.js';
import { orders, rake } from './gothic-parts.js';

export const name = 'Christ Church';
const AT = [-372.77, -124.68, -35.54], C = Math.cos(AT[2] * Math.PI / 180), S = Math.sin(AT[2] * Math.PI / 180), world = ([x, z]) => [AT[0] + x * C + z * S, AT[1] - x * S + z * C];
export const cuts = [rect(4.43, -7.95, 0.8, 0.8), rect(8.03, -10.34, 0.8, 0.8)].map(r => r.map(world)); // the tower, which has round corners and pinnacles that the scan lost
const RUBBLE = '#8a6b60', DRESS = '#a57c68';
export const styles = {
  w141129259: ['gothic', { wall: RUBBLE, trim: DRESS, roof: '#727873', glass: '#4b5054', base: { h: 0.6, col: DRESS }, win: { type: 'lancet', w: 1.15, h: 2.15, sp: 3.2, sill: 1.5 }, floorH: 7.9, crenel: 0, parapet: 0.5, eave: 0.2, door: 0 }],
  m6355: ['gothic', { wall: RUBBLE, trim: DRESS, roof: '#8f8577', roofMat: 'flat', base: null, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, crenel: 0, parapet: 0.3, door: 0 }], // the low yard wall behind the church
};

export function build(k) {
  const plain = { plain: true }, front = { plain: true, sides: j => j === 2 ? false : null }, open = { ...front, top: false }, T = { flags: k.F.TRIM };
  const st = (o = {}, base = 'gothic') => k.style(base, { wall: RUBBLE, trim: DRESS, roof: DRESS, base: null, crenel: 0, ...o }), win = (type, o) => st({ win: { type, w: 1, h: 2, sp: 9, sill: 1 }, ...o });
  const stone = st(), dress = st({ wall: DRESS, mat: 'ashlar' }), dim = st({ wall: '#66504a', mat: 'plain' }), line = st({ wall: '#b48f7c', trim: '#b48f7c' }), slate = st({ roof: '#727873', roofMat: 'slate' }), glass = win('tracery', { trim: '#7d5749', glass: '#77807d' }), lancet = win('lancet', { trim: '#7d5749', glass: '#5b6263' }), louvre = win('louvre', { doorCol: '#443c3a' }), tudor = win('tudor', { trim: '#7d5749', glass: '#6d7674' }), oak = win('door', { doorCol: '#8a5a38' }), tone = c => st({ wall: c, roof: c, trim: c, mat: 'plain' });
  const quatre = (F, x, y, z, r) => { for (const [a, b] of [[r, r * 0.45], [r * 0.45, r]]) F.face([[x - a, y, z], [x, y - b, z], [x + a, y, z], [x, y + b, z]], dim, { out: [0, 0, 1] }); }; // a carved quatrefoil, as a small dark star

  // ---- Christ Church
  const f = k.at(...AT, 2.2);
  { k.home(-373, -135); const t = f.at(6.2, -8.95), H = 3.75, m = t.near; // the tower: octagonal corners, paired belfry lights, stepped battlements
    t.prism(rect(0, 0, 2 * H, 2 * H), -1.5, 20.5, stone, { plain: true, top: false }); t.prism(rect(0, 0, 2 * H - 0.9, 2 * H - 0.9), 20.3, 28.4, dim, { plain: true, roof: st({ roof: '#7d827f', roofMat: 'metal' }) });
    f.face([[9.9, 6.5, -5.2], [10.7, 6.5, -5.2], [10.7, 3.7, -11.6], [9.9, 3.7, -11.6]], slate, { flags: k.F.ROOF, out: [0, 1, 0] });
    for (let j = 0; j < 4; j++) {
      const s = t.at(0, 0, j * 90), n = s.near; s.arches([-2.95, H], [2.95, H], 20.5, 28.4, dress, { n: 2, w: 2, spring: 5.5, rise: 1.4, depth: 0.45, back: false }); s.box(0, H + 0.1, 0.5, 0.4, 11.7, 31.5, dress, front); s.spire(rect(0, H + 0.1, 0.5, 0.4), 31.5, 34, dress, T); n.band(rect(0, H + 0.1, 0.5, 0.4), 32.1, 0.2, 0.1, dress);
      for (const u of [-1, 1]) {
        const x = u * 1.475, o = orders(s, x, H, 2, 20.5, 5.5, 1.4, dress, { n: 2, step: 0.15, deep: 0.17 }); s.open(x, 22, o.z, 2 * o.r, 4 + o.q, louvre, { rise: o.q, m: 0 }); s.box(x, o.z, 1.4, 0.12, 20.5, 22, dress, front); s.box(x, o.z + 0.05, 0.13, 0.12, 20.5, 26.9, dress, open); for (const v of [-0.36, 0.36]) quatre(n, x + v, 21.25, o.z + 0.08, 0.27);
        s.open(u * 1.45, 14.7, H, 0.85, 3.1, lancet, { rise: 0.75, m: 0.2 }); for (const [y, r] of [[12.55, 0.34], [28.95, 0.27]]) for (let i = 0; i < 3; i++) quatre(n, u * (0.7 + i * 0.75), y, H + 0.06, r);
        for (const [x0, w, y] of [[1.2, 0.65, 30.5], [2.55, 0.7, 30.5]]) { s.box(u * x0, H - 0.2, w, 0.5, 29.8, y, dress, plain); n.box(u * x0, H - 0.2, w + 0.14, 0.64, y, y + 0.12, line, plain); }
      }
      s.box(0, H - 0.2, 5.9, 0.5, 28.4, 29.8, dress, plain); s.box(0, H - 0.2, 1.75, 0.5, 29.8, 31.1, dress, plain); n.box(0, H - 0.2, 1.9, 0.64, 31.1, 31.22, line, plain); for (const y of [11.75, 13.1, 20.35, 28.4, 29.35]) n.box(0, H + 0.06, 5.4, 0.26, y, y + 0.2, line, front);
      const o = t.at(3.6 * (j % 3 ? 1 : -1), 3.6 * (j < 2 ? 1 : -1)), R = 0.98, r = 0.82; // the corner turret to the left of this side
      o.prism(ngon(0, 0, R, 8), -1.5, 29.5, dress, plain); o.prism(ngon(0, 0, r, 8), 29.5, 33.3, dress, plain); o.spire(ngon(0, 0, r + 0.06, 8), 33.5, 36.9, dress, T); for (const y of [11.75, 13.1, 20.35, 25.3, 28.4, 29.35]) o.near.band(ngon(0, 0, R, 8), y, 0.2, 0.1, line, { slope: 0.06 }); o.near.band(ngon(0, 0, r, 8), 33.2, 0.3, 0.16, line);
      for (let i = 0; i < 8; i++) { const a = o.near.at(0, 0, i * 45), e = o.near.at(0, 0, i * 45 + 22.5); a.face([[-0.17, 31.3, 0.78], [0.17, 31.3, 0.78], [0.17, 32.6, 0.78], [0, 32.95, 0.78], [-0.17, 32.6, 0.78]], dim, { out: [0, 0, 1] }); for (let c = 0; c < 5; c++) { const y = 33.75 + c * 0.55, d = (r + 0.06) * (36.9 - y) / 3.4; e.face([[-0.09, y, d - 0.03], [0.09, y, d - 0.03], [0, y + 0.22, d + 0.17]], dress, { out: [0, -0.3, 1], flags: k.F.TRIM }); e.face([[-0.09, y, d - 0.03], [0, y + 0.22, d + 0.17], [0.09, y, d - 0.03]], dress, { out: [0, 1, -0.2], flags: k.F.TRIM }); } }
    }
  }
  { k.home(-354, -138); const g = f.at(22.8, 0.15, 90), Z = 0.6; // the east front: three great traceried lights between stair turrets on buttresses, under a cross
    g.wall([-5.2, Z], [5.2, Z], -1.5, 6.1, stone, plain); g.near.box(0, Z, 7.9, 0.3, 5.85, 6.1, line, front); for (const u of [-1, 1]) g.wall(u < 0 ? [-4.8, Z] : [3.94, Z], u < 0 ? [-3.94, Z] : [4.8, Z], 6.1, 14.4, stone, plain);
    for (const [x, a, w, sp, q] of [[-2.78, 1.16, 2.15, 4.4, 2.05], [0, 1.62, 3.1, 5.3, 2.6], [2.78, 1.16, 2.15, 4.4, 2.05]]) { g.arches([x - a, Z], [x + a, Z], 6.1, 14.4, stone, { n: 1, w, spring: sp, rise: q, depth: 0.4, back: false }); const o = orders(g, x, Z, w, 6.1, sp, q, dress, { n: 2, step: 0.13, deep: 0.16 }); g.open(x, 6.1, o.z, 2 * o.r, sp + o.q, glass, { rise: o.q, m: 0 }); }
    g.face([[-4.6, 14.4, Z], [4.6, 14.4, Z], [0, 20.35, Z]], stone, { out: [0, 0, 1] }); g.face([[-4.6, 14.4, -0.1], [4.6, 14.4, -0.1], [0, 20.35, -0.1]], stone, { out: [0, 0, -1] }); g.near.face([[-0.14, 16.4, Z + 0.05], [0.14, 16.4, Z + 0.05], [0.14, 17.8, Z + 0.05], [-0.14, 17.8, Z + 0.05]], dim, { out: [0, 0, 1] });
    g.box(0, 0.25, 0.3, 0.3, 20.5, 20.95, dress, plain); for (const [w, h, y] of [[0.14, 1.15, 20.95], [0.72, 0.15, 21.55]]) g.near.box(0, 0.25, w, 0.14, y, y + h, dress, plain);
    for (const q of [-1, 1]) {
      const o = g.at(q * 5.15, 0); rake(g, q * 5.2, 13.55, 0, 20.35, Z + 0.12, -0.25, 0.28, dress); o.box(0, 0, 1.4, 1.7, -1.5, 11.6, stone, plain); o.prism(ngon(0, 0, 0.98, 8), 11.4, 15.8, dress, plain); o.near.band(ngon(0, 0, 0.98, 8), 15.6, 0.28, 0.14, line); o.spire(ngon(0, 0, 1.02, 8), 15.88, 19.6, dress, T); o.near.box(0, 0, 0.2, 0.2, 19.35, 19.8, dress, plain);
      o.buttress(0, 0.8, -1.5, 11.7, 1.12, 1.35, dress, { steps: [[0.7, 1.55], [6.7, 1.3], [11.7, 0.65]] }); o.at(q * 0.65, -0.2, q * 90).buttress(0, 0, q > 0 ? 3 : -1.5, 11.7, 1.12, 1.35, dress, { steps: [[6.9, 1.3], [11.7, 0.65]] });
    }
    // the low chapel to its right, with the small door that everybody uses
    g.wall([5.6, 0.4], [12.25, 0.4], -1.5, [6.65, 3.7], stone, plain); g.box(12.1, 0.1, 0.5, 0.8, -1.5, 3.75, dress, plain); rake(g, 12.4, 3.65, 5.6, 6.65, 0.55, -0.15, 0.22, dress); g.open(8.7, 0.4, 0.4, 1.3, 2.75, oak, { rise: 0.95, m: 0.3, proud: 0.12 }); g.near.box(8.7, 0.6, 0.06, 0.1, 0.4, 2.9, dim, front); for (const y of [0.9, 1.9]) g.near.box(8.7, 0.58, 1.1, 0.06, y, y + 0.08, dim, front); g.open(10.95, 1.2, 0.4, 1.15, 1.5, tudor, { m: 0.22 }); g.at(8.7, 0.4, 0, -0.1).steps(0, 0, 2, 3, dress, { rise: 0.16, run: 0.34 }); for (const q of [-1, 0, 1]) f.near.open(16.6 + q * 4.2, 1.65, -12.1, 1.1, 1.2, tudor, { turn: 180, m: 0.2 });
    const c = f.at(27.4, 3.9, 0, -0.1), grey = tone('#b9b2a2'); for (const [w, y0, y1] of [[2.1, -1.4, 0.22], [1.6, 0.22, 0.44], [0.95, 0.44, 1.3]]) c.box(0, 0, w, w, y0, y1, grey, plain); c.loft(ngon(0, 0, 0.3, 8), 1.3, ngon(0, 0, 0.21, 8), 4.4, grey, T); c.box(0, 0, 0.62, 0.62, 4.4, 5.3, grey, plain); c.spire(rect(0, 0, 0.7, 0.7), 5.3, 6.1, grey, T); for (let j = 0; j < 4; j++) c.near.at(0, 0, j * 90).face([[-0.17, 4.5, 0.36], [0.17, 4.5, 0.36], [0.17, 5, 0.36], [0, 5.2, 0.36], [-0.17, 5, 0.36]], dim, { out: [0, 0, 1] }); c.near.box(0, 0, 0.08, 0.08, 6, 6.75, grey, plain); c.near.box(0, 0, 0.4, 0.08, 6.35, 6.43, grey, plain); // the churchyard cross
  }
  { const s = f.at(16.35, -5.1, 180); k.home(-362, -140); // the clerestory above that chapel
    s.wall([-5.6, 0.4], [5.6, 0.4], 4, 7.4, stone, plain); s.arches([-5.6, 0.4], [5.6, 0.4], 7.4, 12.9, stone, { n: 4, w: 1.6, spring: 3.3, rise: 1.45, depth: 0.36, back: false }); s.cap(rect(0, 0.2, 11.2, 0.5), 12.9, dress);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 2.8, o = orders(s, x, 0.4, 1.6, 7.4, 3.3, 1.45, dress, { n: 1, step: 0.15, deep: 0.26 }); s.open(x, 7.4, o.z, 2 * o.r, 3.3 + o.q, glass, { rise: o.q, m: 0 }); if (i) s.buttress(x - 1.4, 0.4, 4, 12.4, 0.6, 0.8, dress, { steps: [[9.6, 0.8], [12.4, 0.4]] }); } }
  for (const [x, z, a, l, r, yl, yr] of [[-16.8, -13.62, 180, 2.5, 2.3, 3.05, 3.05], [-16.7, 13.6, 0, 3, 2.5, 2.55, 3.05]]) { const p = f.at(x, z, a); k.home(...p.pt([0, 0, 0]).filter((_, i) => i !== 1)); // the two porches near its west end
    p.arches([-1.75, 0.35], [1.75, 0.35], -1.5, 3.7, dress, { n: 1, w: 2.4, spring: 3.1, rise: 1.4, depth: 0.5 }); p.cap(rect(0, 0.1, 3.5, 0.5), 3.7, dress); const o = orders(p, 0, 0.35, 2.4, -1.5, 3.1, 1.4, dress, { n: 2, step: 0.17, deep: 0.15 }); p.open(0, 0, o.z, 2 * o.r, 1.6 + o.q, oak, { rise: o.q, m: 0 });
    p.face([[-l, yl, 0.24], [r, yr, 0.24], [0, 5.7, 0.24]], stone, { out: [0, 0, 1] }); rake(p, -l - 0.1, yl - 0.2, 0, 5.52, 0.3, -0.3, 0.3, dress); rake(p, r + 0.1, yr - 0.2, 0, 5.52, 0.3, -0.3, 0.3, dress); for (const q of [-1, 1]) p.buttress(q * 2.15, 0, -1.5, 2.6, 0.6, 0.8, dress, { steps: [[1.4, 0.8], [2.6, 0.45]] }); }
  for (const z of [-11.25, 9.85]) f.near.box(-13.35, z, 1.9, 0.42, -1.5, 4.2, stone, plain); // hide two drawn windows that the porches would cut in half
  for (const [x, z, a, y, h] of [[-9.2, -5.08, 180, 9.75, 2.4], [-10.4, 6.88, 0, 8.65, 1.75]]) { const s = f.at(x, z, a); k.home(...s.pt([0, 0, 0]).filter((_, i) => i !== 1)); for (let i = -3; i <= 3; i++) s.near.open(i * 3, y, 0, 1.15, h, lancet, { rise: 0.8, m: 0.2 }); } // clerestory lights
  { const w = f.at(-22.45, 0.1, 270); k.home(-391, -138); w.near.open(-0.3, 7.2, 0, 2.95, 6.6, glass, { rise: 2.2, m: 0.3 }); w.near.box(-0.3, 0.1, 3.8, 0.3, 6.95, 7.2, line, front); } // the west window

  // ---- the Civil War monument: a tapering granite column on a stepped base, with soldiers round it and a bronze eagle on top
  { k.home(-324, -91); const c = k.at(-324.2, -90.9, AT[2], 2), gran = tone('#cbc7ba'), pale = tone('#aeaa9d'), bronze = tone('#4d6a60'), green = tone('#74ab98'), iron = tone('#35383a'), m = c.near;
    c.prism(ngon(0, 0, 1.95, 8), -1.5, 0.42, gran, plain); c.prism(ngon(0, 0, 1.62, 8), 0.42, 0.74, gran, plain); c.box(0, 0, 1.72, 1.72, 0.7, 1.5, gran, plain); c.loft(ngon(0, 0, 0.92, 8), 1.5, ngon(0, 0, 0.68, 8), 1.95, gran, T); c.prism(ngon(0, 0, 0.67, 8), 1.9, 3.25, gran, plain);
    c.lathe(0, 0, [[0.7, 3.2], [0.78, 3.3], [0.72, 3.44], [0.6, 3.5], [0.57, 3.75], [0.46, 3.92], [0.425, 5.65], [0.5, 5.7], [0.5, 5.92], [0.415, 5.97], [0.325, 8.5], [0.2, 8.95], [0, 8.95]], gran, { n: 14, soft: true }); c.ball(0, 0, 9.22, 0.32, green, { n: 12 });
    for (let j = 0; j < 8; j++) m.at(0, 0, j * 45).face([[-0.19, 2.1, 0.64], [0.19, 2.1, 0.64], [0.19, 3, 0.64], [-0.19, 3, 0.64]], pale, { out: [0, 0, 1] }); for (const q of [-1, 1]) m.box(q * 0.87, 0, 0.08, 0.8, 0.88, 1.36, green, plain); // the inscriptions
    for (const [a, sailor] of [[180, 0], [0, 1]]) { // a soldier with his rifle and a sailor looking out, on their own small pedestals
      const p = c.at(0, 0, a).at(0, 1.3), b = p.near, y = 1.4; p.box(0, 0, 0.8, 0.74, -1.5, y, gran, plain); for (const q of [-1, 1]) { b.loft(rect(q * 0.1, 0, 0.15, 0.22), y, rect(q * 0.09, 0, 0.17, 0.2), y + 0.86, pale, T); if (q < 0 || !sailor) b.loft(rect(q * 0.3, 0.03, 0.1, 0.14), y + 0.84, rect(q * 0.265, 0, 0.12, 0.15), y + 1.47, pale, T); }
      p.loft(rect(0, 0, 0.44, 0.3), y + 0.68, rect(0, 0, 0.34, 0.23), y + 1.04, pale, T); p.loft(rect(0, 0, 0.34, 0.23), y + 1.04, rect(0, 0, 0.46, 0.25), y + 1.42, pale, T); b.loft(rect(0, 0, 0.46, 0.25), y + 1.42, rect(0, 0, 0.18, 0.16), y + 1.54, pale, T); b.ball(0, 0.02, y + 1.66, 0.135, pale, { n: 8, m: 6 });
      if (sailor) { b.loft(rect(0.28, 0.04, 0.12, 0.13), y + 1.34, rect(0.13, 0.17, 0.1, 0.1), y + 1.74, pale, T); b.cyl(0, 0, 0.17, y + 1.74, y + 1.79, pale, { n: 8 }); } else { b.cyl(0, 0.01, 0.13, y + 1.71, y + 1.84, pale, { n: 8 }); b.box(0.33, 0.19, 0.045, 0.05, y, y + 1.4, pale, plain); } }
    const e = c.at(0, 0, 90); e.loft(rect(0, -0.04, 0.12, 0.16), 9.5, rect(0, 0.02, 0.26, 0.26), 9.78, bronze, T); e.loft(rect(0, 0.02, 0.26, 0.26), 9.78, rect(0, 0.1, 0.12, 0.14), 10.02, bronze, T); e.near.spire(rect(0, 0.1, 0.12, 0.14), 10.02, 10.0, bronze, { ...T, at: [0, 0.28] }); // the eagle on its globe
    for (const q of [-1, 1]) e.sheet([[[q * 0.1, 9.86, 0], [q * 0.1, 9.52, -0.06]], [[q * 0.3, 10.12, -0.04], [q * 0.34, 9.56, -0.12]], [[q * 0.66, 10.02, -0.12], [q * 0.62, 9.54, -0.2]], [[q * 0.98, 9.68, -0.22], [q * 0.84, 9.54, -0.24]]], bronze, { both: true });
    for (let i = 0; i < 8; i++) { const s = m.at(0, 0, i * 45).at(0, 2.5), L = 2.07; s.box(-L / 2, 0, 0.07, 0.07, -1.4, 1.6, iron, plain); for (const y of [0.22, 1.3]) s.box(0, 0, L, 0.04, y, y + 0.05, iron, plain); for (let b = 1; b < 10; b++) { const u = (b / 10 - 0.5) * L; s.face([[u - 0.017, 0.02, 0], [u + 0.017, 0.02, 0], [u + 0.017, 1.42, 0], [u, 1.52, 0], [u - 0.017, 1.42, 0]], iron, { out: [0, 0, 1] }); } }
    // the low fence of the green: granite posts six metres apart, an iron one half way, two rails and two crosses to every half. Open where the brick walks come in (Google Street View, June 2025)
    for (const P of [[[46.2, -3], [44.8, 5], [44.4, 9.4], [45.6, 10.7], [64, 7.2]].map(world), [[-318.3, -79.3], [-306.7, -74.3], [-307.4, -78.3], [-323.4, -97.4]]]) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 6.2)), w = L / n, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      for (let j = 0; j < n; j++) { const x0 = a[0] + u[0] * w * j, z0 = a[1] + u[1] * w * j, F = k.at(x0, z0, -Math.atan2(u[1], u[0]) * 180 / Math.PI, k.ground(x0 + u[0] * w / 2, z0 + u[1] * w / 2)).near, m = L < 5 ? 1 : 2; k.home(x0, z0);
        for (const x of i === P.length - 2 && j === n - 1 ? [0, w] : [0]) { F.box(x, 0, 0.28, 0.28, -0.6, 1.12, gran, plain); F.spire(rect(x, 0, 0.28, 0.28), 1.12, 1.2, gran); } if (m > 1) F.box(w / 2, 0, 0.07, 0.07, -0.3, 1, iron, plain); for (const y of [0.2, 0.94]) F.box(w / 2, 0, w, 0.06, y, y + 0.06, iron, plain);
        const c = Math.max(1, Math.round(w / 1.55)), s = w / c; for (let q = 0; q < c; q++) for (const o of [-1, 1]) for (const t of [0, 1]) F.face([[q * s, t ? 0.24 : 0.92, 0], [q * s + s, t ? 0.92 : 0.24, 0], [q * s + s, t ? 0.96 : 0.28, 0], [q * s, t ? 0.28 : 0.96, 0]], iron, { out: [0, 0, o] }); } }
    // the churchyard's low iron fence on its dark kerb, the clipped hedges and the blue hydrangea before the east front (Google Street View, June 2025)
    const yard = [[-364.3, -108.9], [-357.7, -103.1], [-353.7, -102.7], [-348.7, -106.9], [-343.2, -111.6]], kerb = tone('#5f5049'), hedge = tone('#4c6e3a'), blue = tone('#65868c');
    for (let i = 0; i + 1 < yard.length; i++) { const [a, b] = [yard[i], yard[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, F = k.at(x, z, -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, Math.min(k.ground(...a), k.ground(...b), k.ground(x, z)) + 0.02), n = Math.round(L / 0.24); k.home(x, z);
      F.box(0, 0, L + 0.1, 0.22, -0.5, 0.16, kerb, plain); for (const y of [0.28, 0.8]) F.near.box(0, 0, L, 0.035, y, y + 0.035, iron, plain); for (let j = 0; j <= n; j++) { const u = (j / n - 0.5) * L; for (const o of [-1, 1]) F.near.face([[u - 0.012, 0.16, 0], [u + 0.012, 0.16, 0], [u + 0.012, 0.93, 0], [u, 1, 0], [u - 0.012, 0.93, 0]], iron, { out: [0, 0, o] }); } }
    k.home(-354, -108); for (const [x, z, w, d, h] of [[25.2, -1.6, 1.1, 5.2, 1.2], [25.4, 3, 1, 1.1, 1.15]]) f.loft(rect(x, z, w, d), -1.2, rect(x, z, w * 0.94, d * 0.98), h - 0.1, hedge, { top: true });
    k.at(-360.2, -106.4, 0, k.ground(-360.2, -106.4)).near.lathe(0, 0, [[0.8, -0.2], [1, 0.5], [0.85, 0.95], [0.45, 1.2], [0, 1.25]], blue, { n: 9, soft: true });
  }
}
