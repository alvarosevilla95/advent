function createSound(module, onFailure) {
  let context, node, opening, closed = false;
  let latest = 0;

  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener("visibilitychange", visibility);
    node?.disconnect();
    node?.port.close();
    node = null;
    // Closing the graph releases the entire worklet instance, including
    // its MusicBox and scratch buffer. It shares no memory with the scene.
    context?.close().catch(() => {});
    context = null;
  }

  function fail(error) {
    if (closed) return;
    close();
    onFailure(error);
  }

  function visibility() {
    if (!context) return;
    if (document.hidden) {
      node?.port.postMessage(0);
      context.suspend().catch(fail);
    } else {
      node?.port.postMessage(latest);
      context.resume().catch(fail);
    }
  }

  async function install(ctx) {
    const source = document.getElementById("worklet").textContent;
    // A file: document has an opaque origin. Chrome rejects blob:null
    // module URLs there, so load this self-contained worklet as data.
    await ctx.audioWorklet.addModule("data:text/javascript;charset=utf-8," + encodeURIComponent(source));
    if (closed) return;
    node = new AudioWorkletNode(ctx, "workshop-music", {
      numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2],
      processorOptions: { module },
    });
    node.onprocessorerror = () => fail(new Error("Music box processor stopped"));
    node.port.postMessage(document.hidden ? 0 : latest);
    node.connect(ctx.destination);
  }

  return {
    // Call synchronously from the gesture that opts in to sound.
    async enable() {
      if (closed || document.hidden) return;
      try {
        if (!context) {
          context = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" });
          if (context.sampleRate !== 48000 || !context.audioWorklet) {
            throw new Error("48 kHz AudioWorklet unavailable");
          }
          document.addEventListener("visibilitychange", visibility);
        }
        const started = context.resume();
        opening ??= install(context);
        await Promise.all([started, opening]);
      } catch (error) {
        fail(error);
      }
    },
    cue(value) {
      if (latest === value) return;
      latest = value;
      if (!document.hidden) node?.port.postMessage(value);
    },
    close,
  };
}
