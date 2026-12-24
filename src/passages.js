// Ways through buildings that the map does not know: archways, gates and doors people really walk through, in the same form as
// world.json's gates. [width in metres, x, z, x, z, ...]: a line from the open ground on one side to the open ground on the other.
// buildCity (city-mesh.js) cuts a lantern-lit passage along each. Each one opens a court that would otherwise be shut (the courtyard
// run, hop.js, visits all fourteen colleges), so a landmark that redraws one of these fronts keeps the way clear.
export const PASSAGES = [
  [3, -267.4, 41, -286.9, 30.4],             // Davenport: the main gate, 248 York Street, in the middle of the long Gothic front
  [2.6, -340.8, -1, -348.5, -5.5],           //   the archways at either end of the wing between its two courts
  [2.6, -329.7, -22.9, -341.8, -29.9],
  [2.6, -369, -46, -380.4, -51.4],           //   the back gate, Park Street
  [2, -431.2, 74.2, -432.8, 80.8],           // Pierson: into the Lower Court
  [2.6, -152.6, -169.6, -167.1, -177.3, -168, -179.6, -166.2, -183], // Humanities Quadrangle: in at the York Street porch, right, and out into the great court
  [2.2, -176.4, -175.9, -171.5, -185.2],     //   between its two courts
  [2.2, -73.6, -136, -69.6, -144.9],         // the Law School: the iron-gated archway on Wall Street, west of the main door, straight in to the court's arcade
  [2.4, -87, -128.1, -99, -106.8, -98.5, -105.3, -94.2, -102.9], // Sterling Library: from Wall Street down the corridor beside the Selin Courtyard, and in on the left
];
