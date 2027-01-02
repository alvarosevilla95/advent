# Word Pass · Lancet and Pathogen

We ran [Lancet 1.0.0](https://github.com/JRH89/lancet/tree/a5ddae2931570c6bf8c0e098b20915bbf4dcdead)
and [Pathogen 0.3.2](https://github.com/drj613/pathogen/tree/70c290036ad5e35118f796083cf0e4dc96bc1e93)
on Blood 0.0.25 for macOS arm64. Both started with the same 18 passing
tests at `6b0709d`. We copied Day 8 into standalone packages without
private inputs and mutated only the parser and the two solvers.

## One assertion caught two bugs

The [parser](request.blood) checks a label, then skips its width.
Our test swapped `Password start: ` and `Password length: `. Even with
the label check disabled, skipping the wrong width left invalid digits.
The test still saw an error on line two.

Try `Sled: ab` in place of `Seed: ab`. The width stays the same and the
payload is valid. Our [new assertion](request_tests.blood) expects an
error on line one. Both tools caught the disabled check on the rerun.
Pathogen also changed the reported line from one to two. The same
assertion caught that change.

## A survivor worth keeping

Pathogen changed `8k + 1` to `8k + 2` in [step_at](part_two.blood), where
`k = d - 1`. Increasing an integer by one changes its floor square root
only if the new value is a perfect square. The squares of 0 through 7
modulo 8 are `0, 1, 4, 1, 0, 1, 4, 1`. None is 2. Both additions fit
whenever the checked multiplication succeeds. Both versions fail at the
same multiplication otherwise. We left this equivalent mutant visible.

## Reading the reports

All 49 Lancet edits also appeared in Pathogen when matched by file, line,
column, original text and replacement. Pathogen added 57, including 29
integer edits. Neither tool generated our exact hand-written forward-copy
mutation. Keep the targeted experiments alongside the automated ones.

| Run | Killed | Timeout | Survived | Excluded as errors |
| --- | ---: | ---: | ---: | ---: |
| Lancet before | 45 | 2 | 1 | 1 |
| Lancet after | 46 | 2 | 0 | 1 |
| Pathogen before | 98 | 0 | 3 | 5 |
| Pathogen after | 100 | 0 | 1 | 5 |

We checked the exclusions in separate copies. Four Pathogen entries
labelled `CompileError` said the VM stopped without a verdict. Each passed
`blood check` and timed out on a native example with a one-second limit.
Only removing the `std.Malformed` handler actually failed type checking.
Lancet excluded a process timeout for `while buf.len() >= end`. On the
native Part 1 example this change skipped the loop and violated `ensures`.

Lancet targets functions using Blood's symbol map. Pathogen compares
each test's dependency hash before and after a change. Both can reuse
results. Neither proves that a survivor is equivalent. We used the default
test engines and case counts for both tools, then ran the four properties
separately with 1,000 seeds each.

## Repeating the experiment

From `2026/` with the Blood environment active, use the local builds
in `.blood/day08/bin` or put the two tools on your PATH. On a fresh checkout
build the linked revisions in their respective repositories with
`blood build --release -o lancet` and
`blood pkg fetch && blood build pathogen_cli.main --release -o pathogen`.

```bash
export PATH="$PWD/.blood/day08/bin:$PATH"
work=$(mktemp -d)
mkdir "$work/day08"
cp day08/*.blood "$work/day08/"
echo 'Package { name: "advent", entry: "advent.day08.main" }' > "$work/package.blood"
echo '{"exclude_files":["main.blood","bench.blood"]}' > "$work/lancet.json"
(
  cd "$work" || exit 1
  blood test || exit 1
  lancet run . -j 4 --timeout 5 --no-cache --show-killed --json > lancet-results.json
  pathogen -j 4 --timeout 5 -r text -r json day08/solver.blood day08/request.blood day08/part_two.blood
)
echo "$work"
```

Read `lancet-results.json` and `pathogen-report/mutation.json` in that
temporary directory. The five-second flags have different meanings.
Lancet passes a limit to Blood and adds a process deadline. Pathogen
adds time to a limit derived from the baseline.

## Second pass · Crossing a reversal

In [the range solver](runs.blood), `tail` counts the letters strictly to
the right of the cursor in the current step. Reading backwards can take
`step - tail` letters including the cursor. We changed that expression to
`step` in an isolated copy. The result can walk left into a different
reversal while still treating it as part of the current one.

The [generator](runs_tests.blood) picks a start inside one step and an
end beyond it. The near result must match reversing whole blocks, and
the shifted result must match independent letter lookups. The mutation
failed on seed 0. Blood shrank the failure and the restored solver passed
the reduced replay. To repeat the experiment, make that one change in a
scratch copy, run the command below, then restore the file and use the
printed `--replay` command.

```sh
blood test day08 -k "runs across a reversal" --engine vm --seeds 1000
```

The Lancet and Pathogen counts above describe the original files.
This additional mutation was done by hand.
