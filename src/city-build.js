// Puts the city together out of the survey and the landmark modules: what every building is made of, which streets and gateways
// there are, what the landmarks replace. Several threads do it at the same time (city-worker.js) while the page gets everything
// else ready; the landmark lab uses the same steps on the page. Plain arithmetic on typed arrays: no three.js in here, nor in
// anything it imports.
import { deckTops } from './bridges.js';
import { buildWalls, chunkBuffers, decodeCity, join, modelRange, outlines, Parts } from './city-mesh.js';
import { packRings } from './city-rings.js';
import { heights } from './heights.js';
import { landmarkKit } from './landmark-kit.js';
import { decodeGrid, readTpk } from './loader.js';
import { PASSAGES } from './passages.js';
import { indexBuffers, nearJobs, solidBuild } from './solid-index.js';
import { ROW, styles } from './style-table.js';
import { hashOf } from './util.js';
import { styleOf } from './yale-styles.js';

// data: world.json; heightAt(x, z): the land; marks: the landmark modules (src/landmarks/), all of them, whoever builds them
export function cityBuilder({ data, heightAt, marks }) {
  const looks = Object.assign({}, ...marks.map(m => m.styles)), wears = b => looks[b.id] ?? looks[data.buildings[b.as]?.id], backs = data.buildings.flatMap((b, i) => wears(b)?.[1]?.back ? [i] : []);
  const n = data.buildings.length, all = n + backs.length, F = () => new Float32Array(all), B = () => new Uint8Array(all), byId = new Map(data.buildings.map((b, i) => [b.id, i]));
  const kitFor = parts => landmarkKit({ parts, ground: heightAt, find: id => ({ ...data.buildings[byId.get(id)], rings: parts.rings?.get(byId.get(id)) ?? [] }) });
  return {
    kitFor, rows: all, // rows: how many of the style table the measured buildings take
    // a style for every measured building: its row in the style table is its number. A strip along another building (as) wears that one's.
    // back: { changes } in a landmark's look for a building: what those of its walls wear that face no street. It stands behind all the buildings, as if it were one more
    dress() {
      const S = { row: new Uint16Array(all), sp: F(), ww: F(), hw: F(), eave: F(), parapet: F(), crenel: B(), street: B(), door: B(), back: new Uint16Array(n) }, top = styles.n; styles.n = 0;
      const put = (i, id, s) => {
        const w = s.win; S.row[i] = styles.add(s, hashOf(id + 'n')); S.sp[i] = Math.max(w.sp, w.w + 0.3); S.ww[i] = w.w; S.hw[i] = ['none', 'ribbon', 'curtain_wall'].includes(w.type) ? 0 : w.w / 2 + ({ tudor: 0.3, shutter: 0.48 }[w.type] ?? 0.17); S.eave[i] = s.eave; S.parapet[i] = s.parapet;
        S.crenel[i] = s.crenel ? 1 : 0; S.street[i] = s.ground === 'glass' ? 3 : s.ground ? 2 : 0; S.door[i] = s.door;
      };
      data.buildings.forEach((b, i) => { const p = data.buildings[b.as] ?? b; put(i, p.id, styleOf(p, wears(b))); });
      backs.forEach((i, j) => { const b = data.buildings[i], [p, o] = wears(b); S.back[i] = n + j; put(n + j, b.id, styleOf(b, [p, { ...o, ...o.back, win: { ...o.win, ...o.back.win } }])); });
      styles.n = Math.max(top, all); return S;
    },
    // the measured buildings but for what landmarks take the place of. D, O: decodeCity, outlines (city-mesh.js); range, early: buildWalls
    walls(D, O, style, range, early) {
      const roads = []; for (const [i] of data.lanes) { const r = data.roads[i]; for (let k = 2; k + 3 < r.length; k += 2) roads.push([r[k] / 10, r[k + 1] / 10, r[k + 2] / 10, r[k + 3] / 10, r[0] / 2]); }
      const gates = [...data.gates.map(g => g.map((v, i) => i ? v / 10 : v)), ...PASSAGES].map(g => [g[0], Array.from({ length: (g.length - 1) / 2 }, (_, i) => [g[1 + i * 2], g[2 + i * 2]])]);
      const skip = B(); for (const m of marks) for (const id of [...m.replaces ?? [], ...m.gone ?? [], ...Object.keys(m.styles ?? {})]) if (!byId.has(id)) console.warn(`landmark ${m.name}: no building ${id}`); else if (m.replaces?.includes(id)) skip[byId.get(id)] = 1;
      return buildWalls(D, O, { ground: heightAt, base: Float32Array.from(data.buildings, b => b.g), style, roads, gates, skip, cuts: marks.flatMap(m => m.cuts ?? []), range }, early);
    },
    // some of the landmarks, modelled by hand on top of or in place of the measured buildings, in the same kind of parts.
    // rings: the measured outlines (outlines().rings); a module that reads them (k.find) says so: export const measured = true
    landmarks(list, rings = null) {
      const parts = new Parts(), kit = kitFor({ mass: parts.mass, small: parts.small, rings }), errors = [];
      for (const m of list) try { m.build(kit); kit.close(); } catch (e) { errors.push(`landmark failed: ${m.name}: ${e.stack ?? e}`); }
      return { parts: parts.settle(), paves: kit.paves, lights: kit.lights, murals: kit.murals, errors };
    },
  };
}

