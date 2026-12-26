// Load time, frame cost and pictures of a running copy of the game, on this machine's real graphics card.
//   node tools/measure.mjs [--url http://localhost:5190/] [--views views.json | --at name:x,z,yaw,pitch[;...]] [--shots dir] [--q high]
//                          [--w 1920 --h 1080 --dpr 1] [--rounds 3] [--nobench] [--eval "js"] [--hour 15.5]
// A view is { name, stand: [x, z, yaw, pitch] } or { name, eye: [x, h, z], at: [x, h, z] } (h: metres above the ground).
// Prints JSON: which graphics card drew it, load stages, then per view the median and p90 GPU-synced ms, draw calls, triangles, and wavers:
// the pixels that come out different when the very same frame is drawn again. That should be 0; otherwise a shader uses something it never
// set, or reads a texture inside a check that pixels side by side decide differently (the card then guesses its slope: src/ground.js, CUBIC).
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; };
const url = arg('url', 'http://localhost:5190/'), shots = arg('shots', null), quality = arg('q', null), hour = arg('hour', null);
let views = arg('views', null) ? JSON.parse(readFileSync(arg('views'), 'utf8')) : [];
for (const v of String(arg('at', '')).split(';').filter(Boolean)) { // name:x,z,yaw,pitch  or  name:ex,eh,ez>ax,ah,az
  const [name, s] = v.split(':');
  views.push(s.includes('>') ? { name, eye: s.split('>')[0].split(',').map(Number), at: s.split('>')[1].split(',').map(Number) } : { name, stand: s.split(',').map(Number) });
}
if (shots) mkdirSync(shots, { recursive: true });
// (the installed Chrome with a throwaway profile: Playwright's own Chromium does not start on every Windows PC)
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
const page = await browser.newPage({ viewport: { width: +arg('w', 1920), height: +arg('h', 1080) }, deviceScaleFactor: +arg('dpr', 1) });
await page.addInitScript(() => { Element.prototype.requestPointerLock = async () => {}; }); // play() asks for the mouse: even a headless Chrome would then hold this PC's real pointer inside its window
const errors = [], bytes = { n: 0, total: 0 }, missing = [];
page.on('pageerror', e => errors.push(String(e.stack ?? e).split('\n').slice(0, 4).join(' | ')));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text().slice(0, m.text().includes("Shader Error") ? 1400 : 400)}`); });
page.on('response', async r => { if (r.status() >= 400) missing.push(`${r.status()} ${new URL(r.url()).pathname}`); const n = +(r.headers()['content-length'] ?? 0); bytes.n++; bytes.total += n; });
const t0 = Date.now(), out = { url };
try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => !!window.triton?.bench && !!(window.yale ?? window.stanford)?.pos, null, { timeout: +arg('limit', 90) * 1000, polling: 100 });
  out.readyS = +((Date.now() - t0) / 1000).toFixed(1);
  out.info = await page.evaluate(async () => {
    const S = window.yale ?? window.stanford, T = window.triton, gl = T.renderer.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info');
    await (S.solid?.whenReady ?? 0);
    const m = {}; for (const p of performance.getEntriesByType('measure')) m[p.name.replace('load:', '')] = Math.round(p.duration);
    return { gpu: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?', stages: m, solidTris: S.solid?.tris, quality: T.quality?.() ?? T.Q?.name ?? null };
  });
  // Into the game, and only then on: the menu (ui.js) loads after the world, and while the title is up its flyover takes the camera back at every
  // frame, so each view would show and time the flyover instead. Play counts once the mode has changed and the frozen title picture has faded.
  // (A menu that takes too long is dropped: index.html then removes the title, and the game is already on.)
  const within = { timeout: +arg('limit', 90) * 1000, polling: 100 };
  await page.waitForFunction(() => !!triton.ui || !document.getElementById('title'), null, within).catch(() => { throw Error('the menu never came up'); });
  if (await page.evaluate(() => { triton.ui?.play(); return !!triton.ui; })) await page.waitForFunction(() => triton.ui.mode === 'play' && getComputedStyle(document.querySelector('.title-still')).opacity === '0', null, within).catch(() => { throw Error('still on the title screen after Play'); });
  if (quality) await page.evaluate(q => triton.setQuality(q), quality);
  if (hour !== null) await page.evaluate(h => (triton.tod?.set ?? triton.setHour ?? (() => {}))(h), +hour);
  if (typeof arg('eval', null) === 'string') out.eval = await page.evaluate(arg('eval'));
  out.views = {};
  for (const v of views) {
    const r = await page.evaluate(async ({ v, rounds, bench }) => {
      const S = window.yale ?? window.stanford, T = window.triton;
      if (v.stand) { const [x, z, yaw, pitch = 0.12] = v.stand; S.pos.set(x, S.heightAt(x, z), z); T.freeCam = null; T.look(yaw, pitch, 0, 1); }
      else { const [a, b, c] = v.eye, [d, e, f] = v.at; S.pos.set(v.at[0], S.heightAt(d, f), f); T.freeCam = { pos: [a, S.heightAt(a, c) + b, c], at: [d, S.heightAt(d, f) + e, f] }; }
      T.step(60); for (let i = 0; i < 600 && S.painted?.() === false; i++) { await new Promise(r => setTimeout(r, 10)); T.step(4); } // the finest ground comes from a thread: its pieces land only between two tasks
      if (!bench) return null;
      const all = []; let last; for (let i = 0; i < rounds; i++) { last = T.bench(40); all.push(last); }
      all.sort((a, b) => a.ms - b.ms); const m = all[rounds >> 1];
      const gl = T.renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, shot = () => { T.composer.render(); const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return new Uint32Array(a.buffer); };
      let wavers = 0; for (let i = 0, one = shot(); i < 2; i++) { const two = shot(); for (let k = 0; k < one.length; k++) if (one[k] !== two[k]) wavers++; }
      return { ms: m.ms, p90: m.p90, calls: m.calls, mtris: m.mtris, px: m.px.join('x'), scene: m.scene?.join('x'), wavers };
    }, { v, rounds: +arg('rounds', 3), bench: !arg('nobench', false) });
    if (r) out.views[v.name] = r;
    if (shots) { await page.waitForTimeout(150); await page.screenshot({ path: join(shots, v.name + '.png') }); }
  }
  out.gl = await page.evaluate(() => triton.renderer.getContext().getError());
} catch (e) { errors.push('measure: ' + String(e.message ?? e).split('\n')[0]); if (shots) await page.screenshot({ path: join(shots, 'failed.png') }).catch(() => {}); }
out.requests = bytes.n; out.MB = +(bytes.total / 1e6).toFixed(2);
if (missing.length) out.missing = [...new Set(missing)];
if (errors.length) out.errors = [...new Set(errors)].slice(0, 14);
console.log(JSON.stringify(out, null, 1));
await Promise.race([browser.close(), new Promise(r => setTimeout(r, 5000))]);
process.exit(errors.some(e => !e.startsWith('warning')) ? 1 : 0);
