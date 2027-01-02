import assert from "node:assert/strict"
import { Schema } from "effect"
import { site } from "./registry.ts"


const decode = Schema.decodeUnknownSync(
  Schema.Struct({
    Status: Schema.Number,
    Answer: Schema.optional(Schema.Array(Schema.Struct({ type: Schema.Number, data: Schema.String }))),
  }),
)

// Query public caches separately from the Mac's resolver. No site requests or credentials.
async function lookup(endpoint: string, expected: "live" | "removed") {
  const url = new URL(endpoint)
  url.searchParams.set("name", site.hostname)
  url.searchParams.set("type", "A")
  const response = await fetch(url, {
    headers: { Accept: "application/dns-json" },
    signal: AbortSignal.timeout(10_000),
  })
  assert(response.ok, `${url.host} returned HTTP ${response.status}`)
  const { Status, Answer } = decode(await response.json())
  const found = Status === 0 && Answer?.some((a) => a.type === 1)
  const gone = Status === 3
  console.log(url.host, site.hostname, found ? "A record found" : gone ? "NXDOMAIN" : `No address, DNS status ${Status}`)
  assert(expected === "live" ? found : gone, "Unexpected public DNS response")
  return (Answer ?? []).filter((a)=>a.type === 1).map(a=>a.data)
}

export async function addresses(expected: "live" | "removed") {
  const results = await Promise.all(["https://cloudflare-dns.com/dns-query", "https://dns.google/resolve"]
    .map(endpoint => lookup(endpoint, expected)))
  return new Set(results.flat())
}

if (import.meta.main) {
  const expected = Bun.argv[2]
  assert(expected === "live" || expected === "removed", "Choose live or removed")
  await addresses(expected)
}
