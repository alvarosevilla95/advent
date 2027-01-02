import { expect, test } from "bun:test"
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { edition, release } from "./release.ts"

test("only a clean copy of the reviewed edition and routing rules can pass the upload check", async () => {
  const root = await mkdtemp(join(tmpdir(), "advent-release-"))
  const source = join(root, "2026/.blood/site/public")
  const hosting = join(root, "hosting")
  const dist = join(hosting, "dist")
  try {
    await mkdir(source, { recursive: true })
    for (const name of edition) await writeFile(join(source, name), `fixture ${name}`)
    await mkdir(dist, { recursive: true })
    await writeFile(join(dist, "old.txt"), "old release")

    const upload = await release("build", hosting)
    expect(Object.keys(upload.manifest).sort()).toEqual(edition.map((name) => "/2026/" + name).sort())
    expect(upload._redirects).toBe("/ /2026/ 302\n")
    expect(upload._headers).toContain("Cache-Control: private, no-store")
    await release("check", hosting)

    const page = join(dist, "2026/workshop.html")
    await writeFile(page, "changed")
    await expect(release("check", hosting)).rejects.toThrow("Stale or changed asset")
    expect(await readFile(page, "utf8")).toBe("changed")
    await writeFile(page, "fixture workshop.html")
    await writeFile(join(dist, "_headers"), "/*\n  Cache-Control: public\n")
    await expect(release("check", hosting)).rejects.toThrow("Unexpected headers")

    await writeFile(join(dist, ".env"), "fixture")
    await expect(release("check", hosting)).rejects.toThrow("Unexpected file")
    const input = join(source, "index.html")
    await rm(input)
    await symlink(join(source, "workshop.html"), input)
    await expect(release("build", hosting)).rejects.toThrow("Only regular files")
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
