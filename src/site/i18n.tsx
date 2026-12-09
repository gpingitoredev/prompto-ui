// @refresh reset
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { Meta } from "./registry"

/* ─────────────────────────────────────────────────────────────
   Multilingua del sito.
   - Inglese di base; italiano se il browser è in italiano.
   - La scelta manuale (selettore EN/IT) viene ricordata in localStorage.
   - API:  const { lang, setLang, t, cat, meta } = useI18n()   ·   const t = useT()
───────────────────────────────────────────────────────────── */

export const LANGS = ["en", "it"] as const
export type Lang = (typeof LANGS)[number]

function detect(): Lang {
  const saved = localStorage.getItem("lang")
  if (saved === "en" || saved === "it") return saved
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const p of prefs) {
    const code = p?.slice(0, 2).toLowerCase()
    if (code === "it") return "it"
    if (code === "en") return "en"
  }
  return "en"
}

const en = {
  langName: "English",
  pageTitle: "Prompto UI — ready-made components, for you and your AI",
  nav: { home: "Home", docs: "Docs", components: "Components", explore: "Explore", ai: "AI", blocks: "Blocks" },
  header: {
    search: "Search documentation…",
    searchShort: "Search…",
    theme: "Toggle theme",
    sponsor: "Sponsor",
    language: "Language",
  },
  footer: {
    tagline: "Ready-made components, for you and your AI. Free and open source under the MIT license.",
    product: "Product",
    resources: "Resources",
    community: "Community",
    intro: "Introduction",
    install: "Installation",
    prompts: "AI prompts",
    license: "MIT License",
    inspired: "Inspired by shadcn/ui · not affiliated",
  },
  home: {
    badgeNew: "New",
    badge: "Explore every component with a live preview",
    h1a: "Crafted components.",
    h1b: "For you and your ",
    h1c: "AI",
    sub: "React and Tailwind components refined down to the last detail, free and open source. Copy the code into your project, or copy the prompt and let your AI rebuild it in your stack.",
    ctaPrimary: "Explore components",
    ctaSecondary: "Install in 2 minutes",
    copyInstall: "Copy the install command",
    statComponents: "components",
    statBlocks: "ready-made blocks",
    statFree: "forever · MIT",
    worksWith: "Works with your stack and your AI agents",
    connects: "Connects with:",
    realEyebrow: "Real components",
    realTitle: "Not a screenshot. Try it.",
    realDesc: "This assistant is built entirely with Prompto UI components. Type, click, rate: every piece is the same code you copy.",
    howEyebrow: "How it works",
    howTitle1: "Three ways to use it.",
    howTitle2: "Pick yours.",
    howDesc: "Prompto UI isn't a closed library you install: it gives you the source code, or the perfect instructions for your AI.",
    ways: [
      { title: "Copy the code", desc: "Every component is a readable .tsx file. Paste it into your project and it's yours: no dependency to keep updated." },
      { title: "Copy the AI prompt", desc: "A precise prompt with structure, variants and accessibility. Your AI rebuilds the component in Vue, Svelte, Flutter or anywhere you like." },
      { title: "Use the CLI", desc: "The registry is compatible with the shadcn CLI: one command and the component lands in your project with its dependencies." },
    ],
    wayPromptA: "Rebuild an accessible Button…",
    wayPromptB: "…in Vue 3 with UnoCSS",
    showEyebrow: "Showcase",
    showTitle: "Ready for your next project.",
    showDesc: "Forms, cards, charts, dashboards: all built with the same components you copy. Light and dark themes included.",
    showCta: "See all previews",
    promptEyebrow: "Built for the AI era",
    promptTitle: "The code is just the start. Copy the prompt.",
    promptDesc: "Every component ships with a carefully written prompt: structure, variants, states, accessibility and theme tokens. Paste it into your assistant and get the same component, in your framework.",
    promptBullets: ["Works with Claude, ChatGPT, Cursor, v0 and Lovable", "Includes WAI-ARIA accessibility requirements", "Respects your theme variables"],
    promptCard: "AI prompt · Button",
    copied: "Copied ✓",
    promptSample: {
      intro: "Create an accessible ",
      variants: "# Variants",
      sizes: "# Sizes",
      a11y: "# Accessibility",
      a11yLine: "visible focus, aria-disabled, hit area ≥ 40px",
      stack: "# Stack",
      yourChoice: " ← your choice",
    },
    ossTitle1: "Free forever.",
    ossTitle2: "Truly open source.",
    ossDesc: "MIT license: use it in personal and commercial projects, at no cost and with no sign-up. If it helps you, a star or a coffee keeps us going.",
    ossStar: "Star on GitHub",
    ossSponsor: "Sponsor the project",
  },
  explore: {
    eyebrow: "Explore",
    title: "Every component, live.",
    desc: "Try every component right here. When you find the right one, copy the code or the AI prompt: it's all free and open source, ready for your project.",
    search: "Search components…",
    all: "All",
    count: (n: number) => `${n} component${n === 1 ? "" : "s"}`,
    empty: (q: string) => `No component found for “${q}”.`,
    soon: "Preview coming soon",
    isNew: "New",
    open: (t: string) => `Open ${t}`,
    code: "Code",
    prompt: "AI prompt",
    copied: "Copied",
    categories: "Categories",
  },
  docs: {
    gettingStarted: "Getting started",
    guides: { intro: "Introduction", explore: "Explore", install: "Installation", theme: "Theme & colors", prompts: "Using AI prompts" },
    prev: (t: string) => `Previous: ${t}`,
    next: (t: string) => `Next: ${t}`,
    copyCode: "Copy code",
    codeCopied: "Copied!",
    copyPrompt: "Copy AI prompt",
    promptCopied: "Prompt copied!",
    tabs: { preview: "Preview", code: "Example code", prompt: "AI prompt" },
    noExample: "No example.",
    promptHint: "Paste this prompt into Claude, ChatGPT, Cursor, v0 or Lovable: the AI recreates the component and adapts it to your stack.",
    installation: "Installation",
    withCli: "With the CLI",
    manually: "Or manually",
    manualA: "Copy the code into ",
    manualB: ". You'll need the ",
    manualC: " helper: see ",
    features: "Features",
    indexTitle: "Components",
    indexDesc: "Every component, ready to copy. Each one has a preview, the code and an AI prompt.",
    notFoundTitle: "Page not found",
    notFoundDesc: "This page doesn't exist (yet).",
    intro: {
      desc: "Prompto UI is not a classic component library. It's how you build your own.",
      p1a: "Traditional libraries are installed as a dependency: handy until you need to change something. Here it works the other way round: we give you the ",
      p1b: "source code",
      p1c: " of every component. You copy it into your project and it becomes yours — edit it, extend it, adapt it.",
      principles: "Principles",
      list: [
        ["Open code", "see exactly how every component is built."],
        ["Composable", "every piece has a simple API, consistent with the others."],
        ["Distribution", "copy and paste, the shadcn-compatible CLI, or an AI prompt."],
        ["Curated design", "quality defaults out of the box, light and dark themes."],
        ["AI-ready", "every component has a prompt to rebuild it in any framework."],
      ],
      threeWays: "Three ways to use it",
      ways: [
        ["Copy the code", "Paste the .tsx file into your React + Tailwind project."],
        ["Use the CLI", "One command and the component is in your project, with its dependencies."],
        ["Copy the prompt", "Paste it into your AI assistant and get it in your stack."],
      ],
      ctaInstall: "Installation",
      ctaBrowse: "Browse components",
    },
    install: {
      desc: "Set up your project to use the components. It only takes a few minutes.",
      s1: "1. Create a project with Tailwind CSS v4",
      s1p: "Works with Vite, Next.js, Remix, Astro or any React project. For example with Vite:",
      s2: "2. Initialise with the CLI (recommended)",
      s2p: "The shadcn CLI sets up aliases, Tailwind and the cn() helper. Our registry is compatible:",
      s3: "3. Or manually",
      s3a: "Install the dependencies:",
      s3b: "Add the utility function:",
      s3c: "Set up the @/ alias pointing to your src folder and copy the theme variables (see ",
      s3d: ").",
    },
    theme: {
      desc: "Simple CSS variables: change one value and the whole site follows. Light and dark included.",
      palette: "Palette",
      convention: "Convention",
      conv: "Every color has a background / text pair: --primary and --primary-foreground. Use them as Tailwind classes: bg-primary text-primary-foreground. For the dark theme just add the dark class to <html>.",
      more: "/* …all variables in the repository's src/index.css */",
    },
    prompts: {
      desc: "Every component and block has a ready-made prompt. Here's how to get the most out of it.",
      how: "How it works",
      steps: [
        "Open a component and click Copy AI prompt.",
        "Paste it into Claude, ChatGPT, Cursor, v0 or Lovable.",
        "Add context: “I use Vue 3 + UnoCSS”, “match my green theme”, “add a small variant”.",
      ],
      what: "What's inside",
      whatP: "Description, functional requirements, style conventions, accessibility rules and the complete reference code: the AI has everything it needs to rebuild it faithfully.",
    },
  },
  search: {
    placeholder: "Search components, blocks, pages…",
    empty: "No results.",
    label: "Search",
    groupDocs: "Docs",
    groupComponents: "Components",
    groupBlocks: "Blocks",
  },
  copy: "Copy",
  categories: {
    AI: "AI", Italia: "Italy", Effetti: "Effects", Azioni: "Actions", Form: "Forms", Visualizzazione: "Data display",
    Feedback: "Feedback", Overlay: "Overlay", Navigazione: "Navigation", Layout: "Layout", Dati: "Data",
    Dashboard: "Dashboard", Autenticazione: "Authentication", Marketing: "Marketing", Applicazione: "Application",
  } as Record<string, string>,
}

