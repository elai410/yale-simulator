#!/usr/bin/env node
// Public build: node tools/build.mjs [--signs]   writes dist/, which is what Cloudflare (or any static host) serves.
// Signs and murals whose owners have not agreed yet (`cleared` in tools/places.json) stay out of it; --signs puts them in, for a look at it by yourself.
//   1. copies the campus data the game loads (the packs named in src/loader.js), each checked against the manifest
//   2. bundles src/ with esbuild: minified, code-split, content-hashed, so assets can be cached forever
//   3. writes the page, caching and security headers
//   4. refuses to finish if anything local-only reached dist/
// Nothing is copied by default: dist/ holds exactly what this script writes. Labs and tools/ are never in it, and
// src/yale.js's imports from labs/ are replaced by an empty stub. The new files are written before the old ones go, the page
// last, so dist/ is whole at every moment and a running `npm run mp` simply moves on to the new build. The packs come from tools/pack_*.py and are part of the
// repository, so building needs neither Python nor the raw survey data.
// SITE_URL=https://… (the public address) lets chat apps show og/preview.jpg and preview.mp4 when somebody shares the link.
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { brotliCompressSync } from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, 'dist');
const at = (...p) => path.join(ROOT, ...p), hash = b => createHash('sha256').update(b).digest('hex').slice(0, 10);
const inside = (dir, p) => path.relative(dir, p).split(path.sep).join('/'); // a path as it stands in a URL, on Windows too
const wrote = new Set(), put = (f, data) => { fs.mkdirSync(path.dirname(at('dist', f)), { recursive: true }); fs.writeFileSync(at('dist', f), data); wrote.add(f); };

// ---- data
const manifest = JSON.parse(fs.readFileSync(at('data/pack/manifest.json'), 'utf8'));
const packs = [...fs.readFileSync(at('src/loader.js'), 'utf8').matchAll(/'([\w.-]+\.gz)'/g)].map(m => m[1]).sort().map(f => [f, fs.readFileSync(at('data/pack', f))]);
const torn = packs.filter(([f, b]) => manifest.files[f]?.bytes !== b.length).map(([f]) => f);
if (!packs.length || torn.length) { console.error('data/pack/manifest.json does not match these packs (run their tools/pack_*.py again):', torn); process.exit(1); }
const dataHash = createHash('sha256');
for (const [f, b] of [...packs, ['manifest.json', Buffer.from(JSON.stringify({ files: Object.fromEntries(packs.map(([f, b]) => [f, { bytes: b.length }])) }))]]) { dataHash.update(f).update(b); put('data/pack/' + f, b); }
// the murals in full, which the game fetches near their walls (src/murals.js); but for --signs only those whose owners have agreed
const { SHAPES } = await import('../src/landmarks/sign-shapes.js'), PLAIN = !process.argv.includes('--signs'), open = Object.keys(SHAPES).filter(id => !SHAPES[id].cleared);
{ const agreed = new Set(Object.values(JSON.parse(fs.readFileSync(at('tools/places.json'), 'utf8')).places).flatMap(p => p.signs ?? []).filter(s => s.cleared).map(s => s.id)), old = Object.keys(SHAPES).filter(id => SHAPES[id].cleared !== agreed.has(id)); if (old.length) { console.error(`src/landmarks/sign-shapes.js and tools/places.json do not agree on who has cleared ${old.join(', ')}: run tools/signs.py`); process.exit(1); } }
for (const [id, s] of Object.entries(SHAPES)) if (s.near && (!PLAIN || s.cleared)) {
  const f = `data/murals/${id}.tpk.gz`, b = fs.existsSync(at(f)) ? fs.readFileSync(at(f)) : Buffer.alloc(0); if (hash(b) !== s.near.v) { console.error(`${f} is not the one src/landmarks/sign-shapes.js speaks of: run tools/signs.py`); process.exit(1); }
  dataHash.update(f).update(b); put(f, b);
}
const dataV = dataHash.digest('hex').slice(0, 10);

