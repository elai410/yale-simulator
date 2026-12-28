// After a change of season the page loads anew (yale.js), and you go on where you stood.
const back = () => { try { const s = JSON.parse(sessionStorage.getItem('triton.back')); sessionStorage.removeItem('triton.back'); return [s?.x, s?.z, s?.yaw].every(Number.isFinite) ? s : null; } catch { return null; } };
// You start on Cross Campus, looking up the lawn at Sterling Memorial Library.
export const START = back() ?? { x: 34, z: 10, yaw: 1.08 };
// The title screen's flyover begins above Harkness Tower (ui.js SHOTS): the ground there is painted first.
export const TITLE = { x: -174, z: 121 };
// How far you can go: a circle round the middle of the surveyed map, from Divinity School in the north to the hospital in the south.
export const REACH = { x: 0, z: -300, r: 1350 };
