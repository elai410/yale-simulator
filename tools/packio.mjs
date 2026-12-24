// The pack format on the JavaScript side (tools/packio.py writes the same): a JSON header, then typed arrays with their bytes shuffled, gzipped.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

export const ROOT = new URL('../', import.meta.url), PACK = new URL('data/pack/', ROOT), RAW = new URL('data/raw/', ROOT);
const NAME = { Int8Array: 'i8', Uint8Array: 'u8', Int16Array: 'i16', Uint16Array: 'u16', Int32Array: 'i32', Uint32Array: 'u32', Float32Array: 'f32' };

export const pack = f => { const b = gunzipSync(readFileSync(new URL(f, PACK))); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }; // a pack's bytes, unzipped
export function tpk(meta, arrays) { // arrays: { name: typed array }
  const head = [], blobs = []; let off = 0;
  for (const [name, a] of Object.entries(arrays)) {
    const w = a.BYTES_PER_ELEMENT, src = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), out = new Uint8Array(Math.ceil(a.byteLength / 8) * 8);
    for (let i = 0; i < a.length; i++) for (let b = 0; b < w; b++) out[b * a.length + i] = src[i * w + b];
    head.push({ name, type: NAME[a.constructor.name], n: a.length, off, shuffle: w > 1 }); blobs.push(out); off += out.length;
  }
  let h = JSON.stringify({ meta, arrays: head }); h += ' '.repeat((8 - (8 + Buffer.byteLength(h)) % 8) % 8); const n = Buffer.alloc(4); n.writeUInt32LE(Buffer.byteLength(h));
  return Buffer.concat([Buffer.from('TPK1'), n, Buffer.from(h), ...blobs]);
}
export function write(name, raw) {
  const z = gzipSync(raw, { level: 9 }); writeFileSync(new URL(name, PACK), z);
  const files = Object.fromEntries(readdirSync(PACK).filter(n => n.endsWith('.gz')).sort().map(n => [n, { bytes: statSync(new URL(n, PACK)).size }])); writeFileSync(new URL('manifest.json', PACK), JSON.stringify({ files }));
  console.log(`${name}: ${Math.round(raw.length / 1024)} KB -> ${Math.round(z.length / 1024)} KB`);
}
export function npy(f) { // numpy's own file, a table of doubles -> { rows, cols, A }
  const b = readFileSync(new URL(f, RAW)), n = b.readUInt16LE(8), m = b.toString('latin1', 10, 10 + n).match(/'<f8'.*False.*\((\d+), (\d+)\)/); if (!m) throw new Error(f + ': not a table of doubles');
  return { rows: +m[1], cols: +m[2], A: new Float64Array(b.buffer.slice(b.byteOffset + 10 + n, b.byteOffset + b.length)) };
}
