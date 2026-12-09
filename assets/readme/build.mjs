// Genera le immagini del README (banner di codice e screenshot in cornice) con Chrome headless.
//   node assets/readme/build.mjs
// Richiede Google Chrome. Gli screenshot grezzi (home-light.png, …) si rifanno dal sito in locale.
import { execFileSync } from "node:child_process"
import { mkdtempSync, writeFileSync, rmSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const HERE = fileURLToPath(new URL(".", import.meta.url))
const ROOT = resolve(HERE, "../..")
const OUT = join(HERE, "banners")
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const font = (pkg, file) => `file://${join(ROOT, "node_modules/@fontsource-variable", pkg, "files", file)}`

const MARK = `<svg viewBox="12 12 80 76" width="22" height="21"><path d="M14 14H34L64 50H44Z" fill="#fff"/><path d="M44 50H64L34 86H14Z" fill="#fff" fill-opacity=".45"/><rect x="68" y="70.6" width="22" height="15.4" rx="2.5" fill="#7B61FF"/></svg>`

const BASE_CSS = `
@font-face { font-family: Display; src: url(${font("montserrat", "montserrat-latin-wght-normal.woff2")}); font-weight: 100 900; }
@font-face { font-family: Sans; src: url(${font("plus-jakarta-sans", "plus-jakarta-sans-latin-wght-normal.woff2")}); font-weight: 200 800; }
@font-face { font-family: Mono; src: url(${font("geist-mono", "geist-mono-latin-wght-normal.woff2")}); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; padding: 0 }
html, body { width: var(--w); height: var(--h); overflow: hidden }
body { font-family: Sans; -webkit-font-smoothing: antialiased; position: relative }
body.dark { background: #07070B; color: #fff }
body.light { background: #FBFAFF; color: #14121F }
.glow-tr, .glow-bl { position: absolute; border-radius: 50%; pointer-events: none }
.dark .glow-tr { width: 1300px; height: 1300px; right: -520px; top: -700px; background: radial-gradient(circle, rgb(123 97 255 / .62), rgb(123 97 255 / .14) 42%, transparent 70%) }
.dark .glow-bl { width: 900px; height: 900px; left: -420px; bottom: -520px; background: radial-gradient(circle, rgb(123 97 255 / .3), transparent 68%) }
.light .glow-tr { width: 1300px; height: 1300px; right: -520px; top: -700px; background: radial-gradient(circle, rgb(123 97 255 / .22), rgb(123 97 255 / .06) 42%, transparent 70%) }
.light .glow-bl { width: 900px; height: 900px; left: -420px; bottom: -520px; background: radial-gradient(circle, rgb(123 97 255 / .1), transparent 68%) }
.grid { position: absolute; inset: 0; background-image: linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px); background-size: 56px 56px; -webkit-mask-image: radial-gradient(ellipse 85% 80% at 50% 40%, #000, transparent 85%) }
.dark { --line: rgb(255 255 255 / .045) } .light { --line: rgb(20 18 40 / .055) }
.win { position: relative; border-radius: 18px; overflow: hidden }
.dark .win { background: rgb(12 12 18 / .82); box-shadow: 0 0 0 1px rgb(255 255 255 / .1), 0 40px 120px -30px rgb(0 0 0 / .9), 0 0 120px -40px rgb(123 97 255 / .6); backdrop-filter: blur(20px) }
.light .win { background: #fff; box-shadow: 0 0 0 1px rgb(20 18 40 / .08), 0 40px 100px -40px rgb(60 30 160 / .35) }
.bar { height: 46px; display: flex; align-items: center; gap: 8px; padding: 0 18px; font-family: Mono; font-size: 13px }
.dark .bar { border-bottom: 1px solid rgb(255 255 255 / .08); color: rgb(255 255 255 / .5) }
.light .bar { border-bottom: 1px solid rgb(20 18 40 / .08); color: rgb(20 18 40 / .5); background: #F7F6FB }
.dot { width: 12px; height: 12px; border-radius: 50% } .dark .dot { background: rgb(255 255 255 / .18) } .light .dot { background: rgb(20 18 40 / .14) }
.bar .title { margin-left: 10px }
`

/* ───────────── banner di codice: testo a sinistra, finestra a destra ───────────── */

const CODE_CSS = `
.wrap { position: absolute; inset: 0; display: grid; grid-template-columns: 560px 1fr; gap: 64px; align-items: center; padding: 0 84px }
.eyebrow { display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 600; letter-spacing: .24em; color: #A594FF; text-transform: uppercase }
.eyebrow .n { font-family: Display; font-weight: 500; letter-spacing: 0; color: #fff; background: #7B61FF; border-radius: 99px; width: 30px; height: 30px; display: grid; place-items: center; font-size: 14px }
h1 { margin-top: 26px; font-family: Display; font-weight: 500; font-size: 60px; line-height: 1.04; letter-spacing: -.035em; background: linear-gradient(180deg, #fff, #C9C9D2); -webkit-background-clip: text; color: transparent }
h1 em { font-style: normal; background: linear-gradient(90deg, #9C87FF, #7B61FF 60%, #B9ACFF); -webkit-background-clip: text; color: transparent }
p.sub { margin-top: 22px; font-size: 21px; line-height: 1.55; color: rgb(255 255 255 / .62) }
.chips { margin-top: 30px; display: flex; gap: 10px; flex-wrap: wrap }
.chip { font-size: 14px; font-weight: 500; color: rgb(255 255 255 / .8); padding: 8px 14px; border-radius: 99px; background: rgb(255 255 255 / .06); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .1) }
pre { font-family: Mono; font-size: 19px; line-height: 1.85; padding: 26px 30px 30px; color: rgb(255 255 255 / .82); white-space: pre }
.k { color: #A594FF } .s { color: #9EE6B8 } .c { color: rgb(255 255 255 / .38) } .w { color: #fff } .ok { color: #4ADE80 } .y { color: #FFD580 }
.pr { color: #7B61FF } .hl { background: rgb(123 97 255 / .16); border-radius: 6px; padding: 2px 6px; margin: 0 -6px }
.badge { position: absolute; right: 20px; top: 9px; font-family: Sans; font-size: 13px; font-weight: 600; color: #fff; background: #7B61FF; border-radius: 99px; padding: 5px 12px; box-shadow: 0 8px 24px -6px #7B61FF }
.cursor { display: inline-block; width: 10px; height: 21px; background: #7B61FF; vertical-align: -4px; border-radius: 2px }
`

const code = ({ n, eyebrow, title, sub, chips, winTitle, body, badge }) => `
<div class="glow-tr"></div><div class="glow-bl"></div><div class="grid"></div>
<div class="wrap">
  <div>
    <p class="eyebrow"><span class="n">${n}</span>${eyebrow}</p>
    <h1>${title}</h1>
    <p class="sub">${sub}</p>
    <div class="chips">${chips.map((c) => `<span class="chip">${c}</span>`).join("")}</div>
  </div>
  <div class="win">
    <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="title">${winTitle}</span>${badge ? `<span class="badge">${badge}</span>` : ""}</div>
    <pre>${body}</pre>
  </div>
</div>`

const BANNERS = [
  {
    file: "quick-start.png",
    html: code({
      n: "1",
      eyebrow: "Quick start",
      title: "One command.<br/><em>It's in your project.</em>",
      sub: "Works with the shadcn CLI in any React + Tailwind CSS v4 app: Vite, Next.js, Remix, Astro.",
      chips: ["No lock-in", "Source is yours", "MIT"],
      winTitle: "zsh — my-app",
      body: `<span class="pr">❯</span> <span class="w">npx shadcn@latest add</span> <span class="k">@prompto/button</span>
<span class="ok">✔</span> Checking registry.
<span class="ok">✔</span> Installing dependencies <span class="c">clsx, tailwind-merge</span>
<span class="ok">✔</span> Created 1 file:
  <span class="c">-</span> <span class="w">components/ui/button.tsx</span>

<span class="k">Done.</span> Prompto Button is ready. <span class="cursor"></span>`,
    }),
  },
  {
    file: "namespace.png",
    html: code({
      n: "2",
      eyebrow: "Short names",
      title: "Register once.<br/><em>Use @prompto everywhere.</em>",
      sub: "Add the Prompto registry to components.json and install any component or full screen by name.",
      chips: ["101 components", "16 blocks", "28 AI"],
      winTitle: "components.json",
      body: `{
  <span class="c">"$schema": "https://ui.shadcn.com/schema.json",</span>
  <span class="c">…</span>
  <span class="hl"><span class="s">"registries"</span>: {</span>
  <span class="hl">  <span class="s">"@prompto"</span>: <span class="y">"https://gpingitoredev.github.io</span></span>
  <span class="hl"><span class="y">     /prompto-ui/r/{name}.json"</span></span>
  <span class="hl">}</span>
}

<span class="pr">❯</span> <span class="w">npx shadcn add</span> <span class="k">@prompto/prompt-input @prompto/prezzi</span>`,
    }),
  },
  {
    file: "mcp.png",
    html: code({
      n: "3",
      eyebrow: "MCP · your agent",
      title: "Your agent now knows<br/><em>100+ components.</em>",
      sub: "Claude Code, Codex, Cursor and VS Code search, read and install Prompto UI straight from the chat.",
      chips: ["search", "read source", "AI prompt", "install"],
      winTitle: "agent — my-app",
      badge: "prompto-ui MCP",
      body: `<span class="w">› Add a pricing section with a yearly toggle</span>

<span class="k">●</span> <span class="w">search_components</span><span class="c">("pricing yearly toggle")</span>
  <span class="c">└</span> prezzi <span class="c">(block)</span> · toggle-group · card · badge
<span class="k">●</span> <span class="w">get_install_command</span><span class="c">(["prezzi"])</span>
  <span class="c">└</span> npx shadcn add <span class="k">@prompto/prezzi</span>
<span class="k">●</span> <span class="w">run</span> <span class="c">npx shadcn add @prompto/prezzi</span>
  <span class="c">└</span> <span class="ok">✔</span> components/prezzi.tsx

<span class="ok">✔</span> <span class="w">Pricing section added to app/page.tsx</span>`,
    }),
  },
  {
    file: "ai-prompt.png",
    html: code({
      n: "4",
      eyebrow: "AI prompt",
      title: "Copy the prompt.<br/><em>Get it in any framework.</em>",
      sub: "Every component ships with a precise prompt: structure, variants, accessibility, theme tokens and reference code.",
      chips: ["Claude", "ChatGPT", "Cursor", "v0", "Lovable"],
      winTitle: "AI prompt · Button",
      badge: "Copied ✓",
      body: `<span class="w">Create a reusable UI component: "Button".</span>
<span class="k">Target stack:</span> <span class="w">Vue 3 + UnoCSS</span>

<span class="k">Requirements</span>
<span class="c">-</span> Prop <span class="s">variant</span>: default | secondary | outline | ghost
<span class="c">-</span> Prop <span class="s">size</span>: sm | default | lg | icon
<span class="c">-</span> Focus with a 3px ring, aria-invalid state

<span class="k">Style and conventions</span>
<span class="c">-</span> Theme tokens: bg-primary, text-foreground…
<span class="c">-</span> Accessible: ARIA roles, keyboard navigation

<span class="c">Reference implementation (Prompto UI, MIT) ⌄</span>`,
    }),
  },
]

/* ───────────── screenshot in cornice da browser ───────────── */

const FRAME_CSS = `
.stage { position: absolute; inset: 0; display: grid; place-items: center; padding: 70px 100px }
.win { width: 100% }
.url { margin: 0 auto; display: flex; align-items: center; gap: 8px; font-family: Sans; font-size: 14px; padding: 6px 18px; border-radius: 9px; min-width: 420px; justify-content: center }
.dark .url { background: rgb(255 255 255 / .06); color: rgb(255 255 255 / .6) } .light .url { background: #fff; color: rgb(20 18 40 / .55); box-shadow: inset 0 0 0 1px rgb(20 18 40 / .08) }
.shot { display: block; width: 100% }
`
const LOCK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`

const frame = (img, path) => `
<div class="glow-tr"></div><div class="glow-bl"></div><div class="grid"></div>
<div class="stage"><div class="win">
  <div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span>
    <span class="url">${LOCK} gpingitoredev.github.io/prompto-ui${path}</span><span style="width:60px"></span></div>
  <img class="shot" src="file://${join(HERE, img)}" />
</div></div>`

const FRAMES = [
  { file: "home-light.png", src: "home-light.png", path: "/", theme: "light" },
  { file: "home-dark.png", src: "home-dark.png", path: "/", theme: "dark" },
  { file: "explore.png", src: "explore-light.png", path: "/#/docs/esplora", theme: "light" },
  { file: "ai-kit.png", src: "ai-dark.png", path: "/#/ai", theme: "dark" },
  { file: "component.png", src: "component-light.png", path: "/#/componenti/prompt-input", theme: "light" },
]

/* ───────────── render ───────────── */

function render(file, w, h, theme, css, body) {
  const dir = mkdtempSync(join(tmpdir(), "prompto-readme-"))
  const html = join(dir, "page.html")
  writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>:root{--w:${w}px;--h:${h}px}${BASE_CSS}${css}</style></head><body class="${theme}">${body}</body></html>`)
  const args = [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    `--user-data-dir=${join(dir, "profile")}`, `--window-size=${w},${h}`, "--force-device-scale-factor=2",
    "--virtual-time-budget=3000", `--screenshot=${join(OUT, file)}`, `file://${html}`,
  ]
  // Chrome headless ogni tanto si chiude da solo: riprova fino a 3 volte
  for (let attempt = 1; ; attempt++) {
    try {
      execFileSync(CHROME, args, { stdio: "ignore" })
      break
    } catch (e) {
      if (attempt >= 3) throw e
    }
  }
  rmSync(dir, { recursive: true, force: true })
  console.log("✓", file)
}

if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME} (set CHROME=…)`)
execFileSync("mkdir", ["-p", OUT])
for (const b of BANNERS) render(b.file, 1600, 720, "dark", CODE_CSS, b.html)
// 1400px di screenshot 16:10 + barra + margini
for (const f of FRAMES) render(f.file, 1600, 1060, f.theme, FRAME_CSS, frame(f.src, f.path))
