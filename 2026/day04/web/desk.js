const byId = (id) => document.getElementById(id)
const scan = byId('scan'),
  period = byId('period'),
  retry = byId('retry')
const grid = byId('grid'),
  strip = byId('strip'),
  candidates = byId('candidates')
const play = byId('play'),
  sweep = byId('sweep')
const colours = 'roygbv'
const names = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet', 'Unknown']
let active, result, retryTimer, scanTimer, noteTimer, audio

function describe(color) {
  return names[(colours + '?').indexOf(color)]
}

function load(barcode) {
  scan.value = barcode
  scan.setSelectionRange(barcode.length, barcode.length)
  return repair()
}

for (const color of colours + '?') {
  const key = document.createElement('button')
  key.dataset.c = key.textContent = color
  key.title = 'Insert ' + describe(color).toLowerCase()
  key.setAttribute('aria-label', key.title)
  key.onclick = () => {
    scan.focus()
    if (scan.selectionStart === scan.selectionEnd && scan.value.length >= scan.maxLength) return
    scan.setRangeText(color, scan.selectionStart, scan.selectionEnd, 'end')
    repair()
  }
  byId('palette').append(key)
}

byId('shuffle').onclick = () => {
  // An intact first copy with a unique final colour forces the exact period.
  const pick = (n) => Math.floor(Math.random() * n)
  const size = 3 + pick(6),
    last = pick(6)
  const program =
    Array.from({ length: size - 1 }, () => colours[(last + 1 + pick(5)) % 6]).join('') + colours[last]
  const tail = Array.from({ length: size + 1 + pick(size) }, (_, i) =>
    Math.random() < 0.52 ? '?' : program[i % size]
  )
  tail[pick(tail.length)] = '?'
  load(program + tail.join(''))
}

byId('clear').onclick = () => {
  load('')
  scan.focus()
}
for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => load(button.textContent)
}

function trace(slot) {
  const n = Number(period.value)
  for (const selector of ['#grid .cell', '#strip i']) {
    document.querySelectorAll(selector).forEach((el, i) => el.classList.toggle('traced', i % n === slot))
  }
}
for (const target of [grid, strip]) {
  target.addEventListener('pointerover', (e) => {
    if (e.target.dataset.index != null) trace(Number(e.target.dataset.index) % Number(period.value))
  })
  target.addEventListener('pointerleave', () => trace(-1))
}

// Mirror the short-row solver. A conflict at distance d rules out
// every divisor of d, even with missing stripes in between.
function showCandidates(barcode) {
  candidates.replaceChildren()
  candidates.hidden = barcode.length > 8
  if (candidates.hidden) return
  let blocked = 0
  for (let i = 0; i < barcode.length; i++) {
    if (barcode[i] === '?') continue
    for (let j = i + 1; j < barcode.length; j++) {
      if (barcode[j] === '?' || barcode[i] === barcode[j]) continue
      for (let p = 1; p <= j - i; p++) {
        if ((j - i) % p === 0) blocked |= 1 << (p - 1)
      }
    }
  }
  for (let p = 1; p <= barcode.length; p++) {
    const key = document.createElement('button')
    const conflict = Boolean(blocked & (1 << (p - 1)))
    key.classList.toggle('blocked', conflict)
    key.textContent = p
    key.setAttribute('aria-label', 'Period ' + p + (conflict ? ', colour conflict' : ', compatible'))
    key.onclick = () => choose(p)
    candidates.append(key)
  }
}

