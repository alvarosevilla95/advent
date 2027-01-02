// Replay Blood's quads when WebGPU is unavailable. The map, glyphs and
// hit targets still come from the same scene. Only the press is a still.
function canvasRenderer(canvas) {
  const c = canvas.getContext("2d", { alpha: false });
  const press = document.getElementById("press");
  const pi = Math.PI;
  const paper = c.createRadialGradient(145, 106, 0, 145, 106, 510);
  paper.addColorStop(0, "#1a0b0c");
  paper.addColorStop(1, "#090909");

  function room(x, y, side, id, mask) {
    const r = side / 2;
    c.fillStyle = ["#141414", "#1e1d1c", "#181717", "#101010"][id % 4];
    c.fillRect(x, y, side, side);
    c.lineWidth = 1;
    c.strokeStyle = "#393736";
    c.strokeRect(x + 0.5, y + 0.5, side - 1, side - 1);
    c.fillStyle = "#63605e";
    for (const dx of [2, side - 3]) for (const dy of [2, side - 3]) {
      c.fillRect(x + dx, y + dy, 1, 1);
    }
    // Door bits use the shader's N, E, S, W order.
    c.beginPath();
    if (mask & 2) { c.moveTo(x + side, y + r); c.arc(x + side, y, r, pi / 2, pi); }
    if (mask & 4) { c.moveTo(x + r, y); c.lineTo(x + r, y + side); }
    if (mask & 8) { c.moveTo(x + r, y); c.arc(x, y, r, 0, pi / 2); }
    if (mask & 64) { c.moveTo(x + r, y + side); c.arc(x + side, y + side, r, pi, 1.5 * pi); }
    if (mask & 128) { c.moveTo(x, y + r); c.lineTo(x + side, y + r); }
    if (mask & 2048) { c.moveTo(x, y + r); c.arc(x, y + side, r, 1.5 * pi, 2 * pi); }
    c.lineWidth = side * 0.1;
    c.strokeStyle = "#79736a24";
    c.stroke();
    c.lineWidth = side * 0.054;
    c.strokeStyle = "#55514d";
    c.stroke();
  }

  function light(x, y, time) {
    const glow = c.createRadialGradient(x, y, 0, x, y, 23);
    glow.addColorStop(0, "#ff203a");
    glow.addColorStop(1, "#ff203a00");
    c.fillStyle = glow;
    c.fillRect(x - 24, y - 24, 48, 48);
    c.fillStyle = c.strokeStyle = "#ffffdc";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x, y, 10.5 + 1.5 * Math.sin(3 * time), 0, 2 * pi);
    c.stroke();
    c.fillRect(x - 16, y - 0.5, 32, 1);
    c.fillRect(x - 0.5, y - 16, 1, 32);
    c.beginPath();
    c.arc(x, y, 4, 0, 2 * pi);
    c.fill();
  }

  return (q, time) => {
    const sx = canvas.width / 1280, sy = canvas.height / 800;
    c.setTransform(sx, 0, 0, sy, 0, 0);
    let clipped = false;
    for (let i = 0; i < q.length; i += 12) {
      const x = q[i], y = q[i + 1], w = q[i + 2], h = q[i + 3];
      const a = q[i + 4], b = q[i + 5], alpha = q[i + 7], kind = q[i + 10];
      const map = (kind >= 2 && kind <= 4) || kind === 6;
      if (map !== clipped) {
        if (map) {
          c.save();
          c.beginPath();
          c.rect(48, 80, 620, 620);
          c.clip();
        } else c.restore();
        clipped = map;
      }
      c.globalAlpha = alpha;
      if (kind === 0) {
        c.fillStyle = `rgb(${a * 255},${b * 255},${q[i + 6] * 255})`;
        if (!q[i + 8] && !q[i + 9]) { c.fillRect(x, y, w, h); continue; }
        // Snap adjacent glyph pixels to the same edge to avoid hairline gaps.
        c.beginPath();
        for (let row = 0; row < 7; row++) {
          const bits = q[i + 8 + (row >> 2)] >> (5 * (row % 4));
          const top = Math.round((y + row * h / 7) * sy);
          const bottom = Math.round((y + (row + 1) * h / 7) * sy);
          for (let k = 0; k < 5; k++) if (bits & (16 >> k)) {
            const left = Math.round((x + k * w / 5) * sx);
            const right = Math.round((x + (k + 1) * w / 5) * sx);
            c.rect(left / sx, top / sy, (right - left) / sx, (bottom - top) / sy);
          }
        }
        c.fill();
      } else if (kind === 1 || kind === 7) {
        c.fillStyle = kind === 1 ? paper : "#f4344b";
        c.fillRect(x, y, w, h);
      } else if (kind === 2) {
        room(x, y, w, a, b);
      } else if (kind === 3) {
        c.fillStyle = "#0d0d0d";
        if (a) {
          const wall = c.createLinearGradient(0, y, 0, y + h);
          wall.addColorStop(0, "#504d4a");
          wall.addColorStop(1, "#292626");
          c.fillStyle = wall;
        }
        c.fillRect(x, y, w, h);
        if (a) {
          c.fillStyle = "#817e76";
          c.fillRect(x + 1, y + 1, w - 2, 1);
        }
      } else if (kind === 4) {
        // One stroke per glow band and detail level, even on a 5,000-segment path.
        c.beginPath();
        do {
          c.moveTo(q[i] + 7, q[i + 1] + 7);
          c.lineTo(q[i] + q[i + 2] - 7, q[i + 1] + q[i + 3] - 7);
          i += 12;
        } while (q[i + 10] === 4 && q[i + 4] === a && q[i + 7] === alpha);
        i -= 12;
        c.lineCap = "round";
        for (const [extra, color] of [[9, "#ff102f21"], [4, "#ff122e52"], [0, "#ff374f"]]) {
          c.lineWidth = 2 * a + extra;
          c.strokeStyle = color;
          c.stroke();
        }
      } else if (kind === 5 || kind === 6) {
        light(x + w / 2, y + h / 2, time);
      } else if (kind === 8 && press.complete && press.naturalWidth) {
        c.drawImage(press, x, y, w, h);
      }
    }
    if (clipped) c.restore();
  };
}
