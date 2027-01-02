![Trailward, a hiking game. You promised a friend you’d reach the lake together. Now you’re carrying their ashes. A hiker with a yellow bag on their pack walks past a Twentytwo Creek sign toward a bridge in the mist.](docs/art/hero.jpg)

*Pictures are from the version in development. The download below is an earlier one.*

# Trailward

A hiking game about real trails in the Pacific Northwest, for one player or two on the same keyboard.

**Out now:** Catch Twenty-Two (Lake 22)

**Next up**
- Si You at the Top (Mount Si)
- You've Got Mailbox (Mailbox Peak)
- Hoh No (Hoh Rainforest)
- What the Helens (Mount St. Helens)
- The Disenchantments (the Enchantments)

## Play in your browser

1. Open [Trailward.html](https://github.com/sohanpatil/trailward/blob/main/outputs/Trailward.html) and click the download icon.
2. Open the downloaded file in Chrome on a computer.

The whole game is in that one file, and it runs offline.

| Key | |
| --- | --- |
| `W A S D` | Walk |
| Arrow keys | Look around |
| `Shift` | Hurry |
| `Space` | Steady yourself |
| `H` | Show or hide health, energy and weather |
| `M` | Sound on or off |
| `Esc` | Pause |

Player two's keys and everything else are in the [guide](docs/Guide.md).

## Play with music

This version has rain, wind and footsteps but no soundtrack, so bring your own:

1. Start a playlist in Spotify or any other music app.
2. In the game, press `Esc` and turn on **Music mix**. The rain and wind drop back and your footsteps stay clear.
3. Press `Esc` again and walk.

The next version comes with its own soundtrack by [Scott Buckley](https://www.scottbuckley.com.au).

## Build the Mac app

You need Python 3, Apple's command line tools (`xcode-select --install`) and [Node 24](https://nodejs.org/en/download). Get Node as the standalone `.tar.gz` and add its `bin` folder to your `PATH`.

```sh
git clone --depth 1 https://github.com/sohanpatil/trailward.git
cd trailward/src
python3 fullbuild.py
sh pack25
open Trailward.app
```

Drag `Trailward.app` into Applications to keep it. Tested on an Intel Mac.

## Put it on a website

From the `trailward` folder:

```sh
mkdir site
cp outputs/Trailward.html site/index.html
python3 -m http.server -d site
```

Check it at http://localhost:8000, then upload the `site` folder to any static host. There is no server or database to set up.

## Catch Twenty-Two

![Three scenes: crossing the bridge over the creek, two players with a deer ahead, and stepping stones through a flooded stretch of trail](docs/art/trail.jpg)

Up through the forest to Lake 22, around the shore and back down, 10.2 km in all. It rains a lot and the rocks get slippery. To skip straight to the lake, start at 4,190 m.

The route and elevation follow the real trail. The rocks, logs and waterfalls are invented, so bring a real map to the real one.

[Trail notes](docs/Trails.md) · [Build details](docs/Build.md) · [Credits](docs/Credits.txt)
