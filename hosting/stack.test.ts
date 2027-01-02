import { expect, test } from "bun:test"
import { AlchemyContext, Stage, inMemoryState } from "alchemy"
import { PlatformServices } from "alchemy/Util/PlatformServices"
import { evaluate, resolveUpstream } from "alchemy/Output"
import * as HttpClient from "effect/http/HttpClient"
import { Effect } from "effect"
import stack from "./alchemy.run.ts"
import { infra, site } from "./registry.ts"

function declaration(dev: boolean) {
  return Effect.runPromise(stack.pipe(
    Effect.provideService(Stage, dev ? "local" : site.stage),
    Effect.provideService(AlchemyContext, { dev, adopt: false, dotAlchemy: ".alchemy" }),
    Effect.provideService(HttpClient.HttpClient, HttpClient.make(() => Effect.die("Unexpected network call"))),
    Effect.provide(PlatformServices),
    Effect.scoped,
  ))
}

test("the domain depends on a gate referencing the existing PersonalInfra/poc policy", async () => {
  const { resources } = await declaration(false)
  expect(Object.keys(resources).sort()).toEqual(["Gate", "Preview"])
  const { Gate, Preview } = resources
  expect(Object.keys(resolveUpstream(Preview.Props))).toEqual(["Gate"])
  const read = evaluate(Gate.Props, {}).pipe(Effect.provideService(Stage, site.stage))
  expect(await Effect.runPromise(read.pipe(Effect.provide(inMemoryState()), Effect.isFailure))).toBe(true)
  const state = inMemoryState({}, { [infra.stack]: { [infra.stage]: { ownerPolicyId: "shared-owner" } } })
  const gate = await Effect.runPromise(read.pipe(Effect.provide(state)))
  expect(gate).toMatchObject({ type: "self_hosted", domain: site.hostname, policies: ["shared-owner"] })
  expect(await Effect.runPromise(evaluate(Preview.Props, { Gate: gate }).pipe(Effect.provide(state))))
    .toMatchObject({ name: site.workerName, domain: site.hostname, workersDev: false, assets: { directory: "./dist" } })
})

test("local preview has no domain or Access resources", async () => {
  const { resources } = await declaration(true)
  expect(Object.keys(resources)).toEqual(["Preview"])
  expect(resources.Preview.Props.domain).toBeUndefined()
  expect(resources.Preview.Props.dev.host).toBe("127.0.0.1")
})