// The server chooses the minimum. The inspector shows the evidence for any
// candidate, including the two original stripes that disagree in a column.
function inspect() {
  const n = Number(period.value)
  byId('value').value = n
  byId('minus').disabled = n === 1
  byId('plus').disabled = n === scan.value.length
  Array.from(candidates.children).forEach((key, i) => key.setAttribute('aria-pressed', String(i + 1 === n)))
  grid.replaceChildren()
  const known = new Map()
  let row, conflict
  for (const [i, color] of Array.from(scan.value).entries()) {
    const slot = i % n
    if (slot === 0) {
      row = document.createElement('div')
      row.className = 'line'
      grid.append(row)
    }
    const cell = document.createElement('span')
    cell.dataset.c = cell.textContent = color
    cell.dataset.index = i
    cell.title = 'Stripe ' + (i + 1) + ' · ' + describe(color) + ' · Column ' + (slot + 1)
    cell.className = 'cell'
    row.append(cell)
    if (color === '?') continue
    const first = known.get(slot)
    if (!first) known.set(slot, { color, cell, i })
    else if (color !== first.color) {
      first.cell.classList.add('conflict')
      cell.classList.add('conflict')
      if (!conflict) {
        const gap = i - first.i
        conflict = `${describe(first.color)} at stripe ${first.i + 1} and ${describe(color).toLowerCase()} at stripe ${i + 1} both need column ${slot + 1}.`
        if (!candidates.hidden) {
          const divisors = []
          for (let p = 1; p <= gap; p++) if (gap % p === 0) divisors.push(p)
          conflict += gap === 1
            ? ' Adjacent colours differ, so period 1 fails.'
            : ` Their gap of ${gap} rules out every divisor of ${gap} (${divisors.join(', ')}).`
        }
      }
    }
  }
  trace(-1)
  const verdict = byId('verdict')
  verdict.classList.toggle('bad', Boolean(conflict))
  verdict.textContent = conflict
    ? '× Colour conflict'
    : n === result.period
      ? '✓ Shortest match'
      : '✓ Compatible'
  byId('reason').textContent =
    conflict ||
    (n === result.period
      ? 'All known colours line up. No shorter program fits.'
      : 'This works, but the shortest program uses ' +
        result.period +
        (result.period === 1 ? ' instruction.' : ' instructions.'))
}

function stopScan() {
  clearTimeout(scanTimer)
  scanTimer = null
  sweep.firstElementChild.textContent = '▶'
  sweep.lastElementChild.textContent = 'Auto-scan'
}
function choose(n) {
  stopScan()
  period.value = n
  inspect()
}
period.oninput = () => choose(period.value)
byId('minus').onclick = () => choose(Number(period.value) - 1)
byId('plus').onclick = () => choose(Number(period.value) + 1)
byId('best').onclick = () => choose(result.period)
sweep.onclick = () => {
  if (scanTimer) return stopScan()
  sweep.firstElementChild.textContent = '■'
  sweep.lastElementChild.textContent = 'Stop scan'
  function step(n) {
    period.value = n
    inspect()
    if (n === result.period) return stopScan()
    scanTimer = setTimeout(() => step(n + 1), Math.min(750, Math.max(50, 7500 / result.period)))
  }
  step(1)
}

// Six notes of a pentatonic scale. Strike a shorter, softer note for a repair.
function stopMusic() {
  clearTimeout(noteTimer)
  noteTimer = null
  play.lastElementChild.textContent = 'Play strip'
  strip.querySelector('.sounding')?.classList.remove('sounding')
}
function strike(i) {
  strip.querySelector('.sounding')?.classList.remove('sounding')
  if (i >= result.repaired.length) return stopMusic()
  const bar = strip.children[i]
  bar.classList.add('sounding')
  if (
    bar.offsetLeft < strip.offsetLeft + strip.scrollLeft ||
    bar.offsetLeft + bar.offsetWidth > strip.offsetLeft + strip.scrollLeft + strip.clientWidth
  ) {
    strip.scrollLeft = bar.offsetLeft - strip.offsetLeft
  }
  const softer = scan.value[i] === '?'
  const pitch = [0, 2, 4, 7, 9, 12][colours.indexOf(result.repaired[i])]
  const t = audio.currentTime
  const gain = audio.createGain(),
    osc = audio.createOscillator()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(softer ? 0.075 : 0.13, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + (softer ? 0.25 : 0.55))
  osc.frequency.value = 293.66 * 2 ** (pitch / 12)
  osc.type = 'sine'
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t + 0.56)
  noteTimer = setTimeout(() => strike(i + 1), result.repaired.length > 48 ? 105 : 205)
}
play.onclick = async () => {
  if (noteTimer) return stopMusic()
  const current = active
  try {
    audio ??= new AudioContext()
    await audio.resume()
    if (active !== current || noteTimer) return
    play.lastElementChild.textContent = 'Stop'
    strike(0)
  } catch {
    stopMusic()
    play.lastElementChild.textContent = 'Sound unavailable'
    play.disabled = true
  }
}

