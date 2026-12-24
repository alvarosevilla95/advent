# Advent of Code 2026 in Blood

[Blood](https://blood-lang.org) is a systems language that compiles to native
code and WebAssembly. It checks types and ownership at compile time. A useful
habit for these puzzles is to read a function signature as three questions.
What does it return? Which services does it need? How can it fail?

## Setup

From this directory, run `direnv allow` once, or enter `nix develop`.
The [Nix shell](flake.nix) uses [blood-nix](https://github.com/grisetio/blood-nix)
to bring in the compiler and standard library. [flake.lock](flake.lock) pins
[Blood 0.0.22](https://github.com/anomalyco/blood/tree/v0.0.22) while the
language is changing. On Apple Silicon, install the Xcode Command Line Tools
if you don't already have them.

## Day 0 · The sock drawer

Each line of [the sample](inputs/day0.txt) counts socks of a different color.
There are 3 red, 5 green and 4 blue. How many matching pairs can you make?

```sh
blood run
blood test day00.blood
```

Start with [pairs](day00.blood). The loop is much like Python's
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
changing the first test to expect 6 and run it before editing the function.
Where does the division belong now?

For offline help, try `blood guide language`, `blood guide effects` and
`blood guide std`.

## Starting a day

[package.blood](package.blood) makes Day 0 the default for `blood run`.
Each day gets its own namespace so every file can have a `main` and tests.

1. Set `AOC_SESSION` in your shell to the value of your Advent of Code
   session cookie. Keep it out of Git. Run `./get_input 1` to save
   `inputs/day1.txt`. Only the invented Day 0 input is tracked.
2. Copy `day00.blood` to `day01.blood`. Change the namespace to
   `advent.day01` and the input path to `inputs/day1.txt`. Replace the
   sock example and tests with your own.
3. Run `blood test day01.blood` and `blood run advent.day01.main`.
   Use `blood test` to run the whole year.
