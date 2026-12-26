// Pictures of a landmark, taken in a running copy of the game a second after its file changed.
//   node tools/shoot.mjs --serve [--port 5199] [--gpu high]    start once (it keeps one hidden Chrome with the game loaded); --stop ends it.
//                                                              More of them on ports 5200 to 5203 share the work: each picture goes to the least busy one
//   node tools/shoot.mjs beinecke "a:f45;b:fr30@2>0,6,0;c:b90@60;d:-105,2,165>-173,36,122" --out dir [--hour 21] [--trees off] [--size 1280x800] [--fov 35]
// A view is name:where. Either in the landmark's own frame (its first k.at): a side (f front, b back, l left, r right, fl, fr, bl, br), how
// many metres away, @height of the eye above the ground, > the local point looked at (x,y,z; left out: the middle at 45% height).
// Or in the world: ex,eh,ez>ax,ah,az (heights above the land there). --fov: how much the lens sees from top to bottom, in degrees (left out: as in the game). Prints the triangle counts, faults and the picture files.
import http from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; }, PORT = +arg('port', 5199), PORTS = arg('port') ? [PORT] : [5199, 5200, 5201, 5202, 5203];
if (arg('stop', false)) { await fetch(`http://127.0.0.1:${PORT}/stop`).then(r => r.text()).then(console.log, () => console.log('it was not running')); process.exit(0); }
if (!arg('serve', false)) {
  const [name, views = 'front:f60'] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(i && all[i - 1].startsWith('--')));
  if (!name) { console.log('node tools/shoot.mjs <file in src/landmarks> "<views>" --out <dir>'); process.exit(2); }
  const up = (await Promise.all(PORTS.map(p => fetch(`http://127.0.0.1:${p}/`, { signal: AbortSignal.timeout(1500) }).then(r => r.text()).then(t => ({ p, wait: t === 'ready' ? 1.5 : +t.split(' ')[1] || (t.startsWith('ready') ? 0 : 50) }), () => null)))).filter(Boolean).sort((a, b) => a.wait - b.wait || Math.random() - 0.5);
  const r = await fetch(`http://127.0.0.1:${up[0]?.p ?? PORT}/`, { method: 'POST', body: JSON.stringify({ name, views, out: resolve(arg('out', '.snaps')), hour: +arg('hour', 15.5), trees: arg('trees', 'on'), size: arg('size', '1280x800'), fov: +arg('fov', 0) }) }).catch(e => { console.error('the picture server is not running: node tools/shoot.mjs --serve'); process.exit(2); });
  const t = await r.text(); console.log(t); process.exit(r.ok && !JSON.parse(t).error ? 0 : 1);
}

