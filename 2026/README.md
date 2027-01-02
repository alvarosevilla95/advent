# Advent of Code 2026 in Blood

[Blood](https://blood-lang.org) is a systems language that compiles to native
code and WebAssembly. It checks types and ownership at compile time. A useful
habit for these puzzles is to read a function signature as three questions.
What does it return? Which services does it need? How can it fail?

Start with the [2026 retrospective](RETROSPECTIVE.md) for a tour of all
twelve days, the one-millisecond experiment and what we'd build next.
The [learning log](LEARNING.md) keeps the detailed experiments, failed
predictions and open questions. [The second Advent](SECOND_ADVENT.md)
tracks the performance walkthrough, essay ideas and plans for the site.
Setup and run commands are below.

## Advent of Blood site

[Open the owner-only preview](https://advent.alvarosevilla.dev/2026/).
The [hosting runbook](../hosting/README.md) covers release checks, Cloudflare
Access and recovery. The generated workshop includes the real Day 12 input.

**Read it locally.** The [site](site/index.html) has twelve illustrated essays, an
[interactive Playroom](site/shared/playroom.mjs) and a [replay](site/player.js)
of a single measured 896.833 µs pass. Pick a stamp or use a URL such
as `index.html#day-01`, `index.html#playroom` or `index.html#run`.
Both editions run from disk without a server.

### Reading edition

From `2026/`, use Node.js 22 or newer. No downloads, Blood installation
or puzzle inputs are required. This produces one file with all twelve
essays, including the recordings of the train, the editable grove and
the smaller interactive diagrams. The separate apps and films are replaced
by source links.

```sh
node site/build.mjs --standalone
node site/check.mjs --standalone
open .blood/site/standalone/index.html
```

### Full local edition

Use the Blood environment below on macOS with FFmpeg, Python 3, Git,
Node.js 22+ and the real `inputs/day12.txt`. The first
[preparation](site/prepare.sh) can take a while. It builds the offline
projects and renders public films if they are missing or older than their
scene sources. For article-only edits
repeat just the Node commands.

```sh
site/prepare.sh
node day12/workshop/web/check.mjs
node site/build.mjs
node site/check.mjs
open .blood/site/public/index.html
```

Keep the output directory together. **The workshop page embeds the
complete Day 12 input in recoverable form.** This is a deliberate
exception. Days 1–11 use examples, generated fixtures and recordings.
All generated site files stay out of Git. The directory name `public`
is a build convention. Deployment is a separate step from the hosting directory.

- All six embedded apps share a
  [workshop frame](site/shared/workshop/index.mjs). The build reads Day 12’s
  [bitmap letters and colours](day12/workshop/type.blood.in) and embeds the
  common controls alongside each project’s `site/dayNN/app.css`. Use the Node
  commands above to preview changes to the frame. Re-export Caldera after
  updating its renderer. Its site palette is part of the Wasm instance
  data shared by WebGL and Canvas. The separate puzzle apps keep their
  own designs. Both films use the new artwork in their original renderers.
- To update a movie, rerun `day06/film/run.sh --public` or
  `day10/relay/run.sh --public`, then `site/films.sh` and rebuild the site.
  The web copies preserve the frame rates and the airfield soundtrack.
- To refresh the two public [train recordings](#north-pole-express), run
  `blood run advent.day01.monitor.main --release -- --record` and copy
  `.blood/day01/{express,ties}.cast` into `site/day01/`. The build reads
  the terminal output. [Checks](site/day01/check.mjs) compare every
  recorded leaderboard to an independent stable ranking.
- After building both editions, run the [browser checks](site/smoke.mjs)
  with `node site/smoke.mjs` and the [touch checks](site/touch.mjs) with
  `node site/touch.mjs`. Install Chrome and provide `playwright-core` via
  Node resolution or an absolute path in `PLAYWRIGHT_CORE`. Add `--webkit`
  to either command to use Playwright’s WebKit build. Add `--local-worker`
  to check the local Cloudflare emulator. Chrome drives multi-finger input
  through its debugging protocol. Both engines exercise portrait, landscape,
  navigation, tap controls and the workshop’s real Wasm module.
- Keep each chapter in `site/dayNN/essay.html`. The [chapter builder](site/chapters.mjs)
  resolves `@src/` links within that puzzle and `@root/` within `2026/`.
  An excerpt such as `<!-- blood:solver.blood:7-15 -->` quotes inclusive
  line numbers from the current checkout. Review the text after moving
  source lines. Local diagrams use `chapter.mjs`, `essay.css` and optional
  `play.js`. The [original studies](SECOND_ADVENT.md#three-homepage-studies)
  are still available separately.

## Setup

From this directory, run `direnv allow` once, or enter `nix develop`.
The [Nix shell](flake.nix) uses [blood-nix](https://github.com/grisetio/blood-nix)
to bring in the compiler and standard library. [flake.lock](flake.lock) pins
[Blood 0.0.25](https://github.com/anomalyco/blood/tree/v0.0.25) while the
language is changing. On Apple Silicon, install the Xcode Command Line Tools
if you don't already have them. Run `blood pkg fetch` on a fresh checkout and
whenever `package.lock` changes.

## Run all twelve days

From `2026/`, run the [answer table](main.blood) with the optimized
solvers. The first command uses your inputs. The second always uses
public examples, even if you've downloaded every input.

```sh
blood run --release
blood run --release -- --example
```

Each row shows the time in microseconds for one call to that day's
solver, including parsing and both parts. Several solvers compute both
answers in the same pass. The total sums the twelve times, excluding
file reads, example generation and table formatting. For repeated
measurements with warmups, use the benchmark below.

If `inputs/dayN.txt` is missing, the runner marks that row `(example)`.
Day 7 uses the [Caldera example](day07/caldera/showcase.blood) so it can
show both coordinates. Day 12 ends with `Complete` because the final
star has no second calculation. That gives us 23 answers in twelve rows.
If a solver rejects a file, the runner marks the row `Error`, prints the
other results and exits with status 1. The subtotal only includes
successful days. Run that day's command for details.

### Benchmark the full sequence

With all twelve personal inputs in `inputs/`, run the [benchmark](benchmark.blood)
from this directory. Build once and start five fresh processes.

```sh
mkdir -p .blood
blood build advent.benchmark.main --release -o .blood/all-days
for run in 1 2 3 4 5; do
  BLOOD_THREADS=1 .blood/all-days
done
```

Each process loads the inputs and computes the reference answers once.
It then runs 15 warmups and 101 timed passes. Each pass parses and solves
the twelve days in order on one thread. All 23 answers are checked after
the clock stops. The individual day lines report independent medians.
`Median pass (ns)` gives twelve splits from the single pass whose total
was the median. Only those splits should be added together.

The [two batches of measurements](SECOND_ADVENT.md#the-whole-advent)
landed on opposite sides of 1 ms. The split timings include the clock
reads between solvers. File I/O, process startup, printing and checking
are outside the measured interval.

## Day 0 · The sock drawer

Each line of [the sample](inputs/day0.txt) counts socks of a different color.
There are 3 red, 5 green and 4 blue. How many matching pairs can you make?

```sh
blood run advent.day00.main
blood test day00/main_tests.blood
```

Start with [pairs](day00/main.blood). The loop is much like Python's
`for line in input.splitlines()`. Three details are worth trying out.

1. `let total: u64 = 0` gives us a mutable, unsigned 64-bit integer.
   Division drops the remainder, so the three lines contribute 1, 2 and 2.
   The last expression, `total`, is the return value.
2. `std.num.parse_u64(line)?` either gives us a number or passes a failure
   to the caller. The `fails` clause lists the possible errors. Remove the
   `?` and run `blood check` to see what the compiler catches, then put it back.
3. Only `main` needs the filesystem and terminal. Its `needs` clause declares
   those services. The tests can call `pairs` with a string and skip both.

**Your turn.** Change the rule so any two socks can form a pair. Start by
changing the [first test](day00/main_tests.blood) to expect 6 and run it
before editing the function. Where does the division belong now?

For offline help, try `blood guide language`, `blood guide effects` and
`blood guide std`.

## Starting a day

[package.blood](package.blood) makes `advent.main` the default for `blood run`.
Each day has a directory and a namespace. Files in the same namespace can
share `priv` functions, including tests. Blood skips `*_tests.blood` files in
normal builds. The bounded collection and union-find live in [lib/](lib/)
alongside their tests.

Use the next unused day number. Directories and namespaces use two digits.
Input filenames use the unpadded number. Day 3 is our example here.

1. Copy `day00/` into a new `day03/` directory. Change the namespace in
   both files to `advent.day03`, update the input path to `inputs/day3.txt`
   and replace the sock example and tests.
2. Run `blood test day03` to check the whole day, including any new test
   files. Use `blood test` to run the whole year.
3. Set `AOC_SESSION` in your shell to the value of your Advent of Code
   session cookie. Keep it out of Git. Run `./get_input 3` to save the
   input, then `blood run advent.day03.main`. Only Day 0's sample is tracked.

## Day 1 · Dusty Shed

`blood run advent.day01.main` prints the product for the three most common
IDs, then the three least common. The [entry point](day01/main.blood) uses
the example until you run `./get_input 1`.

**Who wins a four-way tie?** Feed the scanner `951`, `122`, `723`, `405`
in that order. Every ID appears once. Both rankings select the first
three arrivals. Replacing the map with counters and scanning them in
numeric order would quietly put 405 ahead of 951.

1. Start with [the map solution](day01/solver.blood). Both parts borrow
   one inventory. Iterating the map preserves arrival order, and the
   strict comparisons in `top_3` keep earlier entries ahead of later ties.
2. Read [the direct solution](day01/direct.blood). For three ASCII digits
   and a newline per row, the ID itself indexes a counter. On the first
   visit, append that ID to a second array. Walk the occupied prefix once
   to update both rankings. The two 1,000-element arrays cost 16,000
   bytes to initialize, even on a four-row input.
3. The CLI calls `solve_both`. Unsupported formats, including our two-digit
   example, go to `reference`. This preserves the general parser's handling
   of variable widths, missing final newlines and typed errors.

The [chapter notes](SECOND_ADVENT.md#day-1--dusty-shed) record the
individual changes and the cases where the map won.

The [leaderboard storage](lib/bounded.blood) separates two kinds of reuse.
Blood 0.0.25 requires literal array lengths, so `BoundedVec3<T>` owns three
inline slots for any `Copy` element type. Its `view_of()` lends only the
occupied prefix. The insertion function takes a mutable slice and the
current length. The [collection tests](lib/bounded_tests.blood) use that same
function with five slots. Run them with `blood test lib/bounded_tests.blood`.

### North Pole Express

Run the [inventory monitor](day01/monitor/main.blood) in an interactive terminal.
Start with the 21-container example to watch individual IDs change rank.

```sh
blood run advent.day01.monitor.main -- --example
blood run advent.day01.monitor.main -- --ties
blood run advent.day01.monitor.main
```

`--ties` starts paused. Press **n** three times and predict where the
fourth container will go. Press **n** again to find out. The last scanned
ID is highlighted when it appears in a ranking. Without arguments the
monitor uses the same input as the solver. Press **Space** to
pause or resume, **n** to scan one container and pause, **+** or **-** to
change speed, **f** to finish, **r** to restart, and **q** to quit.
At 68 columns and 21 rows or larger you can see the train. The two panels
share a scale, so equal bar lengths represent equal counts.

Follow one frame from [the clock and inventory](day01/monitor/model.blood)
to [the train and leaderboards](day01/monitor/view.blood). Blood's [tui](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/tui)
can lay out a frame more than once. Advancing by elapsed time keeps those
extra passes from counting the same container twice. The [monitor tests](day01/monitor/monitor_tests.blood)
use `tui.TestApp` to advance a virtual clock, inspect the screen and resize
the terminal. Run them with `blood test day01/monitor/monitor_tests.blood`.

To [record both demos](day01/monitor/record.blood), run
`blood run advent.day01.monitor.main --release -- --record`. This writes
`.blood/day01/express.cast` and `.blood/day01/ties.cast` in asciicast v2
format. The recorder drives the same 80 × 24 terminal renderer with a
virtual clock and only uses the built-in examples. Replay with an
asciicast player that supports ANSI repeat characters, or render to video
for the site.

### How small is the bug?

The [frequency properties](day01/solver_tests.blood) use `t.vec` so the shrinker can
remove whole IDs. Try the same seed on a scratch copy with `count += 2`.
Blood can reduce the failing case to two identical IDs. Run the printed
`--replay` command while the bug is still present.

```sh
blood test -k "every container" --seed 0
blood test day01 --tag vm --seeds 1000
blood test -k "every container" --fuzz 500
blood test day01 --skip-tag vm --engine native --release
```

Blood runs tests that draw from `std.Tape` in its virtual machine. We tag
these tests `vm` so `blood test --release --skip-tag vm` can run the native
tests with optimizations. Plain `blood test` runs both kinds.

The [differential test](day01/solver_tests.blood) checks both rankings against
full stable sorts, including ties. It uses the test-only [verify package](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/verify).

The original properties exercise the map. The [direct-path property](day01/direct_tests.blood)
keeps three distinct three-digit IDs even when shrinking deletes the whole
tail. It requires `direct` to return `.Some` and checks the products against
the map. Try changing just the most-common comparator from `>` to `>=`
in a scratch copy. That mutation lets a later arrival displace an earlier tie.

### Measuring both parts

```sh
blood test -k "benchmark input"
blood bench --json --samples 31 --warmup-ms 100 day01/bench.blood
```

The [benchmarks](day01/bench.blood) compare the map and the CLI path on
the same two fixtures. One cycles through 500 IDs over 2,012 rows, the
other has four tied IDs. The regular cycle differs from the real input.
Each timed call parses the input and computes both checked products.
Fixture construction and file I/O stay outside the timer. The old Part 1
timings covered less work.

Compare `median_ns_per_iter` across repeated runs. `allocs_per_iter` counts
heap allocations and `heap_bytes_per_iter` sums the bytes allocated per
call. Clearing the inline arrays costs time even when both counters say zero.

## Day 2 · Fulminating Farmland

The [Day 2 retrospective](LEARNING.md#day-2) follows the puzzle from
refined types through SIMD to a [native farm replay](#farm-replay).

Run `blood run advent.day02.main` for both parts. The [entry point](day02/main.blood)
uses the example `obbvb` (16 and 25 steps) until you download
`inputs/day2.txt` with `./get_input 2`.

The [solver](day02/solver.blood) borrows the program as a byte slice. Each
instruction selects the next waypoint of that color, so repeating a color
costs a full lap. The `Steps` type constrains a move to 1–6 steps. The
[tests](day02/solver_tests.blood) walk the cycle to check the direction and
distance of all 36 transitions. Run `blood test day02/solver_tests.blood`.

### Both answers in one pass

The [CLI solver](day02/simd.blood) numbers `rvbgyo` from 0 to 5. Read two
blocks one byte apart and compare corresponding penalties. Count one for
each `current >= previous`, including the first move from red. Part 1 is
six times that count minus the last penalty. Part 2 is six times the
program length minus the maximum penalty. See the [worked example and
real timings](SECOND_ADVENT.md#day-2--fulminating-farmland).

The original two passes handle invalid programs and lengths above 4,081.
Compare both implementations on the same synthetic 932 instructions.

```sh
blood bench --json -k bench_both --samples 31 --warmup-ms 100 day02/bench.blood
```

### Reading the optimized loop

From this directory, ask Blood for assembly interleaved with source lines.

```sh
blood profile advent.day02.main --release --fn advent.day02.solve_both --asm
```

Search for `cmhs.16b` to find the unsigned comparison, then `umax.16b`
for the maximum. In the fallback, look for `COLOR_BY_BYTE` and
`target.index()`. Blood 0.0.25 inlined `distance` into `solve_both` on Apple
Silicon, so filtering for `distance` alone found no function. The compiler evaluates `build_color_table()` in the
`const` initializer. The loop loads a single byte from the table and checks
for `.None` before calculating the distance.

### Comparing the two decoders

The [benchmarks](day02/bench.blood) time Part 1 on two sizes of mixed
program and one program that repeats red. Input generation and file I/O
stay outside the timer.

```sh
blood bench --json -k bench_mixed --samples 31 --warmup-ms 100 day02/bench.blood
```

Change the filter to `bench_long` or `bench_repeat` for the other inputs.
For the original version, replace `COLOR_BY_BYTE[byte.to_u64()]` in
`instruction` with `Color.from_byte(byte)` in a scratch copy. Rerun both
commands. Even the code for `% 6` changed on our machine. The direct
`match` version used a comparison and conditional select (`csel`), while
the table version used a multiply, shift and multiply-subtract.

### Skipping colors in Part 2

The greedy robot uses up each color before moving on. The [stack and
scalar solvers](day02/solver.blood) take advantage of that in different ways.
The first counts instructions and visits nonempty stacks in `rvbgyo` order.
The second assigns each color its position in that order, starting at zero.
Moving from position `a` to `b` costs `b - a` steps off a full lap. Skipping
violet on the way from red to blue changes two losses of one to a single
loss of two. Either way, the losses add up to the largest position present.

The [SIMD solvers](day02/simd.blood) share a loop that finds the maximum
16 bytes at a time. The baseline uses `part_two_swizzle`. Compare `bench_two_simd`
(six comparisons), `bench_two_swizzle` (two register lookups) and
`bench_two_gather` (16 indexed byte loads from a 256-byte table) on the
same 932 instructions. The `_long` variants use 32,768 instructions.

In the ARM64 assembly above, look for two `tbl.16b` instructions per block. One
retrieves the expected character and one retrieves its penalty. The
`cmeq.16b` comparison rejects lookalikes such as `c` in the slot for `b`.
Then `umax.16b` keeps 16 running maxima and `umaxv.16b` collapses them to
one byte. The [tests](day02/part_two_tests.blood) check all 256 byte
values before reduction and compare all five solvers with a robot that
checks every possible step on every move.

To inspect the software gather on Apple Silicon, change the call in
`reference` from `part_two_swizzle` to `part_two_gather` in a scratch copy of [simd.blood](day02/simd.blood)
and rerun the assembly command. NEON has no general memory gather
instruction. Look for `umov.b` extracting the indices and `ld1.b` loading
individual lanes. Use `--hw` on the benchmark for a separate counter run.

```sh
blood test day02
blood test -k "stack order" --seeds 1000
blood test -k "stack order" --fuzz 500
blood bench --json -k bench_two --samples 31 --warmup-ms 100 day02/bench.blood
```

### Farm replay

From `2026/`, run `blood run advent.day02.farm.main` to open a native
window. On Apple Silicon the Nix shell selects the Command Line Tools SDK
for Blood's AppKit and Metal host. Run `blood pkg fetch` after updating the
lockfile.

Press **Play** or **Space**. Both robots take one instruction per beat.
On move three, the original program `rybryb` reaches step 10 while the
rearranged program `rrbbyy` reaches step 16. They finish at 16 and 32.
The underlined letter is the next destination. The number with a plus sign
shows the full cost of that move. Step once and compare yellow (+2) with red (+6).
Narrow windows show just the destination letter and cost.

- Drag the timeline, use **←** and **→** to step, or **Home** and **End** to
  jump to either end. Seeking pauses playback. **↺** returns to the start.
- Click the speed to cycle through 1×, 4×, 16× and 64×. **Escape** quits.
- With `inputs/day2.txt` present, **Example ⇄** switches to your program at
  16×. Each lane follows its robot on long routes. Use the step counters to
  compare distances once the tracks start scrolling.

Start at [the entry point](day02/farm/main.blood). [Playback](day02/farm/playback.blood)
handles messages and schedules the next tick. [The view](day02/farm/view.blood)
draws the current state with Blood's UI controls, [track and robot
shapes](day02/farm/track.blood) and [canvas scenery](day02/farm/scenery.blood).
Run `blood test day02/farm` to exercise the clock, routes and controls without
opening a window.

## Day 3 · Foggy Forest

`blood run advent.day03.main` prints the [grid-aligned count](day03/solver.blood)
and the [count at all angles](day03/part_two.blood), including aligned squares.
It uses the example until `inputs/day3.txt` exists. The example gives 5 and 6.
Run `blood test day03` to check both parts against all 65,536 possible 4×4
forests. The [tests](day03/solver_tests.blood) use 14 aligned square masks
and 6 tilted ones.

### Count 64 possible squares at a time

The [CLI](day03/main.blood) uses [ray tables](day03/rays.blood) for maps
up to 512 cells on each axis. Fix the top tree and the vertical component
`dy` of the first side. As `dx` increases, the three other corners move
right, down-right and down. Bit zero in each word represents `dx = 1`,
bit 63 represents `dx = 64`, and the next block starts at 65. AND the
three words and count the set bits. Part 1 uses just `dy = 0` and Part 2
includes all legal values of `dy`.

The 512-cell limit caps the three tables at 8 MiB combined. Larger maps
use the original sequential solvers. Bad maps go to the original parser
to preserve the first row and column in reading order. See the [timings
and worked example](SECOND_ADVENT.md#day-3--foggy-forest).

### Foggy Forest editor

Run `blood run advent.day03.grove.main --release` from `2026/`. The native
playground starts with a 9×9 grove. It never reads or writes puzzle inputs.
Edits live in memory until the window closes.

- Click a grid point to plant or erase a tree. Drag from an empty point to
  plant a line, or from a tree to erase. **Undo** reverses one gesture,
  preset change or clear.
- Try **Orchard** and **Tilted**. Both contain six squares. How many in
  each forest have horizontal sides? **Grove** restores the starting map.
- **All**, **Aligned** and **Tilted** filter the discoveries. Use the
  slider or arrow keys to inspect a square. Mint marks aligned squares and
  gold marks tilted ones. The diagram highlights the first side and shows
  its vector, the square's area and its bounding box span.
- Select **Orchard**, then **Rays** in the square inspector. Each column
  represents a candidate `dx`. Large dots mean trees. Columns 3 and 6
  have three hits, so both light up in the Match row. Erase the tree at
  (7, 7) to remove just the larger match. **Undo** brings it back.
- **Space** plays or pauses the outlines in discovery order. The speed
  button cycles from 1× through 8×. **Esc** closes the window.

Start in [main.blood](day03/grove/main.blood). The [editor state](day03/grove/model.blood)
stores nine bit masks per undo snapshot and caches the matching squares.
The [board](day03/grove/board.blood) maps pointer positions back to grid
cells using the same spacing it uses to draw them. The editor uses the
[original pair scan](day03/part_two.blood) to keep the clockwise corners
of every match. The optional [ray view](day03/grove/rays.blood) builds
three short masks for the selected anchor and tilt on the 9×9 board.

Run `blood test day03/grove` for the headless interaction tests. To
inspect a rendered frame on macOS, run
`blood run advent.day03.grove.main -- --headless-render /tmp/grove.png --frames 3`.

### Why does Part 2 count each square once?

Walk around a square clockwise. Exactly one side points right and either
down or horizontally (`dx > 0`, `dy >= 0`). The four directions are a
quarter turn apart. Including horizontal edges and excluding vertical edges
breaks the tie for an aligned square.

The solver collects trees in row order, so the second tree in a pair is
already on the same row or below. Keep pairs that go right, rotate their
offset to `(-dy, dx)` and add it to each endpoint. Both new positions must
contain trees. With T trees the pair scan takes O(T²) time and the point
list takes O(T) space.

### Compare the solvers on your input

With `inputs/day3.txt` present, run `blood run advent.day03.compare.main --release`.
The [comparison command](day03/compare.blood) requires the local file and
prints the forest dimensions, density and both answers. The first two
rows time both parts together with parsing and report heap bytes per
solve over 31 samples. File I/O stays outside the timer. The remaining
rows reuse a parsed forest and time each Part 1 solver over 31 samples
and each Part 2 strategy over 15. Each timed result must agree with the
sequential solver for that part. The measurements include repacking in
Part 1 and building the tree list in Part 2. Only the synthetic fixtures
below use `blood bench`, whose functions cannot request filesystem access.

### How much work does half the tree list represent?

In [the fork example](day03/parallel.blood), one task takes the first half
of the starting indices and the caller takes the second. Both borrow the
whole forest and tree list. Each computes a local count. The caller consumes
the task handle with `join_ok` before adding the results.

With T trees, index i has T − i − 1 partners. Half the starting indices
account for about three quarters of the pairs. `par_map` also assigns
contiguous runs of indices. `par_map_dynamic` lets a worker claim another
chunk as soon as it finishes. Each map returns one count per starting
index, which the caller sums. Try varying the chunk size and pool width
independently.

```sh
for width in 1 2 4 8 12 18; do
    BLOOD_THREADS=$width blood run advent.day03.compare.main --release
done
```

These are warmed-up solves. Pool startup and file I/O are outside the
measurements. The regular puzzle CLI stays sequential.

### Testing the schedulers

Run `blood test day03/parallel_tests.blood` for the [scheduler tests](day03/parallel_tests.blood).
The native pool test covers uneven chunks and boundaries. On macOS, the
Nix toolchain crashed under ThreadSanitizer and failed to link the UI
dependency under AddressSanitizer. Both checks passed with Apple Clang
selected for these commands in the dev shell.

```sh
for sanitizer in --tsan --asan; do
    BLOOD_CC="$(xcrun --find clang)" BLOOD_THREADS=4 BLOOD_OBJ_CACHE=0 BLOOD_NO_VERDICT_CACHE=1 \
        blood test day03/parallel_tests.blood -k "parallel schedules" --engine native "$sanitizer"
done
```

The deterministic layer runs forks inline natively. Blood 0.0.25 refused the VM for the fork
test in this package with `host effects require native execution`. To run
the same test with seeded VM fibers, isolate Day 3 from the other package
dependencies in a temporary directory. Run this from `2026/` in the dev shell.

```sh
(
    set -eu
    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    mkdir "$tmp/day03"
    cp day03/*.blood "$tmp/day03/"
    cd "$tmp"
    echo 'Package { name: "advent", entry: "advent.day03.main" }' > package.blood
    blood test day03/parallel_tests.blood -k "scoped fork" --engine vm --seeds 100
)
```

### How does tree density change the cost of counting squares?

```sh
blood bench --json --samples 11 --warmup-ms 100 day03/bench.blood
blood bench --hw --samples 7 --warmup-ms 100 day03/bench.blood
```

The [benchmarks](day03/bench.blood) use 512×512 forests. The sparse, mixed
and dense cases share a seeded shuffle and have 2,621, 131,072 and
262,144 trees respectively. Each solver starts with an existing `BitMatrix`.
Fixture generation and the reference count happen before the timer starts.

The [packed solver](day03/bit_parallel.blood) copies tree positions into
accessible words on every solve. The `pack_only` cases time that step in
isolation. Its cost is already included in `packed`. Compare the scalar
instruction and cycle counts at 50% and 100% density. Which input executes
more instructions, and which takes longer?

Compare `bench_mixed_scalar` with `bench_checkerboard_scalar` to hold tree
density at 50% while changing the layout. On the checkerboard, the first
corner check alternates between missing and hitting a tree as the side
length increases. Every hit also passes the remaining two checks. Compare
the `packed` versions as a control. A timing difference alone cannot tell
us how many branches the CPU mispredicted.

Compare the `scalar` and `eager` benchmarks on the same forest. Both start
at each tree and try the same side lengths. The original stops at the first
missing corner. The eager version reads all three corners, converts each
boolean to a `u64` bit and adds their bitwise AND to the count. Blood 0.0.25
rejects `&` on booleans. In the ARM64 release build we inspected, the
corner values no longer controlled any branches in the inner loop.
Bounds checks, overflow checks and loop branches remained.

## Day 4 · Perilous Pier

```sh
blood run advent.day04.main --release
blood test day04
blood test day04 --tag vm --seeds 1000
blood bench --samples 11 --warmup-ms 100 day04/bench.blood
blood run advent.day04.compare.main --release
```

The [runner](day04/main.blood) uses `inputs/day4.txt` when present and
otherwise uses the first example for both parts. It prints the sum of the
individual costs, then the cost of printing the joined barcode. The second
example has its own [test](day04/solver_tests.blood).

### Two ways to find the shortest program

The [CLI solver](day04/simd.blood) takes a fast path for documents of at
least 16 bytes with one to eight stripes per row and an LF after every
row. It validates 16 bytes at a time and compacts away the newlines to
build the joined barcode. Other layouts and invalid inputs go through the
original parser, which reports the first error in reading order.

- **Part 1.** Two different known colours at distance `d` rule out every
  period dividing `d`. Blood builds the seven divisor masks at compile
  time. OR the masks within each row and take the first clear bit.
- **Part 2.** Compare the first 80 stripes with 16 shifted copies at a
  time. Reject a period on any known mismatch. Check surviving periods in
  order, remembering the first known colour for each slot across repeats.
  Use the strided check for short periods and the last few candidates.

The [SIMD tests](day04/simd_tests.blood) include a prefix of 80 unknown
stripes that lets every candidate through the screen. See the [walkthrough
and measurements](SECOND_ADVENT.md#day-4--perilous-pier).

The [original parser](day04/solver.blood) and [barcode model](day04/barcode.blood)
reject empty documents, empty rows and bytes outside `roygbv?`. Each `Barcode` borrows a validated row.
For two or more rows, `first.concat(second, input.len())` reserves space for
the whole document. The resulting `Joined` owns its bytes and accepts only
validated barcodes through `append`. Its `view()` borrows the combined bytes
without checking the alphabet again. A one-row document needs no join.

The [reference solver](day04/solver.blood) checks one instruction slot at a time.
The tests compare every candidate period against a table of all slots.
The [benchmarks](day04/bench.blood) time both checks on the same inputs.
Compare the two 256-byte cases. Both need 256 instructions, but how soon
can each check rule out a shorter period?

The [comparison runner](day04/compare.blood) requires the real input. It
reads the file once and reports medians over 31 samples, plus heap allocations
and cumulative allocated bytes per iteration. Part 1 starts with line views
and Part 2 starts with a joined barcode. The original and optimized combined runs both include
parsing, validation and joining. Each measurement runs separately, so the individual
times needn't add up to the combined time.

Try comparing the two joins. Reserving space up front avoids growing the
buffer as lines arrive. The in-place experiment instead scans one line at a
time with `std.bytes.next_line` and moves each row over earlier line breaks
with `copy_within`. It overwrites its input, so its timing includes restoring
a preallocated buffer before each solve.

The [solver tests](day04/solver_tests.blood) put `@budget` on private helpers
so the production functions can still inline. `cost_of` allows no heap
allocations or buffer copies during validation and search. `compact_and_solve`
allows no heap allocations after the caller prepares its mutable buffer.
To see the guard fire, try switching `minimum_cost` from `Strided` to `Slots`
in a scratch copy and run `blood test day04 --release -k "checking every shorter"`.
The native test reports the allocation inside `Slots`. A successful run
only covers the paths the test exercised.

### Perilous Pier · Barcode repair

From `2026/`, run `blood run advent.day04.web.main --release` and open
[the repair desk](http://127.0.0.1:8040/). The server binds to loopback and
loads [the page](day04/web/index.html), [stylesheet](day04/web/desk.css)
and scripts once at startup. Restart it after editing them. Use Ctrl-C to
stop it. There's no frontend build step.

Try `o??v???y` and set the period to 4. Stripes 4 and 8 would share an
instruction, but one is violet and the other yellow. Jump back to the
shortest period to see them in separate columns. The browser checks
candidate periods locally. Blood finds the shortest program and fills
slots that have no known colour with red.

Try `r?????b`. For barcodes of up to eight stripes, the inspector shows
one button per period. Crossed-out periods still respond to clicks.
Choose **2** to see how red and blue disagree across two missing stripes
in their column. The distance of six rules out 1, 2, 3 and 6 together.
**Shortest** returns to 4.

Use **Auto-scan** to replay the search from period one. Point at a stripe
to trace all the positions that share its instruction. **Shuffle** generates
a program with a unique final colour and damages only the repeated tail,
just like our exact-cost generator. **Play strip** maps the six colours to
notes and plays repaired stripes more softly. The marks below the strip
show which positions were repaired.

The [desk](day04/web/desk.js) sends the shortest program's colours to the
[cargo ship](day04/web/harbor.js). Its deck shows up to twelve instructions.
The harbour pauses when the tab is hidden and starts still if the system
requests reduced motion.

The editor accepts up to 256 stripes. The JSON endpoint accepts one
nonempty barcode of `roygbv?` characters, with a 32 KiB request body limit.
Neither route reads the personal puzzle input.

```sh
curl --json '{"barcode":"?rv"}' http://127.0.0.1:8040/api/repair
# {"period":2,"program":"vr","repaired":"vrv"}

blood show --expanded advent.day04.web.Printer
blood test day04/web
```

Start with [the service](day04/web/api.blood). Find the generated
`Printer.Http.App` and `Printer.Http.Client.repair` in the expanded source.
The [server](day04/web/main.blood) wraps the generated app in `NoStore`.
The [API tests](day04/web/api_tests.blood) provide `http.Call.Loopback`
to send client requests directly to that app without a socket or worker pool.
Compare the `InvalidBarcode` failure in the service with the status carried
by `http.ClientError.Response` on the client.

#### Backpressure and shutdown

`GET /` and the three assets run on the reactor. The derived route for `POST /api/repair` uses
`body_plan: .Worker`. Once the request body is buffered, the reactor tries
to submit the request to the pool without waiting for a worker. The pool
runs up to four workers and admits 16 repairs in total. Queued work, running
work and replies awaiting collection all count toward that limit. A full
pool returns `503 Service Unavailable` with `Retry-After: 1`. The editor
enables a manual retry after the wait.

On SIGINT or SIGTERM, the server stops accepting connections and gives
accepted work up to five seconds to drain. The pool stays open during the
drain. After the reactor returns, `defer` closes the pool before joining its
task. The drain deadline limits how long the server waits to deliver replies.
An already running CPU loop can still delay the final join.

The [worker test](day04/web/worker_tests.blood) binds an ephemeral loopback
port and holds one worker with a `WaitFlag`. With a second repair queued,
it checks that the page still loads and a third repair gets a 503. It asks
the server to shut down before releasing the worker, then checks both
accepted replies. To rerun with fresh native execution, use
`BLOOD_NO_VERDICT_CACHE=1 blood test day04/web/worker_tests.blood --release`.

## Day 5 · Rhythmic Factory

```sh
blood run advent.day05.main --release
blood run advent.day05.compare.main --release
blood test day05 --release --skip-tag vm
blood test day05 --tag vm --seeds 1000
```

The CLI reads `inputs/day5.txt` when present. The example gives `4268` and
`35332647`. The [first search](day05/solver.blood) uses insertion order
to visit three layers. The [reference BFS](day05/part_two.blood) explores
the four-digit display until the queue is empty. The [reverse graph](day05/reverse.blood)
answers which starting values could reach a particular display.

### When can we skip the queue?

The [optimized CLI](day05/closure.blood) keeps Part 1 unchanged. For
Part 2 it tries to prove a whole initial range reachable from zero.
With a division button `/d`, each target `q` needs a smaller reachable
value that can produce a display between `d*q` and `d*q + d - 1`.
Multiplication and append produce arithmetic progressions, so the same
residues repeat. Check the early cases, one common period and the final
block, which may be cut short by the display limit.

After a successful proof, mark every valid product and append result.
Group displays by their first two digits. Apply independent substitutions
inside each group, then propagate to later groups by substitution and
octal conversion. If any assumption fails, use the reference BFS.

The [comparison runner](day05/compare.blood) requires the local input.
It checks all 10,000 membership bits against BFS when the proof applies,
then times each complete solve over 31 samples with parsing and both
answers checked. See the [chapter notes](SECOND_ADVENT.md#day-5--rhythmic-factory)
for the timings and a counterexample to circular reasoning.

### Testing a microwave

Run `blood test day05/conformance_tests.blood --release` to compare the
[model](day05/model_tests.blood) with the [interpreter](day05/solver.blood).
Both consume the same parsed buttons. The [reference transition](day05/conformance_tests.blood)
concatenates decimal strings for append and builds octal digits iteratively.
The interpreter uses precomputed decimal scales and recursive octal conversion.

`spec.explore` builds the reachable graph. For each legal edge, `try_conform`
resets the device, replays a shortest prefix to the source, applies the button
and checks the observed display against the model. The second test deliberately
rejects 9999 and checks the four-press witness. See the
[liveness tests](day05/liveness_tests.blood) for an infinite counterexample
represented by a finite prefix and a repeating cycle.

Run `blood test day05/refinement_tests.blood --release` to see why a single
shortest path per display can miss a hidden firmware bug. The
[three tests](day05/refinement_tests.blood) compare reset and replay,
snapshot exploration, and a model that counts the presses sent to the device.
The expected `Unknown` verdict in the second test records the exploration
limit in Blood 0.0.25.

### Midnight Diner

Both apps start with the public example. Select the last two digits of a target in
the atlas and change hundreds or thousands with the page controls. Try
**2026** for a seven-press route and **2091** for an unreachable display.
Play starts from zero or resumes a paused route. Manual entry interrupts
playback. Back replays a shorter prefix of the selected route.

Select **Try ÷5 proof** to switch to an original keypad. For targets
through 1999, each pair of presses appends 0 or 5 and divides by 5.
This doubles the previous display or doubles it and adds one. Try **1999**
and step back from the end to see the intermediate value 9995. These
recipes illustrate the proof and may take extra presses. Above 1999 the
atlas gives shortest routes again. Try **2007** and **2008** to find the
first gap. **Original keys** returns to the public example.

From `2026/` in the Nix environment, launch the native app with

```sh
blood run advent.day05.lab.main --release
```

Use Space for play/pause, Left and Right for Back and Step, Up and Down to
change pages, and Escape to quit. The layout needs at least 828 × 679 points.
To render a frame on macOS without opening a window, run
`blood run advent.day05.lab.main --release -- --headless-render /tmp/midnight.png --frames 3`.

Build and open the standalone browser version on macOS with

```sh
python3 day05/lab/build_web.py
open .blood/day05/midnight.html
```

The [builder](day05/lab/build_web.py) uses Python 3, Blood and the Nix shell's
Wasm linker. On first build it downloads and checks the SHA-256 of the
[blood-web](https://github.com/anomalyco/blood-web/tree/3f1b2592314d5529a44578bd515bc5dcc8f164f1)
DOM runtime, then caches it in `.blood/day05/`. Keep the runtime revision and
checksum in sync with the web dependency when upgrading. The resulting HTML
includes the runtime, CSS, artwork and WebAssembly and works offline.

Run `blood test day05/lab --release` for route replay, late timer handling,
native scene input, and web markup checks. To exercise both hosts manually,
play to 40, pause, go back to 81 and wait a second. The display should stay
at 81. Resume and check that it reaches 2026.

## Day 6 · Obscured Airfield

Run `blood run advent.day06.main --release` for the centre ID and the
target's `x,y` coordinates. Without `inputs/day6.txt` the [entry point](day06/main.blood)
uses the example's anchors and target 7, giving `6` and `12,22`.

The [original solver](day06/solver.blood) runs one BFS from all four
corners for Part 1. [Part 2](day06/part_two.blood) keeps the distances
from two adjacent corners separately. Only the three reference lights and
the target need local coordinates. For each of the [eight symmetries](day06/geometry.blood),
light 1 fixes the translation. Lights 2 and 3 must agree on a unique fit.

The [compact solver](day06/compact.blood) uses just the two adjacent
corners. On a 41×41 grid the centre has distance 40 from each, so Part 1
needs no separate search. The two distance arrays store distance plus
one. Zero means unvisited. Four `u16` neighbours fit in eight bytes and
the degree lives in a separate byte array. A light's label indexes both.

The shortcut handles labels 1–2047 and verifies a connected odd square,
unique positions and valid edges. Label zero, larger IDs, duplicate wires,
CRLF and failed checks go back to the original map and parser.
[Boundary tests](day06/compact_tests.blood) cover both paths.

Run `blood test day06` for the solver tests and
`blood test day06 --tag vm --seeds 1000` for the two properties.
An identity implementation passes the inverse round trip. The
[known images of an asymmetric point](day06/part_two_tests.blood) and
[shuffled grids](day06/solver_tests.blood) give independent expectations.

### Measuring both parts

Run `blood run advent.day06.compare.main --release` with your input saved.
The [benchmark](day06/bench.blood) reads the file once before timing.
It measures parsing and each part on the same parsed map. The final two
rows independently time both parts including parsing, checking the centre
ID and both coordinates on every iteration. Each row reports the median
of 31 samples and the allocation count per iteration. See the [chapter
notes](SECOND_ADVENT.md#day-6--obscured-airfield) for the comparison.

### Obscured Airfield · a Bloodshot film

From `2026/` on Apple Silicon with Xcode Command Line Tools, Git and
FFmpeg, render the public edition without downloading any puzzle input.

```sh
./day06/film/run.sh --public --lint --json
./day06/film/run.sh --public
open .blood/day06/airfield-public.mp4
```

The [demo](day06/demo.blood) generates its own labels, wires and anchors.
Look for DEMO in the top left throughout. The centre is light 25 and the
target lands on 24, 12. Put `--public` first for stills and previews too.
Use a fresh directory for public frames. The launcher refuses `--resume`
in public mode because Bloodshot's cache cannot tell the two grids apart.

Omit `--public` to render your own `inputs/day6.txt` to
`.blood/day06/airfield.mp4`. That film shows your answers. Keep it private.

The [launcher](day06/film/run.sh) stages a pinned [Bloodshot checkout](https://github.com/anomalyco/bloodshot/tree/96c4383426c12df3f2dc7ea21c915391206dfa78)
and its own Blood 0.0.23 toolchain in `.blood/day06/`. The solver stays
on 0.0.25. Edit the `.blood.in` sources here. The launcher places them in
the studio's film namespace alongside the original graph and geometry
functions. Both cuts animate the three-search explanation, which retains
the four-corner wave that the optimized CLI can skip. The personal input,
checkout and renders stay outside Git.

Pass `--preview` for the native scrubber. For a still, try
`./day06/film/run.sh --public --still ../turn.png --at f972`. Film paths resolve
from the Bloodshot checkout, so this writes `.blood/day06/turn.png`.

- [Scene](day06/film/main.blood.in) solves the graph once. The [spring
  simulation](day06/film/springs.blood.in) samples wire tension and damped
  attraction to the solved positions at 120 Hz. It stores the first 6.5
  seconds of poses. The springs animate a known solution.
- [Painter](day06/film/view.blood.in) samples those poses at the requested
  time, including fractional frames for motion blur. Two triangles per
  lamp and batches of 256 wire strokes fit Bloodshot's frame budgets.
  The corner waves use Manhattan distances on the reconstructed grid.
- [Titles and sights](day06/film/titles.blood.in), the [control tower](day06/film/tower.blood.in)
  and [synthesized score](day06/film/sound.blood.in) share the 22-second
  timeline. The CLI and film host follow Bloodshot's
  [Copper Relay](https://github.com/anomalyco/bloodshot/blob/96c4383426c12df3f2dc7ea21c915391206dfa78/src/examples/flagship/copper_relay.blood)
  example ([MIT license](day06/film/LICENSE.bloodshot)).

### False sharing

Run the [counter experiment](day06/sharing/main.blood) on a native machine
with at least two workers. From the 2026 directory, save the samples with

```sh
mkdir -p .blood/day06
blood run advent.day06.sharing.main --release > .blood/day06/counters.csv
```

Each row times a fork, 500,000 increments per worker and a join. The local
case adds the two results. The padded case puts each relaxed atomic in a
`std.sync.CachePadded`. Numeric labels give byte offsets into the same
256-byte-aligned array. Compare `0-0` (one shared atomic) with `0-8` (two
adjacent atomics). Follow `0-8`, `0-16`, … to vary the distance, then
`0-8`, `8-16`, … to slide an adjacent pair across boundaries.

The runner checks every count, discards one warm-up round and shuffles
the cases in each of 11 measured rounds. Compare median elapsed times
per case. The OS schedules the workers, so placement can vary.

## Day 7 · Lava Flows

Run `blood run advent.day07.main --release` for both answers. Until
`./get_input 7` saves your input, the [entry point](day07/main.blood)
prints only Part 1 because the example has no `X`.

The [combined solver](day07/packed.blood) reads the instructions once.
For Part 1 it remembers the last row defining each name. For Part 2 it
keeps every row, with up to three coefficients per equation. Six ASCII
capitals fit into 48 bits, leaving 16 bits for a column ID in the same
word. The 4,096-slot table accepts up to 2,048 names, including the two
reserved targets. Longer names, repeated terms within one row, literals
over nine digits, CRLF and unsupported graphs use the original solvers.
The CLI still prints Part 1 when only Part 2 fails.

In the original solver, [Part 1](day07/solver.blood) follows only
the dependencies of `SHOVEL`, caching resolved locations and reporting a
cycle if it reaches a location still being evaluated.

[Part 2](day07/part_two.blood) keeps each line as a separate equation.
The last variable column belongs to `X`, followed by the two coordinates.
After [forward elimination](day07/elimination.blood), a pivot there fixes
both coordinates, even when other variables are free. Check the remaining
rows for contradictions before reading the answer.

Bareiss elimination overflowed an intermediate `i64` product on our input.
The solver instead cancels the GCD of the pivot and target coefficients
before multiplying rows. This also lets it skip rows with a zero target
coefficient. Arithmetic is still checked and can overflow on other inputs.

Run `blood test day07` for the examples and the evaluation counts. For a
longer run, `blood test day07 --tag vm --seeds 1000` checks [generated
instructions](day07/generator_tests.blood) built backwards from a known answer,
[shuffled equations](day07/part_two_tests.blood) with a free variable and
[cycle extraction](day07/caldera/trace_tests.blood) after shuffling the demo.

With your input saved, run `blood run advent.day07.compare.main --release`.
The [benchmark](day07/bench.blood) reads the file once outside the timer.
The first two timing rows compare both parts together, including parsing
and checking all four coordinates. The [chapter notes](SECOND_ADVENT.md#day-7--lava-flows)
record the result on our input. The remaining rows time the original
Part 1 parser and evaluator separately and together, then compare dense
elimination with the sparse certificate for Part 2. Each row reports the median over 31 samples, heap
allocations per iteration and total bytes allocated per iteration.

On the M5 Max with Blood 0.0.25, the median of five release runs on our
input gave the following results. File I/O and visualization are excluded.
Each row is measured independently.

| Work per iteration | Median | Heap allocations | Bytes allocated |
| --- | ---: | ---: | ---: |
| Part 1 · Parse | 27.86 µs | 40 | 91,704 |
| Part 1 · Evaluate | 2.82 µs | 20 | 33,272 |
| Part 1 · Parse and evaluate | 30.61 µs | 60 | 124,976 |
| Part 2 · Build and eliminate | 1,034.79 µs | 71 | 5,792,452 |
| Part 2 · Build, BFS and verify | 43.77 µs | 64 | 162,380 |

The sparse path took about 1/24 of the time and allocated about 1/36 of
the bytes. Counting allocations alone would have hidden most of the
difference. The dense matrix reserves space for every coefficient, while
each sparse row needs room for at most three terms.

### Certifying X with BFS

The benchmark also tries a [sparse equation graph](day07/equation_graph.blood).
Each equation gets a weight. If a name other than `X` occurs in only one
remaining equation, its coefficient can cancel only if that equation has
weight zero. Removing those equations repeatedly leaves one occurrence of
`X` and two occurrences of every other name in its component on our input.

The [BFS](day07/certificate.blood) starts by giving `X` a coefficient of one.
Along an edge with coefficients `a` and `b`, the next weight must be
`-w*a/b`. These weights are signed powers of two. Subtracting the smallest
exponent from every exponent makes all weights integral. The verifier adds
the weighted original equations, checks that only `X` survives with the
expected scale, then divides the two coordinates exactly.

This proves the value of `X` in every solution. To show that a solution
exists, [count the equations](day07/certificate.blood) reached by BFS or
removed by pruning. On our input all 791 are accounted for.

Assign arbitrary rational values to the 96 edges outside the tree, one
coordinate at a time. Work from the leaves up. Each non-root row has a
distinct parent edge whose coefficient is nonzero. Solve its value and
move up a level. At the root only `X` remains. Restore the pruned equations
in reverse order, using the private variable each had when removed.
This gives a pivot for each row and proves consistency without computing
any of the free values. The solver checks that `X` itself is integral.

If any row is left out, the CLI falls back to elimination. For example,
`X = 7` still has a certificate alongside `A = 1` and `A = 2`.
The [regression tests](day07/packed_tests.blood) require the solver to
report a contradiction. Caldera also checks disconnected rows by elimination
before displaying an answer and declines the recording if that check fails.

### Caldera · An equation graph on the GPU

For the shareable offline page, run these commands from `2026/`.

```sh
blood run advent.day07.caldera.export.main --release -- --public
open .blood/day07/caldera-public.html
```

The [generated graph](day07/caldera/showcase.blood) has 527 equations and
96 independent loops, plus a separate eight-row example in the selector.
Neither recording uses personal data. Try **Cycles** and drag **Circulation**.
The edge changes respond while `X` stays at (7, 12) on the larger graph.
Open **How do we know a solution exists?** to see the row count for either
example. **Replay** starts with the purple outer ring of 96 removable rows.

For the native application or a personal page, use the original commands.

```sh
blood run advent.day07.caldera.main --release
blood run advent.day07.caldera.export.main --release
open .blood/day07/caldera.html
```

Both use the [eight-line demo](day07/caldera/source.blood) if there is no
local input. The [exporter](day07/caldera/export/main.blood) invokes
`blood build` using the Nix shell's Wasm linker and bundles the result into
the HTML. Both browser renderers require WebAssembly. The web page embeds
the verified recording and the answer, so keep a personal export private.
It works offline and includes a demo switch.
The recording contains no original location names or input lines.

- **Replay** walks through pruning, BFS and cancellation. Pause with Space,
  scrub the timeline or step with the arrow keys. The outer ring shows the
  rows waiting to be pruned, in a separate area from the surviving graph.
- **Cycles** highlights a loop in amber. Orange edges lie on cycles and
  teal edges are bridges. On the web, zoom with the wheel, drag to pan,
  click a loop, then move **Circulation** to change one coordinate along it.
  Each displayed edge change is the circulation divided by the signed,
  weighted coefficient at its outgoing end.
- **Mesh** in the web version shows the triangles behind the marks. Try it
  with the demo first. The footer identifies the active rendering backend.

#### Why there are 96 free directions

Work on one coordinate. Subtract any two solutions. The right-hand sides
vanish, and the certificate proves that the change in X is zero. Multiply
each row by its nonzero certificate weight. A shared variable now has
coefficients `c` and `-c` at its two endpoints. Give its edge the signed
flow `c * change`. At each vertex the flows sum to zero. Since every
`c` is nonzero, converting between changes and flows is reversible.

The BFS tree connects 594 equations with 593 edges. Each of the remaining
689 − 593 = **96** edges closes a loop along the unique tree path between
its endpoints. A circulation around that loop satisfies every equation.
Each loop has one non-tree edge that no other basis loop uses, so the
directions are independent. They also span every possible change. Subtract
one such circulation per non-tree edge to leave a flow on a tree. Its
leaves force their sole edges to zero. Repeat until nothing remains.
This also explains why no bridge can change.

On our input the 197 pruning steps each removed one row with one private
variable, which can be reconstructed in reverse order. No freedom was lost.
The earlier substitution-first graph has 540 − 445 + 1 = 96 too. Parallel
edges matter. There are 68 two-edge loops and 28 four-edge loops in this
particular basis. Each coordinate has its own copy of the 96 parameters.

#### From equations to pixels

[Blood records solver events](day07/trace.blood), reconstructs the tree
paths and [positions the vertices](day07/layout.blood) once. The layout
uses pairwise repulsion, quadratic in the number of active vertices per
iteration, outside the linear solver benchmark. Positions are diagram
coordinates. They have no relationship to the locations in the puzzle.

The [shared scene](day07/caldera/scene.blood) projects nodes, bends parallel
edges apart, selects the current step and emits marks in drawing order.
For example, one straight edge emits a single `Wire`. Each backend decides
how to turn that mark into pixels.

1. [Native](day07/caldera/mesh.blood) builds two triangles around the
   segment using its perpendicular. `v.tris` passes a slice of 64-byte
   `ui.engine.TriInst` records to Blood's UI renderer. The byte counter
   excludes UI, font textures and any further copies the backend makes.
2. [Web](day07/caldera/wasm.blood) decodes the recording once per source
   switch. [Blood](day07/caldera/gpu.blood) packs the endpoints, RGBA and
   radius into nine floats per instance, adding translucent marks for glow.
   It encodes a `web.GpuBuf` batch with one instanced draw for the graph.
   The [vertex shader](day07/caldera/shaders.blood) expands each mark to a
   quad. The fragment shader computes distance to the segment for rounded
   ends and antialiasing. A dot is a segment of length zero.

[JavaScript](day07/caldera/renderer.js) passes the batch to blood-web's
WebGL 2 runtime. Without WebGL 2, Canvas 2D reads the same instance records
directly. The browser still handles playback timing, controls and the
magnified inset. [Picking](day07/caldera/picking.blood) uses the actual
segments emitted by Blood, so each side of a bent pair can be selected.

Keep [the vendored runtime](day07/caldera/vendor/blood-gpu.min.js) and its
[license](day07/caldera/vendor/LICENSE.blood-web) in sync with the web
dependency. The [upstream file](https://github.com/anomalyco/blood-web/blob/3f1b2592314d5529a44578bd515bc5dcc8f164f1/js/blood-gpu.min.js)
has SHA-256 `b748dca7bf14ebfdc94b0f1a5dcd48620bf8e5bafc77f46ccae50b85e45f8a29`.

Run `blood test day07/caldera` for the recording, native controls, picking
and the instance bytes sent to each browser renderer. To exercise both
ends of the browser bridge, switch to the demo, select Cancel, zoom in,
click each side of a parallel pair and toggle Mesh. The footer identifies
the active renderer. Repeat with WebGL disabled to exercise Canvas 2D.

On macOS, render a Metal frame without opening a window with
`blood run advent.day07.caldera.main --release -- --headless-render /tmp/caldera.png --frames 3`.

## Day 8 · Word Pass

At step `n`, take `n` letters starting at position `n` (one-based),
reverse them and append the result. Part 1 asks for a password at a
given position. Part 2 moves that position forward by 100 trillion.

```sh
blood run advent.day08.main --release
blood run advent.day08.trace.main --release
blood test day08 --skip-tag vm --engine native --release
blood test day08 --tag vm --engine vm --seeds 1000
BLOOD_THREADS=1 blood run advent.day08.compare.main --release
```

The CLI uses the example until you download the input. The comparison
requires the real input. The [parser](day08/request.blood) borrows the
ASCII seed and checks the half-open range. Only its namespace can
construct or change a `Request`.

**Start with one letter.** The [original Part 1](day08/solver.blood)
builds the prefix through the password's end. The [original Part 2](day08/part_two.blood)
traces one letter at a time. Number appended letters from one. Before
letter `d`, there are `(isqrt(8 * (d - 1) + 1) - 1) / 2` complete steps.
Add one to get step `n`. Its last letter came from position `n`.

**Now follow a group.** The [CLI solver](day08/runs.blood) traces both
passwords in runs. With seed `abcde`, positions 13–15 came from 6, 5, 4.
Positions 16–17 came from 9, 8. Each group reverses direction and can
split again. Check the far end up front because a group can start within
the supported range and finish outside it. Appended positions above
`2^61` return `std.Overflow`. The originals remain available as `reference`.

The [benchmark](day08/bench.blood) checks both passwords, reports grouped
and individual lookup counts, then times the original stages separately.
Both combined timings include parsing and exclude file I/O. These are
medians of six alternating 31-sample release runs per version on one
M5 Max thread with Blood 0.0.25.

| Both parts | Median | Heap allocations |
| --- | ---: | ---: |
| Prefix and single-letter lookups | 873.79 ns | 1 |
| Reversed runs | 268.30 ns | 0 |

Part 1 replaces a 1,359-byte prefix with 12 grouped lookups. Part 2
needs 16 lookups instead of 91. The two 16-letter strings fit inline
on this build. Longer passwords may allocate. See the [field notes](LEARNING.md#day-8--word-pass)
for the jump count and [mutation experiments](day08/MUTATIONS.md) for
the backwards split that failed on the first generated case.

### Follow the fold

Open `.blood/day08/word-pass.html` after running the trace command.
[Blood records](day08/trace/main.blood) the first split and both public
example passwords. Choose a letter in the [standalone page](day08/trace/index.html)
to follow its group down to the seed. Try the first and second letters
of `aedeb`. They start together but only one of them needs a second jump.
The page reads no input files and works offline.

## Day 9 · Peaceful Parlor

The [Day 9 retrospective](LEARNING.md#day-9--peaceful-parlor) follows a
deduction across the board, a rotation through the GPU and a proof that
each generated puzzle has a unique solution.

`blood run advent.day09.main --release` prints both scores, using
the example until you download the input. Each circuit tile has exactly
two contacts. Part 1 prices the traces forced by local clues. Part 2
prices the finished circuit, which must form one loop through all
non-obstruction tiles.

The [packed solver](day09/packed.blood) stores required and blocked
directions in the two halves of one byte. Two 16-entry tables derived
from [the original rule](day09/trace.blood) let a pair of SIMD swizzles
deduce 16 tiles at once. Four alternating sweeps left 3,435 of the
13,255 original gaps. A worklist finishes local deductions, leaving
1,989 gaps. Four is a tuning choice. The worklist runs to a fixed point.

[Part 2](day09/endpoints.blood) pairs the open ends of each path and
counts an isolated tile twice. Joining B to C in A…B and C…D means
writing `mate[A] = D` and `mate[D] = A`. Only open ends need valid
entries. When more than one path remains, an adjacent mate is a blocked
direction. The first scoring pass builds the pairs. Later repairs add
only the new tile costs.

The packed path accepts up to 60,000 input bytes, 990 columns and 200,000
padded cells. Outside those limits, on a closed or stalled board, or if
any check fails, the CLI reruns the [stack solver](day09/solver.blood)
and [Union-Find](day09/part_two.blood). That preserves validation,
error positions and `Unresolved` counts.

```sh
blood test day09 --skip-tag vm --engine native --release
blood test day09 --tag vm --engine vm --seeds 1000
BLOOD_THREADS=1 blood run advent.day09.compare.main --release
```

The [comparison](day09/bench.blood) requires the real input. It checks
both scores and labels fallback runs. The figures below include parsing
and exclude file I/O. We alternated six 31-sample release runs per version
on one M5 Max thread with Blood 0.0.25 and took the median of each set
of run medians.

| Both parts | Median | Allocations | Heap bytes |
| --- | ---: | ---: | ---: |
| Stack and Union-Find | 637.09 µs | 26 | 509,892 |
| SIMD sweeps and endpoint pairs | 101.57 µs | 5 | 214,624 |

The benchmark also compares the original sweeps, queue, growing stack
and preallocated stack on identical boards. The [distant endpoint test](day09/part_two_tests.blood)
shows how a join forces a repair five steps away. [Packed tests](day09/packed_tests.blood)
require actual packed results on shifted, reflected examples and check
both directions of each new endpoint link.

### Continuity

**Browser.** Run `blood run advent.day09.continuity.web.main --release`
and open `.blood/day09/continuity.html` directly. The [exporter](day09/continuity/web/main.blood)
embeds the Wasm module in a standalone page. No server, puzzle input,
external assets or GPU API required. Tap a tile to turn it, select either
direction below the board, or use Tab and the left and right arrow keys.
Reset restores the scramble. Next generates another puzzle.

[Blood](day09/continuity/web/wasm.blood) packs the 15 four-bit contact
masks into one 60-bit board carried in a JavaScript `BigInt`. The native
and browser games share the generator, turn rules and power trace. The
[SVG panel](day09/continuity/web/index.html) marks moving tiles as
disconnected until they settle. Reduced motion makes turns immediate.

**Native.** Run `./day09/continuity/run.sh` from the 2026 shell. The first run downloads
[bgpu 0.1.5](https://github.com/Joseluk/bgpu/tree/320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd)
and builds a separate Blood workspace under `.blood/day09`. Tested on
macOS with Metal and Blood 0.0.25.

Route power from IN to OUT through all 15 tiles. Mint shows the path
reachable from IN, and LINKED means every switch is part of that path.
Hover or Tab to select. Click, Space or Right turns clockwise. Right-click
or Left turns counterclockwise. N generates the next board, R restores
the current scramble and clears the turn count, and Escape closes the
window. Run `./day09/continuity/run.sh --solo` for the original single elbow.

- [Switch](day09/continuity/game.blood) keeps a contact mask separate from
  the visible angle. A turn takes 220 ms. An interrupted turn starts at
  the current angle. Only settled switches conduct.
- [Panel](day09/continuity/panel.blood) converts cursor positions to grid
  indices and follows the wire from IN. Each trace has two contacts, so
  XOR with the incoming direction gives the outgoing direction.
- [Native host](day09/continuity/native.blood.in) issues two draws in one
  render pass. A fullscreen triangle draws the panel and labels. One
  instanced triangle strip draws all the tiles with four vertices each.
  The 40-byte frame uniform includes time, selection, turns, par and a bit
  mask of powered tiles. Each rotation writes one 16-byte storage record at
  `index * 16` with the starting angle, target angle (both in quarter turns),
  start time and shape flag. Loading a level populates the whole buffer.
- [Circuit shader](day09/continuity/circuit.wgsl) uses the instance index
  to look up a tile. The vertex shader eases its angle and rotates the
  local coordinates. The rasterizer interpolates those coordinates across
  each triangle. The fragment shader then computes distances and lighting.
  Interpolating distances directly would distort the bend.
  [Silkscreen](day09/continuity/silk.wgsl) supplies the lettering.
  bgpu translates WGSL for Metal. Restart after editing WGSL.

The launcher stages the native files in bgpu's workspace so the ordinary
Advent tests need no GPU driver. Run `blood test day09/continuity` for the
game state and picking tests. For the generated checks use
`blood test day09/continuity --engine vm --tag vm --seeds 1000`.

Run `./day09/continuity/run.sh --smoke` to open a temporary window, exercise
the mouse and keyboard mappings with synthetic events, resize and present.
Run `./day09/continuity/run.sh --capture` to [check GPU pixels](day09/continuity/capture.blood.in)
for all four solo orientations, the initial board, a turn sampled halfway
through at 110 ms and the completed board. The 1536 × 1024 RGBA8 captures
are saved in `.blood/day09` as `turn-{0,1,2,3}.rgba`, `grid.rgba`,
`linked.rgba` and `next.rgba`. The last capture checks that resetting a
generated board restores the same pixels at a fixed time.
Set `MTL_DEBUG_LAYER=1` for Metal validation.

#### Generating routes

The first board is handcrafted. Each press of N advances a deterministic
sequence of 5 × 3 puzzles. The [generator](day09/continuity/generator.blood)
uses randomized depth-first search to visit every tile exactly once from
IN to OUT. It checks the remaining degrees after each step. The head and
OUT need one neighbour each. Every interior tile needs two. Count the
head as available because the next tile can still enter from it.
Four shifted masks check the whole board in parallel using one bit per
cell in a `u64`. This limits the search to 64 cells. At least one dimension
must be odd for opposite corners to admit a path.

There are only eight such routes on this board, so routes can repeat.
The scramble rotates distinct tiles by one quarter turn each. Par cycles
from 6 to 15 and counts the fewest turns needed to solve the puzzle.
It doesn't predict how hard the solution is to see. The [tests](day09/continuity/generator_tests.blood)
reconstruct the unique solution from shapes alone. In row-major order,
the north and west contacts force the orientation of each straight or
elbow, up to a half turn for straights.

Run `blood run advent.day09.continuity.compare.main --release` to
[compare the searches](day09/continuity/route_bench.blood). Each seed
shuffles the neighbour order once per cell before recursion. The five
searches must return the same route. BFS checks connectivity among
unvisited cells, excluding the head because it cannot be revisited.
The combined version checks degree first. Forced moves look one step
ahead by computing degrees without the head. If an interior tile has only
one neighbour left, it must be the next tile. Two such tiles conflict.
Times include shuffling and exclude
scrambling and rendering. Each sample generates 128 routes (seeds 0–127).
Reported times are the median of five 31-sample release medians divided by
128, on the M5 Max with Blood 0.0.25.

| Board | Plain DFS | BFS | Degree | Degree then BFS | Forced moves |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 × 15 | 161.1 ns | 209.7 ns | 166.9 ns | 213.8 ns | 173.1 ns |
| 3 × 3 | 156.7 ns | 159.0 ns | 138.6 ns | 148.9 ns | 137.1 ns |
| 5 × 3 | 404.0 ns | 273.3 ns | 196.8 ns | 220.8 ns | 198.1 ns |
| 5 × 4 | 2,145.2 ns | 555.3 ns | 248.5 ns | 287.6 ns | 247.5 ns |
| 5 × 5 | 19,647.1 ns | 1,536.4 ns | 314.7 ns | 359.0 ns | 310.7 ns |
| 6 × 5 | 169,016.3 ns | 9,252.8 ns | 409.9 ns | 443.7 ns | 402.1 ns |

On 5 × 3, adding BFS to degree pruning saved 182 recursive calls across
128 seeds but took 1,860 floods. Forced moves reduced the 2,463 calls
to 2,063 without improving elapsed time. The game keeps degree pruning.

## Day 10 · Icy Expanse

The [Day 10 retrospective](LEARNING.md#day-10--icy-expanse) follows one
broadcast from a shortest path search to a 3D replay. In Part 1 each
robot gets its own commands. Sum shortest distances within each region
and multiply the totals. In Part 2 every robot in a region hears the same
command. A wall makes a robot wait. A robot can leave its shelter again.
Multiply the shortest broadcasts that bring everyone home together.

```sh
blood run advent.day10.main --release
blood test day10 --skip-tag vm --engine native --release
blood test day10 --tag vm --engine vm --seeds 1000
BLOOD_THREADS=1 blood run advent.day10.compare.main --release
```

The [CLI](day10/main.blood) uses the example (48,384 and 11,424) until
you run `./get_input 10`. The [comparison](day10/bench.blood) requires
the real input and labels any fallback. It also runs the original storage
and search experiments below.

### One tree, one route home

All 26 reachable mazes in our input are trees. The [combined solver](day10/trees.blood)
checks that property and uses each robot's route for both parts. Any
successful broadcast must contain every route in order. The extra commands
can send a robot off course, so a shortest common supersequence gives a
lower bound. A* checks what the commands actually do.

| Region | Robots | Tiles per robot | Independent sum | Broadcast | Search |
| --- | ---: | ---: | ---: | ---: | --- |
| 1 | 4 | 31 | 64 | 30 | Pairwise route bounds |
| 2 | 12 | 17 | 108 | 25 | Two anchors |
| 3 | 5 | 31 | 76 | 32 | Pairwise route bounds |
| 4 | 3 | 127 | 120 | 70 | Packed triples |
| 5 | 2 | 1,151 | 648 | 454 | Bit-parallel LCS |

- [Two robots](day10/tree_pair.blood). The routes have 320 and 328
  commands. Their longest common subsequence has length 204. At least
  `320 + 328 - 204 = 444` commands are needed. Reversing the routes
  turns remaining suffixes into prefixes. One bit records each column
  where the LCS length increases. At a branch use its junction's remaining
  route and also bound the answer by each robot's actual distance home.
- [Three to five](day10/tree_group.blood). Root each tree at the shelter.
  Dynamic programming over parent pairs gives the shortest common
  supersequence length from every pair of positions. A matching first
  command advances both routes. Otherwise take the cheaper of consuming
  either first command. Three seven-bit positions and an eight-bit bound
  fit in one `u32` queue entry in Region 4.
- [Twelve](day10/anchors.blood). Choose the two longest routes and keep
  their 21 distinct pairs. For a fixed position of the first robot,
  one `u64` holds the second robot's positions reachable in reverse
  within the current budget. Shifts handle movement and masks keep
  blocked robots in place. Reject projections that overlap or spill
  out of the word. Distances saturate at 32. This search uses 32
  priority buckets and checks the goal for all twelve robots.

In the first two strategies a command changes the bound by at most one
in either direction. The next priority can only be `f`, `f+1` or `f+2`.
Three rotating vectors suffice. Close states when removing them. Cycles,
unsupported layouts and search limits return control to the original
solvers. The [tests](day10/trees_tests.blood) include a solvable 33-command
region beyond the anchor cutoff and a scalar check of LCS across words.

| Both parts | Median | Allocations | Heap bytes |
| --- | ---: | ---: | ---: |
| Independent BFS and general broadcast search | 10,549.54 µs | 1,355 | 2,897,589 |
| Combined tree searches | 470.17 µs | 474 | 1,613,184 |

Medians of six alternating 31-sample release runs per version on one
M5 Max thread with Blood 0.0.25. Parsing and both answer checks included,
file I/O excluded. All five regions finished on the tree path.

### Original Part 1 · BFS

In the [reference](day10/solver.blood), each robot can reach
exactly one shelter and no other robot on the real input. BFS continues
past the first shelter to check this assumption. A shared maze or an
unpaired robot or shelter raises `NotIsolated`.

Each region gets one `provide { std.mem.Arena }` block. Its padded grid
and queue are temporary slices. Marking a tile on discovery guarantees
that the queue fits even without wrapping. A snapshot of its tail marks
the end of each BFS layer.

The [property test](day10/solver_tests.blood) puts a single gap in a
vertical wall. Crossing costs the horizontal distance plus twice the gap
depth. Using the live tail as the layer boundary made every distance one.
Blood shrank the failure from a 10 × 5 maze to `@.S`.

### How often should we reset the arena?

Run `blood run advent.day10.compare.main --release` for the
[storage comparison](day10/bench.blood). Every variant splits the same
input into borrowed lines, checks the same mazes and runs the same BFS.
Every timed answer must match Part 1. These are medians of seven runs
of 31 samples on the M5 Max with Blood 0.0.25, excluding file I/O.

| Storage for grid and queue | Time | Heap allocations | Cumulative heap bytes |
| --- | ---: | ---: | ---: |
| Fresh vectors per region | 20.576 µs | 11 | 63,279 |
| Size and allocate one pair per solve | 21.072 µs | 3 | 44,633 |
| Arena per region | 20.675 µs | 1 | 1,544 |
| Arena per solve | 20.566 µs | 1 | 1,544 |
| Reuse a pair prepared before timing | 19.919 µs | 1 | 1,544 |

The prepared pair skips the sizing pass and both vector allocations.
All five ranges overlap. The line views alone cost one allocation of
1,544 bytes. The warmed arena adds no counted heap allocations here.

Blood's runtime lazily acquires a backing block for the thread. The
generated IR sets its capacity to 1 MiB. Each `provide` saves the cursor
and restores it on exit. With the 8-byte alignment in this build, the
grid and queue together advance the cursor by at most 43,080 bytes per
region. Keeping all five pairs until the end takes 61,688 bytes. These
are calculated offsets within the block, separate from resident memory
and the heap counters above. We kept the shorter lifetime.

The outer arena also explains the `@inline` on
[region_product](day10/solver.blood). Its callback type lists failures
but has no `needs` clause. Blood can expand the block where the arena
is available. Removing the annotation makes the outer version fail
with `service_wiring`.

### Broadcast mode · Pair distances

The [broadcast model](day10/broadcast.blood) numbers each robot's tiles
from zero at its start. A move into a wall leaves the robot in place.
For a given command there are at most two ways to arrive at a tile.
A robot steps in from behind, or it was already there and stayed put.
Both can be true, and sometimes neither is.

Reverse BFS from a pair of shelters gives the exact remaining distance
for each pair of positions. The table reserves `u32.MAX` for unreachable
pairs. The maximum over all pairs is a lower bound for the whole group
because any successful broadcast also solves each pair.

The [forward BFS tests](day10/broadcast_tests.blood) use raw coordinates
on eight tiny rooms, checking all 512 ordered triples. One triple takes
four broadcasts even though three suffice for each pair. Another has
no solution even though every pair can finish.

### Broadcast mode · A* and stale entries

[Part 2](day10/astar.blood) packs the positions into a single `u64`.
Each robot gets the bit width of its largest local ID. Packing fails with
`std.Overflow` if the group needs more than 64 bits. An impossible group
returns `NoBroadcast`. The example gives 21 × 16 × 34 = 11,424.

For a state reached in `g` broadcasts, A* prioritizes the smallest
`f = g + h`, where `h` is the largest pair distance. One command can
reduce any pair distance by at most one, so the maximum is consistent.
The first expansion of a state gives its minimum cost. Its first insertion
can be premature. The [regression maze](day10/broadcast_tests.blood)
takes 13 broadcasts, but closing states on insertion gives 15.

Blood's `std.BinaryHeap` is a four-way max-heap. Derived `Ord` compares
`Entry` fields in declaration order. `std.Reverse` puts smaller totals
first, then the priority field breaks ties. When a path improves, push
another entry and skip the old one on pop if its cost disagrees with
the best-cost map. Both tie-breakers match forward BFS on 512 triples.

Run `blood run advent.day10.compare.main --release` for both parts'
benchmarks. The [A* comparison](day10/bench.blood) shares prepared pair
tables between the two searches and checks every timed answer. Medians
of five 31-sample release runs on the M5 Max, Blood 0.0.25. Expansions
exclude stale entries and the goal.

| Region | Larger g expansions | Smaller g expansions | Larger g time | Smaller g time |
| --- | ---: | ---: | ---: | ---: |
| 1 | 206 | 369 | 12.36 µs | 20.32 µs |
| 2 | 664 | 911 | 120.82 µs | 165.21 µs |
| 3 | 147 | 257 | 9.29 µs | 16.55 µs |
| 4 | 1,592 | 2,789 | 79.43 µs | 128.92 µs |

Larger `g` wins all four searches. The fifth region has two robots, so
its pair distance is already exact. In the original implementation,
building that table and reading the initial bound took 27.52 ms out
of 29.00 ms for Part 2. That prompted a separate experiment.

### Two robots · Bidirectional BFS

For two robots, the [general solver](day10/astar.blood) uses
[bidirectional BFS](day10/pair_search.blood). We only need one distance.
Each joint state gets one byte indicating unseen, reached from the start,
or reached from the goal. The smaller frontier grows one layer at a time.
A forward step uses the robots' move tables. A backward step enumerates
the actual predecessors, including robots that stayed put.

If the two visited sets are disjoint after depths 7 and 5, a path of
length 12 or less is impossible. Splitting it after at most 7 steps would
put a vertex in both sets. The first crossing in the next layer therefore
proves the answer is 13. Switching sides partway through a layer breaks
that argument. The [tiny maze tests](day10/broadcast_tests.blood) include
a four-step solution where switching after each pop can give five.

There are at most eight incoming moves for a joint state. For one robot,
each of the four sides of its tile contributes exactly one incoming edge.
An open side gives an arrival from a neighbour. A wall gives a blocked
move from the tile itself. Each edge can pair with at most two edges of
the other robot bearing the same command. At two matching corners, two
commands give the same self-loop, leaving seven distinct predecessors.

Run `blood run advent.day10.compare.main --release` to reproduce the
comparison. The searches start with the same robot move tables and
include their own setup. Times are medians of five 31-sample release
runs on the M5 Max, Blood 0.0.25.

| Region 5 strategy | States expanded | Time |
| --- | ---: | ---: |
| Full reverse table | 1,324,801 | 28.12 ms |
| Reverse BFS with early exit | 1,271,181 | 21.95 ms |
| Forward BFS with early exit | 898,215 | 11.70 ms |
| A* using the maximum individual distance | 149,231 | 15.97 ms |
| Bidirectional BFS | 529,982 | 7.66 ms |

All returned 454. Bidirectional BFS advanced 285 layers from the start
and 169 from the shelters. In this same run, Part 2 including parsing
and excluding file I/O went from 32.51 ms to 10.55 ms. The tests compare
all five strategies against an independent forward BFS on all 1,936
ordered pairs of connected 2 × 2 rooms with distinct starts and goals.

### Two bits or one byte per state?

The [Labels trait](day10/pair_search.blood) lets the same BFS use either
layout. A claim returns the previous label and writes only to an unseen
state. Four two-bit labels share a byte. For state `id`, the byte index
is `id >> 2` and the shift is `2 * (id & 3)`. The zero check lets us
set the new bits with OR without disturbing the other three labels.

Run `blood run advent.day10.compare.main --release` to compare the layouts.
In a separate experiment we alternated their order for eight paired runs
of 31 samples each on the M5 Max with Blood 0.0.25. Both searches took
454 steps and expanded 529,982 states.

| Layout | Label storage | Region 5 median |
| --- | ---: | ---: |
| One byte | 1,324,801 bytes | 7.512 ms |
| Two bits | 331,201 bytes | 7.956 ms |

The byte version won all eight pairs and remains the BFS default. Both arrays
exceed the reported 64 or 128 KiB L1 data caches and fit within the shared
8 or 16 MiB L2 capacity. A 128-byte line holds 128 or 512 labels, but that
density helps only when nearby states are accessed.

Replaying the 2,119,954 neighbour probes with a line-aligned array,
we counted distinct label lines separately in each layer. Summing those
counts gave 205,889 for bytes and 162,079 for packed labels. That models
the access pattern, excluding initialization. Hardware misses depend on
reuse, eviction, alignment and the other data competing for space.
The packed ARM64 code also needs shifts and masking to extract a label.

### Polar Relay

[Polar Relay](day10/relay/run.sh) replays an optimal Part 2 broadcast in a
native 3D window. Run from `2026` in the Blood development shell. The launcher
stages the pinned [bgpu 0.1.5](https://github.com/Joseluk/bgpu/tree/320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd)
workspace under `.blood/day10/relay`. Tested on macOS with Metal.

```sh
day10/relay/run.sh            # Use inputs/day10.txt when present
day10/relay/run.sh --sample   # Always use the three example regions
day10/relay/run.sh --smoke    # Present, resize and exercise the input handlers
day10/relay/run.sh --capture  # Render all regions offscreen and check rover colours
day10/relay/run.sh --public   # Export a captioned example and poster
```

The public export requires FFmpeg with libx264 and ffprobe. It always
uses the first example region. The 15-second silent film and poster go to
`.blood/day10/relay/polar-relay-public.mp4` and `polar-relay-public.jpg`.
Rover 2 reaches its shelter on command 12 and leaves on 16. All three
are home on command 21. The other capture mode can contain personal data.

| Control | Action |
| --- | --- |
| Number keys | Select a region and start its replay |
| Space / R | Pause or resume / restart |
| Left / Right | Pause and step one command backward or forward |
| Down / Up | Halve or double playback speed |
| V / Tab | Toggle overview / follow the next rover |
| Drag / scroll | Orbit / zoom |
| Esc | Close the window |

The red square marks the command being applied. The counter shows completed
commands. Directions stay relative to the grid as you orbit the camera.
A rover turns white and gets a red tick on its roof when it reaches a shelter. It can still leave on the
next broadcast. Try stepping through the last few commands in overview.

1. [Replay](day10/replay.blood) records a parent and direction on every
   improvement in A*. It walks back from the goal, reverses the commands
   and simulates them on the ASCII grid. Two robots use the full pair table
   for the replay. The CLI checks for trees first. The
   [replay tests](day10/replay_tests.blood) check optimal lengths and every
   move against independent tiny-room simulations.
2. [The scene](day10/relay/scene.blood.in) places one tile per unit in the
   XZ plane. A rover consists of small bevelled solids. Each instance takes
   four `vec4f` values. The terrain stays on the GPU between region changes.
   [Playback](day10/relay/player.blood.in) samples positions by command time
   so stepping backwards reconstructs the same poses.
3. [The renderer](day10/relay/gpu.blood.in) draws the solids into a shadow
   map and then through a perspective camera. The [vertex shader](day10/relay/world.wgsl)
   builds eight sides, each with two wall triangles, two bevel triangles and
   one lid triangle. The same 120 vertices per instance serve both passes.
   A depth test picks the nearest visible surface. Four samples per pixel
   smooth the edges. [Overview markers](day10/relay/hud.wgsl) share the
   camera projection and keep their diameter in screen units.

The capture command writes 1536 × 960 RGBA8 frames under
`.blood/day10/relay`. Frames 0–3 show the first region at the start, during
a move, from above and at the finish. Subsequent frames show each remaining
region. To inspect one with FFmpeg, run

```sh
ffmpeg -f rawvideo -pixel_format rgba -video_size 1536x960 \
  -i .blood/day10/relay/frame-0.rgba -frames:v 1 .blood/day10/relay/start.png
```

## Day 11 · Sprawling Warehouse

The warehouse language has one integer accumulator. An instruction
can add a constant or subtract the accumulator from a constant. An
optional strict comparison decides whether to run it. Part 1 starts
at 2026 and asks for the final value. Part 2 counts the starting
integers that finish at 2026.

Run these from `2026` in the development shell. The [CLI](day11/main.blood)
uses the example when `inputs/day11.txt` is absent. It prints `3545`
and `40` for the example. Only the comparison needs your input.

```sh
blood run advent.day11.main --release
blood run advent.day11.desk.main --release
blood test day11 --skip-tag vm --engine native --release
blood test day11 --tag vm --engine vm --seeds 1000
BLOOD_THREADS=1 blood run advent.day11.compare.main --release
```

### Counting backwards

Open `.blood/day11/counting-backwards.html` after running the desk
command. Choose **Start at 2026**, then **Earlier** to undo one line
at a time. At line 1, try moving the cut from 4 to 5. The input 4
starts counting only at 5. The [exporter](day11/desk/main.blood) uses
two fixed six-line programs. Blood computes the displayed sets with
the interval solver and the counts with the rank solver. The
[page](day11/desk/index.html) works offline.

### How many inputs lie below a cut?

Suppose `S` is the set of values that still reach 2026 after a given
line. Let `F(x)` count members of `S` strictly below `x`. At the end
of the program, `S = {2026}`, so `F(x)` is 1 if `x > 2026` and 0
otherwise. Working backwards, each instruction builds a new count `G`.

- For `acc = acc + a`, use `G(x) = F(x + a)`.
- For `acc = a - acc`, use `G(x) = |S| - F(a + 1 - x)`. The input
  `a - y` is below `x` exactly when the output `y` is at least
  `a + 1 - x`.
- For `acc = acc + 3 if acc < 7`, use `F(x + 3)` below 7. From 7
  onwards use `F(10) + F(x) - F(7)`. The two branches have disjoint
  inputs even if they produce the same output.

The [rank solver](day11/rank.blood) combines consecutive unconditional
operations into one transform. At a guard, it adjusts the right branch
by the difference between the two counts at the cut. The same difference
updates the total. A query follows one branch per step. For `n` instructions
the index uses O(n) space and takes O(n²) time to build in the worst
case. If 2026 plus the running sum of absolute operands would exceed
`2^60`, the checked interval solver takes over.

The [compact reader](day11/canonical.blood) recognizes the standard
spelling directly in ASCII. Other spacing, CRLF or malformed input goes
through the full parser, preserving its diagnostic and byte span. Both
paths use the same [interpreter](day11/interpreter.blood) for Part 1.

| Both parts on the real input | Median | Allocations | Heap bytes |
| --- | ---: | ---: | ---: |
| Full parser and intervals | 1,334.958 µs | 39 | 8,410,104 |
| Full parser and ranks | 12.210 µs | 8 | 35,296 |
| Compact reader and ranks | 4.955 µs | 2 | 22,696 |

The [comparison](day11/compare/main.blood) reports the active paths and
checks both answers. The real program has 174 instructions and produced
94 rank steps. Medians of six 31-sample release runs per version on one
M5 Max thread with Blood 0.0.25, including parsing and answer checks,
excluding file I/O. The first and last variants alternated. We measured
the middle one separately.

### Original language tools and interval solver

The [lexer](day11/lexer.blood) scans ASCII bytes on demand. The
[recursive descent parser](day11/parser.blood) accepts one instruction
per line and reports the first error with a byte span. It parses a
literal's magnitude as `u64` so that `-9223372036854775808` is valid.
Both parts use the same vector of instructions.

- **Part 1** runs the [interpreter](day11/interpreter.blood) from 2026.
  It checks the guard before doing arithmetic. A skipped operation cannot
  overflow. The [trace tests](day11/interpreter_tests.blood) exercise the
  lexer, parser and interpreter together.
- **Part 2** starts at the singleton `[2026,2026]`. The [reverse solver](day11/preimage.blood)
  finds the inputs that reach those outputs. For each instruction it
  inverts the arithmetic on the taken branch and keeps the output unchanged
  on the skipped branch. It intersects each result with the corresponding
  guard on the input.

For example, reversing `acc = acc + 10 if acc < 25` from `[20,50]` yields
`[10,24]` on the taken branch and `[25,50]` on the skipped branch. They
join into `[10,50]`. The two branches occupy opposite sides of the
threshold, so we can emit the lower one first. For `X - acc`, visiting
intervals in reverse order keeps the result sorted.

The [tests](day11/preimage_tests.blood) retain an individual-value solver
for small programs. The real result occupies 116,298 inclusive intervals.
One local release benchmark on the M5 Max with Blood 0.0.25 measured
1.19 ms for Part 2 alone (31-sample median, excluding parsing and file I/O).
Interval counts can still grow exponentially on other programs.

The interval solver uses checked `i64` arithmetic for endpoints and counts in
`u64`. Each reverse step increases the magnitude by at most the absolute
value of its operand. Adding those magnitudes to 2026 bounds every
candidate on our input by 220,700,228,671,678, safely inside `i64`.
See the [Day 11 retrospective](LEARNING.md#day-11--sprawling-warehouse)
for the verification strategy and the compiler project we saved for later.

## Day 12 · Unfathomable Workshop

The [Day 12 retrospective](LEARNING.md#day-12--unfathomable-workshop)
follows the maze from six doorway distances to a live music box.
[The Long Way In](#the-long-way-in) lets you explore it without a
personal puzzle input.

```sh
blood run advent.day12.main --release
blood test day12 --skip-tag vm --engine native --release
blood test day12 --tag vm --engine vm --seeds 1000
blood run advent.day12.compare.main --release
```

The [entry point](day12/main.blood) falls back to the example. The
[benchmark](day12/bench.blood) needs the real input. It compares the
lattice solver, general searches and both matrix layouts, checking every
answer against heap Dijkstra. Look for `real lattice parse + solve` and
`real sparse parse + solve` to compare the new and original CLIs.
The parse + solve measurement excludes file I/O. The evaluation measurement
starts with a prepared recurrence and is available when the initial
connectivity is already stable.

**Part 1.** Cross room T from its west door to its east door in the
fewest steps. The initial recursive T accounts for one composition before
the eight requested expansions. A 4 × 4 distance matrix summarizes each
room's four doors. The CLI tries [the lattice solver](day12/lattice.blood)
first. Other inputs, including the example, use the [general solver](day12/solver.blood)
with sparse rows and a BFS on each mundane floor.

The [reference algorithm](day12/graph.blood) joins adjacent doors with unit
edges. Dijkstra from three sides gives all six pairs by symmetry. The
[parser](day12/schematic.blood) expects both diagrams to share an odd side
length of at least three, with centred mundane doors. At each composition,
[union-find](lib/union_find.blood) counts exterior doors per component. If a
noncentral exterior door reaches any other exterior door, the solver reports
`UnsupportedBoundary` with the room and level. This check covers unused
rooms too. A connected pair with no distance below the reserved `u64.MAX`
sentinel raises `Overflow`. The [tests](day12/solver_tests.blood) expand
small workshops into individual tiles and compare with ordinary BFS.

**Part 2** was the Advent completion ceremony. The executable prints
one distance. There is no second calculation.

### One search tree, six routes

Our 36 real floor diagrams are 19 × 19. Odd–odd coordinates are open
junctions, even–even coordinates are walls, and the tiles between them
determine the edges. Colour the resulting 9 × 9 graph like a chessboard.
Its two classes of 41 and 40 junctions each fit in one `u64`. All four
doorways touch the same colour. One iteration uses masks and shifts to
reach the other colour and return, advancing four walking steps. Add two
for entering and leaving. The [generated floors](day12/lattice_tests.blood)
check all six distances against ordinary tile BFS.

For the recursive template the [route builder](day12/lattice_routes.blood)
checks that each child has at most one connected group of non-isolated
doors. Four bits identify those doors. A compile-time table maps the 16
exit masks to neighbouring cells and arrival sides. One BFS per relevant
component records each child's entry side and visit order. A parent always
has a lower visit number. To join two doors, walk the later endpoint to
its parent until both meet. Include the meeting child's crossing once.
Each route stores one column index per visit. Each of the nine rounds
sums the current tile counts at those indices, including repeated visits.

The shortcut requires the validated geometry, canonical LF layout, isolated
off-centre exterior doors, stable door connectivity and unique paths in
the searched components. If a check fails, the CLI falls back to the
original algorithm below. Even a valid schematic can need the fallback.

### From paths to a recurrence

The [original sparse solver](day12/routes.blood) uses DFS to check the boundary rule
and find unique routes. It treats connected doors within a child as one
vertex. If a central search encounters a cycle, or any room changes which
pairs are reachable, the solver uses heap Dijkstra for that level and
tries again. The example needs one such level. The real schematic is
stable immediately. The template and connectivity determine the next
graph, so once the masks match, the same routes work at every depth.

Each matrix row counts how often a route uses each child door pair.
A route crossing five children traverses four seams. Counting visited
tiles instead of steps absorbs those seams into the sum. Start with
`distance + 1`, multiply once per remaining level, then subtract one at
the end. For widths up to 255 a pair occurs at most 255² times along a
tree path, so a coefficient fits in `u16`. Wider inputs use the reference
algorithm. Tile counts use checked `u64` arithmetic.

The real matrix has 72 rows and 1,728 nonzero coefficients. Sparse rows
store a column index and a count per term, plus a table of row offsets.
The [generated tests](day12/routes_tests.blood) compare every reachable
pair in both layouts with repeated Dijkstra, and include a cyclic case
where stable connectivity alone would be insufficient.

Two runs on the M5 Max with Blood 0.0.25 illustrate the variation between
runs. Each cell is a 31-sample release median on the real input, excluding
file I/O. The rows measure separate calls and overlap.

| Timed work | Initial run | Closing run |
| --- | ---: | ---: |
| Heap Dijkstra on parsed rooms | 9.99 ms | 12.71 ms |
| Nine products with a prepared dense matrix | 16.79 µs | 18.26 µs |
| Nine products with a prepared sparse matrix | 9.50 µs | 11.43 µs |
| Sparse solve including route discovery and validation | 109 µs | 125.07 µs |
| Parsing and sparse solve | 132 µs | 153.76 µs |

In the [second pass](SECOND_ADVENT.md#day-12--unfathomable-workshop)
the original sparse CLI took 148.34 µs and the lattice solver took
42.82 µs. These are medians of six alternating 31-sample release runs
per version, including parsing. Both agreed with heap Dijkstra.

### The Long Way In

#### Open the browser edition

From `2026/`, build one offline page with Blood, Git and Python 3.
The [build](day12/workshop/web/build.sh) fetches the same pinned bgpu
as the native viewer. The site edition requires `inputs/day12.txt`.
It embeds the entire file in the generated HTML. Anyone with the page
can recover that input. The HTML stays out of Git.

```sh
day12/workshop/web/build.sh
open .blood/day12/browser/public/index.html
```

Both editions open paused at step 0, the west door. **Play** starts
there. **Take the tour** jumps near the middle for a 24-second descent
and return. Try pausing at depth 9 and stepping with
the arrow keys. On touchscreens, pinch the map to zoom around the
midpoint, then lift one finger to pan. Tap the map to dive a level or
use − and + beside the timeline. **Follow** returns to the moving light.
Open **Field notes** for the active renderer or to return to the west door. **Full screen** hides
the browser toolbar so the desktop scene fills the viewport.

To build without personal data, run `day12/workshop/web/build.sh --example`
and open `.blood/day12/browser/example/index.html`. This produces a
separate 5 × 5 workshop and leaves the site edition untouched.

The [Wasm bridge](day12/workshop/web/bridge.blood.in) calls the same
[player](day12/workshop/player.blood.in) and [scene](day12/workshop/scene.blood.in)
as the native window. [WebGPU](day12/workshop/web/gpu.js) draws the same
48-byte quads with the original WGSL. Without WebGPU, [WebGL 2](day12/workshop/web/gl.js)
uses the same shaders [translated by bnaga](day12/workshop/web/glsl.py).
If neither GPU API is available, [Canvas 2D](day12/workshop/web/canvas.js)
keeps the map interactive with simpler lighting. Its still illustration
and the phone header are a crop of the example film's poster.
The first playback gesture enables the 48 kHz AudioWorklet. M toggles sound.

With Node.js, run the [offline check](day12/workshop/web/check.mjs)
against the Wasm embedded in the page. On macOS you can also compare
all 2,304,000 samples with the native film score.

```sh
node day12/workshop/web/check.mjs
day12/workshop/run.sh --soundtrack
node day12/workshop/web/check.mjs .blood/day12/workshop/music-box.wav
```

For the example build, compare with the example score instead.

```sh
day12/workshop/run.sh --public-soundtrack .blood/day12/browser/example.wav
node day12/workshop/web/check.mjs --example .blood/day12/browser/example.wav
```

#### Run the native viewer

```sh
day12/workshop/run.sh
day12/workshop/run.sh --sample
day12/workshop/run.sh --public
day12/workshop/run.sh --tour
day12/workshop/run.sh --smoke
day12/workshop/run.sh --capture
```

The [native viewer](day12/workshop/native.blood.in) uses Blood and bgpu.
The [launcher](day12/workshop/run.sh) stages a separate workspace in
`.blood/day12/workshop` using the same pinned bgpu as Day 10. It uses the
public example when the real input is absent. The smoke test opens a
temporary window and checks stepping, diving, resetting under the cursor,
button clicks in a letterboxed window, key repeat, tour timing, muting,
resizing and presentation. It also checks
that the synthesizer produces the same samples in blocks of 256 and 512
frames without allocating in the render loop.
Capture renders all ten depths to 1536 × 960 RGBA files in that workspace.

**Export the public tour.** `--public` builds the example's 19,472,200-step
journey for both picture and sound. Four captions replace the controls
during the 24-second descent and return. The light travels near the
midpoint. Room, position and depth guide the stereo music box. FFmpeg
with libx264 and AAC plus ffprobe produce and check
`.blood/day12/workshop/long-way-in-public.mp4` and a matching
`long-way-in-public.jpg` poster in that directory. This mode generates a
fresh score in a temporary directory. The personal capture commands below
can include private data.

**Take the tour.** By default the viewer starts paused at the west door.
Launch with `--tour` for a 24-second descent to the
workshop floor and back. Pause at any point or take over by zooming,
panning, stepping or seeking. The [illustration](day12/workshop/press.wgsl) borrows its black
paper, crimson ink and worn stamps from [Blood](https://blood-lang.org/).
The shader builds the skyline, clock, snow and gears from distances and
repeating shapes. Zooming turns the gears even when playback is paused.

**Use the controls.** Click a button or press its key. Space plays or
pauses and M toggles sound. Ceiling (T) pulls back to the whole workshop,
Follow (C) centres the light and Floor (F) dives to tile level. All three
camera controls preserve your place and playback state. A full dive takes
10 seconds and the return takes 7. Both ease in and out like the tour.
Shorter trips take proportionally less time. Scroll, pan, click the map
or use Up and Down to take over mid-move.

**Explore freely.** Scroll over the map to zoom around the cursor, or click
to dive one level. Drag the map to pan without changing the current step.
Drag the timeline to seek. Left and Right step one tile, Up and Down zoom
one level, R resets to the start and Escape closes the viewer. The right
panel always reports the light's position and room, even when the camera
has moved away.

#### A music box with two clocks

The [player](day12/workshop/player.blood.in) sends one atomic word to a
[dedicated Blood thread](day12/workshop/speaker.blood.in). It describes
the current room variation, depth, local column and transport state.
The worker reads the latest word once per block. No other data crosses
with it, so a relaxed load and store suffice.

The [synthesizer](day12/workshop/score.blood.in) counts stereo frames at
48 kHz. At 80 beats per minute, an eighth note lasts exactly 18,000 frames.
When a note starts, the room selects its pattern, the column sets its pan
and the depth sets the strength of the third harmonic. The bass plays once
per bar. A ring buffer returns each channel to the opposite ear 27,000
frames later. Muting leaves the clock running. Pausing fades it to silence
and holds the oscillators.

On macOS a [C bridge](day12/workshop/speaker.c) queues three 512-frame
buffers with AudioToolbox. Its callback signals which buffer the worker
can reuse. Run `day12/workshop/run.sh --check-audio` to exercise that
handoff during a one-second windowed tour with the queue volume at zero.
On a stalled write the worker tries reopening the device once. It fades
out before normal shutdown. Without a supported output device,
the viewer stays usable and shows `NO AUDIO`.

The [offline recorder](day12/workshop/recording.blood.in) uses the same
tour and synthesizer, starting from a fresh music box. It samples the
controls at 30 fps, writes 1,600 stereo frames per picture and fades the
last second. To make a local copy with FFmpeg, run from this directory.

```sh
out=.blood/day12/workshop
day12/workshop/run.sh --soundtrack
"$out/workshop" --frames | ffmpeg -f rawvideo -pixel_format rgba \
  -video_size 1536x960 -framerate 30 -i - -i "$out/music-box.wav" \
  -c:v libx264 -crf 15 -pix_fmt yuv420p -c:a aac -b:a 224k \
  -movflags +faststart "$out/long-way-in.mp4"
```

#### Following the route

The [journey index](day12/journey.blood) needs traversal order. At startup
it traces shortest paths through the BFS and Dijkstra distances and checks
the total against the fast solver. Every visit stores its exclusive end in
tiles. Binary search finds the first end strictly greater than the step.
Subtract the previous end and reflect the offset if the child is traversed
backwards. Nine descents and one tile lookup locate any step. The real input
takes 720 shared routes.

The [camera](day12/camera.blood) moves at constant speed through fractional
depths for manual zoom. At depth `z`, the visible width is `side / width^z`. Zooming from
a 1,000-tile view to a 10-tile view passes through 100 tiles halfway.
The camera preserves the point under the cursor until it reaches a map
edge. At the far wall of the real workshop, consecutive absolute `f32`
coordinates are 524,288 tiles apart. The [map renderer](day12/workshop/map.blood.in)
subtracts the camera in `f64` before narrowing to screen coordinates.
It skips invisible branches, fades between levels of detail, and lifts
the pen across gaps so a path leaving the viewport can re-enter elsewhere.

#### Profiling the zoom

The original timings below predate the animated workshop and ink palette.
Repeat the sweeps to measure the current shader.

Run `day12/workshop/run.sh --profile` from this directory. The
[offscreen profiler](day12/workshop/profile.blood.in) writes
`.blood/day12/workshop/profile.csv`. Each row is a frame. Divide
`depth_x100` by 100 for the camera depth. The profiler holds the step and
animation clock fixed, warms both targets, then visits 181 depths in each
of 31 sweeps at 768 × 480 and 1536 × 960. Sweeps rotate the starting point
and alternate direction so that the same depth doesn't always follow a
wait. Group rows by resolution and depth before taking medians.

- `rooms_tested` and `rooms_culled` count grid squares including floor
  tiles, excluding the separate path traversal. Rejecting one square
  skips its whole subtree. Total quads also include the HUD and markers.
- `scene_ns`, `write_ns` and `submit_ns` measure CPU wall time to build the
  scene, stage the uniforms and quad data, and encode and submit commands.
  Sum the three **per frame** to get the measured CPU interval.
- `gpu_ns` measures the render pass with two GPU timestamps. On Metal
  these bracket the start of vertex work and the end of fragment work.
  The upload copy, presentation and query readback are outside this
  interval. Each sweep resolves all 362 timestamps in one batch. Missing
  or invalid GPU samples are blank. CPU and GPU intervals can overlap.

For a useful comparison, inspect depths 0.40 and 0.55. The grid and the
route fade between levels of detail at different times. Compare the
number of quads attributed to each with the time spent in the pass.

#### Isolating the cost of the route glow

Run `day12/workshop/run.sh --profile-glow` to write
`.blood/day12/workshop/glow.csv`. It adds a `variant` column and leaves
the ordinary profile and the interactive viewer unchanged. Each sweep
rotates the pipeline order. Match rows by resolution, run and depth.

- `glow` draws the usual line with seven logical pixels of padding.
- `core` removes the halo in the [fragment shader](day12/workshop/chart.wgsl)
  while keeping the same rectangles, line radius, antialiasing and blending.
- `tight` uses the same core shader. The vertex shader trims each path
  rectangle to its radius plus half a pixel, remapping the UVs so the
  distance calculation still refers to the original segment.

Compare the first two to measure the shading change. Compare the last two
to measure the effect of reducing rasterized area while drawing the same
line. The timings cover the entire pass. They cannot isolate how much
of a change came from fragment execution, blending or other GPU work.

#### A separable Gaussian halo

```sh
day12/workshop/run.sh --bloom
day12/workshop/run.sh --smoke-bloom
day12/workshop/run.sh --profile-bloom
```

The default viewer still draws a halo per path segment. The optional
`--bloom` mode builds a single half-resolution halo for the whole route.
The [render passes](day12/workshop/gpu.blood.in) use two single-channel
textures covering just the square map. First draw the route mask into A.
Read A horizontally into B, then read B vertically into A. Finally draw
the grid, the blurred halo, the sharp route and the HUD in that order.

The [shader](day12/workshop/bloom.wgsl) uses the same normalized 15 weights
along each axis. Their outer product defines the 15 × 15 kernel, so each
blurred texel costs 15 + 15 texture samples instead of 225. Half resolution
means a quarter of the intermediate texels. Both versions use a standard
deviation of 2.4 output pixels, with linear filtering for half-texel offsets.
The original halo uses logical coordinates and an exponential falloff.
Expect visual differences, especially at corners and at smaller scales.

`--profile-bloom` compares `glow`, `full` and `half` in the same sweep format
as `--profile-glow`. GPU timestamps bracket all four passes for bloom.
`quads` and `upload_bytes` refer to the input geometry. Bloom draws the
route twice and adds three textured quads. The CSV goes to
`.blood/day12/workshop/bloom.csv`. After timing, the profiler saves raw
1536 × 960 RGBA frames at depths 0.55 and 9, checks the spread of an
isolated point, and moves a thin line through nine subpixel positions
at 768 × 480 to check for brightness variation.

On the M5 Max across three runs of 31 sweeps, half-resolution bloom beat
the default at 14 of 181 depths at 1536 × 960, comparing median GPU times.
At 768 × 480 the default won at every depth. The extra passes cost time
even when the path is short.

#### Pairing Gaussian taps

`day12/workshop/run.sh --profile-pairs` compares the 15-tap blur and the
[paired shader](day12/workshop/pairs.wgsl) at both mask sizes. The profiler
writes `.blood/day12/workshop/pairs.csv` and compares 24 pairs of rendered
frames. Each output channel must agree within 3/255 to allow for rounding
by the texture filter and the two single-channel intermediate textures.

A linear sample at fraction `t` between texels A and B returns
`(1-t)A + tB`. Choose `t = b/(a+b)` and multiply by `a+b` to recover
`aA + bB` in one sample. Our Gaussian weights are positive, so this
position always lies between the two texels.

- **Full resolution.** Split the centre weight equally between the left
  and right sides. Each side now has eight weights, or four pairs.
  That takes eight samples per pass.
- **Half resolution.** Each odd tap already falls halfway between two
  texels. Add half its weight to each neighbour before pairing. This
  leaves nine texel weights, or a centre sample and four pairs.

These offsets assume exactly one or half a texel per output pixel.
The two fixed benchmark resolutions satisfy that condition. Arbitrary
window sizes round the mask extent, so the interactive viewer keeps the
original blur. The GPU times include all four render passes.

Before the illustration was added, three runs of 31 sweeps at each
resolution covered 134,664 measured frames. At 1536 × 960 the median
full-resolution pass sequence went from 113.88 to 97.13 µs with pairing.
Half resolution went from 93.67 to 89.67 µs. The largest channel
difference in the 24 image comparisons was 1/255.
