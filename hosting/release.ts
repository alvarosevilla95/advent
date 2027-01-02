import assert from "node:assert/strict"
import { copyFile, mkdir, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { checkAssets } from "./assets.ts"

// The full edition includes the author's recoverable Day 12 input in workshop.html.
export const edition = [
  "index.html",
  "pier.html",
  "midnight.html",
  "airfield.jpg",
  "airfield.mp4",
  "caldera-public.html",
  "word-pass.html",
  "continuity.html",
  "relay.jpg",
  "relay.mp4",
  "counting-backwards.html",
  "workshop.html",
]

// Midnight, Caldera and the workshop AudioWorklet import embedded data: modules.
const headers = `/*
  Cache-Control: private, no-store
  Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' data:; style-src 'unsafe-inline'; worker-src data:; img-src 'self' data:; font-src data:; media-src 'self' blob:; connect-src 'self' data:; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'
  X-Content-Type-Options: nosniff
  X-Robots-Tag: noindex
  Referrer-Policy: no-referrer
`
const redirects = "/ /2026/ 302\n"

export async function release(action: "build" | "check", hosting: string) {
  const source = join(hosting, "../2026/.blood/site/public")
  const dist = join(hosting, "dist")
  const original = await checkAssets(source, edition)

  if (action === "build") {
    await rm(dist, { recursive: true, force: true })
    await mkdir(join(dist, "2026"), { recursive: true })
    for (const name of edition) await copyFile(join(source, name), join(dist, "2026", name))
    await writeFile(join(dist, "_headers"), headers)
    await writeFile(join(dist, "_redirects"), redirects)
  }

  const files = edition.map((name) => `2026/${name}`)
  const upload = await checkAssets(dist, [...files, "_headers", "_redirects"])
  assert.equal(upload._headers, headers, "Unexpected headers")
  assert.equal(upload._redirects, redirects, "Unexpected redirects")
  for (const name of edition) {
    const asset = upload.manifest[`/2026/${name}`]
    assert(asset.size > 0, `Empty asset: ${name}`)
    assert.deepEqual(asset, original.manifest[`/${name}`], `Stale or changed asset: ${name}`)
  }
  return upload
}

if (import.meta.main) {
  const action = Bun.argv[2]
  assert(action === "build" || action === "check", "Usage: bun release.ts build|check")
  const upload = await release(action, import.meta.dir)
  for (const [path, asset] of Object.entries(upload.manifest)) console.log(`${path} · ${asset.size} bytes`)
  console.log("_headers · _redirects · configuration")
}
