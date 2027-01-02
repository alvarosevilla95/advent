#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
dir=.blood/site/films
mkdir -p "$dir"
# The full 1080p60 export exceeds Cloudflare's per-file limit. Preserve the
# frame rate and original stereo score, and bound the rate of the web copy.
ffmpeg -loglevel error -y -i .blood/day06/airfield-public.mp4 \
  -c:v libx264 -preset medium -crf 19 -maxrate 7M -bufsize 7M -pix_fmt yuv420p \
  -c:a copy -movflags +faststart "$dir/airfield.mp4"
ffmpeg -loglevel error -y -i .blood/day10/relay/polar-relay-public.mp4 \
  -c copy -movflags +faststart "$dir/relay.mp4"
for film in airfield relay; do
  at=7.6
  if [[ $film == airfield ]]; then at=8; fi
  ffmpeg -loglevel error -y -ss "$at" -i "$dir/$film.mp4" -frames:v 1 -q:v 3 -vf scale=1200:-2 "$dir/$film.jpg"
done
