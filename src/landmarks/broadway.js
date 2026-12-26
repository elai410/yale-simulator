// Broadway: what the buildings behind the shops are made of. (The shops: broadway-shops.js; the bookstore: yale-bookstore.js; Christ Church: christ-church.js; the shops on York Street: york-street.js)
import { rect } from '../landmark-kit.js';

export const name = 'Broadway';
export const cuts = [rect(-288.07, -129.65, 1.2, 1.2)]; // a stray box on a shop's roof
const SHOP = { door: 0, ground: 'storefront', first: 4, base: null, roofMat: 'flat', eave: 0 };
const sash = (w, h, sp, sill = 0.85) => ({ type: 'sash', w, h, sp, sill }), brick = (wall, trim, o = {}) => ['georgian', { ...SHOP, wall, trim, cornice: { h: 0.5, col: trim }, roof: '#77736c', win: sash(1.1, 1.8, 2.5), floorH: 3.7, ...o }];
export const styles = {
  w622912204: brick('#8c5c49', '#5f554c', { floorH: 5.4 }), w622912206: brick('#94644f', '#6a5f55', { floorH: 5.4, ground: undefined, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }),
  m6344: brick('#8f6250', '#6a5f55', { ground: undefined, win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 } }),
  w363790673: ['brownBrick', { wall: '#9a6450', trim: '#c9bda4', roof: '#8a857b', win: { type: 'none', w: 1, h: 1, sp: 4, sill: 1 }, floorH: 4.6, parapet: 0.4, cornice: { h: 0.3, col: '#b9a88c' } }],
};


export function build(k) {
  k.at(-220.4, -41.7, 60.05).pave(rect(45.1, 0.5, 90.2, 1.7)); // York Street's pavement reaches the shop windows
}
