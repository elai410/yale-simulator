// The page's side of the threads that build the city (city-build.js). index.html starts them before anything else (window.__city); here
// they get the survey's files as those land, and what they make comes back as promises. Where there are no threads, or one of them
// fails, the same program runs on the page instead: that takes longer and changes nothing else.
import { fetchWorld } from './loader.js';
import { START } from './start.js';

// files: { world, inner, outer, city }: promises of their bytes -> { outlines, passages, extras, meshes, near, whole }: promises (city-build.js)
function cityThreads(files) {
  const { url, threads } = window.__city, out = {}, done = {}, near = { x: START.x, z: START.z, r: 80 }; for (const k of ['outlines', 'passages', 'extras', 'meshes', 'near', 'whole']) out[k] = new Promise(r => { done[k] = r; });
  const crew = of => { let extras = []; return m => { // what a crew of so many threads says
    if (m.meshes) m.meshes.murals = () => extras.flatMap(e => e.murals); // (this crew's own: they point at rows of the style table that come with these meshes)
    if (m.meshes) for (const list of m.meshes.times) list.forEach(([n, t], i) => { if (i) performance.measure('thread ' + n, { start: list[i - 1][1] - performance.timeOrigin, end: t - performance.timeOrigin }); });
    for (const k in m) if (k === 'extras') { extras.push(m.extras); if (extras.length === of) done.extras({ paves: extras.flatMap(e => e.paves), lights: extras.flatMap(e => e.lights), low: extras.map(e => e.low), errors: extras.flatMap(e => e.errors) }); } else done[k](m[k]);
    if (m.whole) for (const o of [files, done, window.__city]) for (const k in o) delete o[k]; // that was the last of it: no second copy of the files and the city stays behind
  }; };
  const give = (to, names) => { for (const k of names) files[k].then(bytes => to({ file: k, bytes }), () => {}); }; // (a file that does not come: loader.js says so)
  let off = false;
  const here = async why => {
    if (off) return; off = true; for (const w of threads) w.terminate(); console.warn('the city is built on the page:', why);
    await import(new URL(url, document.baseURI).href); const hear = crew(1), port = { postMessage: m => queueMicrotask(() => { if (m.failed) throw new Error(m.failed); hear(m); }) };
    globalThis.__cityThread(port); port.onmessage({ data: { start: { id: 0, of: 1, near } } }); give(m => port.onmessage({ data: m }), Object.keys(files));
  };
  if (!threads.length || threads.some(w => w.dead)) here('no threads'); // (dead: its script did not load)
  else {
    const hear = crew(threads.length), pairs = threads.slice(1).map(() => new MessageChannel());
    threads.forEach((w, id) => {
      w.onmessage = ({ data: m }) => { if (off) return; if (m.failed) return here(m.failed); hear(m); if (m.whole) for (const t of threads) t.terminate(); };
      w.onerror = e => { e.preventDefault(); here(e.message ?? 'a thread stopped'); };
      const ports = id ? [pairs[id - 1].port1] : pairs.map(p => p.port2); w.postMessage({ start: { id, of: threads.length, near, ports } }, ports);
      give(m => { if (!off) w.postMessage(m); }, id === 0 || threads.length === 4 && id === 1 ? Object.keys(files) : ['world', 'inner', 'outer']);
    });
  }
  return out;
}

export const LAB = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && new URLSearchParams(location.search).get('lab'); // ?lab=name: the city is built on the page, for labs/landmarks.js
export const files = fetchWorld({ onProgress: f => window.__tritonLoad?.progress(f) }); // window.__tritonLoad (index.html) is the loading bar
if (LAB) for (const w of window.__city.threads) w.terminate();
export const city = LAB ? null : cityThreads(files);
