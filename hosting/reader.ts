import { CloudflareEnvironment } from "@alchemy.run/cloudflare"
import { readStoreCredentials } from "@alchemy.run/cloudflare/StateStore/CredentialsFile"
import { getSubdomain } from "@distilled.cloud/cloudflare/workers"
import { CredentialsStore } from "alchemy/Auth/Credentials"
import { makeHttpStateStore } from "alchemy/State/HttpStateStore"
import { Effect } from "effect"
import { backend } from "./registry.ts"

// Cloudflare.state() may provision a missing store. Auditing must never create
// infrastructure, so only open an already authenticated store for this account.
export const openExisting = Effect.gen(function* () {
  const { accountId } = yield* CloudflareEnvironment.current
  const cached = yield* readStoreCredentials(yield* CredentialsStore, backend.profile, backend.workerName)
  const { subdomain } = yield* getSubdomain({ accountId })
  if (
    !cached ||
    cached.accountId !== accountId ||
    cached.url !== `https://${backend.workerName}.${subdomain}.workers.dev`
  ) {
    return yield* Effect.fail("Check the personal account and run just state-connect before auditing")
  }
  return yield* makeHttpStateStore({ ...cached, id: "cloudflare-http" })
})
