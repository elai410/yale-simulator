// The player's avatar for the Yale map: moving and posing the student (student.js) and the scooter they ride (scooter.js), and the
// other players' students. Bones are the pivots (hips, torso, head, arms, legs; the scooter's fork, wheels and kickstand), posed
// procedurally every frame.
import * as THREE from 'three';
import { V3, Q, PI, clamp, smooth, damp, lerp, v } from './figure.js';
import { POSE_BONES, LEG, ARM, HIPS_Y, SPINE, CHEST, SHOULDER, storedLook, buildStudent } from './student.js';
import { WR, HUB, buildScooter } from './scooter.js';
export { avatarMat } from './figure.js';
export { DEFAULT_LOOK, parseLook } from './student.js';

// ---------------------------------------------------------------- posing
const _E = new THREE.Euler();
const qe = (q, x, y, z, o = 'XYZ') => q.setFromEuler(_E.set(x, y, z, o));
const newPose = () => ({ q: POSE_BONES.map(() => new Q()), hp: v(0, 0.95, 0), x: new Float32Array(4) });
function blendPose(out, a, b, w) {
  for (let i = 0; i < out.q.length; i++) out.q[i].copy(a.q[i]).slerp(b.q[i], w);
  out.hp.lerpVectors(a.hp, b.hp, w);
  return out;
}

// Two-bone IK. S joint and T target in rider-root space, Qp the parent's root-space rotation. Bones hang along
// their local -Y; their +Z faces `zDir` (knees forward, elbows back => pass the negated pole).
const _d = v(), _p = v(), _ue = v(), _ul = v(), _x = v(), _y = v(), _z = v(), _mm = new THREE.Matrix4(), _wa = new Q(), _wb = new Q(), _zp = v();
function boneWorld(out, dir, zDir) {
  _y.copy(dir).negate(); _z.copy(zDir).addScaledVector(_y, -zDir.dot(_y));
  if (_z.lengthSq() < 1e-8) _z.set(0, 0, 1).addScaledVector(_y, -_y.z);
  _z.normalize(); _x.crossVectors(_y, _z);
  return out.setFromRotationMatrix(_mm.makeBasis(_x, _y, _z));
}
function ik2(S, Tg, pole, L1, L2, Qp, qa, qb, zSign, wbOut) {
  _d.subVectors(Tg, S); let dist = _d.length(); _d.divideScalar(dist || 1);
  dist = clamp(dist, Math.abs(L1 - L2) + 0.03, (L1 + L2) * 0.999);
  const ca = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1), sa = Math.sqrt(1 - ca * ca);
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  _ue.copy(_d).multiplyScalar(ca).addScaledVector(_p, sa);
  _ul.copy(_d).multiplyScalar(dist).addScaledVector(_ue, -L1).normalize();
  _zp.copy(_p).multiplyScalar(zSign);
  boneWorld(_wa, _ue, _zp); boneWorld(_wb, _ul, _zp);
  qa.copy(Qp).invert().multiply(_wa);
  qb.copy(_wa).invert().multiply(_wb);
  if (wbOut) wbOut.copy(_wb);
}

// ---------------------------------------------------------------- avatar + controller
const STAND = 0.24, NEAR = 0.17;  // how far from the scooter's middle line you stand beside it, and the foot next to its deck
const FRONT = 0.3;                // the collision point (the app's `pos`) sits this far ahead of the scooter's middle
const ROLL = 0.335;               // its wheels are small and would meet a kerb like a wall: they rise to a step as a wheel this big would
const STEP_ON = 0.3, STEP_OFF = 0.26; // seconds

// Another player (net.js): just the student, walked by speed. Reuses the rig and poseLoco, so one more costs 1 draw call
// (+1 in the shadow pass). No scooter yet: a remote rider shows as a fast runner.
export function remoteStudent(scene, seed, look) {
  const st = buildStudent(seed, look), bones = POSE_BONES.map(n => st.B[n]), P = newPose();
  let phase = 0, was = 0, ease = 1; const Lg = { ph: 0, G: gaitOf(0, {}) }, T2 = newPose();
  scene.add(st.mesh);
  return {
    mesh: st.mesh,
    get look() { return st.look; },
    setLook(look) { return st.setLook(look, true); }, // pooled rigs are handed from player to player: a full reset (no look = the default)
    // mode (net.js MODE, sent in the position's flags): 0 on the ground, 1 in the air. vy: their vertical speed. The pose
    // eases from one to the next, so a late or missing update never pops.
    update(dt, t, x, y, z, yaw, speed, mode = 0, vy = 0) {
      phase = strideClock(Lg, speed, dt);
      if (mode === 1) poseAir(T2, vy, t); else poseLoco(T2, phase, speed, t);
      if (mode !== was) { was = mode; ease = 0; }
      ease = Math.min(1, ease + dt * 7);
      if (ease >= 1) blendPose(P, T2, T2, 0); else blendPose(P, P, T2, Math.min(1, dt * 14));
      for (let i = 0; i < bones.length; i++) bones[i].quaternion.copy(P.q[i]);
      st.B.hips.position.copy(P.hp); st.cloth(P, dt, speed, mode === 1 ? vy : 0, yaw);
      st.mesh.position.set(x, y, z); st.mesh.rotation.y = yaw;
    },
  };
}

