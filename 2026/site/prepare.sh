#!/usr/bin/env bash
# Run in the Blood development environment. Reuse the two expensive public
# film exports while their scene sources are unchanged.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 day05/lab/build_web.py
blood run advent.day07.caldera.export.main --release -- --public
blood run advent.day08.trace.main --release
blood run advent.day09.continuity.web.main --release
blood run advent.day11.desk.main --release
day12/workshop/web/build.sh
# A checkout that already rendered the original films needs the new scenes.
refresh_film() {
    local output=$1 launcher=$2 source
    shift 2
    for source in "$launcher" "$@"; do
        if [[ ! -s $output || $source -nt $output ]]; then
            "$launcher" --public
            return
        fi
    done
}
refresh_film .blood/day06/airfield-public.mp4 day06/film/run.sh day06/film/*.blood.in day12/workshop/type.blood.in
refresh_film .blood/day10/relay/polar-relay-public.mp4 day10/relay/run.sh day10/relay/*.blood.in day10/relay/*.wgsl
bash site/films.sh
