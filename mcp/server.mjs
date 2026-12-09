#!/usr/bin/env node
/**
 * Prompto UI — MCP server
 *
 * Lets any MCP client (Claude Code, Claude Desktop, Codex, Cursor, VS Code, Windsurf…)
 * explore the Prompto UI registry, read component source, get ready-made AI prompts
 * and the exact install commands.
 *
 * Registry source (env PROMPTO_REGISTRY):
 *   - default: https://gpingitoredev.github.io/prompto-ui/r
 *   - any URL that serves <base>/<name>.json and <base>/../registry.json
 *   - or a local folder, e.g. ./public/r (handy while developing the library)
 *
 * MIT © Giuseppe Pingitore — https://github.com/gpingitoredev/prompto-ui
 */
import { readFile } from "node:fs/promises"
import { resolve, dirname, join } from "node:path"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"

const VERSION = "0.1.0"
const DEFAULT_REGISTRY = "https://gpingitoredev.github.io/prompto-ui/r"
const SITE = "https://gpingitoredev.github.io/prompto-ui"

const RAW = (process.env.PROMPTO_REGISTRY || DEFAULT_REGISTRY).replace(/\/+$/, "")
const IS_URL = /^https?:\/\//.test(RAW)
const BASE = IS_URL ? RAW : resolve(RAW)
/** Public base used in install commands (local folders fall back to the published registry). */
const PUBLIC_BASE = IS_URL ? RAW : DEFAULT_REGISTRY

/* ───────────── registry access (with cache) ───────────── */

const cache = new Map()