export function createAvatar({ scene, ground, spotFree = () => true, seed = 11, hood = false, look = null }) {
  const st = buildStudent(seed, look ?? storedLook()), bk = buildScooter();
  const { B } = st, K = bk.B, G = bk.G;
  scene.add(st.mesh, bk.mesh);
  const bones = POSE_BONES.map(n => B[n]);

  // state
  let mode = 'foot', m = 0, walkUp = 0, walkT = 0.2, stuck = 0, clear = STAND, standW = 0, wantOff = false, pos = null, footFacing = 0;
  const bike = { x: 0, z: 0, y: 0, hf: 0, hr: 0, hopY: 0, hopV: 0, yaw: 0, pitch: 0, roll: bk.parkRoll, steer: 0.18, wheel: 0, kick: 1, v: 0, tuck: 0, pop: 1 };
  const startPos = v(), startV = v(), walkV = v(), riderPos = v(), riderQ = new Q(), qY = new Q(), tmp = v(), tmp2 = v();
  let startYaw = 0, turned = 0, phase = 0, hit = 0, recline = 0; const Lg = { ph: 0, G: gaitOf(0, {}) };
  const loco = newPose(), stand = newPose(), ride = newPose(), out = newPose(), target = newPose();
  let modeWas = '', modeT = 0;
  // You ride with the foot nearest the scooter in front on the deck. The other, on the side you got on from (`side`: 1 its left,
  // -1 its right), is the free one: down on the ground while you stand still. When the scooter sets off that foot stays where it
  // stands and the deck rolls away from it, which is the push; then it comes up behind the first. `at`: deck, down (stepping
  // down), ground, up (coming up); w, yaw: where it stands, in the world; a: where a step began, scooter-local (x, y, z of the
  // ball of the foot, then its turn and how far the heel is up); p: where it is now, likewise; down: how much of the weight is on it.
  let side = 1; const free = { at: 'ground', u: 0, w: v(), yaw: 0, a: v(), aTurn: 0, aHeel: 0, vz: 0, p: v(), turn: 0, heel: 0, down: 1, downWas: 1 };
  let fist = 0; // the hands: 0 open, 1 closed round the grips
  const spring = { o: 0, v: 0, y: 0, vy: 0 }; // the knees: how far the hips lag behind the deck's ups and downs
  const offAt = v(STAND, 0, 0); // where you stand beside it, before getting on and once off (scooter-local)

  // HUD hint ("E  ride" / "B  call your scooter")
  const hint = document.createElement('div'); hint.className = 'bike-hint key-hint'; // (hud.css hides it outside the game)
  hint.style.cssText = 'position:fixed;left:50%;bottom:calc(64px + env(safe-area-inset-bottom, 0px));transform:translateX(-50%);z-index:2;pointer-events:none;font-size:13px;line-height:1;letter-spacing:.28em;text-transform:uppercase;color:var(--ink);text-shadow:0 1px 3px rgb(6 8 20 / .55);transition:opacity .2s;opacity:0';
  document.body.append(hint);
  let hintText = '';
  const setHint = s => { if (s !== hintText) { hintText = s; if (s) hint.innerHTML = s; hint.style.opacity = s ? '1' : '0'; } };

  const fwdOf = (yaw, out) => out.set(Math.sin(yaw), 0, Math.cos(yaw));
  // Wheel contacts follow the ground: each tyre sits as low as it can without any point of a (bigger, ROLL) wheel's profile
  // going under the ground ahead of or behind its hub (so curbs, steps and hollows push it up, never through).
  const PROFILE = [-0.3, -0.22, -0.12, 0, 0.12, 0.22, 0.3].map(s => [s, Math.sqrt(ROLL * ROLL - s * s) - ROLL]);
  const contact = (x, z, fx, fz, ref) => { // ref: the wheel's current contact height (steps up at most a stair)
    let h = -1e9; const k = lerp(WR / ROLL, 1, smooth(0, 1.5, Math.abs(bike.v))); // (standing it is only as big as it looks, or it would hang in the air before a step)
    for (const [s, d] of PROFILE) h = Math.max(h, ground(x + fx * s * k, z + fz * s * k, ref) + d * k);
    return h;
  };
  const heights = () => {
    const fx = Math.sin(bike.yaw), fz = Math.cos(bike.yaw), top = Math.max(bike.hf, bike.hr) + bike.hopY; // (in a hop the wheels land on what they clear, not inside it)
    return [contact(bike.x + fx * HUB, bike.z + fz * HUB, fx, fz, top), contact(bike.x - fx * HUB, bike.z - fz * HUB, fx, fz, top)];
  };
  // what may not sink into the ground, [height, along]: the tyres (kerbs and step risers meet their front, not just their bottom) and the deck's belly
  const TOUCH = [HUB, -HUB].flatMap(h => Array.from({ length: 16 }, (_, i) => { const a = PI * 2 * (i + 0.5) / 16; return [WR + WR * Math.sin(a), h + WR * Math.cos(a)]; })).filter(p => p[0] < WR * 1.4).concat([-0.3, -0.21, -0.12, -0.03, 0.07, 0.165, 0.26].map(z => [0.082, z])); // (closer together than a kerb is wide)
  const pose = () => { // y and pitch that put both hubs WR over their contacts, then lift by any tyre point still inside
    const p = Math.asin(Math.max(-0.6, Math.min(0.6, (bike.hf - bike.hr) / (2 * HUB))));
    bike.pitch = p; bike.y = (bike.hf + bike.hr) / 2 + WR * (1 - Math.cos(p));
    // exact check in the scooter's frame (yaw, pitch, roll as the mesh is posed): those points against the ground below them
    const cy = Math.cos(bike.yaw), sy = Math.sin(bike.yaw), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(bike.roll), sr = Math.sin(bike.roll);
    let lift = 0;
    for (const [ly, lz] of TOUCH) {
      const x = -ly * sr, y = ly * cr * cp + lz * sp, z = -ly * cr * sp + lz * cp;
      lift = Math.max(lift, ground(bike.x + x * cy + z * sy, bike.z - x * sy + z * cy, lz > 0 ? bike.hf : bike.hr) - (bike.y + y));
    }
    bike.y += lift + 0.008;
  };
  const park = (x, z, yaw) => {
    bike.x = x; bike.z = z; bike.yaw = yaw; bike.v = 0;
    bike.hf = bike.hr = pos ? pos.y : ground(x, z); // parked beside you: on whatever you stand on
    [bike.hf, bike.hr] = heights(); pose();
  };
  const toBikeLocal = (p, out) => { // yaw-only scooter frame
    const dx = p.x - bike.x, dz = p.z - bike.z, c = Math.cos(bike.yaw), s = Math.sin(bike.yaw);
    return out.set(dx * c - dz * s, p.y - bike.y, dx * s + dz * c);
  };
  const dist = () => pos ? Math.hypot(pos.x - bike.x, pos.z - bike.z) : 99;
  // the scooter's own frame (yaw, pitch, roll) and the rider's, for the feet and hands
  const bikeP = v(), bikeQ = new Q(), bikeI = new Q(), rootP = v(), rootQ = new Q(), rootI = new Q(), steerQ = new Q(), solesQ = new Q();
  const toWorld = p => p.applyQuaternion(bikeQ).add(bikeP), toLocal = p => p.sub(bikeP).applyQuaternion(bikeI);
  const bikeFrame = () => { bikeP.set(bike.x, bike.y, bike.z); bikeQ.setFromEuler(_E.set(-bike.pitch, bike.yaw, bike.roll, 'YXZ')); bikeI.copy(bikeQ).invert(); };
  const beside = (x, z) => { const y = ground(x, z, bike.y); return y < bike.y - 0.25 ? bike.y - 0.05 : y; }; // where you stand next to it (off a ledge you drop once you walk)
  const spin = (to, dt) => { turned += clamp(Math.atan2(Math.sin(to - turned), Math.cos(to - turned)), -25 * dt, 25 * dt); riderQ.multiply(qY.setFromAxisAngle(_y.set(0, 1, 0), turned)); }; // she turns on her feet toward `to`, at most a full turn in a quarter of a second
  const swing = (a, b, va, vb, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * va + (3 * u2 - 2 * u3) * b + (u3 - u2) * vb; }; // from a to b, leaving at speed va and arriving at vb (per unit of u)
  const freeFoot = dt => {
    const f = free, av = Math.abs(bike.v), hop = bike.hopY > 0 || bike.hopV > 0, rx = side * 0.08, rz = -0.085, rt = side * 0.65; // its place on the deck, turned out
    const lift = () => { f.at = 'up'; f.u = 0; f.a.copy(f.p); f.aTurn = f.turn; f.aHeel = f.heel; f.vz = -bike.v; f.downWas = f.down; };
    const spot = () => { // the ground beside the deck, scooter-local; false where there is none to stand on
      toWorld(_gs.set(side * 0.29, 0, 0.09)); _gs.y = ground(_gs.x, _gs.z, bike.y); if (Math.abs(_gs.y - bike.y) > 0.22) return false;
      _gw.copy(_gs); toLocal(_gs); return true;
    };
    if (f.at === 'ground') {
      toLocal(f.p.copy(f.w)); f.turn = Math.atan2(Math.sin(f.yaw - bike.yaw), Math.cos(f.yaw - bike.yaw)); f.heel = 0.85 * smooth(0, -0.34, f.p.z); // the heel comes up as it is left behind
      if (f.p.lengthSq() > 1.5) f.at = 'deck'; // (moved by the map)
      else if (mode === 'ride' && (hop || f.p.z < -0.3 || f.p.z > 0.42 || f.p.x * side < 0.15 || f.p.x * side > 0.52)) lift();
    } else if (f.at === 'deck') {
      if (!hop && !api._thr && av < (wantOff ? 1.4 : 0.35) && spot()) { f.at = 'down'; f.u = 0; f.downWas = 0; }
    } else {
      const T = f.at === 'up' ? 0.34 : 0.27, u = f.u = Math.min(1, f.u + dt / T);
      if (f.at === 'up') { // up first, then in over the deck; it starts out at the speed the ground slid past
        f.p.set(lerp(f.a.x, rx, smooth(0.25, 0.95, u)), lerp(f.a.y, G.DECK, smooth(0, 0.6, u)) + 0.05 * Math.sin(PI * u), swing(f.a.z, rz, f.vz * T, 0, u));
        f.turn = lerp(f.aTurn, rt, smooth(0.2, 1, u)); f.heel = lerp(f.aHeel, 0, smooth(0.15, 0.8, u));
        if (u >= 1) f.at = 'deck';
      } else if (hop || api._thr || !spot()) lift();
      else { // out over the edge, then down, still against the ground when it lands
        f.p.set(lerp(rx, _gs.x, smooth(0, 0.7, u)), lerp(G.DECK, _gs.y, smooth(0.3, 1, u)) + 0.05 * Math.sin(PI * u), swing(rz, _gs.z, 0, -bike.v * T, u));
        f.turn = lerp(rt, side * 0.2, smooth(0, 1, u)); f.heel = 0.3 * Math.sin(PI * u);
        if (u >= 1) { f.at = 'ground'; f.w.copy(_gw); f.yaw = bike.yaw + f.turn; }
      }
    }
    if (f.at === 'deck') { f.p.set(rx, G.DECK, rz); f.turn = rt; f.heel = 0; }
    f.down = f.at === 'ground' || mode === 'mount' ? 1 : mode === 'dismount' ? Math.min(1, f.down + dt / STEP_OFF) : f.at === 'deck' ? 0 : lerp(f.downWas, f.at === 'down' ? 1 : 0, smooth(0, 1, f.u)); // how much of the weight is over that foot
  };
  // a foot for the solver: `p` the ball of it, `yaw` and `heel` in the frame of q, `out` turns the knee aside; to the ankle, in the rider's root space
  const foot = (k, p, q, yaw, heel, out = 0) => {
    const F = RIDER.foot[k]; F.q.copy(q).multiply(qe(_qa, heel, yaw, 0, 'YXZ'));
    F.p.set(0, -0.08, 0.1).applyQuaternion(F.q).negate().add(p).sub(rootP).applyQuaternion(rootI); F.q.premultiply(rootI);
    F.knee.set(Math.sin(yaw * 0.5) + (k ? -0.1 : 0.1) + out, 0, Math.cos(yaw * 0.5)).applyQuaternion(q).applyQuaternion(rootI).normalize();
  };
  // The rider in one pose, `on` from standing beside the scooter (0) to standing on it (1), solved round (rootP, rootQ)
  const solve = (P, on, t) => {
    const S = RIDER, g = free.down, ky = side > 0 ? 1 : 0, w = side * lerp(-0.1, lerp(0.17, 0.05, g), on);
    // pelvis: over the deck, or between the deck and the foot that is down
    toWorld(S.hip.set(side * 0.11 * g, G.DECK, lerp(-0.085, -0.075, g) + 0.02 * bike.tuck)).sub(rootP).applyQuaternion(rootI);
    S.hip.y += lerp(0.912, 0.73, g) - 0.06 * bike.tuck + spring.o + 0.003 * Math.sin(t * 1.7);
    S.hip.lerpVectors(_off.set(0, 0.945, -0.02), S.hip, on);
    S.pitch = 0.05 + 0.09 * bike.tuck * on; S.yaw = w; S.roll = -side * 0.06 * g * on;
    S.bend = lerp(0.1, lerp(0.13, 0.08, g), on) + 0.17 * bike.tuck; S.turn = -w * 0.8 + bike.steer * 0.25; S.tip = -S.roll * 0.9 - bike.roll * 0.25 * on;
    S.look = bike.steer * 0.5; S.level = -bike.roll * 0.45 * on;
    // the foot in front, on the deck (and on its way there), and the free one
    const u = m, a = _pL.set(side * NEAR, 0, offAt.z + 0.07), b = _pR.set(-side * 0.042, G.DECK, 0.125);
    toWorld(a); a.y = beside(a.x, a.z); toLocal(a);
    a.set(lerp(a.x, b.x, smooth(0.15, 0.9, u)), lerp(a.y, b.y, smooth(0, 0.65, u)) + 0.06 * Math.sin(PI * u), lerp(a.z, b.z, smooth(0, 1, u)));
    const soles = deck => solesQ.setFromAxisAngle(_y.set(0, 1, 0), bike.yaw).slerp(bikeQ, deck); // level on the ground, tilted with the deck on it
    foot(ky, toWorld(a), soles(smooth(0, 0.65, u)), -side * lerp(0.06, 0.3, u), 0.25 * Math.sin(PI * u), -side * 0.4 * g * on); // (high knee: past the stem)
    foot(1 - ky, free.at === 'ground' ? _pR.copy(free.w) : toWorld(_pR.copy(free.p)), soles(1 - g), free.turn, free.heel);
    // hands: closed round the grips, turning with the bar
    steerQ.setFromAxisAngle(G.AXIS, bike.steer);
    for (let k = 0; k < 2; k++) {
      const H = S.hand[k]; H.p.set(k ? -G.gripX : G.gripX, G.BAR.y, G.BAR.z).add(HAND_AT).sub(G.HEAD).applyQuaternion(steerQ).add(G.HEAD);
      toWorld(H.p).sub(rootP).applyQuaternion(rootI); H.q.copy(rootI).multiply(bikeQ).multiply(steerQ).multiply(HAND_Q[k]);
    }
    return poseRide(P, S);
  };

  const api = {
    body: st.mesh, bikeMesh: bk.mesh, bones: B, bikeBones: K,
    blob: new THREE.Object3D(), // kit.js hides a contact-shadow mesh by this name; this version has none
    get riding() { return mode !== 'foot'; },
    get mode() { return mode; },
    get busy() { return mode !== 'foot'; },
    get speed() { return Math.abs(bike.v); },
    get yaw() { return bike.yaw; },
    get rideAmount() { return mode === 'foot' ? 0 : smooth(0, 1, m); },
    get bike() { return bike; },
    attach(p, facing) { pos = p; footFacing = facing; },
    hood(up = true) { st.hood(up); }, // nothing to raise on a tee
    get look() { return st.look; },
    // the customiser: swaps the student's geometry in place (same mesh, bones, pose and scooter), so it is fine on every click
    setLook(s) { return st.setLook(s); },
    mount() {
      if (mode !== 'foot' || !pos || dist() > 2.0) return false;
      mode = 'mount'; m = 0; wantOff = false; startPos.copy(pos);
      toBikeLocal(pos, tmp2); side = tmp2.x < -0.05 ? -1 : 1; // from whichever side you are on
      startYaw = turned = Math.atan2(Math.sin(footFacing - bike.yaw), Math.cos(footFacing - bike.yaw));
      offAt.set(STAND * side, 0, 0); walkUp = 0; walkT = clamp(Math.hypot(tmp2.x - offAt.x, tmp2.z) / 3.4, 0.2, 0.6); startV.copy(walkV); // a few quick steps to its side
      bikeFrame(); free.at = 'ground'; free.yaw = bike.yaw + side * 0.1; free.down = 1; api._thr = false; // the outer foot already stands where it will push off from
      toWorld(free.w.set(side * (2 * STAND - NEAR), 0, 0.07)); free.w.y = beside(free.w.x, free.w.z);
      fwdOf(bike.yaw, tmp); pos.set(bike.x + tmp.x * FRONT, bike.y, bike.z + tmp.z * FRONT);
      return true;
    },
    dismount() {
      if (mode !== 'ride') return false;
      wantOff = true; return true; // brake to a stop and put a foot down first (ride)
    },
    toggle() { return mode === 'foot' ? api.mount() : api.dismount(); },
    hop() { if (mode === 'ride' && bike.hopY === 0 && bike.hopV === 0) bike.hopV = 4.3; }, // ~0.42 m clear of the ground
    // B: the scooter arrives parked beside you (the nearest free spot: right side first, ready to step on)
    whistle(instant = false) {
      if (mode !== 'foot' || !pos) return false;
      const f = footFacing, c0 = Math.cos(f), s0 = Math.sin(f), tries = [];
      // [right, forward] offsets in the player's frame + the scooter's yaw: right side first (you stand at its kickstand
      // side, ready to step on), then left (turned round so the kickstand side still faces you), behind, ahead
      for (const k of [1, 1.6, 2.4]) tries.push([0.45 * k, 0, 0], [-0.45 * k, 0, PI], [0, -1.5 * k, PI / 2], [0, 1.7 * k, PI / 2]);
      for (const [rt, fw, dy] of tries) {
        const yaw = f + dy, x = pos.x - c0 * rt + s0 * fw, z = pos.z + s0 * rt + c0 * fw;
        const fx = Math.sin(yaw) * HUB, fz = Math.cos(yaw) * HUB;
        if (spotFree(x, z, pos) && spotFree(x + fx, z + fz, pos) && spotFree(x - fx, z - fz, pos)) {
          const hf = ground(x + fx, z + fz), hr = ground(x - fx, z - fz);
          if (Math.abs(hf - hr) > 0.45) continue;
          park(x, z, yaw); bike.kick = 1; bike.roll = bk.parkRoll; bike.steer = 0.18; bike.pop = instant ? 1 : 0;
          return true;
        }
      }
      park(pos.x, pos.z, f); bike.pop = instant ? 1 : 0; // nowhere free: drop it right here
      return true;
    },
    // keep the walking player out of the parked scooter (a capsule between the hubs, wider at the handlebar)
    pushOut(p) {
      if (mode !== 'foot') return;
      fwdOf(bike.yaw, tmp);
      const t = clamp((p.x - bike.x) * tmp.x + (p.z - bike.z) * tmp.z, -HUB - 0.1, HUB + 0.1);
      const dx = p.x - (bike.x + tmp.x * t), dz = p.z - (bike.z + tmp.z * t), d = Math.hypot(dx, dz), R = clear + 0.14 * Math.exp(-(((t - 0.28) / 0.13) ** 2));
      if (d < R && d > 1e-4) { p.x += dx / d * (R - d); p.z += dz / d * (R - d); }
    },

    // Riding input + physics; moves `pos` (x, z, y). Called instead of walking while busy.
    ride(dt, held) { // held: { forward, back, left, right, sprint }, resolved from Settings by kit.js
      fwdOf(bike.yaw, tmp);
      if (mode === 'mount' || mode === 'dismount') {
        bike.v = damp(bike.v, 0, 10, dt);
      } else {
        const thr = !wantOff && held.forward, brk = wantOff || held.back;
        const steerIn = (held.left ? 1 : 0) - (held.right ? 1 : 0);
        const sprint = thr && held.sprint;
        const top = sprint ? 13 : 9.5, acc = sprint ? 3.8 : 2.8;
        let v0 = bike.v;
        if (thr && v0 < top) v0 = Math.min(top, v0 + acc * dt * (1 - 0.55 * Math.max(0, v0) / top));
        else if (thr && v0 > top) v0 = Math.max(top, v0 - 1.2 * dt);
        if (brk && !wantOff) v0 = v0 > 0 ? Math.max(0, v0 - 6.5 * dt) : Math.max(-1.3, v0 - 1.6 * dt);
        if (!thr && !brk) v0 -= Math.sign(v0) * Math.min(Math.abs(v0), (v0 < 0 ? 2.5 : 0.12 + 0.004 * v0 * v0) * dt); // coast (backwards: it is stopped soon)
        v0 -= 9.81 * Math.sin(bike.pitch) * 0.55 * dt; // slopes
        if (wantOff) v0 -= Math.sign(v0) * Math.min(Math.abs(v0), 6.5 * dt); // getting off: the brakes hold it both ways, or on a slope it would roll back for ever
        else if (!thr && !brk && free.at === 'ground') v0 = Math.abs(v0) < 0.3 ? 0 : damp(v0, 0, 12, dt); // a foot on the ground holds it, on a slope too
        bike.v = v0;
        const av = Math.abs(v0);
        const w = steerIn * 2.4 / (1 + 0.28 * av) * Math.min(1, av / 1.2) * Math.sign(v0 || 1);
        bike.yaw += w * dt;
        bike.tuck = damp(bike.tuck, sprint ? 1 : 0, 5, dt);
        const rollT = clamp(-v0 * w / 9.81 * 1.15, -0.436, 0.436) - side * 0.045 * free.down; // (standing still it leans on the foot that is down)
        bike.roll = damp(bike.roll, rollT, 5, dt);
        bike.steer = damp(bike.steer, clamp(av > 0.4 ? Math.atan(w * 2 * HUB / Math.max(av, 1)) + steerIn * 0.05 : steerIn * 0.45, -0.6, 0.6), 10, dt);
        api._thr = thr;
        // off: once it stands and the free foot is down (or there is nowhere to put it), the other one steps down beside it
        stuck = wantOff && av < 0.25 ? stuck + dt : 0;
        if (stuck > 0 && bike.hopY === 0 && bike.hopV === 0 && (free.at === 'ground' || stuck > 0.8)) {
          mode = 'dismount'; m = 1; wantOff = false; bike.v = 0; toLocal(tmp2.copy(free.w));
          if (free.at === 'ground') offAt.set((NEAR + clamp(tmp2.x * side, 0.24, 0.42)) / 2 * side, 0, clamp(tmp2.z - 0.07, -0.3, 0.3)); else offAt.set(STAND * side, 0, 0);
          clear = Math.abs(offAt.x);
        }
        api._sprint = sprint;
      }
      fwdOf(bike.yaw, tmp);
      bike.x += tmp.x * bike.v * dt; bike.z += tmp.z * bike.v * dt;
      pos.set(bike.x + tmp.x * FRONT, bike.y, bike.z + tmp.z * FRONT);
      return { sprint: !!api._sprint && mode === 'ride' };
    },

    // After the world's collision pushed `pos` around: carry the scooter with it, bounce off hard hits, settle on the
    // ground, then pose scooter + rider. `s`: { pos, prePos, vel, facing, lean, speed, sprint }
    update(dt, t, s) {
      pos = s.pos;
      if (mode === 'ride') {
        fwdOf(bike.yaw, tmp);
        const cx = pos.x - s.prePos.x, cz = pos.z - s.prePos.z, back = -(cx * tmp.x + cz * tmp.z);
        if (back > 1e-4 && bike.v > 0) { // pushed back by a wall or trunk
          const frac = back / Math.max(bike.v * dt, 1e-4);
          if (frac > 0.5 && bike.v > 2.5) { bike.v = -0.22 * bike.v; hit = 1; } // hard hit: stop and bounce
          else bike.v *= 1 - Math.min(1, frac) * (bike.v < 2.5 ? 1 : 0.6);
        }
        bike.x = pos.x - tmp.x * FRONT; bike.z = pos.z - tmp.z * FRONT;
        // wheels rise as steeply as they roll (up a kerb in a few frames, not in one) and settle smoothly; pose() keeps them out of the ground
        const [hf, hr] = heights(), rise = (Math.abs(bike.v) + 1) * dt, to = (h, g) => g > h ? Math.min(g, h + rise) : damp(h, g, 14, dt);
        bike.hf = to(bike.hf, hf); bike.hr = to(bike.hr, hr);
        pose();
        if (bike.hopV > 0 || bike.hopY > 0) { // bunny hop: the whole scooter leaves the ground, nose a little high
          bike.hopV -= 22 * dt; bike.hopY = Math.max(0, bike.hopY + bike.hopV * dt); if (bike.hopY === 0) bike.hopV = 0;
          bike.y += bike.hopY; bike.pitch += bike.hopY * 0.35;
        }
        pos.y = bike.y;
      } else if (mode !== 'foot') { // getting on or off: the scooter stays put, pos sits on its nose
        fwdOf(bike.yaw, tmp); pos.set(bike.x + tmp.x * FRONT, bike.y, bike.z + tmp.z * FRONT);
      }
      hit = Math.max(0, hit - dt * 3);

      // transitions
      if (mode === 'mount') { if (walkUp < 1) walkUp = Math.min(1, walkUp + dt / walkT); else m = Math.min(1, m + dt / STEP_ON); if (m >= 1) { mode = 'ride'; spring.o = spring.v = spring.vy = 0; spring.y = bike.y; } }
      if (mode === 'dismount') {
        m = Math.max(0, m - dt / STEP_OFF);
        if (m <= 0) { // standing beside the parked scooter: hand control back to walking
          mode = 'foot'; standW = 1; blendPose(stand, out, out, 0); bike.v = 0; bike.tuck = 0;
          qY.setFromAxisAngle(_y.set(0, 1, 0), bike.yaw); tmp2.copy(offAt).applyQuaternion(qY);
          pos.set(bike.x + tmp2.x, beside(bike.x + tmp2.x, bike.z + tmp2.z), bike.z + tmp2.z);
          s.vel?.set(0, 0, 0); footFacing = bike.yaw;
        }
      }
      if (mode === 'foot') { footFacing = s.facing; clear = Math.min(STAND + 0.06, clear + dt * 0.2); }
      const on = mode === 'foot' ? 0 : smooth(0, 1, m);
      bike.kick = mode === 'foot' ? damp(bike.kick, 1, 12, dt) : 1 - smooth(0.05, 0.75, m);
      if (mode !== 'ride') {
        bike.roll = damp(bike.roll, bk.parkRoll * bike.kick, 10, dt);
        bike.steer = damp(bike.steer, 0.18 * bike.kick, 8, dt);
        if (mode === 'foot') bike.v = 0;
      }
      { // the wheels turn with the way they roll; past 30 rad/s the eye would only see them flicker, so there they gain more slowly
        const w = bike.v / WR, a = Math.abs(w); bike.wheel = (bike.wheel + Math.sign(w) * (a < 30 ? a : 30 + (a - 30) * 0.12) * dt) % (PI * 2);
      }
      bike.pop = Math.min(1, bike.pop + dt / 0.35);

      // the scooter's transform + bones
      const bm = bk.mesh;
      bm.position.set(bike.x, bike.y, bike.z);
      bm.rotation.set(-bike.pitch, bike.yaw, bike.roll, 'YXZ');
      const pp = bike.pop, ps = pp >= 1 ? 1 : 1 + Math.sin(pp * PI) * 0.15 - (1 - pp) * (1 - pp) * 0.9;
      bm.scale.setScalar(ps);
      K.fork.quaternion.setFromAxisAngle(G.AXIS, bike.steer);
      K.fWheel.quaternion.setFromAxisAngle(_x.set(1, 0, 0), bike.wheel);
      K.rWheel.quaternion.setFromAxisAngle(_x, bike.wheel);
      K.kick.quaternion.identity().slerp(K.kickUp, 1 - bike.kick);

      // ----- rider
      const vel = s.vel, F = s.fx ?? {}, fm = mode === 'foot' ? F.mode ?? (s.air ? 'air' : 'ground') : 'ride';
      let sp = Math.hypot(vel.x, vel.z);
      if (mode === 'foot') walkV.set(vel.x, 0, vel.z);
      else {
        bikeFrame();
        if (mode === 'ride' && dt > 0) { // the knees take the bumps: the hips keep their speed while the deck jumps, then a spring brings them back
          const vy = clamp((bike.y - spring.y) / dt, -8, 8); spring.v -= (vy - spring.vy) * 0.8; spring.y = bike.y; spring.vy = vy;
          spring.v -= (130 * spring.o + 17 * spring.v) * dt; spring.o += spring.v * dt;
          if (spring.o < -0.2 || spring.o > 0.04) { spring.o = clamp(spring.o, -0.2, 0.04); spring.v = 0; }
        } else if (mode !== 'ride') spring.o = damp(spring.o, 0, 12, dt);
        // root: beside the scooter, then on its deck (on a slope you stand straighter than it does)
        qY.setFromAxisAngle(_y.set(0, 1, 0), bike.yaw); tmp2.copy(offAt).applyQuaternion(qY).add(bikeP); tmp2.y = beside(tmp2.x, tmp2.z);
        { const up = bike.pitch + 0.06 * bike.tuck * free.down; recline = Math.max(bike.pitch * 0.35, up - 0.08, damp(recline, up - 0.06, 6, dt)); } // (nose up: she leans back with it, a moment later, or the bar would be in her chest)
        rootP.set(0, G.DECK, 0); toWorld(rootP).lerp(tmp2, 1 - on); rootQ.setFromEuler(_E.set(-recline * on, bike.yaw, bike.roll * on, 'YXZ')); rootI.copy(rootQ).invert();
        riderQ.copy(rootQ);
        if (mode === 'mount' && walkUp < 1) { // the steps up to it: to its side sooner than along it, so round it and not through; at the pace you came with; looking where you go, then along it
          const a = tmp.copy(startPos).sub(rootP).applyQuaternion(rootI), w = tmp2.copy(startV).applyQuaternion(rootI), T = walkT, far = smooth(0.35, 0.9, Math.hypot(a.x, a.z));
          const ease = (x, v0, T, u) => swing(x, 0, clamp(v0 * T, Math.min(0, -3 * x), Math.max(0, -3 * x)), 0, u), turn = (p, q, u) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * u;
          const y = turn(turn(startYaw, Math.atan2(-a.x, -a.z), far * smooth(0, 0.35, walkUp)), 0, smooth(0.45, 1, walkUp));
          a.set(ease(a.x, w.x, T * 0.7, Math.min(1, walkUp / 0.7)), a.y * (1 - smooth(0, 1, walkUp)), ease(a.z, w.z, T, walkUp)).applyQuaternion(rootQ).add(rootP);
          sp = dt > 0 ? Math.min(9, a.distanceTo(riderPos) / dt) : 0; riderPos.copy(a); spin(y, dt);
        } else { sp = 0; riderPos.copy(rootP); if (turned) spin(0, dt); }
        freeFoot(dt);
      }
      const fx = Math.sin(s.facing), fz = Math.cos(s.facing), along = sp > 0.05 ? (vel.x * fx + vel.z * fz) / sp : 1;
      phase = strideClock(Lg, sp, dt, along < -0.3 && fm === 'ground');
      if (fm !== modeWas) { modeWas = fm; modeT = 0; } modeT += dt;

      // root: yaw + lean, and the landing roll's somersault (forward, about the tucked body's middle, low down)
      if (mode === 'foot') {
        const rolling = fm === 'roll', pivotH = rolling ? 0.45 : 1;
        riderQ.setFromEuler(_E.set(0, s.facing, s.lean * 0.6, 'YXZ'));
        if (rolling) riderQ.multiply(_qa.setFromAxisAngle(_x.set(1, 0, 0), 2 * PI * smooth(0.1, 0.8, F.roll ?? 0)));
        riderPos.set(0, pivotH, 0).applyQuaternion(riderQ).negate().add(pos); riderPos.y += pivotH;
        if (fm === 'climb') riderPos.addScaledVector(_off.set(fx, 0, fz), 0.2 * (1 - smooth(0.5, 1, F.climb))); // chest to the edge
      }

      if (mode === 'foot') {
        // the pose for what the body is doing, then eased toward (fast, so cycles keep their snap; slower right after a change)
        poseFoot(target, { fm, F, ph: phase, sp, t, vy: s.vy ?? 0, edge: (F.ledgeY ?? 0) - pos.y });
        standW = Math.max(0, standW - dt / 0.3);
        if (standW > 0) blendPose(target, target, stand, smooth(0, 1, standW));
        const rate = fm === 'roll' ? 30 : modeT < 0.25 ? 11 : 24;
        blendPose(out, out, target, 1 - Math.exp(-rate * dt));
      } else {
        solve(ride, on, t);
        if (mode === 'mount' && m < 0.5) { // out of the walk, hands to the bar
          poseLoco(loco, phase, sp, t); blendPose(target, loco, ride, smooth(0.3, 1, walkUp));
          blendPose(out, out, target, 1 - (1 - smooth(0, 0.5, m)) * Math.exp(-(modeT < 0.2 ? 12 : 24) * dt));
        } else blendPose(out, ride, ride, 0);
      }
      for (let i = 0; i < bones.length; i++) bones[i].quaternion.copy(out.q[i]);
      { const f = mode === 'foot' ? smooth(0, 1, standW) : mode === 'mount' ? smooth(0.5, 1, walkUp) : 1; if (f !== fist) { fist = f; B.handL.scale.set(lerp(1, FIST.x, f), lerp(1, FIST.y, f), 1); B.handR.scale.copy(B.handL.scale); } }
      B.hips.position.copy(out.hp);
      st.cloth(out, dt, mode === 'foot' ? Math.hypot(s.vel.x, s.vel.z) : Math.abs(bike.v), mode === 'foot' && fm === 'air' ? s.vy ?? 0 : 0, mode === 'foot' ? s.facing : bike.yaw); // skirt and hair
      st.mesh.position.copy(riderPos); st.mesh.quaternion.copy(riderQ);
      st.mesh.updateMatrixWorld(true);

      // hint
      const near = mode === 'foot' && dist() <= 2.0;
      const key = a => window.triton.settings?.label(a) ?? '';
      setHint(mode === 'ride' ? (Math.abs(bike.v) < 0.5 ? `<b>${key('ride')}</b> &nbsp;get off` : '') : near ? `<b>${key('ride')}</b> &nbsp;ride` : mode === 'foot' && dist() > 25 ? `<b>${key('bike')}</b> &nbsp;call your scooter` : '');
    },
    // the character's chest, for the foliage camera fade
    chest(out) { return out.copy(B.hips.position).add(_off.set(0, 0.32, 0.04)).applyQuaternion(riderQ).add(riderPos); },
    // the palm of a hand (side > 0: the right one), for the strokes of swimming (swim.js)
    hand(out, side = 1) { return (side > 0 ? B.handR : B.handL).localToWorld(out.set(0, -0.06, 0.01)); },
    get hit() { return hit; },
  };
  st.mesh.userData.avatar = api;
  api.hood(hood);
  return api;
}
const _pL = v(), _pR = v(), _off = v(), _qa = new Q(), _qt = new Q(), _j = v(), _wl = new Q();
const POLE_EL_L = v(0.55, -0.35, -0.75).normalize(), POLE_EL_R = v(-0.55, -0.35, -0.75).normalize();
const POLE_EDGE_L = v(0.8, -0.2, -0.4).normalize(), POLE_EDGE_R = v(-0.8, -0.2, -0.4).normalize(), _sh = v(), _tg = v(), _tg2 = v();

