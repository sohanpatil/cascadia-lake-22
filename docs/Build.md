# Building Trailward

Start in `src` with Python 3 and Node 24. The baked assets are in `engine`, the Metal programs and textures in `shaders`. The browser and Mac app share one simulation. Git tracks releases. A few source filenames still carry their original numbers.

## Browser

```sh
cd src
python3 fullbuild.py
```

Open `Full25.html` in Chrome. This single file is the game. The downloadable copy in `outputs` is named `Trailward.html`.

## Mac

After the browser build, run `sh pack25` in the same directory on a Mac with Xcode Command Line Tools. Use a standard Node 24 distribution with its headers and LICENSE alongside the bin directory. This builds and locally signs `Trailward.app`, including the runtime, so you can launch it from Finder. Tested on an Intel Mac. The build is ad hoc signed for local use.

For compatibility, native saves still live in the Cascadia folder in Application Support. Browser saves stay with the current browser profile and file path.

## Checks

Run these from `src`.

```sh
node hikes.cjs stress solo coop slow race
PYTHONPATH=. python3 survivalQA/test.py
node tests25.cjs
node tests/weather29.cjs
node tests/forest.cjs
node tests/scenery30.cjs
node tests/forest31.cjs
node tests/lake31.cjs
node tests/game31.cjs
node tests/seek33.cjs
node tests/leaves33.cjs
node engine/partner31.cjs
python3 bindcheck24.py
node bridgecheck25.cjs
(cd engine && node gait26.cjs && node motion26.cjs && node movement29.cjs && node traversal30.cjs)
```

For the visual checks, install Playwright Core and desktop Chrome. Use an interactive Mac desktop and leave it idle during timings.

```sh
npm install --no-save --package-lock=false playwright-core
mkdir -p results
node tests/interface.cjs
node tests/library.cjs
node tests/album30.cjs
node tests/rail33.cjs
node tests/seek33.cjs --render
node tests/visibility.cjs
node tests/photo30.cjs
clang++ -std=c++17 -O2 -fobjc-arc -I"$(dirname "$(which node)")/../include/node" tests/seek33.mm -o results/appkitSeek33 -framework Foundation -framework Metal -framework QuartzCore -framework AppKit -framework AudioToolbox -framework GameController && results/appkitSeek33
clang -fobjc-arc tests/journal30.m -framework Cocoa -o results/journal30 && results/journal30
node persistence25.cjs
clang -fobjc-arc tests/saves.m -framework Cocoa -o results/saves && results/saves
node verifyFull.cjs 0 950 1110 2600 4190 5320 9220
sh runs26.sh
```

If a shader changes, run `node capture26.cjs`, `node extra26.cjs`, `python3 translate24.py` and `python3 bindcheck24.py` before packaging. Translation requires glslang and SPIRV-Cross. See [playtest results](Playtest.md), [source notes](../src/geography25.txt), [environment credits](Credits.txt), [character credits](credits17.txt) and the [Three.js license](../src/engine/license).

## Matched views

Run the first command against the earlier browser build. Keep the baseline directory when rebuilding. Run the second command against the candidate. Both commands use the current test script.

```sh
node tests/views31.cjs results/base
node tests/views31.cjs results/candidate results/base
```

Compare the six JPEG pairs in random order with release labels hidden. The script records camera position, rotation and field of view in `poses.json` and replays them after 36 simulation frames at each stop. Check the trail, creek, ravine, talus, outlet and south shore separately. The captures test visual changes in Chrome. Use the packaged app separately to measure Metal presentation times.

```sh
CASCADIA_FRAMES=1800 ./Trailward.app/Contents/MacOS/Trailward --check --game=0 --at=0
CASCADIA_FRAMES=1800 ./Trailward.app/Contents/MacOS/Trailward --check --game=1 --at=0
FRAMES=600 node webBench25.cjs 0
```

## Lake shimmer regression

Run `node tests/shimmer32.cjs results/lake` from `src` after rebuilding. The test freezes the weather, removes the hikers from view, then moves the camera 2 cm and turns it 0.00038 radians per frame. Each of four views includes 30 frame pairs. The last camera looks back across the lake to put the shore on the right.

The test records total absolute green-channel change and the counts of changes above 12 and 40 in three horizontal bands. It checks that the distant crops stay opaque and that the combined middle band stays below 35,000 changes above 12. The v31 reference measured 112,303 and the patch measured 9,978 on Intel Iris Plus 645 in Chrome. Motion of real edges also contributes to these counts. Use the script alongside a walk with live weather and reflections.

For a comparison only, pass an earlier HTML build as the second argument. This records measurements without applying the candidate thresholds.

## Twentytwo Creek playtests

From `src`, run `python3 fullbuild.py` first. These tests use isolated game state.

| Command | Coverage |
| --- | --- |
| `node tests/stride35.cjs` | Held controls across 400 m, ordinary pace, hurry, wet and dry contacts, both hikers, bracing and pole contacts |
| `node tests/break35.cjs` | Rest, full-energy behavior, leaving together, shooting a photo in rest mode, one-time credit and resuming |
| `node tests/encounters35.cjs` | Wildlife motion, seed variation and passing clearance |
| `node tests/weather35.cjs` | Rain thresholds, forecast, light, repeatability and boundaries |
| `node tests/visit35.cjs` | Native shader and texture bindings across four outings using the mock GPU |

For presentation timing, run `sh pack25` and then `CASCADIA_FRAMES=900 ./Trailward.app/Contents/MacOS/Trailward --check --game=0 --at=920`. Repeat with `--game=1` and at 1,110 m. These are short, audio-disabled runs with the automatic walker. Inspect the displayed frame intervals in addition to the average. The simulation tests do not measure presentation timing.
