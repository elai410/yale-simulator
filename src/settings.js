// Settings: the one panel in the game. The gear (top right) or Esc opens it; its footer also leads to the character
// editor, the account panel and the main menu (ui.js). Tabs: Controls (every key, rebindable), Display, and whatever
// else registers a section (net.js adds Online). Choices live in localStorage ('triton.settings').
// kit.js reads the keys every frame through the returned object.

const ACTIONS = [
  { id: 'forward', group: 'Move', name: 'Forward', def: 'KeyW', alt: 'ArrowUp' },
  { id: 'back', group: 'Move', name: 'Back', def: 'KeyS', alt: 'ArrowDown' },
  { id: 'left', group: 'Move', name: 'Left', def: 'KeyA', alt: 'ArrowLeft' },
  { id: 'right', group: 'Move', name: 'Right', def: 'KeyD', alt: 'ArrowRight' },
  { id: 'sprint', group: 'Move', name: 'Sprint', def: 'ShiftLeft' },
  { id: 'jump', group: 'Move', name: 'Jump', def: 'Space' },
  { id: 'slower', group: 'Move', name: 'Run slower', def: 'Minus' },
  { id: 'faster', group: 'Move', name: 'Run faster', def: 'Equal' },
  { id: 'ride', group: 'Scooter', name: 'Get on / off', def: 'KeyE' },
  { id: 'bike', group: 'Scooter', name: 'Call scooter', def: 'KeyB' },
  { id: 'view', group: 'Camera', name: 'Next view', def: 'KeyF' },
  { id: 'shoulder', group: 'Camera', name: 'Swap shoulder', def: 'KeyQ' },
  { id: 'firstperson', group: 'Camera', name: 'First person', def: 'KeyV' },
  { id: 'map', group: 'World', name: 'Open map', def: 'KeyM' },
  { id: 'minimap', group: 'World', name: 'Minimap north-up', def: 'KeyY' },
  { id: 'fps', group: 'World', name: 'Show FPS', def: 'Backquote' },
  { id: 'chat', group: 'Online', name: 'Chat bubble', def: 'Slash' },
  { id: 'note', group: 'Online', name: 'Leave a note', def: 'KeyN' },
  { id: 'globalchat', group: 'Online', name: 'Campus chat', def: 'Enter' },
  { id: 'tag', group: 'Online', name: 'Challenge to tag', def: 'KeyT' },
];
const GROUPS = ['Move', 'Scooter', 'Camera', 'World', 'Online'];

let printed = null; navigator.keyboard?.getLayoutMap?.().then(m => { printed = m; }, () => {}); // what stands on the player's own keyboard (Chrome, Edge); elsewhere the American names
const capital = c => (c.toUpperCase().length > 1 ? c : c.toUpperCase()).replace('-', '−'); // (ß stays ß)
const label = code => !code ? '—' : printed?.get(code)?.trim() ? capital(printed.get(code)) : code.startsWith('Key') ? code.slice(3) : code.startsWith('Digit') ? code.slice(5)
  : code.startsWith('Mouse') ? ['Left click', 'Middle click', 'Right click'][+code.slice(5)] ?? code
  : ({ Space: 'Space', ShiftLeft: 'L Shift', ShiftRight: 'R Shift', ControlLeft: 'L Ctrl', ControlRight: 'R Ctrl', AltLeft: 'L Alt', AltRight: 'R Alt',
    MetaLeft: 'L Cmd', MetaRight: 'R Cmd', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Tab: 'Tab', CapsLock: 'Caps', Comma: ',', Period: '.', Backquote: '`', Minus: '−', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Slash: '/', Semicolon: ';', Quote: "'", Enter: 'Enter' })[code] ?? code;

