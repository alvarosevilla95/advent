# Advent of Blood · 2026

**Twelve days, 24 stars, 23 computed answers.** The last star was the
completion ceremony. We started with Blood 0.0.22 and finished on 0.0.25.

On [Day 0](day00/main.blood) we counted pairs of socks. The first useful
question was whether we could throw away the input after parsing it. By
[Day 12](day12/journey.blood) we were asking which parts of a route nearly
a quadrillion steps long we could throw away and still let someone drag a
playhead to any tile.

The question that kept coming back was **what can we afford to forget?**
The answer depended on who needed the result next.

## Twelve experiments worth keeping

Each link leads to an experiment we can repeat. The [field notes](LEARNING.md#field-notes)
follow the detours, and the [README](README.md) has the commands.

| Day | What we built | What to look for |
| --- | --- | --- |
| 1 · Dusty Shed | [North Pole Express](README.md#north-pole-express) | Draw the same warm frame twice. The second redraw allocated nothing and emitted zero bytes in the example test. |
| 2 · Fulminating Farmland | [Farm replay](README.md#farm-replay) | The greedy answer needs just the program length and largest penalty. Scrubbing the animation needs the order we discarded. |
| 3 · Foggy Forest | [Editable grove](README.md#foggy-forest-editor) | Swap two corners. Every count stays right while the editor draws a crossed outline. |
| 4 · Perilous Pier | [Barcode repair desk](README.md#perilous-pier--barcode-repair) | Block a worker and fill the queue. The page still loads, the next repair gets a 503 and accepted work drains on shutdown. |
| 5 · Rhythmic Factory | [Midnight Diner](README.md#midnight-diner) | Go back from 40 to 81. Doubling 40 cannot recover the lost bit, so both hosts replay a shorter command prefix. |
| 6 · Obscured Airfield | [Bloodshot film](README.md#obscured-airfield--a-bloodshot-film) | Request three frames in reverse order. Precomputing the springs at 120 Hz let us reproduce each image byte for byte. |
| 7 · Lava Flows | [Caldera](README.md#caldera--an-equation-graph-on-the-gpu) | Change a circulation. The system has 96 free directions per coordinate, yet every solution agrees on X. |
| 8 · Word Pass | [Mutation study](day08/MUTATIONS.md) | Change `Seed` to `Sled`. Keeping the width fixed exposed a validation test that passed for the wrong reason. |
| 9 · Peaceful Parlor | [Continuity](README.md#continuity) | Generate a circuit. The path proves existence, and the contacts above and to the left force each tile's orientation. |
| 10 · Icy Expanse | [Polar Relay](README.md#polar-relay) | Step backwards from victory. Look for the wall that lets one robot wait while its teammates move. |
| 11 · Sprawling Warehouse | [Interpreter and reverse solver](README.md#day-11--sprawling-warehouse) | Start at 2026 and run the question backwards. Just 116,298 intervals describe over 134 trillion starting values. |
| 12 · Unfathomable Workshop | [The Long Way In](README.md#the-long-way-in) | Seek to step 500 trillion. Nine descents through 720 shared routes recover the tile. The room, depth and position also play the music. |

## The habit worth taking to another language

**Before trusting a test, write down a plausible wrong implementation
that could pass it.** This became part of the design process.

The [Day 1 generator](day01/solver_tests.blood) taught us that shrinking
depends on how we describe the input. Giving Blood a vector of rows let it
reduce a 67-element failure to `[5, 5]`. By [Day 10](day10/solver_tests.blood)
we could generate a maze with a known answer and shrink a broken BFS down
to three characters, `@.S`.

We learned to distrust agreement. On [Day 6](day06/part_two_tests.blood)
the identity function passed 1,000 inverse round trips as every symmetry
of a square. We needed a point whose image we could predict independently.
On Day 8 we deliberately put the same truncation bug in the solver and
its reference. They agreed on all 1,000 cases. A shorter result should
always be a prefix of a longer one. That property failed on case two.

Sometimes the right response to a surviving mutation was a proof. Changing
`8k + 1` to `8k + 2` cannot change the integer square root because no square
is 2 modulo 8. [Lancet and Pathogen](day08/MUTATIONS.md) gave us the
question. The arithmetic settled it.

The most consequential example was [Day 5](day05/liveness_tests.blood).
Remove a button press that leaves the display unchanged and exactly the
same displays remain reachable. Yet a run that stays at zero forever can
disappear. A model good enough to prove reachability can give a false
answer about progress.

## Two ideas that travelled

On Day 2 we derived `3t² − 2t³` by asking a robot to start and finish a
move at rest. On Day 7 the same curve softened a wire's edge, this time
as a function of distance. The [last edit of Day 12](day12/camera.blood)
brought it back to time, easing the descent to the workshop floor and
the return to the ceiling. A little calculus from our first window made
it all the way into the final shot.

Day 3 gave us a different kind of surprise. Two workers starting with
half the trees each got roughly three quarters and one quarter of the
candidate pairs. On Day 6 two threads updating independent counters
still competed for the same cache line. [Padding the counters](README.md#false-sharing)
cut the median from 5.47 ms to 0.81 ms. We learned to ask two separate
questions about a parallel loop. Who gets the work? Who has to share
the memory?

The forest also taught us when to stop short of a conclusion.
A shuffled grid and a checkerboard at the same
density behaved differently. We could read the branches in the assembly
and time both loops. We couldn't measure branch misses on that setup,
so branch prediction remains an explanation to test.

## How far did Blood take us?

**Ownership became a way to design interfaces.** On Day 7 a recursive
map insertion could invalidate a view. On Day 8 a vector push was still
rejected with a live slice even after reserving space. An index worked
in both cases because we only appended. By Day 11 we could draw the
lifetime boundary deliberately. The [lexer](day11/lexer.blood) borrows
the source, tokens carry byte offsets, and the finished program can outlive
the text. We got that far without writing lifetime parameters. A recursive
tree of borrowed expressions is still an open experiment.

Rust was a useful guide to moves, exclusive access and layout. Blood's
linear resources gave us a particularly useful check in the [GPU
viewer](day12/workshop/window.blood.in). We had to consume each acquired
frame. That proved we had dealt with the handle. We still needed GPU
timestamps to know when the hardware finished. We missed Rust's const
generics in the [bounded collection](lib/bounded.blood). Blood needed a literal
array length, so we shared the insertion algorithm through a mutable slice.

**What could we prove with a type?** Day 2's refined `Steps` ruled out
zero and seven. A robot walking the wrong way still took between one and
six steps. We checked all 36 transitions by walking the cycle. On Day 4
we couldn't construct the slice refinement we wanted, so a
[borrowed barcode](day04/barcode.blood) with a private field carried
the validation guarantee instead.

**Effect gave us three good questions.** What comes back, what can fail,
and what must the caller supply? Blood makes those visible in the return
type, `fails` and `needs`. On [Day 7](day07/solver_tests.blood) a stateful
layer let us test that two branches sharing a dependency evaluated it once.
The silent layer disappeared in the ARM64 release build. An empty callback
in that same experiment still left an indirect call.

The analogy has limits. An ordinary Blood call runs immediately. In Effect
we can store a computation, wrap it in a retry policy and decide later
how to supply services. Blood's second-class closures made storing a
callback awkward. In [Midnight Diner](day05/lab/state.blood) we stored
the pending action as a message with a generation number. That also made
it easy to reproduce a late timer in a test. Our
[HTTP application](day04/web/main.blood) wired layers explicitly and
put CPU work in a bounded pool. We could
test overload and graceful shutdown precisely. A trap can still terminate
the server, and a typed failure alone cannot describe both a failed
operation and a failed finalizer as Effect's `Cause` can.

**Where 0.0.25 earned our confidence.** Solvers, simulators and interactive
tools gave us the strongest evidence for Blood. Its built-in verification
tools made it practical to try a risky optimization and test the assumptions
behind it. For a long-running service, replacing Effect would still require
evidence about persistence, cancellation, recovery and supervision under
load. For a native product, Rust's mature library ecosystem still matters.
Bloodshot needed a separate compiler, bgpu needed a staged workspace and
live audio needed a [macOS bridge](day12/workshop/speaker.c).

**What did we leave open from Day 1?** We built a real HTTP application
and shared Blood code between native and browser hosts. SQLite, streaming
progress, WebSockets and recovery after a worker dies still belong in a
future service experiment. We tested scheduled interleavings and worker
shutdown. Linearizability and cancellation inside long CPU loops are
still open. Graphics took us through 3D lighting, shadows and multipass
rendering. Compute shaders and a physics engine can wait for the game.

## The millisecond we thought Day 10 had cost us

**Second Advent update.** We integrated and checked all twelve days.
The [repeat experiment](SECOND_ADVENT.md#the-whole-advent) recorded
1,030.583 µs and 896.833 µs in two batches on the same machine. The
original experiment below is preserved for comparison.

The [original challenge](LEARNING.md#after-advent--one-millisecond-for-all-twelve-days)
was to run every puzzle in order on one thread, including parsing. We
first got there on `perf/2026-solvers`. The [second Advent](SECOND_ADVENT.md)
brought the optimized solvers and the teaching versions together on
`master`. Both histories are available there.

On the M5 Max with Blood 0.0.25, we built revision `a2bac17` in release
mode and ran the benchmark in five fresh processes. Each warmed up 15
times, then timed 101 complete passes. Only the input bytes and reference
answers were prepared ahead of time. After every pass the runner checked
all 23 answers. File I/O, startup, checks and printing were outside the timer.

| Run | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Median, µs | 900.667 | 908.000 | 889.459 | 867.625 | 947.125 |

**900.667 µs** was the median of those five medians. Earlier experiments
also recorded a set at 1.30 ms on the same machine. This establishes
that the target is achievable on our inputs. It gives no deadline
guarantee. To reproduce it, run `blood run advent.benchmark.main --release`
in `2026/` at that revision with all twelve inputs present.

Day 10 still took about 535 µs. For twelve robots, the
performance branch chose the two longest routes and built 21 of the 66
possible pair bounds. Each pair still gives a valid lower bound. The
search checks the joint goal for all twelve robots and retains a general
fallback. Day 11 went further with the idea of forgetting information.
If all we need is a count, we can ask how many predecessors lie below
each guard without constructing the full set of intervals.

## What we'd do next

We chose to revisit all twelve performance changes before starting the
larger projects below. [The second Advent](SECOND_ADVENT.md) records
the order of work, the vision for the site and our decisions for each day.

1. **Give one finding back.** Start with the [unused UI dependency](COMPILER.md#day-3--an-unused-ui-dependency-changes-vm-eligibility)
   that prevented seeded VM scheduling tests. Reproduce it on current
   Blood, check upstream and agree on the expected behaviour before
   proposing a regression test or patch. The other three findings include
   optimization and diagnostic questions.
2. **Build the [small compiler](LEARNING.md#after-advent--a-compiler-in-blood).**
   Begin with one nested expression. Compare a boxed tree with arena
   indices and keep an interpreter as the independent check on generated
   code. Make each transformation visible in an explorer.
3. **Share the experiments.** Start the future Advent of Blood site with
   a public example. Midnight Diner already shares a model across native
   and Wasm hosts. Caldera can explain a proof interactively. The workshop
   supplies the visual direction. Regenerate demos from public fixtures
   before sharing them, since personal exports can contain answers.

Keep the [Bloodshot follow-up](LEARNING.md#return-to-day-6--bloodshot),
[procedural game](LEARNING.md#day-9--peaceful-parlor) and
[sound synthesis](LEARNING.md#after-advent--sound-synthesis) together on
the creative backlog. The four upstream Bloodshot checks still need
investigation. The film passed its own checks.

We have one especially good opening question for that game. The workshop
can jump to a tile instantly. If we jump backwards, what would it take to
hear the exact echo that would have reached us there?