// ---------------------------------------------------------------- on-foot poses
// Indices into POSE_BONES. Bones hang along local -Y and face +Z; +X rotation swings a limb back (or bends a knee),
// +Z raises the left arm outward (-Z the right one).
const HIPS = 0, SPN = 1, HEAD = 2, UA = 3, FA = 4, TH = 7, SH = 8, FT = 9, CHS = 13, NECK = 14, HAND = 15;
const ua = k => UA + k * 2, fa = k => FA + k * 2, th = k => TH + k * 3, sh = k => SH + k * 3, ft = k => FT + k * 3, hand = k => HAND + k;

// ---------------------------------------------------------------- motion data
// SOURCE. The tables below are clips of the "starter man" in blendi's oil-paint demo (https://patch.gg/blendi/oil-paint,
// commit f376c6e; code MIT, character and clips CC0 1.0): `Walk`, `Jump_Start`, `Jump_Loop`, `Jump_Land` from
// Quaternius' Universal Animation Library (CC0); `Run` and `AM_Idle` Patch's own (CC0). A small script read them out
// of public/figure/starter-man-clips.glb: for each key it poses the demo's skeleton and writes down, per POSE_BONES
// bone, the rotation that puts our segment along theirs (Euler XYZ, degrees, three per key), the hips' place (hp, mm)
// and the toes' bend (toe: L,R degrees). Trunk, hips and arms are theirs at 0.9 size. The legs are ours (an ankle
// 8 cm up, not their 15): each ankle is placed where it would ride inside their foot and the knee is solved as a pure
// hinge between hip and ankle, folding the way their knee points (so a knee can only fold backwards). Loops start
// at the left foot's strike. Baked in, as the demo's animator does at run time (src/figure/animator.js):
// applyPosture (upper spine opened 8.1 degrees), uprightTrunk (the Run's 20 degree lean held to 11), evenSpine.
//
// FITTED TO A PERSON'S GAIT when baked (nothing below is changed at run time):
//   Stride. Run: the starter man's own stride at full size, 3.67 m, so 5.5 m/s is 180 steps/min (his cadence).
//     Walk: the clip strolls (1.25 m strides, 90 steps/min, 0.94 m/s); its strides are lengthened to 1.40 m, so the
//     game's 1.6 m/s walk is 137 steps/min (a brisk walk; longer strides overreach these legs).
//   No slide. Through each stance the point of the sole that is on the ground (heel, then ball, then toe tip) is
//     moved back at exactly stride/cycle and not sideways (corrections up to 4.7 cm run, 17 cm walk, eased out
//     over the swing).
//   The Walk's knees. As keyed (by hand, by Quaternius) it carries them 15-25 degrees more bent than a person: 14-35
//     in stance, 88 in swing. Normal walking (table T3 of pmc.ncbi.nlm.nih.gov/articles/PMC555760; the same figures
//     as Winter's normative data): about 20 in loading, near straight in mid-stance, 60 in early swing, toe-off at
//     60-62% of the cycle. So: the swing foot is carried at a fifth of its clearance, the hips 1 cm higher with
//     0.8 of their bob and never further from a planted ankle than the leg reaches, and the trailing leg is let go
//     at 56-62% of the cycle instead of the clip's 69%. Result (left knee): 18-24 loading, 8 mid-stance, 30 as the
//     other heel strikes, straight at toe-off, 70 at the top of the swing; hips bob 5 cm (90.1 to 95.3).
//   The Run is as made, bar the stride: knee 32 at the strike, 24 mid-stance, 120 at the top of the swing; each
//     foot down 17% of the cycle, the rest flight. People: toe-off at 36-39% (Novacheck, "The biomechanics of
//     running", Gait & Posture 7, 1998), knee about 25 at the strike and 90 in swing (secondary summary,
//     taylorfrancis.com 9780203488300 ch. 34): so a light, quick runner's, with a high heel.
const IDLE = { n: 12, loop: true, T: 3.5, stride: 0, st: null,
  hp: [-32,950,-17, -8,951,-4, 33,947,15, 57,948,23, 53,945,25, 29,946,21, -2,947,9, -26,949,-10, -35,949,-18, -34,950,-18, -33,951,-17, -33,950,-17],
  toe: [-1,-4, -1,-4, -1,-5, -1,-26, -1,-4, -2,-2, -2,-2, -1,-2, -1,-3, -1,-3, -1,-3, -1,-3],
  hips: [1,-3,1, 1,-1,2, 2,3,2, 2,6,1, 2,5,2, 2,2,4, 2,0,3, 0,-5,2, 1,-6,2, 1,-5,1, 0,-4,1, 0,-4,1],
  torso: [-5,3,3, -5,3,2, -5,2,1, -4,0,0, -3,1,-2, -3,2,-4, -3,2,-4, -2,4,-2, -4,5,-1, -5,4,1, -5,3,2, -5,3,2],
  head: [-2,0,-1, -4,0,0, -4,0,-1, -4,0,1, -4,0,-3, -3,0,-1, -4,0,-2, -3,0,1, -5,0,-2, -3,0,-2, -2,0,-1, -2,0,-1],
  uArmL: [8,3,4, 6,1,4, 6,1,6, 5,1,6, 5,0,8, 5,1,9, 5,5,8, 5,5,7, 6,5,6, 7,4,5, 7,4,5, 8,3,4],
  fArmL: [0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, -3,0,0, -3,0,0, -1,0,0],
  uArmR: [11,-8,-7, 10,-1,-7, 9,-3,-7, 8,-1,-6, 9,0,-5, 10,-4,-4, 10,-2,-4, 10,-8,-5, 10,-10,-6, 11,-8,-6, 11,-7,-7, 11,-8,-7],
  fArmR: [-16,0,0, -16,0,0, -16,0,0, -14,0,0, -15,0,0, -16,0,0, -17,0,0, -17,0,0, -15,0,0, -15,0,0, -16,0,0, -16,0,0],
  thighL: [-10.7,1.3,2.7, -10.4,0.2,-1.2, -11,3.1,-3.4, -11,-4.8,-5, -10.7,-7.1,-6.6, -10.1,0.5,-5.9, -10.7,1.1,-2.2, -9.5,2.8,0.9, -10.9,4.1,2.4, -11.3,4.6,2.9, -10.6,5.1,3.1, -10.6,4.3,2.9],
  shinL: [22.4,0,0, 21.9,0,0, 22.4,0,0, 22.5,0,0, 22.7,0,0, 22.3,0,0, 22.6,0,0, 22.5,0,0, 22.5,0,0, 22.5,0,0, 22.5,0,0, 22.5,0,0],
  footL: [-11.6,-0.4,-2.7, -11.9,1.3,-2.7, -13.1,-3.8,-1.8, -13.2,1.5,-0.8, -13.9,4.6,-0.9, -13,-0.5,-1.7, -12.6,-0.6,-2, -12.1,0.7,-2, -11.6,-0.2,-1.9, -11.4,-1.8,-2.3, -11.5,-3.1,-2.7, -11.6,-2.5,-2.6],
  thighR: [-11,7.4,0.3, -10.2,9.7,-2.9, -9.2,9.6,-5.7, -18.7,-3.3,-8.2, -9.5,-9,-10.1, -10.6,-6.1,-10.5, -10.7,-0.5,-5.7, -10.4,3,-2.3, -12,4.2,-0.9, -11.9,5.7,-0.2, -10.8,8.2,0.4, -10.9,8.7,0.4],
  shinR: [24.2,0,0, 24.5,0,0, 24.5,0,0, 41.3,0,0, 24.4,0,0, 24.7,0,0, 24.8,0,0, 24.6,0,0, 24.4,0,0, 24.2,0,0, 24.1,0,0, 24.3,0,0],
  footR: [-11.8,-6.7,-10.3, -12.3,-8.2,-10.9, -13.3,-10.1,-10.8, 0.8,-4.7,-7.1, -14.5,3.1,-1.9, -15.5,2.2,-1.2, -14.5,-1.8,-3.6, -12.9,-1.7,-4.6, -11.9,-2,-5.5, -11.8,-4.4,-6.7, -11.9,-7.3,-8.1, -11.9,-7.4,-9.2],
  chest: [-5,3,3, -5,3,2, -5,2,1, -4,0,0, -3,1,-2, -3,2,-4, -3,2,-4, -2,4,-2, -4,5,-1, -5,4,1, -5,3,2, -5,3,2],
  neck: [7,-1,1, 9,-1,2, 9,-1,2, 6,0,1, 7,0,2, 8,0,1, 8,0,2, 8,0,0, 11,0,1, 9,-1,2, 8,-1,2, 8,-1,2],
  handL: [-6,-2,4, 6,-1,3, 0,-2,4, -4,-2,4, 1,-2,4, 1,-2,3, -6,-3,0, -7,-2,0, -12,-2,-1, -10,-2,1, -6,-1,2, -6,-1,3],
  handR: [2,2,1, 5,-4,1, 4,-1,2, -1,0,1, 2,-1,0, 2,4,2, 3,0,-1, 5,3,0, 5,5,-1, 1,2,0, 1,2,1, 2,2,1],
};
// WALK: real motion capture. CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, free to use), subject 07,
// trial 12 "brisk walk": one stride (0.89 s, 135 steps/min), retargeted to these legs, knees hinging straight ahead.
const WALK = { n: 40, loop: true, T: 1, stride: 1.710, st: [0, 0.62, 0.5, 0.62],
  hp: [-11,871,36,-4,870,40,1,871,42,6,874,43,11,881,42,13,887,37,14,895,31,14,900,26,16,902,22,18,903,20,19,901,17,20,899,13,22,897,10,23,895,8,24,891,5,24,887,5,24,882,5,24,875,5,24,869,7,22,863,12,20,862,18,17,860,21,12,862,24,7,867,25,1,873,24,-4,881,21,-5,886,16,-7,890,11,-8,893,7,-10,894,4,-10,895,4,-11,895,4,-12,895,3,-14,894,3,-15,892,3,-15,892,5,-14,889,9,-16,884,12,-17,878,20,-16,874,29],
  toe: [-15,1,-12,-3,-4,5,-2,5,-2,5,0,5,-2,-2,-2,-6,-2,-10,-4,-7,-2,-11,-2,-16,0,-14,-3,-10,-5,-12,-3,-16,-8,-14,-4,-16,-4,-12,-15,-18,-17,-17,-17,-12,-14,-7,2,-3,0,-1,-7,2,-7,3,-12,5,-11,4,-6,5,-5,2,-6,1,-14,0,-17,-2,-16,1,-15,-3,-13,-1,-11,-1,-16,4,-14,5],
  hips: [-0.4,-6.7,-0.4,-0.4,-6,-0.9,-0.7,-5.7,-1.1,-0.7,-5.5,-1.2,-0.7,-5.9,-0.7,-0.8,-6,0,-0.6,-5.8,0.6,-0.3,-5,1.2,-0.3,-3.8,1.5,-0.4,-2.2,1.6,-0.6,-0.3,1.4,-0.4,0.8,1.2,-0.3,1.9,0.7,-0.2,2.8,0.5,-0.2,3.8,0.3,-0.3,5,-0.2,-0.4,6.3,-0.8,-0.6,6.8,-1.1,-0.5,7.1,-1.1,-1,6.7,-0.4,-1.3,6.4,0,-1.3,5.7,0.9,-1,4.8,1.2,-0.7,4.7,0.9,-0.4,5,0.8,-0.2,4.5,-0.2,0.1,3.8,-0.8,0.7,3.4,-1.1,1.1,2.9,-1.4,1.4,2.3,-1.4,1.3,1.6,-0.9,1.6,0.7,-0.6,1.9,-0.3,-0.5,1.8,-1.7,-0.3,1.7,-2.9,0.2,1.7,-4.3,0.4,1.2,-5.5,0.7,0.8,-6.4,0.6,0.1,-6.6,0.3,-0.6,-6.6,0.1],
  torso: [2.7,5.3,2,2.8,4.7,1.1,3,4.4,0.4,3.4,3.9,-0.4,3.4,3.7,-1.1,3.7,3.1,-1.6,3.7,2.8,-1.8,3.4,2.2,-1.7,3.5,1.3,-1.6,3.3,0.3,-1.5,3.3,-1.2,-1.3,3.1,-2,-1.3,2.8,-2.9,-1.2,2.7,-3.5,-1.4,2.6,-4.1,-1.7,2.9,-4.7,-1.9,2.9,-5.5,-1.8,2.9,-5.7,-1.7,2.8,-5.9,-1.6,2.8,-5.7,-1.7,2.8,-5.7,-1.9,2.8,-5,-1.8,2.9,-4.5,-1.1,3,-4.3,-0.2,3.2,-3.7,0.3,3.2,-3.1,1.3,2.9,-2,1.3,2.6,-1.4,1.4,2.7,-0.5,1.5,2.6,0.2,1.5,2.7,1.1,1.3,2.6,1.8,1.3,2.6,2.6,1.6,2.7,3.4,1.9,2.8,4.1,2,2.8,4.6,2.1,2.9,5.2,2,3,5.5,2.3,3.1,5.6,2.6,2.9,5.5,2.6],
  head: [-0.2,0,0,-0.2,0,0.5,0.1,0,0.8,0.2,0,0.6,0,-0.1,0.5,-0.1,-0.1,0.5,0.1,-0.3,0.2,0.1,-0.3,-0.1,0.7,-0.2,0.1,0.3,-0.2,-0.2,0.7,-0.2,-0.8,1,-0.3,-0.7,0.9,-0.3,-1,1.4,-0.5,-1.4,1.4,-0.7,-1.3,1,-0.7,-1.4,1.3,-0.6,-1,0.7,-0.3,-0.7,1.2,-0.3,-1.4,1.8,-0.1,-1.6,0,0,0,1.3,0,-1.4,1.5,0,-1.6,0.8,0.2,-1.1,-0.5,0.1,0.1,-0.6,0.2,0.2,-0.7,0.3,0.5,-0.7,0.3,0.6,-1,0.4,1.4,-0.8,0.5,2.2,-1.1,0.4,1.6,-1.1,0.5,2.1,-1.2,0.5,1.6,-1.7,0.5,1.7,-1.3,0.4,1.1,-1,0.4,0.4,-2,0.2,0.1,-1.1,0.1,-0.1,-0.7,0.1,-0.3,-0.8,0,-0.5],
  uArmL: [30.9,0.7,3.5,30.5,3.5,3,29.2,4.8,3.1,27.8,4.3,3,26.4,2.8,3.2,23.4,0.9,3.4,20.5,-0.6,4,18.1,-2.4,4.2,15.3,-4.7,4.4,13.1,-7.6,4.7,10.7,-10.5,5,8.4,-13.9,6.2,5.8,-16.1,7,3.8,-17.8,8,0.7,-17.4,8.4,-2.5,-17.6,8.5,-5,-17.8,8.1,-8.2,-16.6,6.8,-9.5,-14.6,5.8,-10,-14,5.7,-9.9,-13,5.8,-8.6,-11.7,5.3,-7.4,-11.5,5.2,-6.2,-10.6,4.4,-4.9,-10.7,4.1,-3.4,-9.8,2.6,-1.8,-10.9,2.4,0.9,-11.1,2.3,3.7,-12.2,3,6.7,-13.3,4.1,9.7,-14.4,5.3,13.2,-14.2,6.2,16.7,-15.5,7.2,19.5,-14.4,7.3,22.5,-13,7.6,24.9,-11.1,7.1,27.3,-9.5,6.9,28.4,-6.8,5.9,29.4,-4.2,5.3,30.2,-2.1,4.6],
  fArmL: [-17,0,-0.2,-15,0,0.2,-13.6,0,0.4,-13.4,0,0.4,-13.5,0,0.2,-13.7,0,-0.1,-14.3,0,-0.3,-15.3,0.1,-0.5,-17,0.2,-0.9,-19.1,0.3,-1.3,-22.1,0.6,-1.7,-25.1,0.9,-2.2,-28.7,1.3,-2.5,-31.5,1.6,-2.7,-35.2,1.8,-2.6,-36.5,1.9,-2.5,-38.2,2.1,-2.5,-38.8,2,-2.3,-40.2,1.8,-2,-41.5,1.8,-1.9,-42.3,1.7,-1.7,-43.5,1.6,-1.6,-44,1.6,-1.6,-43.7,1.5,-1.5,-43.3,1.5,-1.5,-42.8,1.4,-1.4,-40.9,1.4,-1.6,-39.4,1.4,-1.7,-38.5,1.4,-1.8,-37.3,1.5,-2,-35.7,1.5,-2.2,-34.5,1.4,-2.3,-33.5,1.5,-2.5,-32,1.3,-2.4,-30.4,1.1,-2.2,-28,0.8,-1.9,-25.6,0.6,-1.7,-22.8,0.4,-1.3,-20.3,0.2,-0.9,-18.2,0.1,-0.6],
  uArmR: [-0.5,19.1,-14.1,0.5,17.6,-13.3,1.8,16.3,-12.6,2.6,15.9,-11.9,2.9,14.7,-10.3,3.5,13.6,-8.9,4.7,12.5,-7.8,7.3,11.5,-7.6,9.2,9.9,-7.5,11.4,8.6,-7.7,13.7,7.2,-8.3,15.3,4.8,-8.3,17.1,2.5,-8.7,18.4,-0.1,-8.5,20,-2.7,-8.1,22.6,-4.9,-8,23.3,-8,-8.3,23.4,-11.2,-8.2,24,-13.5,-8.3,23.6,-15,-8.2,23.2,-16.2,-7.9,22.8,-16.7,-7.6,21.3,-15.9,-8,20.1,-14.1,-8.5,18.7,-10.8,-8.2,15.7,-9.4,-8.9,13.9,-7.2,-8.9,11.7,-5.6,-9.1,9.7,-3.4,-9.1,8,-0.1,-9.4,6.6,2.8,-9.6,6.2,6.5,-10.7,4.5,9.3,-11.7,2.9,12.5,-13,1.5,15.3,-14,0.3,18,-15.2,-0.9,19.5,-15.5,-2.1,20.9,-15.7,-1.9,20.8,-15.7,-1.3,20.1,-15.1],
  fArmR: [-48.4,-3.2,2.7,-49.3,-3,2.6,-49.9,-2.9,2.4,-49.7,-2.8,2.4,-47.6,-2.4,2.2,-45.8,-2.1,2.1,-43.9,-1.8,1.9,-42.1,-1.6,1.8,-39.7,-1.3,1.6,-37.4,-1.1,1.5,-35.6,-0.9,1.3,-33.3,-0.6,1,-31.4,-0.4,0.7,-29.3,-0.2,0.4,-27.6,0,0,-29.5,0.1,-0.2,-27.6,0.2,-0.6,-25.3,0.4,-1,-23.3,0.4,-1.3,-20.4,0.3,-1.5,-19.4,0.4,-1.7,-17.8,0.3,-1.8,-17,0.3,-1.7,-17.7,0.3,-1.5,-18.3,0.2,-1.1,-17.9,0.2,-1,-18.7,0.2,-0.7,-20.8,0.2,-0.5,-22.8,0.1,-0.3,-26.1,-0.1,0.2,-29.6,-0.3,0.6,-34.8,-0.7,1.1,-38.1,-1.2,1.5,-41.4,-1.7,1.9,-44.2,-2.2,2.2,-46.7,-2.8,2.6,-48.3,-3.2,2.7,-49.5,-3.5,2.9,-50.2,-3.6,2.9,-49.7,-3.4,2.8],
  thighL: [-42.6,-2.2,2.4,-43.2,-1.8,1.9,-42.2,-1.3,1.4,-40.1,-0.6,0.7,-37.2,0.2,-0.2,-33.7,0.8,-1.2,-30.2,1.3,-2.3,-26.8,1.6,-3.2,-23.5,1.8,-4.1,-20.2,1.8,-4.8,-16.9,1.5,-5,-13.8,1.2,-5.1,-10.2,0.9,-5,-6.7,0.6,-5,-3.5,0.3,-4.8,-1.1,0.1,-3.8,1.3,-0.1,-2.5,4.1,-0.1,-1.4,6.7,-0.1,-0.8,10.2,-0.2,-1.2,13,-0.3,-1.4,15.3,-0.7,-2.5,12.3,-0.7,-3.3,7.1,-0.4,-3,0.7,0,-2.5,-6,0.1,-1,-13.1,0.1,-0.4,-20,0,0.1,-26.3,-0.3,0.7,-31.8,-0.6,1,-35.4,-0.5,0.7,-38.7,-0.7,0.8,-41.2,-1.2,1.4,-42,-1.7,1.9,-42.1,-2,2.3,-41.9,-2.5,2.8,-40.8,-2.6,3,-40.2,-2.9,3.4,-40.1,-2.7,3.1,-40.4,-2.2,2.6],
  shinL: [34.4,0,0,40.6,0,0,44,0,0,46,0,0,46.3,0,0,45.4,0,0,43.6,0,0,41.7,0,0,40.7,0,0,39.9,0,0,39.2,0,0,37.7,0,0,35.8,0,0,33.8,0,0,32.9,0,0,33.8,0,0,34.8,0,0,35.5,0,0,35.6,0,0,35.4,0,0,35.4,0,0,35,0,0,43.1,0,0,53.8,0,0,63.4,0,0,70.7,0,0,75.6,0,0,77.7,0,0,77.5,0,0,75,0,0,70.3,0,0,63.7,0,0,55.1,0,0,45.3,0,0,35.2,0,0,27.2,0,0,21.4,0,0,18.7,0,0,21.2,0,0,26.6,0,0],
  footL: [-6,0,0,-6.5,0,0,-8.2,0,0,-11.3,0,0,-14.6,0,0,-17.3,0,0,-19.1,0,0,-21.1,0,0,-23.3,0,0,-24.6,0,0,-26.7,0,0,-28.4,0,0,-29.6,0,0,-30,0,0,-30.9,0,0,-31.8,0,0,-32.2,0,0,-31,0,0,-28,0,0,-23.3,0,0,-14.2,0,0,-0.2,0,0,12.4,0,0,18.5,0,0,14.4,0,0,7.2,0,0,1.8,0,0,-5.6,0,0,-11.9,0,0,-17.3,0,0,-22.3,0,0,-23.4,0,0,-23.2,0,0,-22.4,0,0,-21.2,0,0,-20.4,0,0,-19.8,0,0,-19.5,0,0,-18.5,0,0,-12.1,0,0],
  thighR: [13.4,0.5,2.2,11.8,0.4,2.1,8,0.3,1.9,3.2,0.1,2,-2.8,-0.1,1.3,-9,-0.1,0.5,-15,-0.1,0.2,-20.8,-0.1,0.3,-25.4,-0.2,0.5,-29.4,-0.5,0.9,-32.8,-0.7,1.1,-36,-0.8,1.2,-38.1,-0.9,1.1,-39.7,-0.8,0.9,-40.9,-0.7,0.8,-41.5,-0.7,0.8,-41.6,-0.8,1,-41.5,-1.3,1.5,-41.8,-1.6,1.7,-41.5,-1.9,2.1,-42,-2,2.3,-42.4,-1.9,2.1,-41.8,-2.3,2.5,-39.8,-2.8,3.3,-36.8,-2.9,3.8,-33.4,-3.4,5.2,-29.9,-3.6,6.3,-26.8,-3.5,6.8,-23.7,-3.3,7.5,-20.8,-3,7.9,-17.1,-2.4,7.7,-13.6,-1.9,7.6,-10.6,-1.4,7.6,-6.8,-0.9,7.2,-3.2,-0.4,6.4,0.7,0.1,5.5,4.9,0.4,4.2,7.9,0.5,3.7,10.9,0.6,3.3,13.8,0.6,2.5],
  shinR: [33.2,0,0,38.7,0,0,47.9,0,0,57.1,0,0,65.4,0,0,71.3,0,0,74.2,0,0,74.6,0,0,72.9,0,0,69.8,0,0,65.2,0,0,59.3,0,0,52.1,0,0,44.8,0,0,37.7,0,0,32.1,0,0,27.7,0,0,25.3,0,0,26.2,0,0,30,0,0,35,0,0,40.4,0,0,44,0,0,45.7,0,0,46,0,0,44.8,0,0,42.7,0,0,41.4,0,0,39.9,0,0,38.9,0,0,37.6,0,0,36.1,0,0,34.7,0,0,33.2,0,0,31.7,0,0,29.5,0,0,27.9,0,0,28.1,0,0,28.9,0,0,29.4,0,0],
  footR: [1.1,0,0,8.4,0,0,16.2,0,0,18.8,0,0,13,0,0,7.1,0,0,0.6,0,0,-5.1,0,0,-12.9,0,0,-17,0,0,-19.5,0,0,-21.6,0,0,-21.7,0,0,-21.8,0,0,-22.7,0,0,-24,0,0,-25.8,0,0,-24.7,0,0,-23.3,0,0,-19.1,0,0,-11.6,0,0,-10.3,0,0,-11.4,0,0,-14.2,0,0,-17.6,0,0,-19.8,0,0,-21.3,0,0,-23.3,0,0,-24.7,0,0,-26.5,0,0,-28.8,0,0,-29.3,0,0,-28.9,0,0,-28.6,0,0,-27.4,0,0,-25.1,0,0,-22.1,0,0,-19.4,0,0,-14.8,0,0,-8,0,0],
  chest: [3.2,4.7,-1.5,2.5,4.5,-0.4,2.4,4.5,0.3,2.3,4.1,0.9,2.1,4,0.9,2.9,3.5,0.5,3.2,3,-0.2,2.8,2.4,-0.7,2.9,1.4,-0.9,2.7,0.4,-0.8,2.8,-1,-0.3,2.8,-1.8,-0.1,2.8,-2.6,0.6,2.9,-3.2,0.8,3.1,-3.7,1,3.3,-4.1,1.5,3.5,-4.8,2.3,3.9,-4.9,2.8,3.5,-5.2,2.9,3.8,-5,2.4,3.8,-5,1.9,3.3,-4.6,1,3,-4.3,0.2,2.6,-4.3,-0.1,2.4,-3.9,-0.9,2.7,-3.4,-0.4,3,-2.2,0.3,2.7,-1.6,0.4,2.5,-0.7,0.6,2.5,0,0.3,2.7,0.9,-0.2,2.5,1.5,-0.6,2.5,2.2,-0.8,2.9,3,-1.1,3.3,3.5,-1.7,3.3,4,-1.7,3.6,4.5,-2.1,4,4.7,-2.3,4.2,4.8,-2.4,4.2,4.7,-2.4],
  neck: [0.4,0.1,0,0.5,0.1,-0.1,0.2,0,0.1,-0.4,-0.1,0.2,0.2,0,0.3,-0.7,-0.1,0.4,-1,-0.2,1,-0.2,0,1,-0.4,-0.1,0.7,0.3,0,0.7,0.5,0.1,0.8,0.2,0,1.1,0.3,0,1.1,0,0,1.7,-0.2,0,2.1,-0.6,-0.1,2.3,-0.8,-0.1,1.8,-0.9,-0.2,1,-0.9,-0.2,1,-1.1,-0.2,0.5,-0.5,-0.1,0.2,-1.1,-0.2,0.1,-1.5,-0.3,0.2,-1.1,-0.2,-0.3,-0.2,-0.1,-0.2,-0.1,0,-0.8,0.2,0,-1,0.5,0.1,-1.1,1.2,0.2,-1.3,1.2,0.2,-1.6,1.2,0.2,-1.3,1.4,0.2,-1.7,1.1,0.2,-1.7,1,0.2,-2.1,0.5,0.1,-1.7,0.3,0.1,-1.3,0.8,0.1,-0.9,-0.1,0,-0.6,-0.3,0,-0.4,0.1,0,-0.1],
  handL: [-7.4,1,-4,-7.1,1,-5,-6.8,0.9,-5.7,-7,1,-6.1,-7,1.3,-6.9,-7.8,1.3,-5.9,-8.3,1.5,-5.5,-7.5,1.4,-4.7,-7.3,1.4,-4.1,-7.1,1.5,-3.5,-6.7,1.3,-2.7,-6.1,1.3,-2.3,-8.8,0.3,-0.4,-9.8,-0.4,0.4,-8.6,0.1,-0.1,-9.8,-0.2,0.2,-10,-1.7,1.5,-10.3,-2.8,2.3,-10.3,-3.2,2.4,-10.5,-3.9,2.8,-10.4,-4.6,3.2,-11,-4.3,2.9,-11,-3.9,2.6,-11.1,-3.2,2.1,-10.8,-2.3,1.6,-10.3,-1.4,1,-10.4,-1.3,1,-10.5,-0.9,0.7,-10,-0.8,0.7,-9.6,-0.4,0.4,-9.7,0.2,-0.2,-9.8,0.5,-0.5,-8.6,0.8,-1,-8.5,1.5,-2,-8.9,1.6,-2.3,-9.2,1.7,-2.8,-9.9,1.3,-2.3,-9.1,1.3,-2.8,-8.3,1.4,-3.7,-7.7,1.2,-3.9],
  handR: [3.3,9.7,-9.2,2.4,8.8,-7.9,4.1,9.8,-9.3,2.8,10.4,-9.6,4.2,9.7,-10.1,4.4,9.1,-10.2,4.5,8.7,-10.6,4.9,8,-10.7,4.6,7.1,-10.5,4.2,6.3,-10.2,3.9,5.5,-9.8,3.6,5,-9.9,5.7,3.7,-9,2.9,3.9,-9.4,3.8,3,-8.6,4.6,3.6,-10.1,5.1,3.1,-10.2,4.1,2.5,-9.4,2.7,2.2,-9.1,1.8,1.8,-9.2,2.7,1.4,-9.3,1.9,1.3,-9.5,1.4,1.3,-9.4,2.3,1.4,-9.9,2.5,1.6,-9.7,0.7,1.8,-8.5,0.5,2.2,-9.2,1.3,2.5,-8.9,1.8,2.9,-8.6,3,3.6,-9.2,3.8,4.4,-9.5,4.7,5.2,-9.2,4.7,5.8,-8.9,5.4,6.7,-9.1,4.5,7.4,-8.7,4.8,8.1,-8.7,4.3,8.7,-8.6,4.6,9.5,-9,3.6,9.6,-8.6,3.1,9.8,-8.8],
};
const JOG = { n: 20, loop: true, T: 0.667, stride: 1.86, st: [0, 0.188, 0.5, 0.183],
  hp: [-12,921,-2, -4,933,-7, 6,944,-11, 16,943,-12, 23,954,-10, 27,966,-9, 29,973,-7, 28,973,-3, 23,965,2, 17,950,5, 11,925,4, 4,932,0, -6,938,-4, -17,933,-6, -25,949,-8, -29,962,-9, -30,968,-9, -27,967,-6, -23,959,-2, -18,944,0],
  toe: [-12,9, -14,6, -16,3, -16,0, -13,-2, -7,-4, -1,-6, 5,-7, 9,-7, 11,-8, 12,-10, 11,-12, 10,-15, 7,-15, 4,-11, 2,-5, -1,2, -3,7, -6,10, -9,10],
  hips: [-2,-14,-1, -4,-7,-2, -5,2,-4, -3,9,-5, 0,15,-5, 3,19,-6, 4,21,-5, 4,19,-5, 3,15,-4, 2,10,-3, 0,5,-3, -2,0,-2, -4,-7,0, -3,-15,2, -1,-21,3, 1,-24,3, 3,-25,3, 3,-23,3, 2,-21,2, 0,-19,1],
  torso: [5,8,-4, 7,4,-2, 7,-1,0, 6,-7,2, 4,-11,3, 2,-15,4, 1,-17,4, 1,-16,5, 2,-14,5, 3,-11,4, 4,-7,4, 5,-3,2, 7,1,0, 6,7,-2, 5,11,-4, 3,14,-5, 2,15,-5, 1,15,-5, 2,14,-5, 4,12,-5],
  head: [-16,-1,-1, -17,-1,0, -17,-1,0, -15,-1,1, -13,-1,2, -11,-1,3, -10,-1,4, -10,-1,5, -10,-1,4, -11,-1,3, -13,-1,1, -15,-1,0, -16,-1,-2, -15,-1,-3, -13,-1,-4, -12,-1,-4, -11,-1,-3, -11,-1,-3, -12,-1,-2, -14,-1,-1],
  uArmL: [60,13,13, 46,10,15, 30,5,16, 16,1,16, 3,-3,16, -5,-5,16, -9,-6,15, -7,-7,16, 0,-8,15, 11,-8,15, 25,-7,15, 40,-4,15, 54,-1,14, 66,3,14, 75,7,14, 81,10,13, 84,11,13, 83,12,12, 79,13,12, 71,14,12],
  fArmL: [-93,0,0, -98,0,0, -101,0,0, -103,0,0, -104,0,0, -104,0,0, -104,0,0, -103,0,0, -102,0,0, -100,0,0, -99,0,0, -98,0,0, -95,0,0, -90,0,0, -86,0,0, -83,0,0, -82,0,0, -82,0,0, -84,0,0, -88,0,0],
  uArmR: [18,20,-19, 32,17,-19, 45,13,-19, 59,8,-19, 70,3,-20, 77,-1,-21, 81,-4,-21, 81,-6,-20, 77,-6,-20, 69,-5,-19, 58,-2,-19, 43,2,-19, 25,6,-18, 8,10,-17, -3,12,-16, -10,14,-15, -11,16,-15, -9,18,-16, -4,20,-17, 5,21,-18],
  fArmR: [-97,0,0, -95,0,0, -93,0,0, -89,0,0, -87,0,0, -85,0,0, -85,0,0, -85,0,0, -86,0,0, -88,0,0, -92,0,0, -96,0,0, -98,0,0, -99,0,0, -100,0,0, -100,0,0, -100,0,0, -100,0,0, -99,0,0, -98,0,0],
  thighL: [-21,3.1,3.1, -10.8,3.1,2.6, -5.8,3.9,4.6, -11.1,10.9,10.2, -20.1,14.2,16.8, -19.7,13.9,20.9, -5.6,3.5,15.3, 9.2,0,13.9, 12,0.2,12.7, 4.7,-0.5,9.7, -6.1,-0.6,6.1, -16.2,0.7,3.2, -26.4,2.4,1.8, -35.7,3.4,2.2, -41.2,3.7,3.2, -43.7,3.6,4.3, -43.1,3.3,5.2, -38.9,3.2,5.5, -32.7,3.4,5, -27.6,3.5,3.9],
  shinL: [35.6,0,0, 29.6,0,0, 30.8,0,0, 42.9,0,0, 59.9,0,0, 69.4,0,0, 65.9,0,0, 53.7,0,0, 52.8,0,0, 64.4,0,0, 78.4,0,0, 87.3,0,0, 92.9,0,0, 94.1,0,0, 88.2,0,0, 77.5,0,0, 64.1,0,0, 49.7,0,0, 38.8,0,0, 36.6,0,0],
  footL: [-14.6,9.6,-3.9, -12.7,3.2,-3.4, -10.7,-5.3,-2.3, -7,-19.8,3.1, 5,-27,16, 18.9,-23.5,27.4, 30.5,-10.9,19.4, 48.3,-5,13.8, 61.8,-1.3,11.2, 66.8,0.7,6.9, 65.2,0.3,1.9, 59.5,-1.1,-2.8, 49.2,-1.7,-7.2, 36.7,-0.4,-11, 24.4,3.5,-13.6, 13.7,8.8,-13.8, 5.2,13.4,-11.9, -1,16,-9, -6.1,16.1,-6.2, -11.9,13.8,-4.3],
  thighR: [-0.5,1.8,-6.2, -11.6,0.1,-1.4, -22.8,-2.4,1.4, -33.6,-4.3,1.6, -40.7,-5.3,0.6, -43.9,-5.5,-0.3, -43.5,-5.4,-0.8, -39.6,-5.2,-0.7, -33.6,-4.9,0, -27.1,-4.5,1.3, -20.8,-3.8,2.4, -11.5,-3,2.7, -5.6,-4.3,-0.1, -11.6,-17.8,-10.8, -16.7,-12,-13.7, -15.1,-12.9,-19.8, -0.6,-7.1,-19, 17.3,0.4,-15.5, 19.2,0.1,-14.6, 11.3,1.4,-11.2],
  shinR: [75.5,0,0, 85.4,0,0, 91.2,0,0, 92.2,0,0, 86.6,0,0, 75.9,0,0, 62.3,0,0, 48.4,0,0, 37.9,0,0, 33,0,0, 32.7,0,0, 30.1,0,0, 32.1,0,0, 46.6,0,0, 62,0,0, 69.1,0,0, 61.5,0,0, 44.9,0,0, 44.9,0,0, 59.1,0,0],
  footR: [63.2,-3.6,-6.8, 57.1,-2.9,-1.3, 47.3,-2.2,3.2, 35.6,-2.8,6.7, 24,-5.4,8.8, 13.8,-9.1,8.7, 6,-12,6.9, 0.6,-12.9,4.9, -3.3,-11.8,3.6, -6.7,-9.3,3, -9.8,-5.6,2.9, -10.5,-0.7,2.5, -10.4,7.3,1.3, -7,28.1,-7.3, 3.8,24.6,-17.1, 18.6,22.6,-29.1, 33.1,13.5,-26.6, 51.8,4.9,-16.8, 64.3,0.5,-15.8, 66.9,-2.7,-12.1],
  chest: [5,8,-4, 7,4,-2, 7,-1,0, 6,-7,2, 4,-11,3, 2,-15,4, 1,-17,4, 1,-16,5, 2,-14,5, 3,-11,4, 4,-7,4, 5,-3,2, 7,1,0, 6,7,-2, 5,11,-4, 3,14,-5, 2,15,-5, 1,15,-5, 2,14,-5, 4,12,-5],
  neck: [10,1,5, 10,1,4, 10,1,2, 11,1,0, 11,1,-2, 11,1,-4, 10,1,-6, 10,1,-6, 10,0,-6, 10,0,-5, 10,0,-4, 10,-1,-2, 9,-1,1, 10,-1,4, 11,-1,6, 12,0,7, 12,0,8, 12,1,8, 11,1,7, 11,1,6],
  handL: [-5,6,-1, -2,6,-3, 2,5,-6, 5,5,-9, 7,4,-11, 8,3,-10, 7,3,-9, 6,3,-10, 3,3,-11, 0,4,-13, -4,5,-13, -7,7,-12, -9,7,-10, -10,7,-7, -8,6,-4, -6,6,-2, -5,6,0, -5,6,1, -5,6,1, -6,6,1],
  handR: [4,-8,13, 1,-9,10, -1,-10,7, -3,-10,4, -5,-10,3, -7,-10,3, -9,-10,2, -10,-10,2, -10,-10,2, -9,-10,2, -8,-10,2, -5,-10,3, -2,-9,5, 0,-9,8, 0,-9,10, 1,-9,12, 2,-9,14, 5,-8,15, 7,-7,15, 6,-8,15],
};
const RUN = { n: 20, loop: true, T: 0.667, stride: 3.311, st: [0, 0.167, 0.5, 0.163],
  hp: [-11,916,-3, -2,936,-8, 8,944,-12, 17,943,-12, 24,956,-10, 28,967,-9, 29,974,-6, 27,972,-2, 22,963,3, 16,946,6, 10,920,4, 2,934,0, -8,936,-5, -19,932,-6, -26,951,-8, -30,964,-9, -30,968,-9, -27,966,-6, -22,957,-2, -17,941,0],
  toe: [-12,9, -15,6, -16,3, -16,0, -12,-3, -6,-5, 0,-6, 6,-7, 9,-7, 12,-8, 12,-10, 11,-13, 9,-15, 7,-15, 4,-11, 1,-4, -1,3, -4,8, -6,10, -9,10],
  hips: [-3,-13,-1, -5,-5,-2, -5,3,-4, -3,11,-5, 1,16,-5, 3,20,-6, 4,21,-5, 4,19,-5, 3,14,-4, 2,9,-3, 0,4,-3, -2,-1,-2, -4,-8,0, -3,-16,2, -1,-22,3, 1,-24,3, 3,-25,3, 3,-23,3, 2,-21,1, 0,-18,0],
  torso: [9,8,-4, 10,3,-2, 11,-2,0, 9,-7,3, 7,-12,4, 6,-15,5, 5,-17,5, 5,-16,5, 5,-14,5, 6,-11,5, 8,-7,4, 9,-2,2, 10,2,-1, 9,7,-3, 8,12,-5, 6,14,-6, 5,15,-6, 5,15,-6, 6,14,-6, 7,11,-5],
  head: [-16,-1,-1, -17,-1,0, -16,-1,0, -14,-1,1, -12,-1,2, -11,-1,4, -10,-1,4, -10,-1,5, -10,-1,4, -11,-1,3, -13,-1,1, -16,-1,-1, -16,-1,-3, -15,-1,-4, -13,-1,-4, -12,-1,-4, -11,-1,-3, -12,-1,-3, -12,-1,-2, -14,-1,-1],
  uArmL: [51,12,14, 37,9,16, 21,4,17, 7,0,17, -5,-3,17, -13,-5,17, -15,-6,17, -13,-7,17, -5,-7,17, 7,-7,16, 21,-6,15, 36,-3,15, 49,0,14, 61,4,14, 69,7,14, 75,9,13, 77,11,13, 76,12,13, 71,12,12, 63,13,12],
  fArmL: [-94,0,0, -99,0,0, -102,0,0, -103,0,0, -104,0,0, -104,0,0, -104,0,0, -103,0,0, -102,0,0, -100,0,0, -99,0,0, -98,0,0, -94,0,0, -89,0,0, -85,0,0, -82,0,0, -81,0,0, -82,0,0, -85,0,0, -89,0,0],
  uArmR: [13,19,-19, 27,16,-19, 41,12,-18, 54,7,-19, 65,3,-20, 72,0,-21, 75,-3,-21, 74,-5,-20, 69,-4,-20, 61,-3,-19, 49,0,-18, 33,3,-18, 15,7,-17, -1,10,-16, -12,12,-16, -17,14,-15, -18,16,-16, -15,18,-17, -9,20,-18, 0,20,-19],
  fArmR: [-97,0,0, -95,0,0, -92,0,0, -89,0,0, -86,0,0, -85,0,0, -85,0,0, -85,0,0, -86,0,0, -89,0,0, -93,0,0, -97,0,0, -99,0,0, -99,0,0, -100,0,0, -100,0,0, -100,0,0, -100,0,0, -99,0,0, -98,0,0],
  thighL: [-25.5,14.2,7.8, -11.3,12.7,5.7, 0.2,10.7,7, 5.3,8,9.9, 10.9,-0.3,11.4, 17.8,-6.6,12.1, 21.9,-9.3,12.2, 22.1,-9.9,11.4, 17.8,-8.6,9.7, 9.8,-5.9,7.6, -1.5,-1.9,6.2, -14.5,2.7,6.6, -28.5,6.7,9.1, -41.9,9.7,12.9, -53,11.4,16.7, -59.7,12.4,19.2, -61.5,13.4,19.9, -58.4,14.7,18.7, -50.9,15.9,15.8, -40.1,16,12],
  shinL: [33.7,0,0, 30.7,0,0, 28.7,0,0, 31.4,0,0, 39.9,0,0, 49.2,0,0, 60.8,0,0, 74.5,0,0, 89.1,0,0, 103.2,0,0, 114.4,0,0, 121.4,0,0, 121.9,0,0, 115.9,0,0, 105.1,0,0, 90.1,0,0, 73.9,0,0, 59.3,0,0, 47.8,0,0, 40.4,0,0],
  footL: [-8.7,-3.5,-3, -12.8,-8.2,-3.1, -13.9,-13.3,-2.8, -10.3,-16.8,-0.6, -3.6,-12.2,1.6, 4.9,-7.2,2, 13.1,-4.2,1.7, 19.5,-2.7,1, 23.6,-2,0.5, 25,-1.7,0.3, 24.6,-1.8,0.3, 22.1,-2.4,0.5, 19.6,-3,0.5, 16.8,-3.2,0.1, 13.5,-2.8,-0.5, 10.1,-1.9,-1.1, 6.4,-1.1,-1.6, 2.5,-0.6,-1.9, -1.4,-0.9,-2.1, -5.5,-1.9,-2.4],
  thighR: [4.8,7.4,-3.3, -8.9,1.4,-1.7, -23.7,-4.7,-2.6, -38.1,-9.4,-5.6, -50.2,-12,-9.3, -58.1,-13.2,-11.9, -60.6,-13.9,-12.6, -57.7,-14.7,-11.3, -50,-15.3,-8.2, -38.7,-14.8,-4.2, -23.4,-12.5,-0.4, -8.4,-8.9,0.9, 4.2,-4.9,-1.6, 10.4,-0.5,-6.3, 17.7,8.6,-9.1, 25.2,13.5,-11.3, 29.4,15.2,-12.3, 29.6,15.4,-11.8, 25.2,14.4,-9.7, 17,11.8,-6.5],
  shinR: [109.8,0,0, 117.5,0,0, 118.7,0,0, 113.7,0,0, 103.4,0,0, 89.4,0,0, 74.1,0,0, 60.1,0,0, 48.7,0,0, 40.6,0,0, 32.9,0,0, 29.4,0,0, 27.4,0,0, 30.5,0,0, 37.9,0,0, 45.8,0,0, 56.6,0,0, 69.6,0,0, 83.9,0,0, 98.2,0,0],
  footR: [24.1,-0.7,0.2, 20.7,-0.7,-0.1, 17.6,-0.5,-0.5, 14.4,-0.5,-0.7, 11.4,-0.7,-0.8, 8.6,-1,-0.8, 5.8,-1,-0.7, 2.9,-0.5,-0.5, 0,0.6,-0.1, -3.4,2.1,0.6, -6.5,4,1.4, -11.7,6.5,2.4, -14.3,9.4,2.6, -10.7,10.7,0.6, -3.5,4.9,-0.4, 6.1,1.5,0, 14.7,0.4,0.5, 21.1,0.2,0.8, 24.6,0,0.7, 25.2,-0.4,0.5],
  chest: [9,8,-4, 10,3,-2, 11,-2,0, 9,-7,3, 7,-12,4, 6,-15,5, 5,-17,5, 5,-16,5, 5,-14,5, 6,-11,5, 8,-7,4, 9,-2,2, 10,2,-1, 9,7,-3, 8,12,-5, 6,14,-6, 5,15,-6, 5,15,-6, 6,14,-6, 7,11,-5],
  neck: [8,1,5, 8,1,4, 8,1,2, 9,1,0, 9,1,-2, 9,1,-4, 8,1,-6, 8,1,-6, 8,0,-6, 8,0,-5, 8,0,-3, 7,0,-1, 7,-1,2, 8,-1,4, 9,-1,6, 10,0,7, 10,0,8, 9,0,7, 9,1,7, 8,1,6],
  handL: [-5,6,-1, -2,6,-3, 2,5,-6, 6,5,-10, 8,4,-11, 8,3,-10, 7,3,-9, 6,3,-10, 3,3,-11, -1,4,-13, -4,6,-13, -7,7,-12, -10,7,-9, -10,7,-6, -8,6,-4, -6,6,-1, -5,6,0, -5,6,1, -5,6,1, -6,6,1],
  handR: [4,-9,13, 1,-10,10, -2,-10,6, -4,-10,4, -5,-10,3, -7,-10,2, -9,-10,2, -10,-10,2, -10,-10,2, -9,-10,2, -7,-10,2, -5,-10,3, -2,-9,6, 0,-9,8, 0,-9,10, 1,-9,12, 3,-9,14, 5,-8,15, 7,-7,15, 6,-8,15],
};
const JUMP_UP = { n: 8, loop: false, T: 1.333, stride: 0, st: null,
  hp: [-14,563,-111, -34,918,-31, -39,925,-33, -37,923,-37, -34,919,-43, -32,915,-50, -30,913,-56, -29,911,-58],
  toe: [0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0],
  hips: [6,-13,1, -25,-15,-9, -32,-17,-13, -31,-16,-12, -26,-14,-11, -21,-13,-9, -17,-12,-8, -15,-11,-8],
  torso: [25,1,1, 10,0,1, 30,-2,0, 31,-2,0, 28,-2,1, 24,-2,2, 20,-2,2, 18,-2,3],
  head: [-15,9,-2, 9,10,-3, 9,12,-8, 7,11,-8, 10,11,-8, 12,10,-8, 15,9,-7, 16,9,-7],
  uArmL: [-39,-5,25, 30,-13,32, -2,11,66, -25,19,77, -19,16,77, -9,13,75, 0,9,73, 5,8,72],
  fArmL: [-32,0,0, -51,0,0, -44,0,0, -33,0,0, -30,0,0, -29,0,0, -28,0,0, -28,0,0],
  uArmR: [-29,7,-37, 52,12,-55, -7,-12,-94, -23,-12,-101, -17,-13,-98, -8,-15,-92, 3,-15,-84, 9,-14,-80],
  fArmR: [-44,0,0, -69,0,0, -64,0,0, -54,0,0, -44,0,0, -36,0,0, -30,0,0, -28,0,0],
  thighL: [-79.4,-7.5,19, -25.4,5.9,33.2, -14.7,8.9,54.3, -17.4,13.7,50, -23.1,16.1,47.6, -28.9,16.8,46.6, -33.7,16.7,46.1, -35.8,16.4,45.9],
  shinL: [102.5,0,0, 108.1,0,0, 133.2,0,0, 124.6,0,0, 116.2,0,0, 110.7,0,0, 108,0,0, 107.3,0,0],
  footL: [-27.6,-8.6,-12.3, 8.1,-19.7,-10.2, -29.2,-33.3,-24.3, -32.6,-24.2,-24.6, -26.4,-21.7,-20.9, -24.5,-20.4,-19.1, -25.3,-19.6,-18.5, -26.1,-19.2,-18.4],
  thighR: [-59.7,-14.4,-44.5, -3.1,-37.5,-20.3, -51.1,-26.6,-35.5, -36.1,-31.1,-32.2, -20.1,-36.3,-24.5, -6.7,-39.4,-14.8, -0.6,-40.1,-8.4, 0,-40.1,-6.8],
  shinR: [108.9,0,0, 56,0,0, 113.7,0,0, 95.8,0,0, 73.2,0,0, 51.8,0,0, 39.4,0,0, 36.6,0,0],
  footR: [-58.2,13.3,16.1, 26.9,21.7,-7.9, -18.7,24.2,-3.2, -24,27.7,1.8, -6.4,27.3,-2.4, 14,23.8,-7, 23.4,21,-7.6, 25.1,20.1,-7.3],
  chest: [25,1,1, 10,0,1, 30,-2,0, 31,-2,0, 28,-2,1, 24,-2,2, 20,-2,2, 18,-2,3],
  neck: [-22,-1,-1, 7,2,-1, -7,5,0, -9,5,0, -8,4,-1, -5,4,-1, -3,3,-1, -2,3,-1],
  handL: [-12,0,-3, -11,27,0, -4,39,-6, -4,25,-7, -4,25,-7, -4,26,-7, -4,27,-7, -4,27,-7],
  handR: [-13,-1,5, -16,-30,-2, -14,-15,3, -10,3,-4, -11,2,-2, -12,-2,1, -13,-6,4, -14,-8,5],
};
const JUMP_AIR = { n: 8, loop: true, T: 2.5, stride: 0, st: null,
  hp: [-29,911,-58, -26,911,-58, -22,911,-57, -19,911,-56, -19,911,-56, -23,911,-57, -27,911,-57, -30,911,-58],
  toe: [0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0],
  hips: [-15,-11,-8, -15,-13,-6, -15,-13,-3, -15,-12,0, -15,-10,0, -15,-8,-2, -15,-8,-5, -15,-9,-7],
  torso: [18,-2,3, 18,-3,2, 18,-3,2, 18,-3,1, 18,-3,1, 18,-3,2, 18,-2,2, 18,-2,3],
  head: [16,9,-7, 17,9,-8, 18,8,-9, 19,8,-10, 18,8,-9, 17,9,-8, 16,9,-7, 15,9,-7],
  uArmL: [5,8,72, 4,8,72, 4,8,72, 4,6,71, 3,4,71, 4,3,71, 4,4,72, 5,6,72],
  fArmL: [-28,0,0, -24,0,0, -20,0,0, -21,0,0, -24,0,0, -29,0,0, -32,0,0, -31,0,0],
  uArmR: [9,-14,-80, 8,-13,-80, 7,-14,-80, 7,-16,-79, 7,-17,-78, 8,-18,-78, 9,-17,-78, 9,-15,-79],
  fArmR: [-28,0,0, -30,0,0, -34,0,0, -38,0,0, -40,0,0, -38,0,0, -34,0,0, -30,0,0],
  thighL: [-35.8,16.4,45.9, -33.7,21.1,42.6, -31.4,25.6,38.6, -30.3,27.8,36.1, -31.9,26.3,37.4, -34.7,21.9,41.1, -36.7,16.9,45, -37,14.5,47],
  shinL: [107.3,0,0, 103,0,0, 98.5,0,0, 96.3,0,0, 98.5,0,0, 103.2,0,0, 107.6,0,0, 109.4,0,0],
  footL: [-26.1,-19.2,-18.4, -24.5,-17.3,-17.8, -22.4,-16.6,-16.4, -21.1,-17.5,-14.9, -21.7,-19.2,-14.3, -23.5,-21.1,-14.7, -25.4,-22,-16.2, -26.5,-21.3,-17.8],
  thighR: [0,-40.1,-6.8, -1.7,-39.4,-9.7, -8.3,-38.6,-16.5, -14.9,-37.1,-22.4, -17.7,-36.6,-24, -15.8,-38,-21, -10,-39.8,-15, -3.5,-40.6,-9],
  shinR: [36.6,0,0, 35.6,0,0, 41.2,0,0, 48.7,0,0, 53.7,0,0, 53.8,0,0, 49.1,0,0, 42.3,0,0],
  footR: [25.1,20.1,-7.3, 26.1,21,-8, 23.7,21.6,-8.1, 19.9,21.4,-7.2, 17,20.4,-6.1, 16.4,19.4,-5.4, 18.3,19,-5.5, 21.9,19.4,-6.4],
  chest: [18,-2,3, 18,-3,2, 18,-3,2, 18,-3,1, 18,-3,1, 18,-3,2, 18,-2,2, 18,-2,3],
  neck: [-2,3,-1, -2,3,-2, -2,3,-2, -2,2,-2, -2,3,-1, -2,3,-1, -2,3,-1, -2,3,-1],
  handL: [-4,27,-7, -4,27,-7, -4,27,-7, -4,27,-7, -4,27,-7, -4,27,-7, -4,27,-7, -4,27,-7],
  handR: [-14,-8,5, -14,-8,5, -14,-8,5, -14,-8,5, -14,-8,5, -14,-8,5, -14,-8,5, -14,-8,5],
};
const JUMP_LAND = { n: 10, loop: false, T: 0.95, stride: 0, st: null,
  hp: [-29,961,-45, -14,553,-111, -12,469,-110, -10,534,-106, -9,639,-100, -8,746,-92, -7,834,-83, -7,891,-73, -7,910,-64, -7,912,-56],
  toe: [-30,-26, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0, 0,0],
  hips: [-4,-13,-6, 6,-13,1, 15,-13,3, 18,-13,4, 17,-13,4, 15,-13,3, 11,-13,3, 7,-13,2, 3,-13,1, 0,-13,0],
  torso: [14,-2,3, 16,1,1, 20,1,1, 24,1,1, 27,1,0, 27,1,1, 25,1,1, 22,1,1, 18,1,1, 13,0,1],
  head: [23,9,-9, 21,7,-6, 5,8,-5, 2,8,-5, 4,8,-5, 8,8,-5, 14,8,-6, 20,8,-6, 22,9,-5, 19,10,-4],
  uArmL: [1,9,71, -30,3,47, -47,0,31, -54,-10,22, -57,-16,18, -52,-18,17, -44,-19,17, -33,-19,17, -21,-18,17, -9,-18,17],
  fArmL: [-32,0,0, -22,0,0, -24,0,0, -35,0,0, -47,0,0, -51,0,0, -50,0,0, -47,0,0, -43,0,0, -39,0,0],
  uArmR: [6,-12,-75, -8,-15,-71, -24,-6,-61, -37,3,-47, -44,7,-38, -42,8,-34, -35,8,-32, -24,8,-30, -12,8,-29, 0,8,-28],
  fArmR: [-40,0,0, -42,0,0, -44,0,0, -44,0,0, -44,0,0, -44,0,0, -44,0,0, -44,0,0, -44,0,0, -44,0,0],
  thighL: [-35.6,26.7,30.6, -81.2,-8.2,18.8, -98.9,-14.2,16.3, -94.5,-10.3,16.9, -82.2,-4,17.7, -67.3,1.9,17.4, -51.4,7.2,16.2, -36.5,11.8,14.5, -29,14,14, -24.7,14.2,13.8],
  shinL: [34.2,0,0, 103.9,0,0, 115.5,0,0, 106.8,0,0, 90.9,0,0, 71.6,0,0, 51,0,0, 32,0,0, 26.2,0,0, 26.1,0,0],
  footL: [29.7,-28.4,12.7, -27.8,-8.6,-12.6, -28.8,-7.6,-18.9, -28,-6.8,-18.4, -24.8,-6.9,-15.6, -19.1,-7.4,-13.2, -11.7,-8.2,-11.3, -4.1,-9.6,-9.8, -2.3,-10.9,-8.6, -3,-10.9,-8],
  thighR: [-5.4,-43.9,-15.4, -60.2,-13.1,-43.5, -67.6,-1.2,-32, -67.9,-5.2,-31.5, -61.6,-12.2,-30.6, -51.1,-19.8,-28.9, -38.2,-27.4,-26.1, -24.7,-34.9,-22.4, -17.5,-40.4,-21.9, -14.4,-43.6,-23.5],
  shinR: [27.8,0,0, 110.5,0,0, 122.9,0,0, 113.4,0,0, 96.2,0,0, 75.9,0,0, 54.7,0,0, 34.9,0,0, 27,0,0, 25.8,0,0],
  footR: [7.1,19.9,4.4, -59,11.9,16.2, -64.5,-2.5,17.9, -59.3,-1.6,16, -51,-0.1,13.5, -41.3,2.2,12.1, -31.2,5.1,11.6, -22,8.8,11.8, -18.7,13,12.6, -18.7,16.3,13.5],
  chest: [14,-2,3, 16,1,1, 20,1,1, 24,1,1, 27,1,0, 27,1,1, 25,1,1, 22,1,1, 18,1,1, 13,0,1],
  neck: [2,3,-1, -13,-1,-1, -17,-1,-1, -22,-1,-1, -24,-1,-1, -24,-1,-1, -22,-1,-1, -19,-1,-1, -15,-1,-1, -10,-1,-2],
  handL: [-4,27,-7, -4,13,-8, -6,10,-7, -9,11,-5, -11,6,-3, -12,3,-2, -12,3,-2, -12,2,-2, -12,2,-3, -12,1,-3],
  handR: [-14,-8,5, -14,-4,5, -13,-1,5, -12,-4,2, -12,-10,0, -12,-11,-1, -12,-11,-1, -12,-9,0, -12,-7,1, -13,-5,3],
};
const CLIPS = [IDLE, WALK, JOG, RUN, JUMP_UP, JUMP_AIR, JUMP_LAND];
{ // tables -> quaternions (signs kept continuous along each bone's track), metres, radians
  const e = new THREE.Euler(), k = new Q(), D = PI / 180, NB = POSE_BONES.length;
  for (const c of CLIPS) {
    c.q = new Float32Array(c.n * NB * 4);
    POSE_BONES.forEach((name, b) => {
      const a = c[name]; let px = 0, py = 0, pz = 0, pw = 1;
      for (let i = 0; i < c.n; i++) {
        k.setFromEuler(e.set(a[i * 3] * D, a[i * 3 + 1] * D, a[i * 3 + 2] * D));
        if (i && k.x * px + k.y * py + k.z * pz + k.w * pw < 0) k.set(-k.x, -k.y, -k.z, -k.w);
        c.q.set([px = k.x, py = k.y, pz = k.z, pw = k.w], (i * NB + b) * 4);
      }
    });
    c.p = Float32Array.from(c.hp, x => x / 1000); c.t = Float32Array.from(c.toe, x => x * D);
  }
}
// A clip at u (0..1 through it; loops wrap, the others hold their ends): Catmull-Rom through the keys.
function sampleClip(c, u, P) {
  const n = c.n, NB = POSE_BONES.length, q = c.q, hp = c.p;
  const f = c.loop ? (u - Math.floor(u)) * n : clamp(u, 0, 1) * (n - 1), i1 = Math.min(Math.floor(f), c.loop ? n - 1 : n - 2), t = f - i1, t2 = t * t, t3 = t2 * t;
  const ix = j => c.loop ? ((j % n) + n) % n : clamp(j, 0, n - 1), i0 = ix(i1 - 1), i2 = ix(i1 + 1), i3 = ix(i1 + 2);
  const w0 = -0.5 * t3 + t2 - 0.5 * t, w1 = 1.5 * t3 - 2.5 * t2 + 1, w2 = -1.5 * t3 + 2 * t2 + 0.5 * t, w3 = 0.5 * t3 - 0.5 * t2;
  for (let b = 0; b < NB; b++) {
    const a = (i0 * NB + b) * 4, o = (i1 * NB + b) * 4, d = (i2 * NB + b) * 4, g = (i3 * NB + b) * 4;
    const s0 = q[a] * q[o] + q[a + 1] * q[o + 1] + q[a + 2] * q[o + 2] + q[a + 3] * q[o + 3] < 0 ? -w0 : w0, s2 = q[d] * q[o] + q[d + 1] * q[o + 1] + q[d + 2] * q[o + 2] + q[d + 3] * q[o + 3] < 0 ? -w2 : w2,
      s3 = q[g] * q[o] + q[g + 1] * q[o + 1] + q[g + 2] * q[o + 2] + q[g + 3] * q[o + 3] < 0 ? -w3 : w3;
    P.q[b].set(q[a] * s0 + q[o] * w1 + q[d] * s2 + q[g] * s3, q[a + 1] * s0 + q[o + 1] * w1 + q[d + 1] * s2 + q[g + 1] * s3, q[a + 2] * s0 + q[o + 2] * w1 + q[d + 2] * s2 + q[g + 2] * s3, q[a + 3] * s0 + q[o + 3] * w1 + q[d + 3] * s2 + q[g + 3] * s3).normalize();
  }
  P.hp.set(hp[i0 * 3] * w0 + hp[i1 * 3] * w1 + hp[i2 * 3] * w2 + hp[i3 * 3] * w3, hp[i0 * 3 + 1] * w0 + hp[i1 * 3 + 1] * w1 + hp[i2 * 3 + 1] * w2 + hp[i3 * 3 + 1] * w3, hp[i0 * 3 + 2] * w0 + hp[i1 * 3 + 2] * w1 + hp[i2 * 3 + 2] * w2 + hp[i3 * 3 + 2] * w3);
  P.x[0] = c.t[i1 * 2] + (c.t[i2 * 2] - c.t[i1 * 2]) * t; P.x[1] = c.t[i1 * 2 + 1] + (c.t[i2 * 2 + 1] - c.t[i1 * 2 + 1]) * t;
  return P;
}

