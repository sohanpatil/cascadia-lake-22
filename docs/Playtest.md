# Trailward v31 · Catch Twenty-Two

Start at the outlet in Expedition. Point toward the snowmelt with **5** or **0**, step onto the rock shelf at 4,218 m and use **X** to frame the lake. **H** clears the hikers from the shot. Save with **B** and return with **X**.

## Visual benchmark

[Compare the six views](https://github.com/sohanpatil/trailward/blob/main/docs/art/benchmark31.jpg) from the same camera. Before development, we captured v30 with a fixed random seed and six scripted starts. The v31 run reused those poses, times and fields of view at 1280 × 720. Blind reviewers saw letters in place of version names. The final reviewer compared both columns with the original ascent and boardwalk artwork. These scores are subjective. The creek and talus have no direct equivalent in the art.

| Station | Concept match, v30 → v31 | Realism, v30 → v31 |
| --- | --- | --- |
| Forest · 45 m | 7 → 7 | 6 → 6 |
| Creek · 960 m | 4 → 7 | 3 → 6 |
| Ravine · 1,112 m | 6 → 7 | 5 → 5 |
| Talus · 2,650 m | 5 → 7 | 4 → 6 |
| Outlet · 4,192 m | 7 → 8 | 6 → 7 |
| Shore · 5,315 m | 6 → 8 | 5 → 6 |

Earlier reviews flagged white water with floating stones and thin, repeating firs. Changes included boulder contact shadows, separate channels in the rapids and crossed crowns with irregular edges. The biggest remaining gaps are the wet stone climb in the reference, flat branches near the camera and streaks on the reflected cliffs. The hiker uses the existing mesh with changes to facial shading, seams, posture and hand contact. The six wide views do not establish close-up facial realism.

## Measurements

Native Metal on Intel Iris Plus Graphics 645, 1280 × 720 at 60 Hz, 4× MSAA. These scripted walks turn the camera with audio disabled. The timings exclude startup and use presentation timestamps. Each trailhead run submitted 1,800 frames. Shorter samples used 900 frames at the log and outlet and 720 frames at the branch.

| Lake 22 start | Mode | FPS | 99th percentile | Intervals over 25 ms | Longest |
| --- | --- | ---: | ---: | ---: | ---: |
| Trailhead · 0 m | Solo | 59.68 | 16.75 ms | 8 of 1,797 | 33.36 ms |
| Trailhead · 0 m | Expedition | 58.14 | 33.37 ms | 51 of 1,797 | 83.45 ms |
| Cedar log · 44 m | Expedition | 59.49 | 16.75 ms | 7 of 897 | 33.40 ms |
| Low branch · 64 m | Solo | 59.78 | 16.74 ms | 2 of 717 | 33.36 ms |
| Lake outlet · 4,190 m | Expedition | 59.88 | 16.74 ms | 1 of 897 | 33.36 ms |

A longer Expedition test exposed a slowdown that the short samples missed. Across 3,600 submitted frames from the trailhead, Metal averaged **56.63 FPS**, with 193 of 3,597 presentation intervals over 25 ms. Of those, 163 occurred in the 1,800–3,000 frame range. The 99th percentile was 33.39 ms and the longest interval was 66.76 ms. An earlier run measured 57.11 FPS but failed to write the timing file because of a relative path. The repeat used an absolute results path.

Headless Chrome at the trailhead averaged 58.14 FPS solo and 46.67 FPS in Expedition. These are wall times over 600 animation frames with a GPU readback. Metal uses display timestamps. The two measures are different. The short samples cannot establish uninterrupted 60 FPS over the whole trail. Taking a photo also requires a GPU readback and a local write outside the timing runs.

## Regression checks

- Completed simulated 10.2 km hikes in solo, local co-op, two race legs and a slow braced walk. These distance tests use stub graphics and audio.
- Compared 96 Chrome views with and without terrain row culling. No pixels exceeded the test tolerance. Checked 300 obstacle rays, 20 rest sites, three walkable shoreline shelves and six low branches.
- Exercised movement and partner contact at 30 and 60 Hz, wet cedar slips in both directions, the low bypass, bracing and interrupted rescues. Tested movement release after injury for both hikers.
- Measured 10.5 mm of mud compression across a tile seam and checked that the original surface returned. Rendered wet foliage and scanned timber on Metal.
- Captured and reloaded journal photos on Metal and Chrome, including a frozen shot with both hikers hidden. Tested race restrictions, interrupted shutters, storage errors and camera rotation through 180°.
- Reproduced a crash while previewing Expedition before Blue spawned. Fixed the shadow camera and verified a co-op save resumed past 4,190 m with the selected shoes. Checked changing modes, replacing a save and opening the camera before the first walking frame.

## Lake 22

The route and elevation come from the [geography notes](https://github.com/sohanpatil/trailward/blob/main/src/geography25.txt). The [hiking photo guide](https://www.ordinary-adventures.com/2021/05/lake-22-hike-busy-and-worth-it/) provided visual context. Individual logs, rock shelves, waterfalls and tree placements are artistic interpretations.

## Trailward v30 · Catch Twenty-Two

## A short walk

Watch the hands as you adjust supplies in Chrome. Set out and interrupt the strap pull with your first step. Walk over the cedar at 48 m, then under the branch at 69 m. At 278 m, stand on the left beside the split cedar seat to recover if tired.

For a shorter trip, start an Expedition at 4,190 m. Turn toward the cirque and press **B**. Pause, save, close the game and continue. The same journal page can hold two more photographs. **Journal** and **Saved hikes** have independent delete actions.

## Measurements

Native Metal on Intel Iris Plus Graphics 645, 1280 × 720 at 60 Hz, 4× MSAA. These scripted walks turn the camera with audio disabled. The timings exclude startup and use presentation timestamps. Each trailhead run submitted 1,800 frames. Shorter samples used 900 frames at the log and outlet and 720 frames at the branch.

| Lake 22 start | Mode | FPS | 99th percentile | Intervals over 25 ms | Longest |
| --- | --- | ---: | ---: | ---: | ---: |
| Trailhead · 0 m | Solo | 59.82 | 16.74 ms | 3 of 1,797 | 50.07 ms |
| Trailhead · 0 m | Expedition | 59.68 | 16.74 ms | 6 of 1,797 | 50.07 ms |
| Cedar log · 44 m | Expedition | 59.82 | 16.74 ms | 2 of 897 | 33.40 ms |
| Low branch · 64 m | Solo | 59.78 | 16.74 ms | 2 of 718 | 33.40 ms |
| Lake outlet · 4,190 m | Expedition | 59.82 | 16.74 ms | 2 of 897 | 33.39 ms |

Headless Chrome at the trailhead averaged 59.31 FPS solo and 48.81 FPS in Expedition. These are wall times over 600 animation frames with a GPU readback. Metal uses display timestamps. The two measures are different. The short samples cannot establish uninterrupted 60 FPS over the whole trail. Taking a photo also requires a GPU readback and a local write outside the timing runs.

## Regression checks

- Simulated 10.2 km in solo, local co-op, two race legs and a slow braced walk. Each race took 517,209 ticks. Each non-race simulation wrote 40 checkpoints. Graphics and audio were stubbed for the full hikes.
- Compared 96 rendered views with and without terrain row culling. No pixels exceeded the RGB tolerance. Checked 300 obstacle rays, 20 rest sites, seven landscape stations and follow and orbit cameras around all six low limbs.
- Tested both rigs at 30 and 60 Hz, including clearance, stride, a mid-gesture interruption, the drinking pose, partner assists and falls.
- Tested browser photo capture, close and resume, deletion, interrupted input and blocked storage. Captured three real Metal JPEGs, reloaded the hike and checked its completed record. Tested the Mac journal controls in a separate fixture.
- Checked 80 legacy saves and 400 tampered saves. Legacy hikes begin collecting rain time on resume. Controller inputs were simulated.

## Scope

Only Lake 22 is playable. The shoreline uses map distances and elevation samples. The rock faces, obstacles and benches are artistic interpretations. See the [source notes](https://github.com/sohanpatil/trailward/blob/main/src/geography25.txt). Hiking video descriptions were available. Exact real-world video frames and the original concept image were unavailable for a direct comparison.

The gameplay movies are scripted camera passes through six locations in Chrome. They do not measure frame pacing.

## Trailward v29 · Lake 22

## How to try it

Start an Expedition. Hurry across the rocks with a full pack, then slow down and watch the loose webbing settle. Stand beside a slipping partner and hold Z as Orange or N as Blue to catch them. On a ledge, the climber braces while the other hiker holds the same assist key.

At the first storm, try the cedars about 37 m up the trail on the left. Listen for the rain to soften. A windbreaker gets wet faster than a shell. Water continues collecting in low spots after the rain begins to ease.

## Frame pacing

Intel Iris Plus Graphics 645, 1280 × 720, native Metal with 4× MSAA, sound off. The benchmark follows a scripted walk with camera turns. Frame times come from actual display timestamps. Each trailhead run submitted 1,800 frames, covering the first 30 seconds of play. The creek run submitted 720 frames.

| Starting point | Mode | FPS | 99th percentile | Intervals over 25 ms | Longest |
| --- | --- | ---: | ---: | ---: | ---: |
| Trailhead | Solo | 59.88 | 16.74 ms | 1 of 1,797 | 50.05 ms |
| Trailhead | Expedition | 59.78 | 16.75 ms | 3 of 1,797 | 50.06 ms |
| 950 m | Expedition | 59.95 | 16.74 ms | 0 of 717 | 16.77 ms |

Some frames still missed the 60 Hz refresh. The scripted samples cover just two sections of Lake 22.

Headless Chrome at the same resolution averaged 59.39 FPS solo and 48.20 FPS in local co-op at the trailhead. Each browser run measured wall time over 600 frames with a final GPU readback. Chrome does not report the same presentation timestamps as Metal.

## Checks

- Simulated the full 10.2 km in Solo, Expedition, both race legs and a slow braced walk. Both race legs finished in 517,209 physics steps. Each non-race run wrote 40 checkpoints. These simulations use stubbed graphics and audio.
- Compared terrain with and without row culling at 16 locations, three camera directions and two modes. All 96 comparisons passed with zero pixels above the test threshold. The 37 m check also verified that the distant skyline fades into storm fog.
- Tested foot contact, loaded climbs, descents, fatigue and handoffs at 30 and 60 Hz. At 1.314 m horizontal separation on a 15% grade, the tested catch and climb poses kept the wrists within 5.3 cm during contact.
- Tested both hikers under different amounts of canopy cover. In a simulated minute of peak rain, windbreaker saturation reached about 12% under a dense crown and nearly 100% in the open. Twentytwo Creek rose 25.5 cm in the peak runoff test.
- Checked save migration, invalid records, browser close and reopen, deletion, replacement prompts, controller mapping, race handoff, dynamic puddle splashes, and forest sounds. Controller inputs were simulated.

The measurements are from one Intel Mac. Physical controllers and other Macs remain untested. The route is an artistic interpretation of Lake 22.

## Earlier v27 measurements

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
