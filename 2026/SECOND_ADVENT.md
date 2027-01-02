# Advent of Blood · The second Advent

The [retrospective](RETROSPECTIVE.md) tells the story of our first pass.
We revisited all twelve puzzles to understand the faster solutions and
decide which experiences to share. [The full run](#the-whole-advent)
records what happened when we put them together.

## The story we want to tell

> **Twelve days of Advent of Code. Under one millisecond.**
>
> Learning how to do it took a little longer.

That's a draft opening for a personal site under Álvaro's domain. Three
threads belong together in it.

- **A love letter to Blood.** Show a piece of code that made something
  beautiful or surprisingly easy. Follow it into the standard library,
  compiler or community project behind it. Give the people who built
  those tools credit. Be equally specific about the rough edges.
- **The recursive rabbit hole.** Keep the question that sent us off on
  a tangent, the prediction we made and the experiment that changed our
  minds. Give readers a chance to guess before revealing the result.
  One good starting point is Day 6's question about who aligns the first
  byte of a struct.
- **Performance engineering.** Make the one-millisecond challenge a
  centrepiece. Show how the algorithm, data layout and generated code
  each contributed. Give the slower experiments a place when they explain
  why a promising idea failed.

The chronograph replays one [measured pass](#the-whole-advent) against a
one-millisecond budget.
Individual day medians don't necessarily add up to the median total.
Keep the [measurement conditions and variation](RETROSPECTIVE.md#the-millisecond-we-thought-day-10-had-cost-us)
beside the headline. The earlier 900.667 µs result is the median of five run
medians on one M5 Max, with one thread, parsing included and inputs
already in memory. All 23 answers were checked after each pass.

## Order of work

1. **Revisit one day at a time.** On `second-advent/2026` we compared
   the teaching version with `perf/2026-solvers` at `a2bac17`. We derived
   each trick, tested and timed it, polished the app and recorded the
   essay and site decisions. We kept the reference solvers, fallbacks
   and experiments that teach a distinct lesson.
2. **Bring the two passes together.** The [runner](main.blood) on
   `master` uses the integrated solvers. The [benchmark](benchmark.blood)
   checks their answers against the references. Both branches' commits
   remain in the history for anyone who wants to retrace the experiments.
3. **Bring The Long Way In to the browser first.** The [offline edition](README.md#open-the-browser-edition)
   runs the native player, scene and synthesizer in Wasm. The first
   chapter uses the real 19 × 19 workshop and opens at the west door.
4. **Write the chapters.** All twelve essays and the performance story
   are now in the [local site](README.md#advent-of-blood-site). The
   Playroom is a second way in for people arriving for a particular project.
5. **Host under Álvaro’s domain.** The [private preview](https://advent.alvarosevilla.dev/2026/)
   uses the [Advent stack](../hosting/README.md) behind Cloudflare Access.
   Public release remains a separate decision. The [compiler project](LEARNING.md#after-advent--a-compiler-in-blood),
   [upstream investigations](COMPILER.md), game and synthesizer can wait.

## One workshop across twelve days

Day 12 gave the projects their night sky, red moon, five-by-seven
lettering, registration marks and the red light that shows what's live.
The first redesign shared a frame across three projects. The cream
ticket, purple oven and multicoloured graph still looked like separate
apps inside it. The second pass changed the drawings, moving parts and
data displays, including the two films. To check the result, cover up
the title and see if the scene still belongs to the workshop.

Keep the essay pages on cream paper. Inside the projects use the
[workshop inks](day12/workshop/type.blood.in). Colour still carries
information on the farm and at the pier. Keep letters there as well.
Use the [shared frame](site/shared/workshop/index.mjs) for the six
standalone site pages and [winter scenery](site/day01/winter.mjs) for
the train, farm, forest and rover diagrams. The Playroom links straight
to the projects so each needs to work outside its essay.

## Mobile first

On Day 12 the [browser](day12/workshop/web/host.js) tracks both fingers.
[Blood](day12/camera.blood) keeps the point between them steady while
the camera pans and zooms. A twofold stretch magnifies the picture by
two. A whole level would magnify it by nineteen. Lift one finger to pan,
tap to descend one level, or use the buttons beside the timeline.

In the grove, scrolling over a tree used to plant or erase it. A tap
now edits one cell. Choose **Paint** to drag across several, then **Undo**
to take back a stroke. The Playroom action opens the project and the
day number takes you to its essay. In landscape, the stopwatch controls
sit beside the dial and the interactive diagrams make use of the width.

Run the [site checks](README.md#advent-of-blood-site) on each redesign.
Keep page zoom available outside the workshop map, preserve keyboard
access and try both embedded and separate projects. Emulation leaves
physical iOS Safari and Android Chrome checks outstanding, particularly
browser bars, pinch transitions and audio after returning from sleep.

## Checklist for each day

Start each walkthrough with a brief puzzle recap and a sentence for
each part. Show the original and new runtimes side by side, the speedup
and the time saved on the same real input. Time the whole solve with
parsing included and I/O excluded. Label synthetic measurements separately.
For fused solvers report the combined time. Keep the rest short. Cover
the main trick, its trade-off, one revealing test and a site recommendation.
Use the checklist below as prompts when useful. Save deeper experiments for later unless
they could change a correctness or integration decision.

### Engineering

- [ ] Explain the straightforward solution and identify the work it spends time on.
- [ ] Predict what could be removed or shared. Derive the key insight before reading the diff.
- [ ] Trace the fast path on a small example. State its assumptions, failure modes and fallback.
- [ ] Pick a plausible mutation. Check that the generator reaches the optimized code and that an independent expectation catches the mistake.
- [ ] Compare equal workloads, including both parts and parsing where applicable. Inspect allocations or assembly when they can settle a question.
- [ ] Decide which implementations to keep, move into experiments or leave in history. Record unresolved risks before integration.

### Essay

- [ ] Explain the puzzle in our own words. What would a reader try first?
- [ ] Save the surprising result, a wrong turn and the question that opened the rabbit hole.
- [ ] Pick a Blood feature to show in code. Link the relevant library, compiler source or community project and credit its authors.
- [ ] Choose a counterexample, diagram or interaction that makes the insight easy to see.

### Showcase

- [ ] Decide whether this project earns a place on the site. Choose an interactive demo, recording, illustration, source link or omission.
- [ ] Identify what to reuse, port, redesign or rewrite. Decide how much of the original art to preserve.
- [ ] Record what it would take to ship, including public fixtures, asset rights and credits, load cost, mobile and keyboard interaction, accessibility and fallback behaviour as relevant.

## Site direction

Take the black paper, crimson ink, worn stamps and typography of
[Blood's site](https://blood-lang.org/) and [the workshop](day12/workshop/press.wgsl)
as the starting point. A common page design can frame projects with
their own personalities. Decide the palette for each demo individually.

Try a mostly static site with interactive pieces loaded on demand.
Evaluate [blood-web](https://github.com/anomalyco/blood-web), shared Blood
logic compiled to Wasm, WebGPU or WebGL, and Web Audio. These are options
to test with Day 12. Keep a recording available for unsupported devices.
Start audio on user request and offer a reduced-motion way to explore.

Use public or original fixtures by default. Day 12's interactive page is
the deliberate exception. Its site build embeds the actual Day 12 input.
Check generated pages, videos and audio
before publishing. Personal runs can embed puzzle data or answers, even
when the input files themselves are ignored. Keep a record of credits,
including [blood-nix](https://github.com/grisetio/blood-nix),
[Bloodshot](https://github.com/anomalyco/bloodshot),
[bgpu](https://github.com/Joseluk/bgpu) and the
[mutation testing tools](day08/MUTATIONS.md) where we used them.

### The combined homepage

We chose **Woodcut** for the cover, **Postmarks** for the twelve
chapter links and **Chronograph** for the performance story. Each stamp
opens a chapter with its own URL, a link to the relevant Blood code
and a time from the same measured pass. The cover ends with a letter to
Blood. We started with [Day 12](site/day12/essay.html) and used its voice,
length and optional detours as the model for the other eleven essays.

The Day 12 essay asks where to draw a light at step 500 trillion. It
starts with the seam between steps 6 and 7 of a 40-step walk. Readers
can step through the seven visits, inspect the six door pairs for T and
compare the solver’s tile counts with the player’s ordered visits.
The [figures](site/day12/plate.mjs) use the public example, and the
[excerpts](site/day12/chapter.mjs) come from the actual Blood player.
The chapter ends with the real workshop and its music box. The standalone
edition links to the Wasm bridge instead.

[Build and check the site](README.md#advent-of-blood-site) from this
repository. The [static page](site/index.html) includes the essays and
split chart even without scripts. The [player](site/player.js) adds the
replay, pause and a slider for the number of completed days. The
896.833 µs pass lasts just under nine seconds at 1/10,000 speed.
Only the separate workshop file includes the real Day 12 input.

### Three homepage studies

Run `node site/studies/build.mjs` from `2026/` and open
`.blood/site/studies/index.html` directly. Switch covers along the top.
The [studies](site/studies/) preserve the original short excerpts and
the splits from [one complete pass](#the-whole-advent).

- **Woodcut** opens on the clock tower and red moon from the Day 12
  shader. Follow the time claim to the recorded run.
- **Postmarks** treats each chapter as a stamp you can pick up and read.
- **Chronograph** stretches the run by a factor of 10,000. Day 10 takes
  more than five seconds on the dial.

Build the [real workshop](README.md#open-the-browser-edition) first to
include it as a separate local page linked from Day 12. Only that build
includes the real puzzle input. The studies also work without it. This
directory is for local comparison, with no deployment configured.
The two Latin Fraunces faces come from Fontsource under the
[SIL Open Font License](site/shared/fonts/OFL.txt).

## Chapter notebook

**All twelve days complete.** The combined runner and tests are in place.
Both histories are on `master`. Day 12 now has a working browser edition.
All twelve essays are ready locally. The notes below preserve the
original pitches and experiments. The [Playroom](site/shared/playroom.mjs)
links directly to the twelve experiences.

- Days 1–3 use recordings of the Blood terminal, a browser recreation
  of the two-robot replay and an editable SVG grove with the native presets.
- Day 4 uses a redrawn harbour, the original sound and a local JavaScript repair
  function. The Blood HTTP service remains a separate runnable project.
- Days 5, 7, 8, 9 and 11 use the existing Blood-generated pages. Open
  them inline or in another tab. The reading edition includes the smaller
  illustrations and links to the source for the full demos.
- Days 6 and 10 show the public films. Move 12 in Polar Relay has its own
  seek button. The [film packer](site/films.sh) keeps each asset below
  the Cloudflare file limit.
- Day 12 opens the full real-input workshop at step zero. The public
  example in the essay is a separate, small enough map to draw in full.

| Day | Blood feature to explore | Possible experience |
| --- | --- | --- |
| [1 · Dusty Shed](README.md#day-1--dusty-shed) | Borrowed input, maps and inline storage | North Pole Express terminal replay |
| [2 · Fulminating Farmland](README.md#day-2--fulminating-farmland) | Refined types, compile-time tables and SIMD | Scrub the two robots' journeys |
| [3 · Foggy Forest](README.md#day-3--foggy-forest) | Bitsets, scoped concurrency and deterministic schedules | Edit a grove and inspect three rays |
| [4 · Perilous Pier](README.md#day-4--perilous-pier) | SIMD, services and typed HTTP | Discover conflicting periods at the repair desk |
| [5 · Rhythmic Factory](README.md#day-5--rhythmic-factory) | Model checking, induction and Wasm | Play a proof at Midnight Diner |
| [6 · Obscured Airfield](README.md#day-6--obscured-airfield) | Compact graph storage and BFS | Screen the generated Bloodshot demo |
| [7 · Lava Flows](README.md#day-7--lava-flows) | Sparse certificates and GPU rendering | Explore 96 loops in Caldera |
| [8 · Word Pass](README.md#day-8--word-pass) | Views, integer arithmetic and mutation testing | [Follow the fold](README.md#follow-the-fold) |
| [9 · Peaceful Parlor](README.md#day-9--peaceful-parlor) | SIMD tables, path endpoints and Wasm | Play [Continuity](README.md#continuity) in the browser |
| [10 · Icy Expanse](README.md#day-10--icy-expanse) | Tree searches, bitsets and 3D rendering | Watch the [Polar Relay](README.md#polar-relay) demo |
| [11 · Sprawling Warehouse](README.md#day-11--sprawling-warehouse) | Parsing, interpretation and rank queries | [Count backwards](README.md#counting-backwards) through a tiny program |
| [12 · Unfathomable Workshop](README.md#day-12--unfathomable-workshop) | Bitset BFS, audio threads and rendering | [The Long Way In](README.md#the-long-way-in) with a public score |

### Day 1 · Dusty Shed

**Puzzle.** Count the IDs in a shipment. Part 1 multiplies the three
most frequent IDs. Part 2 multiplies the three least frequent IDs that
appear. First appearance breaks ties in both rankings. On the real input
we went from 14.65 µs to 3.03 µs for both parts, saving 11.62 µs (4.8×).

**Opening question.** The [original solver](day01/solver.blood) already
counts once for both parts. What work remains in each row? On our input
every ID is three ASCII digits followed by LF. The public example uses
two digits. How will we know a passing test exercised the new path?

**A map was doing two jobs.** Direct indexing counts IDs cheaply. Scanning
those counters in numeric order would change who wins a tie. Append an ID
to a second array just before its count goes from zero to one, then feed
both leaderboards in one pass over that prefix. The 1,000 possible IDs
fit in `u16`. How often one ID can occur depends on the number of rows.

**What paid off?** We tried these changes in an isolated build of
`a2bac17` on the M5 Max with Blood 0.0.25. Each cell is the median of six
31-sample release benchmark medians, rotating the order each round. Both
answers were checked against the map. Parsing was timed and file I/O was
excluded. The small fixture was `951`, `122`, `723`, `405`, each followed by LF.

| Implementation | 2,012 real rows | Four tied rows |
| --- | ---: | ---: |
| General parser and map | 14.65 µs | 117.1 ns |
| Fixed-width parser and map | 11.48 µs | 102.5 ns |
| Direct counters and order array, two ranking passes | 3.13 µs | 133.8 ns |
| Performance branch, one ranking pass | 3.03 µs | 131.8 ns |
| Only the order array narrowed to `u16` | 2.91 µs | 90.6 ns |
| Both arrays narrowed, fallback above 65,535 rows | 3.03 µs | 39.8 ns |

The two `u64` arrays eliminated heap allocations but the ARM64 build
still called `bzero` twice for 8,000 bytes each. The smaller arrays helped
most on four rows. The last two variants remain experiments. These
standalone timings use a different harness from the twelve-day run.

**Decision.** Keep the map as the teaching solution and fallback. Use
[direct counters](day01/direct.blood) for the CLI when the format fits.
Keep both arrays at `u64` for this edition. The [paired benchmarks](day01/bench.blood)
use repeatable synthetic fixtures, separate from the real-input results above.

**The test that mattered.** The two original properties call the map
directly. We could have passed thousands of cases with a broken fast path.
The [new generator](day01/direct_tests.blood) keeps three distinct IDs
and generates a tail rich in ties. It requires a direct result before
comparing with the map. Changing `>` to `>=` in the fast path failed on
seed 0. The reduced case passed again after restoring the strict comparison.

**Essay and showcase.** Start with three containers on the train. A fourth
arrives carrying a smaller ID. Does it earn a place on either leaderboard?
Let readers predict the result, then show why the first three keep their
spots. Follow Blood's insertion-ordered map into the two arrays and finish
with the cost of clearing them. Credit Blood's [terminal UI library](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/tui)
for making the same renderer usable in tests and recordings.

Use the [two public recordings](README.md#north-pole-express) on the site.
Keep the train's mint and gold in the terminal and use the site's crimson
for the surrounding page. A browser rewrite adds little here. Before
publication, check playback of ANSI repeat characters, provide a still
and a text explanation, and offer user-controlled playback. Save sparse
sets and component storage for the future game.

### Day 2 · Fulminating Farmland

**Puzzle.** A robot starts on red and follows a repeating `roygbv` track.
Part 1 visits the next occurrence of each requested color in order. Part 2
always chooses the farthest next stop among the remaining instructions.
Both ask how many steps the robot takes. Repeating red costs six steps.

**What paid off?** Both parts on the same 932 real instructions took
**596 ns → 73 ns** (8.2×, saving 523 ns). The [original CLI](day02/simd.blood)
already used SIMD for Part 2. The new loop brings Part 1 into that sweep.
Neither allocated on the heap. Blood 0.0.25 on the M5 Max, median of six
31-sample release medians per version, alternating order. Each run included
decoding and validation, excluded file I/O and checked both answers.
The [tracked benchmarks](day02/bench.blood) use a synthetic mix of the same size.

**Where did the middle go?** Give `rvbgyo` penalties 0 through 5. Each
move contributes `prev - curr`, plus six whenever `curr >= prev`. On
`obbvb` the penalties including the start are `0 5 2 2 1 2`. The middle
terms cancel. Three additions of six leave `18 - 2 = 16`. The greedy
order `vbbbo` earns all five additions, leaving `30 - 5 = 25`.

**Decision.** Keep the [walking model](day02/solver_tests.blood), the
original two-pass solver and the decoder experiments. Use overlapping
loads one byte apart to compare 16 pairs at once while keeping the maximum.
Fall back above 4,081 instructions to keep each byte counter within
255 increments. Invalid bytes also take the original path for
diagnostics. The [farm](day02/farm) still needs every stop for seeking.

**The test that mattered.** Change the vector comparison to `>`. Seed 0
failed and shrank to 17 reds, the smallest program with a complete block.
The mutant gives 6 steps instead of 102. The repaired loop passed the
replay. Walk one waypoint at a time for Part 1 and try all six destinations
on each move for Part 2. Require an actual SIMD result before comparing.

**Essay and showcase.** Let readers scrub the two lanes on `rybryb`.
Pause after the first red. Why is the next red worth more than yellow?
Keep the six stop colours, letter labels and explicit step costs. Reuse
the route data and easing in a small keyboard and touch replay with
a static table for readers who prefer text. Use only the public example.
Show how Blood's [standard library](https://github.com/anomalyco/blood/tree/v0.0.25)
turns a vector comparison into ARM64 `cmhs.16b`. Follow the cubic easing
curve into Day 7's shaders and Day 12's camera.

### Day 3 · Foggy Forest

**Puzzle.** Four trees can mark a square even if other trees grow inside.
Part 1 counts squares aligned with the grid. Part 2 counts every angle,
including the aligned squares. Our 141×141 forest has 1,508 trees.

**What paid off?** On one M5 Max thread, the original sequential CLI took
2,086.5 µs for both parts. The [ray solver](day03/rays.blood) took 41.9 µs,
saving 2.045 ms (49.8×). Blood 0.0.25, medians of six 31-sample release
medians per solver, alternating order. Each solve parsed the same real input
and checked both answers. File I/O was excluded. Heap allocation rose from
70.3 to 688.3 KiB per solve. The [comparison command](day03/bench.blood)
also preserves the original experiments on already parsed forests.

**How many squares fit in a word?** We spent a day splitting 1,136,278
pairs between workers. What if one thread could test 64 horizontal offsets
in a single intersection? Fix the top tree and `dy`. As `dx` grows, the
other corners move right, down-right and down. Pack the three lines of
trees into words. Every bit in `right & diagonal & down` that's set counts
one square. For `dy = 0` these are exactly the squares from Part 1.

**The second trick.** Scan from bottom right to top left so the neighboring
word is ready to shift by one. As `dy` grows, the three starting positions
move down, down-left and left. Store each table in the order it will be
read, so all three scans advance through adjacent words. Above 512 on
either axis use the original solver to bound table space. Keep the
[pair scan](day03/part_two.blood) for drawing, where every corner matters.

**The test that mattered.** Omitting the diagonal from the intersection
failed on seed 0. The generator shrank the case to three trees,
`...##.` above `...#..`. The repaired code passed the replay. The [tests](day03/solver_tests.blood)
also cover all 65,536 four-by-four forests against independent masks.
Four isolated trees at offsets 64 and 65 catch the transition between
words that small boards can never exercise.

**Essay and showcase.** Keep the [grove](README.md#foggy-forest-editor)
interactive. In Orchard, choose Rays. The top-left tree starts two aligned
squares. The mask has bits 2 and 5 set, so the offsets are 3 and 6.
Erase the bottom-right tree and watch the second bit disappear. Contrast
this with the tilted preset. Keep the moonlit palette and bring the
[Blood UI](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/ui) editor's
gestures and undo to the site. Use the original presets, keyboard and
touch editing, a text account of matches and a static diagram for fallback.

### Day 4 · Perilous Pier

**Puzzle.** A printer repeats a short program. A question mark can stand
for any colour and printing can end mid-cycle. Part 1 sums the shortest
program lengths for each row. Part 2 removes the line breaks and finds
one program for the whole strip. Our 4,003 rows contain 20,000 stripes.

**What paid off?** The original strided solver took 69.82 µs for both
parts. The [SIMD version](day04/simd.blood) took 18.71 µs, saving 51.12 µs
(3.73×). Heap allocation fell from 88,083 bytes to 24,027. One M5 Max
thread, Blood 0.0.25, median of six 31-sample release medians per version,
alternating order. Both parsed the real input and checked both answers,
excluding file I/O. The [comparison runner](day04/bench.blood) keeps the
original joining and in-place experiments too.

**Why does one disagreement tell us so much?** On `r?????b`, red and blue
are six apart. Periods 1, 2, 3 and 6 would make them share a slot. OR
the precomputed divisor masks for every conflict in a row. With bit zero
representing period 1, the first clear bit gives the answer. Adding one
flips every trailing one and the first zero. Thus `popcount(m ^ (m + 1))`
gives 4 for `00100111`. Use this layout for 1–8 stripes per LF-terminated
row. Keep the [reference solver](day04/solver.blood) for other formats
and precise errors.

**One survivor.** The same pass packs the stripes into a single buffer.
For Part 2 each SIMD lane screens one candidate against the first 80
stripes. Only period 1,520 survived among the first 1,520 on our input.
During the full check each lane instead tracks one slot across repeats.
For period 2 in `r???b`, the slot reads `r ? b`. Comparing only adjacent
repeats would miss the conflict.

**The test that mattered.** The [generator](day04/simd_tests.blood) puts
80 unknowns before a block with a unique last colour. Every candidate
passes the screen. Removing the full check failed on seed 0 and shrank
to a forced period of 16 with one stripe per row. The restored solver
passed that replay. We also exhaustively checked all 87,380 nonempty rows
of up to eight stripes over three colours and a wildcard.

**Essay and showcase.** Keep the [repair desk](README.md#perilous-pier--barcode-repair)
interactive, including the pixel harbour and optional music. Let readers
select a crossed-out period and find the two stripes responsible. Show
Blood's [HTTP service](day04/web/api.blood) generating both client and
server, then explain why the browser still needs its own contract test.
The web route solves one barcode with the general solver. For the site,
keep the public samples and keyboard controls, offer text alongside colour
and evaluate a Wasm repair function when we tackle hosting.

### Day 5 · Rhythmic Factory

**Puzzle.** Start a microwave at zero and sum the distinct displays
reachable in at most three presses. Part 2 allows unlimited presses on
a four-digit display. A button that would exceed 9999 leaves it unchanged.
On our input, 87 values appear in Part 1 and 8,793 in Part 2.

**What paid off?** The original two breadth-first searches took 464.21 µs.
Keeping Part 1 and [proving reachability](day05/closure.blood) for Part 2
took 10.33 µs, saving 453.88 µs (44.9×). Heap allocation fell from 136,576
to 17,984 bytes. One M5 Max thread, Blood 0.0.25, median of six 31-sample
release medians per version, alternating order. Both parsed the real input
and checked both answers. File I/O was excluded.

**How do you reach seven?** Append 3 to 2 and divide 23 by 3. All we
needed was a smaller display and one value in the range 21–23. Strong
induction proves the whole range 0–3333 on our keypad. At the top, only
9999 works. Producing 10000 would leave the display unchanged.

**What remains?** Division and backspace land inside that range. Every
source of a product or append that fits is already reachable. The remaining
buttons can only leave a display alone or increase it. Split 3742 into
row 37 and suffix 42. Apply the substitutions that keep the row first.
They commute because no rule creates another rule's source. Then send
the results to later rows. Four-digit inputs from 1000 through 4095
also have a valid octal conversion into a later row. Keep BFS whenever
the proof fails and for finding shortest paths in the diner.

**The test that mattered.** Allowing a witness equal to the target failed
on seed 345. The [property](day05/closure_tests.blood) shrank to multiplying
one by three and halving it. Ending at one tells us nothing about how to
reach one from zero. The corrected code passed the replay. The [comparison
runner](day05/compare.blood) also checked the entire reachable set against
BFS on the real input. Distinct sets can have the same sum.

**Essay and showcase.** Keep [Midnight Diner](README.md#midnight-diner)
as an offline interactive chapter with the same six keys and pixel art. The public
example exercises the fallback. The new ÷5 keypad plays a constructive
proof for 0–1999. Each pair reads one binary digit of the target. Compare
a proof recipe with a shortest path and follow a stale timer through the
shared [Blood update function](day05/lab/state.blood). Credit
[blood-web](https://github.com/anomalyco/blood-web/tree/3f1b2592314d5529a44578bd515bc5dcc8f164f1)
and retain its MIT notice. Load the standalone page on demand.
Keep the manual Step control and offer a text recipe if Wasm is unavailable.

### Day 6 · Obscured Airfield

**Puzzle.** The wires connect adjacent lights in an odd square grid.
Find the centre ID, then use the known positions of lights 1, 2 and 3
to locate light 2026. Our airfield has 1,681 lights and 3,280 wires.

**What paid off?** On one M5 Max thread the map and three searches took
48.73 µs for both parts. [Two searches with direct indexing](day06/compact.blood)
took 23.12 µs, saving 25.61 µs (2.11×). The first version allocated
355,428 heap bytes across 65 allocations. The second used zero heap
allocations on this input. Blood 0.0.25, medians of six 31-sample release
medians per version, alternating order. Both parsed the same real input
and checked all three result values. File I/O was excluded.

**Which light is 40 steps from both corners?** Pick the top left and top
right corners. Their distances are `x + y` and `40 - x + y`. Equality
gives the middle column. Setting both distances to 40 fixes the row too.
Keep the original eight orientations and let the three beacons choose.

**What did our 20-byte Light become?** The [first pass](LEARNING.md#day-6--obscured-airfield)
led us from struct alignment to virtual memory. Now four neighbour IDs use
eight bytes, plus a separate degree byte. We reserve 2,048 slots including
holes. The queue, two distance arrays and occupancy flags also have fixed
sizes. Together the six arrays cost 32 KiB of stack storage. Label zero
is the missing-edge sentinel. The map remains the fallback for inputs that
don't fit, including legitimate zero IDs.

**The test that mattered.** Our generator used billion-wide label ranges.
It would have silently tested the fallback. The [revised property](day06/solver_tests.blood)
also generates small labels and requires a compact result on those grids.
Accepting equal distances alone failed on seed 3. The restored solver
passed the replay. A disconnected graph can have four degree-two corners,
so the compact solver checks more than the corner count.

**Essay and showcase.** Start with the four waves meeting at the centre.
Pause at the two-colour sweep and ask readers which search they can now
remove. Keep the illustrated control tower and original synthesized score. The
[public cut](README.md#obscured-airfield--a-bloodshot-film) uses a generated
41×41 grid with a Christmas Eve landing and light 25 at the centre. Its
22 seconds of 1080p60 H.264 and stereo AAC fit in about 11 MiB on the site. Use a poster
and user-initiated playback. Give readers a text account of the waves,
rotation and final coordinates. Credit [Bloodshot](https://github.com/anomalyco/bloodshot/tree/96c4383426c12df3f2dc7ea21c915391206dfa78)
and Copper Relay. Keep the [engine investigations](LEARNING.md#return-to-day-6--bloodshot)
separate from checking the exported movie.

### Day 7 · Lava Flows

**Puzzle.** Instructions give locations directly, relative to another
location or halfway between two others. In Part 1 the last definition
wins and we follow dependencies from `SHOVEL`. In Part 2 every instruction
is an equation and we must find `X`, even if other locations remain free.

**What paid off?** Both parts went from 1,051.76 µs to 22.35 µs, saving
1,029.40 µs (47.0×). Heap allocation dropped from 5,917,428 bytes across
131 allocations to 161,676 across 25. One M5 Max thread, Blood 0.0.25,
medians of six 31-sample release medians per version, alternating order.
Both parsed the same real input and checked all four coordinates. File
I/O was excluded. The baseline used dense elimination. Our earlier sparse
experiment established only the conditional value of `X`.

**The question we left open.** A weighted sum of equations can isolate
`X` even if two unrelated rows contradict each other. How do we know a
solution exists? Our [BFS tree](day07/certificate.blood) gave us a way
to build one. Assign any rational value to each non-tree edge. Solve
the 593 parent edges from leaves to root, then solve the root for `X`.
Restore 197 pruned equations in reverse order. Each has a private
variable. That's 593 + 1 + 197 = 791 pivots. The 887 variables leave 96
free directions per coordinate. Counting suffices. No assignment needs
to be materialized.

**One parse, two interpretations.** Keep the original solvers for teaching
and fallback. The [packed parser](day07/packed.blood) stores a name of up
to six capital letters and its column ID in a single `u64`. Part 1 follows
an index of last definitions with memoized DFS. Part 2 uses the same rows
and checks the weighted sum against the original coefficients.

**The test that mattered.** Remove the coverage check and an isolated
contradiction survives. The [new property](day07/packed_tests.blood)
failed on seed 0 and passed the reduced replay once coverage was restored.
The [shuffled midpoint generator](day07/part_two_tests.blood) also requires
a successful packed result for both targets so fallback cannot hide a bug.

**Essay and showcase.** Keep [Caldera](README.md#caldera--an-equation-graph-on-the-gpu)
interactive. Start with the eight-row example and invite the reader to
change one location without changing `X`. Then try the 96-loop graph.
The public graph has 430 tree edges, one root and 96 pruned rows. It
recreates the number of free directions with entirely synthetic data.
The site edition draws the selected loop in red. Load the standalone page on demand,
retain keyboard stepping, the text explanation and the Canvas fallback.
Credit [blood-web](https://github.com/anomalyco/blood-web/tree/3f1b2592314d5529a44578bd515bc5dcc8f164f1)
for the WebGL host and preserve the bundled MIT notice.

### Day 8 · Word Pass

**Puzzle.** At step `n`, reverse the `n` letters starting at position
`n` and append them. Extract a password, then extract another one
100 trillion positions further on.

**Opening question.** With seed `abcde`, positions 12–15 map to 7, 6, 5, 4.
How many square roots do we need? One. Now try 13–17. The first three
map to 6, 5, 4 and the next two to 9, 8. Even the first group splits
again. Position 6 came from step one, while 5 and 4 are already in the seed.

**What paid off?** Both parts went from 873.79 ns to 268.30 ns, saving
605.49 ns (3.26×). The original allocated 1,544 bytes once. The new
solver allocated nothing on this input. We used Blood 0.0.25 on one
M5 Max thread and alternated six 31-sample release runs per version.
The figures are medians of run medians, including parsing and password
checks with the input already in memory.

**The trade-off.** One [recursive walk](day08/runs.blood) handles both
parts. It spends a stack frame per level and shares a square root until
the next boundary. Part 1 replaces a 1,359-byte prefix with 12 lookups.
Part 2 takes 16 instead of 91. Frequent splits reduce sharing. Keep the
literal prefix builder and single-letter solver as readable references.
There is no input-specific shortcut or fallback to exercise here.

**The test that mattered.** Generate a range guaranteed to cross a step.
Check the near password against complete reversed blocks and the far one
against individual letters. The [backwards split mutation](day08/MUTATIONS.md#second-pass--crossing-a-reversal)
failed on seed 0. A separate test checks the grouping itself, since
tracing each letter separately could pass every password comparison.

**Essay and showcase.** Embed [Follow the fold](README.md#follow-the-fold)
in the chapter. Select the first letter, predict its neighbour's journey,
then jump 100 trillion positions. A Blood callback records the solver's
actual groups and derived JSON supplies the page. About 11 KiB including
three public traces, no external assets. Keep the crimson letterpress
design, native buttons, textual itinerary and no-script example. Credit
[Lancet and Pathogen](day08/MUTATIONS.md) for the earlier test discoveries.

### Day 9 · Peaceful Parlor

**Puzzle.** Repair damaged circuit tiles. In Part 1 price everything
forced by the neighbouring contacts. In Part 2 use the single-loop
constraint to complete the board and price it again.

**Opening question.** Why revisit full sweeps when the stack beat them
so convincingly? Each tile is one byte, with four required and four
blocked bits. A 256-entry table won't fit one 16-byte swizzle. But either
half can force the answer independently. Generate two 16-entry tables at
compile time, combine their results and validate the simultaneous
repairs. [Four SIMD sweeps](day09/packed.blood) fixed 9,820 tiles on our
board. A scalar worklist found the remaining 1,446 local repairs.

**How much connectivity do we need?** Draw A…B and C…D. Join B to C.
Only the two surviving ends need updating. Ask what happens if A and D
are neighbours. The [paired solver](day09/endpoints.blood) forbids that
edge until the last path. It relies on two contacts per tile. Keep the
stack and Union-Find as the reference and fallback, including for boards
with no gaps after Part 1.

**What paid off?** Both parts took 637.09 µs originally and 101.57 µs
afterwards, saving 535.52 µs (6.27×). Heap use fell from 509,892 bytes
across 26 allocations to 214,624 across five. Medians of six alternating
31-sample release runs per solver on one M5 Max thread, Blood 0.0.25.
Parsing and both score checks included, file I/O excluded. We checked
the packed path succeeded on the real input outside the timer.

**The test that mattered.** A missing reverse link survived 1,000
reflected and shifted trials on the two examples. The mutated real
solve fell back. [Checking endpoint symmetry](day09/packed_tests.blood)
caught the error on the very first join. Ask the reader to predict which
tests would have passed before revealing the result.

**Essay and showcase.** Embed [Continuity](README.md#continuity) as a
playable puzzle. Let readers discover that keeping the shape while
rotating a tile gives them an extra clue. The browser uses the native
Blood game rules compiled to Wasm. All 15 contact masks fit in one
integer. The site edition draws powered tracks in red.
The self-contained page includes generated levels,
keyboard and touch controls, labelled tiles and reduced motion. Keep
an illustrated solution in the essay for readers without Wasm.
Credit [bgpu](https://github.com/Joseluk/bgpu/tree/320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd)
for the native Metal version. The browser uses SVG.

### Day 10 · Icy Expanse

**Puzzle.** Get every robot to a shelter. Part 1 counts independent
moves. Part 2 broadcasts one command to every robot in a region. A wall
lets one robot wait while another advances. Being home is temporary.

**Opening question.** Can `RRDR` solve both `RRD` and `RDR`? Both routes
occur in order, but the extra command can push a robot off course.
All 26 real mazes are trees. Their unique routes give us Part 1 and a
way to estimate Part 2. In Region 5 the longest common subsequence saves
at most 204 of 648 independent moves. The 444-command lower bound leaves
only ten commands of slack in the optimal broadcast.

**How expensive should a bound be?** For twelve robots the two longest
routes give 11 + 10 distinct pairs. In a controlled [comparison](LEARNING.md#after-advent--one-millisecond-for-all-twelve-days)
using the same heap we expanded 885 states with those pairs and 664
with all 66. Both took 25 commands. The [anchor search](day10/anchors.blood)
also packs a reverse BFS layer into bitsets. Its 31-command limit is
a reason to retry with the general solver. It cannot prove impossibility.

**What paid off?** [Both parts](README.md#one-tree-one-route-home) took
10,549.54 µs originally and 470.17 µs together, saving 10,079.37 µs
(22.44×). Heap use fell from 2,897,589 bytes in 1,355 allocations to
1,613,184 in 474. Medians of six alternating 31-sample release runs on
one M5 Max thread, Blood 0.0.25. Both versions parsed the same real input
and checked both answers. File I/O was excluded.

**The test that mattered.** Ask the reader what happens when the first
matching command is just beyond bit 63. With wrapping subtraction, the
borrow must still travel to the next word. The [generated test](day10/trees_tests.blood)
compares every prefix to scalar dynamic programming. Removing the borrow
failed on seed 0. A separate case verifies a 33-command broadcast beyond
the anchor cutoff.

**Essay and showcase.** Start [Polar Relay](README.md#polar-relay) on
request with a static poster. Freeze at move 12 and ask whether Rover 2
can stay home. It leaves on 16. All three arrive together on 21. The
captioned demo uses only the example, 15 seconds of silent H.264 at
1536 × 960 and 30 fps. Keep a text account beside it.
The orbit camera and aurora stay. Docked rovers turn white and gain a red tick.
Credit [bgpu](https://github.com/Joseluk/bgpu/tree/320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd)
and FFmpeg. Decide on an interactive 3D port after Day 12's browser work.

### Day 11 · Sprawling Warehouse

**Puzzle.** Run a tiny guarded arithmetic language from 2026. Then turn
the question around. How many starting values end at 2026?

**Opening question.** Suppose the rest of the program accepts exactly
`{3, 5, 8, 10, 12}`. Undo `acc = acc + 3 if acc < 7`. The output 8
appears in both branches because both 5 and 8 can produce it. Counting
inputs below a threshold gives `F(10) + 5 - F(7) = 6`. Can we answer
the next question without ever listing those six inputs?

**One branch per query.** The [rank index](day11/rank.blood) walks the
program backwards. Each side of a guard transforms the cut and the
count with a sign, a shift and an additive correction. The 174-line
program produced 94 steps. The original solver needed 116,298 intervals
to represent more than 134 trillion inputs. Keep it as the reference
and fallback for large operands. Keep the lexer and recursive descent
parser for diagnostics and the [future compiler](LEARNING.md#after-advent--a-compiler-in-blood).

**What paid off?** Parsing and both parts went from 1,334.958 µs to
4.955 µs, saving about 1,330 µs (269×). With the full parser the new
counter already took the combined time down to 12.210 µs. Heap use fell
from 8,410,104 bytes in 39 allocations to 22,696 in two. Medians of six
31-sample release runs per version on one M5 Max thread, Blood 0.0.25.
Original and final alternated, with the intermediate version measured
separately. Both answers checked every iteration. File I/O excluded.

**The test that mattered.** Reflecting a strict cut through `a - acc`
requires `a + 1 - x`. Without the +1, seed 2 of our [exhaustive small
domain property](day11/preimage_tests.blood) shrank to one instruction
where two different inputs reach zero. The mutant counted only one.

**Essay and showcase.** Embed [Counting backwards](README.md#counting-backwards).
Let readers move the cut across 4, then change only the first instruction
and predict which inputs reach the same five outputs. The warm paper
and crimson ink fit the warehouse inventory theme. About 11 KiB of
standalone HTML with two synthetic programs, six selectable lines and a
keyboard-accessible range input. The static reflection example also
works without JavaScript. Blood supplies both sets and counts.

### Day 12 · Unfathomable Workshop

**Puzzle.** Cross room T from west to east after eight expansions. T
already starts recursively, giving nine compositions above the mundane
floor. Part 2 was the final star ceremony.

**Opening question.** How do 81 junctions fit in a 64-bit frontier?
On our 19 × 19 floors every other tile is a potential junction along
each axis. Split the resulting 9 × 9 lattice by checkerboard colour.
[Two sets of shifts](day12/lattice.blood) take us from one colour to
the other and back. Every door touches the same colour, so we only
need visited bits there. Each round covers four floor steps.

**Where do the paths meet?** Root the search at the north door.
Reconstruct the west-to-east crossing by moving the later-visited end
up until the two meet. It cannot be an ancestor of the other end.
The [shared traversal](day12/lattice_routes.blood) counts the meeting
child once. Deleting that contribution failed the [recursive cross
property](day12/lattice_tests.blood) on seed 0. The restored code passed
the reduced replay. Keep sparse composition and heap Dijkstra for other
layouts, changing connectivity, cycles and independent verification.

**What paid off?** From 148.34 µs for the original sparse CLI to 42.82 µs
for the lattice solver, saving 105.52 µs (3.46×). Allocations fell from
180 to six and heap bytes from 339,524 to 19,856. Medians of six
alternating 31-sample release runs per version on one M5 Max thread
with Blood 0.0.25. Parsing and answer checks included, file I/O excluded.
We required a lattice result on the real input and checked it against
heap Dijkstra. The smaller public example takes the fallback.

**Essay and showcase.** The [public film](README.md#the-long-way-in)
dives nine levels into the example near its midpoint, following a light
on a 19,472,200-step route. One sample journey drives the map and the
music box. The captioned 24-second H.264/AAC tour is about 12 MiB. Use
the poster for the example film only. The [interactive edition](README.md#open-the-browser-edition)
uses the real workshop, with 720 shared routes and 361 rooms per level
of subdivision. It fits in a single HTML file of about 270 KiB. It keeps the crimson
ink, camera controls, keyboard stepping and optional synthesized sound. Credit
[bgpu](https://github.com/Joseluk/bgpu/tree/320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd),
FFmpeg and [Blood](https://blood-lang.org/) for the visual inspiration.

## The whole Advent

At `d1eb37c` all twelve optimized solvers and the [timing harness](benchmark.blood)
are in the same checkout. [Run it](README.md#benchmark-the-full-sequence) on one
thread with Blood 0.0.25 in release mode. Inputs are read once. Each
process warms up 15 times, then measures 101 complete passes including
parsing. All 23 answers are checked against the reference solvers outside
the timed interval. Day 12 uses heap Dijkstra as its reference.

Each cell below is a complete-pass median in µs on the same M5 Max.
The last column takes the median of the five process medians.

| Batch | 1 | 2 | 3 | 4 | 5 | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Second Advent, first batch | 1,043.167 | 1,005.291 | 1,030.583 | 1,001.875 | 1,160.083 | 1,030.583 |
| Paired rerun, performance branch `a2bac17` | 904.625 | 1,105.458 | 1,116.000 | 925.791 | 863.042 | 925.791 |
| Paired rerun, Second Advent | 890.334 | 1,175.375 | 1,045.875 | 896.833 | 850.000 | **896.833** |

The first batch coincided with other CPU work. In the second batch we
alternated which build ran first in each pair. The integrated version
finished under one millisecond on 186 of 505 passes in the first batch
and 289 of 505 in the second. The goal is achievable on these inputs.
The timings vary enough that we cannot claim a consistent win over the
performance branch or a guaranteed time limit.

**For the site's timeline.** Run four of the paired rerun supplied this
actual 896,833 ns pass. The twelve splits below are in day order and
include the intervening clock reads.

```text
4458 84 51041 16500 11375 34375 47125 542 130292 530791 6959 63291
```

The workspace passed 325 native release tests and 48 VM-tagged tests.
Day 12's four generated tests separately passed 1,000 seeds apiece.
Some reference and optimized paths share code. We additionally checked
the shared Part 1 logic for Days 5 and 11 against independent Python
implementations on the real inputs.
