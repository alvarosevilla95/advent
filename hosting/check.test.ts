import { expect, test } from "bun:test"
import { Schema } from "effect"
import { ready, verify, type Inventory } from "./check.ts"
import { infra, site } from "./registry.ts"

const email = "owner@example.com"
const expected = { accountId: "account", policyId: "owner", workerName: "preview", applicationId: "gate" }
const removed: Inventory = {
  zoneId: "zone",
  policies: [{ id: "owner", name: infra.policy, decision: "allow", include: [{ email: { email } }] }],
  scripts: [{ id: "unrelated", tags: ["alchemy:stage:preview"] }],
  apps: [{ id: "other", domain: "unrelated.example.com" }],
  routes: [{ script: "unrelated" }],
  domains: [],
}
const active: Inventory = {
  ...removed,
  scripts: [{ id: "preview", tags: ["alchemy:stack:AdventOfBlood", "alchemy:stage:preview", "alchemy:id:Preview"] }],
  alternate: { enabled: false, previewsEnabled: false },
  domains: [{ id: "binding", service: "preview", hostname: site.hostname, enabled: true, zoneId: "zone" }],
  apps: [
    {
      id: "gate",
      type: "self_hosted",
      domain: site.hostname,
      destinations: [{ type: "public", uri: site.hostname }],
      policies: [{ id: "owner", decision: "allow" }],
    },
  ],
}
const record = { ...expected, zoneId: "zone", domainId: "binding" }

test("teardown records physical IDs and leaves unrelated resources alone", () => {
  expect(verify(active, expected, email)).toEqual(record)
  expect(verify(removed, record, email)).toBeUndefined()
})

test("each leftover fails verification, even if other resources disappeared", () => {
  for (const leftover of [
    { domains: active.domains },
    { apps: active.apps },
    { scripts: active.scripts },
    { routes: [{ script: "preview" }] },
    { apps: [{ id: "gate" }] },
    { apps: [{ id: "new", domain: site.hostname }] },
    { scripts: [{ ...active.scripts[0], id: "orphan" }] },
    { domains: [{ ...active.domains[0], hostname: "changed", service: "other" }] },
  ]) {
    expect(() => verify({ ...removed, ...leftover }, record, email)).toThrow()
  }
})

test("a missing or changed survivor is a failure", () => {
  expect(() => verify({ ...removed, zoneId: "different" }, record, email)).toThrow("zone")
  expect(() => verify({ ...removed, policies: [] }, record, email)).toThrow("policy")
  expect(() => verify(removed, record, "someone@example.com")).toThrow("policy")
})

test("refuse teardown on unexpected exposure or ownership", () => {
  for (const change of [
    { scripts: [{ id: "preview", tags: [] }] },
    { alternate: { enabled: true, previewsEnabled: false } },
    { alternate: { enabled: false, previewsEnabled: true } },
    { domains: [{ ...active.domains[0], previewsEnabled: true }] },
    { apps: [{ ...active.apps[0], policies: [{ id: "owner", decision: "allow" }, { id: "another" }] }] },
  ]) {
    expect(() => verify({ ...active, ...change }, expected, email)).toThrow()
  }
})

test("state after an update is usable, incomplete operations are not", () => {
  const usable = Schema.is(ready)
  expect(usable("created")).toBe(true)
  expect(usable("updated")).toBe(true)
  expect(usable("updating")).toBe(false)
  expect(usable("deleting")).toBe(false)
})

test("path overrides fail both checks, a shared wildcard may survive removal", () => {
  for (const app of [
    { domain: site.hostname + "/admin" },
    { destinations: [{ type: "public", uri: site.hostname + "/2026/workshop" }] },
  ]) {
    expect(() => verify({ ...active, apps: [...active.apps, app] }, expected, email)).toThrow("Access")
    expect(() => verify({ ...removed, apps: [app] }, record, email)).toThrow("Access")
  }
  const wildcard = { domain: "*.alvarosevilla.dev" }
  expect(() => verify({ ...active, apps: [...active.apps, wildcard] }, expected, email)).toThrow("Access")
  expect(verify({ ...removed, apps: [wildcard] }, record, email)).toBeUndefined()
})

test("first launch cannot adopt an app, share a route or activate without the matching owner gate", () => {
  const gate = { ...removed, apps: active.apps }
  expect(() => verify(removed, expected, email, "vacant")).not.toThrow()
  expect(() => verify(gate, expected, email, "gate")).not.toThrow()
  expect(() => verify(gate, expected, email, "vacant")).toThrow()
  expect(() => verify(removed, expected, email, "gate")).toThrow()
  expect(() => verify(active, expected, email, "gate")).toThrow()
  for (const pattern of [site.hostname+"/*", "*.alvarosevilla.dev/*", "https://*alvarosevilla.dev/2026/*"])
    expect(() => verify({ ...gate, routes: [{ pattern }] }, expected, email, "gate")).toThrow("route")
})
