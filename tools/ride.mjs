// Smoothness in motion: 900 m through town at 20 m/s, by the pictures really drawn. A view that measures well standing still (tools/measure.mjs)
// can still stutter on the move: ground painted anew, a shader compiled late, trees changing over.
//   node tools/ride.mjs [--url http://localhost:5190/] [--gpu low] [--cap 60 | 0] [--w 1920 --h 1080] [--secs 45] [--from x,z --to x,z]
// --gpu low: the small graphics chip, on a computer that has two. --cap 0: as many pictures as it can (never on a small chip that also draws
// your desktop: Windows resets its driver when it is swamped).
// Prints JSON: pictures a second, the gaps between them in ms (median, 95 and 99 of 100, the worst), how many took over 25, 34 and 50 ms, where
// the longest were, and what the automatic quality settled on. Nothing else may be busy on the computer, and two runs differ by a few percent.
import { chromium } from 'playwright';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, low = arg('gpu', 'high') === 'low', cap = arg('cap', '60'), secs = +arg('secs', 45);
const [from, to] = [arg('from', '0,420'), arg('to', '205,-460')].map(s => s.split(',').map(Number));
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', low ? '--force_low_power_gpu' : '--force_high_performance_gpu'] });
setTimeout(() => { console.error('no result in time'); process.exit(3); }, (secs + 125) * 1000);
const page = await browser.newPage({ viewport: { width: +arg('w', 1920), height: +arg('h', 1080) } }); page.on('pageerror', e => console.error(String(e.stack ?? e).split('\n').slice(0, 3).join(' | ')));
await page.addInitScript(cap => { Element.prototype.requestPointerLock = async () => {}; try { localStorage.setItem('triton.fpsCap', cap); } catch {} }, cap); // (play() asks for the mouse: a hidden Chrome would hold the real pointer)
await page.route(/open-meteo/, r => r.abort()); // fair weather every time
await page.goto(arg('url', 'http://localhost:5190/') + '?t=15.5'); await page.waitForFunction(() => window.triton?.bench && window.yale?.pos && window.triton.ui, null, { timeout: 100000 });
await page.evaluate(() => triton.ui.play()); await page.waitForTimeout(5000);
console.log(JSON.stringify(await page.evaluate(async ({ from, to, secs }) => {
  const Y = yale, T = triton, C = T.composer, draw = C.render, dx = to[0] - from[0], dz = to[1] - from[1], far = Math.hypot(dx, dz), beat = () => new Promise(f => requestAnimationFrame(f)), at = [], where = [];
  const poke = setInterval(() => dispatchEvent(new MouseEvent('mousemove')), 1000); // (eight seconds without a visitor's hand, and it draws only half as often)
  const put = k => { const x = from[0] + dx * k, z = from[1] + dz * k; Y.pos.set(x, Y.heightAt(x, z), z); };
  T.look(Math.atan2(-dx, -dz), 0.12); put(0); await new Promise(f => setTimeout(f, 2500));
  C.render = function (...a) { at.push(performance.now()); return draw.apply(this, a); };
  for (const t0 = await beat(); ;) { const k = (await beat() - t0) / 1000 / secs; while (where.length < at.length) where.push(Math.round(k * far)); if (k >= 1) break; put(k); }
  clearInterval(poke); C.render = draw;
  const gaps = at.slice(1).map((t, i) => [t - at[i], where[i + 1]]), s = gaps.map(g => g[0]).sort((a, b) => a - b), part = p => +s[Math.min(s.length - 1, s.length * p | 0)].toFixed(1), over = ms => s.filter(g => g > ms).length, G = T.governor?.state;
  return { metres: Math.round(far), pictures: at.length, perSecond: +(at.length / secs).toFixed(1), median: part(0.5), of95: part(0.95), of99: part(0.99), worst: part(1), over25: over(25), over34: over(34), over50: over(50),
    longest: gaps.sort((a, b) => b[0] - a[0]).slice(0, 3).map(g => `${Math.round(g[0])} ms at ${g[1]} m`), drawnAt: C.rt ? C.rt.width + 'x' + C.rt.height : null, tier: ['low', 'medium', 'high'][G?.tier] ?? null, samples: G?.samples };
}, { from, to, secs }), null, 1));
await Promise.race([browser.close(), new Promise(r => setTimeout(r, 2000))]);
process.exit(0);
