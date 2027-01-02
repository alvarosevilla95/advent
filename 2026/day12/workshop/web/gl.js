// WebGL2 consumes the same 48-byte records as the storage buffer in WebGPU.
function webglRenderer(canvas, lost) {
  const gl = canvas.getContext("webgl2", {alpha: false, antialias: false, depth: false});
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [id, stage] of [["vertex", gl.VERTEX_SHADER], ["fragment", gl.FRAGMENT_SHADER]]) {
    const shader = gl.createShader(stage);
    gl.shaderSource(shader, document.getElementById(id).textContent.trim());
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`${id}: ${gl.getShaderInfoLog(shader)}`);
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  // bnaga emits one std140 block per stage. Both read the same screen vector.
  const screen = new Float32Array(4);
  const uniforms = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, uniforms);
  gl.bufferData(gl.UNIFORM_BUFFER, screen.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, uniforms);
  // Supply the four vertex indices as an active, divisor-zero attribute.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array([0, 1, 2, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_BYTE, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, 16 * i);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0.035, 0.035, 0.035, 1);
  canvas.addEventListener("webglcontextlost", () => lost("WebGL context lost"), {once: true});

  return (quads, time) => {
    screen[0] = canvas.width;
    screen[1] = canvas.height;
    screen[2] = time;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, screen);
    gl.bufferData(gl.ARRAY_BUFFER, quads, gl.STREAM_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, quads.length / 12);
  };
}
