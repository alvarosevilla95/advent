import { CloudflareApiLive, CloudflareEnvironment } from "@alchemy.run/cloudflare"
import * as workers from "@distilled.cloud/cloudflare/workers"
import * as access from "@distilled.cloud/cloudflare/zero-trust"
import * as zones from "@distilled.cloud/cloudflare/zones"
import { AuthProvidersLive } from "alchemy/Auth/Registry"
import { PlatformServices } from "alchemy/Util/PlatformServices"
import { Effect, Layer, Stream } from "effect"
import * as FetchHttpClient from "effect/http/FetchHttpClient"
import { zone } from "./registry.ts"

export const live = CloudflareApiLive().pipe(
  Layer.provideMerge(Layer.mergeAll(AuthProvidersLive, FetchHttpClient.layer, PlatformServices)),
)

// Read Cloudflare directly. A failed list request must never count as an empty list.
export const inspect = Effect.fn("inspect")(function* (account: string, workerName: string) {
  const { accountId } = yield* CloudflareEnvironment.current
  if (accountId !== account) return yield* Effect.fail("Unexpected Cloudflare account")
  const { result } = yield* zones.listZones({ account: { id: accountId }, name: zone })
  const active = result.find((z) => z.name === zone && z.account?.id === accountId && z.status === "active")
  if (!active?.id) return yield* Effect.fail("Expected active zone is missing")
  const zoneId = active.id
  const data = yield* Effect.all(
    {
      scripts: Stream.runCollect(workers.listScripts.items({ accountId })),
      domains: Stream.runCollect(workers.listDomains.items({ accountId })),
      routes: Stream.runCollect(workers.listRoutes.items({ zoneId })),
      apps: Stream.runCollect(access.listAccessApplicationsForAccount.items({ accountId })),
      policies: Stream.runCollect(access.listAccessPolicies.items({ accountId })),
    },
    { concurrency: 3 },
  )
  const alternate = data.scripts.some((s) => s.id === workerName)
    ? yield* workers.getScriptSubdomain({ accountId, scriptName: workerName })
    : undefined
  return { ...data, zoneId, alternate }
})
