import * as Cloudflare from "@alchemy.run/cloudflare"
import * as Alchemy from "alchemy"
import { Effect } from "effect"
import { deploymentState } from "./state.ts"
import { infra, site } from "./registry.ts"

class PersonalInfra extends Alchemy.Stack<PersonalInfra, { ownerPolicyId: string }>()(infra.stack) {}

const privateDomain = Effect.gen(function* () {
  const owner = yield* PersonalInfra.stage[infra.stage]
  const gate = yield* Cloudflare.Access.Application("Gate", {
    type: "self_hosted",
    domain: site.hostname,
    policies: [owner.ownerPolicyId],
    sessionDuration: "1h",
    appLauncherVisible: false,
  })
  return gate.domain
})

export default Alchemy.Stack(
  site.stack,
  { providers: Cloudflare.providers(), state: deploymentState(site) },
  Effect.gen(function* () {
    const { dev } = yield* Alchemy.AlchemyContext
    const worker = yield* Cloudflare.Worker("Preview", {
      name: site.workerName,
      domain: dev ? undefined : yield* privateDomain,
      workersDev: false,
      dev: { host: "127.0.0.1", port: 8787, strictPort: true },
      assets: { directory: "./dist" },
    })
    return { url: worker.url }
  }),
)
