// Runs the automatic quality (src/governor.js) against made-up screens and graphics chips: node tools/check_governor.mjs
// Each line: the situation, where it settles, every change on the way, and the share of late frames in the second half.
import { governor } from '../src/governor.js';

const BUD = [1.0e6, 2.3e6, 3.7e6], NAMES = ['Low', 'Medium', 'High'], HD = 1920 * 1080, UHD = 3840 * 2160; // kit.js QUALITY budgets
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// One run. hz: the screen; cv: canvas pixels; gpu(tier, px, samples, t, cv), cpu(tier): ms a frame; cap: ms between frames; timer: does the browser
// tell the chip's time; hitch(t): ms the processor loses; stall(t): ms another program holds the page up; extra: work on the chip that the timer
// does not see; idle: a chip with little to do runs as slowly as it may, but for a frame in ten; events: [[second, change]...]
function run({ hz = 60, cv = HD, gpu, cpu = () => 3, cap = 1000 / 60, timer = true, hitch = () => 0, stall = () => 0, extra = 0, idle = false, events = [], secs = 120 }) {
  let P = 1000 / hz, t = 0, canvas = cv, L = null, late = 0, drawn = 0, lastRaf = 0, lastDraw = 0, lastFrame = 0, asked = 0, free = 0, next = 0, ends = [];
  const steps = [], seen = [], ev = [...events];
  const g = governor({ tiers: 3, budget: i => BUD[i], full: i => Math.min(BUD[i], canvas), most: i => i ? 4 : 0,
    set: (tier, px, samples) => { const s = `${NAMES[tier]} ${(px / 1e6).toFixed(2)}M${samples ? ' x' + samples : ''}`; if (L && s !== L.s) steps.push(`${(t / 1000).toFixed(0)}s ${s}`); L = { tier, px: Math.min(px, canvas), samples, s }; } });
  g.start(2, true); for (let i = 0; i < 60; i++) g.tick(P); // (kit.js measures the empty screen while the shaders compile)
  while (t < secs * 1000) {
    t = Math.ceil((next + 1e-6) / P) * P;
    if (ev.length && t > ev[0][0] * 1000) { const e = ev.shift()[1]; if (e.hz) P = 1000 / e.hz; if (e.canvas) { canvas = e.canvas; g.resized(true); } }
    ends = ends.filter(e => e > t); if (ends.length >= 2) { next = t; continue; } // two frames in the pipe: the browser waits
    g.tick(t - lastRaf); lastRaf = t;
    const el = t - lastDraw; if (el < cap - 1.5) { next = t; continue; } lastDraw = el < cap * 2 ? lastDraw + cap : t; // kit.js paced()
    const ms = t - lastFrame, c = cpu(L.tier) * (0.9 + 0.3 * rnd()) + hitch(t / 1000), real = gpu(L.tier, L.px, L.samples, t / 1000, canvas) * (0.95 + 0.1 * rnd()); lastFrame = t;
    g.frame(ms, cap, cap, c); const cost = idle && rnd() > 0.1 ? real * Math.max(1, Math.min(5, 0.74 * Math.max(ms, 16.7) / real)) : real; free = Math.max(t + c, free) + cost + extra; ends.push(free);
    if (timer && t - asked > 95) { asked = t; seen.push([free + 8, cost * (0.97 + 0.06 * rnd())]); } while (seen.length && seen[0][0] < t) g.cost(seen.shift()[1]); // a price comes a few frames after it was asked for
    drawn++; if (t > secs * 500 && ms > Math.max(P, cap, 1000 / 60) * 1.4) late++; next = t + c + stall(t / 1000);
  }
  return { level: L.s, steps, late: +(late / drawn * 200).toFixed(1) };
}

let bad = 0;
const check = (name, o, good) => { const r = run(o), ok = good(r); if (!ok) bad++; console.log(`${ok ? 'ok    ' : 'FAILED'} ${name}: ${r.level}; ${r.steps.length} changes${r.steps.length ? ' (' + r.steps.slice(0, 6).join(', ') + (r.steps.length > 6 ? ' ...' : '') + ')' : ''}; ${r.late} % late`); };
const fast = (t, px, s) => (0.7 + 0.35 * t + px / 1e6 * 0.75) * (s ? 1 + s * 0.08 : 1), times = k => (t, px, s) => k * fast(t, px, s); // about an RX 6750 XT, and slower cards
const small = (t, px, s, _, cv) => [5, 9, 14][t] + px / 1e6 * [7, 9, 11][t] * (s ? 1.4 : 1) + cv / 1e6 * 1.4;                       // a UHD 770, as measured
const best = r => r.level === 'High 2.07M x4' && r.steps.length <= 2, full = r => r.level.startsWith('High 2.07M') && r.steps.length <= 3, settled = r => r.steps.length <= 6 && r.late < 12;

for (const hz of [30, 48, 50, 60, 75, 90, 120, 144, 165, 200]) check(`fast card, ${hz} Hz`, { hz, gpu: fast }, best);
check('five seconds of start-up hitches', { gpu: fast, hitch: t => t < 5 && rnd() < 0.25 ? 40 + 180 * rnd() : 0 }, r => full(r) && r.steps.every(s => s.includes('x')));
for (const hz of [60, 144]) check(`fast card whose clock wanders when idle, ${hz} Hz`, { hz, gpu: fast, idle: true }, best);
check('the same on a starved computer (every other frame starts 14 ms late)', { gpu: fast, idle: true, stall: () => rnd() < 0.5 ? 14 : 0, secs: 300 }, full);
check('browser saves power, 30 a second, from 40 s to 80 s', { gpu: fast, events: [[40, { hz: 30 }], [80, { hz: 60 }]] }, best);
check('capped at 30 by the player', { gpu: fast, cap: 1000 / 30 }, best);
check('window dragged from 144 Hz to a 30 Hz 4K screen', { hz: 144, gpu: fast, events: [[40, { hz: 30, canvas: UHD }]] }, r => r.level.startsWith('High 3.70M'));
check('slow processor (24 ms a frame), fast card', { gpu: fast, cpu: t => [15, 19, 24][t] }, r => r.level.includes('2.07M'));
check('middling card, 1080p', { gpu: times(2.6), idle: true, secs: 300 }, full);
check('middling card, 4K', { cv: UHD, gpu: times(3.5), secs: 300 }, settled);
check('small chip, 1080p', { gpu: small, secs: 300 }, settled);
check('small chip, 1080p, its clock wanders', { gpu: small, idle: true, secs: 300 }, settled);
check('small chip, 1080p, 4 ms a frame of work the timer does not see', { gpu: (...a) => small(...a) * 0.6, extra: 4, secs: 300 }, settled);
check('small chip, 4K, 30 Hz', { hz: 30, cv: UHD, gpu: small, secs: 300 }, settled);
check('small chip, light and heavy places by turns, 10 minutes', { gpu: (t, px, s, now, cv) => small(t, px, s, now, cv) * (Math.floor(now / 20) % 2 ? 0.62 : 0.3), secs: 600 }, r => r.steps.length <= 14 && r.late < 12);
check('no timer, fast card, 30 Hz', { hz: 30, gpu: fast, timer: false }, full);
check('no timer, small chip', { gpu: small, timer: false, secs: 300 }, r => r.steps.length <= 14);
check('software drawing, 3 frames a second', { gpu: () => 330, secs: 60 }, r => r.level.startsWith('Low'));
console.log(bad ? `${bad} FAILED` : 'all as wanted'); process.exitCode = bad ? 1 : 0;