// ---------------------------------------------------------------- gait: which clips, how fast, feet that don't slide
// The game's speeds are a person's: a brisk walk at 1.6 m/s, a run at 5.5 (Shift), slower when aiming or crouched.
//   speed      0      1.3     2.6     7.5
//   clip       Idle   Walk    Jog     Run        (120 steps/min walking, 169 jogging, 205 running)
// The default is a relaxed walk at 1.3 m/s (0.65 m steps); Shift runs at 7.5. The Jog (the Run clip at an easy jog's
// stride with a low heel) is what the body passes through between them. Which clips are mixed follows the speed with a
// short lag (a sixth of a second), so a sudden change of pace is a change of gait over a few steps and not in a frame;
// the phase still advances by the real distance covered.
//
// What the tables' making does about knees and feet (tools: the bake script; measured there and in the game):
//   - the leg is never straightened past 99.5% of its length and nears that softly, and the hips come down to meet a
//     planted foot first: the knee keeps 11 degrees or more and cannot snap straight when a stride asks for more
//     reach than the leg has;
//   - the Run's longer stride (4.39 m at 7.5 m/s, 205 steps/min; the clip's own is 3.31 m) is made by re-timing the
//     cycle (the same ground contact covered sooner, a longer flight), not by stretching the reach. Stretching it was
//     the knee pop: the foot's target ran out of reach at toe-off, the leg locked straight (0-4 degrees) and re-bent,
//     28 degrees in one 60 fps frame; it is 9 now, the clip's own rate;
//   - the Jog's shorter stride is scaled only near the ground, fading out over 0.7 m of foot height (10 a frame);
//   - the Walk: its 74% stance and hurried 26% swing are re-timed to a person's 65 / 35 (the double support played
//     faster), its strides shortened to what these legs reach (1.3 m), the hips set on one smooth 4 cm wave (lowest
//     in double support, highest over the standing leg), the swing foot carried at a fifth of its clearance, and the
//     arms made a relaxed stroll's: a small pendulum from the shoulder (about 18 degrees forward, 12 back), elbows
//     nearly straight (12-20 degrees), forearm and hand trailing the upper arm by 4% of the cycle.
// One running gait for every speed from the default up, and the Walk below it:
//   speed      0      1.3     2.6 ........ 4.8 ........ 9.75 ........ 16
//   clip       Idle   Walk    Jog  --------- (heel and lean rising) ---------  Run
//   steps/min         120     168          180          200           220
//   stride m          1.3     1.86         3.2          5.85          8.7     (flight share of the cycle: 61% .. 87%)
// Jog and Run are the same clip with the same foot contacts at the same phases (the Jog with a short stride, a low
// heel and less lean), so mixing them never averages two different knee shapes. That was the pop at 4.8 m/s and
// through walk <-> run: the Run table had been re-timed (stance 12% of the cycle against the Jog's 19%), and a
// cross-fade of the two slid the knee between two curves as the weight moved. Up to the Run's own stride (3.31 m,
// at 5.3 m/s) the mix is simply the one whose stride fits the speed. Past it the stride grows the way a runner's
// does: the contact with the ground stays the clip's own (0.55 m), covered at the body's speed, and the flight
// between contacts lengthens; 16 m/s is long flights between brief contacts. That re-timing is done on the phase
// itself: Lg.ph is the clip's phase, advanced at the rate the part it is in (stance or flight) needs, so it never
// jumps or runs backwards when the speed changes mid-stride.
// At the default speed the arms and trunk are the relaxed Walk's (in step: both loops start at the left foot's
// strike), giving way to the Run's driving arms with speed.
const CADENCE = [[2.6, 1.4], [4.8, 1.5], [9.75, 1.667], [16, 1.833], [28.5, 2.5]]; // strides per second (x120 = steps per minute); past 16 m/s: the speed dial turned up
const WALK_AT = 2.0, JOG_AT = 2.6, LOOPS = [IDLE, WALK, JOG, RUN];
function gaitOf(sp, G, dt = -1) {
  const w = G.w ?? (G.w = [0, 0, 0, 0]);
  const bl = G.bl = dt >= 0 && G.bl !== undefined ? damp(G.bl, sp, 6, dt) : sp; // the speed the mix is for: it follows the real one with a lag
  w[0] = w[1] = w[2] = w[3] = 0;
  const run = bl <= WALK_AT ? 0 : smooth(WALK_AT, JOG_AT, bl), walk = bl <= WALK_AT ? smooth(0, WALK_AT, bl) : 1 - run;
  let i = 0; while (i < CADENCE.length - 2 && bl > CADENCE[i + 1][0]) i++;
  const cad = lerp(CADENCE[i][1], CADENCE[i + 1][1], clamp((bl - CADENCE[i][0]) / (CADENCE[i + 1][0] - CADENCE[i][0]), 0, 1));
  const rs = Math.max(bl, JOG_AT) / cad, mv = walk + run;            // the running stride at this speed
  const h = clamp((rs - JOG.stride) / (RUN.stride - JOG.stride), 0, 1); // up to the Run's own stride (3.31 m, at 5.3 m/s): the mix of Jog and Run that has that stride
  w[0] = 1 - walk - run; w[1] = walk; w[2] = run * (1 - h); w[3] = run * h;
  const stride = mv > 0 ? (walk * WALK.stride + run * rs) / mv : WALK.stride;
  const s = RUN.st[1], k = Math.min(1, RUN.stride / rs);              // past it: stance as a share of the clip's own (a sprint: shorter, the flight longer)
  G.sp = sp; G.cyc = sp > 0.02 ? Math.min(sp / stride, Math.max(2.1, cad)) : 0; G.stride = stride; G.mv = smooth(0.15, 1.0, sp);
  G.k = mv > 0 ? (walk + run * k) / mv : 1; G.relax = 1 - smooth(JOG_AT, 6.5, bl); G.beta = lerp(WALK.st[1], s * k, mv > 0 ? run / mv : 0);
  return G;
}
// advance the clip phase: stance parts (the first RUN.st[1] after each strike, at 0 and 0.5) take k of their share of the cycle
function stepPhase(Lg, dt) {
  const G = Lg.G, s = RUN.st[1], u = Lg.ph, st = u < s || (u >= 0.5 && u < 0.5 + s);
  Lg.ph = (u + G.cyc * dt * (st ? 1 / G.k : (0.5 - s) / (0.5 - s * G.k))) % 1;
}
const makeLegs = () => ({ ph: 0, live: false, drop: 0, G: gaitOf(0, {}), feet: [0, 1].map(() => ({ w: v(), off: 0, a: v(), q: new Q(), lock: false, lw: v(), dl: v() })) });

