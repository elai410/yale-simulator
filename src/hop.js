// The courtyard run: a speedrun through the courtyards of Yale's fourteen residential colleges. (Matthew Yu's fountain hop, laid
// out on Yale: Stanford hops its fountains, here you go in and out of the colleges' gates.)
//   - The courtyards are plain until a run is on. While you stand in one, "Start college courtyard speedrun" shows (H, or click /
//     tap the prompt; only from inside a courtyard). The run starts with that courtyard already checked off.
//   - Through a run each of the fourteen wears a soft golden band of light round its lawn (one merged mesh, one material, one draw
//     call). Walking into one flashes it green, like a captured zone, with a ring sweeping out from its middle, then it settles
//     back to gold. The light is drawn by your own client only: nobody else sees it. A list of the fourteen sits under the
//     minimap with the clock; arcs round the middle of the screen point at the four nearest still to visit (the nearest one
//     strongest, with its distance), and a marker sits over it once it is in view.
//   - Visit all fourteen and the clock stops: the leaderboard opens and asks for a name. Post time sends it to /api/hop
//     (worker/index.js: no sign-in, one best time per device, names with swearing or slurs are refused). Always as a
//     copy, and when the server is not there, the board on this device (localStorage) keeps your best runs.
//   - A run with the speed dial above normal at any moment of it (triton.player.pace) shows its time but stays off the board.
//   - Hold H (or the x on the list) to give up a run.
// To switch the whole thing off: ON = false, just below (nothing is built, no key, no work per frame).
// Console: triton.hop = { start(k), cancel(), hop(k), state, courts }.
import * as THREE from 'three';

const ON = true; // <- the switch

const COURTS = [ // [key, the name on the list, x, z, half length, half width, turned by (degrees)], in the order of the shortest round (2.3 km)
  ['td', 'Timothy Dwight', 321.2, 0.8, 20.2, 13.2, -28.8], ['silliman', 'Silliman', 211.2, -34.5, 32, 28.7, -29.8],
  ['hopper', 'Grace Hopper', 14.4, 52.7, 15.1, 14, -28.7], ['berkeley', 'Berkeley', -55.9, 12, 12.6, 11.6, -28.7],
  ['trumbull', 'Trumbull', -144.3, -36.7, 15.3, 16, -29], ['saybrook', 'Saybrook', -162.5, 51.4, 14.8, 8, -28.4],
  ['branford', 'Branford', -205.5, 77.6, 31, 14.6, -28.4], ['edwards', 'Jonathan Edwards', -250.9, 157.1, 20.9, 8.7, -28.8],
  ['davenport', 'Davenport', -313.3, 16, 27.9, 14.9, -28.9], ['pierson', 'Pierson', -391, 35.5, 14.6, 24, -28.3],
  ['stiles', 'Ezra Stiles', -301, -220.8, 11.2, 21.5, 34.9], ['morse', 'Morse', -219.8, -244.9, 17.8, 17.2, 43.2],
  ['murray', 'Pauli Murray', 95.8, -576.8, 18.3, 13.9, -6.2], ['franklin', 'Benjamin Franklin', 169.4, -500.9, 23.9, 11.7, -9.5],
];
const NAME = 'College courtyards', KEY = 'KeyH', HOLD = 1.1, LOCAL = 'triton.hop.times';
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const fmt = (ms, cs = true) => { const k = cs ? 100 : 10, n = Math.max(0, Math.round(ms * k / 1000)), m = Math.floor(n / k / 60); // (rounded first: 59.996 s is 1:00.00, not 0:60.00)
  return `${m}:${((n - m * 60 * k) / k).toFixed(cs ? 2 : 1).padStart(cs ? 5 : 4, '0')}`; };

// ---------------------------------------------------------------- the golden outlines (one mesh)
const VS = /* glsl */`
attribute vec4 aA; attribute vec3 aDir; // aA: courtyard, t (0 foot .. 1 top; ring: inner .. outer), kind (0 band, 1 ring), ring radius
uniform float uTime, uCap[${COURTS.length}], uLvl[${COURTS.length}];
varying float vT, vKind, vCap, vLvl, vRing; varying vec3 vWorld;
void main(){
  int id = int(aA.x + 0.5); float age = uTime - uCap[id];
  float cap = age < 0.0 || age > 3.2 ? 0.0 : min(age / 0.12, 1.0) * (1.0 - smoothstep(1.4, 3.2, age));
  float burst = age < 0.0 || age > 1.2 ? 0.0 : sin(min(age / 1.2, 1.0) * 3.14159);
  vec3 p = position;
  if (aA.z < 0.5) p.y += aA.y * (0.7 + 0.7 * cap + 1.2 * burst);
  else { float r = aA.w * (1.0 + 1.6 * (1.0 - exp(-age * 2.4))) + aA.y * (0.35 + 0.5 * cap); p += aDir * r; }
  vT = aA.y; vKind = aA.z; vCap = cap; vLvl = uLvl[id]; vRing = age < 0.0 || age > 1.8 ? 0.0 : 1.0 - age / 1.8;
  vWorld = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const FS = /* glsl */`
