# Advent of Blood

We're using Advent of Code to learn Blood, its standard library and the
community growing around it. A frequency counter turned into a train moving
across a terminal. That's the kind of detour worth taking.

**At the start of a day**, sketch the puzzle solution first. Look through
[ideas for later days](#ideas-for-later-days) for a question the puzzle
could help answer. Some days the solver itself will be enough.

**At the end**, add a short entry with a link to the code, a surprising
result and a question worth keeping. Move ideas into the log as we try
them. Keep setup and commands in the [README](README.md).

## Field notes

### Day 0 · The sock drawer

The [warmup](day00/main.blood) gave us a way to read a Blood signature.
What does the function return? Which services does it need? How can it fail?
`pairs` can fail while parsing. Only `main` needs the filesystem and terminal.
That separation makes the [tests](day00/main_tests.blood) tiny.

We also tried moving, borrowing and cloning values. A useful question for
any view is **who owns the storage, and what could invalidate it?** That
explains both why a push can invalidate a reference into a vector and why
a function can't lend us a view into a local string after it returns.

### Day 1 · Dusty Shed

*Blood 0.0.22 through 0.0.25*

| What we built | What we learned |
| --- | --- |
| [Frequency counter](day01/solver.blood) | Line views borrow the input. Both parts borrow the same map. A comparator closure changes the ranking, and strict comparisons preserve first-seen order on ties. |
| [Checked ID product](day01/solver.blood) | We rank by count and multiply IDs. Ordinary overflow traps. `checked_mul` lets callers handle `std.Overflow` alongside our own `TooFewIds`. |
| [Bounded collection](bounded.blood) | The owner needs a literal array length in 0.0.25. The insertion algorithm takes a mutable slice, so [the same code works with three or five slots](bounded_tests.blood). |
| [Solver tests](day01/solver_tests.blood) | `MemFs` lets us exercise the missing-input path. Two properties check conservation and the effect of appending one ID. `verify.compare` checks the rankings against stable sorts. |
| [Part 1 benchmark](day01/bench.blood) | Keep fixture construction outside the timer. Measure allocations separately from elapsed time. Timings varied too much to attribute a speedup to the compiler upgrade. |
| [North Pole Express](day01/monitor.blood) | The runtime can draw twice at one timestamp. Advancing by elapsed time keeps playback correct. Linear resources and `defer` make cleanup visible in `main`. |
| [Monitor tests](day01/monitor_tests.blood) | A virtual clock makes playback and resizing reproducible. An unchanged warm example frame allocated nothing and emitted zero bytes. |

**The experiment worth remembering.** We deliberately changed the counter
to add two on a repeat. After switching the generator to `t.vec`, the
shrinker could delete whole rows. A 67-element counterexample became
`[5, 5]`. The generator teaches the shrinker what a meaningful unit is.
Changing `>` to `>=` exposed a different bug. The totals stayed correct,
but the stable-sort comparison caught the change in tie order.

**What we discussed and still want to exercise.** Effect's success, error
and requirements channels helped us read return types, `fails` and `needs`.
We used `provide` in tests and traced terminal rendering through cell grids,
double buffering and ANSI output. We still want to build our own stateful
layers, choose a backend at runtime and see what happens when both an
operation and its cleanup fail. How much of Effect's composition and
`Cause` model would we miss in a real Blood application?

### Day 2 · Fulminating Farmland, Part 1

The [robot](day02/solver.blood) borrows a byte slice and turns each ASCII
instruction into a color. The caller adds the byte offset when parsing
fails. The refined types express two different ranges, 0–5 for a color
index and 1–6 for a movement. Reversing the direction still satisfied
both types, but the [walking test](day02/solver_tests.blood) caught it.

**What did the types cost?** With the original `match` decoder on
Apple Silicon and Blood 0.0.25, replacing
both refined return types with `u64` produced identical machine code for
the 40 instructions of the [release loop](README.md#reading-the-optimized-loop).
The byte parser still rejects unknown colors and the sum still checks for
overflow. Would the optimizer see the same bounds if the indices came
directly from a file?

**Can we do the parsing at compile time?** We can evaluate the same
`Color.from_byte` function for every possible input byte in a `const`
initializer. The resulting `[Option<Color>; 256]` occupied 256 bytes
in this build. Blood used the spare value 6 for `.None`. This is a
compiler representation detail, so the solver still matches on `.Some`.
The [decoder benchmarks](README.md#comparing-the-two-decoders) let us
test how the pattern of colors affects the benefit of the lookup.

**Would a second lookup slow us down?** We kept the byte decoder fixed
and tried precomputing all 36 movements. To repeat the experiment in a
scratch copy of [the solver](day02/solver.blood), rename the original
`distance` to `calculate` and add the following.

```blood
priv const WAYPOINTS: [Color; 6] = [.Red, .Orange, .Yellow, .Green, .Blue, .Violet]
priv const MOVES: [Steps; 36] = build_moves()

priv fn build_moves() -> [Steps; 36] {
    let moves: [Steps; 36] = [1; 36]
    for current in WAYPOINTS {
        for target in WAYPOINTS {
            moves[current.index() * 6 + target.index()] = calculate(current, target)
        }
    }
    moves
}

priv fn distance(current: Color, target: Color) -> Steps {
    MOVES[current.index() * 6 + target.index()]
}
```

The extra load depends on the decoded color. But the table occupies just
288 bytes, and the next instruction can be decoded before the previous
distance is ready. On Apple Silicon with Blood 0.0.25 the table cut solve
time by 33–38% across the three synthetic programs (median of four run
medians per version, 31 samples each, alternating run order). The mixed
932-instruction case saved about 0.24 µs. We kept the short formula in
the solver. The timing alone can't tell us how often the loads hit L1.

**Does shrinking the table help?** We tried refining `Steps` over `u8`
and kept the total as `u64`. In our Apple Silicon release binaries the
movement table shrank from 288 to 36 bytes, spanning one 128-byte cache
line instead of three. Both loops used one load per movement. ARM64's
`ldrb` zero-extends the byte, so widening it for the sum took no extra
instruction. Four alternating runs per version showed no consistent speed
advantage across the three programs.

### Day 2 · Fulminating Farmland, Part 2

**A change of algorithm exposed parallel work.** In Part 1 each distance
depends on two consecutive colors. In Part 2 the penalties telescope.
Only the largest penalty matters, so each instruction can be scored
independently. Read the [five approaches](README.md#skipping-colors-in-part-2)
alongside the [literal greedy simulation](day02/part_two_tests.blood).

The [SIMD loop](day02/simd.blood) keeps 16 maxima and reduces them once at
the end. Padding the tail with red contributes zero. Invalid bytes score
six, higher than any color, and trigger a scalar pass to find the first
bad offset. In Blood 0.0.25 the final ordinary loop over the lanes compiled
to the single ARM64 instruction `umaxv.16b`. Which other reductions will
the compiler recognize on its own?

**Can six colors fit into a 16-byte register?** The low four bits collide
for red and blue. Shifting right once before masking gives each valid
color a distinct slot. An assertion in the table builder caught the
collision at compile time when we removed the shift. A second table checks
the original byte at runtime because `b` and `c` still share a slot.

Blood 0.0.25 emitted two ARM64 `tbl.16b` instructions for the two swizzles.
On the M5 Max the 932-instruction synthetic benchmark took 32.5 ns
per solve versus 90.6 ns with the comparison decoder. Both used the same
reduction and tail handling. These are medians of three run medians with
31 samples each, excluding file I/O.

**What if the table lives in memory?** The [software gather](day02/simd.blood)
uses a full 256-byte table. In the M5 Max release binary we inspected,
the six valid entries occupied one cache line. The CPU still had to
extract the indices and load 16 individual bytes per block. In a paired
rerun on the 932-instruction fixture, the full Part 2 solve took 147.8 ns
with software gather and 32.8 ns with swizzle. This measures the NEON
implementation. A CPU with native gather would need its own experiment.

For generated tests, vary the alphabet as well as the length. Long random
programs drawn from all six colors almost always contain orange and leave
the other possible maxima poorly tested.

### Day 2 · Our first native window

The [farm replay](README.md#farm-replay) needs every stop, while the SIMD
solver can discard the order. We store two vectors of cumulative distances,
starting at zero. That costs linear space and lets us jump straight to
any instruction. The fractional part of the playhead interpolates between
neighboring stops. Seeking backward uses the same calculation as playing
forward.

The [app](day02/farm/main.blood) gives `ui.app.run` a state, a draw function
and a message handler. `Cmds.after` requests a wakeup. The elapsed time
comes from a monotonic clock, so a late timer doesn't slow the simulation.
[Tests](day02/farm/playback_tests.blood) supply timestamps directly and
route pointer and keyboard events through a headless `ui.Scene`.
How would the two robots synchronize if each waypoint took one second?

## Ideas for later days

These are invitations to experiment. Check what the pinned compiler and
libraries support when we get there.

| When a puzzle gives us… | Try… |
| --- | --- |
| A parser for nested expressions | Recursive types, `Box`, borrowed tokens and arenas. Where does inferred view origin tracking start to constrain the design? |
| A machine with legal transitions | Model states with enums or typestate. Explore refined types and revisit Design by Contract (`requires` and `ensures`) when we're ready. |
| A finite state space | Generate operations with `std.Draw`, shrink failing traces and save regressions. Can exhaustive exploration show a bad state is unreachable? What would prove progress? |
| Repeated subproblems | Compare recursion, stateful loops and dynamic programming. Try compile-time tables or code generation for a fixed rule set. |
| A large grid | Try the [CPU experiments](#cpu-experiments), including bitsets, cache locality and SIMD. |
| Independent searches | Try structured concurrency, worker pools, channels and cancellation. Test schedules deterministically and check whether shared operations are linearizable. |
| Several interchangeable strategies | Try custom traits, derives and service layers. Compare static wiring with runtime selection. Where do second-class closures get in the way? |
| A solver worth sharing | Build an HTTP endpoint with JSON, streaming progress and integration tests. Try SQLite persistence and run the same solver in a browser via WebAssembly. |
| Paths or a changing world | Make an editable visualizer with native UI, SVG or 2D drawing. Add pause, rewind and single-step controls. |
| A simulation with many interacting objects | Explore FFI, physics, particles, GPU shaders or a cellular automaton. Could the rules become a playable game? |
| A pattern we can hear or animate | Turn a trace into sound or a short film. Experiment with synthesis, springs, easing and timelines. |

### CPU experiments

Start with a simple grid operation and a reference answer. Predict what
will change, vary one thing at a time and check that every version computes
the same result. Keep input generation outside the timed loop.

- **Traversal.** Walk the same grid by row and by column. Predict how
  many useful values each cache line supplies. Compare sequential,
  strided and shuffled access to explore locality and prefetching.
- **Layout.** Compare nested vectors with a flat buffer, then an array
  of structs with separate arrays for each field. Try packing flags into
  a bitset. Which layout wins when we only read one field?
- **Cache boundaries.** Sweep working-set sizes using a randomized chain
  of dependent loads. Plot latency per access and estimate cache capacities
  from the changes *before* looking up the hardware specifications.
- **Hardware counters.** Try `blood bench --hw`. Measure instructions per
  cycle, branch misses and cache misses where available. On Day 2 the M5 Max
  reported instructions and cycles only. Try Instruments or Linux `perf`
  for more events. A missing counter tells us nothing about the hit rate.
- **Instruction-level parallelism.** Compare one dependent accumulator
  with several independent ones. Read the release assembly, check which
  bounds checks and calls remain, and compare `llvm-mca` throughput
  predictions with measurements.
- **SIMD.** Inspect a scalar loop for automatic vectorization, then try
  explicit `std.simd` operations. Test widths that leave a partial vector.
- **Multiple cores.** Split independent rows across workers. Vary worker
  count and chunk size, check for false sharing and measure where adding
  cores stops improving throughput.

## Code worth reading

Start with a concrete question in the [standard library](https://github.com/anomalyco/blood/tree/v0.0.25/std)
or [compiler](https://github.com/anomalyco/blood/tree/v0.0.25/compiler).
For example, how does the map preserve the order our tie-breaking rule relies on?

- **Testing** · Compare [Lancet](https://github.com/JRH89/lancet) and
  [Pathogen](https://github.com/drj613/pathogen) against our hand-written mutations.
- **Creative coding** · Explore [Bloodshot](https://github.com/anomalyco/bloodshot)
  for filmmaking, [Fulcrum](https://github.com/OneNoted/blood-fulcrum) for
  physics and [Pulse](https://github.com/michidk/pulse) for games.
- **Discovery** · Revisit [Awesome Blood](https://github.com/neiii/awesome-blood)
  before building a library from scratch. If the same gap keeps coming up,
  consider extracting a package from our experiments.
