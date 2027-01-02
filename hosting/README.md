# Advent of Blood · private hosting

The owner preview lives at [advent.alvarosevilla.dev/2026/](https://advent.alvarosevilla.dev/2026/).
Cloudflare Access covers the entire hostname, including the root redirect,
the films and the embedded apps. Only the shared owner policy is attached.
The Worker has no workers.dev URL, preview URLs, alternate routes or
application backend. The Day 12 workshop deliberately includes the full,
recoverable personal puzzle input. Changing the audience requires a
separate publication decision.

Run all `just` recipes from `hosting/`. The stack is registered in
`alvarosevilla95/alvarosevilla.dev` under `inventory/registry.ts`.
The project owns its own [declaration](alchemy.run.ts), pinned tools,
[asset check](release.ts) and [audit](audit.ts). The domain repository
owns the zone, the shared policy and the Cloudflare state backend.

| Resource | Identity |
| --- | --- |
| Stack and stage | `AdventOfBlood/preview` |
| Auth profile | `personal` |
| Cloudflare state | `cloudflare://alchemy-state-store/AdventOfBlood/preview` |
| Gate | Self-hosted Access application referencing `PersonalInfra/poc` |
| Preview | `advent-of-blood-preview` and its custom domain |
| Last removal | Reserved output `AdventOfBlood/last-removal` |

## If the link times out on this Mac

Run `just open-edge` here with Chrome installed. It opens a fresh guest
window with one temporary hostname mapping from public DNS. Sign in
through the usual Cloudflare Access page. Quit the temporary Chrome
instance to release the temporary profile. This leaves the Mac’s DNS,
other browser sessions, host name, TLS verification and policy unchanged.
`bun open-edge.ts --check` checks the login page headlessly without
submitting any sign-in form.

## Build and rehearse

Use Bun, just and the [site prerequisites](../2026/README.md#advent-of-blood-site).
From `2026/`, run `site/prepare.sh` on the first build and to refresh
the generated apps. Keep the personal input in `inputs/day12.txt`.
For changes to the essays alone the existing generated apps can be reused.

```sh
just setup
just check
just build
just dev
```

In a second terminal here, use `just smoke`. This checks the local
Worker's root redirect, canonical paths, headers, exact bytes, video
range responses and missing files. After building the reading edition
and installing the optional browser test dependencies, also run
`node ../2026/site/smoke.mjs --local-worker`. Stop the emulator with Ctrl-C.

`just build` recreates the ignored `dist/` from an explicit list. It only
copies the twelve reviewed files under `2026/`, then writes `_headers`
and `_redirects`. `just assets` verifies those files against the source
edition and Alchemy's upload manifest without rebuilding. Keep the
independent check from the domain checkout in the release review.

```sh
just --justfile ../../alvarosevilla.dev/justfile check-assets "$PWD/dist" \
  2026/index.html 2026/pier.html 2026/midnight.html 2026/airfield.mp4 \
  2026/airfield.jpg 2026/caldera-public.html 2026/word-pass.html \
  2026/continuity.html 2026/relay.mp4 2026/relay.jpg \
  2026/counting-backwards.html 2026/workshop.html _headers _redirects
```

## Update a live preview

On a fresh checkout, connect Alchemy's personal profile using the
domain repo's README. Run `just state-connect` here. This uses the existing
store and checks the active zone, state secrets and shared owner output.
Stop on a missing store, unexpected profile, empty state for a known
live site or unexpected resources. Never bootstrap replacement state.

1. Build and check the release. Run `just audit` and `just plan`. Inspect
   the changes. An ordinary content change should update only Preview.
2. When an update is authorized, use `just deploy`. It audits the owner
   and domain, checks the exact upload again and detects drift.
3. Run `just dns`, `just verify`, `just audit` and `just plan`. Expect every
   anonymous path to redirect to Access and a clean plan. If the local
   resolver times out, `just verify-edge` tests each published IPv4 address
   using curl with the original hostname and normal TLS verification. It
   changes no system settings. Compare the browser on another network.
4. In fresh browser sessions check the allowed owner account, the Day 12
   tour and a separate denied identity. Anonymous redirects and a configuration
   audit alone cannot prove these sign-in outcomes.

## First launch or approved restoration

Check registration, account, authoritative DNS and hostname ownership before
claiming the name. The profile has limited DNS access. Review existing records
in the dashboard if the resolver results are inconclusive.

Expect only Gate and Preview creates in `just plan`. When authorized,
run `just gate` first. This checks for conflicts, creates only Access and
verifies the allowed owner and absence of a binding. Check `just plan`
again. With just Preview left to create, `just activate` rechecks the gate
and contents before attaching the Worker. Follow the live checks above.

## Removal and interrupted operations

Review `just remove-plan` first. Only Gate and Preview should be removed.
With explicit removal authorization, `just remove` records their IDs in the
reserved Cloudflare output and verifies the write. It removes the Worker
and hostname before the gate. Check `just verify-removed` and
`just dns removed`. The owner policy, original zone, unrelated DNS,
state service and receipt must survive. Use `just receipt` privately.
Actual removal and restoration are untested.

If an operation stops halfway, run `just state-connect` and inspect Cloudflare
and the stored resources before retrying. A Gate-only launch is resumable
with `just activate` after checking the plan. For an unfinished resource
use the following read-only commands to compare the intended changes.

```sh
bun --bun run alchemy plan alchemy.run.ts --stage preview --profile personal --no-input
bun --bun run alchemy destroy alchemy.run.ts --stage preview --profile personal --no-input --dry-run
```

If the normal recipes reject partial state, verify the live application,
single policy, hostname, Worker tags and absence of alternate routes by
hand. Never adopt an unknown resource or remove the gate while a binding
exists. With recovery authorized, a missing or interrupted Gate alone
can be retried with the first command below. After the owner gate is
confirmed, use the second to resume the reviewed full plan.

```sh
just assets && bun --bun run alchemy deploy alchemy.run.ts --stage preview --profile personal --include Gate
just assets && bun --bun run alchemy deploy alchemy.run.ts --stage preview --profile personal --detect-drift
```

Repeat the live checks and record any actual removal and restoration
in the domain inventory. See its lifecycle notes for recovering a lost
checkout or a partial deletion.

## First release · 2027-01-02

The Access gate was verified before the Worker was attached. The live
inventory matched, the post-deploy plan was empty, and the removal dry
run contained only Gate and Preview. Google and Cloudflare returned A
records. All 22 paths on each of the two addresses redirected anonymous
requests to Access over HTTPS. The Mac's resolver timed out. Chrome reached the sign-in page with the temporary DNS mapping. The signed-in
owner and second identity checks are still outstanding.
