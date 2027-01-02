#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
src=$PWD/day12/workshop
out=$PWD/.blood/day12/browser
case "${1:-}" in
    "") [[ -s inputs/day12.txt ]] || { echo "Fetch Day 12 or use --example" >&2; exit 1; } ;;
    --example) ;;
    *) echo "Usage: $0 [--example]" >&2; exit 2 ;;
esac
bash "$src/stage.sh" "$out"
for file in "$src"/{player,scene,map,type,score}.blood.in "$src"/web/{audio,bridge,package}.blood.in; do
    name=${file##*/}
    cp "$file" "$out/app/${name%.in}"
done
(cd "$out" && blood pkg lock && blood build advent.day12.web_open --release --opt z --emit cdylib --target wasm32-unknown-unknown -o workshop.wasm)
python3 "$src/web/glsl.py" "$out"
python3 "$src/web/pack.py" "$out" "$@"
