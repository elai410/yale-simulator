// How the girls stand, walk and run. player.js plays these like its own clips (IDLE, WALK, JOG, RUN: keys over one stride, the left foot landing at 0, the right
// one at 0.5), but they are made here, from a few numbers each: a young woman's joint angles and timing, as gait studies measure them. A step takes her weight
// (the knee gives, the hips dip and drop to the free side), pushes off behind her with the leg long and the heel high, and the free leg folds and swings through;
// the chest turns with the arms, which swing from the shoulder, and the hips follow it a little later; the elbows open behind and close in front. A planted foot moves back
// exactly as fast as she moves on, so it stays where it is.
import * as THREE from 'three';
import { PI, Q, v, lerp, smooth } from './figure.js';
import { POSE_BONES, LEG, HERS } from './student.js';

const D = PI / 180, NB = POSE_BONES.length, bone = n => POSE_BONES.indexOf(n), [HIPS, SPN, CHS, NECK, HEAD] = ['hips', 'torso', 'chest', 'neck', 'head'].map(bone);
const [UA, FA, HAND, TH, SH, FT] = ['uArm', 'fArm', 'hand', 'thigh', 'shin', 'foot'].map(n => [bone(n + 'L'), bone(n + 'R')]); // [left, right]
const E = new THREE.Euler(), turn = (q, x, y, z, order = 'XYZ') => q.setFromEuler(E.set(x * D, y * D, z * D, order)); // degrees
const wave = (u, at) => Math.cos(2 * PI * (u - at)); // 1 at `at`, -1 half a stride later
// smooth through keys [at, value, value...]; the first and the last only say how fast it goes at their neighbours
const curve = keys => {
  const n = keys.length, slope = keys.map((k, i) => { const a = keys[i === n - 2 ? i : Math.max(i - 1, 0)], b = keys[i === 1 ? i : Math.min(i + 1, n - 1)]; return k.map((_, j) => (b[j] - a[j]) / (b[0] - a[0])); });
  return x => {
    let i = 1; while (i < n - 3 && x > keys[i + 1][0]) i++;
    const b = keys[i], c = keys[i + 1], h = c[0] - b[0], t = (x - b[0]) / h, r = 1 - t;
    return b.map((q, j) => lerp(q, c[j], t * t * (3 - 2 * t)) + h * t * r * (r * slope[i][j] - t * slope[i + 1][j]));
  };
};

