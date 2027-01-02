import { readFileSync } from 'node:fs'
import { workshop } from '../shared/workshop/index.mjs'

const read = name => readFileSync(new URL('../../day04/web/' + name, import.meta.url), 'utf8')

// The original desk expects a Repair from the Blood service. Match its slot
// check and red default locally so the chapter works from a file:// URL.
function shortest(barcode) {
  for (let period = 1; period <= barcode.length; period++) {
    const slots = Array(period).fill('?')
    let i = 0
    for (; i < barcode.length; i++) {
      const stripe = barcode[i]
      if (stripe === '?') continue
      const known = slots[i % period]
      if (known !== '?' && stripe !== known) break
      slots[i % period] = stripe
    }
    if (i === barcode.length) {
      const program = slots.join('').replaceAll('?', 'r')
      const repaired = program.repeat(Math.ceil(i / period)).slice(0, i)
      return { period, program, repaired }
    }
  }
}

export function app() {
  // Keep the original controls, validation, inspector and synthesizer.
  // Fail at build time if the request boundary moves.
  const script = read('desk.js')
  const start = script.indexOf("  try {\n    const response = await fetch('/api/repair'")
  const end = script.indexOf('\n}\nscan.oninput = repair', start)
  if (start < 0 || end <= start) throw Error('Check Day 4 desk repair handler')
  const offline = script.slice(0, start) + `  strip.classList.toggle('printing', Boolean(result))
  result = shortest(barcode)
  showRepair(barcode)` + script.slice(end)

  const page = workshop('04', read('index.html'))
    .replace('Point at a stripe to trace its column.', 'Tap a stripe to trace its column.')
    .replace(/<script defer src="\/assets\/(harbor|desk)\.js"><\/script>/g, '')
    .replace(/(id="scan"[^>]*value=")[^"]+/, '$1r?????b')
    .replace('id="reason"', 'id="reason" aria-live="polite"')
    .replace('</body>', () => `<script>
${readFileSync(new URL("./harbour.js", import.meta.url), "utf8")}
${shortest}
${offline}
choose(2)
</script>
</body>`)
  if (page.includes('/assets/') || !page.includes('value="r?????b"') || page.includes('fetch(')) {
    throw Error('Check Day 4 standalone page')
  }
  return page
}