// It stays out of the way of whatever else the PC is doing: low priority, and the slower of two graphics chips (--gpu high: the faster one).
const { chromium } = await import('playwright'), os = await import('node:os'); try { if (arg('prio', 'low') === 'low') os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {} // (--prio normal: when the PC is so busy that a modest process never gets its turn)
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), headless: true, timeout: 180000, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', arg('gpu', 'low') === 'high' ? '--force_high_performance_gpu' : '--force_low_power_gpu', '--disable-gpu-vsync'] });
let page = null, errors = [], size = '', loadS = 0, gpu = '', lens = 55; // (lens: the game's own; said with every picture, for otherwise it eases back from the last --fov through several of them)
async function open() {
  const t0 = Date.now();
  await page?.close(); errors = []; const [w, h] = (size || '1280x800').split('x').map(Number); page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(String(e.stack ?? e).split('\n').slice(0, 4).join(' | '))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 900)); });
  // (the lab paints the ground at half its size, as for a phone: a picture shall show it as it is in play)
  await page.route('**/src/ground.js*', async q => { const a = await q.fetch(), was = await a.text(), body = was.replace(" || new URLSearchParams(location.search).has('lab')", ''); if (body === was) console.error('ground.js has changed: the ground may be painted at half size'); await q.fulfill({ response: a, body }); });
  // nowarm: the warm-up after loading would draw blocks that a swap has thrown away meanwhile
  await page.goto(`${arg('url', 'http://localhost:5190/')}?t=15.5&lab=harkness&nowarm`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => !!window.triton?.bench && !!window.yale?.pos && !!window.yale.labDone, null, { timeout: 900000, polling: 500 });
  await page.addStyleTag({ content: 'body > *:not(canvas) { display: none !important; }' });
  loadS = +((Date.now() - t0) / 1000).toFixed(1);
  lens = await page.evaluate(() => triton.camera.fov);
  gpu = await page.evaluate(() => { triton.renderer.setAnimationLoop(null); const g = triton.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL).replace(/^ANGLE \(|, D3D11\)$/g, '') : '?'; });
  await page.evaluate(() => yale.labDone.then(() => { triton.live.weather = false; triton.tod.weather.on = 0; })); // (the real weather stays out of the pictures: under clouds every colour looks dull)
}
async function shoot(job) {
  const t0 = Date.now(); let fresh = false; if (job.size !== size && page) { const [w, h] = job.size.split('x').map(Number); await page.setViewportSize({ width: w, height: h }); } size = job.size;
  if (!page || page.isClosed()) { await open(); fresh = true; }
  const t1 = Date.now(); const r = await page.evaluate(n => yale.lab(n), job.name);
  mkdirSync(job.out, { recursive: true }); const files = [];
  await page.evaluate(({ hour, trees }) => { triton.tod.set(hour); for (const o of yale.layers.trees) o.traverse(m => { m.userData.mask ??= m.layers.mask; m.layers.mask = trees === 'off' ? 0 : m.userData.mask; }); }, job);
  for (const v of job.views.split(';').filter(Boolean)) {
    const i = v.indexOf(':'), name = v.slice(0, i), s = v.slice(i + 1);
    const got = await page.evaluate(async ({ s, F, fov }) => {
      const S = yale, T = triton, num = q => q.split(',').map(Number); let eye, at, m = s.match(/^(f|b|l|r|fl|fr|bl|br)([\d.]+)(?:@(-?[\d.]+))?(?:>(.+))?$/);
      if (m) {
        if (!F.frame) return 'the module made no frame'; const [, side, d, h = '1.7', to] = m, { x, y, z, deg } = F.frame, c = Math.cos(deg * Math.PI / 180), n = Math.sin(deg * Math.PI / 180), W = (a, b) => [x + a * c + b * n, z - a * n + b * c], q = side.length > 1 ? Math.SQRT1_2 : 1, g = F.box, half = [0, 0];
        for (const [X, Z] of [[g[0], g[2]], [g[3], g[2]], [g[0], g[5]], [g[3], g[5]]]) { const a = (X - x) * c - (Z - z) * n, b = (X - x) * n + (Z - z) * c; half[0] = Math.max(half[0], Math.abs(a)); half[1] = Math.max(half[1], Math.abs(b)); }
        const lx = (side.includes('r') ? 1 : side.includes('l') ? -1 : 0) * q * +d, lz = (side[0] === 'f' ? 1 : side[0] === 'b' ? -1 : 0) * q * +d, e = W(lx, lz), t = to ? num(to) : [0, (g[4] - y) * 0.45, 0], a = W(t[0], t[2]);
        eye = [e[0], S.heightAt(...e) + +h, e[1]]; at = [a[0], y + t[1], a[1]];
      } else { const [p, q] = s.split('>').map(num); if (!q || p.length < 3) return 'cannot read the view ' + s; eye = [p[0], S.heightAt(p[0], p[2]) + p[1], p[2]]; at = [q[0], S.heightAt(q[0], q[2]) + q[1], q[2]]; }
      if ([...eye, ...at].some(v => !Number.isFinite(v))) return 'cannot read the view ' + s;
      S.pos.set(at[0], S.heightAt(at[0], at[2]), at[2]); T.hideAvatar = true; T.freeCam = { pos: eye, at, fov }; await S.murals.ready(eye, fov); T.step(8); for (let i = 0; i < 1500 && S.painted?.() === false; i++) { await new Promise(r => setTimeout(r, 10)); T.step(1); } T.step(4); return { jpg: T.renderer.domElement.toDataURL('image/jpeg', 0.9).split(',')[1] }; // (read in the same task that drew it: a page whose loop is stopped does not repaint for a screenshot)
    }, { s, F: r, fov: job.fov || lens });
    if (!got.jpg) { r.error = [r.error, got].filter(Boolean).join('; '); continue; }
    const f = join(job.out, `${job.name}-${name}.jpg`); writeFileSync(f, Buffer.from(got.jpg, 'base64')); files.push(f.replaceAll('\\', '/'));
  }
  const { frame, ...rest } = r; if (errors.length) rest.console = [...new Set(errors)].slice(0, 5); errors = [];
  return { ...rest, frame: frame && [frame.x, frame.z, frame.deg, frame.y].map(v => +v.toFixed(2)), files, loadS: fresh ? loadS : undefined, gpu: fresh ? gpu : undefined, openS: fresh ? +((t1 - t0) / 1000).toFixed(1) : undefined, s: +((Date.now() - t0) / 1000).toFixed(1) };
}
let queue = Promise.resolve(), waiting = 0, ready = false;
http.createServer((req, res) => {
  if (req.url === '/stop') { res.end('stopping after the pictures in hand'); queue = queue.then(() => Promise.race([browser.close(), new Promise(r => setTimeout(r, 3000))])).then(() => process.exit(0)); return; }
  if (req.method !== 'POST') return res.end(page && ready ? `ready ${waiting}` : 'loading');
  let b = ''; waiting++; req.on('data', d => b += d); req.on('end', () => { queue = queue.then(async () => {
    try { const job = JSON.parse(b), o = await shoot(job).catch(async e => { if (!/byteLength|closed|crashed/.test(e)) throw e; await page?.close().catch(() => {}); page = null; return shoot(job); }); res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(o, null, 1)); }
    catch (e) { page?.close().catch(() => {}); page = null; res.writeHead(500); res.end(JSON.stringify({ error: String(e.message ?? e).split('\n').slice(0, 3).join(' '), console: errors.slice(0, 5) }, null, 1)); }
    waiting--;
  }); });
}).listen(PORT, '127.0.0.1', () => { console.log(`pictures at http://127.0.0.1:${PORT}/`); queue = queue.then(open).then(() => { ready = true; console.log(`ready in ${loadS} s on ${gpu}`); }, e => { console.log(String(e.message ?? e)); page = null; }); });
