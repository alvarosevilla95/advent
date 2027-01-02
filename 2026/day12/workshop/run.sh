#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
src=$PWD/day12/workshop
out=$PWD/.blood/day12/workshop
rev=320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd
mkdir -p "$out/app"
# Stage bgpu's workspace-local FFI packages away from the puzzle workspace.
if [[ ! -d $out/bgpu/.git ]]; then
    origin=https://github.com/Joseluk/bgpu.git
    if [[ -d .blood/day10/relay/bgpu/.git ]]; then origin=$PWD/.blood/day10/relay/bgpu; fi
    git clone --quiet --no-hardlinks --branch v0.1.5 "$origin" "$out/bgpu"
fi
if [[ $(git -C "$out/bgpu" rev-parse HEAD) != "$rev" ]]; then
    echo "Expected bgpu $rev in $out/bgpu" >&2
    exit 1
fi
echo 'Workspace { members: ["app", "bgpu/pkg/*"] }' > "$out/workspace.blood"
cp "$src/speaker.c" "$out/app/"
cp lib/union_find.blood day12/{camera,example,graph,journey,routes,schematic,solver}.blood "$out/app/"
for file in "$src"/*.blood.in; do
    name=${file##*/}
    cp "$file" "$out/app/${name%.in}"
done
(cd "$out" && blood pkg lock && blood build advent.day12.main --release -o workshop) >&2
if [[ ${1:-} != --public ]]; then exec "$out/workshop" "$@"; fi

# Both passes use the built-in sample. A fresh soundtrack per export
# prevents a stale or personal recording from entering the public cut.
tmp=$(mktemp -d "$out/public.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
"$out/workshop" --public-soundtrack "$tmp/score.wav"
"$out/workshop" --public-frames | ffmpeg -nostdin -v error -f rawvideo -pixel_format rgba \
    -video_size 1536x960 -framerate 30 -i pipe:0 -i "$tmp/score.wav" \
    -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 18 -pix_fmt yuv420p \
    -c:a aac -b:a 224k -movflags +faststart "$tmp/tour.mp4"
[[ $(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames \
    -of csv=p=0 "$tmp/tour.mp4") == 720 ]]
ffmpeg -nostdin -v error -ss 0.5 -i "$tmp/tour.mp4" -frames:v 1 -q:v 2 "$tmp/poster.jpg"
mv "$tmp/tour.mp4" "$out/long-way-in-public.mp4"
mv "$tmp/poster.jpg" "$out/long-way-in-public.jpg"
printf '%s\n' "$out"/long-way-in-public.{mp4,jpg}
