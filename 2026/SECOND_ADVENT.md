# Advent of Blood · The second Advent

The [retrospective](RETROSPECTIVE.md) tells the story of our first pass.
Now we're going back through the twelve puzzles to understand the faster
solutions and decide which experiences we want to share.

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

An opening animation could add each day's elapsed time to a shared
one-millisecond budget. Use a single measured pass for that animation.
Individual day medians don't necessarily add up to the median total.
Keep the [measurement conditions and variation](RETROSPECTIVE.md#the-millisecond-we-thought-day-10-had-cost-us)
beside the headline. The recorded 900.667 µs is the median of five run
medians on one M5 Max, with one thread, parsing included and inputs
already in memory. All 23 answers were checked after each pass.

## Order of work

1. **Walk through the performance branch.** Start with Dusty Shed and
   go in order. Compare the teaching version on `master` with
   `perf/2026-solvers` (initial review revision `a2bac17`). Derive each
   trick together and record the chapter and demo decisions as we go.
2. **Curate and integrate.** Keep a clear solution, a verified fast path
   where it earns its complexity, and any independent oracles or useful
   fallbacks. Keep experiments that teach a distinct lesson. Let Git
   preserve incidental iterations. Review the combined changes, rerun
   tests and the full benchmark, then decide on the merge into `master`.
3. **Bring The Long Way In to the browser first.** Use Day 12 to establish
   the visual language and find out what a polished port actually costs.
4. **Write the chapters.** Turn the notes into essays, link related
   discoveries across days and give the performance challenge its own
   account. Let the site work even for someone who only reads one essay.
5. **Publish under Álvaro's domain.** Evaluate Cloudflare hosting once
   we have the first working experience. The [compiler project](LEARNING.md#after-advent--a-compiler-in-blood),
   [upstream investigations](COMPILER.md), game and synthesizer can wait.

## Checklist for each day

Keep the walkthrough short. Cover the main trick, its trade-off, one
revealing test and a recommendation for the site. Use the checklist
below as prompts when useful. Save deeper experiments for later unless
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

Use public or original fixtures. Check generated pages, videos and audio
before publishing. Personal runs can embed puzzle data or answers, even
when the input files themselves are ignored. Keep a record of credits,
including [blood-nix](https://github.com/grisetio/blood-nix),
[Bloodshot](https://github.com/anomalyco/bloodshot),
[bgpu](https://github.com/Joseluk/bgpu) and the
[mutation testing tools](day08/MUTATIONS.md) where we used them.

## Chapter notebook

**Current stop · Day 2.** The ideas below are candidates. Day 12 is the
flagship. The rest can earn their place during the walkthrough.

| Day | Blood feature to explore | Possible experience |
| --- | --- | --- |
| [1 · Dusty Shed](README.md#day-1--dusty-shed) | Borrowed input, maps and inline storage | North Pole Express terminal replay |
| [2 · Fulminating Farmland](README.md#day-2--fulminating-farmland) | Refined types, compile-time tables and SIMD | Scrub the two robots' journeys |
| [3 · Foggy Forest](README.md#day-3--foggy-forest) | Scoped concurrency and deterministic schedules | Edit a forest and watch squares appear |
| [4 · Perilous Pier](README.md#day-4--perilous-pier) | Services, typed failures and HTTP | Adapt the barcode repair desk |
| [5 · Rhythmic Factory](README.md#day-5--rhythmic-factory) | Model checking and Wasm | Reuse Midnight Diner |
| [6 · Obscured Airfield](README.md#day-6--obscured-airfield) | Layout, niches and generated code | A public cut of the Bloodshot film |
| [7 · Lava Flows](README.md#day-7--lava-flows) | Static service wiring and specialization | Explore a proof in Caldera |
| [8 · Word Pass](README.md#day-8--word-pass) | Views, integer arithmetic and mutation testing | Trace a letter backwards |
| [9 · Peaceful Parlor](README.md#day-9--peaceful-parlor) | Linear GPU resources | Play Continuity in the browser |
| [10 · Icy Expanse](README.md#day-10--icy-expanse) | Scoped arenas | Polar Relay recording, then consider a 3D port |
| [11 · Sprawling Warehouse](README.md#day-11--sprawling-warehouse) | Algebraic data types and interpretation | Step through a tiny program |
| [12 · Unfathomable Workshop](README.md#day-12--unfathomable-workshop) | Audio threads, FFI and rendering | Explore The Long Way In with sound |

### Day 1 · Dusty Shed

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

**Recommendation.** Keep the map as the teaching solution and fallback,
and the direct counters for fixed-width input. The original frequency
properties call the map directly. The four-way tie above exercises the
fast path and should select the first three arrivals for both rankings.
Scanning counters in numeric order would pick a different trio.

**Site idea.** Use a short [North Pole Express](README.md#north-pole-express)
recording with a public fixture. Ask readers to predict who wins the tie
before revealing the ranking. Save sparse sets and component storage
for the future game.
