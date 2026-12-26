// The register of places (tools/places.json): what gets built with care, what is known about it, and how far it is.
//   node tools/places.mjs [batch]                      the list
//   node tools/places.mjs links <place or batch>       Street View and Mapillary at the spots kept for a place. For a person to open: what they see
//                                                      there they can tell; no program reads those pictures, Google does not allow it
//   node tools/places.mjs shoot <place or batch> [--url http://localhost:5190/] [--out .snaps/places] [--refs <folder>] [--hour 15.5]
//                                                      the game from the same spots; with a folder of reference photographs (<folder>/<place>/<photo>)
//                                                      also one sheet per place, the photograph beside the game
//   node tools/places.mjs check                        is every entry whole, and are its buildings on the map?
// A place goes through: listed -> collected (photographs, dates, measurements) -> shown (the owner's first look) -> approved -> built -> checked -> done.
// A spot in `views` is [x, z, height of the eye over the ground]; x runs east, z south, in metres from the middle of Cross Campus.
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pack } from './packio.mjs';

const { states, batches, places } = JSON.parse(readFileSync(new URL('places.json', import.meta.url), 'utf8')), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const [what = '', which = ''] = process.argv.slice(2), chosen = q => { const L = Object.entries(places).filter(([id, p]) => !q || id === q || String(p.batch) === q); if (!L.length) { console.log(`no place or batch "${q}"; there are: ${Object.keys(places).join(', ')}`); process.exit(2); } return L; };
const LAT = 41.3105, LON = -72.9274, KX = 83739.08, KZ = 111059.9186, place = ([x, z]) => [(LAT - z / KZ).toFixed(6), (LON + x / KX).toFixed(6)]; // (tools/campus.py)