async function load(path) {
  if (cache.has(path)) return cache.get(path)
  const p = (async () => {
    if (IS_URL) {
      const res = await fetch(path, { headers: { accept: "application/json" } })
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`)
      return res.json()
    }
    return JSON.parse(await readFile(path, "utf8"))
  })()
  cache.set(path, p)
  p.catch(() => cache.delete(path)) // do not cache failures
  return p
}

const indexPath = () => (IS_URL ? `${dirname(BASE)}/registry.json` : join(dirname(BASE), "registry.json"))
const itemPath = (name) => (IS_URL ? `${BASE}/${name}.json` : join(BASE, `${name}.json`))

async function index() {
  const reg = await load(indexPath())
  return reg.items ?? []
}

async function item(name) {
  const clean = String(name).trim().toLowerCase().replace(/\.json$/, "")
  if (!/^[a-z0-9-]+$/.test(clean)) throw new Error(`Invalid component name: "${name}"`)
  try {
    return await load(itemPath(clean))
  } catch {
    const all = await index()
    const byTypo = all
      .map((i) => ({ i, d: distance(clean, i.name) }))
      .filter((x) => x.d <= Math.max(2, Math.floor(clean.length / 4)))
      .sort((a, b) => a.d - b.d)
      .map((x) => x.i)
    const close = [...new Set([...byTypo, ...suggest(clean, all)])].slice(0, 5).map((i) => i.name)
    throw new Error(`Component "${clean}" not found.${close.length ? ` Did you mean: ${close.join(", ")}?` : ""}`)
  }
}

/* ───────────── helpers ───────────── */

/** Levenshtein distance, for "did you mean" on typos. */
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

const kindOf = (i) => (i.type === "registry:block" ? "block" : "ui")
const categoryOf = (i) => i.categories?.[0] ?? i.meta?.category ?? ""
const text = (s) => ({ content: [{ type: "text", text: s }] })
const json = (v) => text(JSON.stringify(v, null, 2))
const fail = (e) => ({ isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] })

/** Localized title / description / spec (English from meta.en, Italian is the source). */
function localized(i, lang) {
  const en = i.meta?.en
  if (lang === "en" && en) return { title: en.title ?? i.title, description: en.description ?? i.description, spec: en.spec ?? i.meta?.spec ?? [] }
  return { title: i.title, description: i.description, spec: i.meta?.spec ?? [] }
}

function score(q, i) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const hay = `${i.name} ${i.title} ${i.description} ${categoryOf(i)} ${i.meta?.group ?? ""}`.toLowerCase()
  let s = 0
  for (const w of words) {
    if (i.name === w) s += 10
    if (i.name.includes(w)) s += 5
    if (i.title?.toLowerCase().includes(w)) s += 4
    if (hay.includes(w)) s += 1
  }
  return s
}

function suggest(q, all) {
  return all
    .map((i) => ({ i, s: score(q.replace(/-/g, " "), i) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.i)
}

const installCmd = (names) => `npx shadcn@latest add ${names.map((n) => `${PUBLIC_BASE}/${n}.json`).join(" ")}`
const namespacedCmd = (names) => `npx shadcn@latest add ${names.map((n) => `@prompto/${n}`).join(" ")}`
const componentsJsonSnippet = () => JSON.stringify({ registries: { "@prompto": `${PUBLIC_BASE}/{name}.json` } }, null, 2)

/** Same wording as the site's "Copy AI prompt" (src/site/prompt.ts). */
function buildPrompt(i, lang, framework) {
  const { title, description, spec } = localized(i, lang)
  const code = (i.files ?? []).find((f) => f.type !== "registry:lib")?.content?.trim() ?? ""
  const deps = (i.dependencies ?? []).filter((d) => d !== "clsx" && d !== "tailwind-merge")
  const block = kindOf(i) === "block"
  if (lang === "it") {
    return `Crea ${block ? "una schermata completa (blocco)" : "un componente UI riutilizzabile"}: "${title}".${framework ? `\nStack di destinazione: ${framework}.` : ""}

Descrizione: ${description}

Requisiti:
${spec.map((s) => `- ${s}`).join("\n")}

Stile e convenzioni:
- React + TypeScript + Tailwind CSS v4. Se il mio progetto usa un altro framework (Vue, Svelte, Angular, React Native, Flutter…), adattalo mantenendo API, comportamento e aspetto.
- Usa i token del tema come classi: bg-background, text-foreground, bg-card, bg-primary, text-primary-foreground, bg-muted, text-muted-foreground, bg-accent, border-border, border-input, ring-ring, bg-destructive.
- Estetica: pulita e minimale, bordi sottili, angoli arrotondati (rounded-md / rounded-xl), ombre leggere (shadow-xs), focus visibile con ring di 3px.
- Unisci le classi con cn() (clsx + tailwind-merge) e accetta sempre className per le personalizzazioni.
- Accessibile: ruoli ARIA corretti, navigazione da tastiera, focus visibile.${deps.length ? `\n- Dipendenze consentite: ${deps.join(", ")}.` : ""}

Implementazione di riferimento (Prompto UI, licenza MIT):
\`\`\`tsx
${code}
\`\`\``
  }
  return `Create ${block ? "a complete screen (block)" : "a reusable UI component"}: "${title}".${framework ? `\nTarget stack: ${framework}.` : ""}

Description: ${description}

Requirements:
${spec.map((s) => `- ${s}`).join("\n")}

Style and conventions:
- React + TypeScript + Tailwind CSS v4. If my project uses another framework (Vue, Svelte, Angular, React Native, Flutter…), adapt it while keeping the same API, behavior and look.
- Use the theme tokens as classes: bg-background, text-foreground, bg-card, bg-primary, text-primary-foreground, bg-muted, text-muted-foreground, bg-accent, border-border, border-input, ring-ring, bg-destructive.
- Look and feel: clean and minimal, thin borders, rounded corners (rounded-md / rounded-xl), soft shadows (shadow-xs), visible focus with a 3px ring.
- Merge classes with cn() (clsx + tailwind-merge) and always accept className for customization.
- Accessible: correct ARIA roles, keyboard navigation, visible focus.${deps.length ? `\n- Allowed dependencies: ${deps.join(", ")}.` : ""}

Reference implementation (Prompto UI, MIT license):
\`\`\`tsx
${code}
\`\`\``
}

/* ───────────── server ───────────── */

const server = new McpServer(
  { name: "prompto-ui", version: VERSION },
  {
    instructions:
      "Prompto UI is a free, open source (MIT) library of React + Tailwind CSS v4 components and full-screen blocks, " +
      "distributed as a shadcn-compatible registry. Use search_components or list_components to find what the user needs, " +
      "get_component to read the source, get_install_command to add it to a project, and get_ai_prompt when the user wants " +
      "the component rebuilt in another framework (Vue, Svelte, Flutter…). Prefer installing with the shadcn CLI over pasting code.",
  }
)

const Lang = z.enum(["en", "it"]).default("en").describe('Language of titles, descriptions and prompts: "en" (default) or "it".')

server.registerTool(
  "list_components",
  {
    title: "List components",
    description: "List Prompto UI components and blocks, optionally filtered by kind or category (e.g. AI, Form, Dati, Dashboard).",
    inputSchema: {
      kind: z.enum(["all", "ui", "block"]).default("all").describe('"ui" for components, "block" for full screens, "all" for both.'),
      category: z.string().optional().describe("Optional category filter, case-insensitive (e.g. AI, Form, Overlay, Dashboard)."),
    },
  },
  async ({ kind, category }) => {
    try {
      let all = await index()
      if (kind !== "all") all = all.filter((i) => kindOf(i) === kind)
      if (category) all = all.filter((i) => categoryOf(i).toLowerCase() === category.toLowerCase())
      const categories = [...new Set((await index()).map(categoryOf).filter(Boolean))].sort()
      return json({
        count: all.length,
        categories,
        items: all.map((i) => ({ name: i.name, title: i.title, kind: kindOf(i), category: categoryOf(i), description: i.description })),
      })
    } catch (e) {
      return fail(e)
    }
  }
)

server.registerTool(
  "search_components",
  {
    title: "Search components",
    description: "Find the best matching Prompto UI components for a need, e.g. 'chat input with attachments', 'date range', 'pricing'.",
    inputSchema: {
      query: z.string().min(1).describe("What you are looking for, in English or Italian."),
      limit: z.number().int().min(1).max(30).default(8),
    },
  },
  async ({ query, limit }) => {
    try {
      const hits = suggest(query, await index()).slice(0, limit)
      return json({
        query,
        results: hits.map((i) => ({ name: i.name, title: i.title, kind: kindOf(i), category: categoryOf(i), description: i.description })),
        hint: hits.length ? "Use get_component with a name to read its source." : "No match: try list_components to browse everything.",
      })
    } catch (e) {
      return fail(e)
    }
  }
)

server.registerTool(
  "get_component",
  {
    title: "Get component",
    description: "Full details of a component or block: description, requirements, npm dependencies, source files and install command.",
    inputSchema: {
      name: z.string().describe('Component name, e.g. "button", "prompt-input", "dashboard-analytics".'),
      lang: Lang,
      include_source: z.boolean().default(true).describe("Include the full source code of every file."),
    },
  },
  async ({ name, lang, include_source }) => {
    try {
      const i = await item(name)
      const l = localized(i, lang)
      return json({
        name: i.name,
        title: l.title,
        kind: kindOf(i),
        category: categoryOf(i),
        group: i.meta?.group,
        description: l.description,
        requirements: l.spec,
        dependencies: i.dependencies ?? [],
        registryDependencies: i.registryDependencies ?? [],
        docs: `${SITE}/#/${kindOf(i) === "block" ? "blocchi/vista" : "componenti"}/${i.name}`,
        install: installCmd([i.name]),
        files: (i.files ?? []).map((f) => ({ path: f.target ?? f.path.replace(/^registry\/ui\//, "components/ui/"), type: f.type, ...(include_source ? { content: f.content } : {}) })),
      })
    } catch (e) {
      return fail(e)
    }
  }
)

server.registerTool(
  "get_ai_prompt",
  {
    title: "Get AI prompt",
    description:
      "The ready-made AI prompt for a component (the site's 'Copy AI prompt'): description, requirements, style rules and reference code. " +
      "Use it to rebuild the component in another framework or to adapt it to a project.",
    inputSchema: {
      name: z.string().describe('Component name, e.g. "chat-message".'),
      lang: Lang,
      framework: z.string().optional().describe('Optional target stack, e.g. "Vue 3 + UnoCSS", "SvelteKit", "Flutter".'),
    },
  },
  async ({ name, lang, framework }) => {
    try {
      return text(buildPrompt(await item(name), lang, framework))
    } catch (e) {
      return fail(e)
    }
  }
)

server.registerTool(
  "get_install_command",
  {
    title: "Get install command",
    description: "The shadcn CLI command to add one or more Prompto UI components to a React + Tailwind project, plus the optional components.json registry setup.",
    inputSchema: {
      names: z.array(z.string()).min(1).describe('Component names, e.g. ["button", "card"].'),
    },
  },
  async ({ names }) => {
    try {
      const ok = []
      for (const n of names) ok.push((await item(n)).name)
      return text(
        [
          "Install with the shadcn CLI (works in any React + Tailwind v4 project):",
          "",
          "```bash",
          installCmd(ok),
          "```",
          "",
          "Optional: add the Prompto namespace to components.json once, then use short names:",
          "",
          "```json",
          componentsJsonSnippet(),
          "```",
          "",
          "```bash",
          namespacedCmd(ok),
          "```",
          "",
          "First time in a project? Run `npx shadcn@latest init` before adding components.",
        ].join("\n")
      )
    } catch (e) {
      return fail(e)
    }
  }
)

server.registerResource(
  "registry",
  "prompto://registry",
  { title: "Prompto UI registry index", description: "Every component and block with its category and description.", mimeType: "application/json" },
  async (uri) => ({ contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(await index(), null, 2) }] })
)

await server.connect(new StdioServerTransport())
console.error(`Prompto UI MCP ${VERSION} ready · registry: ${BASE}`)
