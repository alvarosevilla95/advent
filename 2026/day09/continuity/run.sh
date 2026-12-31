#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
src=$PWD/day09/continuity
out=$PWD/.blood/day09
# bgpu uses workspace-local FFI packages. Keep its dependency tree out of Advent.
rev=320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd
mkdir -p "$out/app"
if [[ ! -d $out/bgpu/.git ]]; then
    git clone --depth 1 --branch v0.1.5 https://github.com/Joseluk/bgpu.git "$out/bgpu"
fi
if [[ $(git -C "$out/bgpu" rev-parse HEAD) != "$rev" ]]; then
    echo "Expected bgpu $rev in $out/bgpu" >&2
    exit 1
fi
cd "$out"
echo 'Workspace { members: ["app", "bgpu/pkg/*"] }' > workspace.blood
cp "$src/game.blood" "$src/panel.blood" "$src/generator.blood" app/
cp "$src/package.blood.in" app/package.blood
cp "$src/native.blood.in" app/native.blood
cp "$src/capture.blood.in" app/capture.blood
blood build advent.day09.continuity.main -o continuity
cd "$src"
exec "$out/continuity" "$@"
