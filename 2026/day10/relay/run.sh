#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
src=$PWD/day10/relay
out=$PWD/.blood/day10/relay
rev=320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd
mkdir -p "$out/app"
# Stage bgpu's workspace-local FFI packages away from the puzzle workspace.
if [[ ! -d $out/bgpu/.git ]]; then
    origin=https://github.com/Joseluk/bgpu.git
    if [[ -d .blood/day09/bgpu/.git ]]; then origin=$PWD/.blood/day09/bgpu; fi
    git clone --quiet --no-hardlinks --branch v0.1.5 "$origin" "$out/bgpu"
fi
if [[ $(git -C "$out/bgpu" rev-parse HEAD) != "$rev" ]]; then
    echo "Expected bgpu $rev in $out/bgpu" >&2
    exit 1
fi
echo 'Workspace { members: ["app", "bgpu/pkg/*"] }' > "$out/workspace.blood"
cp day10/{astar,broadcast,example,pair_search,replay,solver}.blood "$out/app/"
for file in "$src"/*.blood.in; do
    name=${file##*/}
    cp "$file" "$out/app/${name%.in}"
done
(cd "$out" && blood build advent.day10.main -o relay)
if [[ ${1:-} != --public ]]; then exec "$out/relay" "$@"; fi

# Stream the demo directly into the encoder. A short or failed render
# leaves both previous exports intact, including any personal captures.
tmp=$(mktemp -d "$out/public.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
"$out/relay" --public | ffmpeg -nostdin -v error -f rawvideo -pixel_format rgba \
    -video_size 1536x960 -framerate 30 -i pipe:0 -an -c:v libx264 -crf 19 \
    -pix_fmt yuv420p -movflags +faststart "$tmp/relay.mp4"
[[ $(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames \
    -of csv=p=0 "$tmp/relay.mp4") == 450 ]]
ffmpeg -nostdin -v error -ss 0.5 -i "$tmp/relay.mp4" -frames:v 1 -q:v 2 "$tmp/poster.jpg"
mv "$tmp/relay.mp4" "$out/polar-relay-public.mp4"
mv "$tmp/poster.jpg" "$out/polar-relay-public.jpg"
printf '%s\n' "$out"/polar-relay-public.{mp4,jpg}