// Standing, walking, running, sprinting: the clips mixed for this speed, at this phase (0..1). t: seconds, for the idle.
const _mixP = newPose(), _relP = newPose(), _G = {};
const RELAX = [[UA, 0.8], [FA, 0.8], [UA + 2, 0.8], [FA + 2, 0.8], [HAND, 0.8], [HAND + 1, 0.8], [SPN, 0.5], [CHS, 0.5], [NECK, 0.5], [HEAD, 0.5]];
function clipLoco(P, ph, sp, t, G = null) {
  if (!G) G = gaitOf(sp, _G);
  const w = G.w, u = ph - Math.floor(ph);
  let acc = 0, walked = false;
  for (let j = 0; j < 4; j++) {
    if (w[j] <= 0) continue;
    const dst = acc > 0 ? _mixP : P;
    sampleClip(LOOPS[j], j ? u : t / IDLE.T, dst);
    if (!j) dst.x[0] = dst.x[1] = 0;
    if (acc > 0) blendPose(P, P, _mixP, w[j] / (acc + w[j]));
    acc += w[j]; walked ||= j === 1;
  }
  const rl = G.relax * (w[2] + w[3]);                                // the running gait at an easy pace: the Walk's loose arms and upright trunk
  if (rl > 0.01) { sampleClip(WALK, u, _relP); for (const [b, k] of RELAX) P.q[b].slerp(_relP.q[b], rl * k); }
  // the default pace (4.8 m/s) as an easy, contained jog: arms carried close with a small swing, knees that lift and
  // kick back less. The thighs (where each foot lands) are untouched, so the stride and the planted feet stay as they
  // are. Full at the default speed, gone by a sprint.
  const calm = (w[2] + w[3]) * (1 - smooth(5.5, 8.5, sp));
  if (calm > 0.01) {
    for (let k = 0; k < 2; k++) {
      P.q[ua(k)].slerp(_calmArm[k], 0.45 * calm); P.q[fa(k)].slerp(_calmFore, 0.35 * calm);
      const q = P.q[sh(k)], a = 2 * Math.atan2(q.x, q.w), b = a > 0.35 ? 0.35 + (a - 0.35) * (1 - 0.4 * calm) : a;
      q.setFromAxisAngle(_xAxis, b);
    }
  }
  return P;
}
const _xAxis = new V3(1, 0, 0), _calmArm = [new Q().setFromEuler(new THREE.Euler(0.05, 0, 0.1)), new Q().setFromEuler(new THREE.Euler(0.05, 0, -0.1))], _calmFore = new Q().setFromEuler(new THREE.Euler(-1.25, 0, 0));