type Dict = typeof en

const it: Dict = {
  langName: "Italiano",
  pageTitle: "Prompto UI — componenti pronti, per te e per la tua AI",
  nav: { home: "Home", docs: "Documentazione", components: "Componenti", explore: "Esplora", ai: "AI", blocks: "Blocchi" },
  header: {
    search: "Cerca nella documentazione…",
    searchShort: "Cerca…",
    theme: "Cambia tema",
    sponsor: "Sostieni",
    language: "Lingua",
  },
  footer: {
    tagline: "Componenti pronti, per te e per la tua AI. Gratis e open source con licenza MIT.",
    product: "Prodotto",
    resources: "Risorse",
    community: "Community",
    intro: "Introduzione",
    install: "Installazione",
    prompts: "Prompt AI",
    license: "Licenza MIT",
    inspired: "Ispirato da shadcn/ui · non affiliato",
  },
  home: {
    badgeNew: "Nuovo",
    badge: "Esplora tutti i componenti in anteprima",
    h1a: "Componenti curati.",
    h1b: "Per te e la tua ",
    h1c: "AI",
    sub: "Componenti React e Tailwind rifiniti in ogni dettaglio, gratuiti e open source. Copia il codice nel progetto, oppure copia il prompt e lascia che la tua AI li ricrei nel tuo stack.",
    ctaPrimary: "Esplora i componenti",
    ctaSecondary: "Installa in 2 minuti",
    copyInstall: "Copia il comando di installazione",
    statComponents: "componenti",
    statBlocks: "blocchi pronti",
    statFree: "per sempre · MIT",
    worksWith: "Funziona con il tuo stack e i tuoi agenti AI",
    connects: "Si connette con:",
    realEyebrow: "Componenti veri",
    realTitle: "Non è uno screenshot. Provalo.",
    realDesc: "Questo assistente è fatto interamente con i componenti di Prompto UI. Scrivi, clicca, vota: ogni pezzo è lo stesso codice che copi.",
    howEyebrow: "Come funziona",
    howTitle1: "Tre modi per usarlo.",
    howTitle2: "Scegli il tuo.",
    howDesc: "Prompto UI non si installa come una libreria chiusa: ti dà il sorgente, oppure le istruzioni perfette per la tua AI.",
    ways: [
      { title: "Copia il codice", desc: "Ogni componente è un file .tsx leggibile. Lo incolli nel progetto e diventa tuo: niente dipendenze da aggiornare." },
      { title: "Copia il prompt AI", desc: "Un prompt preciso con struttura, varianti e accessibilità. L'AI rigenera il componente in Vue, Svelte, Flutter o dove vuoi." },
      { title: "Usa la CLI", desc: "Il registry è compatibile con la CLI di shadcn: un comando e il componente è nel progetto, con le sue dipendenze." },
    ],
    wayPromptA: "Ricrea un Button accessibile…",
    wayPromptB: "…in Vue 3 con UnoCSS",
    showEyebrow: "Vetrina",
    showTitle: "Già pronti per il tuo prossimo progetto.",
    showDesc: "Form, card, grafici, dashboard: tutto costruito con gli stessi componenti che copi. Tema chiaro e scuro inclusi.",
    showCta: "Vedi tutte le anteprime",
    promptEyebrow: "Pensato per l'era dell'AI",
    promptTitle: "Il codice è solo l'inizio. Copia il prompt.",
    promptDesc: "Ogni componente arriva con un prompt scritto con cura: descrive struttura, varianti, stati, accessibilità e token del tema. Incollalo nel tuo assistente e ottieni lo stesso componente, nel tuo framework.",
    promptBullets: ["Funziona con Claude, ChatGPT, Cursor, v0 e Lovable", "Include requisiti di accessibilità WAI-ARIA", "Rispetta le variabili del tuo tema"],
    promptCard: "Prompt AI · Button",
    copied: "Copiato ✓",
    promptSample: {
      intro: "Crea un componente accessibile ",
      variants: "# Varianti",
      sizes: "# Dimensioni",
      a11y: "# Accessibilità",
      a11yLine: "focus visibile, aria-disabled, area cliccabile ≥ 40px",
      stack: "# Stack",
      yourChoice: " ← lo scegli tu",
    },
    ossTitle1: "Gratis per sempre.",
    ossTitle2: "Open source davvero.",
    ossDesc: "Licenza MIT: usalo in progetti personali e commerciali, senza costi e senza registrazione. Se ti è utile, una stella o un caffè ci aiutano a continuare.",
    ossStar: "Metti una stella su GitHub",
    ossSponsor: "Sostieni il progetto",
  },
  explore: {
    eyebrow: "Esplora",
    title: "Tutti i componenti, dal vivo.",
    desc: "Prova ogni componente direttamente qui. Quando trovi quello giusto, copia il codice o il prompt AI: è tutto gratis e open source, pronto per il tuo progetto.",
    search: "Cerca un componente…",
    all: "Tutti",
    count: (n: number) => `${n} component${n === 1 ? "e" : "i"}`,
    empty: (q: string) => `Nessun componente trovato per «${q}».`,
    soon: "Anteprima in arrivo",
    isNew: "Nuovo",
    open: (t: string) => `Apri ${t}`,
    code: "Codice",
    prompt: "Prompt AI",
    copied: "Copiato",
    categories: "Categorie",
  },
  docs: {
    gettingStarted: "Inizia",
    guides: { intro: "Introduzione", explore: "Esplora", install: "Installazione", theme: "Tema e colori", prompts: "Usare i prompt AI" },
    prev: (t: string) => `Precedente: ${t}`,
    next: (t: string) => `Successivo: ${t}`,
    copyCode: "Copia codice",
    codeCopied: "Copiato!",
    copyPrompt: "Copia prompt AI",
    promptCopied: "Prompt copiato!",
    tabs: { preview: "Anteprima", code: "Codice esempio", prompt: "Prompt AI" },
    noExample: "Nessun esempio.",
    promptHint: "Incolla questo prompt in Claude, ChatGPT, Cursor, v0 o Lovable: l'AI ricrea il componente adattandolo al tuo stack.",
    installation: "Installazione",
    withCli: "Con la CLI",
    manually: "Oppure manualmente",
    manualA: "Copia il codice in ",
    manualB: ". Serve la funzione ",
    manualC: ": vedi ",
    features: "Caratteristiche",
    indexTitle: "Componenti",
    indexDesc: "Tutti i componenti, pronti da copiare. Ognuno ha anteprima, codice e prompt AI.",
    notFoundTitle: "Pagina non trovata",
    notFoundDesc: "Questa pagina non esiste (ancora).",
    intro: {
      desc: "Prompto UI non è una libreria di componenti classica. È il modo in cui costruisci la tua.",
      p1a: "Le librerie tradizionali si installano come dipendenza: comodo finché non devi cambiare qualcosa. Qui funziona al contrario: ti diamo il ",
      p1b: "codice sorgente",
      p1c: " di ogni componente. Lo copi nel progetto e diventa tuo — lo modifichi, lo estendi, lo adatti.",
      principles: "I principi",
      list: [
        ["Codice aperto", "vedi esattamente come è fatto ogni componente."],
        ["Componibile", "ogni pezzo ha un'API semplice e coerente con gli altri."],
        ["Distribuzione", "copia-incolla, CLI compatibile con shadcn, oppure prompt AI."],
        ["Design curato", "impostazioni di qualità già pronte, tema chiaro e scuro."],
        ["Pronto per l'AI", "ogni componente ha un prompt per rigenerarlo in qualsiasi framework."],
      ],
      threeWays: "Tre modi per usarlo",
      ways: [
        ["Copia il codice", "Incolli il file .tsx nel tuo progetto React + Tailwind."],
        ["Usa la CLI", "Un comando e il componente è nel progetto, con le dipendenze."],
        ["Copia il prompt", "Lo incolli nel tuo assistente AI e lo ottieni nel tuo stack."],
      ],
      ctaInstall: "Installazione",
      ctaBrowse: "Sfoglia i componenti",
    },
    install: {
      desc: "Configura il progetto per usare i componenti. Bastano pochi minuti.",
      s1: "1. Crea un progetto con Tailwind CSS v4",
      s1p: "Funziona con Vite, Next.js, Remix, Astro o qualsiasi progetto React. Ad esempio con Vite:",
      s2: "2. Inizializza con la CLI (consigliato)",
      s2p: "La CLI di shadcn configura alias, Tailwind e la funzione cn(). Il nostro registry è compatibile:",
      s3: "3. Oppure manualmente",
      s3a: "Installa le dipendenze:",
      s3b: "Aggiungi la funzione di utilità:",
      s3c: "Configura l'alias @/ verso la cartella src e copia le variabili del tema (vedi ",
      s3d: ").",
    },
    theme: {
      desc: "Variabili CSS semplici: cambi un valore e cambia tutto il sito. Chiaro e scuro inclusi.",
      palette: "Palette",
      convention: "Convenzione",
      conv: "Ogni colore ha una coppia sfondo / testo: --primary e --primary-foreground. Usali come classi Tailwind: bg-primary text-primary-foreground. Per il tema scuro basta la classe dark su <html>.",
      more: "/* …tutte le variabili nel file src/index.css del repository */",
    },
    prompts: {
      desc: "Ogni componente e blocco ha un prompt pronto. Ecco come ottenere il massimo.",
      how: "Come funziona",
      steps: [
        "Apri un componente e clicca Copia prompt AI.",
        "Incollalo in Claude, ChatGPT, Cursor, v0 o Lovable.",
        "Aggiungi il contesto: «uso Vue 3 + UnoCSS», «adattalo al mio tema verde», «aggiungi una variante small».",
      ],
      what: "Cosa contiene",
      whatP: "Descrizione, requisiti funzionali, convenzioni di stile, regole di accessibilità e il codice di riferimento completo: l'AI ha tutto per rifarlo fedelmente.",
    },
  },
  search: {
    placeholder: "Cerca componenti, blocchi, pagine…",
    empty: "Nessun risultato.",
    label: "Cerca",
    groupDocs: "Documentazione",
    groupComponents: "Componenti",
    groupBlocks: "Blocchi",
  },
  copy: "Copia",
  categories: {} as Record<string, string>,
}

