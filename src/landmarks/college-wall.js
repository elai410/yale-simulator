// The Elizabethan Club (459 College Street), a white clapboard house with its gable to the street, and 82-90 Wall Street: brick houses under a slate mansard with the street
// front, the glass wing and the terrace that were new in 2024. Outlines and heights from the scan, fronts after photographs of 2022 to 2025; sides no photograph shows stay plain.
import { rect } from '../landmark-kit.js';
import { ledge, mould, pane, pierced, rail, ribbon, slab, stuff } from './arts-parts.js';

export const name = 'College and Wall Streets', replaces = ['w216863206', 'w114626278', 'm4907', 'm4907-2'];
const OUT = [0, 0, 1];
export function build(k) {
  const F = k.F, T = { flags: F.TRIM }, PL = { plain: true }, open = { plain: true, top: false };
  const quad = (g, x0, x1, y0, y1, z, s, flags = F.TRIM) => g.face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], s, { flags, out: OUT });
  club(); wall();

  // ================================================================ the Elizabethan Club; +x is south, +z College Street
  function club() {
    k.home(106, 16); const f = k.at(106.38, 15.96, -121.48, -1.2), WHITE = '#eeeadd', boards = stuff(k, WHITE, { mat: 'clapboard' }), white = stuff(k, '#f3efe4'), green = stuff(k, '#2c4a3e'), roof = stuff(k, '#77767a', { roofMat: 'shingle' }), step = stuff(k, '#9a5a48', { mat: 'brick' });
    const sash = stuff(k, '#f3efe4', { win: { type: 'sash' } }), round = stuff(k, '#f3efe4', { win: { type: 'arched' } });
    const win = (g, x, y, w, h, shut = 0.44) => { g.open(x, y, 0, w, h, sash, { m: 0.08, proud: 0.05 }); slab(g.near, x - w / 2 - 0.2, x + w / 2 + 0.2, y + h + 0.2, y + h + 0.3, 0, 0.16, white, T); slab(g.near, x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.16, y - 0.08, 0, 0.1, white, T);
      if (shut) for (const t of [-1, 1]) { const m = x + t * (w / 2 + 0.1 + shut / 2); slab(g, m - shut / 2, m + shut / 2, y - 0.04, y + h + 0.04, 0, 0.07, green); } };
    const X0 = -2.4, X1 = 6.7, Z0 = -7.2, Z1 = 9.65, m = (X0 + X1) / 2, E = 6.4;
    f.box(m, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0, -2.2, E, boards, open); f.at(m, (Z0 + Z1) / 2, 90).gable(0, 0, Z1 - Z0, X1 - X0, E, 3.4, roof, { ov: 0.35, ends: boards });
    f.box((X0 - 8.3) / 2, -0.7, X0 + 8.3, 6.8, -2.6, 6.75, boards, { ...PL, roof }); f.near.band(rect((X0 - 8.3) / 2, -0.7, X0 + 8.3, 6.8), 6.5, 0.3, 0.14, white); // the wing on the north
    f.box(7.35, 1.75, 1.3, 6.5, -2.2, 5.7, boards, { ...PL, roof }); f.near.band(rect(7.35, 1.75, 1.3, 6.5), 5.45, 0.3, 0.14, white); // the bay on the south
    f.box(2.3, -8.4, 11.6, 2.4, -3, 3.4, boards, { ...PL, roof }); f.box(7.35, -4.35, 1.3, 5.7, -3, 3.4, boards, { ...PL, roof });
    const g = f.at(0, Z1), n = g.near;
    for (const x of [2.4, 5]) { win(g, x, 0.62, 0.95, 1.8); win(g, x, 3.5, 0.95, 1.75); } win(g, -0.75, 3.5, 0.95, 1.75); for (const y of [0.62, 3.5]) { win(f.at(X1, 7.4, 90), 0, y, 0.95, 1.75); win(f.at(0, 5), 7.35, y, 0.75, 1.6, 0); }
    for (const x of [-7.1, -5.1]) win(f.at(0, 2.7), x, 3.55, 0.8, 1.5, 0.4); win(f.at(0, 2.7), -5.1, 0.7, 0.8, 1.5, 0.4);
    for (const x of [X0, X1 - 0.2]) slab(n, x, x + 0.2, -0.6, E, 0, 0.05, white, T); mould(g, [[X0 - 0.1, 0], [X1 + 0.1, 0]], [[0.04, E - 0.3], [0.1, E - 0.06], [0.3, E], [0.3, E + 0.1], [0, E + 0.14]], white);
    g.open(m, E + 0.35, 0, 0.72, 1.75, round, { rise: 0.36, m: 0.1, proud: 0.06 }); for (const t of [-1, 1]) g.open(m + t * 0.78, E + 0.35, 0, 0.36, 1.05, sash, { m: 0.08, proud: 0.05 });
    // the porch: two slim columns, two half ones at the wall, a little gable; brick steps
    const p = g.at(-0.9, 0), q = p.near, D = 1.55; p.box(0, 0.95, 3.1, 1.9, -1, 0.42, step, PL); p.box(0, 2.05, 3.1, 0.34, -1, 0.26, step, PL);
    quad(p, -1.05, 1.05, 0.42, 2.72, 0.04, white); quad(p, -0.46, 0.46, 0.42, 2.35, 0.06, green); for (const t of [-1, 1]) pane(q, t * 0.74, 1.25, 0.05, 0.26, 1.05, ribbon(k, '#f3efe4', '#46505a', 2, 1.4), { proud: 0.02 }); pane(q, 0, 2.44, 0.05, 1.3, 0.2, ribbon(k, '#f3efe4', '#46505a', 2, 1.4), { cols: 1, proud: 0.02 });
    for (const t of [-1, 1]) { p.lathe(t * 1.25, D, [[0.16, 0.42], [0.12, 0.6], [0.1, 2.35], [0.17, 2.5]], white, { n: 8, ...T }); q.box(t * 1.25, 0.1, 0.24, 0.2, 0.42, 2.5, white, { ...T, top: false }); p.box(t * 1.25, D / 2 + 0.08, 0.26, D + 0.16, 2.5, 2.88, white, PL); }
    p.at(0, D / 2 + 0.12, 90).gable(0, 0, D + 0.24, 2.8, 2.88, 0.62, roof, { ov: 0.2, ends: white });
    quad(n, 3.55, 3.85, 2.95, 3.12, 0.03, green);
  }

  // ================================================================ 82-90 Wall Street; +z is Wall Street, +x the west end
  function wall() {
    k.home(148, 17); const f = k.at(147.91, 17.05, 148.39, -2.4), n = f.near, metal = stuff(k, '#4d5a63'), dark = stuff(k, '#3a4044', { mat: 'panel' }), wood = stuff(k, '#a5683f'), granite = stuff(k, '#c9c6bf'), paving = stuff(k, '#dcd3c4'), old = stuff(k, '#b9b8b1'), blue = stuff(k, '#2f5480'), lead = stuff(k, '#59646c'), taupe = stuff(k, '#a99c8b'), stone = stuff(k, '#94867a'), pale = stuff(k, '#cdc2ad'), tar = stuff(k, '#6b6d6f'), frost = stuff(k, '#dfe5e6');
    const brick = stuff(k, '#b0634c', { mat: 'brick', roof: '#6b6d6f' }), slate = stuff(k, '#6f7a84', { roofMat: 'slate' }), glass = ribbon(k, '#383c3e', '#51606a', 2, 1.4), warm = ribbon(k, '#383c3e', '#9c8766', 2, 1.4), bayGlass = ribbon(k, '#a99c8b', '#51606a', 2, 1.4);
    const win = (g, x, y, w, h, lint = stone) => { quad(g, x - w / 2 - 0.07, x + w / 2 + 0.07, y - 0.07, y + h + 0.07, 0.02, dark, F.PLAIN); pane(g, x, y, 0.02, w, h, glass, { rows: 2, proud: 0.02 }); quad(g, x - w / 2 - 0.2, x + w / 2 + 0.2, y + h + 0.07, y + h + 0.35, 0.05, lint); quad(g.near, x - w / 2 - 0.14, x + w / 2 + 0.14, y - 0.2, y - 0.07, 0.05, lint); };
    const L = -20.9, S = 2.3, R = 19.6, Z = 8.7, B = -4.35, C = 1.1, Q = 20.9, TOP = 13.4, EAVE = 11.2, floor = 0.35, W = 7.7, front = f.at(0, Z);
    // ---- brick, slate and the low roof behind it
    f.wall([L, Z], [C, Z], -1.5, EAVE, brick, PL); f.wall([C, Z], [R, Z], 3.5, EAVE, brick, PL); f.wall([R, B], [L, B], -1.5, EAVE, brick, PL);
    for (const [x, t] of [[L, -1], [R, 1]]) { const o = { out: [t, 0, 0] }; f.face([[x, -1.5, B], [x, -1.5, W], [x, 3.5, W], [x, 3.5, B]], brick, o); f.face([[x, 3.5, B], [x, 3.5, Z], [x, EAVE, Z], [x, TOP, Z - 0.6], [x, 14.9, 2], [x, TOP, B + 0.6], [x, EAVE, B]], brick, o); }
    f.face([[L, -1.5, W], [L, -1.5, Z], [L, 3.5, Z], [L, 3.5, W]], brick, { out: [-1, 0, 0] });
    const roof = (a, ya, b, yb, x0, x1, out) => f.face([[x0, ya, a], [x1, ya, a], [x1, yb, b], [x0, yb, b]], slate, { flags: F.ROOF, out });
    roof(Z, EAVE, Z - 0.6, TOP, L, S, OUT); roof(B, EAVE, B + 0.6, TOP, L, R, [0, 0, -1]); for (const [z, t] of [[Z - 0.6, 1], [B + 0.6, -1]]) f.face([[L, TOP, z], [R, TOP, z], [R, 14.9, 2], [L, 14.9, 2]], tar, { flags: F.ROOF, out: [0, 1, t * 0.2] });
    const attic = f.at(0, Z - 0.6); quad(attic, S, R, EAVE, TOP, 0, lead); f.face([[S, EAVE, Z], [S, EAVE, Z - 0.6], [S, TOP, Z - 0.6]], lead, { out: [1, 0, 0] }); f.cap([[S, Z], [R, Z], [R, Z - 0.6], [S, Z - 0.6]], EAVE + 0.3, lead);
    for (let i = 0; i < 3; i++) for (const x of [1.45, 4.3]) pane(attic, S + i * 5.77 + x, 12.15, 0.02, 2.5, 0.85, glass, { cols: 3, proud: 0.02 });
    for (const [a, b] of [[L, S], [S, R]]) mould(f, [[a, Z], [b, Z]], [[0, EAVE - 0.35], [0.12, EAVE - 0.3], [0.15, EAVE], [0.45, EAVE + 0.12], [0.45, EAVE + 0.3], [0, EAVE + 0.36]], a === L ? lead : metal);
    mould(f, [[R, B], [L, B]], [[0, EAVE - 0.1], [0.3, EAVE], [0.3, EAVE + 0.2], [0, EAVE + 0.24]], lead);
    // ---- the upper windows: two to a house under the mansard, three to a house beside it
    for (const x of [-6.7, -4.3, -1.6, 0.9]) { win(front, x, 4.72, 1.1, 1.85); win(front, x, 7.7, 1.1, 2);
      f.box(x, Z - 0.5, 1.4, 1, EAVE + 0.3, 13, lead, { ...open, sides: i => i === 2 ? false : null }); f.at(x, Z - 0.6, 90).gable(0, 0, 1.2, 1.5, 13, 0.42, slate, { ov: 0.16, ends: lead }); pane(front, x, 11.7, 0, 0.82, 1.1, glass, { rows: 2, proud: 0.03 }); }
    for (let i = 0; i < 3; i++) for (const x of [0.97, 2.82, 4.72]) { win(front, S + i * 5.77 + x, 5, 0.92, 1.8); win(front, S + i * 5.77 + x, 8, 0.92, 2); }
    for (const x of [-3.35, S - 0.2, S + 5.77, S + 11.54]) quad(n, x - 0.05, x + 0.05, 4.7, EAVE, Z + 0.09, lead);
    // ---- the old painted shop front: an arched porch with blue doors, a shop window
    const o = f.at(0, 9.3); pierced(o, -8.1, C, -1, 4.3, 0, old, [{ x: -6.1, w: 3.5, sill: 0.1, spring: 1.75 }, { x: -1.6, w: 3.8, sill: 0.3, spring: 2.5, rise: 0, depth: 0.12 }], { depth: 0.58 }); f.face([[-8.1, -1, Z], [-8.1, -1, 9.3], [-8.1, 4.3, 9.3], [-8.1, 4.3, Z]], old, { out: [-1, 0, 0] });
    quad(f, -7.9, -4.3, 0.1, 3.6, Z + 0.02, old, F.PLAIN); f.face([[-7.9, 0.1, Z], [-4.3, 0.1, Z], [-4.3, 0.1, 9.3], [-7.9, 0.1, 9.3]], granite, { out: [0, 1, 0] }); quad(f, -7.5, -6.4, 0.1, 2.35, Z + 0.04, blue); quad(f, -5.6, -4.7, 0.1, 2.35, Z + 0.04, blue);
    pane(o, -1.6, 0.3, -0.13, 3.8, 2.2, glass, { cols: 2, proud: 0.01 }); mould(o, [[-8.1, 0], [C, 0]], [[0.05, 4.1], [0.25, 4.22], [0.25, 4.42], [0, 4.46]], old); f.face([[-8.1, 4.46, 9.3], [C, 4.46, 9.3], [C, 4.6, Z], [-8.1, 4.6, Z]], old, { flags: F.TRIM, out: [0, 1, 0] }); quad(n, -3.6, 0.4, 2.75, 3.5, 9.33, pale); f.at(-7, 9.3).steps(0.9, 0, 3.5, 1, granite, { rise: 0.1, run: 0.4 });
    // ---- the new front: a long metal fascia over a deep porch lined with wood
    f.box((C + Q) / 2, (W + 10) / 2, Q - C, 10 - W, 3.5, 4.75, metal, { ...PL, under: false, sides: i => i === 2 ? false : null }); f.cap([[C, 10], [Q, 10], [Q, W], [C, W]], 3.5, wood, { up: false, flags: F.PLAIN }); slab(n, C, Q, 4.6, 4.8, 10, 0.08, dark);
    f.box((C + Q) / 2, (W + 10) / 2, Q - C, 10 - W, -1.5, floor, paving, PL); slab(f, 3.6, 18, -1, 0.72, 9.7, 0.34, granite); f.box(1.2, 8.85, 0.25, 2.3, floor, 3.5, wood, open); f.box(Q - 0.2, 8.85, 0.4, 2.3, floor, 3.5, wood, open); slab(f, Q - 0.42, Q, -1, 3.5, 9.95, 0.07, metal);
    const e = f.at(0, W); quad(e, C, Q, floor, 3.5, 0, dark, F.PLAIN); pane(e, 4.05, floor, 0.02, 5.4, 3, warm, { cols: 4, proud: 0 }); pane(e, 10.4, 1.3, 0.02, 2.2, 1.9, warm, { cols: 2, proud: 0 }); pane(e, 17.3, floor, 0.02, 1.5, 2.9, warm, { proud: 0 }); pane(e, 18.65, floor, 0.02, 1, 2.9, glass, { rows: 1, proud: 0 });
    slab(f, 1.6, 3.4, 0.2, 1.3, 9.95, 0.05, frost); for (const x of [4, 6.75, 9.5, 12.25, 15, 17.8]) n.box(x, 10.06, 0.07, 0.12, 0.1, 3.6, dark, open);

    // ---- behind: the brick block with its flat roof, the glass stair, the brick tower (its height is not seen whole)
    k.home(140, 26); const r = f.at(0, B, 180); // from here on +x is east, +z the garden; r stands on the back wall
    r.box(17.3, 2.95, 7.4, 5.9, -1.8, 10.4, brick, { ...PL, roof: tar }); r.near.band(rect(17.3, 2.95, 7.4, 5.9), 10.2, 0.24, 0.12, lead); const u = r.at(0, 5.9); for (const [x, y, h] of [[15.3, 7.7, 1.8], [15.3, 4.6, 1.8], [18.9, 7.7, 1.8], [18.9, 4.6, 1.8], [18.9, 1.5, 1.6]]) win(u, x, y, 1.05, h, pale);
    r.box(17.4, 3.6, 0.9, 0.7, 10.4, 11.5, brick, PL); r.near.box(17.4, 3.6, 1.1, 0.9, 11.6, 11.7, pale, PL);
    r.box(12.5, 2.95, 2.4, 5.9, -1.8, 7.6, metal, PL); pane(u, 12.5, 1.9, 0.02, 2, 4.5, glass, { rows: 6, proud: 0 }); pane(u, 12.5, -0.3, 0.02, 1.7, 2.1, glass, { cols: 2, proud: 0 }); r.box(9.8, 2.95, 3, 5.9, -1.8, 14.9, brick, { ...PL, roof: tar });
    // the bay windows and sashes over the glass wing
    for (const x of [-12.6, -8.2, -3.8]) { const P = [[x - 1.3, 0], [x - 0.75, 0.8], [x + 0.75, 0.8], [x + 1.3, 0]]; r.prism(P, 4.8, 10.6, taupe, { ...PL, roof: lead, sides: i => i === 3 ? false : null });
      for (const y of [7.45, 10.4]) mould(r.near, P, [[0, y], [0.14, y + 0.08], [0.14, y + 0.24], [0, y + 0.3]], taupe, { ends: false });
      for (const y of [5.4, 8.2]) { pane(r.at(x, 0.8), -0.36, y, 0, 0.56, 1.8, bayGlass, { rows: 2 }); pane(r.at(x, 0.8), 0.36, y, 0, 0.56, 1.8, bayGlass, { rows: 2 }); for (const t of [-1, 1]) pane(r.at(x + t * 1.025, 0.4, t * 55.5), 0, y, 0, 0.62, 1.8, bayGlass, { rows: 2 }); } }
    for (const x of [-18.4, -17, -10.4]) { win(r, x, 5.4, 0.85, 1.8, pale); win(r, x, 8.2, 0.85, 1.8, pale); }
    // the glass wing: a dark roof with a metal edge and a wooden underside, in an L round the terrace
    const A = -20.3, K = -13.4, J = 8.3, G = 5.95, H = 9.45, plan = [[A, H], [K, H], [K, G], [J, G], [J, 0], [A, 0]]; r.prism(plan, 3.9, 4.8, metal, { ...PL, roof: tar, under: false }); r.cap(plan, 3.9, wood, { up: false, flags: F.PLAIN });
    const w0 = r.at(0, G - 0.9), w1 = r.at(K - 0.9, 0, 90); slab(w0, K - 0.9, J, -1.5, floor, -0.2, 0.2, granite); pane(w0, (K - 0.9 + J) / 2, floor, 0, J - K + 0.9, 3.55, glass, { cols: 20, proud: 0 }); pane(w1, -(G - 0.9 + H - 0.3) / 2, floor, 0, H + 0.6 - G, 3.55, glass, { cols: 4, proud: 0 }); quad(w1, -H + 0.3, -G + 0.9, -1.5, floor, 0, granite);
    r.wall([A, 0], [A, H - 0.3], -1.8, 3.9, brick, PL); r.wall([A, H - 0.3], [K - 0.9, H - 0.3], -1.8, 3.9, brick, PL);
    // the terrace on two levels, wooden seats and steps between them, the brick wall to the club's garden
    const V = -8, M = 11, lo = -0.3; r.box((K - 0.9 + V) / 2, (G - 0.9 + M) / 2, V - K + 0.9, M - G + 0.9, -1.8, floor, paving, PL); r.box((V + 13.7) / 2, (G - 0.9 + M) / 2, 13.7 - V, M - G + 0.9, -1.8, lo, paving, PL);
    r.at(V, M - 1.1, 90, lo).steps(0, 0, 1.7, 4, granite, { rise: 0.1625 }); r.box(V + 0.9, 7, 1.8, 4, lo, lo + 0.33, wood, PL); r.box(V + 0.45, 7, 0.9, 4, lo, lo + 0.65, wood, PL);
    r.box((K - 0.9 + V) / 2, M + 0.15, V - K + 1.3, 0.4, -2.2, 1.9, brick, { ...PL, roof: granite }); r.box((V + 13.7) / 2 + 0.2, M + 0.15, 13.7 - V - 0.4, 0.4, -2.2, 0.6, brick, { ...PL, roof: granite }); rail(r.near, [V + 0.5, 0.6, M + 0.15], [13.6, 0.6, M + 0.15], dark, { h: 0.95, n: 11 });
    quad(r.at(0, M + 0.17).near, V + 0.5, 13.6, 0.75, 1.4, 0, lead); quad(r.at(0, M + 0.13, 180).near, -13.6, -V - 0.5, 0.75, 1.4, 0, lead);
  }
}