// ---- code
const resolver = {
  name: 'yale',
  setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: at('vendor/three/three.module.min.js') }));
    b.onResolve({ filter: /^three\/(addons|examples\/jsm)\// }, a => ({ path: at('vendor/three/addons', a.path.replace(/^three\/(addons|examples\/jsm)\//, '')) }));
    b.onResolve({ filter: /labs\// }, a => ({ path: a.path, namespace: 'local-only' })); // the public build never contains labs/
    b.onResolve({ filter: /^\.{1,2}\/[^?]+\.js\?/ }, a => ({ path: path.resolve(a.resolveDir, a.path.replace(/\?.*$/, '')) })); // './parts.js?v=2' gets a fresh copy into an open tab: here it is the file itself, once
    b.onLoad({ filter: /landmarks[\\/]signs\.js$/ }, a => { const was = /^export const PLAIN = \w+;/m, t = fs.readFileSync(a.path, 'utf8'); if (!was.test(t)) throw new Error(`src/landmarks/signs.js: no line ${was}`); return { contents: t.replace(was, `export const PLAIN = ${PLAIN};`), loader: 'js' }; });
    if (PLAIN) b.onLoad({ filter: /sign-shapes\.js$/ }, () => ({ contents: 'export const SHAPES = ' + JSON.stringify(Object.fromEntries(Object.entries(SHAPES).map(([id, { parts, near, ...s }]) => [id, s.cleared ? { ...s, parts, near } : s]))), loader: 'js' })); // a drawing whose owner has not agreed is not even in the public files
    b.onLoad({ filter: /.*/, namespace: 'local-only' }, () => ({ contents: 'export const devTools = () => {}, city = () => {}, install = () => {};', loader: 'js' }));
  },
};
// the threads: those that build the city (src/city-worker.js; the page starts them before it has any other script) and the one that paints the ground (src/paint-worker.js), each file whole in itself
const threads = Object.entries((await build({
  entryPoints: [at('src/city-worker.js'), at('src/paint-worker.js')], outdir: at('dist/assets'), absWorkingDir: ROOT, bundle: true, format: 'iife', target: 'es2022', minify: true, legalComments: 'none', metafile: true, entryNames: '[name]-[hash]', plugins: [resolver], logLevel: 'warning',
})).metafile.outputs), [cityUrl, paintUrl] = ['city', 'paint'].map(n => inside(OUT, at(threads.find(([, m]) => m.entryPoint === `src/${n}-worker.js`)[0])));
for (const [f, m] of threads) { wrote.add(inside(OUT, at(f))); if (Object.keys(m.inputs).some(i => /three/.test(i))) throw new Error(`three.js has got into ${m.entryPoint}: see who imports it (src/city-build.js, src/ground-paint.js)`); }
const WORLD = fs.existsSync(at('data/world/campuses.json')); // the globe page (world/index.html): built when its data is there
const js = await build({
  entryPoints: [at('src/yale.js'), ...(WORLD ? [at('src/world.js')] : [])], outdir: at('dist/assets'), absWorkingDir: ROOT, bundle: true, splitting: true, format: 'esm', target: 'es2022',
  minify: true, legalComments: 'none', metafile: true, entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', plugins: [resolver], logLevel: 'warning',
});
for (const f of Object.keys(js.metafile.outputs)) wrote.add(inside(OUT, at(f)));
const outputs = Object.entries(js.metafile.outputs).filter(([f]) => f.endsWith('.js')).map(([f, m]) => ({ url: inside(OUT, at(f)), from: m.entryPoint, stub: Object.keys(m.inputs).length > 0 && Object.keys(m.inputs).every(i => i.startsWith('local-only:')),
  imports: m.imports.filter(i => !i.external && i.kind === 'import-statement').map(i => inside(OUT, at(i.path))) }));
const entry = outputs.find(o => o.from === 'src/yale.js').url, worldEntry = outputs.find(o => o.from === 'src/world.js'); // the page's script (dynamic-import chunks are entry points too), and the globe page's, which the game never needs
const chunks = outputs.filter(o => !o.stub && o !== worldEntry).map(o => o.url);

const css = (await transform(fs.readFileSync(at('src/fonts.css'), 'utf8') + fs.readFileSync(at('src/hud.css'), 'utf8'), { loader: 'css', minify: true })).code;
const cssUrl = `assets/app-${hash(css)}.css`;
put(cssUrl, css);

// ---- page
const page = (file, tags) => { // a page with its development block replaced by the bundle
  const html = fs.readFileSync(at(file), 'utf8'), DEV = /<!-- dev:start[\s\S]*?<!-- dev:end -->/; if (!DEV.test(html)) throw new Error(`${file}: no dev:start … dev:end block`);
  return html.replace(DEV, () => tags.join('\n'));
};
// link previews: og/preview.jpg (1200 x 630) and og/preview.mp4 (1280 x 720), if they are there. The readers of these tags want full addresses.
const SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '')).replace(/\/+$/, '');
const og = ['preview.jpg', 'preview.mp4'].filter(f => fs.existsSync(at('og', f)));
if (og.length) { for (const f of og) put('og/' + f, fs.readFileSync(at('og', f))); if (!SITE) console.log('note: SITE_URL is not set, so shared links show no preview picture'); }
const meta = (k, v) => `<meta property="og:${k}" content="${v}">`;
const preview = !SITE ? [] : [meta('url', SITE + '/'),
  ...(og.includes('preview.jpg') ? [meta('image', `${SITE}/og/preview.jpg`) + meta('image:width', 1200) + meta('image:height', 630), `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/og/preview.jpg">`] : []),
  ...(og.includes('preview.mp4') ? [meta('video', `${SITE}/og/preview.mp4`) + meta('video:secure_url', `${SITE}/og/preview.mp4`) + meta('video:type', 'video/mp4') + meta('video:width', 1280) + meta('video:height', 720)] : [])];
