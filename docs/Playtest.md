# Trailward playtest · Catch Twenty-Two

Intel Iris Plus Graphics 645, 1280 × 720, 60 Hz. All figures are from scripted tests with sound disabled. Metal used 4× MSAA. Each station was a separate run. Presented FPS uses Metal display timestamps. Chrome FPS measures wall time over 600 animation frames with a final GPU readback. Browser results do not measure actual screen presentation.

## Release measurements

| Station | Mode | Metal FPS | 99th percentile frame time | Longest frame | Chrome FPS |
| ---: | --- | ---: | ---: | ---: | ---: |
| 0 m | Solo | 57.41 | 33.37 ms | 83.44 ms | 51.00 |
| 950 m | Solo | 59.75 | 16.74 ms | 50.07 ms | 53.21 |
| 2,600 m | Solo | 59.70 | 16.74 ms | 66.76 ms | 56.35 |
| 4,190 m | Solo | 59.80 | 16.74 ms | 50.10 ms | 55.76 |
| 5,190 m | Solo | 59.75 | 16.74 ms | 50.07 ms | 53.81 |
| 9,220 m | Solo | 59.70 | 16.74 ms | 50.08 ms | 54.81 |
| 0 m | Local co-op | 54.32 | 50.00 ms | 66.72 ms | 43.14 |
| 950 m | Local co-op | 59.45 | 16.74 ms | 66.75 ms | 48.54 |
| 2,600 m | Local co-op | 59.65 | 16.74 ms | 66.73 ms | 54.07 |
| 4,190 m | Local co-op | 59.80 | 16.74 ms | 33.38 ms | 51.85 |
| 5,190 m | Local co-op | 59.70 | 16.74 ms | 49.99 ms | 56.97 |
| 9,220 m | Local co-op | 59.40 | 16.75 ms | 66.79 ms | 52.58 |

The first station ran for 3,600 submitted frames. The others ran for 1,200. The trailhead showed the largest slowdown. Variation between runs was substantial.

## Earlier trailhead samples before the final Metal queue change

| Mode | Metal FPS | Frames over 25 ms | Chrome FPS |
| --- | ---: | ---: | ---: |
| Solo | 57.11 | 168 | 51.07 |
| Local co-op | 54.57 | 326 | 39.39 |

## Trail completion

Both builds ran accelerated hikes with movement, gear, weather, saves and animation on every step. They rendered the scene at 41 stations. This checks progression separately from real-time performance.

| Build | Mode | Distance | Simulation steps | Checkpoints |
| --- | --- | ---: | ---: | ---: |
| Native | Solo | 10.2 km | 172,013 | 40 |
| Native | Local co-op | 10.2 km | 189,785 | 40 |
| Web | Solo | 10.2 km | 172,013 | 40 |
| Web | Local co-op | 10.2 km | 189,785 | 40 |

## Visual and interaction checks

- Rendered 90 camera views with and without terrain culling, including tile edges and the return. Culling removed an average of 27,456 triangles per view. The largest number of pixels differing by more than eight summed RGB levels in one frame was 0.
- Tested 5,400 gait poses at 30 and 60 Hz. Maximum sole clearance in the contact fixture was 4 mm.
- Checked the two gear sets, slip direction, shelter, food transfers, assists, falls, injury, recovery, both timed legs, manual saves, 80 old checkpoint cases and 400 invalid save variants.
- Physical gamepads and other Macs remain untested. The trail geometry is an artistic interpretation. There is no verified frame-by-frame match to the concept art or live hiking footage.

## How to compare the views

Run `node tests/visibility.cjs` from `src` after the [browser build](Build.md). For a visual review, compare the opening forest, 950 m bridge, 1,110 m falls, 2,600 m talus, 4,190 m outlet and 5,320 m shoreline with the [Lake 22 photo guide](https://www.ordinary-adventures.com/2021/05/lake-22-hike-busy-and-worth-it/) and [trail video](https://www.youtube.com/watch?v=xuZO84KYL-c). These are external references. No footage is included in the game.

The README movie shows the earlier interface pass with the HUD hidden. The final build also skips unseen ground rows. The Mac renderer can queue an extra frame to reduce stalls, which can add one frame of input latency. It waits for pending frames at pause. During the earlier two-buffer trial, the first solo trailhead sample averaged 41.88 FPS. Run-to-run differences are too large to attribute the entire change to rendering improvements.
