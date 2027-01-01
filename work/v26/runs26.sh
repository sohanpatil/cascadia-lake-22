set -e
app='Cascadia Lake 22.app'
codesign --verify --deep --strict "$app"
for f in v23/game26.js v23/core26.js v23/beds26.js window24.h cap24/p27.frag.metal ui25.cjs play24.cjs;do cmp "$f" "$app/Contents/Resources/$f";done
for mode in 0 1;do
 for at in 0 950 2600 4190 5190 9220;do
  n=1200
  if [ "$at" = 0 ];then n=3600;fi
  CASCADIA_FRAMES=$n CASCADIA_RESULT="$PWD/results" "./$app/Contents/MacOS/Cascadia" --check --game=$mode --at=$at >"results/display-$mode-$at.log" 2>&1
  mv "results/pacing24-$mode.json" "results/stamps-$mode-$at.json"
 done
done
FRAMES=600 node webBench25.cjs 0 950 2600 4190 5190 9220 >results/web.log 2>&1
node film25.cjs >results/video.log 2>&1
node checkfilm25.cjs >>results/video.log 2>&1
node nativeHike26.cjs >results/release-native.log 2>&1
DISTANCE=1 node verifyFull.cjs >results/release-web.log 2>&1
node hikes.cjs stress solo coop slow race >results/simulation.log 2>&1
