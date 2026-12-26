// The page's side of the thread that paints the ground (paint-worker.js). Where there is none (an old browser), or it fails, the same paint is
// made on the page, a piece at a time: that costs those frames some milliseconds and changes nothing else.
import { paintPiece } from './ground-paint.js';
import { muralShape } from './mural-shape.js';

// ask(piece) -> an order; take(order) -> its pixels, or null while the thread is still at it; back(pixels): done with them; drop(orders): not wanted any more;
// landed: called when a piece has come; mural(bytes, on) -> a promise of its shape (mural-shape.js)
export const onPage = { tell() {}, ask: piece => piece, take: paintPiece, back() {}, drop() {}, landed: null, mural: async (bytes, on) => muralShape(bytes, on) };
// files: { world, paving }: promises of their bytes
export function paintThread(files) {
  let w = null, n = 0, off = false; const orders = new Map();
  const me = {
    tell(m) { if (!off) w.postMessage(m); },
    ask(piece) { const o = { id: ++n, piece, px: null }; if (!off) { orders.set(o.id, o); w.postMessage({ id: o.id, piece }); } return o; },
    take: o => o.px ?? (off ? paintPiece(o.piece) : null),
    back(px) { if (!off) w.postMessage({}, px.map(a => a.buffer)); }, // (the thread clears them away, not the page between two frames)
    drop(list) { const gone = list.map(o => o.id).filter(id => orders.delete(id)); if (gone.length) me.tell({ gone }); },
    landed: null,
    mural: (bytes, on) => new Promise((done, no) => { const o = { done, no, here: () => onPage.mural(bytes, on).then(done, no) }; if (off) return o.here(); const id = ++n; orders.set(id, o); w.postMessage({ id, mural: bytes, on }); }),
  };
  const stop = why => { if (off) return; off = true; w?.terminate(); for (const o of orders.values()) o.here?.(); orders.clear(); console.warn('the ground is painted on the page:', why); me.landed?.(); };
  try {
    if (typeof OffscreenCanvas === 'undefined') throw new Error('no canvas for threads here');
    w = new Worker(globalThis.__paintWorker ?? new URL('./paint-worker.js', import.meta.url), globalThis.__paintWorker ? {} : { type: 'module' });
    w.onerror = e => { e.preventDefault(); stop(e.message ?? 'the thread did not start'); };
    w.onmessage = ({ data: m }) => { if (m.failed) return stop(m.failed); const o = orders.get(m.id); orders.delete(m.id); if (m.shape) return o.done(m.shape); if (m.torn) return o.no(new Error(m.torn)); if (o) o.px = m.px; me.landed?.(); };
    for (const k of ['world', 'paving']) files[k].then(bytes => me.tell({ [k]: bytes }), () => {}); // (a file that does not come: loader.js says so)
  } catch (e) { stop(e); }
  return me;
}