// What lies so low over the ground that grass would grow through it: steps, plinths, terraces. -> triangles as seen from above, [ax, az, bx, bz, cx, cz ...], all wound one way
const GRASS = 1.15; // metres: about as high as a blade reaches
export function lowFaces(parts, heightAt) {
  const out = [];
  for (const { P, N, I, m } of parts.map.values()) for (let i = 0; i < m; i += 3) {
    const a = I[i], b = I[i + 1], c = I[i + 2]; if (N[a * 4 + 1] < 76) continue; // (0.6 of 127: faces up)
    const over = v => P[v * 3 + 1] - heightAt(P[v * 3], P[v * 3 + 2]), da = over(a), db = over(b), dc = over(c);
    if (Math.max(da, db, dc) > -0.02 && Math.min(da, db, dc) < GRASS) out.push(P[a * 3], P[a * 3 + 2], P[b * 3], P[b * 3 + 2], P[c * 3], P[c * 3 + 2]);
  }
  return new Float32Array(out);
}

// ---- the threads
// Who does what when there are 1, 2, 3 or 4 of them: shares [i, of] of the measured buildings' walls and of the landmarks. The first is the lead: it also finds
// the outlines and the gateways, joins what all of them made into the meshes that are drawn, and builds the collision index.
const PLANS = [
  [{ walls: [0, 1], marks: [0, 1] }],
  [{ walls: [0, 1] }, { marks: [0, 1] }],
  [{ walls: [0, 1] }, { marks: [0, 2] }, { marks: [1, 2] }],
  [{ walls: [0, 2] }, { walls: [1, 2] }, { marks: [0, 2] }, { marks: [1, 2] }],
];
export const MOST = PLANS.length;

