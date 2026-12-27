// The red crosswalks at both ends of Audubon Street's shops: Whitney Avenue, with a tan band on the outer side, and Orange Street. Places and widths from the aerial photograph of March 2023.
export const name = 'Street changes';

const RED = '#9a645d', TAN = '#b8a78f', BANDS = [
  [TAN, [433.6, -148.1], [440.4, -146.3], [440.7, -149.2], [433.9, -150.6]], [TAN, [429.6, -130.9], [436.7, -129.3], [438.2, -126.4], [429.2, -129.7]], [TAN, [444.7, -139.4], [447.3, -138.9], [445.6, -133.6], [443.3, -133.6]],
  [RED, [433.6, -148.1], [440.4, -146.3], [440.3, -143], [432.9, -144.6]], [RED, [430.6, -134.2], [438.2, -132.4], [436.7, -129.3], [429.6, -130.9]], [RED, [441.8, -141.4], [444.7, -139.4], [443.3, -133.6], [439.8, -133.8]],
  [RED, [596.5, -51], [599.8, -50.5], [594.7, -41.8], [592.4, -43.8]], [RED, [605.2, -55], [612.9, -51], [610.8, -48.5], [603.9, -52.2]], [RED, [609, -41.8], [611.6, -39.5], [607.7, -33.6], [604.9, -34.1]], [RED, [595.2, -40], [604.7, -34.6], [602.6, -32.1], [594, -37.2]],
];
export function build(k) {
  k.home(436, -140); const f = k.at(0, 0, 0);
  for (const [col, ...ring] of BANDS) f.pave(ring, col, 'road');
}