const DICTS: Record<Lang, Dict> = { en, it }

/** Testi di un componente/blocco nella lingua scelta. Legge il campo opzionale `en` del meta, con ripiego sull'italiano. */
type MetaI18n = Meta & { en?: { title?: string; description?: string; spec?: string[] } }
export function localizeMeta(m: Meta, lang: Lang) {
  const x = (m as MetaI18n).en
  if (lang === "en" && x) return { title: x.title ?? m.title, description: x.description ?? m.description, spec: x.spec ?? m.spec }
  return { title: m.title, description: m.description, spec: m.spec }
}

type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  t: Dict
  /** Nome della categoria tradotto (le chiavi nei meta restano in italiano). */
  cat: (c: string) => string
  meta: (m: Meta) => { title: string; description: string; spec: string[] }
}

const I18nContext = createContext<Ctx | null>(null)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detect)
  const setLang = useCallback((l: Lang) => {
    localStorage.setItem("lang", l)
    setLangState(l)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = DICTS[lang].pageTitle
  }, [lang])
  const value = useMemo<Ctx>(() => {
    const t = DICTS[lang]
    return {
      lang,
      setLang,
      t,
      cat: (c) => t.categories[c] ?? c,
      meta: (m) => localizeMeta(m, lang),
    }
  }, [lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n() va usato dentro <I18nProvider>")
  return ctx
}

export const useT = () => useI18n().t
