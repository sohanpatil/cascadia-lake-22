# Cascadia · Lake 22

Hike a 10.2 km interpretation of Washington’s Lake 22 Trail in solo, local co-op or turn-based race mode. Pack supplies, watch the weather and recover your balance on wet terrain.

![Lake 22](outputs/Lake-22-Circuit.jpg)

## Play

Download the [standalone game](outputs/Lake%2022%20Circuit.html) and open the file in desktop Chrome. It runs offline. Use WASD to walk, Shift to hurry, Space to brace and Q or E to counter a slip. Start at 4,190 m for the lake reveal.

[Gameplay video](outputs/Lake-22-Circuit.mp4) · [Controls and measured performance](outputs/Lake-22-Circuit-Guide.txt) · [Geographic sources and limitations](outputs/Lake-22-Circuit-Geography.txt)

## Build v26

From the repository root, generate the browser game with Python 3.

```sh
cd work/v26
python3 fullbuild.py
```

The result is `Full25.html`. Several script names retain earlier version numbers. The files under `v23` include the base game and baked assets. The three files under `work/v25` support the launcher and migration tests.

For the experimental native Metal app, use macOS with Xcode command line tools and Node.js 24 with development headers. Run the following in the same directory after the browser build.

```sh
sh pack25
```

This produces a locally signed `Cascadia Lake 22.app`. The Metal shaders and texture data are included. The launcher looks for Node under ~/.local/node/bin, /usr/local/bin or /opt/homebrew/bin. Testing used an Intel Mac with Iris Plus Graphics 645. Browser and native saves are separate.

## Test

```sh
node hikes.cjs stress solo coop slow race
PYTHONPATH=. python3 survivalQA/test.py
```

GPU tests in `runs26.sh` also need the built Mac app, desktop Chrome, playwright-core and a writable `results` directory. The tests launch windows and take several minutes.

See the [environment credits](work/Credits.txt), [character and motion credits](work/credits17.txt) and [Three.js license](work/v26/v23/license).
