import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { site } from "./registry.ts"
import { isIPv4 } from "node:net"
import { addresses } from "./dns.ts"
import { edition } from "./release.ts"

const mode = Bun.argv[2]
assert(mode === "local" || mode === "private" || mode === "edge", "Usage: bun verify.ts local|private|edge")
const origin = mode === "local" ? "http://127.0.0.1:8787" : `https://${site.hostname}`
const base = "/2026/"
const redirects = new Map([["/", base], ["/2026", base]])
const assets = new Map<string, string>()
for (const name of edition) {
  const path = base + name
  const canonical = name === "index.html" ? base : path.replace(/\.html$/, "")
  if (canonical !== path) redirects.set(path, canonical)
  assets.set(canonical, name)
}

async function request(path: string, range?: string) {
  const response = await fetch(origin + path, {
    redirect: "manual",
    headers: range ? { Range: range } : { Accept: "text/html" },
    signal: AbortSignal.timeout(10_000),
  })
  console.log(`${mode} · ${path}${range ? " " + range : ""} · ${response.status}`)
  return response
}

async function checkGate(path: string) {
  const response = await request(path)
  await response.body?.cancel()
  assert.equal(response.status, 302, `Expected an Access redirect at ${path}`)
  verifyLocation(response.headers.get("location") ?? "")
}

function verifyLocation(location: string) {
  const target = new URL(location, origin)
  assert.equal(target.protocol, "https:")
  assert(target.hostname.endsWith(".cloudflareaccess.com"))
  assert.equal(target.pathname, `/cdn-cgi/access/login/${site.hostname}`)
}

function checkLinks(page: string) {
  const linked = new Set<string>()
  for (const [, value] of page.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
    if (!value.startsWith("#") && !value.startsWith("https:") && !value.startsWith("data:"))
      linked.add(value)
  }
  assert.deepEqual(linked, new Set(edition.filter((name) => name !== "index.html")))
}

async function checkAsset(path: string, name: string) {
  const response = await request(path)
  assert.equal(response.status, 200)
  const type = name.endsWith(".mp4") ? "video/mp4" : name.endsWith(".jpg") ? "image/jpeg" : "text/html"
  assert.equal(response.headers.get("content-type")?.split(";")[0], type)
  assert.equal(response.headers.get("cache-control"), "private, no-store")
  assert.equal(response.headers.get("x-robots-tag"), "noindex")
  assert.equal(response.headers.get("referrer-policy"), "no-referrer")
  assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'self'/)
  const file = await readFile(join(import.meta.dir, "dist", "2026", name))
  assert(file.equals(await response.bytes()), `Unexpected content at ${path}`)
  if (path === base) checkLinks(file.toString())

  if (type === "video/mp4") {
    const seek = await request(path, "bytes=512-1023")
    // Static asset emulators may ignore Range and send the complete film.
    if (seek.status === 200) assert(file.equals(await seek.bytes()), `Truncated film at ${path}`)
    else {
      assert.equal(seek.status, 206)
      assert.equal(seek.headers.get("content-range"), `bytes 512-1023/${file.length}`)
      assert(file.subarray(512, 1024).equals(await seek.bytes()), `Wrong bytes at ${path}`)
    }
  }
}

if (mode === "edge") {
  // Only override DNS for this one request. TLS and the hostname stay intact.
  for (const ip of await addresses("live")) {
    assert(isIPv4(ip))
    for (const path of [...redirects.keys(), ...assets.keys()]) {
      const result = await Bun.$`curl -q -fsS --max-time 12 --resolve ${site.hostname + ":443:" + ip} -o /dev/null -w "%{http_code} %{redirect_url}" ${origin + path}`.quiet()
      const [status, location] = result.text().split(" ")
      assert.equal(status, "302", "Expected Cloudflare Access at " + path)
      verifyLocation(location)
    }
    console.log(ip, redirects.size + assets.size, "paths redirected to Access over HTTPS")
  }
} else if (mode === "private") {
  for (const path of [...redirects.keys(), ...assets.keys()]) await checkGate(path)
} else {
  for (const [path, destination] of redirects) {
    const response = await request(path)
    assert.equal(response.status, path === "/" ? 302 : 307)
    assert.equal(new URL(response.headers.get("location") ?? "", origin).href, origin + destination)
  }
  for (const [path, name] of assets) await checkAsset(path, name)
  for (const path of ["/2026/missing", "/_headers", "/_redirects"])
    assert.equal((await request(path)).status, 404)
}