const CSS = `
.set-gear { position: fixed; top: calc(12px + var(--st)); right: calc(12px + var(--sr)); z-index: 6; width: 44px; height: 44px; display: grid; place-items: center; cursor: pointer;
  border-radius: 50%; border: 1px solid var(--line); background: var(--glass); backdrop-filter: var(--blur); -webkit-backdrop-filter: var(--blur);
  color: var(--ink); transition: transform .45s var(--ease), background .2s, opacity .3s; padding: 0; }
.set-gear:hover { background: rgb(246 238 242 / .12); transform: rotate(60deg); }
.set-gear svg { width: 20px; height: 20px; }
body.playing .set-gear { opacity: .55; }
.set-panel { position: fixed; top: calc(66px + var(--st)); right: calc(12px + var(--sr)); z-index: 6; width: min(380px, calc(100vw - 24px - var(--sl) - var(--sr)));
  max-height: calc(100vh - 82px - var(--st) - var(--sb)); max-height: calc(100dvh - 82px - var(--st) - var(--sb)); overflow: auto; overscroll-behavior: contain; scrollbar-width: none;
  padding: 20px 20px 16px; color: var(--ink); background: var(--glass); backdrop-filter: var(--blur); -webkit-backdrop-filter: var(--blur);
  border: 1px solid var(--line); border-radius: 14px; transform-origin: top right; transition: opacity .2s, transform .3s var(--ease), visibility 0s; }
.set-panel::-webkit-scrollbar { display: none; }
.set-panel.hidden { opacity: 0; transform: scale(.97) translateY(-6px); pointer-events: none; visibility: hidden; transition: opacity .2s, transform .3s var(--ease), visibility 0s .3s; }
.set-panel h2 { margin: 0 0 16px; font-size: 12px; font-weight: 300; letter-spacing: .32em; text-transform: uppercase; opacity: .62; }
.set-sw { position: relative; flex: none; width: 40px; height: 22px; border-radius: 11px; border: 1px solid var(--line); background: rgb(246 238 242 / .06); transition: background .2s, border-color .2s; cursor: pointer; }
.set-sw::after { content: ''; position: absolute; left: 3px; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--ink); opacity: .45; transition: transform .25s var(--ease), opacity .2s; }
.set-sw.on { background: rgb(246 238 242 / .3); border-color: rgb(246 238 242 / .5); } .set-sw.on::after { transform: translateX(18px); opacity: 1; }
.set-keys { display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; align-items: center; font-size: 14px; }
.set-key { min-width: 92px; min-height: 30px; padding: 4px 10px; font: inherit; font-size: 12px; letter-spacing: .06em; color: var(--ink); text-align: center;
  background: rgb(246 238 242 / .06); border: 1px solid var(--line); border-radius: 8px; cursor: pointer; transition: background .2s, border-color .2s; }
.set-key:hover { background: rgb(246 238 242 / .14); }
.set-key.wait { background: rgb(246 238 242 / .28); border-color: var(--ink); animation: setPulse .8s infinite alternate; }
.set-key.warn { border-style: dashed; border-color: rgb(246 238 242 / .6); }
@keyframes setPulse { to { background: rgb(246 238 242 / .1); } }
.set-msg { min-height: 16px; margin-top: 10px; font-size: 13px; font-style: italic; opacity: .8; }
.set-foot { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; padding-top: 14px; border-top: 1px solid var(--hair); }
.set-foot .btn { flex: 1 1 auto; min-height: 40px; padding: 0 14px; font-size: 11px; letter-spacing: .22em; text-indent: .22em; }
.set-tabs { display: flex; gap: 16px; margin: 0 0 16px; border-bottom: 1px solid var(--hair); overflow-x: auto; scrollbar-width: none; }
.set-tabs button { flex: none; padding: 0 0 9px; font: inherit; font-size: 11px; letter-spacing: .24em; text-transform: uppercase; color: var(--ink); opacity: .55; background: none; border: 0;
  border-bottom: 1px solid transparent; margin-bottom: -1px; cursor: pointer; transition: opacity .2s; }
.set-tabs button:hover { opacity: 1; } .set-tabs button.on { opacity: 1; border-color: var(--ink); }
.set-rows { display: grid; gap: 12px; font-size: 14px; }
.set-row { display: grid; grid-template-columns: 128px 1fr; align-items: center; gap: 12px; min-height: 30px; }
.set-row input[type=range] { width: 100%; accent-color: var(--ink); }
.set-row select, .set-row input[type=text] { width: 100%; min-height: 34px; padding: 4px 10px; font: inherit; font-size: 14px; color: var(--ink); background: rgb(246 238 242 / .06); border: 1px solid var(--line); border-radius: 8px; outline: none; }
.set-row select option { color: #111; }
.set-row .set-sw { justify-self: start; }
.set-row b { font-weight: 300; font-size: 12px; opacity: .62; font-variant-numeric: tabular-nums; }
.set-range { display: grid; grid-template-columns: 1fr 46px; gap: 8px; align-items: center; }
.set-note { font-size: 13px; font-style: italic; opacity: .7; line-height: 1.4; }
.set-keys h4 { grid-column: 1 / -1; margin: 10px 0 0; font-size: 10px; font-weight: 300; letter-spacing: .3em; text-transform: uppercase; opacity: .62; }
.set-keys h4:first-child { margin-top: 0; }
@media (max-width: 520px) { .set-panel { left: calc(12px + var(--sl)); width: auto; } .set-row { grid-template-columns: 108px 1fr; } }
`;