// Standing, walking, running: real clips (above), mixed by speed. ph is the step clock in radians (one stride per 2 pi):
// the avatar advances it by the ground covered (strideClock), so the feet keep their places.
function poseLoco(P, ph, sp, t) { return clipLoco(P, ph / (2 * PI), sp, t); }
// the step clock: one stride per 2 pi, advanced at speed / stride (stance and flight each at their own rate)
function strideClock(Lg, sp, dt, back = false) {
  gaitOf(sp, Lg.G, dt);
  if (back) Lg.ph = ((Lg.ph - Lg.G.cyc * dt) % 1 + 1) % 1; else stepPhase(Lg, dt);
  return Lg.ph * 2 * PI;
}

// Crouch c (0..1): hips drop, knees out, chest over the knees, arms forward for balance.
function poseCrouch(P, c) {
  P.hp.set(0, HIPS_Y - 0.36 * c, -0.05 * c);
  qe(P.q[HIPS], 0.5 * c, 0, 0); qe(P.q[SPN], 0.25 * c, 0, 0); qe(P.q[CHS], 0.12 * c, 0, 0); qe(P.q[NECK], -0.3 * c, 0, 0); qe(P.q[HEAD], -0.5 * c, 0, 0);
  for (let k = 0; k < 2; k++) {
    const sg = k ? -1 : 1;
    qe(P.q[ua(k)], -0.7 * c, 0, sg * 0.18 * c); qe(P.q[fa(k)], -0.25 - 0.3 * c, 0, 0); qe(P.q[hand(k)], 0.3 * c, 0, 0);
    qe(P.q[th(k)], -1.35 * c, 0, sg * 0.14 * c); qe(P.q[sh(k)], 2.1 * c, 0, 0); qe(P.q[ft(k)], -0.25 * c, 0, -sg * 0.1 * c);
  }
  return P;
}