uniform float uTime; varying float vT, vKind, vCap, vLvl, vRing; varying vec3 vWorld;
void main(){
  vec3 gold = vec3(1.0, 0.74, 0.18), green = vec3(0.3, 1.0, 0.45), col = mix(gold, green, vCap);
  float fade = 1.0 - smoothstep(240.0, 420.0, distance(cameraPosition, vWorld));
  float a;
  if (vKind < 0.5) {
    float band = pow(1.0 - vT, 2.0) * (0.34 + 0.05 * sin(vT * 18.0 - uTime * 2.6)), foot = 1.0 - smoothstep(0.03, 0.09, vT);
    a = min(1.0, (band + foot * 0.7) * max(vLvl, vCap * 1.3));
  } else a = (1.0 - abs(vT * 2.0 - 1.0)) * vRing * 0.7;
  gl_FragColor = vec4(col * (0.95 + 0.45 * vCap), a * fade); // under 1 at rest, so the bloom pass leaves it alone; only the capture flash blooms
}`;

// A courtyard's outline: |u / hu|^3 + |v / hv|^3 = 1 in its own axes, a rectangle with very round corners. `within` is what the line
// is of: under 1 on the lawn inside it.
const within = (f, dx, dz) => { const u = Math.abs(dx * f.c - dz * f.s) / f.hu, v = Math.abs(dx * f.s + dz * f.c) / f.hv; return u * u * u + v * v * v; };
function outlineMesh(courts, ground) {
  const SEG = 96, pos = [], A = [], D = [], idx = [];
  const strip = o => { for (let i = 0; i < SEG; i++) { const a = o + 2 * i, b = o + 2 * ((i + 1) % SEG); idx.push(a, b, b + 1, a, b + 1, a + 1); } };
  for (const f of courts) {
    const rim = Array.from({ length: SEG }, (_, i) => { const a = i / SEG * 2 * Math.PI, u = f.hu * Math.cos(a), v = f.hv * Math.sin(a), q = Math.cbrt(Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3),
      x = (u * f.c + v * f.s) / q, z = (v * f.c - u * f.s) / q; return [x, ground(f.x + x, f.z + z) - f.y, z]; });
    strip(pos.length / 3); // a band standing on the lawn, following the lie of the land
    for (const [x, y, z] of rim) { pos.push(f.x + x, f.y + y + 0.03, f.z + z, f.x + x, f.y + y + 0.03, f.z + z); A.push(f.i, 0, 0, 0, f.i, 1, 0, 0); D.push(0, 0, 0, 0, 0, 0); }
    strip(pos.length / 3); // the capture ring: the same line, swept out from the middle until it meets the band
    for (const [x, y, z] of rim) { const r = Math.hypot(x, z); for (const t of [0, 1]) { pos.push(f.x, f.y + 0.1, f.z); A.push(f.i, t, 1, r / 2.6); D.push(x / r, y / r, z / r); } }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aA', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aDir', new THREE.Float32BufferAttribute(D, 3));
  g.setIndex(idx);
  const uniforms = { uTime: { value: 0 }, uCap: { value: new Array(courts.length).fill(-1e4) }, uLvl: { value: new Array(courts.length).fill(0) } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms, transparent: true, depthWrite: false,
    side: THREE.DoubleSide }));
  mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'courtyard run outlines'; mesh.visible = false;
  return { mesh, uniforms };
}

// ---------------------------------------------------------------- styles (hud.css tokens: ink only, glass panels)
// The list has fourteen rows: they close up as the window gets lower (--row) and on a phone; a phone on its side gets two columns.
const CSS = `
.hop-list { position: fixed; left: calc(var(--mm-pad, 18px) + var(--sl, 0px)); top: calc(var(--mm-pad, 18px) + var(--st, 0px) + var(--mm, 160px) + 52px);
  --row: clamp(0px, calc((100vh - var(--mm-pad, 18px) - var(--st, 0px) - var(--mm, 160px) - 375px) / 28), 4px);
  z-index: 2; width: max(var(--mm, 160px), 212px); padding: 12px 14px 10px; font-size: 12px; pointer-events: none; transition: opacity .3s, transform .3s var(--ease); }
