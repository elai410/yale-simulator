// What buildings are made of, as numbers for the shader (city.js): one row a style, nine texels a row.
// Texels: 0 wall + material, 1 trim + roof material, 2 glass + a random number for lit windows, 3 roof + ground floor, 4 window
// type, width, height, spacing, 5 sill, storey, cornice height, door, 6 plinth + its height, 7 cornice + height of the ground
// floor, 8 door or shutter colour. Plain arithmetic: the city's threads fill it (city-build.js).
import { col3 } from './util.js';

export const WIN = { none: 0, punched: 1, arched: 2, ribbon: 3, curtain_wall: 4, grid: 5, slit: 6, lancet: 7, tudor: 8, sash: 9, shutter: 10, tracery: 11, louvre: 12, rose: 13, clock: 14, door: 15 };
export const MAT = { plain: 0, ashlar: 1, granite: 2, brick: 3, clapboard: 4, ribs: 6, panel: 7, metal: 8 };
const ROOF = { flat: 0, slate: 1, shingle: 2, metal: 3, tile: 4 }, GROUND = { same: 0, storefront: 2, glass: 3 };
export const COLS = 128, TEX = 9; // styles per line of the texture; texels per style
export const ROW = TEX * 4; // numbers per style

export class StyleTable {
  constructor(cap = 20480) { this.n = 0; this.cap = cap; this.data = new Float32Array(cap * ROW); this.changed = null; } // changed(): called after every new row
  add(S, seed = 0) { // -> the row a vertex refers to
    if (this.n >= this.cap) throw new Error('the style table is full');
    const i = this.n++, o = i * ROW, D = this.data, w = S.win ?? { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, fh = S.floorH ?? 3.4, h = Math.min(w.h, fh - 0.45);
    const col = (k, hex, a) => { const c = col3(hex), q = o + k * 4; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; D[q + 3] = a; };
    col(0, S.wall, MAT[S.mat] ?? 0); col(1, S.trim ?? S.wall, ROOF[S.roofMat] ?? 0); col(2, S.glass ?? '#4d5663', seed); col(3, S.roof ?? '#8b8780', GROUND[S.ground] ?? 0);
    D.set([WIN[w.type] ?? 1, w.w, h, Math.max(w.sp, w.w + 0.3), Math.min(w.sill, fh - h - 0.12), fh, S.cornice?.h ?? 0, S.door ?? 0], o + 16);
    col(6, S.base?.col ?? S.wall, S.base?.h ?? 0); col(7, S.cornice?.col ?? S.trim ?? S.wall, S.first ?? fh + 0.6); col(8, w.type === 'shutter' ? S.shut ?? '#2f3f39' : S.doorCol ?? '#4b3527', 0);
    this.changed?.(); return i;
  }
}
export const styles = new StyleTable(/[?&]lab=/.test(globalThis.location?.search ?? '') ? 65536 : 20480); // (in the lab every file has rows of its own: labs/landmarks.js)
