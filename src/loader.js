// Fetches and unpacks the world (data/pack/, written by tools/pack_*.py): gzip files, unpacked here with
// DecompressionStream, so they travel compressed from any static host. Every file starts downloading at once.
//   world.json    what each building is, streets, crosswalks, lawns, courts     city.tpk     measured building shapes (city.js)
//   dtm, dtm_outer  ground heights (terrain.js)      paving.tpk   streets, walks and kerb lines (ground.js)
//   trees.tpk     every tree and bush (planting.js)  props.tpk    benches, lamps, signs, crosswalks (props.js)
//   outer.tpk     the country round the city (world-edge.js)
// (Not among them: the murals in full, data/murals/, which murals.js fetches when you come near their walls.)
// onProgress(fraction 0..1) follows the bytes. performance marks and measures are prefixed 'data:'.

export const V = globalThis.__dataV ? `?v=${globalThis.__dataV}` : ''; // the deployed page sets this (tools/build.mjs), so data files can be cached forever
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mark = (n, start) => { try { start ? performance.measure(n, start) : performance.mark(n); } catch {} };

// fetch with retries (a dropped connection is retried rather than silently skipped); streams bytes to onBytes
export async function fetchBytes(url, onBytes, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) return null;
      const reader = r.body.getReader(), parts = [];
      let n = 0, first = true, gz = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (first) { gz = value[0] === 0x1f && value[1] === 0x8b; first = false; } // a host may already have decoded it
        parts.push(value); n += value.length; onBytes?.(value.length);
      }
      const blob = new Blob(parts);
      return gz ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : await blob.arrayBuffer();
    } catch (e) { if (i === tries - 1) { console.warn('failed to load', url, e); return null; } await sleep(300 * (i + 1)); }
  }
  return null;
}

// .tpk container: 'TPK1' | u32 header length | JSON {meta, arrays} | 8-aligned typed arrays (optionally byte-shuffled)
const TYPED = { i8: Int8Array, u8: Uint8Array, i16: Int16Array, u16: Uint16Array, i32: Int32Array, u32: Uint32Array, f32: Float32Array, f64: Float64Array };
export function readTpk(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf);
  if (String.fromCharCode(...u8.subarray(0, 4)) !== 'TPK1') throw new Error('not a TPK1 pack');
  const hl = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + hl))), base = 8 + hl, A = {};
  for (const a of head.arrays) {
    const T = TYPED[a.type], sz = T.BYTES_PER_ELEMENT, src = u8.subarray(base + a.off, base + a.off + a.n * sz);
    if (a.shuffle) { // byte planes back to interleaved little-endian elements
      const out = new Uint8Array(a.n * sz);
      for (let b = 0; b < sz; b++) { const p = src.subarray(b * a.n, (b + 1) * a.n); for (let i = 0, o = b; i < a.n; i++, o += sz) out[o] = p[i]; }
      A[a.name] = new T(out.buffer);
    } else A[a.name] = new T(buf.slice(base + a.off, base + a.off + a.n * sz));
  }
  return { meta: head.meta, A };
}

// ground grid: integer cm, MED (LOCO-I) predictor, int8 residuals with int32 escapes -> absolute float32 metres
export function decodeGrid(buf) {
  const { meta, A: { r, esc, split } } = readTpk(buf), { nx, nz } = meta, N = nx * nz, Q = new Int32Array(N), F = new Float32Array(N);
  let e = 0;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    let p;
    if (j === 0) p = i === 0 ? 0 : Q[k - 1];
    else if (i === 0) p = Q[k - nx];
    else {
      const a = Q[k - 1], b = Q[k - nx], c = Q[k - nx - 1], mx = a > b ? a : b, mn = a > b ? b : a;
      p = c >= mx ? mn : c <= mn ? mx : a + b - c;
    }
    const v = r[k] === -128 ? esc[e++] : r[k];
    Q[k] = p + v; F[k] = Q[k] * meta.cm / 100;
  }
  return { meta, F, split };
}

const text = b => JSON.parse(new TextDecoder().decode(b));
const FILES = { world: ['world.json.gz', text], inner: ['dtm.tpk.gz', decodeGrid], outer: ['dtm_outer.tpk.gz', decodeGrid], trees: ['trees.tpk.gz', readTpk],
  city: ['city.tpk.gz', readTpk], paving: ['paving.tpk.gz', readTpk], props: ['props.tpk.gz', readTpk], edge: ['outer.tpk.gz', readTpk] };

// Every file on its way at once -> { name: promise of its bytes, unzipped }
export function fetchWorld({ base = 'data/pack/', onProgress } = {}) {
  let got = 0, total = 0; const tick = n => { got += n; if (total) onProgress?.(Math.min(1, got / total)); }, out = {};
  mark('data:fetch-start');
  for (const [k, [f]] of Object.entries(FILES)) out[k] = fetchBytes(base + f + V, tick).then(b => { if (!b) throw new Error(`could not load ${f}`); return b; });
  fetch(base + 'manifest.json' + V, { cache: V ? 'default' : 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null).then(man => { if (man) { total = Object.values(FILES).reduce((s, [f]) => s + (man.files[f]?.bytes ?? 0), 0); tick(0); } });
  Promise.all(Object.values(out)).then(() => mark('data:fetch', 'data:fetch-start'), () => {});
  return out;
}
// -> { name: what is in it }, each unpacked as it lands; those named in `but` are left to somebody else
export async function unpack(files, but = []) {
  const out = {};
  await Promise.all(Object.keys(files).filter(k => !but.includes(k)).map(async k => { const b = await files[k], t = performance.now(); out[k] = FILES[k][1](b); performance.measure('data:decode ' + k, { start: t, end: performance.now() }); }));
  return out;
}
