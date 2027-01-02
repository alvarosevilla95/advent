import { Schema } from "effect"
import { infra, site, zone } from "./registry.ts"

export const ready = Schema.Literals(["created", "updated"])

export const receipt = Schema.Struct({
  accountId: Schema.NonEmptyString,
  policyId: Schema.NonEmptyString,
  workerName: Schema.NonEmptyString,
  applicationId: Schema.NonEmptyString,
  zoneId: Schema.NonEmptyString,
  domainId: Schema.NonEmptyString,
})
export type Receipt = typeof receipt.Type
export type Expected = Pick<Receipt, "accountId" | "policyId" | "workerName" | "applicationId">

export interface Inventory {
  zoneId: string
  scripts: ReadonlyArray<{ id?: string | null; tags?: readonly string[] | null }>
  domains: ReadonlyArray<{
    id: string
    service: string
    hostname: string
    zoneId: string
    enabled: boolean
    previewsEnabled?: boolean | null
  }>
  routes: ReadonlyArray<{ script?: string | null; pattern?: string | null }>
  apps: ReadonlyArray<{
    id?: string | null
    domain?: string | null
    type?: string | null
    destinations?: readonly unknown[] | null
    policies?: readonly unknown[] | null
  }>
  policies: ReadonlyArray<{
    id?: string | null
    name?: string | null
    decision?: string | null
    include?: readonly unknown[] | null
  }>
  alternate?: { enabled: boolean; previewsEnabled: boolean }
}

function requireCheck(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const publicDestination = Schema.is(Schema.Struct({ type: Schema.Literal("public"), uri: Schema.String }))
function overlaps(uri: string | null | undefined, checkWildcards: boolean) {
  const host = uri?.split("/", 1)[0].toLowerCase()
  return host === site.hostname || (checkWildcards && host === `*.${zone}`)
}
const emailRule = Schema.is(Schema.Struct({ email: Schema.Struct({ email: Schema.String }) }))
const allowed = Schema.is(Schema.Struct({ id: Schema.NonEmptyString, decision: Schema.Literal("allow") }))

function matchesHost(pattern?: string | null) {
  const host = pattern?.replace(/^https?:\/\//, "").split("/", 1)[0].toLowerCase()
  return host === site.hostname || (host?.startsWith("*") && site.hostname.endsWith(host.slice(1)))
}

export function verify(
  cloud: Inventory, expected: Expected | Receipt, email: string,
  phase: "vacant" | "gate" | "live" = "live",
) {
  const owner = cloud.policies.find((p) => p.id === expected.policyId)
  const rule = owner?.include?.[0]
  requireCheck(
    owner?.name === infra.policy &&
      owner.decision === "allow" &&
      owner.include?.length === 1 &&
      emailRule(rule) &&
      rule.email.email === email,
    "Shared owner policy is missing or changed",
  )

  const scripts = cloud.scripts.filter(
    (s) =>
      s.id === expected.workerName ||
      (s.tags?.includes(`alchemy:stack:${site.stack}`) && s.tags.includes(`alchemy:stage:${site.stage}`)),
  )
  const domains = cloud.domains.filter(
    (d) =>
      d.service === expected.workerName ||
      d.hostname === site.hostname ||
      ("domainId" in expected && d.id === expected.domainId),
  )
  // A more specific Access path can override the hostname policy.
  const checkWildcards = !("domainId" in expected)
  const apps = cloud.apps.filter(
    (a) =>
      a.id === expected.applicationId ||
      overlaps(a.domain, checkWildcards) ||
      a.destinations?.some((d) => publicDestination(d) && overlaps(d.uri, checkWildcards)),
  )
  requireCheck(!cloud.routes.some((r) => r.script === expected.workerName || matchesHost(r.pattern)), "Unexpected Worker route")

  if ("domainId" in expected) {
    requireCheck(cloud.zoneId === expected.zoneId, "The original zone was replaced")
    const leftovers = [
      scripts.length && "Worker",
      domains.length && "Custom domain",
      apps.length && "Access application",
    ].filter(Boolean)
    requireCheck(!leftovers.length, `${leftovers.join(", ")} still present`)
    return
  }

  if (phase === "vacant") {
    requireCheck(!scripts.length && !domains.length && !apps.length, "Existing Worker, binding or overlapping Access application")
    return
  }
  const [app] = apps
  requireCheck(
    apps.length === 1 &&
      app.id === expected.applicationId &&
      app.type === "self_hosted" &&
      app.domain === site.hostname &&
      app.destinations?.length === 1 &&
      publicDestination(app.destinations[0]) &&
      app.destinations[0].uri === site.hostname &&
      app.policies?.length === 1 &&
      allowed(app.policies[0]) &&
      app.policies[0].id === owner.id,
    "Access application is missing or not owner-only",
  )
  if (phase === "gate") {
    requireCheck(!scripts.length && !domains.length, "Unexpected Worker or domain before activation")
    return
  }
  const [script] = scripts
  requireCheck(
    scripts.length === 1 &&
      script.id === expected.workerName &&
      [`stack:${site.stack}`, `stage:${site.stage}`, "id:Preview"].every((tag) =>
        script.tags?.includes("alchemy:" + tag),
      ),
    "Worker missing, duplicated or not owned by Advent",
  )
  requireCheck(
    cloud.alternate?.enabled === false && cloud.alternate.previewsEnabled === false,
    "Unexpected workers.dev or preview URL",
  )
  const [domain] = domains
  requireCheck(
    domains.length === 1 &&
      domain.hostname === site.hostname &&
      domain.zoneId === cloud.zoneId &&
      domain.service === expected.workerName &&
      domain.enabled &&
      !domain.previewsEnabled,
    "Custom domain missing, changed or has alternate routes",
  )
  return { ...expected, domainId: domain.id, zoneId: cloud.zoneId }
}
