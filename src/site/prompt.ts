import type { Meta } from "./registry"
import { localizeMeta, type Lang } from "./i18n"

/** Prompt AI per ricreare un componente/blocco, nella lingua del sito (inglese di base). */
export function buildPrompt(m: Meta, code: string, lang: Lang = "en") {
  const { title, description, spec } = localizeMeta(m, lang)
  const deps = m.dependencies?.length ? m.dependencies.join(", ") : ""

  if (lang === "it") {
    const kind = m.type === "block" ? "una schermata completa (blocco)" : "un componente UI riutilizzabile"
    return `Crea ${kind}: "${title}".

Descrizione: ${description}

Requisiti:
${spec.map((s) => `- ${s}`).join("\n")}

Stile e convenzioni:
- React + TypeScript + Tailwind CSS v4. Se il mio progetto usa un altro framework (Vue, Svelte, Angular, React Native, Flutter…), adattalo mantenendo API, comportamento e aspetto.
- Usa i token del tema come classi: bg-background, text-foreground, bg-card, bg-primary, text-primary-foreground, bg-muted, text-muted-foreground, bg-accent, border-border, border-input, ring-ring, bg-destructive.
- Estetica: pulita e minimale, bordi sottili, angoli arrotondati (rounded-md / rounded-xl), ombre leggere (shadow-xs), focus visibile con ring di 3px.
- Unisci le classi con cn() (clsx + tailwind-merge) e accetta sempre className per le personalizzazioni.
- Accessibile: ruoli ARIA corretti, navigazione da tastiera, focus visibile. Testi dell'interfaccia in italiano.${deps ? `\n- Dipendenze consentite: ${deps}.` : ""}

Implementazione di riferimento (Prompto UI, licenza MIT):
\`\`\`tsx
${code.trim()}
\`\`\``
  }

  const kind = m.type === "block" ? "a complete screen (block)" : "a reusable UI component"
  return `Create ${kind}: "${title}".

Description: ${description}

Requirements:
${spec.map((s) => `- ${s}`).join("\n")}

Style and conventions:
- React + TypeScript + Tailwind CSS v4. If my project uses another framework (Vue, Svelte, Angular, React Native, Flutter…), adapt it while keeping the same API, behavior and look.
- Use the theme tokens as classes: bg-background, text-foreground, bg-card, bg-primary, text-primary-foreground, bg-muted, text-muted-foreground, bg-accent, border-border, border-input, ring-ring, bg-destructive.
- Look and feel: clean and minimal, thin borders, rounded corners (rounded-md / rounded-xl), soft shadows (shadow-xs), visible focus with a 3px ring.
- Merge classes with cn() (clsx + tailwind-merge) and always accept className for customization.
- Accessible: correct ARIA roles, keyboard navigation, visible focus. Interface copy in English unless I say otherwise.${deps ? `\n- Allowed dependencies: ${deps}.` : ""}

Reference implementation (Prompto UI, MIT license):
\`\`\`tsx
${code.trim()}
\`\`\``
}
