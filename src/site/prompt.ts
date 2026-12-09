import type { Meta } from "./registry"

export function buildPrompt(m: Meta, code: string) {
  const kind = m.type === "block" ? "una schermata completa (blocco)" : "un componente UI riutilizzabile"
  return `Crea ${kind}: "${m.title}".

Descrizione: ${m.description}

Requisiti:
${m.spec.map((s) => `- ${s}`).join("\n")}

Stile e convenzioni:
- React + TypeScript + Tailwind CSS v4. Se il mio progetto usa un altro framework (Vue, Svelte, Angular, React Native, Flutter…), adattalo mantenendo API, comportamento e aspetto.
- Usa i token del tema come classi: bg-background, text-foreground, bg-card, bg-primary, text-primary-foreground, bg-muted, text-muted-foreground, bg-accent, border-border, border-input, ring-ring, bg-destructive.
- Estetica: pulita e minimale, bordi sottili, angoli arrotondati (rounded-md / rounded-xl), ombre leggere (shadow-xs), focus visibile con ring di 3px.
- Unisci le classi con cn() (clsx + tailwind-merge) e accetta sempre className per le personalizzazioni.
- Accessibile: ruoli ARIA corretti, navigazione da tastiera, focus visibile. Testi dell'interfaccia in italiano.${m.dependencies?.length ? `\n- Dipendenze consentite: ${m.dependencies.join(", ")}.` : ""}

Implementazione di riferimento (Kopia UI, licenza MIT):
\`\`\`tsx
${code.trim()}
\`\`\``
}
