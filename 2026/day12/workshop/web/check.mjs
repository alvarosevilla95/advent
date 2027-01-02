// Run after build.sh. Exercise the exact bytes shipped to the browser.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const example = process.argv[2] === "--example";
const edition = example ? "example" : "public";
const root = new URL("../../../", import.meta.url);
const file = new URL(`.blood/day12/browser/${edition}/index.html`, root);
const page = readFileSync(file, "utf8");
const bytes = Buffer.from(page.match(/const bytes = decode\("([A-Za-z0-9+/=]+)"\)/)[1], "base64");
const input = Buffer.from(page.match(/const input = decode\("([A-Za-z0-9+/=]*)"\)/)[1], "base64");
if (example) assert.equal(input.length, 0);
else assert(input.length && input.equals(readFileSync(new URL("inputs/day12.txt", root))));
const module = new WebAssembly.Module(bytes);
assert.deepEqual(WebAssembly.Module.imports(module), []);
function instance() {
  const e = new WebAssembly.Instance(module).exports;
  e.__wasm_call_ctors?.();
  return e;
}

const wasm = instance();
const source = input.length ? wasm.blood_alloc(input.length, 16) >>> 0 : 0;
new Uint8Array(wasm.memory.buffer, source, input.length).set(input);
const id = wasm.workshop_open(source, input.length);
if (source) wasm.blood_free(source, input.length);
const route = wasm.blood_alloc(16, 16) >>> 0;
assert(id);
const send = (kind, x = 0, y = 0) => wasm.workshop_event(id, kind, x, y);
const ptr = wasm.blood_alloc(4 * 262144, 16) >>> 0;
assert(ptr);
function frame(dt = 0) {
  const length = wasm.workshop_frame(id, dt, route, 2, ptr, 262144);
  assert(length > 8 && length <= 262144 && (length - 8) % 12 === 0);
  const data = new Float32Array(wasm.memory.buffer, ptr, length);
  assert(data.every(Number.isFinite));
  const [cue, playing, muted, zoom, width, routes, tour, following] = data;
  const [step, last] = new BigUint64Array(wasm.memory.buffer, route, 2);
  return {cue, playing, muted, zoom, step, last, width, routes, tour, following};
}

const initial = frame();
assert.equal(initial.step, 0n);
assert(!initial.muted && !initial.playing);
if (example) {
  assert.equal(initial.last, 19472200n);
  assert.equal(initial.width, 5);
}
const anchor = initial.last >= 500000000000000n ? 500000000000000n : initial.last / 2n;
wasm.workshop_seek(id, initial.last - 1n);
assert.equal(frame().step, initial.last - 1n);
send(3, 39, 1);
assert.equal(frame().step, initial.last);
send(3, 82, 1);
assert.equal(frame().step, 0n);
send(0, 1100, 587);
send(1, 1);
send(1, 0);
assert.equal(frame().muted, 1);
send(1, 1);
assert.equal(send(1, 0), 1);
assert.equal(frame().muted, 0);

const audio = instance();
const box = audio.workshop_audio_open();
const scratch = audio.blood_alloc(3200 * 4, 16) >>> 0;
assert(box && scratch);
const wav = process.argv[example ? 3 : 2];
const native = wav && readFileSync(wav);
if (native) {
  assert.equal(native.toString("ascii", 36, 40), "data");
  assert.equal(native.length, 44 + 720 * 3200 * 2);
}
send(4);
const start = frame();
assert(start.tour && start.playing);
const needed = wasm.workshop_frame(id, 1/30, route, 2, 0, 0);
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
assert.equal(end.step, anchor + 120n);
assert.equal(end.cue, 0);
wasm.workshop_close(id);
wasm.blood_free(route, 16);
wasm.blood_free(ptr, 262144 * 4);
audio.blood_free(scratch, 3200 * 4);
console.log(`Passed: ${initial.width}×${initial.width}, ${initial.routes} shared routes, exact seek, frame resize, 720 tour frames and 24 s stereo.`);
