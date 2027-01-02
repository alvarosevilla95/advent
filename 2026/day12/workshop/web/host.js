const element = id => document.getElementById(id);
const status = element("status");

async function openWorkshop() {
  const {module, instance} = await WebAssembly.instantiate(bytes);
  const wasm = instance.exports;
  wasm.__wasm_call_ctors?.();
  const source = input.length ? wasm.blood_alloc(input.length, 16) >>> 0 : 0;
  if (input.length && !source) throw new Error("Could not allocate the input");
  new Uint8Array(wasm.memory.buffer, source, input.length).set(input);
  const id = wasm.workshop_open(source, input.length);
  if (source) wasm.blood_free(source, input.length);
  if (!id) throw new Error("Could not construct the journey");
  const route = wasm.blood_alloc(16, 16) >>> 0;
  if (!route) throw new Error("Could not allocate the route counters");

  const viewport = element("viewport");
  let canvas = viewport.querySelector("canvas");
  let draw;
  function freshCanvas() {
    // A canvas cannot change its context type after WebGPU initialization.
    const replacement = canvas.cloneNode();
    canvas.replaceWith(replacement);
    canvas = replacement;
  }
  function software() {
    freshCanvas();
    draw = canvasRenderer(canvas);
    element("backend").textContent = "Canvas 2D";
  }
  function fallback() {
    freshCanvas();
    try {
      draw = webglRenderer(canvas, software);
    } catch (error) {
      console.warn("WebGL initialization failed", error);
      draw = null;
    }
    if (draw) element("backend").textContent = "WebGL 2";
    else software();
  }
  try {
    draw = await gpuRenderer(canvas, fallback);
  } catch (error) {
    console.warn("WebGPU initialization failed", error);
  }
  if (draw) element("backend").textContent = "WebGPU";
  else fallback();

  const sound = createSound(module, error => {
    console.warn(error);
    send(5);
    element("sound").disabled = true;
    element("sound").textContent = "No audio";
    status.textContent = "Sound unavailable in this browser. The map still works.";
  });
  function send(kind, x = 0, y = 0) {
    if (wasm.workshop_event(id, kind, x, y)) sound.enable();
  }
  function key(code) {
    send(3, code, 1);
    send(3, code, 0);
  }

  // Two owners: Wasm owns the player, JS owns one resizable transfer buffer.
  let capacity = 0, ptr = 0;
  function reserve(count) {
    if (ptr) wasm.blood_free(ptr, capacity * 4);
    capacity = Math.max(count, 2 * capacity);
    ptr = wasm.blood_alloc(capacity * 4, 16) >>> 0;
    if (!ptr) throw new Error("Could not allocate the scene buffer");
  }
  reserve(32768);
  function frame(dt, seconds) {
    let size = wasm.workshop_frame(id, dt, route, 2, ptr, capacity);
    if (size > capacity) {
      reserve(size);
      size = wasm.workshop_frame(id, 0, route, 2, ptr, capacity);
    }
    if (size < 8 || size > capacity || (size - 8) % 12) throw new Error("Invalid scene size");
    // Wasm may grow memory during any call. No typed view lives past this frame.
    const data = new Float32Array(wasm.memory.buffer, ptr, size);
    const [cue, playing, muted, zoom, width, , tour, following] = data;
    const [step, last] = new BigUint64Array(wasm.memory.buffer, route, 2);
    sound.cue(cue);
    draw(data.subarray(8), seconds);
    const seek = element("seek");
    if (seek.max === "1") {
      seek.max = String(last);
      text("cells", String(width * width));
      text("length", last.toLocaleString("en-US"));
    }
    if (seek.value !== String(step)) seek.value = String(step);
    text("position", step.toLocaleString("en-US"));
    const progress = step.toLocaleString("en-US") + " / " + element("length").textContent;
    if (seek.title !== progress) {
      seek.title = progress;
      seek.setAttribute("aria-valuetext", progress);
    }
    text("depth", "Depth " + zoom.toFixed(2));
    text("play", playing ? "Pause" : "Play");
    if (!element("sound").disabled) text("sound", muted ? "Muted" : "Sound on");
    element("sound").setAttribute("aria-pressed", String(!muted));
    element("follow").setAttribute("aria-pressed", String(!!following));
    text("tourLabel", tour ? "Restart tour" : "Take the tour");
  }
  function text(name, value) {
    const node = element(name);
    if (node.textContent !== value) node.textContent = value;
  }
  function resize() {
    const scale = Math.min(devicePixelRatio, 2);
    const width = Math.min(3200, 8 * Math.max(1, Math.round(canvas.clientWidth * scale / 8)));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = width * 5 / 8;
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  window.addEventListener("resize", resize);
  resize();

  const notes = document.querySelector("dialog");
  const codes = {ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, " ": 32};
  document.addEventListener("keydown", e => {
    if (notes.open || e.altKey || e.ctrlKey || e.metaKey || e.target.matches("input")) return;
    if (e.key === " " && e.target.matches("button") && e.target.matches(":focus-visible")) return;
    const code = codes[e.key] || (/^[mctfr]$/i.test(e.key) && e.key.toUpperCase().charCodeAt(0));
    if (!code) return;
    e.preventDefault();
    if (!e.repeat || e.key.startsWith("Arrow")) key(code);
  });
  document.querySelectorAll("[data-key]").forEach(button => {
    button.onclick = () => {
      key(+button.dataset.key);
      if (button.id === "restart") notes.close();
    };
  });
  element("seek").oninput = e => {
    wasm.workshop_seek(id, BigInt(e.target.value));
  };
  element("tour").onclick = () => {
    send(4);
    canvas.focus({preventScroll: true});
  };
  element("help").onclick = () => notes.showModal();
  notes.onclose = () => canvas.focus({preventScroll: true});
  const expand = element("expand");
  expand.hidden = !document.fullscreenEnabled;
  expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.querySelector("main").requestFullscreen();
  document.onfullscreenchange = () => {
    text("expand", document.fullscreenElement ? "Exit full screen" : "Full screen");
    canvas.focus({preventScroll: true});
  };

  // A single pointer still drives the native buttons, timeline and map.
  // On a second map contact, cancel the pending click before taking over.
  let pointer = null, tap = null, pinch = null;
  const fingers = new Map();
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*1280/r.width, y:(e.clientY-r.top)*800/r.height};
  }
  const onMap = ({x,y}) => x >= 48 && x <= 668 && y >= 80 && y <= 700;
  function move(p) {
    const {x,y} = p;
    send(0, x, y);
    canvas.style.cursor = onMap(p) ? (pointer === null ? "grab" : "grabbing")
      : y >= 714 && y <= 772 ? "ew-resize"
      : x >= 720 && x <= 1230 && y >= 562 && y <= 676 ? "pointer" : "default";
  }
  function measure() {
    const [a,b=a] = fingers.values();
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.max(8, Math.hypot(a.x-b.x, a.y-b.y))};
  }
  // Coalesce both fingers' moves before clamping the camera at map edges.
  function applyPinch() {
    if (!pinch) return;
    const next = measure();
    if (next.x === pinch.x && next.y === pinch.y && next.distance === pinch.distance) return;
    wasm.workshop_pinch(id, next.distance/pinch.distance, pinch.x, pinch.y, next.x, next.y);
    pinch = next;
  }
  viewport.onpointerdown = e => {
    if (e.button !== 0 || e.ctrlKey) return;
    const p = point(e);
    const finger = e.pointerType === "touch" && onMap(p);
    if (pointer !== null || pinch) {
      if (!finger || fingers.size !== 1) return;
      applyPinch();
      viewport.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, p);
      pointer = tap = null;
      send(6);
      pinch = measure();
      return;
    }
    pointer = e.pointerId;
    viewport.setPointerCapture(pointer);
    canvas.focus({preventScroll:true});
    if (finger) {
      fingers.set(pointer, p);
      tap = {x:e.clientX, y:e.clientY};
    }
    move(p);
    send(1, 1);
  };
  function drag(e) {
    const p = point(e);
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, p);
    if (pinch) return;
    if (pointer === null) {
      if (e.pointerType !== "touch") move(p);
      return;
    }
    if (pointer !== e.pointerId) return;
    if (tap && Math.hypot(e.clientX-tap.x, e.clientY-tap.y) < 8) return;
    tap = null;
    move(p);
  }
  viewport.onpointermove = e => {
    if (e.pointerId === pointer && e.pointerType === "mouse" && !e.buttons) cancel();
    else drag(e);
  };
  function finish(e, cancelled) {
    if (pinch && fingers.has(e.pointerId)) {
      if (!cancelled) drag(e);
      applyPinch();
      fingers.delete(e.pointerId);
      // The remaining finger pans at constant scale. It cannot become a tap.
      pinch = fingers.size ? measure() : null;
    } else if (pointer === e.pointerId) {
      if (cancelled) return cancel();
      drag(e);
      fingers.clear();
      pointer = tap = null;
      send(1, 0);
    }
  }
  function cancel() {
    fingers.clear();
    pinch = pointer = tap = null;
    send(6);
    send(0, -1, -1);
  }
  viewport.onpointerup = e => finish(e, false);
  viewport.onpointercancel = viewport.onlostpointercapture = e => finish(e, true);
  viewport.onpointerleave = () => { if (pointer === null && !pinch) send(0, -1, -1); };
  window.addEventListener("blur", cancel);
  window.addEventListener("resize", () => { if (pointer !== null || pinch) cancel(); });
  viewport.addEventListener("wheel", e => {
    const p = point(e);
    if (pinch || !onMap(p)) return;
    move(p);
    e.preventDefault();
    send(2, -e.deltaY / (e.deltaMode === 1 ? 1 : e.deltaMode === 2 ? 0.1 : 18));
  }, {passive:false});

  let previous, raf, seconds = 0;
  function tick(now) {
    const dt = previous === undefined ? 0 : Math.min((now - previous) / 1000, .1);
    seconds += dt;
    previous = now;
    try {
      applyPinch();
      frame(dt, seconds);
      raf = requestAnimationFrame(tick);
    } catch (error) {
      sound.close();
      status.textContent = "The workshop stopped. Reload to start again.";
      console.error(error);
    }
  }
  document.addEventListener("visibilitychange", () => { previous = undefined; });
  window.addEventListener("pagehide", e => {
    if (e.persisted) return;
    cancelAnimationFrame(raf);
    observer.disconnect();
    sound.close();
    wasm.blood_free(ptr, capacity * 4);
    wasm.blood_free(route, 16);
    wasm.workshop_close(id);
  });
  status.textContent = "";
  raf = requestAnimationFrame(tick);
}
openWorkshop().catch(error => {
  status.textContent = "The workshop couldn't start. Please use a browser with WebAssembly.";
  console.error(error);
});
