// Same two bindings, 48-byte instances, triangle strip and WGSL as native.
// The page can await initialization directly, without Wasm stack switching.
async function gpuRenderer(canvas, lost) {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  const format = navigator.gpu.getPreferredCanvasFormat();
  const module = device.createShaderModule({code: document.querySelector("#shader").textContent});
  const pipeline = await device.createRenderPipelineAsync({
    layout: "auto",
    primitive: {topology: "triangle-strip"},
    vertex: {module, entryPoint: "vertex"},
    fragment: {module, entryPoint: "paint", targets: [{format, blend: {
      color: {srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha"},
      alpha: {srcFactor: "one", dstFactor: "one-minus-src-alpha"},
    }}]},
  });
  const context = canvas.getContext("webgpu");
  context.configure({device, format, alphaMode: "opaque"});
  device.lost.then(info => { if (info.reason !== "destroyed") lost(info.message); });
  const uniforms = device.createBuffer({size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
  const screen = new Float32Array(4);
  let storage, group;
  return (quads, time) => {
    if (!storage || storage.size < quads.byteLength) {
      const size = Math.max(quads.byteLength, (storage?.size || 65536) * 2);
      storage?.destroy();
      storage = device.createBuffer({size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST});
      group = device.createBindGroup({layout: pipeline.getBindGroupLayout(0), entries: [
        {binding: 0, resource: {buffer: uniforms}}, {binding: 1, resource: {buffer: storage}},
      ]});
    }
    screen[0] = canvas.width;
    screen[1] = canvas.height;
    screen[2] = time;
    device.queue.writeBuffer(uniforms, 0, screen);
    device.queue.writeBuffer(storage, 0, quads);
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({colorAttachments: [{
      view: context.getCurrentTexture().createView(),
      loadOp: "clear", storeOp: "store", clearValue: [0.035, 0.035, 0.035, 1],
    }]});
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.draw(4, quads.length / 12);
    pass.end();
    device.queue.submit([encoder.finish()]);
  };
}
