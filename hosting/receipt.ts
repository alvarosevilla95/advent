import { isDeepStrictEqual } from "node:util"
import type { StateService } from "alchemy/State/State"
import { Effect } from "effect"
import type { Receipt } from "./check.ts"
import { lastRemoval } from "./registry.ts"

export const saveReceipt = Effect.fn("saveReceipt")(function* (
  state: Pick<StateService, "getOutput" | "setOutput">,
  value: Receipt,
) {
  yield* state.setOutput({ ...lastRemoval, value })
  if (!isDeepStrictEqual(yield* state.getOutput(lastRemoval), value))
    return yield* Effect.fail("Could not verify the remote removal receipt. Stopping before destroy.")
})
