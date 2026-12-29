# Blood compiler follow-ups

We observed these on macOS ARM64 with [Blood 0.0.25](https://github.com/anomalyco/blood/tree/427981f4d5a53da52eaa1f70b75170bd23c2de46).
All are local investigations. **Start with the VM refusal** because it
changes which tests we can run in the Advent package.

For each new finding, record the version, target, smallest example,
observed result, impact and an open question. Keep puzzle inputs out of
the reproductions. At the end of Advent, rerun on the latest release and
`dev`, check existing issues and PRs, and record the outcome here. For a
still-relevant gap, agree on intended behaviour before proposing a patch.
Bring a failing regression test for a bug or a measured benefit for an
optimization.

## Day 3 · An unused UI dependency changes VM eligibility

**Possible test runner bug.** Our [deterministic fork test](day03/parallel_tests.blood)
needs VM fibers to explore schedules. On native builds the deterministic
layer executes the fork inline. We currently [isolate the test](README.md#testing-the-schedulers)
to get VM coverage.

In an empty directory put this in `main.blood`.

```blood
namespace probe
pub fn main() {}

fn run() -> u64 needs { std.tasks.Tasks } {
    scope {
        let task = fork { 42u64 }
        std.tasks.Task.join_ok(move task)
    }
}

test "deterministic fork" (seed: u64) {
    provide { std.tasks.Tasks.Deterministic } {
        assert run() == 42
    }
}
```

Run the same test twice, changing only the package.

```sh
export BLOOD_NO_VERDICT_CACHE=1
echo 'Package { name: "probe", entry: "probe.main" }' > package.blood
blood test main.blood --engine vm --seeds 2

cat > package.blood <<'PKG'
Package {
    name: "probe"
    entry: "probe.main"
    deps: [Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }]
}
PKG
blood pkg lock
blood test main.blood --engine vm --seeds 2
```

The first run passed both seeds. The second refused the test with
`host effects require native execution`. Does VM selection need to consider
host effects from an unused dependency? Check that tests actually reaching
native UI calls still require native execution.

## Days 5 and 6 · Two optimization opportunities

Save this as `main.blood` in a fresh directory with
`Package { name: "probe", entry: "probe.main" }` in `package.blood`.

```blood
namespace probe

struct Entry { id: u64, ok: bool }
struct Flag { ok: bool }

@inline(never)
fn divide(n: u64, d: std.NonZeroU64) -> u64 { n / d }

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let .Some(d) = std.NonZeroU64.new(3u64.black_box()) else { return }
    let result = divide(12u64.black_box(), d)
    std.sys.Stdio.write_out("division $result\n")?
    std.sys.Stdio.write_out("Flag ${std.mem.size_of<Flag>()}, optional ${std.mem.size_of<Option<Flag>>()}\n")?
    std.sys.Stdio.write_out("Entry ${std.mem.size_of<Entry>()}, optional ${std.mem.size_of<Option<Entry>>()}\n")?
}
```

```sh
blood build probe.main --release --symbols -o probe
./probe
otool -tvV probe | grep -A12 '^_blood.*probe.divide'
```

**Day 5 · Redundant division check.** We modeled the [microwave divisor](day05/solver.blood)
with `NonZeroU64`. The isolated function still emits `cbz` to a division-by-zero
trap before `udiv`. Can the backend retain the parameter's range across a
call? Compare with ordinary `u64`, where zero must still trap. Check the
inlined solver before claiming a performance impact.

**Day 6 · Niches in multi-field structs.** Both `Flag` and `Option<Flag>`
occupy one byte. `Entry` occupies 16 and `Option<Entry>` occupies 24.
A boolean has encodings available for `.None`, but Blood's
[wrapper layout](https://github.com/anomalyco/blood/blob/427981f4d5a53da52eaa1f70b75170bd23c2de46/compiler/codegen/layout.blood#L2110-L2145)
only forwards a niche through a single-field struct. Could an optional
entry stay at 16 bytes by using the boolean at offset 8? Test both
boolean values, `.None`, nesting and representation rules. Include a
control with `u8` in place of `bool`, where all byte values are valid.

## Day 6 · Type nesting limit

**Diagnostic or documentation question.** In another empty directory with
the same minimal package, generate the two cases separately.

```sh
for n in 64 65; do
    python3 - "$n" > main.blood <<'PY'
import sys
n = int(sys.argv[1])
ty = "Option<" * n + "bool" + ">" * n
print("namespace probe")
print("pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {")
print(f"    let bytes = std.mem.size_of<{ty}>()")
print(r'    std.sys.Stdio.write_out("$bytes\n")?')
print("}")
PY
    blood run probe.main --release
done
```

Depth 64 produced a one-byte type. Depth 65 failed during lowering with
`nominal_depth`. A byte could encode up to 254 nested options over a
boolean. The compiler's type expansion limit is separate from that
representation limit. Check whether the diagnostic could identify the
specific bound. Keep the guard against runaway recursive types.
