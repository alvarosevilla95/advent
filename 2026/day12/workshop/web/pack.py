"""Assemble one offline document from the public scene and explicit source files."""
import base64
from pathlib import Path
import sys

web = Path(__file__).resolve().parent
out = Path(sys.argv[1])


def encode(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


def join(folder, *names):
    return "\n".join((folder / name).read_text() for name in names)


page = (web / "index.html").read_text()
assets = {
    "PRESS": encode(web / "press.jpg"),
    "WASM": encode(out / "workshop.wasm"),
    "WGSL": join(web.parent, "chart.wgsl", "press.wgsl"),
    "WORKLET": join(web, "worklet.js"),
    "SCRIPTS": join(web, "gpu.js", "canvas.js", "sound.js", "host.js"),
    "LICENSES": join(out / "bgpu", "LICENSE") + join(web, "LICENSE.blood.txt"),
}
for key, content in assets.items():
    placeholder = f"__{key}__"
    assert page.count(placeholder) == 1
    page = page.replace(placeholder, content)
public = out / "public"
public.mkdir(exist_ok=True)
(public / "index.html").write_text(page)
print(public / "index.html")