export function createSettings({ pauseMenu = false, resume = () => {} } = {}) {
  const store = { get() { try { return JSON.parse(localStorage.getItem('triton.settings') ?? localStorage.getItem('triton.fun')) ?? {}; /* (the second: how they were kept until 23 December 2026) */ } catch { return {}; } },
    set(v) { try { localStorage.setItem('triton.settings', JSON.stringify(v)); } catch {} } };
  const saved = store.get();
  const S = {
    keys: Object.fromEntries(ACTIONS.map(a => [a.id, saved.keys?.[a.id] ?? a.def])),
    camMotion: Number.isFinite(saved.camMotion) ? saved.camMotion : null, // how much the camera moves like an operated one (1 = default); null: not chosen
  };
  // until the player chooses, the system's "reduce motion" preference decides (off for those who asked for less)
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const save = () => store.set(S);
  const ALT = Object.fromEntries(ACTIONS.filter(a => a.alt).map(a => [a.id, a.alt]));

  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const gear = document.createElement('button');
  gear.className = 'set-gear'; gear.title = 'Settings (Esc)'; gear.setAttribute('aria-label', 'Settings');
  gear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.54V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.54-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.08a1.7 1.7 0 0 0 1-1.54V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.08a1.7 1.7 0 0 0 1.54 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z"/></svg>';
  const panel = document.createElement('div');
  panel.className = 'set-panel hidden';
  document.body.append(gear, panel);

  // extra tabs: { id: { title, rows } }. A row is { type: 'select' | 'range' | 'toggle' | 'text' | 'note', label, get, set, ... }
  const sections = {}, actions = []; let tab = 'controls', note = '', capture = null; // actions: footer buttons other modules add (ui.js: Character, Account, Main menu)
  const clashOf = id => { // the other actions on this action's key
    const c = S.keys[id];
    return ACTIONS.filter(a => a.id !== id && (S.keys[a.id] === c || a.alt === c)).map(a => a.name.toLowerCase());
  };
  const keyBtn = id => { const clash = clashOf(id);
    return `<button class="set-key ${capture === id ? 'wait' : ''} ${clash.length ? 'warn' : ''}" data-key="${id}" title="${clash.length ? 'also: ' + clash.join(', ') : ''}">${capture === id ? 'press a key…' : label(S.keys[id])}</button>`; };
  const controlsHTML = () => `<div class="set-keys">${GROUPS.map(g => `<h4>${g}</h4>${ACTIONS.filter(a => a.group === g).map(a => `<span>${a.name}</span>${keyBtn(a.id)}`).join('')}`).join('')}</div>`;
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const rowHTML = (r, i) => {
    if (r.type === 'note') return `<div class="set-note" data-note="${i}">${esc(r.get())}</div>`;
    const v = r.get();
    const ctl = r.type === 'select' ? `<select data-i="${i}">${r.options.map(([o, n]) => `<option value="${esc(o)}" ${String(o) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`
      : r.type === 'range' ? `<div class="set-range"><input type="range" data-i="${i}" min="${r.min}" max="${r.max}" step="${r.step}" value="${v}"><b>${esc(r.fmt ? r.fmt(v) : v)}</b></div>`
      : r.type === 'text' ? `<input type="text" data-i="${i}" maxlength="${r.max ?? 24}" spellcheck="false" autocomplete="off" value="${esc(v)}" placeholder="${esc(r.placeholder ?? '')}">`
      : `<div class="set-sw ${v ? 'on' : ''}" data-i="${i}" role="switch" aria-checked="${!!v}"></div>`;
    return `<label class="set-row"><span>${esc(r.label)}</span>${ctl}</label>`;
  };
  const render = () => {
    const tabs = [['controls', 'Controls'], ...Object.entries(sections).map(([id, s]) => [id, s.title])];
    const body = tab === 'controls' ? controlsHTML() : `<div class="set-rows">${sections[tab].rows.map(rowHTML).join('')}</div>`;
    panel.innerHTML = `<h2>Settings</h2><div class="set-tabs">${tabs.map(([id, n]) => `<button data-tab="${id}" class="${id === tab ? 'on' : ''}">${n}</button>`).join('')}</div>${body}
      <div class="set-msg">${note}</div>
      <div class="set-foot">${actions.map((a, i) => `<button class="btn" data-act="${i}">${esc(a.label())}</button>`).join('')}${tab === 'controls' ? '<button class="btn" data-reset>Reset keys</button>' : ''}<button class="btn solid" data-close>${pauseMenu ? 'Resume' : 'Close'}</button></div>`;
  };
  panel.addEventListener('click', e => {
    const row = e.target.closest('.set-sw[data-i]');
    if (row) { e.preventDefault(); const r = sections[tab].rows[+row.dataset.i]; r.set(!r.get()); render(); return; }
    const t = e.target.closest('[data-key],[data-reset],[data-close],[data-tab],[data-act]'); if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; capture = null; note = ''; render(); return; }
    if (t.dataset.act) { open(false); actions[+t.dataset.act].run(); return; }
    if (t.dataset.key) { capture = capture === t.dataset.key ? null : t.dataset.key; note = ''; }
    else if (t.dataset.reset !== undefined) { for (const a of ACTIONS) S.keys[a.id] = a.def; capture = null; note = 'keys reset'; }
    else if (t.dataset.close !== undefined) { close(); return; }
    save(); render();
  });
  const onField = e => {
    const el = e.target; if (el.dataset?.i === undefined || !sections[tab]) return;
    const r = sections[tab].rows[+el.dataset.i]; if (!r || r.type === 'toggle') return;
    if (e.type === 'input' && r.type === 'text') return; // names commit on change, not per letter
    const v = r.type === 'range' ? +el.value : el.value; r.set(v);
    if (r.type === 'range') el.parentElement.querySelector('b').textContent = r.fmt ? r.fmt(v) : v;
  };
  panel.addEventListener('input', onField); panel.addEventListener('change', onField);
  const bind = code => {
    const a = capture; capture = null;
    if (code !== 'Escape') {
      S.keys[a] = code;
      const clash = clashOf(a);
      note = clash.length ? `${label(code)} also does: ${clash.join(', ')}` : '';
      save();
    }
    render();
  };
  // capture phase on window runs before the game's own key handlers, so a key being bound never also acts
  addEventListener('keydown', e => { if (!capture) return; e.preventDefault(); e.stopImmediatePropagation(); bind(e.code); }, true);
  addEventListener('mousedown', e => { if (!capture || e.target.closest?.('.set-key')) return; e.preventDefault(); e.stopImmediatePropagation(); bind('Mouse' + e.button); }, true);

  let isOpen = false, openedAt = 0;
  const open = v => {
    isOpen = v; capture = null; note = ''; openedAt = performance.now();
    panel.classList.toggle('hidden', !v);
    if (v && document.pointerLockElement) document.exitPointerLock();
    render();
  };
  const close = () => { open(false); if (pauseMenu) resume(); };
  gear.addEventListener('click', e => { e.stopPropagation(); isOpen ? close() : open(true); });
  gear.addEventListener('mousedown', e => e.stopPropagation());
  panel.addEventListener('mousedown', e => e.stopPropagation());
  // Esc: the browser releases the pointer first, which opens the panel; a second Esc goes back to the game
  const inGame = () => !window.triton?.title && document.body.classList.contains('in-game');
  addEventListener('keydown', e => {
    if (e.code !== 'Escape' || capture || e.target?.matches?.('input,textarea')) return;
    if (isOpen) { if (performance.now() - openedAt > 200) close(); }
    else if (inGame() && !document.pointerLockElement && performance.now() - openedAt > 200) open(true); // no pointer lock (touch, or lock refused): Esc still pauses
  });
  document.addEventListener('pointerlockchange', () => {
    const on = !!document.pointerLockElement;
    document.body.classList.toggle('playing', on);
    if (on && isOpen) open(false); else if (!on && pauseMenu && !isOpen && inGame()) open(true); // (not on the title screen: ui.js)
  });
  render();

  return {
    get isOpen() { return isOpen; },
    get camMotion() { return S.camMotion ?? (calm?.matches ? 0 : 1); },
    set camMotion(v) { S.camMotion = Math.min(1.5, Math.max(0, +v || 0)); save(); },
    get capturing() { return !!capture; },
    code(action) { return S.keys[action]; },
    label(action) { return label(S.keys[action]); },
    down(action, keys) { // held? arrows always work as well as the bound keys; either Shift sprints while Sprint is on Shift
      const c = S.keys[action];
      return !!(keys[c] || keys[ALT[action]] || (action === 'sprint' && c === 'ShiftLeft' && keys.ShiftRight));
    },
    is(action, code) { return S.keys[action] === code; },
    show: open, toggle: () => (isOpen ? close() : open(true)),
    // a tab of generic rows (Display from kit.js, Online from net.js); addRow appends to one; refresh redraws if open
    section(id, title, rows) { sections[id] = { title, rows }; if (isOpen) render(); },
    addRow(id, row) { sections[id]?.rows.push(row); if (isOpen) render(); },
    action(label, run) { actions.push({ label: typeof label === 'function' ? label : () => label, run }); if (isOpen) render(); }, // a footer button; closes the panel, then runs
    refresh() { if (isOpen && !panel.contains(document.activeElement)) render(); },
    settings: S,
  };
}