// Airborne: a running-jump split on the way up, arms out reaching for balance at the top, legs reaching for the
// ground on the way down, windmilling on a long drop.
function poseAir(P, vy, t) {
  const up = smooth(-1.5, 4, vy), fall = smooth(-5, -15, vy), fl = Math.sin(t * 9) * 0.35 * fall;
  P.hp.set(0, HIPS_Y, 0);
  qe(P.q[HIPS], 0.06 - 0.1 * fall, 0, 0); qe(P.q[SPN], 0.1 * up, 0, 0); qe(P.q[CHS], 0.06 * up - 0.08 * fall, 0, 0);
  qe(P.q[NECK], -0.05, 0, 0); qe(P.q[HEAD], -0.12 * up + 0.25 * fall, 0, 0);
  for (let k = 0; k < 2; k++) {
    const sg = k ? -1 : 1;
    qe(P.q[ua(k)], (k ? -1.35 : 0.55) * up + (1 - up) * (-0.4 + sg * fl), 0, sg * (0.25 + 0.75 * (1 - up) + 0.35 * fall));
    qe(P.q[fa(k)], -0.45 - 0.5 * up * (k ? 1 : 0.4), 0, 0);
    qe(P.q[hand(k)], 0.1, 0, 0);
    qe(P.q[th(k)], up * (k ? 0.4 : -1.2) + (1 - up) * (k ? -0.15 : -0.5) - 0.1 * fall * sg * Math.sin(t * 7), 0, sg * 0.06);
    qe(P.q[sh(k)], up * (k ? 0.7 : 1.5) + (1 - up) * (k ? 0.25 : 0.55), 0, 0);
    qe(P.q[ft(k)], 0.15 + 0.2 * up, 0, 0);
  }
  return P;
}

