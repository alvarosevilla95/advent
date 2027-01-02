import { lstat, readdir } from "node:fs/promises"
import { join } from "node:path"
import { readAssets } from "@alchemy.run/cloudflare"
import { PlatformServices } from "alchemy/Util/PlatformServices"
import { Effect } from "effect"

// Check the tree before Alchemy reads it. A symlink can have an innocent
// manifest name and point to private bytes outside the build directory.
async function inspect(directory: string, allowed: Set<string>, prefix = "") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name
    if (entry.isDirectory()) {
      await inspect(join(directory, entry.name), allowed, name + "/")
    } else if (!entry.isFile()) {
      throw new Error(`Only regular files are allowed: ${name}`)
    } else if (name !== ".assetsignore" && !allowed.has(name)) {
      throw new Error(`Unexpected file in build directory: ${name}`)
    }
  }
}

export async function checkAssets(directory: string, files: string[]) {
  if (!(await lstat(directory)).isDirectory()) throw new Error("Use a real build directory")
  const allowed = new Set(files)
  for (const name of allowed) {
    if (name.split("/").some((part) => !part || part.startsWith(".")) || /[\\\x00-\x1f]/.test(name))
      throw new Error(`Expected a relative asset path without hidden segments: ${name}`)
  }
  if (!files.some((name) => name === "index.html" || name.endsWith("/index.html")))
    throw new Error("Include an index.html entry point")
  await inspect(directory, allowed)
  const assets = await Effect.runPromise(readAssets({ directory }).pipe(Effect.provide(PlatformServices)))
  const actual = new Set(Object.keys(assets.manifest).map((path) => path.slice(1)))
  // Cloudflare consumes these as configuration, separately from the served files.
  for (const key of ["_headers", "_redirects"] as const) {
    if (actual.has(key)) throw new Error(`Configuration exposed as an asset: ${key}`)
    if (assets[key] !== undefined) actual.add(key)
  }
  for (const name of allowed) if (!actual.has(name)) throw new Error(`Missing from upload: ${name}`)
  for (const name of actual) if (!allowed.has(name)) throw new Error(`Unexpected upload: ${name}`)
  return assets
}

if (import.meta.main) {
  const [, , directory, ...files] = Bun.argv
  const assets = await checkAssets(directory, files).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
  for (const [path, asset] of Object.entries(assets.manifest)) console.log(`${path} · ${asset.size} bytes`)
  for (const key of ["_headers", "_redirects"] as const)
    if (assets[key] !== undefined) console.log(`${key} · configuration`)
}
