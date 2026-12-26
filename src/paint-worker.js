// The thread that paints the ground round you as you walk (ground-paint.js), so that the page never stops for it. paint-thread.js starts it and talks to it.
// In: { world }, { paving } the files' bytes; { outlines } the buildings' (city-rings.js); { gates, plazas }, { low } what comes with the buildings;
//     { id, piece } one piece wanted; { gone: [ids] } not wanted any more. Out: { id, px: [pixels...] }, or { failed }.
//     { id, mural, on }: a mural's pack and how it hangs (mural-shape.js). Out: { id, shape }, or { id, torn }: what is wrong with it
import { unpackRings } from './city-rings.js';
import { collectNoGrass, groundData, groundWays, paintPiece, readable, setPlazas } from './ground-paint.js';
import { readTpk } from './loader.js';
import { muralShape } from './mural-shape.js';
import { bbox } from './util.js';

let queue = [], busy = false; const have = {}, turn = new MessageChannel(); // (a message to itself between two pieces: the page's get their turn)
if (!readable()) throw new Error('this browser keeps the pixels of a canvas to itself'); // (asked now also because a thread's first canvas waits for the page to have a free moment)
const guarded = f => e => { try { f(e); } catch (e) { postMessage({ failed: String(e?.stack ?? e) }); } };
turn.port1.onmessage = guarded(() => { // the finest first
  const [o] = queue.splice(Math.max(0, queue.findIndex(q => q.piece.fine)), 1); busy = !!o; if (!o) return;
  const px = paintPiece(o.piece); postMessage({ id: o.id, px }, px.map(a => a.buffer)); turn.port2.postMessage(0);
});
onmessage = guarded(({ data: m }) => {
  if (m.piece) { queue.push(m); if (!busy) { busy = true; turn.port2.postMessage(0); } return; }
  if (m.mural) { try { const c = muralShape(m.mural, m.on); postMessage({ id: m.id, shape: c }, [c.P, c.N, c.W, c.S, c.T, c.I].map(a => a.buffer)); } catch (e) { postMessage({ id: m.id, torn: String(e?.stack ?? e) }); } return; }
  if (m.gone) { const gone = new Set(m.gone); queue = queue.filter(q => !gone.has(q.id)); }
  if (m.world) have.world = JSON.parse(new TextDecoder().decode(m.world)); if (m.paving) have.paving = readTpk(m.paving); if (m.outlines) have.B = unpackRings(m.outlines).map(rings => ({ rings, box: bbox(rings.flat()) }));
  if (have.world && have.paving && have.B) { groundData(have); for (const k in have) delete have[k]; }
  if (m.gates) groundWays(m.gates, m.plazas); else if (m.plazas) setPlazas(m.plazas); if (m.low) collectNoGrass(m.low);
});
