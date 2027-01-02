// Original pixel art. Build the landscape once per resize, then animate the
// light, reflections, cargo ship and snowfall on a small integer grid.
;(() => {
  const letters = {
    P: [30, 17, 17, 30, 16, 16, 16],
    E: [31, 16, 16, 30, 16, 16, 31],
    R: [30, 17, 17, 30, 20, 18, 17],
    I: [31, 4, 4, 4, 4, 4, 31],
    L: [16, 16, 16, 16, 16, 16, 31],
    O: [14, 17, 17, 17, 17, 17, 14],
    U: [17, 17, 17, 17, 17, 17, 14],
    S: [15, 16, 16, 14, 1, 1, 30]
  }
  const title = document.getElementById('title')
  const pixels = (word, start) =>
    Array.from(word, (c, i) =>
      letters[c]
        .map((bits, y) =>
          Array.from({ length: 5 }, (_, x) =>
            bits & (16 >> x)
              ? 'M' + (start + 6 * i + x) + ' ' + y + 'h1.06v1.06H' + (start + 6 * i + x) + 'z'
              : ''
          ).join('')
        )
        .join('')
    ).join('')
  // The site edition supplies its own lettering.
  if (title) for (const [word, x, face, shadow] of [
    ['PERILOUS', 0, '#fff7dc', '#709baf'],
    ['PIER', 52, '#ffda73', '#d57137']
  ]) {
    for (const [y, fill] of [
      [0.8, shadow],
      [0, face]
    ]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', pixels(word, x))
      path.setAttribute('fill', fill)
      path.setAttribute('transform', 'translate(0 ' + y + ')')
      title.append(path)
    }
  }

  const canvas = document.getElementById('sea')
  const ctx = canvas.getContext('2d')
  const pause = document.getElementById('motion')
  const skyline = document.createElement('canvas')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let w,
    h,
    horizon,
    beaconX,
    beaconY,
    snow,
    glints,
    cargo = [],
    paused = motion.matches
  let pen,
    seed,
    clock = 0,
    previous = 0,
    frame
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const round = Math.round
  const navy = '#09182e',
    ice = '#bbe5e9',
    gold = '#ffcd70'
  function box(x, y, width, height, color) {
    pen.fillStyle = color
    pen.fillRect(round(x), round(y), round(width), round(height))
  }
  function glow(x, y, r, color) {
    const g = pen.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    box(x - r, y - r, r * 2, r * 2, g)
  }
  function gradient(y, end, colors) {
    const g = pen.createLinearGradient(0, y, 0, end)
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
    return g
  }
  function pine(x, y, size) {
    box(x - 1, y - size, 2, size, navy)
    for (let i = 2; i < size - 1; i++) {
      const width = Math.floor(i * 0.23 + (i % 5) * 0.48)
      box(x - width, y - size + i, width * 2 + 1, 1, navy)
      if (i % 5 === 3) box(x - width, y - size + i, width, 1, '#4c8296')
    }
  }
  function cabin(x, y, color) {
    box(x, y - 10, 19, 10, navy)
    box(x + 1, y - 8, 17, 8, color)
    box(x + 13, y - 16, 3, 6, navy)
    for (let i = 0; i < 6; i++) {
      box(x + 3 - i, y - 14 + i, 13 + 2 * i, 1, i < 3 ? ice : navy)
    }
    for (const k of [3, 8, 13]) {
      box(x + k, y - 7, 3, 5, navy)
      box(x + k, y - 6, 2, 3, gold)
    }
    glow(x + 9, y - 5, 12, '#ffb34744')
  }
  function mountains(base, range, shade, bright) {
    let x = -42,
      y = base
    while (x < w) {
      const peak = round(x + 20 + random() * 32),
        top = round(base - range * (0.24 + random() * 0.76))
      const end = round(peak + 18 + random() * 29),
        next = round(base - random() * 5)
      for (let i = x; i < end; i++) {
        const f = i < peak ? (peak - i) / (peak - x) : (i - peak) / (end - peak)
        const ridge = round(top + ((i < peak ? y : next) - top) * f + random() * 1.5)
        box(i, ridge, 1, horizon - ridge, shade)
        if (f < 0.6) box(i, ridge, 1, (0.6 - f) * range * (i < peak ? 0.47 : 0.15) * random(), bright)
      }
      x = end
      y = next
    }
  }
  function landscape() {
    const small = canvas.clientWidth <= 720
    h = small ? 138 : 152
    w = Math.max(1, round((canvas.clientWidth * h) / canvas.clientHeight))
    canvas.width = skyline.width = w
    canvas.height = skyline.height = h
    horizon = h - 29
    beaconX = round(w / 2 + Math.min(w * 0.305, 167))
    beaconY = small ? 69 : 39
    seed = 4026
    pen = skyline.getContext('2d')
    box(0, 0, w, horizon, gradient(0, horizon, ['#071426', '#10224a', '#273c75', '#536c98', '#f39982']))
    // Aurora curtains, brightest along the lower fold.
    for (let x = 0; x < w; x++) {
      const edge = round(
        33 + 16 * Math.sin(x * 0.021) + 6 * Math.sin(x * 0.046) + (17 * x) / w + random() * 2
      )
      const strength = Math.min(1, (x / w) * 1.45) * (0.7 + 0.3 * Math.sin(x * 0.08))
      pen.globalAlpha = strength * (0.69 + 0.31 * random())
      box(
        x,
        0,
        1,
        edge + 8,
        gradient(edge - 54, edge + 8, ['#6263e000', '#52dace66', '#32ffbdac', '#83ffd6', '#67f8da00'])
      )
      const band = round(edge - 17 - 12 * Math.sin(x * 0.026))
      box(x, 0, 1, band + 6, gradient(band - 38, band + 6, ['#9169ee00', '#8a94ef88', '#a1ceff00']))
    }
    pen.globalAlpha = 1
    for (let i = 0; i < w * 0.34; i++) {
      const x = round(random() * w),
        y = round(random() * 90)
      box(x, y, 1, 1, random() < 0.5 ? '#ddfcffad' : '#a7e0ff55')
      if (i % 21 === 0) {
        box(x - 1, y, 3, 1, ice)
        box(x, y - 1, 1, 3, ice)
      }
    }
    const moonX = small ? round(w * 0.916) : beaconX - 70,
      moonY = small ? 42 : 32
    glow(moonX, moonY, 25, '#fdf5c574')
    for (let y = -9; y <= 9; y++) {
      const r = round(Math.sqrt(85 - y * y))
      box(moonX - r, moonY + y, 2 * r + 1, 1, '#fff5cf')
    }
    mountains(horizon - 9, small ? 20 : 40, '#36547d', '#92c5dc')
    mountains(horizon - 3, small ? 13 : 25, '#1a3657', '#5486ad')
    box(0, horizon, w, 29, gradient(horizon, h, ['#246083', '#113552', '#081626']))
    for (let i = 0; i < w; i++) {
      box(
        random() * w,
        horizon + random() * 24,
        1 + random() * 10,
        1,
        random() < 0.6 ? '#0b1e3866' : '#69badc43'
      )
    }
    // Breakwater, cottages and pine trees.
    for (let x = beaconX - 42; x < w; x++) {
      const rise = round(Math.min(16, (x - beaconX + 42) / 3) + Math.sin(x * 0.09) * 2 + random() * 2)
      box(x, horizon - rise, 1, rise + 4, navy)
      box(x, horizon - rise, 1, 2, '#608eab')
    }
    for (let x = beaconX + 16; x < w; x += 7 + random() * 8)
      pine(round(x), horizon - 11, round(14 + random() * 18))
    cabin(beaconX + 10, horizon - 10, '#924235')
    cabin(beaconX + 33, horizon - 10, '#254363')
    // Red and white lighthouse with a gallery, lantern room and weathervane.
    const x = beaconX,
      y = beaconY,
      height = horizon - y - 10
    for (let i = 8; i < height; i++) {
      const r = 6 + Math.floor((i / height) * 6),
        red = Math.floor(((i - 7) * 5) / (height - 7)) % 2
      box(x - r, y + i, r * 2 + 1, 1, navy)
      box(x - r + 1, y + i, r * 2 - 1, 1, red ? '#f6634b' : '#f6eecc')
      box(x + 2, y + i, r - 2, 1, red ? '#ac3545' : '#7395ac')
      box(x + r - 3, y + i, 3, 1, red ? '#682e45' : '#47617c')
      if (i % 15 < 5) box(x - 3, y + i, 3, 1, navy)
    }
    box(x - 13, horizon - 11, 27, 4, navy)
    box(x - 6, y - 5, 13, 12, navy)
    box(x - 5, y - 4, 11, 9, gold)
    box(x - 3, y - 4, 1, 9, '#ac583c')
    box(x + 3, y - 4, 1, 9, '#ac583c')
    box(x, y - 19, 1, 14, navy)
    box(x, y - 18, 7, 3, '#e74e49')
    for (let i = 0; i < 6; i++) box(x - i - 1, y - 12 + i, 2 * i + 3, 1, i < 4 ? '#ff6448' : '#a33240')
    box(x - 9, y - 6, 19, 2, navy)
    box(x - 10, y + 6, 21, 3, navy)
    box(x - 10, y + 2, 21, 1, navy)
    for (let i = -10; i <= 10; i += 4) box(x + i, y + 2, 1, 5, navy)
    const dock = round(w * 0.23)
    for (let i = 0; i < dock; i += 11) {
      box(i, horizon - 4, 4, 19, navy)
      box(i, horizon - 5, 4, 2, ice)
    }
    box(0, horizon, dock + 4, 4, navy)
    for (let i = 0; i < dock - 34; i += 24) cabin(i, horizon - 2, random() < 0.5 ? '#824758' : '#2b4766')
    box(dock - 10, horizon - 22, 2, 22, navy)
    box(dock - 12, horizon - 23, 6, 2, navy)
    box(dock - 11, horizon - 21, 4, 5, gold)
    glow(dock - 9, horizon - 19, 12, '#ffbe58b0')
    glints = Array.from({ length: 55 }, () => [random() * w, random() * 84, random() * 6])
    snow = Array.from({ length: round(w / 3) }, () => [random() * w, random() * h, 4 + random() * 9])
    pen = ctx
  }

  function ship(center, y) {
    const x = round(center) - 47
    box(x + 7, y - 10, 80, 4, navy)
    for (let i = 0; i < 9; i++) box(x + i, y - 8 + i, 96 - i * 2, 1, i < 6 ? navy : '#ca5245')
    box(x + 5, y - 8, 86, 1, '#6594ad')
    for (let i = 0; i < 7; i++) box(x + 8 + i * 3, y - 5, 1, 1, gold)
    box(x + 11, y - 25, 6, 10, navy)
    box(x + 11, y - 24, 6, 3, '#e14b42')
    box(x + 7, y - 18, 20, 8, '#eee1bf')
    box(x + 9, y - 22, 16, 5, '#ecc883')
    box(x + 7, y - 23, 20, 2, navy)
    for (let i = 0; i < 4; i++) box(x + 10 + 4 * i, y - 21, 3, 3, navy)
    box(x + 25, y - 32, 1, 21, navy)
    box(x + 22, y - 31, 7, 1, navy)
    box(x + 25, y - 33, 1, 2, gold)
    box(x + 87, y - 18, 1, 10, navy)
    box(x + 87, y - 18, 2, 2, gold)
    const colors = cargo.length ? cargo : ['#f97863', '#f7b851', '#7ee0c1', '#69bbfc']
    const n = Math.min(colors.length, 12)
    for (let i = 0; i < n; i++) {
      const start = round(30 + (i * 54) / n),
        size = round(30 + ((i + 1) * 54) / n) - start - 1
      box(x + start, y - 18, size, 8, colors[i])
      box(x + start, y - 18, size, 1, '#ffffff68')
      for (let j = 1; j < size; j += 3) box(x + start + j, y - 16, 1, 6, '#101c383d')
    }
    for (let i = 0; i < 6; i++) {
      const p = (i / 6 + clock * 0.25) % 1
      pen.globalAlpha = 0.5 * (1 - p)
      box(x + 12 - 16 * p + Math.sin(p * 8) * 2, y - 27 - p * 10, 2 + p * 5, 2 + p * 3, '#b9d8ec')
    }
    pen.globalAlpha = 1
    for (let i = 0; i < 15; i++)
      box(x - 6 + i * 6 + Math.sin(clock + i) * 4, y + 1 + (i % 3), 5, 1, i % 2 ? '#99e3ee' : '#5176a5')
  }
  function render() {
    ctx.drawImage(skyline, 0, 0)
    for (const [x, y, p] of glints) if (Math.sin(clock * 1.6 + p) > 0.75) box(x, y, 1, 1, '#fff9e0')
    const beam = ctx.createLinearGradient(beaconX - 174, 0, beaconX, 0)
    beam.addColorStop(0, '#fff3a900')
    beam.addColorStop(1, '#ffe3a382')
    const aim = beaconY + Math.sin(clock * 0.7) * 17 + 8
    ctx.beginPath()
    ctx.moveTo(beaconX, beaconY)
    ctx.lineTo(beaconX - 174, aim - 24)
    ctx.lineTo(beaconX - 174, aim + 24)
    ctx.fillStyle = beam
    ctx.fill()
    glow(beaconX, beaconY, 17, '#fff17ad4')
    box(beaconX - 2, beaconY - 3, 5, 7, '#ffffdd')
    for (let i = 0; i < 18; i++) {
      box(
        beaconX + Math.sin(i * 12 + clock * 2) * (i * 0.7 + 3) - 3,
        horizon + i + 4,
        3 + i * 0.26,
        1,
        i % 3 ? '#fbaf508c' : '#ffe5a6'
      )
    }
    ship(w * 0.48 + Math.sin(clock * 0.2) * w * 0.045, horizon + 9 + round(Math.sin(clock * 2)))
    for (const [x, y, v] of snow)
      box((x + clock * v * 0.32) % w, (y + clock * v) % h, 1, 1, v > 10 ? '#e5efffe0' : '#d0f4ff77')
    box(0, h - 13, w, 13, gradient(h - 13, h, ['#08162600', '#081626']))
  }
  function tick(now) {
    if (now - previous > 48) {
      clock += Math.min(100, now - previous) / 1000
      previous = now
      render()
    }
    frame = requestAnimationFrame(tick)
  }
  function syncMotion() {
    cancelAnimationFrame(frame)
    pause.title = paused ? 'Animate harbour' : 'Pause harbour animation'
    pause.setAttribute('aria-label', pause.title)
    pause.querySelector('path').setAttribute('d', paused ? 'M6 4L15 10L6 16Z' : 'M7 4v12M13 4v12')
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick)
  }
  window.loadCargo = (colors) => {
    cargo = colors
    render()
  }
  pause.onclick = () => {
    paused = !paused
    syncMotion()
  }
  motion.onchange = () => {
    paused = motion.matches
    syncMotion()
  }
  document.addEventListener('visibilitychange', syncMotion)
  window.addEventListener('resize', () => {
    landscape()
    render()
  })
  landscape()
  render()
  syncMotion()
})()
