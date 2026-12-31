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
exec "$out/relay" "$@"
