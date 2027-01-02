"""Adapt WebGPU's quad storage to WebGL2 attributes before translating with bnaga."""
from pathlib import Path
import subprocess
import sys

out = Path(sys.argv[1]).resolve()
src = Path(__file__).resolve().parent.parent
wgsl = (src / "chart.wgsl").read_text() + "\n" + (src / "press.wgsl").read_text()


def replace(old, new):
    global wgsl
    if wgsl.count(old) != 1:
        raise ValueError(f"Expected one occurrence of {old!r} in the workshop shader")
    wgsl = wgsl.replace(old, new)


# Only the default glow pipeline is used in the browser.
replace(wgsl[wgsl.index("// Crop the rasterized"):wgsl.index("fn hash(")], "")
replace("@group(0) @binding(1) var<storage,read> quads: array<Quad>;", "")
replace("@location(1) @interpolate(flat) index: u32,", """
    @location(1) @interpolate(flat) rect: vec4f,
    @location(2) @interpolate(flat) color: vec4f,
    @location(3) @interpolate(flat) mask: vec4f,""")
replace("uv: vec2f, i: u32", "uv: vec2f, q: Quad")
replace("quads[i].rect", "q.rect")
replace("uv,i);", "uv,q.rect,q.color,q.mask);")
# WebGL requires at least one active per-vertex attribute in an instanced draw.
replace("@builtin(vertex_index) v: u32", "@location(3) v: u32")
replace("@builtin(instance_index) i: u32",
        "@location(0) rect: vec4f, @location(1) color: vec4f, @location(2) mask: vec4f")
replace(")),i);", ")),Quad(rect,color,mask));")
replace("quads[f.index]", "Quad(f.rect,f.color,f.mask)")

(out / "workshop.wgsl").write_text(wgsl)
subprocess.run(["blood", "build", "bnaga_cli.main", "-o", "bnaga"], cwd=out, check=True)
for entry, stage in (("vertex", "vert"), ("paint", "frag")):
    subprocess.run(["./bnaga", "--keep-coordinate-space", "--compact", "--profile", "es300",
                    "--entry-point", entry, "workshop.wgsl", "workshop." + stage],
                   cwd=out, check=True)
