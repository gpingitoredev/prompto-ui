import { Artifact, type ArtifactVersion } from "@/components/ui/artifact"

const page = (accent: string, title: string, extra = "") => `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8" />
<style>
  body { margin: 0; font-family: system-ui, sans-serif; color: #1c1a24; background: #faf9fd; }
  header { padding: 56px 32px; background: linear-gradient(135deg, ${accent}, #2a2140); color: white; }
  h1 { margin: 0 0 8px; font-size: 34px; letter-spacing: -0.02em; }
  p { margin: 0; opacity: 0.85; }
  main { padding: 24px 32px; display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }
  .card { background: white; border-radius: 14px; padding: 16px; box-shadow: 0 0 0 1px #eceaf2; }
</style>
</head>
<body>
  <header><h1>${title}</h1><p>Caffè di specialità tostato a Torino dal 1962.</p></header>
  <main>
    <div class="card"><strong>Miscela Aurora</strong><br />Note di cacao e nocciola</div>
    <div class="card"><strong>Etiopia Sidamo</strong><br />Floreale, agrumato</div>${extra}
  </main>
</body>
</html>`

const webVersions: ArtifactVersion[] = [
  { content: page("#3b3355", "Torrefazione Lanza"), note: "Prima bozza" },
  { content: page("#7b61ff", "Torrefazione Lanza"), note: "Colore di marca" },
  {
    content: page("#7b61ff", "Il caffè, come una volta", `\n    <div class="card"><strong>Abbonamento</strong><br />Consegna ogni 2 settimane</div>`),
    note: "Nuovo titolo e abbonamento",
  },
]

const sales = (values: number[]) => JSON.stringify(["Gen", "Feb", "Mar", "Apr", "Mag", "Giu"].map((mese, i) => ({ mese, vendite: values[i] })), null, 2)

const chartVersions: ArtifactVersion[] = [
  { content: sales([42, 51, 48, 63, 70, 66]), note: "Dati grezzi" },
  { content: sales([42, 51, 48, 63, 70, 81]), note: "Giugno aggiornato" },
]

function BarChart({ json }: { json: string }) {
  const data = JSON.parse(json) as { mese: string; vendite: number }[]
  const max = Math.max(...data.map((d) => d.vendite))
  return (
    <figure className="flex flex-1 flex-col gap-4">
      <figcaption className="font-display text-sm font-semibold tracking-[-0.02em]">Vendite mensili (migliaia di €)</figcaption>
      <div className="flex min-h-56 flex-1 items-end gap-3" role="list">
        {data.map((d) => (
          <div key={d.mese} role="listitem" className="flex flex-1 flex-col items-center gap-2" aria-label={`${d.mese}: ${d.vendite}`}>
            <span className="text-xs font-semibold tabular-nums text-foreground/80">{d.vendite}</span>
            <div
              className="w-full rounded-t-lg bg-[linear-gradient(to_top,var(--chart-3),var(--chart-1))] transition-[height] duration-500 motion-reduce:transition-none"
              style={{ height: `${(d.vendite / max) * 180}px` }}
            />
            <span className="text-xs text-muted-foreground">{d.mese}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}

const hookVersions: ArtifactVersion[] = [
  {
    content: `import { useEffect, useState } from "react"

export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}`,
    note: "Hook generico",
  },
]

export default function ArtifactDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-sm dark:bg-input/30">
        Mi prepari la landing per la torrefazione e un grafico delle vendite del semestre?
      </div>
      <p className="max-w-prose text-sm leading-relaxed text-foreground/85">
        Ecco la landing page: ho preparato tre versioni, puoi confrontarle dal pannello. Accanto trovi il grafico con i dati di giugno aggiornati.
      </p>
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <Artifact
          title="Landing page Torrefazione Lanza"
          type="web"
          language="html"
          versions={webVersions}
          description="Pagina singola con intestazione, schede prodotto e abbonamento."
        />
        <Artifact
          title="Vendite primo semestre"
          type="chart"
          language="json"
          versions={chartVersions}
          renderPreview={(v) => <BarChart json={v.content} />}
          panelProps={{ defaultWidth: 520 }}
        />
        <Artifact
          title="useDebounce"
          type="code"
          language="ts"
          versions={hookVersions}
          description="Ritarda l'aggiornamento di un valore finché l'utente smette di digitare."
          className="md:col-span-2 md:max-w-none"
        />
      </div>
    </div>
  )
}
