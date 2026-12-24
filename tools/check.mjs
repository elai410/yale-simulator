// The safety net: everything that must hold before a change goes live. `npm run check` (CI runs the same thing).
//   1. every source file parses, none import each other in a circle, the city builds with every landmark (tools/check_city.mjs)     2. the public build succeeds and is complete
//   3. the worker runs locally: page, files, multiplayer room, chat, leaderboard (tools/mp_smoke.mjs)
//   4. the game starts in a real (headless) browser with no script errors (tools/boot_check.mjs)
//   node tools/check.mjs [--fast]   (--fast: steps 1 and 2 only, a few seconds)
// Everything runs on this machine: nothing is uploaded, no account is needed.
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
const fast = process.argv.includes('--fast'), WIN = process.platform === 'win32', t0 = Date.now();
let failed = 0;
const step = (name, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '  ' + extra : ''}`); if (!ok) failed++; return ok; };
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
const tail = (s, n = 25) => String(s ?? '').trim().split('\n').slice(-n).join('\n');

// 1. syntax
const files = ['src', 'src/landmarks', 'worker', 'tools', 'labs'].filter(existsSync).flatMap(d => readdirSync(d).filter(f => /\.m?js$/.test(f)).map(f => `${d}/${f}`));
const bad = files.map(f => [f, run(process.execPath, ['--check', f])]).filter(([, r]) => r.status !== 0);
step(`${files.length} source files parse`, !bad.length, bad.map(([f, r]) => `\n${f}\n${tail(r.stderr, 6)}`).join(''));

// circles of imports: the page as it stands in src/ may get away with one, the built page then runs the files in another order and does not start
const page = files.filter(f => /^(src|labs)\//.test(f)), needs = new Map(page.map(f => [f, [...readFileSync(f, 'utf8').matchAll(/^\s*(?:import|export)\b[^'"\n;]*?(?:from\s*)?['"](\.{1,2}\/[^'"?]+\.js)/gm)].map(m => path.posix.join(path.posix.dirname(f), m[1]))]));
const seen = new Map(), circles = [], follow = (f, way) => { if (seen.get(f) === 2 || !needs.has(f)) return; if (seen.get(f) === 1) { circles.push([...way.slice(way.indexOf(f)), f].join(' -> ')); return; } seen.set(f, 1); for (const g of needs.get(f)) follow(g, [...way, f]); seen.set(f, 2); };
for (const f of page) follow(f, []);
step('no circles of imports', !circles.length, circles.map(c => '\n' + c).join(''));

const city = run(process.execPath, ['tools/check_city.mjs']); step('the city builds, every landmark whole', city.status === 0, city.status === 0 ? '' : '\n' + tail(city.stdout + city.stderr, 8));

// 2. build
const b = run(process.execPath, ['tools/build.mjs']);
if (step('public build', b.status === 0, b.status === 0 ? '' : '\n' + tail(b.stdout + b.stderr))) {
  const html = existsSync('dist/index.html') ? readFileSync('dist/index.html', 'utf8') : '';
  const refs = [...html.matchAll(/(?:src|href)="((?:assets|data)\/[^"]+)"/g)].map(m => m[1].split('?')[0]);
  const gone = refs.filter(r => !existsSync('dist/' + r));
  step(`page links ${refs.length} files, all built`, refs.length > 5 && !gone.length, gone.join(', '));
  step('the globe behind "Explore the world"', !html.includes('href="/world/"') || existsSync('dist/world/index.html'));
  let pack = []; try { pack = Object.keys(JSON.parse(readFileSync('dist/data/pack/manifest.json', 'utf8')).files ?? {}); } catch {}
  const data = readdirSync('dist/data/pack'), empty = data.filter(f => statSync('dist/data/pack/' + f).size < 50);
  step(`campus data present (${data.length} files)`, data.length >= 6 && !empty.length && pack.every(f => data.includes(f)), empty.join(', '));
  step('no lab or dev code in the build', !/labs\//.test(html) && !readdirSync('dist').includes('labs'));
}

// 3 + 4. the real thing, locally
if (!fast && !failed) {
  const port = await new Promise(res => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
  const base = `http://localhost:${port}`;
  // (wrangler's script is started with node itself: "npx" is a batch file on Windows, which spawn does not run)
  const dev = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', String(port), '--host', `localhost:${port}`, '--upstream-protocol', 'http', '--inspector-port', '0',
    '--persist-to', '.wrangler/check-state', '--var', 'DEV_AUTH:1', '--var', 'SESSION_SECRET:check-only-not-a-real-secret-0123456789'],
    { stdio: ['ignore', 'pipe', 'pipe'], detached: !WIN, windowsHide: true, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true', CLOUDFLARE_CF_FETCH_ENABLED: 'false' } }); // (no statistics, no look for updates, no made-up visitor data from the net)
  let log = ''; dev.stdout.on('data', d => { log += d; }); dev.stderr.on('data', d => { log += d; }); dev.on('error', e => { log += e.message; });
  const stop = () => { // wrangler and the runtime it started: the process group, on Windows the process tree
    if (dev.exitCode != null) return;
    if (WIN) spawnSync('taskkill', ['/pid', String(dev.pid), '/T', '/F'], { stdio: 'ignore' }); else { try { process.kill(-dev.pid, 'SIGTERM'); } catch {} }
  };
  process.on('exit', stop); process.on('SIGINT', () => { stop(); process.exit(130); });
  let up = false;
  for (let i = 0; i < 90 && !up && dev.exitCode == null; i++) { await new Promise(r => setTimeout(r, 1000)); up = await fetch(base + '/api/mp/status').then(r => r.ok, () => false); }
  if (step('worker starts locally', up, up ? '' : '\n' + tail(log))) {
    const s = run(process.execPath, ['tools/mp_smoke.mjs', base], { timeout: 300000 });
    const fails = String(s.stdout).split('\n').filter(l => l.startsWith('FAIL'));
    step('multiplayer, chat, limits and leaderboard', s.status === 0, s.status === 0 ? '' : '\n' + (fails.join('\n') || tail(s.stdout + s.stderr)));
    const slow = !!process.env.CI; // GitHub's machines: two cores, no GPU. There the game is opened phone-sized (smaller textures), with more time
    const g = run(process.execPath, ['tools/boot_check.mjs', base, slow ? '720' : '300', slow ? '--phone' : '--gpu'], { timeout: slow ? 900000 : 400000, stdio: ['ignore', 'inherit', 'inherit'] });
    step('game starts in a browser', g.status === 0, g.status === 0 ? '' : `(exit ${g.status ?? g.signal})`);
  }
  stop();
}
console.log(`\n${failed ? `${failed} check${failed > 1 ? 's' : ''} failed: do not deploy` : 'all checks passed'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(failed ? 1 : 0);
