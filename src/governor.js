// Auto quality: which preset (kit.js QUALITY), how many pixels the scene is drawn at, how many samples smooth its edges.
//
// It goes by what a frame costs, not by the stopwatch alone. A 30 Hz screen, a browser saving power, a frame cap, a busy
// computer and a small graphics chip all show long intervals, but only on the last does drawing less help. So the picture is
// only given up when frames come late AND the chip is what they wait for, and only taken back when the cost still fits with room.
//   late   frames come slower than asked for: 60 a second, the cap or the screen's own beat, whichever is slowest
//   cost   the graphics chip's time for a frame (gpuClock below: a timer now and then), and the processor's. A chip with little to
//          do clocks down and takes up to five times as long over the same frame, but every second or two it does one at full
//          speed: the least of the last six seconds tells what it can do, the least of the last second what it does now
//   model  cost = a fixed part + a part that goes with the pixels; the share is learned from every step, so one step lands
//          where a dozen small ones used to
// Every change is a small visible shift of the picture, so there are few: none in the first seconds (shaders, uploads), one
// at a time, back up only after eight calm seconds, and a level that failed is left alone, each time for twice as long.
// No clock of its own and no DOM: tools/check_governor.mjs runs it against made-up screens and graphics chips.
const LEAST = 1000 / 60; // ms: more than 60 a second is never what a picture is given up for
const LIGHTER = 0.7;     // what a preset down leaves of the fixed part (fewer trees, dabs of grass, shadow texels)
const FLOOR = 0.42;      // of a preset's pixels: below this, the next preset down is the better trade
const EDGE = { 2: 1.2, 4: 1.35 }; // what 2 and 4 samples make of a frame's cost, at worst

const ring = n => { // the last n values. at(f, k): the one a share f up from the least, among the newest k (no garbage)
  const a = new Float64Array(n), s = new Float64Array(n); let i = 0, m = 0;
  return { add(v) { a[i] = v; i = (i + 1) % n; if (m < n) m++; }, clear() { i = m = 0; }, get n() { return m; },
    at(f, k = m) { k = Math.min(k, m); for (let q = 0; q < k; q++) { const v = a[(i - 1 - q + n) % n]; let j = q; while (j > 0 && s[j - 1] > v) { s[j] = s[j - 1]; j--; } s[j] = v; } return k ? s[Math.floor(k * f)] : NaN; } };
};

