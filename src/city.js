// The city's buildings on screen: one material for all of them, fed by city-mesh.js's compact vertices. A vertex only says
// where it is on its facade and which style it wears; the styles (yale-styles.js) sit in a small texture. The fragment shader
// draws windows, frames, doors, stone courses, brick and slate, with no picture textures and no extra geometry.
import * as THREE from 'three';
import { FOG, SHADOW, toCard, TOON, U } from './kit.js';
import { NOISE } from './nature.js';
import { SNOW, snow } from './season.js';
import { F, walled } from './city-mesh.js';
import { COLS, MAT, ROW, styles, TEX, WIN } from './style-table.js';

// The style table as a texture: a line of it holds COLS styles, TEX texels each (style-table.js).
const styleTex = new THREE.DataTexture(styles.data, COLS * TEX, styles.cap / COLS, THREE.RGBAFormat, THREE.FloatType);
styles.changed = () => { styleTex.needsUpdate = true; };
export function setStyles(rows) { for (const [first, a] of rows) { styles.data.set(a, first * ROW); styles.n = Math.max(styles.n, first + a.length / ROW); } styles.changed(); } // [[first row, numbers]...], filled in by the city's threads

// What a corner hands on to the pixels, in four full groups: A its place (m) and its style's place in a line of the table; B along the facade, up it, its
// top (m) and the style's line; C its normal and the lower eight flags; D the upper eight, the windowed span, the slope of the top edge, the lowest window.
// The single values are the same at all three corners of a triangle, but are not declared "flat": browsers on Windows send every triangle of such a shader
// through an extra stage, which cost a small graphics chip 2 of its 20 ms a frame.
const VS = /* glsl */`
attribute vec4 aW; attribute vec2 aS, aT;
varying vec4 vA, vB, vC, vD; invariant gl_Position;
void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vec2 hi = floor(aS * vec2(${1 / COLS}, ${1 / 256})), lo = aS - hi * vec2(${COLS}.0, 256.0);
  vA = vec4(wp.xyz, lo.x); vB = vec4(aW.xyz * 0.01, hi.x); vC = vec4(normalize(mat3(modelMatrix) * normal), lo.y); vD = vec4(hi.y, aW.w * 0.01, aT * vec2(0.001, 0.01));
  gl_Position = projectionMatrix * viewMatrix * wp; }`;

