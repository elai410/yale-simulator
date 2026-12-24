// Center Church on the Green, over the old burying ground (Ithiel Town, 1812-14, after St Martin-in-the-Fields):
// red brick, a white portico, a steeple in stages to 57 m. Its plan and heights are off the measured drawings of the Historic American
// Buildings Survey (CONN-109), set on the laser scan's footprint.
import { ngon, offset, rect } from '../landmark-kit.js';

export const name = 'Center Church on the Green', replaces = ['w49989187'];
const PL = { plain: true }, NT = { plain: true, top: false }, TRIM = 16;

// ---- joinery, also used by united-church.js. n: a frame's near part
export const block = (f, ring, y0, y1, s) => { f.prism(ring, y0, y1, s, PL); f.cap(ring, y0, s, { flags: 4, up: false }); }, slab = (f, x, z, w, d, y0, y1, s) => block(f, rect(x, z, w, d), y0, y1, s); // blocks you can also see from below
export const roundel = (f, x, y, z, r, s, m = 0.2) => { const c = q => ngon(0, 0, q, 24).map(([a, b]) => [x + a, y + b, z + (q > r ? 0.1 : 0.16)]); f.face(c(r + m), s, { flags: TRIM, out: [0, 0, 1] }); f.face(c(r), s, { flags: 512, out: [0, 0, 1], uv: ngon(0, 0, r, 24).map(([a, b]) => [-a, b + r, 2 * r, 2 * r]) }); }; // a round window in small panes
// glazing bars like the lines of a globe, over a round window r in half
export const globe = (n, y, z, s, r = 0.88, w = 0.022) => {
  for (const t of [-0.8, -0.42, 0, 0.42, 0.8]) for (let i = 0; i < 6; i++) { const p = (i, o) => { const a = (i / 6 - 0.5) * Math.PI; return [Math.cos(a) * t * r + o, y + Math.sin(a) * r, z]; }; n.face([p(i, -w), p(i, w), p(i + 1, w), p(i + 1, -w)], s, { out: [0, 0, 1] }); }
  for (const t of [-0.66, -0.33, 0, 0.33, 0.66]) { const c = Math.sqrt(1 - t * t) * r; n.face([[-c, y + t * r - w, z], [c, y + t * r - w, z], [c, y + t * r + w, z], [-c, y + t * r + w, z]], s, { out: [0, 0, 1] }); }
};
export const urn = (n, x, z, y, h, s) => n.lathe(x, z, [[0.2, 0], [0.2, 0.1], [0.08, 0.2], [0.31, 0.5], [0.29, 0.62], [0.12, 0.72], [0.15, 0.8], [0, 1]].map(([r, t]) => [r * h, y + t * h]), s, { n: 7, flags: TRIM });
export const stair = (f, w, z0, z1, y, k, s, rise = 0.16, run = 0.32) => { for (let i = k; i >= 0; i--) f.box(0, (z0 + z1 + i * run) / 2, w + 2 * i * run, z1 - z0 + i * run, -1.5, y - i * rise, s, { ...PL, sides: j => j === 2 ? false : null }); }; // a platform with steps on three sides
const pilaster = (f, x, z, w, y0, y1, s, d = 0.22) => { f.box(x, z + d / 2, w, d, y0, y1, s, NT); for (const [a, b] of [[y0, y0 + 0.3], [y1 - 0.28, y1]]) f.near.box(x, z + d / 2 + 0.06, w + 0.2, d + 0.12, a, b, s, PL); };
// A pediment facing +z over (x, y): the field at z, raking cornices standing d proud. a: half its width, q: its rise, t: how thick they are
export function pediment(f, x, z, y, a, q, t, d, s, field = s) {
  const v = t * Math.hypot(a, q) / a; f.face([[x - a, y, z], [x + a, y, z], [x, y + q, z]], field, { out: [0, 0, 1] });
  for (const e of [-1, 1]) for (const [k, h, o] of [[0, v, d], [v, v * 1.55, d * 0.5]]) { // the cornice, and a moulding under it
    const g = o < d ? f.near : f, X = h => x + e * (a - h * a / q), P = [[X(k), y], [x, y + q - k], [x, y + q - h], [X(h), y]];
    g.face(P.map(p => [...p, z + o]), s, { out: [0, 0, 1], flags: TRIM }); g.face([[X(h), y, z], [X(h), y, z + o], [x, y + q - h, z + o], [x, y + q - h, z]], s, { out: [-e * q, -a, 0], flags: TRIM });
  }
}

