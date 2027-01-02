#!/usr/bin/env bash
# Both hosts stage the same solver and pin the same window event types.
set -euo pipefail
out=$1
rev=320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd
mkdir -p "$out/app"
# Stage bgpu's workspace-local FFI packages away from the puzzle workspace.
if [[ ! -d $out/bgpu/.git ]]; then
    origin=https://github.com/Joseluk/bgpu.git
    for local_copy in .blood/day12/workshop/bgpu .blood/day10/relay/bgpu; do
        if [[ -d $local_copy/.git ]]; then origin=$PWD/$local_copy; break; fi
    done
    git clone --quiet --no-hardlinks --branch v0.1.5 "$origin" "$out/bgpu"
fi
if [[ $(git -C "$out/bgpu" rev-parse HEAD) != "$rev" ]]; then
    echo "Expected bgpu $rev in $out/bgpu" >&2
    exit 1
fi
echo 'Workspace { members: ["app", "bgpu/pkg/*"] }' > "$out/workspace.blood"
cp lib/union_find.blood day12/{camera,example,graph,journey,routes,schematic,solver}.blood "$out/app/"