if (what === 'links') {
  for (const [, p] of chosen(which)) { console.log(`\n${p.name}, ${p.address}`); for (const v of p.views ?? []) {
    if (v.inside) continue; const [[x, z, h = 1.7], [X, Z, H = 1.7]] = [v.from, v.to], d = Math.hypot(X - x, Z - z), [lat, lon] = place(v.from), turn = Math.round((Math.atan2(X - x, z - Z) * 180 / Math.PI + 360) % 360), up = Math.round(Math.atan2(H - h, d) * 180 / Math.PI);
    console.log(`  ${v.n}: https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat}%2C${lon}&heading=${turn}&pitch=${up}&fov=80\n      https://www.mapillary.com/app/?lat=${lat}&lng=${lon}&z=18&dateFrom=2019-01-01`); }
  }
} else if (what === 'check') {
  const known = new Set(JSON.parse(new TextDecoder().decode(pack('world.json.gz'))).buildings.map(b => b.id)), wrong = [], num = a => Array.isArray(a) && a.length >= 2 && a.every(Number.isFinite);
  for (const [id, p] of Object.entries(places)) {
    for (const k of ['name', 'address', 'batch', 'state', 'at']) if (p[k] == null) wrong.push(`${id}: no ${k}`); if (!states.includes(p.state)) wrong.push(`${id}: state "${p.state}"`); if (!(p.batch in batches)) wrong.push(`${id}: batch ${p.batch}`); if (!num(p.at)) wrong.push(`${id}: at`);
    for (const b of p.ids ?? []) if (!known.has(b)) wrong.push(`${id}: building ${b} is not on the map`); for (const v of p.views ?? []) if (!v.n || !num(v.from) || !num(v.to)) wrong.push(`${id}: a view`); for (const s of p.signs ?? []) if (!s.what || !s.owner || typeof s.cleared !== 'boolean') wrong.push(`${id}: a sign without owner`);
    if (states.indexOf(p.state) >= states.indexOf('collected') && !(p.seen?.length)) wrong.push(`${id}: collected, but no sources`); if (p.file && !existsSync(new URL(`../src/landmarks/${p.file}`, import.meta.url))) wrong.push(`${id}: no src/landmarks/${p.file}`);
  }
  console.log(wrong.length ? wrong.join('\n') : `${Object.keys(places).length} places, all whole`); process.exit(wrong.length ? 1 : 0);
} else if (what === 'shoot') {
  const url = arg('url', 'http://localhost:5190/'), out = resolve(arg('out', '.snaps/places')), refs = arg('refs', ''), hour = +arg('hour', 15.5); mkdirSync(out, { recursive: true });
  const { chromium } = await import('playwright'), b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--force_high_performance_gpu', '--host-resolver-rules=MAP api.open-meteo.com 127.0.0.1:9'] }), page = await b.newPage({ viewport: { width: 1280, height: 720 } }), errors = new Set(); page.on('pageerror', e => errors.add(String(e.stack ?? e).slice(0, 300)));
  await page.addInitScript(() => { Element.prototype.requestPointerLock = async () => {}; }); await page.goto(`${url}?t=${hour}`, { waitUntil: 'commit', timeout: 60000 }); await page.waitForFunction(() => window.triton?.bench && window.yale?.pos && window.triton.ui, null, { timeout: 90000 });
  await page.evaluate(() => { triton.ui.play(); triton.setQuality('high'); triton.hideAvatar = true; }); await page.addStyleTag({ content: 'body > *:not(canvas), .minimap { opacity: 0 !important; }' }); await page.waitForTimeout(3000);
  for (const [id, p] of chosen(which)) {
    const pairs = [];
    for (const v of p.views ?? []) {
      await page.evaluate(({ v, hour }) => { const H = yale.heightAt, [x, z, h = 1.7] = v.from, [X, Z, u = 1.7] = v.to; triton.tod.set(hour); yale.pos.set(x, H(x, z), z); triton.freeCam = { pos: [x, H(x, z) + h, z], at: [X, H(X, Z) + u, Z] }; }, { v, hour });
      for (let i = 0; i < 10; i++) { await page.waitForTimeout(140); await page.evaluate(() => dispatchEvent(new MouseEvent('mousemove'))); } // (the nearest things come in over a few pictures)
      const jpg = await page.screenshot({ type: 'jpeg', quality: 90 }), photo = refs && v.photo && join(refs, id, v.photo); writeFileSync(join(out, `${id}-${v.n.replace(/\W+/g, '-')}.jpg`), jpg); pairs.push([v, jpg, photo && existsSync(photo) ? readFileSync(photo) : null]);
    }
    if (refs && pairs.length) { // a page of its own lays them out
      const sheet = await b.newPage({ viewport: { width: 1600, height: 200 } }), img = (q, png) => q ? `<img src="data:image/${png ? 'png' : 'jpeg'};base64,${q.toString('base64')}">` : '<i>no photograph kept</i>';
      await sheet.setContent(`<style>body{margin:0;background:#222;color:#eee;font:15px sans-serif}div{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px}img{width:100%;max-height:560px;object-fit:contain;display:block}p{grid-column:1/3;margin:6px}</style>${pairs.map(([v, g, r]) => `<div><p>${p.name}: ${v.n}${v.shot ? ' (photograph ' + v.shot + ')' : ''}</p>${img(r, /png$/i.test(v.photo ?? ''))}${img(g)}</div>`).join('')}`); await sheet.waitForTimeout(300);
      await sheet.screenshot({ path: join(out, `sheet-${id}.jpg`), type: 'jpeg', quality: 88, fullPage: true }); await sheet.close();
    }
    console.log(`${id}: ${pairs.length} pictures`);
  }
  console.log(`in ${out.replaceAll('\\', '/')}; script errors: ${errors.size}`, ...errors); await Promise.race([b.close(), new Promise(r => setTimeout(r, 1500))]); process.exit(errors.size ? 1 : 0);
} else {
  for (const [n, title] of Object.entries(batches)) {
    const L = Object.values(places).filter(p => String(p.batch) === n); if (!L.length || what && what !== n) continue; console.log(`\n${/^\d/.test(n) ? `Batch ${n}. ` : ''}${title}`);
    for (const p of L) { const open = (p.signs ?? []).filter(s => !s.cleared).length; console.log(`  ${p.state.padEnd(10)} ${p.name.padEnd(40)} ${p.address.padEnd(30)} ${[p.file, open && `${open} sign${open > 1 ? 's' : ''} to be cleared`, p.ask?.length && `${p.ask.length} question${p.ask.length > 1 ? 's' : ''}`].filter(Boolean).join(', ')}`); }
  }
}
