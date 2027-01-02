#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
src=$PWD/day12/workshop
out=$PWD/.blood/day12/workshop
bash "$src/stage.sh" "$out"
cp "$src/speaker.c" "$out/app/"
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