// Tucked into a ball: the middle of the landing roll (the root does the somersault).
function poseTuck(P) {
  P.hp.set(0, HIPS_Y + 0.05, 0);
  qe(P.q[HIPS], 0.45, 0, 0); qe(P.q[SPN], 0.35, 0, 0); qe(P.q[CHS], 0.25, 0, 0); qe(P.q[NECK], 0.15, 0, 0); qe(P.q[HEAD], 0.2, 0, 0);
  for (let k = 0; k < 2; k++) {
    const sg = k ? -1 : 1;
    qe(P.q[ua(k)], -0.75, 0, sg * 0.3); qe(P.q[fa(k)], -1.7, 0, 0); qe(P.q[hand(k)], 0.4, 0, 0);
    qe(P.q[th(k)], -2.0, 0, sg * 0.12); qe(P.q[sh(k)], 2.3, 0, 0); qe(P.q[ft(k)], 0.3, 0, 0);
  }
  return P;
}

// Landing roll (u 0..1): absorb the hit in a deep crouch, tuck into a ball for the somersault (the root turns it,
// about a pivot low in the body, so the ball is what touches the ground), then unfold and stand up out of it.
function poseRoll(P, u) {
  const tuck = Math.sin(PI * clamp((u - 0.05) / 0.8, 0, 1)), rise = smooth(0.75, 1, u);
  poseCrouch(P, (1 - rise) * (1 - 0.4 * tuck));
  blendPose(P, P, poseTuck(_tuck), tuck);
  P.hp.y -= 0.42 * tuck; // the ball sits low: the roll's pivot is the middle of it
  return P;
}

// Climbing out of the water (climb 0..1): both hands on the edge, the right knee up onto it while the left leg pushes off, then
// standing up. edge: its height above the (moving) root.
function poseClimb(P, t, edge, climb) {
  const sw = Math.sin(t * 1.7) * 0.08, lift = Math.sin(PI * clamp((climb - 0.15) / 0.75, 0, 1)), fw = smooth(0.4, 1, climb), done = smooth(0.75, 1, climb);
  P.hp.set(0, HIPS_Y, 0);
  qe(P.q[HIPS], -0.05 + 0.6 * lift, 0, 0); qe(P.q[SPN], 0.05 + 0.3 * lift, 0, 0); qe(P.q[CHS], -0.08 + 0.2 * lift, 0, 0);
  qe(P.q[NECK], -0.15 * (1 - lift), 0, 0); qe(P.q[HEAD], -0.35 * (1 - lift) + 0.1 * lift, 0, 0);
  for (let k = 0; k < 2; k++) {
    qe(P.q[th(k)], -0.12 + sw + lift * (k ? -1.6 : 0.25), 0, k ? -0.05 : 0.05); qe(P.q[sh(k)], 0.3 + lift * (k ? 2.1 : 0.5), 0, 0);
    qe(P.q[ft(k)], 0.35, 0, 0); qe(P.q[hand(k)], 0.6, 0, 0);
  }
  // hands stay on the edge as the body rises past it (they push down at the end), then let go
  const hy = edge - 0.04, hz = 0.44 - 0.2 * (1 - smooth(0.5, 1, climb)) - 0.8 * fw;
  armIK(P, 0, _tg.set(0.22, hy, hz), POLE_EDGE_L); armIK(P, 1, _tg2.set(-0.22, hy, hz), POLE_EDGE_R);
  if (done > 0) blendPose(P, P, poseLoco(_rest, 0, 0, t), done);
  return P;
}
const _rest = newPose(), _tuck = newPose(), _crouch = newPose();

// Everything on foot: picks and mixes the poses above for the mover's state (kit.js fx).
function poseFoot(P, { fm, F, ph, sp, t, vy, edge }) {
  if (fm === 'roll') return poseRoll(P, F.roll ?? 0);
  if (fm === 'climb') return poseClimb(P, t, edge, F.climb ?? 0);
  if (fm === 'air') return poseAir(P, vy, t);
  poseLoco(P, ph, sp, t);
  if (F.land > 0.02) { // a squash on landing; a heavy one (a big fall) goes down on one knee and a hand
    const L = F.land, heavy = L > 0.55;
    poseCrouch(_crouch, Math.min(1, L * (heavy ? 1.1 : 0.7)));
    if (heavy) { qe(_crouch.q[ua(1)], -0.25, 0, -0.35); qe(_crouch.q[fa(1)], -0.1, 0, 0); qe(_crouch.q[th(1)], -0.2, 0, -0.1); qe(_crouch.q[sh(1)], 2.4, 0, 0); qe(_crouch.q[ua(0)], 0.6, 0, 0.7); }
    blendPose(P, P, _crouch, smooth(0, 0.35, L) * (1 - smooth(0.6, 1, sp / 6)));
  }
  return P;
}

// Shoulder k (0 left, 1 right) in rider-root space, walking hips -> spine -> chest; leaves the upper arm's parent
// rotation in _qt for ik2.
function shoulderOf(P, k, out) {
  _qt.copy(P.q[HIPS]).multiply(P.q[SPN]);
  out.set(0, SPINE, 0).applyQuaternion(P.q[HIPS]).add(P.hp).add(_j.set(0, CHEST, 0).applyQuaternion(_qt));
  _qt.multiply(P.q[CHS]);
  return out.add(_j.set(k ? -SHOULDER[0] : SHOULDER[0], SHOULDER[1], 0).applyQuaternion(_qt));
}
function armIK(P, k, target, pole) {
  shoulderOf(P, k, _sh);
  ik2(_sh, target, pole, ARM[0], ARM[1], _qt, P.q[ua(k)], P.q[fa(k)], -1);
}
function armsIK(P, tL, tR, poleL, poleR) { armIK(P, 0, tL, poleL); armIK(P, 1, tR, poleR); }

// On the scooter, or beside it with the hands on its bar: pelvis, trunk and head as asked, then each leg to its foot and each
// arm to its grip (IK). S is all in the rider's root space: `hip` (the pelvis), its pitch, yaw and roll; `bend`, `turn` and `tip` of
// the trunk over it; `look` and `level` of the head; per side the ankle and the wrist (p), how they are turned (q), where the knee points.
const RIDER = { hip: v(), pitch: 0, yaw: 0, roll: 0, bend: 0, turn: 0, tip: 0, look: 0, level: 0, foot: [0, 1].map(() => ({ p: v(), q: new Q(), knee: v() })), hand: [0, 1].map(() => ({ p: v(), q: new Q() })) };
const _gs = v(), _gw = v(), REACH = (LEG[0] + LEG[1]) * 0.985, STRETCH = (ARM[0] + ARM[1]) * 0.99;
const FIST = v(1.9, 0.68, 1); // a hand is flat, its fingers straight: closed round a grip it is this much thicker and shorter
const PALM = v(0, 0.848, 0.5299), FINGERS = v(0, -0.5299, 0.848), HAND_AT = PALM.clone().multiplyScalar(0.0133 * FIST.x).addScaledVector(FINGERS, -0.048); // on a grip: out of the back of the hand, along it; the wrist from the grip's middle
const HAND_Q = [1, -1].map(s => new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(PALM.clone().multiplyScalar(s), FINGERS.clone().negate(), v(-s, 0, 0))));
function poseRide(P, S) {
  const Qh = qe(P.q[HIPS], S.pitch, S.yaw, S.roll, 'YXZ'); P.hp.copy(S.hip);
  let low = 0; // the pelvis comes down until both legs reach: a foot never leaves its place
  for (let k = 0; k < 2; k++) {
    const j = _j.set(k ? -0.095 : 0.095, -0.05, 0).applyQuaternion(Qh).add(P.hp), f = S.foot[k].p, h2 = (j.x - f.x) ** 2 + (j.z - f.z) ** 2;
    low = Math.max(low, j.y - f.y - Math.sqrt(Math.max(0.05, REACH * REACH - h2)));
  }
  P.hp.y -= low;
  const trunk = () => { qe(P.q[SPN], S.bend * 0.55, S.turn * 0.5, S.tip * 0.5); qe(P.q[CHS], S.bend * 0.45, S.turn * 0.5, S.tip * 0.5); }; trunk();
  for (let i = 0; i < 3; i++) { // the hands never leave the grips: where the arms are too short (braking downhill, off a kerb) you lean to them
    const far = Math.max(shoulderOf(P, 0, _sh).distanceTo(S.hand[0].p), shoulderOf(P, 1, _sh).distanceTo(S.hand[1].p)) - STRETCH;
    if (far < 1e-4) break; S.bend = Math.min(S.bend + far / 0.32, 0.9); trunk();
  }
  const up = -(S.pitch + S.bend) * 0.85, yaw = S.look - S.yaw - S.turn;
  qe(P.q[NECK], up * 0.4, yaw * 0.4, S.level * 0.4); qe(P.q[HEAD], up * 0.6, yaw * 0.6, S.level * 0.6);
  for (let k = 0; k < 2; k++) {
    const F = S.foot[k], H = S.hand[k];
    ik2(_j.set(k ? -0.095 : 0.095, -0.05, 0).applyQuaternion(Qh).add(P.hp), F.p, F.knee, LEG[0], LEG[1], Qh, P.q[th(k)], P.q[sh(k)], 1, _wl);
    P.q[ft(k)].copy(_wl).invert().multiply(F.q);
    shoulderOf(P, k, _sh); ik2(_sh, H.p, k ? POLE_EL_R : POLE_EL_L, ARM[0], ARM[1], _qt, P.q[ua(k)], P.q[fa(k)], -1, _wl);
    P.q[hand(k)].copy(_wl).invert().multiply(H.q);
  }
  return P;
}
