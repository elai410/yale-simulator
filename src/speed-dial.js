// The speed dial: how fast the student runs. A small round dial beside the gear (top right), from half to five times the normal
// pace. Take hold of it and point at the pace you want, roll the wheel over it, or press - and = while playing (rebindable in
// Settings > Controls); a double click or double tap puts it back to normal. It grows under the pointer and after a tap, so its
// numbers can be clicked too, lights up whenever it changes, and stays as you left it ('triton.pace').
//
// On foot only: riding and swimming keep their own speeds. kit.js multiplies the jog and the sprint by `value`; the courtyard run
// (hop.js) keeps runs made above the normal pace off its board, and a game of tag (tag.js) is played at the normal pace.

const MIN = 0.5, MAX = 5, STEP = 0.25, TURN = 270; // TURN: degrees from one end to the other, open at the bottom
const CSS = `
.speed-dial { position: fixed; top: calc(12px + var(--st)); right: calc(64px + var(--sr)); z-index: 7; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--line);
  background: var(--glass); backdrop-filter: var(--blur); -webkit-backdrop-filter: var(--blur); color: var(--ink); cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
  transform-origin: 100% 0; transition: transform .28s var(--ease), background .2s, opacity .3s; }
.speed-dial svg { display: block; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.speed-dial path { fill: none; stroke: currentColor; stroke-width: 5; stroke-linecap: round; } .speed-dial .way { opacity: .2; }
.speed-dial circle { fill: currentColor; }
.speed-dial text { fill: currentColor; font-size: 23px; font-weight: 300; text-anchor: middle; font-variant-numeric: tabular-nums; }
.speed-dial .more { font-size: 8px; letter-spacing: .08em; opacity: 0; transition: opacity .2s; }
body.playing .speed-dial { opacity: .55; }
.speed-dial.lit, body.playing .speed-dial.lit { opacity: 1; transform: scale(1.4); }
.speed-dial:is(.held, .big), body.playing .speed-dial:is(.held, .big), body:not(.playing) .speed-dial:focus-visible { opacity: 1; transform: scale(2.3); }
.speed-dial:is(.held, .big) .more, body:not(.playing) .speed-dial:focus-visible .more { opacity: .7; } .speed-dial.held { cursor: grabbing; }
.speed-dial.off { pointer-events: none; opacity: .3 !important; }
@media (hover: hover) { body:not(.playing) .speed-dial:hover { opacity: 1; transform: scale(2.3); } body:not(.playing) .speed-dial:hover .more { opacity: .7; } } /* (the browser leaves :hover as it was while the game holds the mouse) */
`;

const at = deg => { const a = (deg - 90) * Math.PI / 180; return [50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)]; }; // on the ring; 0 = the top, clockwise
const say = v => String(Math.round(v * 100) / 100) + '×';

