// Fountains for fountains.js: the basins on the Yale map that are plain enough for it. (The Women's Table, Bennett's fountain on the
// Green and Morse's crescent of steps are landmarks of their own.) Off until someone tunes it from photographs and a landmark
// module builds it. Tuned by hand in fountainlab.html, whose "Save to game" rewrites this file through tools/serve.py.
export default {
  "fountains": {
    "flagpole": {
      "label": "Memorial flagpole, the lower Green",
      "on": false,
      "osm": 304469609,
      "x": 142.3,
      "z": 356.8,
      "rot": 28.6,
      "basin": {
        "r": 8.7,
        "sides": 8,
        "h": 0.5,
        "lip": 0.4,
        "depth": 0.12,
        "stretch": 1
      },
      "tiers": [],
      "spout": {
        "h": 0,
        "r": 0.2
      },
      "hub": {
        "r": 1.2,
        "h": 0.9
      },
      "jet": {
        "h": 0,
        "w": 0.08,
        "crown": 0
      },
      "ring": {
        "n": 0,
        "r": 1.5,
        "h": 1,
        "w": 0.05,
        "line": false
      },
      "plaza": {
        "r": 0
      },
      "seats": {
        "n": 0,
        "r": 13,
        "arc": 0.375,
        "rot": -22.5,
        "tube": 0.35,
        "h": 1.6
      },
      "claw": {
        "n": 0,
        "scale": 1,
        "spread": 1,
        "width": 1,
        "twist": 1.1,
        "curl": 1,
        "rock": 1
      },
      "col": {
        "stone": "#d8cfbd",
        "water": "#5f93a0",
        "tierWater": "#6fa4b0",
        "plaza": "#c9b8a0",
        "seat": "#d8cfbd",
        "jet": [
          "#d7e8ea",
          "#ffffff"
        ],
        "bronze": [
          "#3f5a48",
          "#7aa38c"
        ],
        "rock": "#3b4a3c"
      }
    }
  }
};