export function herMoves(ik2) {
  const P = { q: POSE_BONES.map(() => new Q()), hp: v() }, Qc = new Q(), Qw = new Q(), Qi = new Q(), H = v(), A = v(), pole = v();
  const split = (whole, first, second, share) => { P.q[first].identity().slerp(whole, share); P.q[second].copy(P.q[first]).invert().multiply(whole); }; // one turn shared by two joints
  const trunk = (chest, head) => { // the chest and the head as they should stand in the world, over the hips as they are (the small of the back stays with the hips)
    turn(Qc, ...chest); split(Qw.copy(P.q[HIPS]).invert().multiply(Qc), SPN, CHS, 0.3); turn(Qw, ...head); split(Qw.premultiply(Qi.copy(Qc).invert()), NECK, HEAD, 0.5);
  };
  const hip = s => H.set(HERS.hip * s, -0.05, 0).applyQuaternion(P.q[HIPS]).add(P.hp);
  const leg = (k, x, y, z, pitch, out, knee) => { // the ankle there, the foot pitched (toes down +) and turned out, the knee pointing that far outward
    const s = k ? -1 : 1; ik2(hip(s), A.set(x, y, z), pole.set(knee * s, 0, 1), LEG[0], LEG[1], P.q[HIPS], P.q[TH[k]], P.q[SH[k]], 1, Qw);
    turn(P.q[FT[k]], pitch, out * s, 0, 'YXZ').premultiply(Qw.invert());
  };
  // A clip whose keys are made when they are first asked for, or a little ahead (more). gait: only the left limbs are posed, the right ones do the same half a
  // stride later, mirrored
  const wait = [], clip = (n, T, stride, st, pose, gait) => {
    const c = { n, T, stride, st: [0, st, 0.5, st], p: new Float32Array(n * 3), q: null, make() {
      const q = new Float32Array(n * NB * 4); for (let i = 0; i < n; i++) { pose(i / n); P.q.forEach((x, b) => x.toArray(q, (i * NB + b) * 4)); P.hp.toArray(c.p, i * 3); }
      if (gait) for (const [l, r] of [UA, FA, HAND, TH, SH, FT]) for (let i = 0; i < n; i++) { const a = (i * NB + l) * 4, b = ((i + n / 2) % n * NB + r) * 4; q[b] = q[a]; q[b + 1] = -q[a + 1]; q[b + 2] = -q[a + 2]; q[b + 3] = q[a + 3]; }
      return c.q = q;
    } };
    wait.unshift(c); return c;
  };

  // Standing: the weight on her right leg and that hip a little out, the other knee soft, that foot turned out; a slow breath, a glance now and then.
  const idle = clip(12, 5.6, 0, 0, u => {
    const b = wave(u, 0.2), w = wave(u, 0.65);
    P.hp.set(-0.027 + 0.003 * w, 0.941 + 0.0012 * b, 0.004); turn(P.q[HIPS], 5, -3 + 0.6 * w, -4.2 - 0.3 * w);
    leg(0, 0.078, 0.08, 0.055, 0, 16, 0.12); leg(1, -0.052, 0.08, -0.018, 0, 5, 0);
    trunk([-0.5 - 0.9 * b, 2 - 0.8 * w, 2 + 0.3 * w], [1, 4 * wave(u, 0.45), 1.5]);
    for (const k of [0, 1]) { const s = k ? -1 : 1; turn(P.q[UA[k]], -1 + 0.8 * b - k * 2, -s * 14, s * (8 + 0.5 * b) - 2); turn(P.q[FA[k]], -22 - 0.8 * w - k * 3, 0, 0); turn(P.q[HAND[k]], 6, 0, s * 3); }
  });

  // One stride. stand: the share of it a foot is down; fore: where the ball of the foot lands before the hips; strike, push: the foot's pitch as it lands and
  // as it leaves; flat, lift, rise: when it is down flat, when the heel starts to rise, and how late most of that comes; land: how much of 12 mm it is still up
  // as it lands (a walk's leg is nearly straight by then, and would bend to set it down); swing: [when, thigh forward of upright, knee bent, toes pointed];
  // touch: [when, how far before its place and above it] the foot is on its way down; track: how far beside the middle line it is planted, and how far out the
  // heel swings; even: a sprint's steps take this part of their share of the time (k in player.js's gaitOf, at 9.5 m/s).
  // The rest are waves. Twice a stride, once a step [middle, how much, when]: y the hips' height; tilt, lean, nod: how far pelvis, chest and head tip forward.
  // Once a stride [how much, when]: sway, yaw, roll of the hips (roll's second pair: three times a stride); side, twist of the chest; arm [forward, swing, when,
  // out, more out behind, turned in, more in front]; elbow [bend, more in front, open as it passes]; hand [bent back, trailing].
  const gait = ({ stride, stand, fore, strike, push, flat, lift, swing, touch, track, y, sway, yaw, roll, tilt, lean, side, twist, nod, arm, elbow, hand, even = 1, rise = 1.6, land = 1 }) => {
    // (a sprint: player.js plays the steps faster than the flights; arms, body and the free leg go on evenly) time: the clip's phase -> even time; when: back again
    const step = stand * even, time = u => { const h = u % 0.5; return u - h + (h < stand ? h * even : 0.5 - (0.5 - h) * (0.5 - step) / (0.5 - stand)); }, when = t => { const h = t % 0.5; return t - h + (h < step ? h / even : 0.5 - (0.5 - h) * (0.5 - stand) / (0.5 - step)); };
    const once = (u, [a, at, b = 0, bt = 0]) => a * wave(time(u), at) + b * wave(3 * time(u), 3 * bt), twice = (u, [m, a, at]) => m + a * wave(2 * time(u), 2 * at);
    const body = u => { P.hp.set(once(u, sway), twice(u, y), 0); turn(P.q[HIPS], twice(u, tilt), -once(u, yaw), once(u, roll)); };
    const down = p => { // the ankle's height, its place and the foot's pitch while it is planted: from the heel onto the ball and off the toe. At both ends it is already off the ground, but still moves with it
      const f = p < flat ? strike * (1 - smooth(0, flat, p)) : p > lift ? push * ((p - lift) / (stand - lift)) ** rise : 0, w = smooth(4, 26, f), a = f * D, py = -0.08 + 0.0085 * w, pz = f < 0 ? -0.057 : 0.1135 + 0.072 * w, clear = q => 0.012 * Math.max(0, 1 - q / 0.02) ** 2;
      return [pz * Math.sin(a) - py * Math.cos(a) + land * clear(p) + clear(stand - p), fore - stride * p + pz - 0.1135 - py * Math.sin(a) - pz * Math.cos(a), f];
    };
    const bent = (p, [ay, az, f] = down(p)) => { // the same as a key of the swing
      body(p); const h = hip(1), dy = h.y - ay, dz = az - h.z, k = 2 * Math.acos(Math.min(0.9995, Math.hypot(dy, dz, h.x - track[0]) / (LEG[0] + LEG[1]))) / D, t = Math.atan2(dz, dy) / D + k / 2; return [p, t, k, f - k + t];
    };
    let air = null;
    return clip(48, 1, stride, stand, u => {
      if (!air) { const [ay, az, f] = down(0), T = when(touch[0]); air = curve([bent(stand - 0.01), bent(stand), ...swing.map(([t, ...r]) => [when(t), ...r]), bent(T, [ay + touch[2], az + touch[1], f]), [1, ...bent(0).slice(1)], [1.01, ...bent(0.01).slice(1)]]); }
      body(u); let ay, az, f, x = track[0], knee = -0.03;
      if (u <= stand) [ay, az, f] = down(u);
      else { const [, t, b, o] = air(u), h = hip(1), q = (time(u) - step) / (1 - step), out = Math.sin(PI * q ** 0.8) ** 2; f = b - t + o; ay = h.y - LEG[0] * Math.cos(t * D) - LEG[1] * Math.cos((t - b) * D); az = h.z + LEG[0] * Math.sin(t * D) + LEG[1] * Math.sin((t - b) * D); x = lerp(...track, out); knee -= 0.1 * out; }
      leg(0, x, ay, az, f, 5, knee);
      const T = time(u), a = wave(T, arm[2]), late = wave(T, arm[2] + 0.05), l = twice(u, lean); turn(P.q[UA[0]], -arm[0] - arm[1] * a - l, -arm[5] - arm[6] * a, arm[3] - arm[4] * a); turn(P.q[FA[0]], -elbow[0] - elbow[1] * late - elbow[2] * (2 * late * late - 1), 0, 0); turn(P.q[HAND[0]], hand[0] - hand[1] * wave(T, arm[2] + 0.13), 0, 5);
      trunk([l, once(u, twist), -once(u, side)], [twice(u, nod), 0.15 * once(u, twist), -0.3 * once(u, side)]);
    }, true);
  };
  const walk = gait({ stride: 1.36, stand: 0.6, fore: 0.43, strike: -17, push: 56, flat: 0.08, lift: 0.3, rise: 2.8, land: 0.5, track: [0.038, 0.062],
    swing: [[0.67, 4, 62, 7], [0.74, 19, 65, -5], [0.81, 27.5, 50, -9], [0.88, 29.5, 25.5, -8.5]], touch: [0.955, 0.03, 0.012],
    y: [0.9235, 0.0115, 0.285], sway: [0.02, 0.3], yaw: [7, 0.98], roll: [4.5, 0.22], tilt: [5, 0, 0], lean: [2, 0, 0], side: [1.5, 0.22], twist: [5, 0.98], nod: [0, 0, 0], arm: [-3, 17, 0.52, 12, 0, 3, 2], elbow: [18, 7, 0], hand: [3, 5] });
  const jog = gait({ stride: 1.8, stand: 0.4, fore: 0.287, strike: -9, push: 54, flat: 0.07, lift: 0.19, track: [0.042, 0.11],
    swing: [[0.45, -21.5, 33, 16], [0.5, -17.5, 50, 9], [0.56, -8, 73, 4], [0.62, 5, 89, 0], [0.68, 16, 94, -3], [0.74, 25, 87, -5], [0.8, 29.5, 69, -6], [0.86, 30.5, 46, -6], [0.92, 28, 25, -6]], touch: [0.97, 0.035, 0.02],
    y: [0.903, 0.035, 0.44], sway: [0.017, 0.16], yaw: [7.5, 0.61], roll: [5.8, 0, 2.6, 0.14], tilt: [8, 3.5, 0.4], lean: [6.5, 1.8, 0.22], side: [2.6, 0.15], twist: [17, 0.965], nod: [1, 1.2, 0.2], arm: [-19, 30, 0.45, 14.5, 5.5, 0, 3], elbow: [96, 10, 2], hand: [6, 9] });
  const run = gait({ stride: 3.137, stand: 0.275, fore: 0.34, strike: -7, push: 60, flat: 0.045, lift: 0.11, track: [0.038, 0.115],
    swing: [[0.33, -26.5, 29, 27], [0.4, -23.5, 47, 20], [0.46, -15, 70, 12], [0.52, -2.5, 91, 6], [0.58, 11.5, 107, 2], [0.64, 24.5, 112, -1], [0.7, 35, 103, -3], [0.76, 41.5, 84, -4], [0.82, 43.5, 60, -5], [0.88, 40.5, 34, -6]], touch: [0.965, 0.06, 0.035],
    y: [0.900, 0.033, 0.39], sway: [0.015, 0.13], yaw: [8.5, 0.6], roll: [6.4, 0, 3.2, 0.13], tilt: [9, 3.5, 0.37], lean: [8.5, 2.1, 0.2], side: [3, 0.13], twist: [20, 0.93], nod: [1, 1.5, 0.17], arm: [-21, 37, 0.42, 15, 6, 0, 3], elbow: [103, 12, 2], hand: [6, 11] });
  const sprint = gait({ stride: 3.137, stand: 0.275, fore: 0.318, strike: 7, push: 66, flat: 0.035, lift: 0.1, track: [0.03, 0.085],
    swing: [[0.25, -29, 32, 32], [0.31, -25, 63, 27], [0.38, -12, 100, 19], [0.45, 5, 124, 11], [0.52, 23, 130, 5], [0.59, 40, 121, 0], [0.66, 52, 99, -3], [0.73, 57, 71, -5], [0.8, 54, 43, -6], [0.88, 44, 21, -4]], touch: [0.955, 0.09, 0.05],
    y: [0.905, 0.028, 0.365], sway: [0.009, 0.08], yaw: [9.5, 0.65], roll: [4.6, 0, 2.2, 0.1], tilt: [11, 3, 0.3], lean: [10, 1.5, 0.12], side: [3, 0.1], twist: [18, 0.89], nod: [2, 1.2, 0.1], arm: [-19, 52, 0.33, 15.5, 7, 1, 4], elbow: [92, 12, 12], hand: [4, 10], even: 0.68 });

  // For player.js (gaitOf): the loops from standing to sprinting; the speeds at which her walk is whole, ends, and has become a run; strides per second at a
  // speed. more(): called every frame, makes one clip that is still to be made, so that no frame has to make them all.
  return { loops: [idle, walk, jog, run, sprint], from: [0.7, 1.85, 2.35], cadence: [[2.35, 1.306], [4.8, 1.53], [7, 1.82], [9.75, 2.09], [16, 2.3], [28.5, 2.7]], more() { const c = wait.pop(); if (c && !c.q) c.make(); } };
}