// budget(t): the pixels preset t allows; full(t): those it draws on this screen; most(t): its samples; set(tier, px, samples): draw it so
export function governor({ tiers, budget, full, most, set }) {
  let tier = tiers - 1, px = Infinity, part = 1, samples = 0, auto = false; // part: px as a share of what the preset could draw
  let clock = 0, hold = 0, sum = 0, n = 0, slow = 0, calm = 0, gone = 0, avg = 16, timed = false;
  let share = 0.65, was = null;           // the part of the cost that goes with the pixels; the level and cost before the last step down
  let barTill = 0, wait = 60000, risen = false; // a step up that did not hold: none before barTill, each time for twice as long
  let edgeTill = 0, edgeWait = 120000;    // the same for the samples
  let mootTill = 0, mootWait = 60000;     // and for a step down that made nothing quicker
  let beat = Infinity, bk = 0;            // the screen's own interval: the shortest it keeps up
  let least = Infinity;                   // the least price at this level, forgotten slowly (twice as much after 17 s)
  const beats = new Float64Array(24), gpu = ring(64), cpu = ring(9); // (ten prices a second)
  const now = () => gpu.at(0.2, 10), best = () => gpu.at(0.03);
  const low = t => Math.min(full(t), budget(t) * FLOOR);
  const settle = ms => { hold = clock + ms; sum = n = slow = calm = 0; least = Infinity; gpu.clear(); };
  const put = (t, p, s) => { tier = t; px = Math.min(p, full(t)); part = px / full(t); samples = s; set(tier, px, samples); };
  const go = (t, p, s, doubt = 0) => { was = { tier, px, samples, ms: timed ? now() : NaN, doubt }; put(t, p, s); settle(1200); }; // to another level; what it costs then teaches the model
  const learn = (g, mean) => {
    const w = was; was = null; if (!w) return;
    if (w.doubt && mean > w.doubt * 0.95) { mootTill = clock + mootWait; mootWait *= 2; } // no quicker: it was not the chip after all
    if (w.ms > g && w.tier === tier && w.samples === samples && px < w.px * 0.9) share += (Math.min(0.95, Math.max(0.15, (1 - g / w.ms) / (1 - px / w.px))) - share) * 0.5;
  };
  // the pixels at which preset t would cost `aim` ms, now costing g at this level
  const fits = (t, g, aim) => px * (aim / g - (1 - share) * LIGHTER ** (tier - t)) / share;
  const pick = (g, aim, from) => { // the best preset whose share of pixels is worth having
    for (let t = from; t > 0; t--) { const p = fits(t, g, aim); if (p >= low(t)) return [t, Math.min(p, full(t))]; }
    return [0, Math.min(full(0), Math.max(low(0), fits(0, g, aim)))];
  };
  const accept = mean => { beat = Math.max(beat, mean); slow = 0; }; // the screen, the browser or another program sets this pace: drawing less would not change it
  const down = (want, mean, g, c) => {
    const fit = timed && g < 0.9 * want, able = timed && (best() < 0.5 * want || (fit && least < 0.5 * want)); // able: the chip did this in half the time a moment ago, so it is not what they wait for
    if (able && c < 0.75 * want) return fit ? accept(mean) : void (slow = 0);
    if (fit && !able && slow < 12) return; // (six seconds, to be sure)
    if (risen) { barTill = timed ? clock + wait : Infinity; wait *= 2; risen = false; } // the last step up did not hold
    if (able) { if (auto && tier > 1) go(tier - 1, px, samples); return; }              // the processor: fewer things to draw, the same pixels (Low would take those too, for little)
    if (samples) { edgeTill = clock + edgeWait; edgeWait *= 2; return go(tier, px, 0); }
    if (!auto) return;
    if (fit && clock < mootTill) return accept(mean);
    // the chip: to a level that leaves a fifth of the time free. Its time would do, and still they come late: something else runs on
    // it that the timer does not see (the browser's own drawing, at 4K a few ms), so a fifth off what it takes now, once
    const [t, p] = pick(timed ? g : Math.min(mean, want * 2), 0.8 * (fit ? g : want), tier); // (without a timer a missed beat reads as a doubled interval: overstated)
    if (t < tier || p < px * 0.97) go(t, Math.max(p, px * 0.4), 0, fit ? mean : 0);
    else if (tier > 0 && px <= low(tier) * 1.03) go(tier - 1, px, 0, fit ? mean : 0);
  };
  const up = (want, c) => {
    const top = auto ? tiers - 1 : tier, whole = tier === top && px >= full(tier) * 0.98, g = best();
    if (whole) { // everything is on: smooth the edges, if that leaves two fifths of the time free
      if (timed && calm >= 3 && gpu.n >= 24 && samples < most(tier) && clock >= edgeTill) { const k = g / (EDGE[samples] ?? 1), s = most(tier) > 2 && k * EDGE[4] < 0.6 * want ? 4 : k * EDGE[2] < 0.6 * want ? 2 : 0; if (s > samples) go(tier, px, s); }
      return;
    }
    if (!auto || calm < 16 || clock < barTill) return;
    let t = tier, p = px * 1.15;
    if (timed) { [t, p] = pick(g, 0.7 * want, c > 0.6 * want ? tier : tiers - 1); if (t < tier || (t === tier && p < px * 1.12)) return void (calm = 8); }
    else if (px >= full(tier) * 0.98) { t = tier + 1; p = px; }
    risen = true; go(t, p, 0);
  };
  return {
    get tier() { return tier; }, get px() { return px; }, get samples() { return samples; }, get beat() { return beat; },
    get state() { return { tier, px, samples, auto, beat, now: now(), best: best(), cpu: cpu.at(0.5), share, barTill, edgeTill, mootTill, timed, clock }; }, // console: triton.governor.state
    // a preset by hand (only its edges are then governed), or auto from preset t with a share of its pixels
    start(t, on, share = 1) { auto = on; barTill = edgeTill = mootTill = 0; wait = mootWait = 60000; edgeWait = 120000; risen = false; was = null; put(t, full(t) * share, 0); settle(Math.max(1200, 5000 - clock)); },
    resized(screen = false) { if (screen) { beat = Infinity; bk = 0; } barTill = mootTill = 0; wait = mootWait = 60000; was = null; put(tier, full(tier) * part, samples); settle(1200); }, // another window or screen: what was learned about levels is void
    tick(ms) { // every beat of the screen, drawn or not: the third shortest of two dozen is its rhythm (a slow frame only makes them longer)
      if (ms <= 0 || ms > 250) return; beats[bk++] = ms; if (bk < beats.length) return; bk = 0; beats.sort(); beat = Math.min(beat, beats[2]);
    },
    cost(ms) { if (ms > 0.02) { timed = true; gpu.add(ms); } },
    // one drawn frame: ms since the last one, the interval it was held to, the one the player chose (0: none), the processor's ms
    frame(ms, cap, chosen, busy) {
      clock += Math.min(ms, 250); gone = ms > 250 ? gone + 1 : 0;
      if (cap > 60 || (gone && gone < 4)) { hold = Math.max(hold, clock + 700); sum = n = 0; return; } // the window is not in front, or was away (again and again: it is just very slow)
      cpu.add(busy);
      if (ms > 60 && ms > avg * 3) { hold = Math.max(hold, clock + 700); sum = n = 0; } // a hitch is not a load
      avg += (ms - avg) * 0.1; if (clock < hold) return;
      sum += ms; n++; if (sum < 500 || n < 8) return;
      const mean = sum / n, pace = Number.isFinite(beat) ? beat : 0, want = Math.max(LEAST, cap, pace); sum = n = 0;
      if (timed && gpu.n < 5) return; // no price for this level yet
      const g = Math.min(now(), mean), c = cpu.at(0.5); least = Math.min(least * 1.02, gpu.at(0, 10)); learn(g, mean);
      if (mean > want * 1.1) { calm = 0; if (++slow >= 2) down(want, mean, g, c); }
      else { slow = 0; calm++; up(Math.max(LEAST, chosen, pace), c); }
    },
  };
}