const FS = /* glsl */`${FOG}${SHADOW}
uniform vec3 uLightDir, uShadeColor, uSunTint, uSkyMid; uniform float uShade, uNight; uniform highp sampler2D uStyles;
varying vec4 vA, vB, vC, vD; uniform vec2 uClock; // the hands, in turns
#define vWorld vA.xyz
#define vW vB.xyz
${TOON}
${NOISE}
#ifdef NEAR_PART
uniform vec2 uNearPart; // small parts dither out with distance
float bayer(vec2 p){ ivec2 q = ivec2(mod(p, 4.0)); int b[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(b[q.x + q.y * 4]) + 0.5) / 16.0; }
#endif
vec4 look(int k){ return texelFetch(uStyles, ivec2(int(vA.w + 0.5) * ${TEX} + k, int(vB.w + 0.5)), 0); }
float h21(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float box(vec2 p, vec2 h){ vec2 q = step(abs(p), h); return q.x * q.y; }
float line(float d, float w, float fw){ return 1.0 - smoothstep(w, w + fw, d); } // a crisp line, a pixel of antialiasing
float headAt(float x, float r, float q){ float t = min(abs(x) / r, 1.0), R = (r * r + q * q) / (2.0 * r), d = t * r + R - r; return q < r - 1e-3 ? q * (0.82 * sqrt(1.0 - t * t) + 0.18 * (1.0 - t)) : sqrt(max(R * R - d * d, 0.0)); } // an arch's height over its springing (landmark-kit.js headAt)
// Walls up close: flat tones per block, brick or board with a fine joint, melting into the plain colour before they could shimmer.
// (Screen-space derivatives are taken once, in main: fd = metres per pixel along and up the wall. Taken inside branches they
// made the shader compile five times slower.)
vec3 blocks(vec3 col, vec2 q, vec2 size, float jit, float joint, vec2 fd, out vec2 id){ // staggered courses: the block's id, darkened at its joints
  float cy = q.y / size.y, row = floor(cy), bu = q.x / size.x + mix(0.5 * mod(row, 2.0), h21(vec2(row, 7.1)) * 5.0, step(0.01, jit)), i0 = floor(bu), f = bu - i0;
  float j0 = (h21(vec2(i0, row)) - 0.5) * jit, j1 = 1.0 + (h21(vec2(i0 + 1.0, row)) - 0.5) * jit; id = vec2(i0 + step(j1, f) - step(f, j0), row);
  return col * (1.0 - joint * max(line((0.5 - abs(fract(cy) - 0.5)) * size.y, 0.006 + 0.012 * size.y, fd.y), line(min(abs(f - j0), abs(f - j1)) * size.x, 0.006 + 0.012 * size.y, fd.x)));
}
vec3 wallPaint(vec3 col, float m, float su, float y, vec2 fd){
  float fw = max(fd.x, fd.y); vec2 id, q = vec2(su, y);
  if (m < 0.5) return col;
  if (m < 3.5) { // cut stone; seam-faced granite in odd-sized blocks, tan, grey and rust side by side; brick
    bool stone = m < 1.5, rough = m > 1.5 && m < 2.5; vec2 size = stone ? vec2(1.05, 0.4) : rough ? vec2(0.6, 0.31) : vec2(0.225, 0.078);
    float kd = 1.0 - (stone ? smoothstep(0.035, 0.11, fw) : rough ? smoothstep(0.03, 0.12, fw) : smoothstep(0.012, 0.034, fw)), soft = stone ? 0.0 : (1.0 - smoothstep(0.12, 0.45, fw)) * 0.065;
    vec3 c = col * (1.0 + soft * (vnoise(q * vec2(0.6, 0.95)) - 0.5)); if (kd <= 0.0) return c;
    vec3 b = blocks(col, q, size, rough ? 0.6 : 0.0, stone ? 0.15 : rough ? 0.16 : 0.2, fd, id); float h = h21(id + vec2(3.7, 1.9)), g = fract(h * 57.31);
    vec3 tone = stone ? vec3(0.965 + 0.06 * h + 0.03 * step(0.86, h)) : rough ? mix(vec3(0.9, 0.94, 1.02), vec3(1.09, 1.01, 0.87), h) * (0.89 + 0.2 * g) * mix(vec3(1.0), vec3(1.08, 0.9, 0.74), step(0.88, g)) : vec3(0.91 + 0.16 * h - 0.12 * step(0.93, h));
    return mix(c, b * tone, kd);
  }
  if (m < 4.5) return col * (1.0 - (1.0 - smoothstep(0.025, 0.075, fd.y)) * (0.17 * smoothstep(0.2, 0.06, fract(y / 0.135)) - 0.02)); // clapboard: each board's shadow on the next
  if (m < 6.5) { float t = abs(fract(su / 0.3) - 0.5) * 2.0; return col * (1.0 + (1.0 - smoothstep(0.05, 0.16, fd.x)) * (0.12 * smoothstep(0.35, 0.6, t) - 0.13 * smoothstep(0.45, 0.2, t))); } // corduroy concrete
  vec2 size = m < 7.5 ? vec2(1.6, 1.35) : vec2(0.45, 1e4); vec2 e = (0.5 - abs(fract(q / size) - 0.5)) * size; // panels, or sheet metal with standing seams
  return col * (1.0 - 0.13 * (1.0 - smoothstep(0.05, 0.18, fw)) * max(line(e.x, 0.012, fd.x), line(e.y, 0.012, fd.y)));
}
vec3 roofPaint(vec3 col, float m, vec3 n, vec3 fp){ // fp: fwidth(vWorld)
  vec3 k3 = vec3(1.0);
  if (m < 0.5 || n.y > 0.985) k3 *= (0.96 + 0.08 * vnoise(vWorld.xz * 0.16)) * (1.0 - 0.06 * (1.0 - smoothstep(0.1, 0.5, fp.x + fp.z)) * line((0.5 - abs(fract(vWorld.x / 3.0) - 0.5)) * 3.0, 0.02, fp.x));
  else {
    float run = max(length(n.xz), 1e-3); vec2 dn = n.xz / run, across = vec2(-dn.y, dn.x); float a = dot(vWorld.xz, across), up = vWorld.y / max(run, 0.12), fa = max(dot(fp.xz, abs(across)), 1e-4), fu = max(fp.y / max(run, 0.12), 1e-4);
    bool seam = m > 2.5; vec2 size = seam ? vec2(0.5, 1e3) : m < 1.5 ? vec2(0.3, 0.23) : vec2(0.33, 0.15); // standing seams, slate, shingle
    float tv = up / size.y, row = floor(tv), tu = a / size.x + 0.5 * mod(row, 2.0), k = 1.0 - smoothstep(0.35, 0.95, max(fa / size.x, seam ? 0.0 : fu / size.y)), h = h21(vec2(floor(tu), row)), edge = line((0.5 - abs(fract(tu) - 0.5)) * size.x, seam ? 0.018 : 0.008, fa);
    vec3 tone = seam ? vec3(1.0 - 0.13 * edge) : mix(vec3(1.0), mix(vec3(0.93, 0.98, 1.06), vec3(1.07, 1.0, 0.97), h) * (0.9 + 0.2 * fract(h * 71.7)), m < 1.5 ? 1.0 : 0.55) * (1.0 - 0.15 * smoothstep(0.8, 1.0, fract(tv))) * (1.0 - 0.1 * edge); // every slate its own grey: some blue, some plum, some green
    k3 = mix(vec3(0.98 + 0.05 * (vnoise(vec2(a, up) * 0.5) - 0.5)), tone, k);
  }
  return col * k3;
}
${SNOW}
const int STROKES[12] = int[12](4, 1, 2, 3, 4, 2, 3, 4, 5, 3, 2, 3); // in the numerals XII, I, II ... XI
void main(){
  float cd = distance(vWorld, cameraPosition); vec3 fp = fwidth(vWorld); vec2 fuv = vec2(max(fwidth(vW.x), 1e-4), max(fwidth(vW.y), 1e-4));
  #ifdef NEAR_PART
  if (smoothstep(uNearPart.x, uNearPart.y, cd) > bayer(gl_FragCoord.xy)) discard;
  #endif
  int fl = int(vC.w + 0.5) | int(vD.x + 0.5) << 8; vec3 n = normalize(vC.xyz), em = vec3(0.0), col; float open = 0.0;
  #ifdef NEAR_PART
  if ((fl & ${F.PANE}) == ${F.PANE}) { // clear glass: drawn only where it mirrors the sky, at a slant and in one slim painted glint on some panes
    float slant = 1.0 - abs(dot(normalize(cameraPosition - vWorld), n)), p = vW.x / vD.y, h = h21(vec2(floor(p), 3.0)), y = vW.y / vW.z * 2.0 - 1.0;
    if (slant < 0.76 && (h > 0.4 || abs(fract(p) - 0.3 - h - 0.04 * y) > 0.045 * (1.0 - y * y))) discard;
    gl_FragColor = vec4(applyFogE(mix(look(2).rgb * (1.0 - 0.8 * uNight), uSkyMid, 0.45 + 0.4 * vW.y / vW.z), vec3(0.0), vWorld), 1.0); return;
  }
  #endif
  float sh = shadowAtN(vWorld, n); vec4 tr = look(1); // (the sun's shadow, looked up once, and not at all for clear glass)
  if ((fl & ${F.ROOF}) != 0) col = roofPaint(look(3).rgb, (fl & ${F.FLAT | F.ROUND}) != 0 ? 0.0 : tr.w, n, fp);
  else if ((fl & ${F.TRIM}) != 0) col = tr.rgb;
  else {
    vec4 wl = look(0), gc = look(2), bs = look(6), cn = look(7), wn = look(4), w2 = look(5); vec2 wd = vec2(-n.z, n.x); bool bent = (fl & ${F.ROUND}) != 0, one = (fl & ${F.ONE}) != 0; float su = bent ? vW.x : dot(vWorld.xz, wd), u = vW.x, v = vW.y, top = vW.z, span = vD.y;
    #ifdef WALLS
    bool wall = (fl & ${F.PLAIN | F.DORMER | F.ONE}) == 0;
    #else
    const bool wall = false; // (eaves, chimneys, dormers ...: no windowed wall among them, so none of its code)
    #endif
    bool brickStack = (fl & ${F.CHIMNEY}) != 0 && abs(wl.w - 4.0) < 0.5; float detail = 1.0 - smoothstep(0.25, 1.0, max(fuv.x, fuv.y)), fine = 1.0 - smoothstep(0.02, 0.07, max(fuv.x, fuv.y)), fh = w2.y, corn = w2.z;
    float plinth = wall && bs.w > 0.0 && top > 3.0 ? 1.0 - smoothstep(-fuv.y, 0.0, v - bs.w) : 0.0, band = wall && corn > 0.0 && top > 4.0 ? smoothstep(0.0, fuv.y, v - (top - corn)) : 0.0; // the foot of the wall, and its cornice
    col = wallPaint(brickStack ? vec3(0.33, 0.14, 0.095) : mix(wl.rgb, bs.rgb, plinth), brickStack ? 3.0 : plinth > 0.5 && wl.w > 2.5 ? 1.0 : wl.w, su, vWorld.y, vec2(bent ? fuv.x : max(dot(fp.xz, abs(wd)), 1e-4), max(fp.y, 1e-4)));
    float glass = 0.0, frame = 0.0, recess = 0.0, drop = 0.0, leaf = 0.0, fy = 0.0, cx = 0.0, wid = 0.0, shop = 0.0;
    if (wall) {
      if (plinth < 1.0 && bs.w > 0.0 && top > 3.0) col *= 1.0 + 0.1 * detail * line(abs(v - bs.w), 0.04, fuv.y); // the plinth's top edge catches light
      if (corn > 0.0 && top > 4.0) { float e = top - corn - v; col = mix(col, cn.rgb, band); col *= 1.0 - 0.2 * detail * step(0.0, e) * (1.0 - smoothstep(0.1, 0.16 + fuv.y, e)); }
      float type = wn.x, ww = wn.y, wh = wn.z, sp = wn.w, sill = w2.x, gm = (fl & ${F.STREET}) != 0 ? look(3).w : 0.0, first = gm > 1.5 ? cn.w : 0.0, slope = vD.z;
      float inSpan = step(0.0, u) * step(u, span), bay = floor(u / sp), fl0 = floor((v - first) / fh), base = first + fl0 * fh, yb, r = ww * 0.5; cx = u - (bay + 0.5) * sp; fy = v - base; yb = fy - sill; wid = bay + fl0 * 37.0;
      float topAt = top - slope * cx - abs(slope) * (r + 0.15) - corn - 0.28; // where the wall ends over this whole window: only windows that fit are drawn, never a slice of one
      float sunU = dot(uLightDir.xz, wd), sgn = sunU < 0.0 ? -1.0 : 1.0, rev = 0.05 + 0.16 * min(abs(sunU) * 1.5, 1.0); // the jamb on the sun's side shades the glass beside it
      float dk = w2.w, nb = floor(span / sp + 0.5), mid = floor(nb * 0.5), per = gm > 2.5 ? 9.0 : gm > 1.5 ? 3.0 : 7.0, d0 = float((fl >> 12) & 15) * 0.25 - 2.0, dv = v - d0; // doors: every per-th bay; its step's height, and the height over that
      bool dbay = (fl & ${F.DOOR}) != 0 && inSpan > 0.5 && ((gm > 1.5 ? nb < 3.5 : dk < 1.5 || nb < 9.5) ? bay == mid : mod(bay - mid + per * 99.0 + 0.25, per) < 0.5); // (0.25: a card may divide a little short)
      if (gm > 1.5 && v < first) { // shop front: plate glass between piers, a sign band above
        float g = step(0.45, v) * step(v, first - 0.95) * inSpan, m = max(line(abs(cx), 0.05, fuv.x), line(abs(abs(cx) - sp * 0.5), 0.2, fuv.x)); shop = 1.0;
        if (dbay && abs(cx) < 0.62) { g = step(0.22, dv) * step(v, first - 0.95); m = max(line(abs(abs(cx) - 0.55), 0.05, fuv.x), line(abs(dv - 2.2), 0.05, fuv.y)); } // its door, glazed, a light above it
        glass = mix(0.62 * g, g * (1.0 - m), detail); frame = g * m; float s = step(first - 0.85, v) * step(v, first - 0.2) * step(-0.4, u) * step(u, span + 0.4);
        col = mix(col, mix(look(8).rgb, tr.rgb, step(0.5, fract(gc.w * 7.3)) * 0.6), s); col = mix(col, tr.rgb * 0.9, step(v, 0.45) * inSpan * detail * 0.6); fh = first;
      } else if (dbay && dv < 2.95) { // a front door, or a college entry under its stone arch
        float gothic = step(1.5, dk), hw = 0.5 + 0.12 * gothic, hh = 2.12 + 0.13 * gothic, ax = abs(cx), crown = hh + gothic * 0.42 * (1.0 - pow(min(ax / hw, 1.0), 1.7));
        float in0 = step(ax, hw) * step(dv, crown) * step(0.0, dv), qk = 0.14 * step(0.5, fract(dv / 0.66)) * gothic, out0 = step(ax, hw + 0.17 + qk) * step(dv, crown + 0.36 - 0.16 * gothic) * step(-0.25, dv); // (with a doorstep under it)
        float pane = (1.0 - gothic) * step(ax, hw - 0.07) * step(1.74, dv) * step(dv, hh - 0.06); leaf = in0 * (1.0 - pane); frame = out0 * (1.0 - in0); glass = in0 * pane;
        vec3 dc = look(8).rgb * (dk < 1.5 && type > 9.5 ? vec3(1.5, 0.9, 0.8) : vec3(1.0)) * (1.0 - 0.16 * fine * max(line(ax, 0.012, fuv.x), line(abs(ax - hw * 0.5), 0.012, fuv.x))); col = mix(col, dc, leaf); recess = in0 * step(crown - 0.2, dv);
      } else if (type > 0.5 && base + sill + wh < topAt && base + sill > (dbay ? max(vD.w, d0 + 3.05) : vD.w) && v > first) {
        vec2 p = vec2(cx, yb - wh * 0.5), hs = vec2(ww, wh) * 0.5; float i = box(p, hs), o = 0.0, bars = 0.0, sl = box(vec2(cx, yb + 0.09), vec2(r + 0.17, 0.07)), ax = abs(cx);
        if (type < 1.5 || (type > 4.5 && type < 5.5)) { o = box(p, hs + 0.1); bars = type > 4.5 ? max(line(ax, 0.035, fuv.x), line(abs(p.y), 0.035, fuv.y)) : 0.0; } // plain openings
        else if (type < 2.5) { // round-headed
          float yc = wh - r, ring = length(vec2(cx, yb - yc)); i = max(box(vec2(cx, yb - yc * 0.5), vec2(r, yc * 0.5)), step(ring, r) * step(yc, yb)); o = max(box(vec2(cx, yb - yc * 0.5), vec2(r + 0.13, yc * 0.5 + 0.05)), step(ring, r + 0.13) * step(yc, yb));
          bars = max(line(ax, 0.03, fuv.x), max(line(abs(yb - yc), 0.03, fuv.y), line(abs(yb - yc * 0.5), 0.02, fuv.y)));
        } else if (type < 3.5) { i = o = step(0.0, yb) * step(yb, wh); bars = max(line(ax, 0.05, fuv.x), line(min(yb, wh - yb), 0.06, fuv.y)); sl = 0.0; } // a ribbon, a mullion at each bay
        else if (type < 4.5) { i = o = 1.0; sl = 0.0; bars = max(step(fy, 0.45), max(line(ax, 0.05, fuv.x), line(abs(ax - sp * 0.25), 0.02, fuv.x))); } // glass wall: slab edges and mullions
        else if (type < 6.5) { i = box(p, vec2(ww * 0.22, hs.y)); o = box(p, vec2(ww * 0.22 + 0.08, hs.y + 0.08)); sl = 0.0; } // slits
        else if (type < 7.5) { // pointed
          float yc = wh - ww * 0.866, bx = ax + r, R2 = ww + 0.15; i = step(ax, r) * step(0.0, yb) * step(yb, yc + sqrt(max(ww * ww - bx * bx, 0.0))); o = step(ax, r + 0.15) * step(-0.05, yb) * step(yb, yc + sqrt(max(R2 * R2 - bx * bx, 0.0)));
          bars = max(ww > 1.2 ? line(abs(ax - (ww > 2.0 ? ww / 6.0 : 0.0)), 0.045, fuv.x) : 0.0, line(abs(yb - yc), 0.04, fuv.y));
        } else if (type < 8.5) { // the Gothic colleges' windows: stone mullions, a transom, leaded panes, toothed limestone all round
          float nl = max(2.0, floor(ww / 0.62 + 0.5)), lw = ww / nl, lx = (fract((cx + r) / lw) - 0.5) * lw, tr0 = wh > 1.55 ? wh * 0.63 : -9.0, q = step(0.5, fract(yb / 0.64)), t = min(abs(lx) / (lw * 0.5), 1.0);
          bars = max(line(lw * 0.5 - abs(lx), 0.05, fuv.x), max(line(abs(yb - tr0), 0.05, fuv.y), step(wh - 0.04 - 0.17 * t * t * sqrt(t), yb)));
          o = box(p + vec2(0.0, 0.03), hs + vec2(0.15 + 0.15 * q, 0.17)); sl = 0.0; recess = 0.55 * i * fine * max(line((0.5 - abs(fract(lx / 0.15 + 0.5) - 0.5)) * 0.15, 0.006, fuv.x), line((0.5 - abs(fract(yb / 0.2) - 0.5)) * 0.2, 0.006, fuv.y));
        } else { // sash windows: white frames, small panes, a flat lintel; some with shutters
          float mt = max(line(abs(ax - ww / 6.0), 0.012, fuv.x), line(abs(abs(p.y) - wh * 0.25), 0.012, fuv.y)) * (1.0 - smoothstep(0.012, 0.05, max(fuv.x, fuv.y))); bars = max(mt, max(line(min(r - ax, hs.y - abs(p.y)), 0.055, fuv.x), line(abs(p.y), 0.035, fuv.y)));
          o = box(p - vec2(0.0, 0.07), hs + vec2(0.07, 0.15)); if (type > 9.5) col = mix(col, look(8).rgb * (1.0 - 0.14 * fine * step(0.55, fract(yb / 0.09))), box(vec2(ax - r - 0.29, p.y), vec2(0.19, hs.y)) * inSpan * detail);
        }
        i *= inSpan; o *= inSpan; sl *= inSpan; glass = i * (1.0 - bars); frame = max(o - i, max(i * bars, sl * (1.0 - i)));
        float lit = type < 2.5 ? i * step(r - 0.07, -cx * sgn) : 0.0; glass *= 1.0 - lit; frame = max(frame, lit); // (the lit far jamb)
        if (type < 2.5 || type > 4.5) recess = max(recess, glass * max(step(wh - 0.2, yb), step(r - rev, cx * sgn)));
        drop = box(vec2(cx, yb + 0.23), vec2(r + 0.17, 0.07)) * inSpan * (1.0 - frame);
        glass = mix((type > 3.5 && type < 4.5 ? 0.75 : clamp(ww * wh / (sp * fh) * 0.8, 0.06, 0.6)) * inSpan, glass, detail); // from afar: the same share of glass, evenly
      }
      // contact darkening at the foot, shade gathering under the eave, a lift toward the top, warm light off the ground low down
      float up = clamp(v / max(top, 0.1), 0.0, 1.0), ao = mix(0.8, 1.0, smoothstep(-0.2, 1.3, v)) * mix(mix(0.84, 0.95, step(abs(slope), 0.002)), 1.0, smoothstep(0.0, 1.0, top - v)) * (0.97 + 0.06 * up); col *= ao * (1.0 + vec3(0.075, 0.045, 0.0) * (1.0 - smoothstep(0.4, 3.4, v)) * step(0.0, v)); tr.rgb *= ao;
    } else if (one) { // a single opening, its stone surround cut to shape by the geometry (landmark-kit.js open): span wide, top high, vD.z of that its arched head
      float type = wn.x, r = span * 0.5, q = vD.z, yc = top - q, y1 = v - yc, i = step(abs(u), r) * step(0.0, v) * step(v, q > 0.0 ? yc + headAt(u, r, q) : top), b = 0.0; vec2 mc = floor((vWorld.xz - wd * u) * 0.11); wid = mc.x + mc.y * 17.0; fy = v; fh = top; shop = 1.0; cx = u;
      if (type > 6.5 && type < 8.5 || type > 10.5 && type < 11.5) { // great Gothic windows: mullions rise into crossing arcs, transoms below, leaded glass
        float nl = max(2.0, floor(span / 0.85 + 0.5)), lw = span / nl, R = max((r * r + q * q) / (2.0 * r), r * 1.1), s = y1 > 0.0 ? R - sqrt(max(R * R - y1 * y1, 0.0)) : 0.0, t0 = 0.05 + 0.006 * span, nt = max(1.0, floor(yc / 2.7 + 0.5));
        b = max(line(abs(fract((u + r - s) / lw + 0.5) - 0.5) * lw, t0, fuv.x), line(abs(fract((u + r + s) / lw + 0.5) - 0.5) * lw, t0, fuv.x)); b = max(b, step(v, yc + 0.1) * line(abs(fract(v * nt / yc + 0.5) - 0.5) * yc / nt, t0, fuv.y));
        recess = 0.5 * i * fine * max(line((0.5 - abs(fract(u / 0.16) - 0.5)) * 0.16, 0.006, fuv.x), line((0.5 - abs(fract(v / 0.21) - 0.5)) * 0.21, 0.006, fuv.y));
      } else if (type < 11.0) { // panes in glazing bars; a glass front in storey-high sheets
        vec2 g = type > 2.5 && type < 4.5 ? vec2(1.4, 3.0) : vec2(0.45, 0.55), c = vec2(span, top) / max(vec2(1.0), floor(vec2(span, top) / g + 0.5)), e = (0.5 - abs(fract(vec2(u + r, v) / c) - 0.5)) * c; b = max(line(e.x, 0.022 + 0.02 * g.x, fuv.x), line(e.y, 0.022 + 0.02 * g.x, fuv.y));
      } else if (type < 12.5) { col = mix(col, look(8).rgb * (0.5 + 0.6 * smoothstep(0.15, 0.75, mix(0.5, fract(v / 0.3), fine))), i); leaf = i; } // belfry louvres
      else if (type < 13.5) { float d = length(vec2(u, v - r)), a = atan(u, v - r) * 1.9099, k = step(0.4 * r, d); i = step(d, r); b = max(line(abs(d - 0.4 * r), 0.06, fuv.x), max(k * line(abs(fract(a) - 0.5) * d * 0.5236, 0.05, fuv.x), line(abs(length(vec2((fract(a + 0.5) - 0.5) * 0.5236 * d, d - 0.74 * r)) - 0.13 * r), 0.045, fuv.x))); } // a rose window
      else if (type < 14.5) { // a clock, telling the game's time
        vec2 p = vec2(-u, v - r); float d = length(p) / r, a = fract(atan(p.x, p.y) / 6.28318) * 12.0, hr = mod(floor(a + 0.5), 12.0), ns = float(STROKES[int(hr)]), st = (a - floor(a + 0.5)) * 0.5236 * d / 0.058 + ns * 0.5;
        float tick = max(step(0.7, d) * step(d, 0.91) * step(0.0, st) * step(st, ns) * step(abs(fract(st) - 0.5), 0.27), max(step(0.93, d), max(step(abs(d - 0.65), 0.03), step(d, 0.07)))); i = step(d, 1.0); // Roman numerals between two rings
        vec2 h = vec2(sin(uClock.x * 6.28318), cos(uClock.x * 6.28318)), m = vec2(sin(uClock.y * 6.28318), cos(uClock.y * 6.28318)); p /= r; tick = max(tick, max(step(abs(p.x * h.y - p.y * h.x), 0.05) * step(-0.1, dot(p, h)) * step(dot(p, h), 0.5), step(abs(p.x * m.y - p.y * m.x), 0.032) * step(-0.12, dot(p, m)) * step(dot(p, m), 0.8)));
        #ifdef NEAR_PART
        if (tick * i < 0.5) discard; // openwork: the wall shows through
        #endif
        col = mix(col, mix(gc.rgb, look(8).rgb, tick), i); leaf = i; em = look(8).rgb * i * tick * 0.5 * uNight;
      } else { col = mix(col, look(8).rgb * (1.0 - 0.2 * fine * max(line((0.5 - abs(fract(u / 0.24) - 0.5)) * 0.24, 0.008, fuv.x), line(abs(u), 0.02, fuv.x))) * (0.9 + 0.1 * step(0.12, abs(fract(v / 1.1) - 0.5))), i); leaf = i; recess = i * step(top - 0.35, v); } // doors
      glass = i * (1.0 - b) * (1.0 - leaf); frame = max(1.0 - i, i * b * (1.0 - leaf)); glass = mix(i * 0.8 * (1.0 - leaf), glass, detail);
    } else if ((fl & ${F.DORMER}) != 0) { // one small window in the face of a dormer
      float hw = clamp(span * 0.5 - 0.24, 0.22, 0.75), y0 = max(top - 1.75, top * 0.3), y1 = top - 0.12; vec2 p = vec2(u, v - (y0 + y1) * 0.5), hs = vec2(hw, (y1 - y0) * 0.5);
      float i = box(p, hs), o = box(p, hs + 0.14), b = max(line(abs(u), 0.03, fuv.x), line(abs(p.y), 0.03, fuv.y)); glass = mix(0.35 * step(y0, v), i * (1.0 - b), detail); frame = max(o - i, i * b); fy = v; fh = top; vec2 mc = floor((vWorld.xz - wd * u) * 0.3); wid = mc.x + mc.y * 17.0;
    } else if ((fl & ${F.TUNNEL}) != 0) { col *= 0.82; em = col * vec3(1.0, 0.62, 0.3) * 0.5 * uNight * smoothstep(0.0, 2.4, v); } // a gateway: lantern-lit at night
    if (glass + frame + leaf > 0.0) {
      frame *= detail; recess *= detail; drop *= detail;
      if (uNight > 0.0) { // night: a seeded share of windows lights up, one by one through dusk; shops glow longest
        float r = h21(vec2(wid + gc.w * 913.0, floor(atan(n.z, n.x) * 2.0 + 4.0))), r2 = fract(r * 91.7), on = step(r, uNight * mix(0.42, 0.8, shop)); vec3 wc = mix(mix(vec3(1.0, 0.6, 0.25), vec3(1.0, 0.85, 0.58), r2), vec3(0.72, 0.84, 1.0), step(0.94, r2)); // the odd cool screen-lit room
        em = wc * glass * mix(0.4 * uNight, on, detail) * 0.72 * smoothstep(0.0, 0.3, uNight);
      }
      if (uGold > 0.0) em += vec3(1.0, 0.64, 0.28) * glass * uGold * 0.9 * pow(max(dot(n, uLightDir), 0.0), 2.0) * min(sh, 1.0); // windows catching the low sun
      vec3 gl = mix(gc.rgb, uSkyMid, 0.18 + 0.3 * clamp(fy / max(fh, 1.0), 0.0, 1.0)); float fres = 1.0 - abs(dot(normalize(cameraPosition - vWorld), n)); fres *= fres * fres;
      gl = (mix(gl, uSkyMid * 1.1, 0.5 * fres) + uSkyMid * 0.09 * step(abs(fract((cx + fy * 0.7) * 0.37 + wid * 0.31) - 0.5), 0.085) * detail) * (1.0 - 0.4 * recess); // (a painted diagonal glint of sky)
      col = mix(mix(col, tr.rgb, frame) * (1.0 - 0.2 * drop), gl, glass); open = glass * 0.5;
    }
  }
  if ((fl & ${F.GLOW}) != 0) em += look(8).rgb * uNight * 0.9;
  gl_FragColor = vec4(applyFogE(toonShade(${snow('col', 'n')}, n, dot(n, uLightDir), sh * (1.0 - open), uShade), em, vWorld), 1.0);
}`;