export function createSpeedDial() {
  let value = 1, dim = 0, angle = NaN, stepped = 0, lock = false;
  try { const v = parseFloat(localStorage.getItem('triton.pace')); if (v >= MIN && v <= MAX) value = v; } catch {}
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const el = document.createElement('div'), [x0, y0] = at(-TURN / 2), [x1, y1] = at(TURN / 2), arc = `M${x0} ${y0}A40 40 0 1 1 ${x1} ${y1}`;
  el.className = 'speed-dial'; el.title = 'Running speed'; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', 'Running speed');
  el.setAttribute('aria-valuemin', MIN); el.setAttribute('aria-valuemax', MAX); el.tabIndex = 0;
  const marks = [1, 2, 3, 4, 5].map(n => { const d = (n - MIN) / (MAX - MIN) * TURN - TURN / 2, a = (d - 90) * Math.PI / 180; return `<text class="more" x="${50 + 28 * Math.cos(a)}" y="${53 + 28 * Math.sin(a)}">${n}</text>`; }).join('');
  el.innerHTML = `<svg viewBox="0 0 100 100"><path class="way" d="${arc}"/><path class="set" d="${arc}" pathLength="${TURN}"/><circle r="6"/>${marks}<text class="now" x="50" y="58"></text><text class="more" x="50" y="86">SPEED</text></svg>`;
  const way = el.querySelector('.set'), knob = el.querySelector('circle'), now = el.querySelector('.now');
  const api = {
    el,
    get value() { return lock ? 1 : value; },
    set value(v) { if (Number.isFinite(+v)) set(+v); },
    step(n) { const t = performance.now(); if (t - stepped < 80) return; stepped = t; set((n > 0 ? Math.floor(value / STEP + 0.01) + 1 : Math.ceil(value / STEP - 0.01) - 1) * STEP); }, // to the next quarter up or down (- and =, the wheel)
    lock(on) { if (on === !!lock) return; lock = on; el.classList.toggle('off', on); draw(); }, // a game at the normal pace: the dial rests at 1× and comes back as it was
  };
  const draw = () => {
    const v = api.value, d = (v - MIN) / (MAX - MIN) * TURN, [x, y] = at(d - TURN / 2);
    way.setAttribute('stroke-dasharray', `${d} ${TURN * 2}`); knob.setAttribute('cx', x); knob.setAttribute('cy', y); now.textContent = say(v); now.style.fontSize = ['', '20px', '15px'][Math.max(0, say(v).length - 3)]; // (1×, 2.5×, 1.25×: clear of the marks and the ring)
    el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', say(v));
  };
  const set = (v, lit = true) => {
    if (lock) return;
    value = Math.min(MAX, Math.max(MIN, Math.round(v * 20) / 20)); draw();
    try { localStorage.setItem('triton.pace', value); } catch {}
    if (lit) { el.classList.add('lit'); clearTimeout(dim); dim = setTimeout(() => el.classList.remove('lit'), 1500); }
  };
  // hold and point: the knob goes to the side of the dial the pointer is on, never across the gap at the bottom
  const point = e => {
    const r = el.getBoundingClientRect(), x = e.clientX - (r.left + r.right) / 2, y = e.clientY - (r.top + r.bottom) / 2;
    if (Math.hypot(x, y) < r.width * 0.22) { angle = NaN; return; } // (through the middle it may come out on any side)
    let a = Math.atan2(x, -y) * 180 / Math.PI; if (Math.abs(a) > TURN / 2) a = Math.sign(Math.abs(angle) > 90 ? angle : a) * TURN / 2; else if (Math.abs(a - angle) > 200) a = Math.sign(angle) * TURN / 2;
    angle = a; let v = MIN + (a / TURN + 0.5) * (MAX - MIN); const near = Math.round(v * 2) / 2; if (Math.abs(v - near) < 0.05) v = near; // it catches lightly at the halves
    set(v, false);
  };
  let from = null, tapped = [-1e9], open = false, turned = 0, rolled = -1e9; // (a pen counts as a finger) open: the numbers could be read when the press began
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (e.button) return; el.setPointerCapture(e.pointerId); el.classList.add('held'); from = [e.clientX, e.clientY]; angle = NaN; open = e.pointerType === 'mouse' || el.classList.contains('big'); });
  el.addEventListener('pointermove', e => { if (!from) return; if (from.length === 2 && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > (e.pointerType === 'mouse' ? 5 : 14)) from = [1]; if (from.length === 1) point(e); });
  const drop = e => {
    if (!from) return; const tap = from.length === 2 && e.type === 'pointerup'; from = null; el.classList.remove('held'); el.blur(); if (!tap) return; // (blur: the arrow keys walk)
    const since = e.timeStamp - tapped[0], off = Math.hypot(e.clientX - tapped[1], e.clientY - tapped[2]), mouse = e.pointerType === 'mouse';
    if (since < 400 && off < 24) { set(1); tapped = [-1e9]; return; }
    tapped = [e.timeStamp, e.clientX, e.clientY]; if (open && !(since < 700 && off < 14 && !mouse)) point(e); // (not on a double tap that came slowly)
    if (!mouse) { el.classList.add('big'); clearTimeout(drop.t); drop.t = setTimeout(() => el.classList.remove('big'), 1800); } // a tap opens it for a moment
  };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, drop);
  for (const ev of ['mousedown', 'click', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); const d = e.deltaY * (e.deltaMode ? 33 : 1); if (!d) return;
    turned = e.timeStamp - rolled > 200 || turned * d < 0 ? Math.sign(d) * 40 : turned + d; rolled = e.timeStamp; // the first notch is a step, however small; then every 40 px, so a trackpad's glide doesn't run to the end
    if (Math.abs(turned) >= 40) { api.step(turned < 0 ? 1 : -1); turned = 0; } }, { passive: false });
  el.addEventListener('keydown', e => { if (document.pointerLockElement) return el.blur(); const n = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.code]; if (n) { e.preventDefault(); e.stopPropagation(); api.step(n); } }); // reached with Tab
  document.body.append(el); draw();
  return api;
}
