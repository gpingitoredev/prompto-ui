// Genera public/r/<nome>.json nel formato registry compatibile con la CLI di shadcn:
//   npx shadcn@latest add https://gpingitoredev.github.io/prompto-ui/r/button.json
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const REGISTRY_URL = process.env.REGISTRY_URL ?? "https://gpingitoredev.github.io/prompto-ui/r"
const read = (p) => readFileSync(join(root, p), "utf8")

const metaDir = join(root, "src/registry/meta")
const meta = readdirSync(metaDir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(join(metaDir, f), "utf8")))
  .sort((a, b) => a.name.localeCompare(b.name))

const out = join(root, "public/r")
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const utils = { path: "lib/utils.ts", type: "registry:lib", content: read("src/lib/utils.ts") }

for (const m of meta) {
  const isBlock = m.type === "block"
  const file = isBlock
    ? { path: `registry/blocks/${m.name}.tsx`, type: "registry:component", target: `components/${m.name}.tsx`, content: read(`src/registry/blocks/${m.name}.tsx`) }
    : { path: `registry/ui/${m.name}.tsx`, type: "registry:ui", content: read(`src/components/ui/${m.name}.tsx`) }
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: m.name,
    type: isBlock ? "registry:block" : "registry:ui",
    title: m.title,
    description: m.description,
    categories: [m.category],
    dependencies: [...new Set(["clsx", "tailwind-merge", ...(m.dependencies ?? [])])],
    registryDependencies: (m.registryDependencies ?? []).map((d) => `${REGISTRY_URL}/${d}.json`),
    files: [file, utils],
    // Metadati extra (campo "meta" consentito dallo schema shadcn): servono a generare i prompt AI e al server MCP
    meta: {
      category: m.category,
      ...(m.group ? { group: m.group } : {}),
      spec: m.spec,
      ...(m.en ? { en: m.en } : {}),
      ...(m.new ? { new: true } : {}),
    },
  }
  writeFileSync(join(out, `${m.name}.json`), JSON.stringify(item, null, 2))
}

writeFileSync(
  join(root, "public/registry.json"),
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "prompto-ui",
      homepage: "https://github.com/gpingitoredev/prompto-ui",
      items: meta.map((m) => ({ name: m.name, type: m.type === "block" ? "registry:block" : "registry:ui", title: m.title, description: m.description, categories: [m.category], ...(m.group ? { meta: { group: m.group } } : {}) })),
    },
    null,
    2
  )
)

// llms.txt: indice leggibile dagli assistenti AI
writeFileSync(
  join(root, "public/llms.txt"),
  `# Prompto UI\n\n> Componenti React + Tailwind CSS v4 gratuiti e open source (MIT), da copiare nel proprio progetto.\n\n## Componenti\n${meta
    .filter((m) => m.type !== "block")
    .map((m) => `- [${m.title}](${REGISTRY_URL}/${m.name}.json): ${m.description}`)
    .join("\n")}\n\n## Blocchi\n${meta
    .filter((m) => m.type === "block")
    .map((m) => `- [${m.title}](${REGISTRY_URL}/${m.name}.json): ${m.description}`)
    .join("\n")}\n`
)
console.log(`Registry: ${meta.length} elementi -> public/r/`)