// The program of one thread. port: where it hears from the page and answers (a worker's own scope, or a stand-in: city-threads.js); all: the landmark modules.
// The page sends { start: { id, of, near, ports } } (ports: to the lead; the lead has one to each of the others) and the survey's files as they land, { file, bytes }.
// It gets, each as soon as it is there:
//   { outlines }     every building's outline (packRings)
//   { passages }     the ways through buildings: [{ o, w, line, g, top }]
//   { extras }       from every thread once: { paves, lights, murals, low, errors } of its landmarks
//   { meshes }       what is drawn: { chunks, styles: [[first row, numbers]...], times }
//   { near }         the collision index of what stands round the start, { D, src } (solid-index.js nearJobs)
//   { whole }        the whole collision index       { failed }   what went wrong
export function cityThread(port, all) {
  const have = {}, want = {}, file = k => k in have ? Promise.resolve(have[k]) : new Promise(r => { want[k] = r; });
  port.onmessage = ({ data: m }) => {
    if (m.file) { have[m.file] = m.bytes; want[m.file]?.(m.bytes); }
    else if (m.start) run(m.start, file, port, all).catch(e => port.postMessage({ failed: String(e?.stack ?? e) }));
  };
}
async function run({ id, of, near, ports = [] }, file, port, all) {
  const say = (m, move = []) => port.postMessage(m, move), plan = PLANS[of - 1][id], lead = id === 0, began = performance.timeOrigin, times = [[`${id} starts`, began + performance.now()]], lap = n => times.push([`${id} ${n}`, began + performance.now()]); // (for the time line: performance.getEntriesByType('measure'))
  const others = lead ? Promise.all(ports.map(p => new Promise(r => { p.onmessage = e => r(e.data); }))) : null; // (from the start: what comes early must be heard)
  const [world, inner, outer] = await Promise.all(['world', 'inner', 'outer'].map(file)); lap('files');
  const data = JSON.parse(new TextDecoder().decode(world)), land = heights({ inner: decodeGrid(inner), outer: decodeGrid(outer) }), C = cityBuilder({ data, heightAt: land.heightAt, marks: all }), n = C.rows;
  const who = PLANS[of - 1].flatMap((p, i) => i && !p.marks ? [] : [i]), share = Math.floor((styles.cap - n) / who.length), first = n + share * who.indexOf(id), packs = [], rows = []; // first: where its own rows of the style table begin, behind those of the measured buildings; who: the threads that build landmarks
  const free = all.filter(m => !m.measured), mine = lead ? all.filter(m => m.measured || plan.marks) : plan.marks ? free.filter((m, i) => i % plan.marks[1] === plan.marks[0]) : [];
  const make = rings => {
    if (!mine.length) return say({ extras: { paves: [], lights: [], murals: [], low: new Float32Array(0), errors: [] } });
    styles.n = first; const { parts, ...rest } = C.landmarks(mine, rings), low = lowFaces(parts, land.heightAt); if (styles.n > first + share) rest.errors.push(`thread ${id} needs ${styles.n - first} rows of the style table, its share is ${share}`); rows.push([first, styles.data.slice(first * ROW, styles.n * ROW)]); packs.push(...parts.pack()); lap('landmarks');
    say({ extras: { ...rest, low } }, [low.buffer]);
  };
  if (plan.walls) {
    const D = decodeCity(readTpk(await file('city')), all), O = outlines(D); lap('outlines');
    if (lead) { // (without the outlines of what never was a building: a module's export const gone = [building...])
      const rings = new Map(O.rings); for (const id of all.flatMap(m => m.gone ?? [])) rings.delete(data.buildings.findIndex(b => b.id === id));
      const r = packRings(rings); say({ outlines: r }, [r.own.buffer, r.start.buffer, r.xz.buffer]);
    }
    if (!lead || of > 1) make(O.rings);
    const style = C.dress(); if (lead) rows.push([0, styles.data.slice(0, n * ROW)]);
    packs.unshift(...C.walls(D, O, style, modelRange(D, ...plan.walls), lead ? passages => { say({ passages }); lap('gateways'); } : null).parts.pack()); lap('walls');
    if (lead && of === 1) make(O.rings);
  } else make(null);
  if (!lead) { ports[0].postMessage({ id, packs, rows, times }, [...chunkBuffers(packs), ...rows.map(r => r[1].buffer)]); return; }

  const got = (await others).sort((a, b) => a.id - b.id); lap('others'); for (const g of got) rows.push(...g.rows);
  const chunks = join([packs, ...got.map(g => g.packs)]); lap('joined');
  const deck = deckTops(land.heightAt), jobs = [...chunks.map(c => ({ P: c.P.slice(), I: c.I.slice(), M: null, box: c.box })), { P: deck.P, I: deck.I, M: null }]; // (the page gets the arrays themselves)
  say({ meshes: { chunks, styles: rows, times: [times, ...got.map(g => g.times)] } }, [...chunkBuffers(chunks), ...rows.map(r => r[1].buffer)]);
  const N = nearJobs(jobs, near), D = solidBuild(N.jobs); say({ near: { D, src: N.src } }, indexBuffers(D));
  const whole = solidBuild(jobs); say({ whole }, indexBuffers(whole));
}