.hop-list.off { opacity: 0; transform: translateY(-6px); }
.hop-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.hop-head .label { font-size: 10px; white-space: nowrap; }
.hop-clock { font-size: 20px; font-variant-numeric: tabular-nums; letter-spacing: .02em; }
.hop-row { display: grid; grid-template-columns: 16px 1fr auto; align-items: center; gap: 8px; padding: var(--row) 0; border-top: 1px solid var(--hair); opacity: .66; transition: opacity .3s; white-space: nowrap; }
.hop-row.done { opacity: .9; } .hop-row.next { opacity: 1; }
.hop-row i { width: 12px; height: 12px; border-radius: 50%; border: 1px solid var(--ink); display: grid; place-items: center; font-style: normal; font-size: 9px; line-height: 1; }
.hop-row.done i { background: var(--ink); color: rgb(6 8 20 / .9); }
.hop-row.done span { text-decoration: line-through; text-decoration-color: rgb(246 238 242 / .45); }
.hop-row em { font-style: normal; font-variant-numeric: tabular-nums; opacity: .72; font-size: 11px; }
.hop-foot { margin-top: 6px; display: flex; justify-content: space-between; align-items: center; font-size: 10px; opacity: .5; letter-spacing: .06em; }
.hop-x { margin-left: auto; pointer-events: auto; appearance: none; font: inherit; color: var(--ink); background: none; border: 0; padding: 4px 2px; cursor: pointer; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
.hop-hold { height: 2px; margin-top: 6px; background: var(--ink); transform-origin: left; transform: scaleX(0); opacity: .7; }
.hop-prompt { position: fixed; left: 50%; bottom: calc(15vh + var(--sb, 0px)); z-index: 5; transform: translate(-50%, 8px); opacity: 0; pointer-events: none;
  display: flex; align-items: center; gap: 14px; padding: 12px 14px 12px 22px; border-radius: 999px; cursor: pointer; transition: opacity .25s, transform .3s var(--ease); white-space: nowrap; }
.hop-prompt.on { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
.hop-prompt b { font-weight: 300; font-size: 13px; letter-spacing: .2em; text-transform: uppercase; }
.hop-prompt small { display: block; font-size: 11px; opacity: .62; margin-top: 2px; letter-spacing: .04em; }
.hop-prompt kbd, .hop-board kbd { font: inherit; font-size: 11px; min-width: 26px; height: 26px; display: inline-grid; place-items: center; border: 1px solid rgb(246 238 242 / .45); border-radius: 7px; padding: 0 6px; }
.hop-flash { position: fixed; left: 0; right: 0; top: 30vh; z-index: 2; text-align: center; pointer-events: none; opacity: 0; color: var(--ink);
  text-shadow: 0 1px 12px rgb(6 8 20 / .45); }
.hop-flash.show { animation: hop-flash 2.4s ease-out both; }
.hop-flash b { display: block; font-weight: 300; font-size: clamp(18px, 2.4vw, 28px); letter-spacing: .18em; text-transform: uppercase; }
.hop-flash span { display: block; margin-top: 6px; font-size: 13px; letter-spacing: .12em; opacity: .75; font-variant-numeric: tabular-nums; }
@keyframes hop-flash { 0% { opacity: 0; transform: scale(.96); } 10% { opacity: 1; transform: none; } 75% { opacity: 1; } 100% { opacity: 0; } }
.hop-arrows { position: fixed; inset: 0; z-index: 2; pointer-events: none; width: 100%; height: 100%; overflow: visible; }
.hop-arrows path { fill: none; stroke: var(--ink); stroke-linecap: round; stroke-linejoin: round; }
.hop-arrows text { fill: var(--ink); font-size: 12px; letter-spacing: .08em; text-anchor: middle; dominant-baseline: middle; font-variant-numeric: tabular-nums; }
.hop-arrows g { filter: drop-shadow(0 1px 3px rgb(6 8 20 / .55)); }
.hop-board { position: fixed; left: 50%; top: 50%; z-index: 6; width: min(380px, calc(100vw - 32px)); max-height: calc(100vh - 48px); overflow: auto; padding: 22px 22px 18px;
  transform: translate(-50%, -48%); opacity: 0; pointer-events: none; transition: opacity .3s, transform .35s var(--ease); text-align: center; }
.hop-board.on { opacity: 1; transform: translate(-50%, -50%); pointer-events: auto; }
.hop-board h2 { margin: 6px 0 14px; font-weight: 300; font-size: 40px; font-variant-numeric: tabular-nums; letter-spacing: .02em; }
.hop-board .sub { font-size: 12px; opacity: .7; margin-bottom: 14px; }
.hop-board ol { list-style: none; margin: 0 0 14px; padding: 0; text-align: left; font-size: 13px; }
.hop-board li { display: grid; grid-template-columns: 26px 1fr auto; gap: 8px; padding: 7px 4px; border-top: 1px solid var(--hair); opacity: .72; }
.hop-board li.none { display: block; text-align: center; }
.hop-board li.me { opacity: 1; background: rgb(246 238 242 / .07); border-radius: 8px; }
.hop-board li b { font-weight: 300; opacity: .6; font-variant-numeric: tabular-nums; } .hop-board li em { font-style: normal; font-variant-numeric: tabular-nums; }
.hop-board li span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hop-board .note { font-size: 11px; opacity: .55; margin: -6px 0 14px; }
.hop-name { margin: 0 0 14px; } .hop-name-row { display: flex; gap: 8px; margin-bottom: 8px; } .hop-name .field { flex: 1 1 0; min-width: 0; } .hop-name .btn { flex: none; } .hop-name .note { margin: 0; }
.hop-board .btns { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
body:not(.in-game) :is(.hop-list, .hop-prompt, .hop-flash, .hop-arrows, .hop-board) { visibility: hidden !important; }
body .hop-warm.hop-warm.hop-warm { visibility: visible !important; opacity: .01 !important; transition: none; }
@media (max-width: 560px) { .hop-list { --row: 0px; width: max(var(--mm, 108px), 162px); padding: 9px 10px 8px; font-size: 10px; } .hop-clock { font-size: 16px; } .hop-head .label { font-size: 9px; letter-spacing: .1em; }
  .hop-row { grid-template-columns: 12px 1fr auto; gap: 6px; } .hop-row i { width: 10px; height: 10px; font-size: 8px; } .hop-row em { font-size: 10px; }
  .hop-prompt { bottom: calc(190px + var(--sb, 0px)); } .hop-prompt b { font-size: 11px; letter-spacing: .14em; } }
@media (max-height: 520px) and (min-width: 561px) { .hop-list { width: 372px; font-size: 11px; } .hop-rows { display: grid; grid-auto-flow: column; grid-template: repeat(7, auto) / 1fr 1fr; column-gap: 18px; } .hop-row { grid-template-columns: 14px 1fr auto; gap: 6px; } }
`;

export function courtyardRun(yale, triton) {
  if (!ON) return;
  const ground = yale.heightAt, courts = COURTS.map(([key, name, x, z, hu, hv, deg], i) => { const a = deg * Math.PI / 180; return { i, key, name, x, z, y: ground(x, z), hu, hv, c: Math.cos(a), s: Math.sin(a), dist: 0 }; });
  const N = courts.length, { mesh, uniforms } = outlineMesh(courts, ground);
  triton.scene.add(mesh); triton.world?.noCast?.push(mesh);

  // ---- DOM
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const style = el('style'); style.textContent = CSS; document.head.append(style);
  const list = el('div', 'hop-list glass off'), head = el('div', 'hop-head'), clock = el('div', 'hop-clock', '0:00.0'), body = el('div', 'hop-rows');
  head.append(el('div', 'label', 'Courtyards'), clock);
  const rows = courts.map(f => { const r = el('div', 'hop-row'), i = el('i'), em = el('em'); r.append(i, el('span', '', f.name), em); return { r, i, em, state: '', value: null }; });
  const foot = el('div', 'hop-foot'), giveUp = el('button', 'hop-x', '× give up'), hold = el('div', 'hop-hold');
  foot.append(el('span', 'key-hint', 'Hold H to give up'), giveUp); body.append(...rows.map(r => r.r));
  list.append(head, body, foot, hold);
  const prompt = el('div', 'hop-prompt glass'), promptText = el('div');
  const promptB = el('b', '', 'Start college courtyard speedrun'), promptS = el('small');
  promptText.append(promptB, promptS); prompt.append(promptText, el('kbd', '', 'H'));
  const flash = el('div', 'hop-flash'), flashB = el('b'), flashS = el('span'); flash.append(flashB, flashS);
  const NS = 'http://www.w3.org/2000/svg', svgEl = t => document.createElementNS(NS, t), svg = svgEl('svg'); svg.setAttribute('class', 'hop-arrows');
  const turn = g => g.transform.baseVal.appendItem(svg.createSVGTransform()); // moved through this object: no string to build and parse each frame
  const arrows = courts.map(() => { const g = svgEl('g'), arc = svgEl('path'), chev = svgEl('path'); g.append(arc, chev); svg.append(g); return { g, arc, chev, tf: turn(g), on: true, near: null, op: 0, deg: null }; });
  const tag = svgEl('text'), mark = svgEl('g'), markP = svgEl('path'), markT = svgEl('text'), tagAt = turn(tag), markAt = turn(mark);
  markP.setAttribute('d', 'M0 -9 L7 0 L0 9 L-7 0 Z'); markP.setAttribute('stroke-width', '1.6'); markT.setAttribute('y', '-20'); tag.style.opacity = 0.9;
  mark.append(markP, markT); svg.append(tag, mark);
  const board = el('div', 'hop-board glass');
  document.body.append(list, prompt, flash, svg, board);

  // ---- state
  const S = { run: null, prompt: null, inside: null, nearest: null, holdT: 0, held: false, boardOpen: false, last: null, posted: false };
  const now = () => performance.now();
  const P2 = new THREE.Vector3();

  const showFlash = (b, s) => { flashB.textContent = b; flashS.textContent = s; flash.classList.remove('show'); void flash.offsetWidth; flash.classList.add('show'); };
  const capture = f => { uniforms.uCap.value[f.i] = uniforms.uTime.value; };

  function hop(f) {
    const R = S.run;
    if (!R) { if (!S.boardOpen) { S.prompt = { f }; promptS.textContent = `${f.name} visited. Visit all ${N} as fast as you can.`; prompt.classList.add('on'); } return; }
    if (R.done.has(f.key)) return;
    const t = now() - R.t0; R.done.set(f.key, t); capture(f);
    if (R.done.size >= N) return finish(t);
    showFlash(f.name, `${R.done.size} / ${N}   ·   ${fmt(t)}`);
    renderList();
  }
  function start() { // only from inside a courtyard: the one you stand in is the one checked off
    const f = S.inside; if (!f || S.run || S.boardOpen) return;
    S.run = { t0: now(), done: new Map([[f.key, 0]]), first: f.key, fast: triton.player.pace > 1 }; S.prompt = null; prompt.classList.remove('on'); capture(f);
    for (const r of rows) r.state = r.value = null;
    list.classList.remove('off'); showFlash(NAME, S.run.fast ? 'Go!   Speed dial up: off the board' : `Go!   ${N - 1} to go`); renderList();
  }
  function cancel() {
    if (!S.run) return;
    S.run = null; list.classList.add('off'); hideArrows(); showFlash('Run abandoned', 'Step into any courtyard to try again');
  }
  function renderList() { // four times a second through a run: only what has changed is written
    const R = S.run; if (!R) return;
    for (const f of courts) {
      const row = rows[f.i], t = R.done.get(f.key), done = t !== undefined, state = done ? ' done' : S.nearest === f ? ' next' : '', value = done ? -1 : Math.round(f.dist);
      if (row.state !== state) { row.state = state; row.r.className = 'hop-row' + state; row.i.textContent = done ? '✓' : ''; }
      if (row.value !== value) { row.value = value; row.em.textContent = done ? (f.key === R.first ? 'start' : fmt(t, false)) : `${value} m`; }
    }
  }

  // ---- the leaderboard
  const online = !!document.querySelector('meta[name=mp]');
  const myName = () => (store.get('triton.name') ?? '').trim(); // never the sign-in email: a leaderboard name is public
  const local = () => { try { const a = JSON.parse(store.get(LOCAL) ?? store.get(LOCAL + '.regular') ?? '[]'); return Array.isArray(a) ? a.filter(e => Number.isFinite(e?.ms)) : []; } catch { return []; } };
  async function remote(method, body) {
    if (!online) return null;
    try { const r = await fetch('/api/hop', method === 'GET' ? { headers: { accept: 'application/json' } } : { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) { if (method !== 'GET') { const j = await r.json().catch(() => null); return { error: j?.error || 'failed' }; } return null; }
      const j = await r.json(); return Array.isArray(j?.times) ? j.times : null; } catch { return method === 'GET' ? null : { error: 'offline' }; }
  }
  async function finish(ms) {
    const R = S.run; S.run = null; list.classList.add('off'); hideArrows();
    const entry = { name: myName() || 'You', ms: Math.round(ms), at: Date.now(), me: true };
    const mine = local(), prevBest = mine.length ? Math.min(...mine.map(e => e.ms)) : Infinity;
    if (!R.fast) { mine.push({ name: entry.name, ms: entry.ms, at: entry.at }); mine.sort((a, b) => a.ms - b.ms); store.set(LOCAL, JSON.stringify(mine.slice(0, 20))); }
    S.last = { ...entry, fast: R.fast, best: entry.ms < prevBest, prevBest, route: [...R.done.keys()] }; S.posted = false;
    showFlash('All courtyards visited', fmt(ms));
    openBoard();
  }
  const device = () => { let d = store.get('triton.hop.dev'); // a random id for this browser: the board keeps one best time per device
    if (!/^[0-9a-f]{32}$/.test(d ?? '')) { d = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('triton.hop.dev', d); } return d; };
  const NAME_ERR = { name: 'That name is not allowed. Pick another.', time: 'That time could not be posted.', 'slow down': 'Too many tries. Wait a minute.', offline: 'Could not reach the board. Try again.' };
  async function post(name) { // the name typed on the board; the server checks it for swearing and slurs before it is listed
    const L = S.last; if (!L || L.fast || S.posted || S.posting) return;
    name = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!name) { S.nameErr = 'Enter a name to post your time.'; return renderBoard(S.times, false); }
    S.posting = true; S.nameErr = ''; renderBoard(S.times, false);
    const r = await remote('POST', { ms: L.ms, name, dev: device() });
    S.posting = false;
    if (!Array.isArray(r)) { S.nameErr = NAME_ERR[r?.error] ?? 'Could not post. Try again.'; S.draft = name; if (S.boardOpen) renderBoard(S.times, false); return; }
    S.posted = true; L.name = name; S.draft = null;
    if (!(store.get('triton.name') ?? '').trim()) store.set('triton.name', name);
    const mine = local(), e = mine.find(e => e.at === L.at); if (e) { e.name = name; store.set(LOCAL, JSON.stringify(mine)); }
    if (S.boardOpen) renderBoard(r, false);
  }
  async function openBoard() {
    S.boardOpen = true; S.prompt = null; prompt.classList.remove('on');
    if (document.pointerLockElement) document.exitPointerLock();
    renderBoard(null, true);
    const times = await remote('GET');
    if (S.boardOpen) renderBoard(times, false);
  }
  function closeBoard() {
    if (!S.boardOpen) return; S.boardOpen = false; board.classList.remove('on');
    if (!triton.title) triton.requestLock?.();
  }
  function renderBoard(times, loading) {
    const L = S.last; board.textContent = ''; S.times = times;
    const lab = el('div', 'label', NAME);
    const big = el('h2', '', L ? fmt(L.ms) : '–');
    const isGlobal = !!times;
    let rowsData = isGlobal ? times.map(e => ({ name: String(e.name ?? '').slice(0, 24) || 'Anonymous', ms: +e.ms, me: L && S.posted && +e.ms === L.ms && String(e.name) === L.name }))
      : local().map(e => ({ ...e, me: L && e.at === L.at }));
    rowsData = rowsData.filter(e => Number.isFinite(e.ms)).sort((a, b) => a.ms - b.ms);
    const ol = el('ol'); let shownMe = false;
    rowsData.slice(0, 10).forEach((e, i) => { const li = el('li', e.me ? 'me' : ''); if (e.me) shownMe = true;
      li.append(el('b', '', String(i + 1)), el('span', '', e.name), el('em', '', fmt(e.ms))); ol.append(li); });
    if (L && !shownMe) { const rank = rowsData.findIndex(e => e.me); if (rank >= 0) { const li = el('li', 'me'); li.append(el('b', '', String(rank + 1)), el('span', '', rowsData[rank].name), el('em', '', fmt(rowsData[rank].ms))); ol.append(li); } }
    const btns = el('div', 'btns');
    let form = null;
    if (online && L && !L.fast && !S.posted) { // name your run: it goes on the campus board once the server accepts the name
      form = el('form', 'hop-name'); const inp = el('input', 'field'), go = el('button', 'btn solid', S.posting ? 'Posting' : 'Post time'), msg = el('div', 'note', S.nameErr || 'Enter a name to put this run on the campus board.');
      inp.type = 'text'; inp.maxLength = 24; inp.placeholder = 'Your name'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.value = S.draft ?? myName(); inp.disabled = go.disabled = !!S.posting;
      inp.oninput = () => { S.draft = inp.value; }; go.type = 'submit';
      form.onsubmit = e => { e.preventDefault(); post(inp.value); };
      const line = el('div', 'hop-name-row'); line.append(inp, go); form.append(line, msg);
      if (!loading && !S.posting) setTimeout(() => { if (S.boardOpen && document.activeElement?.tagName !== 'INPUT') inp.focus({ preventScroll: true }); }, 60);
    }
    const done = el('button', 'btn solid', 'Done'); done.onclick = closeBoard; btns.append(done);
    if (!rowsData.length && !loading) ol.append(el('li', 'none', 'No runs yet'));
    board.append(lab, big, ...(form ? [form] : L?.fast ? [el('div', 'note', 'The speed dial was up, so this run stays off the board.')] : []), ol, btns);
    board.classList.add('on');
  }

  // ---- input: H starts from the prompt; held during a run, gives up
  const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? '') || e.target?.isContentEditable;
  addEventListener('keydown', e => {
    if (typing(e) && !(S.boardOpen && e.code === 'Escape')) return;
    if (S.boardOpen && (e.code === 'Escape' || e.code === 'Enter')) { e.preventDefault(); e.stopImmediatePropagation(); closeBoard(); return; }
    if (e.code !== KEY || e.repeat || triton.title) return;
    if (!S.run) { start(); return; }
    if (S.run) { S.held = true; S.holdT = 0; }
  }, true);
  addEventListener('keyup', e => { if (e.code === KEY) S.held = false; });
  addEventListener('blur', () => { S.held = false; });
  prompt.addEventListener('click', () => start());
  giveUp.addEventListener('click', cancel);

  // ---- direction arcs (like hit markers, but pointing where to go), for the four nearest: the most a fountain hop ever showed
  let W = 0, H = 0, RAD = 0;
  const resize = () => { W = innerWidth; H = innerHeight; RAD = Math.min(W, H) * 0.3; svg.setAttribute('viewBox', `${-W / 2} ${-H / 2} ${W} ${H}`);
    const a = 0.3, at = (r, t) => `${(r * Math.sin(t)).toFixed(1)} ${(-r * Math.cos(t)).toFixed(1)}`;
    for (const A of arrows) { A.arc.setAttribute('d', `M${at(RAD, -a)} A${RAD} ${RAD} 0 0 1 ${at(RAD, a)}`);
      A.chev.setAttribute('d', `M${at(RAD + 6, -0.06)} L${at(RAD + 16, 0)} L${at(RAD + 6, 0.06)}`); } };
  resize(); addEventListener('resize', resize);
  const show = (o, e, on) => { if (o.on !== on) { o.on = on; e.style.display = on ? '' : 'none'; } }, tagS = { on: true }, markS = { on: true };
  const hideArrows = () => { for (const A of arrows) show(A, A.g, false); show(tagS, tag, false); show(markS, mark, false); };
  hideArrows();
  // The first frosted panel to fade in held a frame for 70-90 ms (the browser builds its blur then), just as you ran into a courtyard.
  // So all of it is drawn once now, at one part in a hundred, for eight frames behind the title.
  const warm = on => { for (const e of [list, prompt, flash, svg, board]) e.classList.toggle('hop-warm', on); show(arrows[0], arrows[0].g, on); };
  let left = 8; const warmed = () => { if (left--) requestAnimationFrame(warmed); else warm(false); };
  warm(true); warmed();

  const next = [null, null, null, null]; // the nearest courtyards still to visit, nearest first
  let tick = 0, tenths = -1, bar = 0, metres = -1;
  function update(dt) { // no strings, no closures and no DOM writes in here unless something on the screen changes
    const U = uniforms, L = U.uLvl.value; U.uTime.value += dt;
    const R = S.run, pl = triton.player;
    // plain courtyards until a run is on: then the course lights up (gold).
    // (Your own client draws it: other players never see your outlines or flashes.)
    if (R || mesh.visible) {
      let lit = false; const k = 1 - Math.exp(-5 * dt);
      for (let i = 0; i < N; i++) { const f = courts[i], want = R ? (R.done.has(f.key) ? 0.15 : S.nearest === f ? 1 : 0.5) : 0;
        L[i] += (want - L[i]) * k; if (L[i] > 0.01 || U.uTime.value - U.uCap.value[i] < 3.3) lit = true; }
      mesh.visible = lit;
    }
    if (triton.title || !pl?.pos) { S.inside = null; return; }
    // where you are: on the lawn of a courtyard (feet near the ground, inside its line), and how far from the line of each other one
    const p = pl.pos; let f = null; next.fill(null);
    for (let i = 0; i < N; i++) { const c = courts[i], dx = p.x - c.x, dz = p.z - c.z, q = within(c, dx, dz);
      if (q < 1) { c.dist = 0; if (p.y - ground(p.x, p.z) < 1.5) f = c; } else if (R) c.dist = Math.sqrt(dx * dx + dz * dz) * (1 - 1 / Math.cbrt(q));
      if (R && !R.done.has(c.key)) for (let q = c, k = 0; q && k < 4; k++) if (!next[k] || q.dist < next[k].dist) { const w = next[k]; next[k] = q; q = w; } }
    if (f && f !== S.inside) hop(f);
    S.inside = f;
    if (S.prompt && !f) { S.prompt = null; prompt.classList.remove('on'); } // out through the gate: no start (H only counts in a courtyard)
    if (!R || R !== S.run) return;
    if (!R.fast && pl.pace > 1) { R.fast = true; showFlash('Speed dial up', 'This run stays off the board'); }
    // the clock, the hold-to-give-up bar
    const t = Math.floor((now() - R.t0) / 100); if (t !== tenths) { tenths = t; clock.textContent = fmt(t * 100, false); }
    if (S.held) { S.holdT += dt; if (S.holdT >= HOLD) { S.held = false; S.holdT = bar = 0; hold.style.transform = 'scaleX(0)'; return cancel(); } }
    else if (S.holdT) S.holdT = Math.max(0, S.holdT - dt * 3);
    if (S.holdT !== bar) { bar = S.holdT; hold.style.transform = `scaleX(${(bar / HOLD).toFixed(3)})`; }
    // the nearest remaining courtyard
    const near = next[0], changed = near !== S.nearest; S.nearest = near;
    if (changed || (tick += dt) > 0.25) { tick = 0; renderList(); }
    // arcs round the middle of the screen, and a marker over the nearest once it is in view
    const cam = triton.camera, e = cam.position; cam.getWorldDirection(P2); const fx = P2.x, fz = P2.z, fl = Math.sqrt(fx * fx + fz * fz) || 1;
    for (let i = 0; i < N; i++) {
      const f = courts[i], A = arrows[i];
      if (!next.includes(f)) { show(A, A.g, false); continue; }
      const dx = f.x - e.x, dz = f.z - e.z, ang = Math.atan2((dx * -fz + dz * fx) / fl, (dx * fx + dz * fz) / fl), deg = Math.round(ang * 1800 / Math.PI) / 10;
      const isNear = f === near;
      P2.set(f.x, f.y + 2.2, f.z).project(cam);
      const inView = P2.z < 1 && Math.abs(P2.x) < 0.88 && Math.abs(P2.y) < 0.82;
      const op = isNear ? (inView ? 0.25 : 0.95) : (inView ? 0.12 : 0.38);
      show(A, A.g, true); if (A.deg !== deg) { A.deg = deg; A.tf.setRotate(deg, 0, 0); } if (A.op !== op) A.g.style.opacity = A.op = op;
      if (A.near !== isNear) { A.near = isNear; A.arc.setAttribute('stroke-width', isNear ? 4 : 2.5); A.chev.setAttribute('stroke-width', isNear ? 3 : 2); }
      if (isNear) {
        const d = Math.round(f.dist); if (d !== metres) { metres = d; markT.textContent = tag.textContent = `${d} m`; }
        if (inView) markAt.setTranslate(P2.x * W / 2, -P2.y * H / 2); else { const r = RAD + 34; tagAt.setTranslate(r * Math.sin(ang), -r * Math.cos(ang)); }
        show(markS, mark, inView); show(tagS, tag, !inView);
      }
    }
  }
  triton.onFrame(dt => update(dt));
  triton.hop = { courts, state: S, start: k => { S.inside = courts.find(f => f.key === k) ?? courts[0]; start(); }, cancel, hop: k => hop(courts.find(f => f.key === k)), board: openBoard, close: closeBoard, mesh };
}