const NEAR = 320, NEAR_FADE = 60, WIDE_TAN = 0.77;
export const uClock = { value: new THREE.Vector2(0.3, 0.5) }; // hour and minute hand, in turns (yale.js)
const uNearPart = { value: new THREE.Vector2(NEAR - NEAR_FADE, NEAR) }, uStyles = { value: styleTex };
const make = (defines = {}, own = {}) => new THREE.ShaderMaterial({ defines, uniforms: { ...U, uStyles, uNearPart, uClock, ...own }, vertexShader: VS, fragmentShader: FS });
export const cityMat = make({ WALLS: 1 }), partMat = make({ NEAR_PART: 1 }), partWallMat = make({ NEAR_PART: 1, WALLS: 1 }); // the last: near-only parts with windowed walls (city-mesh.js leaves none there; the landmark lab may)
export const uPicture = { value: new THREE.Vector2(50, 65) }, pictureMat = make({ NEAR_PART: 1 }, { uNearPart: uPicture }); // the murals in full (murals.js): small parts with a shorter reach. The same shader as partMat, so nothing new to compile
// The blocks around you are drawn twice: first only where their surfaces are (corners alone, no paint), so that stone, windows and light are not worked out for
// what a wall hides anyway. It saves a small graphics chip a tenth to a quarter of the picture's time, a big one up to a seventh. The first pass lies a hair
// behind the second, should a card round the two differently; it needs surfaces without holes, so the small parts (they dither out) are not in it.
export const firstMat = new THREE.ShaderMaterial({ vertexShader: 'invariant gl_Position; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }', colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });

function freeArray() { this.array = null; } // BufferAttribute.onUpload: the graphics card's copy is the only one needed
export function partMesh(c, keep = false, own = null) { // one chunk of city-mesh.js as a mesh. keep: somebody still reads its places and triangles here; own: another material
  const g = new THREE.BufferGeometry(), A = (name, a, n, norm = false) => g.setAttribute(name, new THREE.BufferAttribute(a, n, norm)), mat = own ?? (!c.part ? cityMat : c.walled ?? walled(c.S) ? partWallMat : partMat);
  A('position', c.P, 3); A('normal', c.N, 4, true); A('aW', c.W, 4); A('aS', c.S, 2); A('aT', c.T, 2); g.setIndex(new THREE.BufferAttribute(c.I, 1)); for (const k of ['normal', 'aW', 'aS', 'aT']) g.attributes[k].onUpload(freeArray);
  if (c.box) g.boundingBox = new THREE.Box3(new THREE.Vector3(...c.box.slice(0, 3)), new THREE.Vector3(...c.box.slice(3))); else g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
  if (!keep) { g.attributes.position.onUpload(freeArray); g.index.onUpload(freeArray); }
  return new THREE.Mesh(g, mat);
}

// Small parts (eaves, dormers, chimneys, parapets, most of a landmark's detail) are drawn near you only, further through a long lens. Those far from where
// you start stay on this side at first (userData.waits) and go to the graphics card before you get near them, a few megabytes a frame at most.
const nearParts = [], blocks = [], AHEAD = 120, START_R = NEAR + 200, A_FRAME = 4e6, CLOSE = 50; // metres, metres, bytes, metres
export function addCity(scene, chunks, from = null) { // from: where you start (without it everything goes to the card at once, and stays readable here)
  const p = from && new THREE.Vector3(from.x, 0, from.z);
  return chunks.map(c => { const m = partMesh(c, !from); if (c.part) { nearParts.push(m); m.userData.small = true; m.userData.waits = !!p && m.geometry.boundingBox.distanceToPoint(p) > START_R; m.visible = !m.userData.waits; }
    else { const f = m.userData.first = new THREE.Mesh(m.geometry, firstMat); f.visible = f.matrixAutoUpdate = false; f.renderOrder = -3; blocks.push(m); scene.add(f); } scene.add(m); return m; });
}
export const uncast = meshes => meshes.map(m => m.userData.first ?? m); // what of it throws no shadow of its own: the small parts, and the blocks' first pass
export function removeCity(meshes) { for (const m of meshes) { for (const l of [nearParts, blocks]) { const i = l.indexOf(m); if (i >= 0) l.splice(i, 1); } m.userData.first?.removeFromParent(); m.removeFromParent(); m.geometry.dispose(); } } // labs/landmarks.js
export const lens = camera => Math.max(1, WIDE_TAN / Math.tan(camera.fov * Math.PI / 360)); // how much further a long lens sees small things
export function updateParts(camera, renderer) {
  const far = NEAR * lens(camera), P = camera.position, soon = []; uNearPart.value.set(far - NEAR_FADE, far);
  // near before far, by hand: three.js goes by a block's middle, and the middle of the one you stand in is as often as not behind you, so it came last
  for (const m of blocks) { const d = m.geometry.boundingBox.distanceToPoint(P); m.renderOrder = -2 + d * 1e-4; m.userData.first.visible = !renderer.tiled && d < CLOSE * far / NEAR; }
  for (const m of nearParts) { const d = m.geometry.boundingBox.distanceToPoint(P); m.renderOrder = -1 + d * 1e-4; m.visible = d < far; if (m.userData.waits && d < far + AHEAD) soon.push([d, m]); }
  if (!soon.length) return;
  soon.sort((a, b) => a[0] - b[0]); const now = []; let bytes = 0;
  for (const [, m] of soon) if (bytes < A_FRAME) { now.push(m); bytes += m.geometry.attributes.position.count * 32 + m.geometry.index.count * 4; m.userData.waits = false; } else m.visible = false;
  toCard(renderer, now);
}
