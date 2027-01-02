#!/usr/bin/env bash
# Run in the Blood development environment. Reuse the two expensive public
# film exports unless absent. Regenerate them with the film launchers after edits.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 day05/lab/build_web.py
blood run advent.day07.caldera.export.main --release -- --public
blood run advent.day08.trace.main --release
blood run advent.day09.continuity.web.main --release
blood run advent.day11.desk.main --release
day12/workshop/web/build.sh
if [[ ! -s .blood/day06/airfield-public.mp4 ]]; then day06/film/run.sh --public; fi
if [[ ! -s .blood/day10/relay/polar-relay-public.mp4 ]]; then day10/relay/run.sh --public; fi
bash site/films.sh
