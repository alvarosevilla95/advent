"""Assemble one offline document from the requested workshop and explicit source files."""
import argparse
import base64
from pathlib import Path

web = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("out", type=Path)
parser.add_argument("--example", action="store_true")
args = parser.parse_args()
out = args.out
source = web.parents[2] / "inputs/day12.txt"
if not args.example and not source.stat().st_size:
    parser.error("The real workshop requires a nonempty Day 12 input.")


def encode(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def join(folder, *names):
    return "\n".join((folder / name).read_text() for name in names)


page = (web / "index.html").read_text()
assets = {
    "PRESS": encode(web / "press.jpg"),
    "WASM": encode(out / "workshop.wasm"),
    "INPUT": "" if args.example else encode(source),
    "EDITION": "Example" if args.example else "Real input",
    "VERTEX": join(out, "workshop.vert"),
    "FRAGMENT": join(out, "workshop.frag"),
    "WGSL": join(web.parent, "chart.wgsl", "press.wgsl"),
    "WORKLET": join(web, "worklet.js"),
    "SCRIPTS": join(web, "gpu.js", "gl.js", "canvas.js", "sound.js", "host.js"),
    "LICENSES": join(out / "bgpu", "LICENSE") + join(web, "LICENSE.blood.txt"),
}
for key, content in assets.items():
    placeholder = f"__{key}__"
    assert page.count(placeholder) == 1
    page = page.replace(placeholder, content)
public = out / ("example" if args.example else "public")
public.mkdir(exist_ok=True)
(public / "index.html").write_text(page)
print(public / "index.html")
