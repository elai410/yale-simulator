// Local-only: landmark modules that can be rebuilt inside a running game. ?lab=beinecke,sterling loads those files of
// src/landmarks/ apart from the rest of the city; yale.lab('beinecke') reads its file again (or for the first time) and swaps the
// building in place, measured buildings it replaces and paving included.
// tools/shoot.mjs drives this to photograph a landmark about a second after it was edited.
import { cityBuilder, lowFaces } from '../src/city-build.js';
import { decodeCity, join, outlines, Parts } from '../src/city-mesh.js';
import { packRings } from '../src/city-rings.js';
import { addCity, removeCity, uncast } from '../src/city.js';
import { heights } from '../src/heights.js';
import { LANDMARKS } from '../src/landmarks/index.js';
import { SHAPES } from '../src/landmarks/sign-shapes.js';
import { decodeGrid, readTpk } from '../src/loader.js';
import { styles } from '../src/style-table.js';

const MOST = 320, SPARE = 40; // styles a file may use (a mural has one for each of its colours): so many rows of the style table are its own; rows kept free behind the measured buildings', which may become more
async function load(file) {
  try { const m = await import(`../src/landmarks/sign-shapes.js?v=${performance.now()}`); for (const k in SHAPES) delete SHAPES[k]; Object.assign(SHAPES, m.SHAPES); } catch (e) { console.error('sign-shapes.js', e); } // the drawings may have changed too
  try { return { ...await import(`../src/landmarks/${file}.js?v=${performance.now()}`), file, hot: true }; }
  catch (e) { return { name: file, file, hot: true, build() {}, error: /Failed to fetch/.test(e) ? `src/landmarks/${file}.js is missing or does not parse (node --check it)` : String(e.stack ?? e).split('\n').slice(0, 5).join('\n') }; }
}
// The city built here on the page, by the same steps its threads take (src/city-build.js), all landmarks in it but the named files
export function city(files, names) {
  const all = (async () => {
    const hot = await Promise.all(names.split(',').map(load)), marks = [...LANDMARKS.filter(m => !hot.some(h => h.name === m.name)), ...hot];
    const [world, inner, outer, pack] = await Promise.all(['world', 'inner', 'outer', 'city'].map(k => files[k])), land = heights({ inner: decodeGrid(inner), outer: decodeGrid(outer) }), data = JSON.parse(new TextDecoder().decode(world)), builder = () => cityBuilder({ data, heightAt: land.heightAt, marks }); // (a new one for every city: it reads the landmarks' looks only once)
    let first = null; // its landmarks' rows of the style table: the same ones every time
    const raise = () => {
      const C = builder(), D = decodeCity(readTpk(pack), marks), O = outlines(D), W = C.walls(D, O, C.dress()), top = styles.n; styles.n = first ??= top + SPARE; const { parts, ...extras } = C.landmarks(marks.filter(m => !m.hot), O.rings); styles.n = Math.max(top, styles.n);
      const drawn = new Map(O.rings); for (const id of marks.flatMap(m => m.gone ?? [])) drawn.delete(data.buildings.findIndex(b => b.id === id)); // (as in src/city-build.js: what never was a building leaves no outline)
      return { chunks: join([W.parts.pack(), parts.pack()]), rings: O.rings, drawn, passages: W.tunnels, extras: { ...extras, low: [lowFaces(parts, land.heightAt)] } };
    };
    return { marks, raise, kitFor: builder().kitFor, ...raise() };
  })(), part = f => all.then(f);
  return { all, outlines: part(c => packRings(c.drawn)), passages: part(c => c.passages), extras: part(c => c.extras), meshes: part(c => ({ chunks: c.chunks, murals: () => c.extras.murals })) };
}

// Triangles, and those that face away from their own light; numbers that are not numbers.
function audit(cs) {
  const out = { main: 0, small: 0, backwards: 0, broken: 0, box: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] };
  for (const { part, P, N, I } of cs) {
    out[part ? 'small' : 'main'] += I.length / 3;
    for (let i = 0; i < P.length; i++) { const v = P[i]; if (!Number.isFinite(v)) out.broken++; const k = i % 3; if (v < out.box[k]) out.box[k] = +v.toFixed(1); if (v > out.box[k + 3]) out.box[k + 3] = +v.toFixed(1); }
    for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [0, 1, 2].map(k => P[b + k] - P[a + k]), v = [0, 1, 2].map(k => P[c + k] - P[a + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if ([0, 1, 2].reduce((s, k) => s + n[k] * (N[I[i] * 4 + k] + N[I[i + 1] * 4 + k] + N[I[i + 2] * 4 + k]), 0) < -1e-3) out.backwards++; }
  }
  return out;
}
export async function install(yale, { scene, world, city, walls, gp, beds, relight }) {
  const { marks, raise, kitFor, ...built } = await city.all; let { rings, extras: rest } = built; // (rest: the pavings and lamps of the landmarks nobody is working on)
  const made = new Map(), rows = new Map(), paves = new Map(), lights = new Map(), drop = l => { removeCity(l); for (const list of [world.solids, world.noCast]) for (const o of l.concat(uncast(l))) { const i = list.indexOf(o); if (i >= 0) list.splice(i, 1); } };
  const add = cs => { const l = addCity(scene, cs); world.solids.push(...l); world.noCast.push(...uncast(l)); return l; }, needs = m => JSON.stringify([m?.replaces ?? [], m?.cuts ?? [], m?.styles ?? {}]);
  yale.lab = async (file, first = null) => {
    const m = first ?? await load(file), own = await import(`../src/landmarks/${file}.js`).catch(() => null); let i = marks.findIndex(q => q.file === file); if (i < 0) i = marks.indexOf(own); // (own: how the file was when the page loaded, listed among the others)
    const was = i >= 0 && marks[i].hot ? needs(marks[i]) : '', t0 = performance.now(); let error = m.error; if (i >= 0) marks[i] = m; else marks.push(m);
    if (!first && needs(m) !== was) { const c = raise(); drop(walls); walls = add(c.chunks); rings = c.rings; rest = c.extras; yale.murals.set('', rest.murals); } // other buildings to leave out: the whole city again (a second or two)
    const t1 = performance.now(), { n: end, cap } = styles, at = rows.get(file) ?? end, parts = new Parts(), kit = kitFor({ mass: parts.mass, small: parts.small, rings }); rows.set(file, at); styles.n = at; styles.cap = at + MOST;
    try { m.build(kit); kit.close(); } catch (e) { error = (styles.n === styles.cap ? `more than ${MOST} different styles; ` : '') + String(e.stack ?? e).split('\n').slice(0, 5).join('\n'); }
    styles.cap = cap; styles.n = Math.max(end, at + MOST); const ms = performance.now() - t1, cs = join([parts.settle().pack()]), stats = audit(cs);
    drop(made.get(file) ?? []); made.set(file, add(cs));
    const news = (own, all, list) => { own.set(file, list); const now = JSON.stringify(all()), same = now === own.told; own.told = now; return !same; };
    const ground = () => [...beds, ...rest.paves, ...[...paves.values()].flat()], lamps = () => [...rest.lights, ...[...lights.values()].flat()];
    if (news(paves, ground, kit.paves)) gp.repave(ground());
    yale.murals.set(file, kit.murals);
    if (news(lights, lamps, kit.lights)) relight(lamps());
    return { name: m.name, error, ms: +ms.toFixed(1), city: +(t1 - t0).toFixed(0), ...stats, frame: kit.frames[0] ?? null };
  };
  return Promise.all(marks.filter(m => m.hot).map(m => yale.lab(m.file, m)));
}