const html = page('index.html', [
  ...preview,
  '<meta name="mp" content="1">', // src/net.js: this page may have the multiplayer worker behind it
  `<link rel="stylesheet" href="${cssUrl}">`,
  `<script>globalThis.__dataV=${JSON.stringify(dataV)};globalThis.__cityWorker=${JSON.stringify(cityUrl)};globalThis.__paintWorker=${JSON.stringify(paintUrl)}</script>`,
  ...chunks.map(u => `<link rel="modulepreload" href="${u}">`),
  `<script type="module" src="${entry}"></script>`,
]).replace(/href="(data\/pack\/[^"]+)"/g, (m, f) => { if (!packs.some(([p]) => 'data/pack/' + p === f)) throw new Error(`index.html preloads ${f}, which src/loader.js never asks for`); return `href="${f}?v=${dataV}"`; });

// ---- the globe of campus simulators (/world/): its page, the land outlines, the campus registry
if (WORLD) {
  const land = fs.readFileSync(at('data/world/land-50m.json')), reg = JSON.parse(fs.readFileSync(at('data/world/campuses.json'), 'utf8'));
  if (!Array.isArray(reg.campuses) || reg.campuses.some(c => !c.id || !c.university || !Number.isFinite(c.lat) || !Number.isFinite(c.lon))) throw new Error('data/world/campuses.json: every campus needs id, university, lat, lon');
  put('data/world/land-50m.json', land); put('data/world/campuses.json', JSON.stringify(reg));
  put('world/index.html', page('world/index.html', [
    `<link rel="stylesheet" href="/${cssUrl}">`,
    `<script>globalThis.__worldV=${JSON.stringify(hash(land))}</script>`,
    ...worldEntry.imports.map(u => `<link rel="modulepreload" href="/${u}">`),
    `<script type="module" src="/${worldEntry.url}"></script>`,
  ]));
}

// ---- hosting rules (Cloudflare reads these; Vercel ignores them)
put('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://api.open-meteo.com; worker-src 'self' blob:; base-uri 'none'; form-action 'none'
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/data/pack/*
  Cache-Control: public, max-age=31536000, immutable
/data/murals/*
  Cache-Control: public, max-age=31536000, immutable
/data/world/campuses.json
  Cache-Control: public, max-age=300
/og/*
  Cache-Control: public, max-age=86400
`);
put('robots.txt', 'User-agent: *\nAllow: /\n');
put('index.html', html);

// ---- what an earlier build left behind goes; nothing local-only leaves this machine
const walk = p => fs.readdirSync(p, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(p, e.name)) : [path.join(p, e.name)]);
for (const f of walk(OUT)) if (!wrote.has(inside(OUT, f))) fs.rmSync(f, { force: true, maxRetries: 10, retryDelay: 100 });
const files = walk(OUT).map(f => inside(OUT, f));
const ALLOWED = /^(index\.html|world\/index\.html|data\/world\/(land-50m|campuses)\.json|_headers|robots\.txt|og\/preview\.(jpg|mp4)|assets\/[\w.-]+-[\w]+\.(js|css)|data\/pack\/[\w.-]+|data\/murals\/[\w.-]+\.tpk\.gz)$/;
const BANNED = /grasslab|treelab|fountainlab|GoogleCloudAuth|tiles3d|3d-tiles|__foliage|__fountains|skyPanel|node --check it/;
const bad = files.filter(f => !ALLOWED.test(f) || (/\.(js|css|html)$/.test(f) && BANNED.test(fs.readFileSync(path.join(OUT, f), 'utf8'))));
if (bad.length) { console.error('LOCAL-ONLY CONTENT IN dist/:', bad); fs.rmSync(OUT, { recursive: true, force: true }); process.exit(1); }

// ---- budget: what a first visit to the game downloads
const first = new Set(['index.html', cssUrl, cityUrl, paintUrl, ...chunks, ...packs.map(([f]) => 'data/pack/' + f), 'data/pack/manifest.json']);
let wire = 0, all = 0; const rows = [];
for (const f of files) {
  const b = fs.readFileSync(path.join(OUT, f)), w = /\.(js|css|html|json)$/.test(f) ? brotliCompressSync(b).length : b.length;
  all += b.length; if (first.has(f)) { wire += w; rows.push([w, f]); }
}
rows.sort((a, b) => b[0] - a[0]);
for (const [w, f] of rows.slice(0, 12)) console.log(`${(w / 1024).toFixed(0).padStart(7)} KB  ${f}`);
if (open.length) console.log(PLAIN ? `${open.length} signs and murals whose owners have not agreed yet are plain or left out (--signs shows them, for yourself): ${open.join(', ')}` : `for yourself only: it shows ${open.length} signs and murals whose owners have not agreed yet`);
console.log(`${files.length} files in dist/ (${(all / 1e6).toFixed(2)} MB). The game: ${first.size} requests, ${(wire / 1e6).toFixed(2)} MB over the wire (brotli for text; data/pack is already gzip), data v=${dataV}`);
