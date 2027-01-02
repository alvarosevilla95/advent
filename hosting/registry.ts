// Registered in alvarosevilla.dev/inventory/registry.ts. Only the outputs
// of the pre-existing owner stack are consumed here.
export const zone = "alvarosevilla.dev"
export const backend = { workerName: "alchemy-state-store", profile: "personal" }
export const infra = { stack: "PersonalInfra", stage: "poc", policy: "alvarosevilla.dev owner" }
export const site = {
  stack: "AdventOfBlood",
  stage: "preview",
  hostname: "advent.alvarosevilla.dev",
  workerName: "advent-of-blood-preview",
  profile: backend.profile,
}
export type Site = Pick<typeof site, "stack" | "stage" | "hostname">
export const lastRemoval = { stack: site.stack, stage: "last-removal" }
