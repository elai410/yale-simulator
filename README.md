# Yale Simulator

A walkable, one-to-one, stylised Yale and New Haven in the browser: 8,500 measured buildings, the campus landmarks modelled by hand, 20,700 real
trees, live New Haven time and weather, and other people to meet. No install, no engine: [three.js](https://threejs.org) and plain ES modules.

It grew from [Stanford Simulator](https://github.com/matthewyuart/stanford-simulator) by Matthew Yu, whose engine, interface and art direction it
builds on, with the author's permission. Not affiliated with Yale University.

## Run it

You need [Node.js](https://nodejs.org) and Python 3. The server only answers on your own machine.

```bash
npm install
npm run dev
```

Open http://localhost:5190/. The source runs as it is: edit a file, reload the page.

| Page | Where |
|---|---|
| The map | http://localhost:5190/ (`?t=15.5` pins the clock to half past three) |
| One landmark to work on | http://localhost:5190/?lab=harkness; `yale.lab('harkness')` in the console reads its file again |
| Tree, grass and fountain labs | http://localhost:5190/labs/treelab.html, `grasslab.html`, `fountainlab.html` |
| Sky tuner | `triton.skyPanel()` in the console on the map |

## The two rules

1. **It must stay smooth.** On any change that draws, loads or computes something, measure before and after: `node tools/measure.mjs` gives load time,
   frame times and draw calls on your own graphics card, `node tools/ride.mjs` the stutters on a ride through town (`--gpu low`: on a laptop's small chip).
2. **Simple, yet detailed where the eye goes.** Flat colour with soft gradients, warm light, clean silhouettes. No photo textures, no outlines, no gloss.

Why it runs well: few draw calls (the city is merged into chunks that share one material); windows, arches and masonry are drawn by the shader instead of
with triangles; trees go from leaves to a few cards to a blob with distance; the drawn picture has a pixel budget and an automatic quality; shadows are
redrawn only when they change; the city is put together in background threads; and everything the browser downloads fits in about 4 MB.

## Layout

| Path | What |
|---|---|
| `index.html` | the page: loading screen, the city's threads, then `src/yale.js` |
| `src/yale.js` | the scene, put together: land, streets, city, trees, street furniture, gameplay |
| `src/kit.js` | app shell: renderer, light and shade, input, walking, cameras |
| `src/city-*.js` | the measured buildings: read, meshed and coloured in threads (`city-worker.js`), drawn by `city.js` |
| `src/landmarks/` | the landmarks, one file per building or group; `src/landmark-kit.js` is what they are drawn with |
| `src/yale-styles.js` | what each building wears: stone, brick, windows, roof |
| `src/ground*.js`, `terrain.js`, `heights.js`, `world-edge.js` | the painted ground, the land, and the country out to West Rock, East Rock and the harbour |
| `src/nature.js`, `trees.js`, `forest.js`, `sky.js`, `sky-clouds.js`, `live.js` | grass, trees, sky, clouds, the real time and weather |
| `src/ui.js`, `hud.css`, `settings.js`, `minimap.js`, `areas.js`, `touch.js` | menus, map, place names, phones |
| `src/player.js`, `student.js`, `her-moves.js`, `scooter.js`, `figure.js`, `swim.js` | the player: how they move, the student, the Veo scooter, what both are built with |
| `src/speed-dial.js`, `hop.js`, `tag.js` | the dial for running speed, the courtyard run, tag |
| `src/net.js`, `chat.js`, `worker/` | playing together: the browser's half and the Cloudflare half |
| `world/` | the globe of campus simulators |
| `data/pack/` | what the page downloads; `data/raw/` (not in the repository) is what it is made from |
| `tools/` | dev server, public build, checks, measuring, and everything that makes the map |
| `labs/` | tuning pages for local use, never in the public build |

## Working on a building

Every building already stands with its true outline, height and roof. A landmark file adds what the scan cannot see: portals, towers, tracery, statues.
Narrow pieces that belong to no mapped outline (`m` and a number in the pack) wear the look of the building they run along; give one its own look by naming it in a landmark's
`styles`, or take it out by naming it in its `replaces`, and in `gone` as well if it never was a building. A look may carry a `back`: what is different on the walls that face no street, such as plain brick without windows.

```bash
python tools/plan.py w139753873
node tools/shoot.mjs --serve
node tools/shoot.mjs harkness "front:f45@1.7>0,8,0;above:fr90"
node tools/place.mjs
```

`plan.py` prints a building's outline and roofs in its own axes, ready to model on. `shoot.mjs` photographs a landmark in the running game a second after its
file changed. `place.mjs` then puts every tree, lamp, bench and crosswalk where there is room for it: out of the new walls and roofs, clear of
doors and gateways, beside a walk rather than in the middle of it (half a minute; it rewrites two packs). `src/landmarks/harkness.js` is a good one to start
from.

### Which building, and what it really looks like

`tools/places.json` is the register of places that get this care, in batches: what the game shows today (or showed `before`), what the real place has, open questions, the
spots to look from, where each fact was seen and when, and whose signs hang there.

```bash
node tools/places.mjs
node tools/places.mjs links aacc
node tools/places.mjs shoot 1 --refs ../photos
node tools/places.mjs check
```

The first prints the list. `links` gives Street View and Mapillary at a place's spots, for a person to open. `shoot` photographs the running game from the
same spots (one place or a whole batch), beside reference photographs if you have a folder of them; such photographs are for looking at only and never
belong in the repository.

Where the survey draws a walk, a drive or a lawn wrongly, correct it in the lists `MENDED` (`tools/pack_paving.py`: walk, road, drive, lawn, foot: a paved way the survey counts as a street although only people use it, or flush: no curb here) and `BY_HAND`
(`tools/place.mjs`: one tree, lamp, bench or bike rack moved, added or taken out), not in the packs: those are made anew every time. Then run `pack_paving.py`,
`clean_ground.py`, `pack_terrain.py` and `node tools/place.mjs`, in that order (about seven minutes; they work on `data/raw/`, see "Making the map again").

`clean_ground.py` keeps walks level where they run beside a wall or a moat, and the land below whatever a landmark lays on it: steps, slabs, decks. So run it
again, from there on, after building something low and broad. With a copy of the packs from before, `node tools/buried.mjs <copy>` then names every landmark the land has newly come through.

Signs and murals are drawn by hand as SVG files in `tools/signs/`; `python tools/signs.py` turns them into flat shapes and `src/landmarks/signs.js` puts
them on a wall. Each belongs to somebody: until its owner has agreed (`cleared` in the register) it must not go public. `PLAIN = true` in
`src/landmarks/signs.js` replaces every sign that is not cleared with plain lettering and leaves such murals out. The public repository
holds neither the drawings that are not cleared nor what `signs.py` makes of them: there `sign-shapes.js` has only their size and plain words.

## Checks

```bash
npm run check
```

Parses every file, builds the public site, starts the game in a headless browser, and runs the multiplayer server with bots. `npm run check:fast` does the
first two in a few seconds. On GitHub the same runs for every branch and pull request.

## Publishing

`npm run build` writes `dist/`: bundled, minified, content-hashed. It is a static site and plays on any static host. Playing together, chat, notes and
leaderboards need the Cloudflare Worker in `worker/`:

```bash
npm run mp
npx wrangler login
npm run deploy
```

`npm run mp` runs the real thing locally at http://localhost:8787, no account needed. What to fill in before the first deployment (the session key, mail
for sign-in codes, your own domain) is listed at the top of `wrangler.jsonc`. No secret belongs in a file of this repository.

## Making the map again

The packs in `data/pack/` are built from public data. The scripts need `numpy`, `scipy`, `shapely`, `requests`, `DracoPy`, `matplotlib` (`tools/plan.py` draws with it) and `fonttools` (`tools/signs.py` reads paths with it); the downloads
take about 330 MB and go to `data/raw/`.

1. Download: `fetch_osm.py`, `fetch_props.py`, `fetch_terrain.py`, `fetch_buildings3d.py`, `fetch_paving.py`, `fetch_outer.py`, `fetch_outer_buildings.py`, `fetch_outer_heights.py`, `fetch_green.py`.
2. Build: `pack_outer.py`, `pack_terrain.py`, `bridges.py`, `build_city.py`, `pack_paving.py`, `pack_trees.py`, `pack_poles.py`, `pack_furniture.py`, `pack_city.py`, `street_names.py --write`,
   then `clean_ground.py` (evens out the campus's walks and lawns), `pack_terrain.py` once more, and last `node tools/place.mjs`.
3. Check: `node tools/check_city.mjs`.

The origin and the extents are in `tools/campus.py`: x runs east, z south, y up, in metres from the middle of Cross Campus.

## Data and licences

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL.
- Heights, building shapes, trees and pavements: State of Connecticut, 2023 LiDAR and imagery survey (CC0). Which trees have leaves in July: USDA National Agriculture Imagery Program, 2023 (public domain).
- The globe's coastlines: world-atlas (`data/world/LICENSE-world-atlas`).
- three.js r160, MIT. 3d-tiles-renderer, Apache-2.0, for a local reference view only; nothing is taken from it.
