# Advent of Blood

We're using Advent of Code to learn Blood, its standard library and the
community growing around it. A frequency counter turned into a train moving
across a terminal. That's the kind of detour worth taking.

**All twelve days complete.** The [season retrospective](RETROSPECTIVE.md)
looks back at the original questions, the projects and the experiments
we want to pursue next. The notes below preserve what we knew each day.

**At the start of a day**, sketch the puzzle solution first. Look through
[ideas for later days](#ideas-for-later-days) for a question the puzzle
could help answer. Some days the solver itself will be enough.

**As we solve**, keep practicing verification alongside the day's Blood
topic. Before writing a property, name a plausible bug. Which inputs
would expose it? Which wrong answers could still satisfy the property?
Predict which tests will catch a small mutation, then try it. If it
survives, check whether it changes the answer at all before changing the
generator or property. Keep a useful shrunk example as a regression test.

**When Blood surprises us**, save the smallest reproduction in
[Compiler follow-ups](COMPILER.md). At the end of Advent, rerun those
examples on current Blood and decide which warrant an issue or a pull
request.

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
| [Bounded collection](lib/bounded.blood) | The owner needs a literal array length in 0.0.25. The insertion algorithm takes a mutable slice, so [the same code works with three or five slots](lib/bounded_tests.blood). |
| [Solver tests](day01/solver_tests.blood) | `MemFs` lets us exercise the missing-input path. Two properties check conservation and the effect of appending one ID. `verify.compare` checks the rankings against stable sorts. |
| [Benchmarks](day01/bench.blood) | Keep fixture construction outside the timer. Measure allocations separately from elapsed time. Timings varied too much to attribute a speedup to the compiler upgrade. |
| [North Pole Express](day01/monitor/main.blood) | The runtime can draw twice at one timestamp. Advancing by elapsed time keeps playback correct. Linear resources and `defer` make cleanup visible in `main`. |
| [Monitor tests](day01/monitor/monitor_tests.blood) | A virtual clock makes playback and resizing reproducible. An unchanged warm example frame allocated nothing and emitted zero bytes. |

**Second Advent.** The [direct counters](day01/direct.blood) brought us
back to insertion order. [Try the four-way tie](README.md#north-pole-express)
before reading the [measurements](SECOND_ADVENT.md#day-1--dusty-shed).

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

### Day 2

**[Fulminating Farmland](https://adventofcode.com/2026/day/2) · Blood 0.0.25**

The most useful question was **what can we afford to forget?** The robot
in Part 1 only needs its current color and the running total. In Part 2
we can forget the instruction order and even the counts of individual
colors. The [farm replay](README.md#farm-replay) keeps every stop so we
can drag the timeline in either direction.

#### Which mistakes can the compiler catch?

The [solver](day02/solver.blood) borrows a byte slice. `Color.from_byte`
returns an `Option<Color>`. The caller knows the offset, so it can turn
an unknown byte into a useful `InvalidInstruction` failure. After parsing,
`ColorIndex` restricts positions to 0–5 and `Steps` restricts moves to 1–6.
A repeated color costs a full lap. Taking one step first gives us
`(target + 5 - current) % 6 + 1` without unsigned underflow.

In a scratch experiment we tried three ways to express the same rule.

| Experiment | What happened |
| --- | --- |
| Call a function with a false `requires` using literal arguments | An ordinary call compiled and trapped at runtime. Blood blamed the caller. A broken `ensures` blamed the callee. |
| Make the same invalid call in a `const` initializer | The compiler evaluated the call and rejected the constant. |
| Assign `6` to a `ColorIndex` | The checker rejected it. For an unknown `u64`, a guard such as `n < 6` established the range. `ColorIndex.check(n)` gave us an `Option`. |

Reversing the direction still satisfied both refined types. The
[walking test](day02/solver_tests.blood) caught it by checking all 36
transitions. The types prove the range. Walking the cycle checks the rule.

<details>
<summary>Part 1 experiments · Assembly, compile-time tables and cache lines</summary>

**What did the types cost?** We replaced both refined return types with
`u64` in the original `match` version. On Apple Silicon, Blood 0.0.25
emitted identical machine code for all 40 instructions in the
[release loop](README.md#reading-the-optimized-loop).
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

</details>

#### The insight that made SIMD possible

Number the colors in greedy order, `r v b g y o`, from 0 to 5. Every
move could earn six steps. The penalty for changing colors is the
difference between their numbers. Going from red through violet to blue
loses `1 + 1` steps. Skipping violet loses `2`. The intermediate terms
cancel, so the whole program earns **six times its length minus the
largest penalty present**, with zero penalty for an empty program.

That turns a sequence of decisions into independent lookups and a maximum.
We kept [five implementations](README.md#skipping-colors-in-part-2).
The CLI uses two SIMD register lookups per 16 bytes. Red pads the last
block with zero penalties. Invalid bytes score six, so even one bad byte
survives the maximum and triggers a scalar pass to locate it.

**Test the information a reduction throws away.** A correct maximum can
hide a wrong value in another lane. We [checked every byte before
reduction](day02/part_two_tests.blood), then compared complete programs
against a robot that literally tries all six distances on every move.
Varying the generator's alphabet proved important. Almost every long
program drawn from all six colors contained orange and yielded the same penalty.

<details>
<summary>Part 2 experiments · Swizzle, software gather and ARM64 instructions</summary>

The [SIMD loop](day02/simd.blood) keeps 16 maxima and reduces them once
at the end. The compiler turned the final ordinary loop over the lanes
into a single ARM64 instruction, `umaxv.16b`.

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

</details>

#### Our first native window

The [entry point](day02/farm/main.blood) moves the model into `ui.app.run`.
The callbacks follow a pattern familiar from Elm, with a twist.
[Drawing](day02/farm/view.blood) borrows the model for reading. The message
handler borrows it exclusively and queues commands. The compiler rules out
advancing the playhead through that read borrow, though a draw function
can still read the clock. Calling `cmds.after` queues a `ui.Effect.After`
value for the runtime to interpret. That gave us a small example of
deferred work in an eager language.

**Where does a drag callback live?** The [slider](https://github.com/anomalyco/blood/blob/v0.0.25/pkg/ui/kit/slider.blood#L179-L212)
can construct keyboard messages during layout. For a drag, Blood runs a
[probe draw](https://github.com/anomalyco/blood/blob/v0.0.25/pkg/ui/view.blood#L1651-L1666)
to invoke the handler with the new pointer coordinates. A capturing closure
only needs to live for that call. Our [headless test](day02/farm/playback_tests.blood)
reproduced a subtler problem. After a drag, Right moved from 3 to 3.06 because
the slider had focus. Clearing focus after seeking restored whole moves.

**One clock, two routes.** [Playback](day02/farm/playback.blood) queues a
wakeup with `Cmds.after`, then advances by measured elapsed time. The
handler passes the timestamp into `update`, so tests control time without
sleeping. Two vectors of cumulative distances cost linear space and give
us constant-time seeking.

At playhead `1.25`, one move is complete and a quarter of the next move's
time has elapsed. We derived smoothstep, `3t² − 2t³`, by fixing the
endpoints at 0 and 1 and requiring zero velocity at both. It maps
`0.25` to `0.15625`, putting the first robot at
`6 + (8 − 6) × 0.15625 = 6.3125`. We also derived smootherstep,
`6t⁵ − 15t⁴ + 10t³`, for zero endpoint acceleration. The app uses the cubic.

#### What to carry forward

- Keep a literal implementation when optimizing. It gives generated tests
  an independent way to catch mistakes in a clever derivation.
- Check assumptions against the emitted code. Shrinking a table saved
  space, but the timing didn't show a consistent speedup. We still need
  hardware counters to test our cache-hit predictions.
- Pick the representation for the question. The solver needs one answer.
  The replay needs random access to two histories. What should we store
  if a future simulation is too large to keep every frame?

### Day 3 · Foggy Forest

*[Puzzle](https://adventofcode.com/2026/day/3) · Blood 0.0.25*

**Which work can we skip?** The [scalar solver](day03/solver.blood) skips
empty starting cells and stops at the first missing corner. The [packed
solver](day03/bit_parallel.blood) checks 64 possible starts at once. We also
tried reading all three corners unconditionally. On a half-full shuffled
grid this ran faster despite executing more instructions. The advantage
disappeared on a checkerboard at the same density. The assembly and timing
support a branch prediction explanation. We couldn't measure branch misses.

**Which side owns a square?** Exactly one clockwise edge has `dx > 0`
and `dy >= 0`. [Part 2](day03/part_two.blood) gets the second condition
for free by visiting trees in row order. A bounding box of span k admits
k such vectors. That gave our [tests](day03/solver_tests.blood) a counting
formula for full rectangles, alongside rotation invariance and an exhaustive
check of all 65,536 forests on a 4×4 grid. Allowing vertical edges survived
rotation but double-counted the smallest aligned square.

**Where does concurrency help?** [Scoped tasks](day03/parallel.blood)
borrow the whole forest, split the starting indices and return local
counts. Splitting the indices in half gave one worker about 75% of the
pairs. Dynamic chunks let workers take more work as they finished.
We [tested the split](day03/parallel_tests.blood) with seeded VM fibers
and the real thread pool. We also traced atomics, acquire/release ordering
and mutex parking through the standard library and ARM64 assembly.

**From replay to editor.** The [grove](README.md#foggy-forest-editor) stores
nine `u16` row masks per undo snapshot. A drag is one edit even when it
crosses many cells. The [board](day03/grove/board.blood) maps pointer
coordinates back to cells, and the [model](day03/grove/model.blood) fills
gaps between pointer samples. Drawing uses cached corners. Swapping two
corners preserved every count but drew a crossed outline, so we now check
the order of the corners too.

**What did the callback cost?** In the counting loop the optimizer discarded
the unused square and inlined the increment. The editor build kept an
indirect call and passed all four corners. Check each caller separately.

**Question to keep.** If the map grew too large to rescan after a click,
could we update just the squares touching the edited cell and check every
edit against a full rescan?

### Day 4 · Perilous Pier

*[Puzzle](https://adventofcode.com/2026/day/4) · Blood 0.0.25*

**Which two stripes disagree?** Two known colours at positions 10 and 40
rule out every period that divides 30 if the colours differ. Our two
[`PeriodCheck` implementations](day04/solver.blood) look for that conflict
in different orders. Walking one slot at a time needs only the first known
colour in that slot. On the real 20,000-byte barcode, rejecting all 1,519
shorter periods took just 11,928 byte visits. Verifying the winner took
20,000. We put `@budget` on private [test helpers](day04/solver_tests.blood)
to catch allocation regressions while keeping the solver eligible for inlining.

**Can the generator know the answer?** A solver that always returned one
survived both of our inequality checks. Our `std.Draw` implementation keeps
one complete copy of a program whose last colour appears nowhere else in
that copy. Every shorter period conflicts at that final stripe. We can
damage the repeated tail freely. Giving the tail its own `t.vec` let Blood
shrink the failure to `or`.

**Who preserves the invariant?** Blood accepted a slice refinement
declaration but rejected both constructors. A [borrowed barcode](day04/barcode.blood)
with a private field lets us validate once. Concatenation preserves validity,
and there's no empty identity, so valid barcodes form a semigroup. The
solver returns `std.NonZeroU64` and checks the upper bound with `ensures`.
Thinking through that contract exposed an empty document that skipped
validation entirely.

**Who checks the contract across HTTP?** Renaming `program` in the
[JSON response](day04/web/api.blood) broke the browser while the generated
client and server still agreed. Our [HTTP test](day04/web/api_tests.blood)
now checks the keys the browser actually reads. We also followed a request
through middleware, the reactor, its timer wheel and a bounded worker pool.
The [shutdown test](day04/web/worker_tests.blood) holds a worker busy, fills
the queue and checks that accepted repairs finish after shutdown begins.
Closing the pool before joining wakes idle workers. A trap skips that cleanup.

**Question to keep.** The [repair desk](README.md#perilous-pier--barcode-repair)
uses Blood for the API and JavaScript for the period inspector, pixel-art
harbour and six-note sonification. How much of that interaction could we
[share with a native app](#one-app-on-native-and-web)?

### Day 5 · Rhythmic Factory

*[Puzzle](https://adventofcode.com/2026/day/5) · Blood 0.0.25 · [Midnight Diner](README.md#midnight-diner)*

**Which histories can we forget?** For *at most* three presses, the first
visit in [breadth-first order](day05/solver.blood) leaves the most moves
available. For *exactly* three, the depth matters. Both the example and
our input let us pad shorter paths with a button that leaves zero alone.
The [single-button test](day05/solver_tests.blood) caught the bug they
missed. With only `[9]`, the two sums are 1107 and 999.

**How can we rule out a display?** The four-digit limit gives us 10,000
states. [Forward search](day05/part_two.blood) found 8,793 reachable ones
on our input. [Backward search](day05/reverse.blood) agreed for every
target. A prefix sum packs the predecessor lists into one array, and
the counts buffer becomes the write cursors. For `[2] [*2]`, only 3 and
6 can lead to 6. Their complement contains zero and stays closed under
both buttons. That proves 6 unreachable even though the complement
includes many other unreachable displays.

**What makes a proof trustworthy?** The [microwave model](day05/model_tests.blood)
and the interpreter originally shared a transition function. We split out
[a reference specification and a device adapter](day05/conformance_tests.blood)
so a broken implementation could disagree with the model. For the public
example, Blood checked 48,240 transitions from 8,040 reachable displays.
The parser is shared, so malformed labels still need separate tests.

**When does a display hide relevant history?** On a microwave with just
`[9]`, the first self-loop at 9999 happens on press five. The
[hidden-counter experiment](day05/refinement_tests.blood) shows how
`try_refine` catches a reset on press six using snapshots. A reset on
press 100 exceeds the 64 realizations allowed per display in Blood 0.0.25.
We counted commands externally and included the count in the model,
grouping counts of 100 or more together. Conformance then returned a
100-press witness without needing access to the firmware counter.

**What gets lost when we drop self-loops?** The same displays remain
reachable. But if a button that leaves zero unchanged disappears, we can
incorrectly prove that every run eventually leaves zero. The
[liveness tests](day05/liveness_tests.blood) replay the loop and check
what changes under weak fairness. Even a fair sequence can miss eight
forever by alternating both buttons at 8888.

**Who owns a timer?** The native window and web island each schedule a
delayed message. The [shared update function](day05/lab/state.blood)
decides whether its token still matches the current playback. This lets us
test pause and Back without sleeping in either runtime.

**What can we safely retry?** When the Wasm output buffer was too small,
the first press of `[9]` had already changed the display. Replaying the
event produced 99. [`bw_flush`](day05/lab/wasm.blood) copied the saved DOM
patch without executing the action twice. A separate generation counter
in [`std.hot`](https://github.com/anomalyco/blood/blob/427981f4d5a53da52eaa1f70b75170bd23c2de46/std/hot/rt.blood#L17-L24)
protects a reused handle slot from an old caller.

**Question to keep.** What is the smallest piece of history we need to
retain for the next decision? The answer changed between finding a route,
proving progress and testing a device with hidden state.

### Day 6 · Obscured Airfield

*[Puzzle](https://adventofcode.com/2026/day/6) · Blood 0.0.25 · [Bloodshot film](README.md#obscured-airfield--a-bloodshot-film)*

**Which distances matter?** [Part 1](day06/solver.blood) starts a single
BFS at all four corners. Only the centre maximizes the distance to the
nearest corner, so the last light dequeued wins. [Part 2](day06/part_two.blood)
keeps two distance tables from adjacent corners. Opposite corners would
give redundant information. Subtracting the two distances recovers the
column, then the row. We only need coordinates for four lights.

For each [symmetry of the square](day06/geometry.blood), one anchor fixes
the translation and two check it. On our input two different locations
had identical Manhattan distances to all three anchors. Checking their
distances to the corners independently eliminated one.

**Which incorrect solution still passes?** Every interior light has four
neighbours, so picking the first one works on the 3×3 example. The
[5×5 regression and shuffled grids](day06/solver_tests.blood) expose it.
Making every transform the identity survived 1,000 inverse round trips.
The [known images of an asymmetric point](day06/part_two_tests.blood)
caught it. When testing two functions against each other, include an
expectation that neither function helped produce.

**Follow one load.** `Map.ensure` gives each ID an insertion index.
`values_view()` borrows the dense buffer. On ARM64 a light occupies
20 bytes, aligned to four. The allocator aligns the base, the compiler
lays out fields and the stride keeps every element aligned. The release
loop used `madd` for `base + 20*i` and a scaled `ldr` for `4*slot`.
Slot 3 of light index 2 was exactly 52 bytes into the buffer. Blood's
[buffer allocator](https://github.com/anomalyco/blood/blob/427981f4d5a53da52eaa1f70b75170bd23c2de46/std/rt/buf.blood#L3067-L3091)
gave a separate `Vec<Light>` capacities of 4, 9, 19 and 38. We saw the
address change at each growth.

**What did we actually measure?** A typed load promised LLVM four-byte
alignment. A byte-buffer read promised one. Both became one ordinary load
on this Mac. Touching one byte per 16 KiB page made an entire 256 MiB
mapping resident. We distinguished page faults from TLB and data-cache
misses, followed stack frames through calls and compared field order,
padding, endianness, tagged integers and IEEE 754 encodings.

- [False sharing](README.md#false-sharing) made adjacent relaxed atomic
  counters about as slow as one shared counter. Padding cut the median
  from 5.47 ms to 0.81 ms. Sliding two adjacent counters exposed a 64-byte
  contention boundary despite the 128-byte line size reported by macOS.
- [Real input](README.md#measuring-both-parts) on the M5 Max took 32.14 µs
  to parse, 4.79 µs for Part 1 and 9.87 µs for Part 2. The separately timed
  combined median was 45.43 µs over 31 samples, excluding file I/O.
- `Option<Colour>` fit in one byte and a `NonZeroU64` match compiled to
  the same instructions as a manual zero check. The
  [compiler follow-ups](COMPILER.md) record where our predictions failed.

**Can we render a simulation backwards?** The [spring model](day06/film/springs.blood.in)
bakes poses at 120 Hz. Bloodshot's [painter](day06/film/view.blood.in)
samples them by time, while the [score](day06/film/sound.blood.in) follows
the same cues. Rendering three frames in reverse order produced identical
PNGs. Computing seconds in `f64` before narrowing to `f32` fixed a
one-frame discrepancy at a chapter boundary.

**Question to keep.** For a longer interactive simulation, how often
should we checkpoint state to balance memory against the cost of seeking?

#### Return to Day 6 · Bloodshot

- [ ] Walk through the [film](day06/film/main.blood.in) from a timeline
  sample to a rendered frame. Follow the shutter samples through the
  painter and try a small 3D scene.
- [ ] Recheck the four failures from `./scripts/bloodshot check` on the
  [pinned revision](https://github.com/anomalyco/bloodshot/tree/96c4383426c12df3f2dc7ea21c915391206dfa78)
  and on current upstream. On the M5 Max, wide triangles self-shadowed
  and two HEVC preview colour tests failed even without our film. Check
  Rec. 709 versus sRGB on readback. The MetalRT band test passed on
  isolated reruns. Investigate it under the full suite before drawing
  conclusions. The exported film passed its own picture and audio checks.
- [ ] When Advent and Bloodshot can use the same Blood release (currently
  0.0.25 and 0.0.23 respectively), revisit the [launcher](day06/film/run.sh).
  See whether we can share a toolchain, import the solver directly and
  drop the namespace rewriting and `.blood.in` staging. Verify both
  solver tests and deterministic rendering after any simplification.

### Day 7 · Lava Flows

*Blood 0.0.25 · [Run the solvers and Caldera](README.md#day-7--lava-flows)*

**What does one instruction mean?** In Part 1 it defines a location.
We followed dependencies backwards from `SHOVEL`. An absent memo entry,
`Visiting` and `Resolved(Point)` gave us the three states of a depth-first
search. The [resolver](day07/solver.blood) saves a map index across
recursive calls because an insertion can move the underlying storage.
The index stays valid while we only append.

**How do we test work we avoided?** The [generator](day07/generator_tests.blood)
starts with the answer and grows instructions outwards. A tree never
reuses a dependency, so a solver with the cache disabled could still pass.
We gave two branches the same dependency and used a
[counting layer](day07/solver_tests.blood) with `Cell<u64>` to observe one
evaluation of each reachable name and zero of an unused name. In our
ARM64 release experiment, the silent service and the generic trait both
compiled away. The empty callback left an indirect `blr x9` in the resolver.

**What changes if each line is an equation?** Now repeated definitions
carry information. We kept every row and put `X` last so a pivot there
isolates it without back substitution. An intermediate product overflowed
in Bareiss elimination. [Cancelling common factors](day07/elimination.blood)
before multiplying rows let us finish with checked `i64` arithmetic.
The system had 791 equations, 887 variables and **96 free directions per
coordinate**, yet every solution agreed on `X`.

**Can we prove just the answer?** We [pruned](day07/equation_graph.blood)
197 rows, tracking each name with a count and the XOR of its row indices.
On the remaining graph, [BFS](day07/certificate.blood) propagated signed
powers of two. Scaling by 64 gave integer weights. A separate verifier
summed the original equations and checked every unwanted coefficient
vanished. A [forged weight](day07/certificate_tests.blood) failed even
when all the right-hand sides were zero. The certificate establishes
what `X` must be **if a solution exists**. Dense elimination also checks
for contradictions elsewhere. That was the first edition's default.
The [second pass](SECOND_ADVENT.md#day-7--lava-flows) added a sufficient
condition for consistency and kept elimination as the fallback.

**Where did the 96 freedoms go?** A spanning tree on 594 equations uses
593 of the 689 edges. Each extra edge closes a loop. Send a change around
that loop and every equation stays balanced. [Caldera](README.md#caldera--an-equation-graph-on-the-gpu)
lets us move one such parameter and see why `X` stays put.

**From a wire to a pixel.** A [shared Blood scene](day07/caldera/scene.blood)
emits marks for native Metal and WebAssembly. On the web, one instanced
draw expands each wire into a rectangle. The rasterizer interpolates local
coordinates. The [fragment shader](day07/caldera/shaders.blood) measures
distance to the segment, uses `fwidth` and Day 2's `smoothstep` to soften
the edge, then outputs premultiplied colour. A zero-length wire draws a
dot. The [picker](day07/caldera/picking.blood) uses the same geometry to
tell the two sides of a bent pair apart.

**One failure worth keeping.** Disabling WebGL exercised only one route to
Canvas. A shader could fail to link while the host reported that it had
processed commands. We checked for a linked program and deliberately broke
a shader to verify that the fallback still drew the graph.

**Answered on the second pass.** Can we pair the fast certificate with
a proof that a solution exists? Yes. The tree edges, root and pruned
variables account for a pivot in every row on our input. A future
exercise could construct one complete assignment and check every original
equation explicitly.

### Day 8 · Word Pass

*Blood 0.0.25 · [Run both parts and the benchmarks](README.md#day-8--word-pass)*

**What survives a push?** Even after reserving enough capacity, Blood
rejected a push while a slice of the same vector was still in use.
The [Part 1 loop](day08/solver.blood) keeps an index and copies one
`u8` before each push. As on Day 7, appending preserves earlier indices.
The [parser](day08/request.blood) borrows the seed from the input.
Its namespace controls construction and mutation of `Request`, so the
solver can rely on a seed of at least two ASCII letters and a checked
half-open range.

**Where did this letter come from?** Step `n` ends at the triangular
number `T(n) = n(n + 1)/2` among appended letters. Its last letter came
from position `n` in the original one-based numbering. For appended
position `d`, [Part 2](day08/part_two.blood) jumps to `n + (T(n) - d)`.
Counting completed steps at `d - 1` lets us use `u64.isqrt` exactly.
Our [boundary test](day08/part_two_tests.blood) preserves two adjacent
positions that the floating-point formula assigned to the same step.

Each jump roughly halves the number of significant bits in the position.
The first real lookup went from 47 bits to 25, 14, 9, 6, 4 and finally 3.
With fixed-width arithmetic, a lookup takes O(log log p) jumps and constant
extra space. All 16 letters took five or six jumps each. The result fit
inline in Blood's `str` and the solver made no heap allocations.

**Second pass.** [Follow the fold](README.md#follow-the-fold) shows why
adjacent letters can share the same inverse step. Inside one reversal,
increasing the destination by one decreases the source by one. At the
next boundary we split and start again. That reduced the real Part 2
from 91 lookups to 16. A visitor takes a `Run` by value. The solver
ignores it, the benchmark counts it and the demo records it.

**What can a passing test hide?** Copying forwards still preserved every
shorter prefix. The [reference](day08/solver_tests.blood) caught it and
Blood shrank the failure to seed `ba` and length four. When we made both
implementations truncate before reversing, they agreed on all 1,000 cases.
The prefix property caught the mistake on its second case.

**What did the community tools add?** [Lancet and Pathogen](day08/MUTATIONS.md)
showed that our swapped-label test could pass even with label validation
disabled. Changing `Seed` to `Sled` held the width and payload fixed.
That one assertion also caught a wrong error line. Pathogen's remaining
survivor led to a proof. No square is 2 modulo 8, so changing `8k + 1`
to `8k + 2` cannot change its integer square root.

**Question to keep.** When a test rejects an input, what else could have
caused the same failure? Try changing just one rule while preserving
every other part of a valid example.

### Day 9 · Peaceful Parlor

*Blood 0.0.25 · [Circuit repair](README.md#day-9--peaceful-parlor) · [Play Continuity](README.md#continuity)*

**What changed five tiles away?** Part 1 [deduces a trace](day09/trace.blood)
from two four-bit masks, one for required connections and one for blocked
directions. A repaired tile can only change its four neighbours' clues.
The [stack](day09/solver.blood) and queue reached the same fixed point
as repeated scans. Each tile enters the worklist at most once.

In the [larger example](day09/part_two_tests.blood), we joined paths of
79 and 13 tiles. Connecting their far ends would have closed a 92-tile
loop, stranding six other tiles.
One endpoint was five steps from the repair. Its four neighbours were
unchanged, yet its orientation was now forced. [Union-find](lib/union_find.blood)
turns that global fact into one more blocked direction for the same
deduction function. On the real board, [Part 2](day09/part_two.blood)
filled all 1,989 gaps in ten passes without guessing. A board that stalls
returns `Unresolved`.

**Why revisit sweeps?** In the first pass we timed five release runs of
31 samples each on the M5 Max, including a board reset per repair.
Repeated scalar sweeps took 802.50 µs, the queue 211.11 µs and the
growing stack 175.17 µs. Reserving the entire stack took 163.50 µs
and 156,808 allocated bytes compared with 131,160 for the growing
stack. In the second pass we could process 16 tiles at once with two
swizzles. Four sweeps did most of the work before the worklist took over.

**Second pass.** A general graph needs connectivity queries. Here each
unfinished component has two loose ends. [Pair those ends](day09/endpoints.blood)
and only the two surviving entries need updating after a join. The real
board had 1,989 gaps, including 329 isolated tiles. Counting those twice
gives 2,318 loose ends and 1,159 paths.

**What the scores missed.** In a scratch copy we wrote `mate[b] = b`
instead of `mate[b] = a`. All 1,000 reflected and shifted cases still
passed on the packed path. On the real board the mutation triggered the
slower fallback, which would also pass an answer check. Checking that
both endpoints name each other after **every** join failed on seed 0.
The first reduced replay ran out of tape after the fix because the
correct solver reached more random draws. Drawing all seven choices
before the first assertion made that witness replayable.

**What if the input contradicts itself?** An independent review found
this board by fuzzing a C model. We reproduced the trap in release Blood.

```text
.7.....
.......
....J..
```

A gap can collect a third edge before we visit it again. The path count
reached zero while another join was pending. Subtracting one trapped
before the tile check could report the contradiction. The [guard](day09/endpoints.blood)
now returns control to Union-Find before that join. The [regression](day09/packed_tests.blood)
checks that the original and optimized solvers report the same bad tile.

**Could a solver that did nothing pass?** Every recovered tile would be
correct, and both scan orders would agree. Our [generator for damaged
rings](day09/solver_tests.blood) always erases a corner we know must be
recovered. We also enumerate all six shapes for each remaining gap to
check that the solver really reached a local fixed point.

**What should the GPU interpolate?** In [Continuity](README.md#continuity),
the four corners of a square are all equally far from its centre.
Interpolating their distances would give that same distance everywhere.
Instead, our [WGSL vertex shader](day09/continuity/circuit.wgsl) rotates
local coordinates. Rotation at a fixed angle is linear, so the rasterizer
can interpolate those. The fragment shader then measures distance and
shades the copper. A [pixel test](day09/continuity/capture.blood.in)
at 110 ms caught a mutation that jumped straight to the final angle.

**When does a draw see a write?** Blood's linear types make us present
or discard each acquired frame. GPU completion is a separate question.
On Metal, [bgpu stages writes](https://github.com/Joseluk/bgpu/blob/320d8dc0f6cac5428bd3a4b7a96ba4095af1cdbd/pkg/bgpu-core/queue/write.blood)
and submits them before the recorded draws. Our two-triangle experiment
wrote red and then blue to one offset. Both triangles came out blue.
Separate dynamic offsets worked, with 256-byte alignment on our device.
The game binds one storage array and indexes 16-byte records by instance.

**Why does a generated puzzle have exactly one solution?** We gave the
player a clue the Advent puzzle withholds. A switch keeps its shape
when rotated. In row-major order, the north and west contacts determine
at most one orientation for a straight or elbow, up to a half turn for a
straight. A [generated Hamiltonian path](day09/continuity/generator.blood)
proves existence. Rotating distinct tiles once gives an exact par, which
an [independent test](day09/continuity/generator_tests.blood) recovers
from the scrambled board alone.

**How much work did pruning save?** Every strategy used the same
pre-shuffled neighbour order. A `u64` holds the remaining cells, so a
recursive call gets its own mask and can overwrite the unused tail of the
route. On 5 × 3, forcing moves saved 400 recursive calls across 128 seeds
but took about the same time as degree pruning alone. We kept the simpler
rule and the [five-way benchmark](day09/continuity/route_bench.blood).

**Question to keep.** If two levels take the same minimum number of turns,
what makes one harder to solve?

**After Advent.** Explore that question in an original game. Try more
procedural generation techniques, hints that explain a deduction, and
progression that teaches players to spot it themselves.

### Day 10 · Icy Expanse

*Blood 0.0.25 · [Maze solvers and benchmarks](README.md#day-10--icy-expanse) · [Run Polar Relay](README.md#polar-relay)*

**When can we forget a whole maze?** In [Part 1](day10/solver.blood),
each robot gets its own commands. We kept exploring after finding its
shelter to check that the maze contained no other robot or shelter.
Once a region contributes its total, we can release its padded grid and
BFS queue together. Blood rejects a slice that escapes its `std.mem.Arena`.
The [storage benchmarks](README.md#how-often-should-we-reset-the-arena)
gave us no clear speed winner, so we chose the shortest useful lifetime.

**What does a pair tell us about twelve robots?** In Part 2, everyone
hears the same command. A wall lets a robot stay still, and a robot can
leave its shelter again. Any winning broadcast also solves every pair.
Reverse BFS gives [exact distances for each pair](day10/broadcast.blood).
Their maximum gives [A*](day10/astar.blood) a lower bound. In Region 2,
the hardest of 66 pairs needed 19 commands. The group needed 25.
Out of `17^12` possible position tuples, A* expanded just 664. In one
tiny counterexample every pair can finish, yet no single broadcast
solves the triple.

**How small can a failing maze get?** Using the live queue tail as a
BFS layer boundary gave every reachable shelter distance one. Blood
shrank a [generated wall maze](day10/solver_tests.blood) to `@.S`.
Closing an A* state on first insertion also looked plausible. It gave 15
commands on a [13-command maze](day10/broadcast_tests.blood). We now keep
the best cost and skip stale heap entries on pop. Independent forward BFS
checked 1,936 tiny pairs and 512 triples. The [replay tests](day10/replay_tests.blood)
also check every move of each solvable triple, including blocked robots.

**Why did two robots take longer than twelve?** Region 5 had 1,151
positions per robot. Building an entire table to read one distance meant
visiting 1,324,801 states. [Bidirectional BFS](day10/pair_search.blood)
grew the smaller frontier one complete layer at a time and met after
285 forward and 169 backward layers. A* with individual distances expanded
fewer states but took twice as long. Packing four BFS labels per byte cut
storage by 75%, but the byte version won all eight paired timings.

**How do we watch a shortest path?** The [replay](day10/replay.blood)
records the parent and command whenever A* improves a path. It walks
back from the goal, reverses the commands and plays them on the original
grid. A robot turning green can still leave its shelter. Try stepping
backwards from the finish to see which wall lets a teammate wait.

**Where did the triangles come from?** [Polar Relay](day10/relay/scene.blood.in)
builds a rover, a pine tree and an ice wall from the same bevelled solid.
Blood supplies 64 bytes per instance. The [vertex shader](day10/relay/world.wgsl)
generates 40 triangles per solid, projects them onto the camera axes and
puts depth in `w` for perspective division. The [overview markers](day10/relay/hud.wgsl)
multiply their offsets by that same `w` so they stay legible as we zoom out.

**Who can see this point?** The [renderer](day10/relay/gpu.blood.in)
asks twice. The sun's depth map tells us whether a point receives direct
light. The camera's depth buffer tells us whether we see it. The fragment
shader takes the cross product of world-position derivatives to recover
a face normal. It combines Lambert diffuse light, Blinn–Phong highlights,
ambient light and a bright rim. Filtering shadow comparisons softens shadow edges.
Four-sample MSAA smooths triangle edges. We worked through reversed-Z
on paper and kept conventional depth in the renderer.

**Question to keep.** How much can we afford to spend computing a
lower bound before it costs more than the search it saves?

#### After Advent · One millisecond for all twelve days

**Update after Day 12.** The [whole-sequence benchmark](RETROSPECTIVE.md#the-millisecond-we-thought-day-10-had-cost-us)
at `a2bac17` met this target on our inputs. The [integrated run](SECOND_ADVENT.md#the-whole-advent)
repeated the experiment on `master`'s optimized solvers.
The earlier experiments below explain how we got there.

Aim to finish both parts of all twelve days in under 1 ms on one thread.
Load the inputs before timing, include parsing, share work between parts
and check every answer against the original solvers. Measure the entire
sequence together. The following experiments ran separately on the M5 Max.

- Days 1–8 took 463 µs together in the local prototypes. Start with
  Day 3's bit-parallel square counting and Day 7's sparse certificate.
  Those two changes alone brought the sequence below a millisecond.
- In a separate three-run comparison, the tree experiment reduced Day 10
  from 9.89 ms to 2.49 ms for both parts, including parsing.
  Every real robot maze was a tree. Its unique route must occur as a
  subsequence of any successful broadcast. For two routes of lengths
  `a` and `b`, subtract their longest common subsequence length from
  `a + b`. That gives a lower bound of 444 commands in Region 5. The
  actual 454 shows the cost of commands that move a robot trying to wait.
- The prototype projects branches onto their route junctions and uses
  bit-parallel LCS on reversed routes for suffix queries. Combining the
  bound with individual distances keeps successor priorities in
  `{f, f+1, f+2}`, so three rotating buckets suffice. Region 5 took
  127 µs including route extraction and LCS setup. It agreed with the
  exact searches on all 86 real pairs and 1,024 tiny tree pairs.
- Next, can we avoid building all of Region 4's pair tables? Before
  adopting the prototype, handle cycles with the existing solver, preserve
  typed failures and test longer random routes across 64-bit word boundaries.
  The local experiment notes and runners remain under
  `.blood/optimisation-95ef6dc/` and `.blood/day10/sub-ms-88c2dd0/`.

**Second pass · What did the weaker bound cost?** In Region 2 we kept
the same heap, robot order and larger-`g` tie-breaker, changing only the
pairs used by the estimate. The two longest routes (robots 1 and 7,
zero-based, breaking ties by input order) cover 21 pairs. This expanded
885 states versus 664 using all 66 pairs. The [specialized search](day10/anchors.blood)
also changed the queue and ordering. It expanded 980 states. All three
needed 25 commands. These counts exclude the goal and stale entries.

Region 4 now builds [route bounds](day10/tree_group.blood) from the
unique parent of each tile instead of running reverse BFS for each pair.
Region 5 uses [packed LCS](day10/tree_pair.blood). When we dropped the
borrow between words, [the scalar oracle](day10/trees_tests.blood) failed
on seed 0. Its first match is deliberately beyond the first 64 columns.
Replaying the same tape passed after restoring the subtraction.

### Day 11 · Sprawling Warehouse

*Blood 0.0.25 · [Run the warehouse program](README.md#day-11--sprawling-warehouse)*

**Who owns the source?** The [lexer](day11/lexer.blood) borrows a
`view str`. Tokens carry half-open byte spans. Blood tracked that borrow
through the [parser](day11/parser.blood) and rejected a parser returned
from a function that owned its source locally. The finished instructions
contain only numbers and enum tags. We can discard the text and run the
same program with different initial values.

**Which error comes first?** With one token of lazy lookahead, the parser
can reject the `=` in `if acc = hello` before lexing `hello`. Another
surprise came from recovery. When the cached token is a newline, the
lexer is already on the next line. Skipping to the next newline again
loses an instruction. Blood [shrank that mistake](day11/parser_tests.blood)
to `acc=acc+` followed by `acc=0-acc`.

**What does an interval forget?** Starting in `[10,50]`, the instruction
`acc = acc + 100 if acc < 30` leaves us in `[30,50]` or `[110,129]`.
The single interval `[30,129]` is a sound approximation for proving a
branch unreachable, but counting its members would include impossible
values. Even the exact set of outputs forgets which inputs produced them.

Part 2 gave us a reason to turn the analysis around. We wanted the
weakest precondition for `acc == 2026`, the set of all starting values
that make it true. We computed the [preimage](day11/preimage.blood)
one instruction at a time. Going forwards, a threshold can split at most
one of our disjoint intervals. Backwards, three reflections can turn one target into
eight isolated points. On our real program, just 116,298 intervals
represented over 134 trillion inputs.

**How do we check a count that large?** For the [interpreter](day11/interpreter_tests.blood)
we chose the trace first, generated source that would produce it and
checked every prefix. For the [reverse solvers](day11/preimage_tests.blood)
we bounded the target and each operand by four in magnitude. Eight
instructions put every possible predecessor in `[-36,36]`. That let us
check membership exhaustively for each generated program. After we made
a strict bound inclusive, Blood shrank the failure to `acc = -1 - acc if acc < 1`
with target `-2`. The only candidate for the taken branch is 1, which
makes the guard false.

**Second pass · What if we only need counts?** For a suffix of the
program, let `F(x)` count the inputs below `x` that reach 2026. Undoing
`acc = 12 - acc` gives `G(x) = total - F(13 - x)`. A strict comparison
reverses direction on reflection. For integer outputs, greater than
`12 - x` means at least `13 - x`. [Counting backwards](README.md#counting-backwards)
lets you move that boundary yourself.

The [new property](day11/preimage_tests.blood) checks all 73 cuts from
−36 to 36 against forward execution for each generated program. One
last addition translates the small generated target to 2026. Removing
the +1 from the reflected cut failed on seed 2 and shrank to
`acc = 1 - acc if acc > 0` with target 0. Both 0 and 1 finish at 0,
but the mutant counted only one below 2. The corrected solver passed
the reduced replay. The [rank tests](day11/rank_tests.blood) keep that
example and check the arithmetic fallback.

**Question to keep.** When can we fuse two arithmetic instructions
without changing which inputs overflow? Try adding one and subtracting
one at `i64.MAX` before trusting an algebraic simplification.

#### After Advent · A compiler in Blood

Build a small language of our own. Keep the Day 11 interpreter as a
reference for the first experiments. The following are project ideas,
starting with one expression we can trace through every stage.

1. **Language and diagnostics.** Add nested expressions with a Pratt
   parser. Compare a recursive `Box` AST with nodes indexed in an arena.
   Render spans, recover from multiple errors, then add names, types and
   functions as we need them.
2. **Optimization.** Start with two adjacent warehouse instructions.
   Test affine simplification, constant propagation, range analysis and
   dead code elimination against the original interpreter, including
   failure cases. Later, try control-flow graphs and SSA.
3. **Execution.** Compare an interpreter, bytecode and generated Blood.
   Explore a small ARM64 JIT after checking Blood's FFI and macOS
   executable-memory requirements. Measure compilation time separately
   from execution time. Keep generated programs and shrunk counterexamples
   useful across backends.
4. **Compiler explorer.** Follow a selected expression from source span
   to tokens, tree, IR, optimization passes and machine instructions.
   Step through execution and show how each pass changes the program.
   Revisit [sharing a native and web app](#one-app-on-native-and-web).

### Day 12 · Unfathomable Workshop

*Blood 0.0.25 · [Run the solver](README.md#day-12--unfathomable-workshop) · [Take the tour](README.md#the-long-way-in)*

**What can we afford to forget?** Expanding our 36 room types gives a
square with `19¹⁰ = 6,131,066,257,801` tiles on each side. To cross a
room, its parent needs just six distances between four doors. We used
[BFS and bottom-up dynamic programming](day12/solver.blood), keeping
two generations of summaries. Three Dijkstra searches per room give all
six distances by symmetry.

There was a hole in that argument. Two off-centre doors might connect
to each other while being unreachable from all four central doors. At
zero expansions the example still took 40 steps after we introduced
such a connection. Checking that answer alone would miss the bug.
We reused [Day 9's union-find](lib/union_find.blood) to check every exterior
component in the [reference solver](day12/graph.blood).

**When can we stop searching?** The real rooms preserved exactly which
door pairs were connected from the first composition. The example needed
one level of weighted search first. Even stable connectivity leaves a
trap. With a cycle, a change in costs can make a different route cheaper.
Our [DFS](day12/routes.blood) checks for unique routes
through child components before we reuse them. When that check fails,
we run Dijkstra for the level and try again.

The nicest algebra came from counting tiles. Five visits of seven tiles
each take `5 × 6 + 4 = 34` steps, including four door crossings. Counting
`5 × 7 = 35` tiles gives the same result after one final subtraction.
Now each row of a matrix simply counts visits. Nine sparse matrix–vector
products on 72 values solve the real puzzle.

**What did the mutations teach us?** We gave horizontal seams zero cost.
[Tile BFS](day12/solver_tests.blood) caught it on seed 2. Next we counted
repeated visits only once. Comparing [both matrix layouts
with repeated Dijkstra](day12/routes_tests.blood) caught it on seed 0.
The five visits above came from shrinking that failure. Keeping the
slower implementations gave us an independent check at each new layer.

**Second pass · Why does visit order suffice?** A parent enters the
search tree before its children. If one endpoint has a larger visit
number, it cannot be an ancestor of the other. Moving it one edge up
therefore keeps the first common ancestor on both paths. Each move
reduces the sum of the two visit numbers. At the meeting point there
is still one crossing to count, between the two sides we arrived from.
[The route builder](day12/lattice_routes.blood) records this last visit
even when the meeting point is the root.

**What if we forget the meeting child?** In a recursive cross the
west-to-east route goes through 19 copies of T at every level. The
[generator](day12/lattice_tests.blood) varies the base floor while
keeping all four doors connected. Ordinary tile BFS supplies the initial
count. Multiply by `19^9` and subtract one for the expected distance.
Removing that last visit failed on seed 0. The two draws shrank to zero
and passed replay with the child restored.

**Can we visit a step we never stored?** The matrix forgets visit order.
For [The Long Way In](day12/journey.blood) we reconstructed it once,
sharing 720 routes across ten depths. Binary search on cumulative tile
counts chooses a child. Subtract the previous end and reflect the offset
for a backwards visit. Nine descents locate step 500 trillion exactly.
At the far wall, adjacent `f32` coordinates are 524,288 tiles apart.
The [renderer](day12/workshop/map.blood.in) subtracts the camera origin
in `f64` before narrowing to screen coordinates.

Our 24-second tour takes the light down to the floor and back. We
borrowed the ink and stamps from [Blood's site](https://blood-lang.org/)
for an [illustrated workshop](day12/workshop/press.wgsl). The gears
have 18 and 12 teeth, so the smaller wheel turns one and a half times
as fast in the opposite direction.

**Where did the GPU time go?** Timing submission told us when the CPU
finished queuing work. [Metal timestamps](day12/workshop/profile.blood.in)
let us measure the passes themselves. Tightening the rectangles around
the route helped much more at a busy depth than removing the glow
arithmetic alone. We also reduced a 15 × 15 Gaussian from 225 samples
to 30 with separable passes, then to 16 with [linear filtering](day12/workshop/pairs.wgsl).
The extra passes still cost enough to keep the original glow as the default.

**Which clock plays the music?** Day 6 rendered its score ahead of time.
Here a [Blood thread](day12/workshop/speaker.blood.in) owns the voices
and stereo delay. The UI publishes a single atomic word describing the
room, depth, pan and playback state. The [music box](day12/workshop/score.blood.in)
advances by samples. A 440 Hz oscillator adds `440 / 48,000` cycles per
stereo frame. Its phase, the decaying harmonics and the echo all survive a
buffer boundary. We [split 512-frame blocks in half](day12/workshop/recording.blood.in)
and got identical samples through a note change and the first echo, with
zero measured heap allocations in the synthesis loop.

One useful way to design a sound is to work backwards from what we
want to hear. To leave 1% of a note's amplitude after two seconds at
48 kHz, multiply by `0.01^(1/96000)` each frame. Give the third harmonic
a faster decay and the note loses its brightness as it rings out.

**Question to keep.** We can seek to a tile in nine descents. What state
would we need to hear exactly the same echo after seeking as we would
after playing from the beginning?

#### After Advent · The workshop in the browser

**Where does the native code stop?** We expected to share the route
index and camera. It turned out we could also share the hit testing,
animation, map traversal, lettering, entire scene and music box.
The native scene already produces ordinary floats. Every twelve of
them describe one quad, and both graphics APIs understand the same
[WGSL](day12/workshop/chart.wgsl). The [browser host](day12/workshop/web/host.js)
translates events, schedules frames and hands those floats to WebGPU.
Calling WebGPU from JavaScript lets the page await device creation
without requiring WebAssembly JavaScript Promise Integration (JSPI).

Two details from earlier days came back. Even the 19,472,200-step
example exceeds the range where every integer fits in an `f32`.
The [bridge](day12/workshop/web/bridge.blood.in) keeps both the step
and route length in `u64` slots. JavaScript reads them as `BigInt`
through a `BigUint64Array`. If a scene outgrows the output buffer, the
host retries with zero elapsed time and makes a fresh view of Wasm
memory. Advancing again would skip part of the journey.

**Why did the first port look so different?** We were looking at
25 rooms in the example and 361 in the real map. We compared the
same real input at step 0, all ten integer depths, 1536 × 960 and
shader time 2 s. Across 14,745,600 pixels, Chrome WebGPU and the native
capture differed at seven pixels, each by one channel level. WebGL 2
matched about 99.96% exactly using the shaders translated by bnaga.
Those are observations on one machine. Canvas 2D simplifies the art.

The [audio worklet](day12/workshop/web/worklet.js) instantiates the
same compiled module a second time. The player and the music box have
separate memories. A packed cue crosses between them. We replayed all
720 tour frames and compared the stereo samples with the native WAV,
including its final fade. Every difference was below two units of
16-bit PCM. This checks the synthesizer and cues under a fixed schedule.
Live browsers can deliver messages at different points in an audio block.

#### After Advent · Sound synthesis

Return to the music box for a dedicated audio project. Start with an
oscilloscope and spectrum analyzer. Compare a sine with its harmonics,
look for clipping and listen for aliasing with a low sample rate. Try
ADSR envelopes, filters, FM, subtractive synthesis, delay and reverb.
Then explore MIDI, procedural composition and how to schedule notes
accurately across blocks while keeping latency low.

## Ideas for later days

These are invitations to experiment. Check what the pinned compiler and
libraries support when we get there.

| When a puzzle gives us… | Try… |
| --- | --- |
| A parser for nested expressions | Recursive types, `Box`, borrowed tokens and arenas. Where does inferred view origin tracking start to constrain the design? |
| A machine with legal transitions | Use typestate to restrict legal operations. Try contracts that relate several arguments, such as ordered bounds, and test the failure paths. |
| A stateful API | Extend Day 4's `std.Draw` generators to action sequences. Shrink failing traces and save regressions. |
| A finite state space | Explore Tarjan's strongly connected components algorithm in Blood's liveness checker. Compare recursive and explicit stacks. |
| A list that changes order | Revisit the O(n log n) longest increasing subsequence algorithm in [blood-web's reconciler](https://github.com/anomalyco/blood-web/blob/3f1b2592314d5529a44578bd515bc5dcc8f164f1/pkg/web/diff_lis.blood). Compare it with the quadratic dynamic program and count DOM moves. |
| A batch of variable-length outputs | Try a parallel prefix sum (Blelloch scan) to assign each worker a disjoint output range. |
| Repeated subproblems | Compare Day 7's top-down memoization with [Day 12's rolling tables](#day-12--unfathomable-workshop). When does skipping unreachable states outweigh the cost of a lookup? |
| A large grid | Try the [CPU experiments](#cpu-experiments), including bitsets, cache locality and SIMD. |
| Independent searches | Use channels directly, propagate cancellation into CPU loops and check concurrent histories against a sequential model with `verify.Spec.linearizable`. |
| Several interchangeable strategies | Compare Day 4's static trait dispatch with runtime selection. Where do second-class closures get in the way? |
| A solver worth sharing | Extend the HTTP experiments with live progress over SSE or WebSockets, SQLite persistence and a WebAssembly client. |
| A worker that can fail mid-job | Try process isolation and supervision. Which jobs are safe to retry after a crash? Explore idempotency and delivery guarantees. |
| Paths or a changing world | Compare the grove's snapshots with an edit log and periodic checkpoints. Check incremental updates against a full recomputation. |
| A simulation with many interacting objects | Try a fixed simulation timestep with an accumulator. Explore FFI, physics or GPU shaders. Could the rules become a playable game? |
| A pattern we can hear or animate | Revisit [sound synthesis](#after-advent--sound-synthesis) for the post-Advent game. Can we rewind its music along with its simulation? |

### GPU experiments after Caldera

- Follow [Caldera's command buffer](day07/caldera/gpu.blood) through
  Wasm memory, the JavaScript host and the GPU upload. Measure CPU
  preparation and GPU execution separately. How much do the copies cost?
- Try the [GPU service](https://github.com/anomalyco/blood/blob/427981f4d5a53da52eaa1f70b75170bd23c2de46/pkg/gpu/service.blood)
  with `Gpu.Sim`. Follow linear handles through a compute pass, simulate
  device loss and check which illegal state transitions fail to compile.
- Try WebGPU and WGSL for a simulation. Keep a small CPU reference for
  differential tests. Can positions stay on the GPU between steps?
- Day 9 used distance fields and procedural materials in a native game.
  We also compared an offscreen frame through Metal and Deno's WebGPU.
  A browser host would still need input, presentation and its own tests.
  Ray marching remains open.
- [Polar Relay](#day-10--icy-expanse) gave us a 3D camera, lighting and
  shadows. Profile a close-up and an overview. How much work goes to
  helper invocations when a triangle covers less than one pixel?
  Try textures and mipmaps, physically based materials or deferred shading.
  Compare interactive rendering with Bloodshot's offline pipeline.

### One app on native and web

[Midnight Diner](README.md#midnight-diner) shares the [BFS parent table](day05/atlas.blood),
messages, state updates and [pixel art](day05/lab/art.blood). A
[native view](day05/lab/native.blood) paints rectangles and binds shortcuts.
A [blood-web island](day05/lab/web.blood) emits SVG and semantic HTML buttons.
The [Wasm adapter](day05/lab/wasm.blood) manages the host handle and events.

We added Back after both builds worked. Halving 81 yields 40, so doubling
cannot undo the operation. We replay the shorter prefix in one place.
Both views needed a control and a view-specific test. Neither timer adapter
changed. A missing native page label only showed up in the Metal render,
while a real Wasm replay exercised the browser host beyond static markup.

The browser host passes each byte slice as a pointer and length. When
memory grew, the old JavaScript view detached. A fresh view at the same
offset could still read the data. In a separate reorder test, rotating
`A B C` to `C A B` took three text updates without keys and one node move
with keys. The difference matters when a row owns an input's local state.

Next time, compare `ui.web` with these separate views. Can sharing more of
the layout preserve native shortcuts, browser accessibility and narrow-screen
support? Try another change involving text entry and focus.

### Memory experiments to revisit

- Day 6's `Light` occupies 20 bytes inline in Blood and Rust. Across
  100,000 lights, CPython 3.14.10 traced about 176 bytes per dataclass
  with cached integers and 304 with four fresh ones. Node 24.22.3 used
  about 120 bytes in both cases with tagged small integers. Each object
  had its own list or array. How close can typed arrays get to the
  inline layout if we store the entire graph in one buffer?
- Compare arrays of structs with separate degrees and neighbours for
  both the corner scan and BFS. Measure the full solve before changing
  the representation. Reuse [Day 10's arena experiment](README.md#how-often-should-we-reset-the-arena)
  to separate allocation cost from traversal cost.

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
- **SIMD.** Day 2 covered explicit vectors, partial blocks and a horizontal
  maximum that the compiler recognized. Try a grid next. Can the compiler
  vectorize adjacent cells automatically? How do we handle row boundaries?
- **Multiple cores.** Repeat [Day 6's counter experiment](README.md#false-sharing)
  with stores instead of `fetch_add`. Does the same contention boundary
  appear?

## Code worth reading

Start with a concrete question in the [standard library](https://github.com/anomalyco/blood/tree/v0.0.25/std)
or [compiler](https://github.com/anomalyco/blood/tree/v0.0.25/compiler).
For example, how does the map preserve the order our tie-breaking rule relies on?

- **Testing** · [Day 8's mutation experiment](day08/MUTATIONS.md) found
  a parser test that passed for the wrong reason. Try Pathogen's
  `--audit-tests` on a future day to see which tests catch the same bugs.
- **Browser UI** · Try a [blood-web](https://github.com/anomalyco/blood-web)
  island for the period inspector while keeping the Day 4 HTTP API. Compare
  [the counter](https://github.com/anomalyco/blood-web/blob/dev/examples/counter/counter.blood)
  with our native apps' message handlers. See how the
  [Blood website](https://github.com/anomalyco/blood/tree/dev/site) shares
  one WASM module across islands and lazy-loads WebGL and audio.
- **Creative coding** · Revisit [Bloodshot](https://github.com/anomalyco/bloodshot)
  for 3D rendering, [Fulcrum](https://github.com/OneNoted/blood-fulcrum) for
  physics and [Pulse](https://github.com/michidk/pulse) for games.
- **Discovery** · Revisit [Awesome Blood](https://github.com/neiii/awesome-blood)
  before building a library from scratch. If the same gap keeps coming up,
  consider extracting a package from our experiments.
