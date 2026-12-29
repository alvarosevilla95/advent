"""Bundle the Blood island and its pinned browser host as one offline page."""

import base64
import hashlib
import subprocess
from pathlib import Path
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
REV = "3f1b2592314d5529a44578bd515bc5dcc8f164f1"
HOST_SHA = "13332e31e39780a1b18000c5ddd99fa2fd9d5c6ec47f0a7333909cbe1f3a589a"
BUILD = ROOT / ".blood" / "day05"


def browser_host():
    cached = BUILD / f"blood-dom-{REV}.js"
    if not cached.exists():
        url = f"https://raw.githubusercontent.com/anomalyco/blood-web/{REV}/js/blood-dom.min.js"
        with urlopen(url, timeout=30) as response:
            data = response.read()
    else:
        data = cached.read_bytes()
    if hashlib.sha256(data).hexdigest() != HOST_SHA:
        raise ValueError("Unexpected blood-dom runtime checksum")
    if not cached.exists():
        cached.write_bytes(data)
    return data


def main():
    BUILD.mkdir(parents=True, exist_ok=True)
    wasm = BUILD / "diner.wasm"
    subprocess.run([
        "blood", "build", "advent.day05.lab.root", "--release", "--opt", "z",
        "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "-o", wasm,
    ], check=True, cwd=ROOT)
    page = (HERE / "shell.html").read_text()
    page = page.replace("HOST_BYTES", base64.b64encode(browser_host()).decode())
    page = page.replace("WASM_BYTES", base64.b64encode(wasm.read_bytes()).decode())
    output = BUILD / "midnight.html"
    output.write_text(page + "\n<!--\n" + (HERE / "LICENSE.blood-web").read_text() + "-->\n")
    print(output)


if __name__ == "__main__":
    main()