// The graphics chip's own time for a frame, asked of a frame every tenth of a second (begin/end around it, read a few frames later):
// a timer query where the browser has them (Chrome, Edge), else how long a fence takes to be passed (Firefox, Safari).
export function gpuClock(gl, report) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let open = false, out = null, t0 = 0;
  const due = () => { const now = performance.now(); return !out && now - t0 > 95 && (t0 = now, true); };
  if (ext) {
    const spare = [];
    return {
      begin() { // also reads what came back
        if (out && gl.getQueryParameter(out, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) report(gl.getQueryParameter(out, gl.QUERY_RESULT) / 1e6); spare.push(out); out = null; }
        if (due()) { out = spare.pop() ?? gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, out); open = true; }
      },
      end() { if (open) { gl.endQuery(ext.TIME_ELAPSED_EXT); open = false; } },
    };
  }
  let sent = 0; // (counted from the last command on: the chip works along while the processor still hands out the frame)
  const poll = () => { const s = gl.clientWaitSync(out, 0, 0), ms = performance.now() - sent; if (s === gl.TIMEOUT_EXPIRED && ms < 250) return void setTimeout(poll, 1); gl.deleteSync(out); out = null; if (s !== gl.WAIT_FAILED) report(ms); };
  return { begin() { open = due(); }, end() { if (!open) return; open = false; out = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); sent = performance.now(); setTimeout(poll, 1); } };
}
