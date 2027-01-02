// macOS fallback for a local DNS timeout. Only the temporary Chrome profile
// gets this exact hostname mapping. TLS and Cloudflare Access still apply.
import assert from "node:assert/strict"
import { mkdtemp, rm } from "node:fs/promises"
import { isIPv4 } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { addresses } from "./dns.ts"
import { site } from "./registry.ts"

const check = Bun.argv[2] === "--check"
const [ip] = await addresses("live")
assert(ip && isIPv4(ip))
const profile = await mkdtemp(join(tmpdir(), "advent-owner-"))
try {
  const chrome = Bun.spawn([
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "--user-data-dir=" + profile,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-mode",
    "--host-resolver-rules=MAP " + site.hostname + " " + ip,
    ...(check ? ["--headless", "--dump-dom"] : ["--guest"]),
    "https://" + site.hostname + "/2026/",
  ], { stdout: check ? "pipe" : "ignore", stderr: "ignore" })
  if (check) {
    const page = await new Response(chrome.stdout).text()
    assert(/<title>[^<]*Cloudflare Access/i.test(page), "Did not reach the Access sign-in page")
    console.log("Chrome reached Cloudflare Access")
  }
  assert.equal(await chrome.exited, 0)
} finally {
  await rm(profile, { recursive: true, force: true })
}
