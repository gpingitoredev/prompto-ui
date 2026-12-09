<div align="center">

<a href="https://gpingitoredev.github.io/prompto-ui/">
  <img src="assets/readme/banner.png" alt="Prompto UI" width="100%" />
</a>

<h3>Crafted components. For you and your AI.</h3>

<p>
  <b>100+ free, open source React + Tailwind CSS v4 components</b> you copy into your project —<br />
  or hand to your AI as a ready-made prompt, or let your agent install them through MCP.
</p>

<p>
  <a href="https://gpingitoredev.github.io/prompto-ui/"><img alt="Website" src="https://img.shields.io/badge/website-prompto--ui-7B61FF?style=flat-square&labelColor=07070B" /></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-7B61FF?style=flat-square&labelColor=07070B" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=61DAFB&labelColor=07070B" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=06B6D4&labelColor=07070B" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=3178C6&labelColor=07070B" />
  <img alt="shadcn registry" src="https://img.shields.io/badge/shadcn-registry_compatible-FFFFFF?style=flat-square&labelColor=07070B" />
  <img alt="MCP ready" src="https://img.shields.io/badge/MCP-ready-7B61FF?style=flat-square&labelColor=07070B" />
</p>

<p>
  <a href="https://gpingitoredev.github.io/prompto-ui/"><b>Website</b></a> ·
  <a href="https://gpingitoredev.github.io/prompto-ui/#/docs/esplora"><b>Explore</b></a> ·
  <a href="https://gpingitoredev.github.io/prompto-ui/#/ai"><b>AI Kit</b></a> ·
  <a href="https://gpingitoredev.github.io/prompto-ui/#/docs"><b>Docs</b></a> ·
  <a href="#-connect-your-ai-agent-mcp"><b>MCP</b></a> ·
  <a href="#-in-italiano"><b>Italiano</b></a>
</p>

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/home-dark.png" />
  <img alt="Prompto UI home page" src="assets/readme/home-light.png" width="100%" />
</picture>

<br /><br />

<sub>WORKS WITH YOUR STACK AND YOUR AI AGENTS</sub>
<br /><br />

<img src="assets/readme/logos/react.svg" width="44" alt="React" title="React" />&nbsp;<img src="assets/readme/logos/tailwind.svg" width="44" alt="Tailwind CSS" title="Tailwind CSS" />&nbsp;<img src="assets/readme/logos/typescript.svg" width="44" alt="TypeScript" title="TypeScript" />&nbsp;<img src="assets/readme/logos/vite.svg" width="44" alt="Vite" title="Vite" />&nbsp;<img src="assets/readme/logos/next.svg" width="44" alt="Next.js" title="Next.js" />&nbsp;<img src="assets/readme/logos/claude-code.svg" width="44" alt="Claude Code" title="Claude Code" />&nbsp;<img src="assets/readme/logos/codex.svg" width="44" alt="Codex" title="Codex" />&nbsp;<img src="assets/readme/logos/cursor.svg" width="44" alt="Cursor" title="Cursor" />&nbsp;<img src="assets/readme/logos/v0.svg" width="44" alt="v0" title="v0" />&nbsp;<img src="assets/readme/logos/lovable.svg" width="44" alt="Lovable" title="Lovable" />

</div>

<br />

## ✦ Why Prompto UI

Most component libraries hand you a black box. Prompto UI hands you the **source code** — and, because the way we build interfaces has changed, it also hands your **AI** everything it needs.

|  |  |
|---|---|
| **The code is yours** | No package to install, no lock-in. Each component is a readable `.tsx` file you paste into your project and own forever. |
| **A prompt for every component** | One click copies a precise prompt — structure, variants, states, accessibility, theme tokens and reference code. Paste it into Claude, ChatGPT, Cursor, v0 or Lovable and get the same component in **Vue, Svelte, Flutter** or anything else. |
| **Your agent can install it** | The registry is shadcn-compatible and ships with an **MCP server**: Claude Code, Codex and Cursor can search, read and add components straight from the chat. |
| **An AI Kit that's production-grade** | 28 components for AI products: prompt inputs, streaming answers, reasoning, tool calls, sources, voice, agent plans, approvals, artifacts and diffs. |
| **Crafted, not generated** | Soft fields, raised buttons, one violet accent, light and dark themes, keyboard navigation and WAI-ARIA roles everywhere. |
| **Bilingual** | The site speaks English and Italian, picked from the browser language. Italian-specific inputs included (codice fiscale, partita IVA, IBAN, phone). |
| **Free forever** | MIT license. Personal and commercial use, no sign-up, no paywall. |

<br />

## ⚡ Quick start

