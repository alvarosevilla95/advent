import { Cause, Effect, Exit, Schema } from "effect"
import { inspect, live } from "./cloudflare.ts"
import { ready, receipt, verify } from "./check.ts"
import { saveReceipt } from "./receipt.ts"
import { openExisting } from "./reader.ts"
import { infra, lastRemoval, site } from "./registry.ts"

const id = Schema.NonEmptyString
const managed = { status: ready, removalPolicy: Schema.Literal("destroy") }
const ownerSchema = Schema.Struct({
  status: ready,
  resourceType: Schema.Literal("Cloudflare.Access.Policy"),
  attr: Schema.Struct({ accountId: id, policyId: id }),
  props: Schema.Struct({ include: Schema.Tuple([Schema.Struct({ email: id })]) }),
})
const gateSchema = (bound: boolean) => Schema.Struct({
  ...managed,
  resourceType: Schema.Literal("Cloudflare.Access.Application"),
  fqn: Schema.Literal("Gate"),
  downstream: bound ? Schema.Tuple([Schema.Literal("Preview")]) : Schema.Tuple([]),
  attr: Schema.Struct({ accountId: id, applicationId: id, domain: Schema.Literal(site.hostname) }),
})
const workerSchema = Schema.Struct({
  ...managed,
  resourceType: Schema.Literal("Cloudflare.Worker"),
  fqn: Schema.Literal("Preview"),
  providerMode: Schema.Literal("live"),
  attr: Schema.Struct({ accountId: id, workerName: id }),
})

// State can contain private emails. Only report which record failed validation.
function decode<A>(name: string, schema: Schema.Decoder<A>, value: unknown) {
  return Schema.decodeUnknownEffect(schema)(value).pipe(
    Effect.mapError(() => `Missing or invalid ${name}. Check the account, stack and stage before proceeding.`),
  )
}

const audit = Effect.fn("audit")(function* (mode: string) {
  const state = yield* openExisting
  const shared = { stack: infra.stack, stage: infra.stage }
  const key = { stack: site.stack, stage: site.stage }
  const owner = yield* decode("Owner", ownerSchema, yield* state.get({ ...shared, fqn: "Owner" }))
  const { accountId, policyId } = owner.attr
  const output = yield* decode("infra output", Schema.Struct({ ownerPolicyId: id }), yield* state.getOutput(shared))
  if (output.ownerPolicyId !== policyId) return yield* Effect.fail("Owner policy output mismatch")

  const keys = [...(yield* state.list(key))].sort()
  if (mode === "vacant" || mode === "gate") {
    let applicationId = ""
    if (mode === "vacant") {
      if (keys.length || (yield* state.getOutput(key)) != null)
        return yield* Effect.fail("Advent state already exists. Inspect it before deploying.")
    } else {
      if (keys.join() !== "Gate") return yield* Effect.fail("Expected only Gate in Advent state")
      const gate = yield* decode("Gate", gateSchema(false), yield* state.get({ ...key, fqn: "Gate" }))
      if (gate.attr.accountId !== accountId) return yield* Effect.fail("Unexpected gate account")
      applicationId = gate.attr.applicationId
    }
    const cloud = yield* inspect(accountId, site.workerName)
    const expected = { accountId, policyId, applicationId, workerName: site.workerName }
    return yield* Effect.try({
      try: () => verify(cloud, expected, owner.props.include[0].email, mode),
      catch: (error) => error instanceof Error ? error.message : "Preflight failed",
    })
  }
  let expected
  const removed = mode === "removed" || mode === "receipt"
  const hasState = removed && (keys.length > 0 || (yield* state.getOutput(key)) != null)
  if (removed) {
    expected = yield* decode("removal receipt", receipt, yield* state.getOutput(lastRemoval))
    if (expected.accountId !== accountId || expected.policyId !== policyId)
      return yield* Effect.fail("Shared policy identity changed")
    if (mode === "receipt") return expected
  } else {
    if (keys.join() !== "Gate,Preview") return yield* Effect.fail("Expected exactly Gate and Preview in remote state")
    const gate = yield* decode("Gate", gateSchema(true), yield* state.get({ ...key, fqn: "Gate" }))
    const worker = yield* decode("Preview", workerSchema, yield* state.get({ ...key, fqn: "Preview" }))
    if (gate.attr.accountId !== accountId || worker.attr.accountId !== accountId || worker.attr.workerName !== site.workerName)
      return yield* Effect.fail("Unexpected account or Worker name in state")
    expected = { accountId, policyId, workerName: worker.attr.workerName, applicationId: gate.attr.applicationId }
  }
  const cloud = yield* inspect(accountId, expected.workerName)
  const record = yield* Effect.try({
    try: () => verify(cloud, expected, owner.props.include[0].email),
    catch: (error) => (error instanceof Error ? error.message : "Inventory check failed"),
  }).pipe(Effect.mapError((message) => (hasState ? `${message}. Advent state also remains.` : message)))
  if (hasState) return yield* Effect.fail("Cloud resources removed but Advent state still present")
  if (mode === "prepare" && record) {
    yield* saveReceipt(state, record)
    console.log("Recorded deployment IDs in Cloudflare state under AdventOfBlood/last-removal")
  }
  return record
})

async function main(mode: string) {
  if (!["audit", "prepare", "removed", "receipt", "vacant", "gate"].includes(mode))
    throw new Error("Expected audit, prepare, removed, receipt, vacant or gate")
  if (Bun.env.ALCHEMY_PROFILE !== site.profile || Bun.env.ALCHEMY_DIR)
    throw new Error("Use the registered profile and state directory")
  const result = await Effect.runPromiseExit(audit(mode).pipe(Effect.provide(live)))
  if (Exit.isFailure(result)) {
    const cause = Cause.squash(result.cause)
    if (typeof cause === "string") throw new Error(cause)
    throw new Error(
      `Cloudflare inventory unavailable (${cause instanceof Error ? cause.name : typeof cause}). No absence inferred.`,
    )
  }
  if (mode === "gate" || mode === "vacant") {
    console.log(site.hostname, mode === "gate" ? "owner-only gate verified, no Worker or binding" : "clear of Access apps, Workers and routes", "· owner and zone verified")
    return
  }
  const record = result.value
  if (mode === "receipt") {
    console.log(record)
    return
  }
  console.log(
    `${site.hostname} · ${record ? "private Worker and owner-only Access verified" : "Worker, custom domain and Access application absent"} · zone and owner policy intact`,
  )
}

main(Bun.argv[2]).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
