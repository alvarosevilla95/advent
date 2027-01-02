class WorkshopMusic extends AudioWorkletProcessor {
  constructor({ processorOptions: { module } }) {
    super();
    const wasm = this.wasm = new WebAssembly.Instance(module).exports;
    wasm.__wasm_call_ctors?.();
    this.box = wasm.workshop_audio_open();
    this.ptr = wasm.blood_alloc(128 * 2 * 4, 16) >>> 0;
    if (!this.box || !this.ptr) throw new Error("Music box allocation failed");
    this.samples = new Float32Array(wasm.memory.buffer, this.ptr, 256);
    this.cue = 0;
    this.port.onmessage = ({ data }) => { this.cue = data; };
  }

  process(_, outputs) {
    const left = outputs[0][0], right = outputs[0][1];
    // Web Audio owns planar channels. Render straight into reusable Wasm
    // scratch, splitting larger quanta without losing oscillator state.
    for (let offset = 0; offset < left.length; offset += 128) {
      const frames = Math.min(128, left.length - offset);
      if (!this.wasm.workshop_audio_render(this.box, this.cue, this.ptr, frames * 2)) {
        throw new Error("Music box lost its state");
      }
      if (this.samples.buffer !== this.wasm.memory.buffer) {
        this.samples = new Float32Array(this.wasm.memory.buffer, this.ptr, 256);
      }
      for (let i = 0; i < frames; i++) {
        left[offset + i] = this.samples[2 * i];
        right[offset + i] = this.samples[2 * i + 1];
      }
    }
    return true;
  }
}
registerProcessor("workshop-music", WorkshopMusic);