Prompto UI works in any **React + Tailwind CSS v4** project (Vite, Next.js, Remix, Astro…).

**1 · Add a component with the shadcn CLI**

```bash
npx shadcn@latest init        # first time only
npx shadcn@latest add https://gpingitoredev.github.io/prompto-ui/r/button.json
```

**2 · Or register the `@prompto` namespace once** — add it to your `components.json`:

```json
{
  "registries": {
    "@prompto": "https://gpingitoredev.github.io/prompto-ui/r/{name}.json"
  }
}
```

…and then use short names:

```bash
npx shadcn@latest add @prompto/button @prompto/prompt-input @prompto/dashboard-analytics
```

**3 · Or copy it by hand** — open any component on the [website](https://gpingitoredev.github.io/prompto-ui/#/docs/esplora), press **Copy code**, paste it into `components/ui/`. You only need the `cn()` helper:

```bash
npm install clsx tailwind-merge lucide-react
```

```ts
// lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**4 · Or copy the AI prompt** — press **Copy AI prompt**, paste it into your assistant and add your context: *"I use Vue 3 + UnoCSS"*, *"match my green theme"*, *"add a small variant"*.

<br />

## 🤖 Connect your AI agent (MCP)

Give Claude Code, Codex, Cursor, VS Code or Claude Desktop the whole library. Two ways — pick one.

### A · Prompto MCP server (recommended)

A dedicated server in [`mcp/`](mcp) with five tools:

| Tool | What your agent can do |
|---|---|
| `search_components` | *"Find a chat input with attachments"*, *"a date range picker"*, *"a pricing section"* |
| `list_components` | Browse everything, filtered by kind (component / block) or category (AI, Form, Dashboard…) |
| `get_component` | Read description, requirements, dependencies and full source |
| `get_ai_prompt` | Get the ready-made prompt to rebuild a component in another framework (English or Italian) |
| `get_install_command` | Get the exact `npx shadcn add …` command for one or more components |

**Install once:**

```bash
git clone https://github.com/gpingitoredev/prompto-ui.git
cd prompto-ui/mcp && npm install
```

**Then connect your client** (replace the path with yours):

<details open>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add prompto-ui -- node /absolute/path/to/prompto-ui/mcp/server.mjs
```
</details>

<details>
<summary><b>Codex CLI</b> — <code>~/.codex/config.toml</code></summary>

```toml
[mcp_servers.prompto-ui]
command = "node"
args = ["/absolute/path/to/prompto-ui/mcp/server.mjs"]
```
</details>

<details>
<summary><b>Cursor · Claude Desktop · Windsurf</b> — <code>.cursor/mcp.json</code>, <code>claude_desktop_config.json</code>…</summary>

```json
{
  "mcpServers": {
    "prompto-ui": {
      "command": "node",
      "args": ["/absolute/path/to/prompto-ui/mcp/server.mjs"]
    }
  }
}
```
</details>

<details>
<summary><b>VS Code</b> — <code>.vscode/mcp.json</code></summary>

```json
{
  "servers": {
    "prompto-ui": {
      "command": "node",
      "args": ["/absolute/path/to/prompto-ui/mcp/server.mjs"]
    }
  }
}
```
</details>

**Then just ask:**

> *"Add a Prompto chat UI with a prompt input, reasoning and sources to this page."*
> *"Which Prompto components fit a settings screen? Install them."*
> *"Give me the Prompto prompt for the date picker, I want it in SvelteKit."*

### B · shadcn MCP server

Already using the official shadcn MCP? Add the `@prompto` namespace to `components.json` (see [Quick start](#-quick-start)) and run:

```bash
npx shadcn@latest mcp init --client claude   # or cursor, vscode, codex
```

Your agent can now browse and install `@prompto/*` alongside any other registry.

> Prefer plain text? [`llms.txt`](https://gpingitoredev.github.io/prompto-ui/llms.txt) indexes every component for any LLM.

<br />

## ✦ The AI Kit

<img alt="Prompto AI Kit" src="assets/readme/ai-dark.png" width="100%" />

Everything you need to build an AI assistant, grouped by the moment of the conversation:
**Input** (Prompt Input, AI Composer, Model Selector) · **Conversation** (Chat Message, Streaming Text, Follow-ups, Message Feedback) · **Reasoning** (Reasoning, Agent Plan) · **Agents** (Tool Call, Approval Card, Terminal) · **Voice** (Voice Input, Voice Orb) · **Output** (Sources, Artifact, Code Block, Diff Viewer, Image Generation).
Plus ready-made screens: **chat app**, **chat widget**, **copilot sidebar** and **agent workspace**.

<br />

## ✦ What's inside

| | |
|---|---|
| **101 components** | AI · Forms · Effects · Navigation · Italy · Feedback · Overlay · Data · Actions · Layout · Data display |
| **16 blocks** | Dashboards (analytics, finance, projects, sales) · Auth (login, split login, sign-up) · Marketing (landing hero, features, pricing) · Settings · AI apps |
| **Every page** | Live preview · example code · copy code · copy AI prompt · CLI command · requirements |

<img alt="Explore: every component, live" src="assets/readme/explore-light.png" width="100%" />

<br /><br />

<img alt="Component page" src="assets/readme/component-light.png" width="100%" />

<br />

## 🎨 Theming

One set of CSS variables drives everything — light and dark, plus a single brand color. Change a value, the whole UI follows.

```css
:root {
  --radius: 0.75rem;
  --background: oklch(0.995 0.002 285);
  --foreground: oklch(0.16 0.012 285);
  --primary: oklch(0.17 0.014 285);
  --brand: oklch(0.6 0.22 287); /* Violet #7B61FF */
}
.dark {
  --background: oklch(0.13 0.008 285);
  --foreground: oklch(0.975 0.003 285);
  --brand: oklch(0.66 0.2 287);
}
```

Full token list in [`src/index.css`](src/index.css) · style guide in [`STYLE.md`](STYLE.md) · brand kit in [`brand/`](brand).

<br />

## 🛠 Develop

```bash
git clone https://github.com/gpingitoredev/prompto-ui.git
cd prompto-ui
npm install
npm run dev        # rebuilds the registry and starts the site on http://localhost:5173
npm run build      # production build in dist/
npm run registry   # regenerates public/r/*.json, public/registry.json and public/llms.txt
```

```
src/components/ui/<name>.tsx      the component — the file people copy
src/registry/examples/<name>.tsx  the live demo shown in the docs
src/registry/meta/<name>.json     title, category, description, requirements (+ English)
src/registry/blocks/<name>.tsx    full screens (dashboards, login, AI apps…)
src/site/                         the documentation website
scripts/build-registry.mjs        builds the shadcn registry and llms.txt
mcp/                              the MCP server (own package.json)
brand/                            logo, icon, palette and Illustrator source
```

**Add a component:** create `src/components/ui/<name>.tsx`, its meta in `src/registry/meta/<name>.json` (`"type": "ui"`) and a demo in `src/registry/examples/<name>.tsx`. It appears on the site, in the registry, in `llms.txt` and in the MCP server automatically.

**Work on the MCP server** against your local registry:

```bash
cd mcp
npm test                                     # full smoke test with a real MCP client
PROMPTO_REGISTRY=../public/r node server.mjs # serve your local, unpublished components
```

**Deploy:** every push to `main` builds and publishes the site to GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)).

<br />

## 💜 Support

Prompto UI is free and will stay free. If it saves you time:

- ⭐ **Star the repo** — it helps others find it
- 💜 **[Sponsor on GitHub](https://github.com/sponsors/gpingitoredev)**
- 🐛 **Open an issue** or a pull request with a new component

<br />

## 🇮🇹 In italiano

**Prompto UI** è una libreria di oltre 100 componenti **React + Tailwind CSS v4 gratuiti e open source** (licenza MIT).
Puoi **copiare il codice** nel progetto, **copiare il prompt AI** per farlo ricreare a Claude, Cursor o v0 nel tuo stack, oppure lasciare che il tuo **agente AI li installi via MCP**.

- **Installa un componente:** `npx shadcn@latest add https://gpingitoredev.github.io/prompto-ui/r/button.json`
- **Collega il tuo agente:** segui la sezione [Connect your AI agent (MCP)](#-connect-your-ai-agent-mcp): funziona con Claude Code, Codex, Cursor, VS Code e Claude Desktop.
- **Sviluppo:** `npm install` e `npm run dev`, poi apri http://localhost:5173.
- Il sito è in **italiano e inglese** e include campi pensati per l'Italia: codice fiscale, partita IVA, IBAN, telefono, indirizzo.

<br />

<div align="center">

<img src="assets/readme/intro-oss.png" alt="Open source code. Free. Forever." width="100%" />

<br /><br />

**Made with 💜 by [Giuseppe Pingitore](https://github.com/gpingitoredev)**

<sub>
MIT License · Inspired by <a href="https://ui.shadcn.com">shadcn/ui</a> (independent project, not affiliated) ·
Tool logos from <a href="https://simpleicons.org">Simple Icons</a> (CC0) and <a href="https://github.com/lobehub/lobe-icons">LobeHub Icons</a> (MIT); trademarks belong to their owners.
</sub>

</div>