export function build(k) {
  const none = { type: 'none' }, white = { wall: '#ece9e1', trim: '#f0ede5', roof: '#e3dfd5', roofMat: 'flat', mat: 'plain', win: none, base: null, cornice: null, glass: '#4a5361', doorCol: '#d9d0be' }, win = type => ({ win: { type, w: 1.5, h: 2.9, sp: 4, sill: 1 } });
  const W = k.style('georgian', white), sash = k.style('georgian', { ...white, ...win('sash') }), louvre = k.style('georgian', { ...white, ...win('louvre'), doorCol: '#6d7770' }), door = k.style('georgian', { ...white, ...win('door') });
  const dial = k.style('georgian', { ...white, wall: '#e6e4e2', ...win('clock'), glass: '#e6e4e2', doorCol: '#38383d' }), shade = k.style('georgian', { ...white, wall: '#dcd7cc', trim: '#d5cfc3' }), gold = k.style('georgian', { ...white, wall: '#c9b166', trim: '#c9b166' }), pane = k.style('georgian', { ...white, ...win('punched') }), blind = k.style('georgian', { ...white, ...win('louvre'), doorCol: '#dedad0' }), brown = k.style('brownstone', { wall: '#7d6056', trim: '#866a5f', roof: '#7a5d53', win: none, base: null, cornice: null });
  const brick = k.style('georgian', { wall: '#9a5e4a', win: none, base: null, cornice: null, roof: '#666a75', roofMat: 'slate' }), stone = k.style('limestone', { wall: '#b7a892', trim: '#bfb19b', roof: '#b9ab96', win: none, base: null, cornice: null });
  const X8 = ngon(0, 0, 1 / Math.cos(Math.PI / 8), 8), oct = (r, z) => X8.map(([a, b]) => [a * r, z + b * r]); // an octagon by its half width

  // ==== Center Church
  k.home(68, 290);
  {
    const f = k.at(68.77, 290.31, 61.35, -3.8), n = f.near, H = 10.85, Z0 = -15.4, Z1 = 12, mid = (Z0 + Z1) / 2, L = Z1 - Z0; // +z looks across Temple Street
    f.box(0, mid, 2 * H + 0.3, L + 0.3, -1.5, 1, stone, PL);
    for (const e of [-1, 1]) { // the long sides: six bays, each under a blind arch
      const g = f.at(0, 0, e * 90), at = z => -e * z, wall = (z0, z1, d, y1, o) => { const [a, b] = [at(z0), at(z1)].sort((p, q) => p - q); return [[a, H - d], [b, H - d], 1, y1, brick, o]; };
      g.wall(...wall(Z0, Z1, 0.25, 11.6, PL)); g.near.arches(...wall(-14.38, 11.18, 0, 11.6, { n: 6, w: 2.9, spring: 7.1, depth: 0.25, back: false })); g.near.wall(...wall(Z0, -14.38, 0, 11.6, PL)); g.near.wall(...wall(11.18, Z1, 0, 11.6, PL));
      for (let i = 0; i < 7; i++) g.near.box(at(11.18 - i * 4.26), H + 0.02, i % 6 ? 1.4 : 1.02, 0.14, 7.9, 8.1, brown, PL);
      for (let i = 0; i < 6; i++) { const x = at(9.05 - i * 4.26); g.near.box(x, H + 0.02, 0.24, 0.16, 9.5, 9.92, brown, PL); g.open(x, 6.1, H - 0.25, 1.5, 2.9, sash, { rise: 0.75, m: 0.15, proud: 0.12 }); g.open(x, 1.95, H - 0.25, 1.5, 2.35, sash, { rise: 0.22, m: 0.13, proud: 0.12 }); }
    }
    for (const [turn, z] of [[0, Z1], [180, -Z0]]) { // front and back
      const g = f.at(0, 0, turn), c = turn ? 3.3 : 3.5; g.wall([-H, z - 0.25], [H, z - 0.25], 1, 11.6, brick, PL);
      const m = g.near; m.arches([-3.6, z], [3.6, z], 1, 11.6, brick, { n: 1, w: c, spring: turn ? 6.1 : 7.05, depth: 0.25, back: false }); for (const e of [-1, 1]) { const q = [e * 3.6, e * 7.9].sort((a, b) => a - b), r = [e * 7.9, e * H].sort((a, b) => a - b); m.arches([q[0], z], [q[1], z], 1, 11.6, brick, { n: 1, w: 3, spring: 7.1, depth: 0.25, back: false }); m.wall([r[0], z], [r[1], z], 1, 11.6, brick, PL); }
      for (const x of [3.1, 8.45, 10.2]) for (const e of [-1, 1]) pilaster(g, e * x, z, 1.05, 1, 10.45, W);
      for (const x of [-5.75, 5.75]) g.open(x, 6, z - 0.25, 1.5, 2.9, sash, { rise: 0.75, m: 0.17, proud: 0.12 });
      for (const [y, h, o] of [[10.45, 0.45, 0.24], [10.95, 0.65, 0.16]]) g.box(0, z + o / 2, 2 * H + 0.05, o, y, y + h, W, NT); // architrave and frieze
    }

    // the back, to College Street: a Palladian window in the middle, a full pediment with a round one
    const b = f.at(0, 0, 180), z = -Z0; for (const x of [-5.75, 5.75]) b.open(x, 1.95, z - 0.25, 1.5, 2.35, sash, { rise: 0.22, m: 0.15, proud: 0.12 });
    { // two pairs of colonnettes, a shuttered arch between them, balusters and consoles below
      const m = b.near; b.box(0, z - 0.17, 3.45, 0.2, 3.5, 7.05, W, PL); b.open(0, 4.2, z - 0.07, 1.6, 3.75, blind, { rise: 0.8, m: 0.2, proud: 0.1 }); slab(b, 0, z + 0.05, 3.6, 0.42, 3.3, 3.55, W); for (let i = 0; i < 9; i++) m.box((i - 4) * 0.18, z + 0.02, 0.08, 0.08, 3.55, 4.1, W, NT); m.box(0, z + 0.04, 1.8, 0.16, 4.1, 4.2, W, PL);
      for (const e of [-1, 1]) { slab(m, e * 1.29, z + 0.05, 0.84, 0.36, 6.5, 7.05, W); m.box(e * 1.29, z + 0.05, 0.84, 0.34, 3.55, 4.2, W, PL); for (const x of [1.08, 1.5]) { m.lathe(e * x, z + 0.08, [[0.12, 4.2], [0.1, 6.5]], W, { n: 7, flags: TRIM }); slab(m, e * x, z + 0.08, 0.26, 0.34, 3.05, 3.3, W); } }
      for (let i = 0; i < 16; i++) m.box((i - 7.5) * 1.41, z + 0.17, 0.42, 0.1, 11.02, 11.24, shade, NT);
    }
    pediment(b, 0, z + 0.1, 12.25, 11.8, 6.35, 0.5, 0.85, W); roundel(b, 0, 14.4, z + 0.1, 1.15, pane, 0.4); globe(b.near, 14.4, z + 0.29, W, 1.15, 0.025); for (const [x, y] of [[0, 1.4], [0, -1.4], [1.4, 0], [-1.4, 0]]) b.near.box(x, z + 0.26, x ? 0.5 : 0.26, 0.12, 14.4 + y - (x ? 0.13 : 0.25), 14.4 + y + (x ? 0.13 : 0.25), W, PL);

    // cornice, roof, and the parapet with its urns
    const body = rect(0, mid, 2 * H, L); f.band(body, 11.55, 0.62, 0.92, W); f.near.band(body, 11.25, 0.32, 0.42, W);
    for (const e of [-1, 1]) {
      const P = (x, y, z) => [e * x, y, z]; f.face([P(0, 18.6, Z0 - 0.95), P(0, 18.6, 8.3), P(3.35, 16.79, 8.3), P(11.8, 12.23, 12.95), P(11.8, 12.23, Z0 - 0.95)], brick, { flags: 1, out: [0, 1, 0] }); f.face([P(11.8, 12.23, 12.95), P(3.35, 16.79, 8.3), P(3.35, 12.23, 12.95)], brick, { flags: 1, out: [0, 1, 1] });
      f.box(e * 10.3, -1.6, 0.36, 26.2, 12.4, 14.25, W, PL); n.box(e * 10.3, -1.6, 0.56, 26.2, 14.25, 14.42, W, PL); f.box(e * 9.4, 11.3, 1.5, 0.36, 12.4, 14.25, W, PL); f.box(e * 8.5, 13.3, 0.36, 3.7, 12.4, 14.25, W, PL); n.box(e * 8.5, 13.3, 0.56, 3.7, 14.25, 14.42, W, PL);
      for (const [x, z] of [-14.6, -10.07, -5.81, -1.57, 2.69, 6.96, 11.3].map(z => [10.3, z]).concat([[8.5, 11.3], [8.5, 15]])) { f.box(e * x, z, 0.62, 0.95, 12.4, 14.4, W, PL); urn(n, e * x, z, 14.4, 1.6, W); }
      f.box(e * 7.2, 7.6, 0.8, 0.8, 13, 16.4, brick, PL);
    }

    // the portico: four Roman Doric columns, a Doric frieze, and the pediment with its carved foliage
    stair(f, 18.6, Z1, 15.95, 1, 7, stone);
    for (const x of [-8.45, -3.28, 3.28, 8.45]) f.column(x, 15.1, 1, 10.45, 0.52, W, { order: 'tuscan', n: 16 });
    slab(f, 0, 15.1, 18.1, 1.1, 10.45, 12.25, W); for (const e of [-1, 1]) slab(f, e * 8.5, 13.3, 1.1, 2.6, 10.45, 12.25, W); f.cap(rect(0, 13.3, 17, 2.7), 11, W, { flags: 4, up: false });
    const por = [[-9.05, 11.9], [-9.05, 15.65], [9.05, 15.65], [9.05, 11.9]]; for (const [y, h, o, g] of [[11.75, 0.5, 0.85, f], [11.5, 0.26, 0.4, n], [10.92, 0.09, 0.07, n]]) g.band(por, y, h, o, W);
    pediment(f, 0, 15.7, 12.25, 9.9, 4.7, 0.5, 0.8, W, shade); for (const e of [-1, 1]) f.face([[0, 16.95, 16.5], [e * 9.9, 12.25, 16.5], [e * 9.9, 12.25, 9], [0, 16.95, 9]], brick, { flags: 1, out: [0, 1, 0] });
    for (let i = 0; i < 19; i++) { const x = (i - 9) * 0.985; n.box(x, 15.68, 0.4, 0.09, 11.03, 11.5, shade, NT); slab(n, x, 15.98, 0.42, 0.5, 11.58, 11.76, W); if (i < 18) n.face(ngon(0, 0, 0.17, 7).map(([a, b]) => [x + 0.49 + a, 11.27 + b, 15.7]), shade, { flags: TRIM, out: [0, 0, 1] }); }
    const scroll = (x, y, r, turns, from, w = 0.17) => { const N = Math.round(turns * 9), at = (i, o) => { const t = i / N, a = from + turns * 6.283 * t * (r < 0 ? -1 : 1), q = Math.abs(r) * (1 - 0.72 * t) + o * w * (1 - 0.5 * t); return [x + Math.cos(a) * q, y + Math.sin(a) * q, 15.8]; }; for (let i = 0; i < N; i++) n.face([at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1)], W, { flags: TRIM, out: [0, 0, 1] }); };
    scroll(0.1, 14.55, 0.95, 1.7, 3.6); scroll(-2.2, 13.75, -0.75, 1.5, 0.4); scroll(2.3, 13.75, 0.75, 1.5, 2.8); scroll(-4.2, 13.25, 0.5, 1.4, 2.9, 0.12); scroll(4.2, 13.25, -0.5, 1.4, 0.3, 0.12);

    // three doors with arched windows over them; the middle bay is a white tablet carved with the parish's history
    const tablet = ngon(0, 0, 1.72, 24).filter(p => p[1] >= 0); f.face([[-1.72, 5.6, Z1 - 0.13], [1.72, 5.6, Z1 - 0.13], ...tablet.sort((a, b) => b[0] - a[0]).map(([a, b]) => [a, 8.05 + b, Z1 - 0.13])], W, { out: [0, 0, 1] }); f.open(0, 5.75, Z1 - 0.13, 1.55, 2.75, sash, { rise: 0.775, m: 0.13, proud: 0.1 });
    for (const [x, w] of [[0, 3], [-5.75, 2.8], [5.75, 2.8]]) { f.box(x, Z1 + 0.02, w, 0.36, 1, 5.05, W, PL); f.box(x, Z1 + 0.12, w + 0.4, 0.7, 5.05, 5.4, W, PL); f.open(x, 1.02, Z1 + 0.2, 1.6, 3.35, door, { rise: 0.8, m: 0.3, proud: 0.1 });
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) n.box(x + e * (w / 2 - 0.24), Z1 + 0.27, 0.44, 0.16, 1.1 + i * 0.6, 1.58 + i * 0.6, W, PL); }

    // the steeple: brick to the height of the ridge, then white: clock, bells, an octagonal lantern, the spire
    const T = 11.65, sq = (w, y0, y1, s = W) => slab(f, 0, T, w, w, y0, y1, s), rim = (g, r, y, h, o) => g.band(r, y, h, o, W), S = w => rect(0, T, w, w);
    sq(6.2, 12, 21.95, brick); sq(7.5, 22.36, 22.56); rim(f, S(6.7), 21.95, 0.36, 0.42); rim(f, S(6.7), 22.31, 0.3, 0.7);
    sq(6.1, 22.62, 23.25); sq(5.6, 23.25, 25.75); sq(6.3, 25.75, 26.15); sq(5.5, 26.15, 27.5); sq(5.8, 27.5, 27.75); sq(4.2, 27.75, 32.1); sq(5.3, 32.1, 32.75); rim(f, S(5.3), 32.75, 0.35, 0.4); sq(5.2, 33.1, 33.25);
    for (const a of [0, 90, 180, 270]) {
      const s = f.at(0, T, a), m = s.near; m.arches([-3.35, 3.35], [3.35, 3.35], 12, 21.95, brick, { n: 1, w: 3.4, spring: 7.1, depth: 0.25, back: false });
      a === 180 ? s.open(0, 18.75, 3.1, 1.6, 1.6, sash, { rise: 0.8, m: 0.2, proud: 0.12 }) : s.open(0, 17.1, 3.1, 1.6, 3, sash, { rise: 0.8, m: 0.2, proud: 0.12 });
      s.face(ngon(0, 0, 1.18, 24).map(([x, y]) => [x, 24.55 + y, 2.86]), dial, { out: [0, 0, 1] }); s.open(0, 23.4, 2.8, 2.3, 2.3, dial, { m: 0, proud: 0.12 });
      for (let i = 0; i < 6; i++) { const t = i => (i - 3) * 0.33, p = (i, r) => [Math.sin(t(i)) * r, 24.55 + Math.cos(t(i)) * r]; m.face([[...p(i, 1.36), 3.2], [...p(i + 1, 1.36), 3.2], [...p(i + 1, 1.66), 3.2], [...p(i, 1.66), 3.2]], W, { flags: TRIM, out: [0, 0, 1] }); m.face([[...p(i, 1.36), 2.8], [...p(i + 1, 1.36), 2.8], [...p(i + 1, 1.36), 3.2], [...p(i, 1.36), 3.2]], W, { flags: TRIM, out: [0, -1, 0] }); m.face([[...p(i, 1.66), 2.8], [...p(i + 1, 1.66), 2.8], [...p(i + 1, 1.66), 3.2], [...p(i, 1.66), 3.2]], W, { flags: TRIM, out: [0, 1, 0] }); } // the cornice arches over the clock
      for (const e of [-1, 1]) { m.box(e * 1.75, 2.9, 0.3, 0.26, 24.2, 25.7, W, PL); s.lathe(e * 1.55, 2.32, [[0.27, 27.75], [0.24, 32.1]], W, { n: 8, flags: TRIM }); m.box(e * 1.55, 2.34, 0.66, 0.6, 27.75, 27.98, W, PL); m.box(e * 1.55, 2.34, 0.66, 0.6, 31.85, 32.1, W, PL); s.box(e * 2.32, 2.32, 0.62, 0.62, 27.75, 32.1, W, NT); }
      s.open(0, 27.95, 2.1, 1.85, 3.7, louvre, { rise: 0.925, m: 0.24, proud: 0.12 }); pediment(m, 0, 2.75, 33.1, 2, 0.75, 0.16, 0.35, W); for (const e of [-1, 1]) m.face([[0, 33.85, 3.1], [e * 2, 33.1, 3.1], [e * 2, 33.1, 2], [0, 33.85, 2]], W, { flags: TRIM, out: [0, 1, 0] });
      urn(m, 2.25, 2.25, 33.2, 1.25, W); s.open(0, 35, 1.95, 0.95, 2.2, sash, { rise: 0.475, m: 0.14, proud: 0.12 });
    }
    f.prism(oct(2.35, T), 33.25, 34.75, W, PL); f.prism(oct(1.95, T), 34.75, 39.3, W, NT); rim(f, oct(1.95, T), 38.6, 0.7, 0.16); block(f, oct(2.3, T), 39.3, 40, W); rim(f, oct(2.25, T), 39.6, 0.32, 0.36); f.prism(oct(1.9, T), 40, 41.4, W, PL); f.prism(oct(1.55, T), 41.4, 42.3, W, PL); rim(n, oct(1.9, T), 41.2, 0.2, 0.14); rim(n, oct(2.35, T), 34.6, 0.16, 0.1);
    for (let i = 0; i < 8; i++) { const v = f.at(0, T, i * 45 + 22.5); v.lathe(0, 2.13, [[0.2, 34.75], [0.18, 38.6]], W, { n: 6, flags: TRIM }); urn(v.near, 0, 1.86, 41.4, 1.15, W); }
    f.loft(oct(1.12, T), 42.3, oct(0.42, T), 52.2, W, { flags: TRIM }); f.lathe(0, T, [[0.42, 52.2], [0.62, 52.3], [0.62, 52.55], [0.4, 52.8], [0.3, 54], [0.46, 54.15], [0.42, 54.35], [0.12, 54.6]], W, { n: 8, flags: TRIM }); f.ball(0, T, 55.1, 0.26, gold, { n: 8, m: 5 }); f.cyl(0, T, 0.06, 54.5, 57.2, gold, { n: 5 }); n.box(0.25, T, 1.3, 0.05, 56.2, 56.5, gold, PL); // the banner vane
    f.light(0, 0, 14, 11, 50, 0.6);
  }
}
