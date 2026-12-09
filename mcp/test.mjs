// Smoke test: starts the server over stdio with a real MCP client and calls every tool.
//   node test.mjs                       → uses the local registry (../public/r)
//   PROMPTO_REGISTRY=<url> node test.mjs → uses a published registry
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const registry = process.env.PROMPTO_REGISTRY ?? fileURLToPath(new URL("../public/r", import.meta.url))
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
  env: { ...process.env, PROMPTO_REGISTRY: registry },
})
const client = new Client({ name: "prompto-test", version: "1.0.0" })
await client.connect(transport)

const call = async (name, args) => {
  const r = await client.callTool({ name, arguments: args })
  assert.ok(!r.isError, `${name} failed: ${r.content?.[0]?.text}`)
  return r.content[0].text
}

const tools = (await client.listTools()).tools.map((t) => t.name).sort()
assert.deepEqual(tools, ["get_ai_prompt", "get_component", "get_install_command", "list_components", "search_components"])

const list = JSON.parse(await call("list_components", { kind: "all" }))
assert.ok(list.count > 50, "expected many components")
const ai = JSON.parse(await call("list_components", { kind: "ui", category: "AI" }))
assert.ok(ai.count > 0 && ai.items.every((i) => i.category === "AI"))

const search = JSON.parse(await call("search_components", { query: "chat input attachments" }))
assert.ok(search.results.length > 0)

const button = JSON.parse(await call("get_component", { name: "button", lang: "en" }))
assert.equal(button.name, "button")
assert.ok(button.files.some((f) => f.path === "components/ui/button.tsx" && f.content.includes("export")))
assert.ok(button.install.includes("/button.json"))

const prompt = await call("get_ai_prompt", { name: "button", lang: "en", framework: "Vue 3" })
assert.ok(prompt.startsWith('Create a reusable UI component: "Button"') && prompt.includes("Target stack: Vue 3"))
const promptIt = await call("get_ai_prompt", { name: "button", lang: "it" })
assert.ok(promptIt.startsWith("Crea un componente UI riutilizzabile"))

const install = await call("get_install_command", { names: ["button", "card"] })
assert.ok(install.includes("npx shadcn@latest add") && install.includes("@prompto/card"))

const missing = await client.callTool({ name: "get_component", arguments: { name: "buton" } })
assert.ok(missing.isError && /Did you mean: .*button/.test(missing.content[0].text), "typos should suggest the right name")

const res = await client.readResource({ uri: "prompto://registry" })
assert.ok(JSON.parse(res.contents[0].text).length === list.count)

await client.close()
console.log(`✓ MCP OK · ${list.count} items · ${ai.count} AI components · registry: ${registry}`)
