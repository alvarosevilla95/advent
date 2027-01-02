import { expect, test } from "bun:test"
import { AlchemyContext, Stage } from "alchemy"
import { State } from "alchemy/State/State"
import { inMemoryState } from "alchemy/State/InMemoryState"
import * as Alchemist from "alchemy/Alchemist"
import { AuthProvidersLive } from "alchemy/Auth/Registry"
import * as HttpClient from "effect/http/HttpClient"
import { Effect } from "effect"
import { saveReceipt } from "./receipt.ts"
import { infra, lastRemoval, site } from "./registry.ts"
import { deploymentState, requireOwner } from "./state.ts"

function dev(stack: typeof site | typeof infra, stage: string) {
  return Effect.flatten(State).pipe(
    Effect.provide(deploymentState(stack)),
    Effect.provideService(Stage, stage),
    Effect.provideService(AlchemyContext, { dev: true, adopt: false, dotAlchemy: ".alchemy" }),
    Effect.provideService(
      HttpClient.HttpClient,
      HttpClient.make(() => Effect.die("Unexpected network call")),
    ),
    Effect.provide(AuthProvidersLive),
    Effect.provide(Alchemist.layer()),
    Effect.scoped,
  )
}

test("only the local site emulator can select local state", async () => {
  expect((await Effect.runPromise(dev(site, "local"))).id).toBe("local")
  expect((await Effect.runPromise(dev({ ...site, stack: "Fixture", stage: "preview" }, "local"))).id).toBe("local")
  expect((await Effect.runPromiseExit(dev(site, site.stage)))._tag).toBe("Failure")
  expect((await Effect.runPromiseExit(dev(infra, "local")))._tag).toBe("Failure")
})

test("an empty remote store cannot become a new deployment", async () => {
  const invalid = Effect.gen(function* () {
    const store = yield* yield* State
    return yield* Effect.isFailure(requireOwner(store))
  })
  expect(await Effect.runPromise(invalid.pipe(Effect.provide(inMemoryState())))).toBe(true)
})

test("retirement proof survives deleting the site stage and requires a verified write", async () => {
  const proof = {
    accountId: "account",
    policyId: "owner",
    workerName: "preview",
    applicationId: "gate",
    zoneId: "zone",
    domainId: "binding",
  }
  const check = Effect.gen(function* () {
    const store = yield* yield* State
    yield* saveReceipt(store, proof)
    yield* store.deleteStack({ stack: site.stack, stage: site.stage })
    expect(yield* store.getOutput(lastRemoval)).toEqual(proof)
    const stale = { ...store, getOutput: () => Effect.succeed(undefined) }
    expect(yield* Effect.isFailure(saveReceipt(stale, proof))).toBe(true)
  })
  await Effect.runPromise(check.pipe(Effect.provide(inMemoryState())))
})