function showRepair(barcode) {
  const { program, repaired, period: min } = result
  byId('cost').textContent = min + (min === 1 ? ' instruction' : ' instructions')
  byId('program').textContent = program
  byId('printed').textContent = repaired
  byId('fills').textContent = (barcode.match(/\?/g) || []).length + ' restored'
  strip.replaceChildren(
    ...Array.from(repaired, (color, i) => {
      const bar = document.createElement('i')
      bar.dataset.index = i
      bar.dataset.c = color
      bar.title = 'Stripe ' + (i + 1) + ' · ' + describe(color)
      bar.style.setProperty('--lag', Math.min(i * 24, 360) + 'ms')
      if (barcode[i] === '?') bar.className = 'filled'
      return bar
    })
  )
  strip.scrollLeft = 0
  period.max = barcode.length
  byId('inspector').inert = false
  byId('inspector').hidden = false
  byId('ticket').classList.remove('waiting')
  play.disabled = false
  sweep.disabled = min === 1
  showCandidates(barcode)
  choose(min)
  window.loadCargo?.(
    Array.from(strip.children)
      .slice(0, min)
      .map((bar) => getComputedStyle(bar).backgroundColor)
  )
}

function showError(message) {
  byId('errorBox').hidden = false
  byId('error').textContent = message
  byId('inspector').hidden = true
  strip.replaceChildren()
  byId('printed').textContent = 'Awaiting scan'
  byId('program').textContent = '—'
  byId('cost').textContent = 'On hold'
  byId('fills').textContent = ''
}
async function repair() {
  active?.abort()
  stopScan()
  stopMusic()
  clearTimeout(retryTimer)
  retry.hidden = true
  const request = (active = new AbortController())
  const barcode = scan.value
  byId('length').textContent = barcode.length + ' / 256'
  play.disabled = true
  byId('ticket').classList.add('waiting')
  byId('errorBox').hidden = true
  byId('inspector').inert = true
  const valid = /^[roygbv?]{1,256}$/.test(barcode)
  scan.setAttribute('aria-invalid', String(!valid))
  if (!valid)
    return showError(barcode ? 'Use only r, o, y, g, b, v or ?.' : 'Enter a barcode or try a sample.')
  try {
    const response = await fetch('/api/repair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ barcode }),
      signal: request.signal
    })
    if (request !== active) return
    if (response.status === 503) {
      const seconds = Number(response.headers.get('Retry-After')) || 1
      showError('All repair slots are busy.')
      retry.disabled = true
      retry.hidden = false
      retryTimer = setTimeout(() => {
        retry.disabled = false
      }, seconds * 1000)
      return
    }
    if (!response.ok) throw new Error('HTTP ' + response.status)
    const next = await response.json()
    if (request !== active) return
    strip.classList.toggle('printing', Boolean(result))
    result = next
    showRepair(barcode)
  } catch {
    if (request === active) {
      showError('Repair failed. Check the local server.')
      retry.disabled = false
      retry.hidden = false
    }
  }
}
scan.oninput = repair
retry.onclick = repair
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopMusic()
    stopScan()
  }
})
repair()
