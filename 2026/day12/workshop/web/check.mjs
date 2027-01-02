// Run after build.sh. Exercise the exact bytes shipped to the browser.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const file = new URL("../../../.blood/day12/browser/public/index.html", import.meta.url);
const page = readFileSync(file, "utf8");
const bytes = Buffer.from(page.match(/atob\("([A-Za-z0-9+/=]+)"\)/)[1], "base64");
const module = new WebAssembly.Module(bytes);
assert.deepEqual(WebAssembly.Module.imports(module), []);
function instance() {
  const e = new WebAssembly.Instance(module).exports;
  e.__wasm_call_ctors?.();
  return e;
}

const wasm = instance();
const id = wasm.workshop_open();
assert(id);
const send = (kind, x = 0, y = 0) => wasm.workshop_event(id, kind, x, y);
const ptr = wasm.blood_alloc(4 * 131072, 16) >>> 0;
assert(ptr);
function frame(dt = 0) {
  const length = wasm.workshop_frame(id, dt, ptr, 131072);
  assert(length > 8 && length <= 131072 && (length - 8) % 12 === 0);
  const data = new Float32Array(wasm.memory.buffer, ptr, length);
  assert(data.every(Number.isFinite));
  const [cue, playing, muted, zoom, high, low, tour, following] = data;
  return {cue, playing, muted, zoom, step: high * 65536 + low, tour, following};
}

const initial = frame();
assert.equal(initial.step, 9736100);
assert(initial.muted && !initial.playing);
send(7, 256, 1); // 2^24 + 1 does not fit in a single float.
assert.equal(frame().step, 16777217);
send(3, 39, 1);
assert.equal(frame().step, 16777218);
send(0, 1100, 587);
send(1, 1);
assert.equal(send(1, 0), 1);
assert.equal(frame().muted, 0);

const audio = instance();
const box = audio.workshop_audio_open();
const scratch = audio.blood_alloc(3200 * 4, 16) >>> 0;
assert(box && scratch);
const native = process.argv[2] && readFileSync(process.argv[2]);
if (native) {
  assert.equal(native.toString("ascii", 36, 40), "data");
  assert.equal(native.length, 44 + 720 * 3200 * 2);
}
send(4);
const start = frame();
assert(start.tour && start.playing);
const needed = wasm.workshop_frame(id, 1/30, 0, 0);
assert(needed > 8);
const retry = frame();
assert(retry.step > start.step);
assert.deepEqual(frame(0), retry);
send(4);
let peak = 0;
for (let n = 0; n < 720; n++) {
  const state = frame(n === 0 ? 0 : 1/30);
  if (n === 360) assert.equal(state.zoom, 9);
  assert(state.cue & 1);
  assert.equal(audio.workshop_audio_render(box, state.cue, scratch, 3200), 1);
  const samples = new Float32Array(audio.memory.buffer, scratch, 3200);
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (native) {
    // recording.blood.in fades the last second before converting to signed PCM.
    for (let i = 0; i < samples.length; i++) {
      const at = n * 3200 + i;
      const fade = Math.min(1, (720 * 1600 - 1 - Math.floor(at / 2)) / 48000);
      const delta = native.readInt16LE(44 + 2 * at) - 32767 * samples[i] * fade;
      if (Math.abs(delta) >= 2) assert.fail(`Audio diverged at sample ${at}`);
    }
  }
}
assert(peak > .08 && peak < 1);
const end = frame(1/30);
assert(!end.tour && !end.playing && end.zoom === 0);
assert.equal(end.step, initial.step + 120);
assert.equal(end.cue, 0);
wasm.workshop_close(id);
wasm.blood_free(ptr, 131072 * 4);
audio.blood_free(scratch, 3200 * 4);
console.log("Passed: public route, exact seek, frame resize, 720 tour frames and 24 s stereo.");
