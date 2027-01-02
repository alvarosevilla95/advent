#!/usr/bin/env bash
# Build outside the Advent package. Bloodshot owns its compiler and UI packages.
set -euo pipefail
cd "$(dirname "$0")/../.."
rev=96c4383426c12df3f2dc7ea21c915391206dfa78
studio=.blood/day06/bloodshot
film="$studio/src/examples/studies/airfield"
export ADVENT_AIRFIELD_SOURCE=personal
output=../airfield.mp4
if [[ ${1:-} == --public ]]; then
    shift
    # Bloodshot's resume stamp cannot distinguish the two sets of lights.
    for arg in "$@"; do
        if [[ $arg == --resume || $arg == --resume=* ]]; then
            echo 'Public renders cannot resume cached personal frames. Use a fresh output without --resume.' >&2
            exit 2
        fi
    done
    export ADVENT_AIRFIELD_SOURCE=demo
    output=../airfield-public.mp4
elif [[ ! -s inputs/day6.txt ]]; then
    echo 'Use --public for the generated airfield or fetch your input with ./get_input 6.' >&2
    exit 1
fi
if [[ ! -d "$studio/.git" ]]; then git init -q "$studio"; fi
if ! git -C "$studio" rev-parse --verify HEAD >/dev/null 2>&1; then
    git -C "$studio" fetch --depth 1 https://github.com/anomalyco/bloodshot "$rev"
    git -C "$studio" checkout -q --detach FETCH_HEAD
fi
if [[ "$(git -C "$studio" rev-parse HEAD)" != "$rev" ]]; then
    echo "Expected Bloodshot $rev in $studio" >&2
    exit 1
fi
unset BLOOD_BIN BLOOD_STD_STORE BLOOD_CC
if [[ ! -x "$studio/.toolchain/blood-0.0.23-f3fc22cb0/bin/blood" || ! -d "$studio/pkg/ui" ]]; then
    "$studio/scripts/bloodshot" setup --no-oidn
fi
mkdir -p "$film"
stage=$(mktemp -d "$PWD/.blood/day06/stage.XXXXXX")
trap 'rm -rf "$stage"' EXIT
# Use the workshop's exact 5-by-7 type. Its GPU renderer belongs to the
# newer compiler, so stage just the row masks alongside the film's painter.
{
    echo 'namespace bloodshot.airfield'
    sed -n '/^priv fn glyph(/,/^}/p' day12/workshop/type.blood.in
} > "$stage/glyph.blood"
if ! cmp -s "$stage/glyph.blood" "$film/glyph.blood"; then
    mv "$stage/glyph.blood" "$film/glyph.blood"
fi
# Share the solver verbatim apart from the film's namespace. Keep private input
# out of the source tree and let Bloodshot evaluate it once at scene creation.
for src in day06/{solver,geometry,part_two,demo}.blood day06/film/*.blood.in; do
    name=$(basename "${src%.in}")
    sed 's/^namespace advent.day06$/namespace bloodshot.airfield/' "$src" > "$stage/$name"
    if ! cmp -s "$stage/$name" "$film/$name"; then
        mv "$stage/$name" "$film/$name"
    fi
done
rm -rf "$stage"
trap - EXIT
cd "$studio"
if [[ $# == 0 ]]; then
    exec ./scripts/bloodshot render airfield "$output" --preset print
fi
if [[ $1 == --lint ]]; then
    shift
    exec ./scripts/bloodshot verify airfield "$@"
fi
./scripts/bloodshot build airfield
exec ./target/airfield "$@"
