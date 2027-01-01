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
cp union_find.blood day12/{camera,example,graph,journey,routes,schematic,solver}.blood "$out/app/"
for file in "$src"/*.blood.in; do
    name=${file##*/}
    cp "$file" "$out/app/${name%.in}"
done
(cd "$out" && blood pkg lock && blood build advent.day12.main --release -o workshop) >&2
exec "$out/workshop" "$@"
