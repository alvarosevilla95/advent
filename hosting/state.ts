import * as Cloudflare from "@alchemy.run/cloudflare"
import { observeDeployedVersion, stateStoreSecretsExist } from "@alchemy.run/cloudflare/StateStore/Deploy"
import { listZones } from "@distilled.cloud/cloudflare/zones"
import { AlchemyContext, Stage, localState } from "alchemy"
import { State, type StateService } from "alchemy/State/State"
import { Effect, Layer, Schema } from "effect"
import { live } from "./cloudflare.ts"
import { backend, infra, type Site, zone } from "./registry.ts"

const existingBackend = Effect.gen(function* () {
  const { accountId } = yield* Cloudflare.CloudflareEnvironment.current
  const { result } = yield* listZones({ account: { id: accountId }, name: zone })
  if (!result.some((z) => z.account?.id === accountId && z.name === zone && z.status === "active")) return false
  const store = { accountId, scriptName: backend.workerName }
  const version = yield* observeDeployedVersion(store)
  return typeof version === "number" && (yield* stateStoreSecretsExist(store))
})

const ownerRecord = Schema.is(
  Schema.Struct({
    resourceType: Schema.Literal("Cloudflare.Access.Policy"),
    fqn: Schema.Literal("Owner"),
    attr: Schema.Struct({ policyId: Schema.NonEmptyString }),
  }),
)
const ownerOutput = Schema.is(Schema.Struct({ ownerPolicyId: Schema.NonEmptyString }))

export const requireOwner = Effect.fn("requireOwner")(function* (
  store: Pick<StateService, "list" | "getOutput" | "get">,
) {
  const key = { stack: infra.stack, stage: infra.stage }
  const [keys, owner, output] = yield* Effect.all(
    [store.list(key), store.get({ ...key, fqn: "Owner" }), store.getOutput(key)],
    { concurrency: 3 },
  )
  if (
    keys.length !== 1 ||
    keys[0] !== "Owner" ||
    !ownerRecord(owner) ||
    !ownerOutput(output) ||
    output.ownerPolicyId !== owner.attr.policyId
  )
    return yield* Effect.fail("Owner state missing or inconsistent. Recover the store before planning or deploying.")
})

// Cloudflare.state() can bootstrap on first read. Guard its lazy opener as well
// as the recipes, so even direct CLI invocations cannot silently start over.
const remote = Layer.effect(
  State,
  Effect.gen(function* () {
    const open = yield* State
    return yield* Effect.cached(
      Effect.gen(function* () {
        if (!(yield* existingBackend.pipe(Effect.provide(live))))
          return yield* Effect.fail("Expected the existing Alchemy Worker and secrets in the personal account")
        const store = yield* open
        yield* requireOwner(store)
        return store
      }).pipe(Effect.orDie),
    )
  }),
).pipe(Layer.provide(Cloudflare.state({ workerName: backend.workerName })))

export function deploymentState(stack: typeof infra | Site) {
  return Layer.unwrap(
    Effect.gen(function* () {
      const { dev } = yield* AlchemyContext
      const stage = yield* Stage
      if (dev && "hostname" in stack && stage === "local") return localState()
      if (dev || (stage !== stack.stage && stage !== "placeholder"))
        return yield* Effect.die(new Error("Use just dev for local work or the registered cloud stage"))
      return remote
    }),
  )
}
