import { useState } from "react"
import { Code2, Eye } from "lucide-react"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { cn } from "@/lib/utils"

const iniziale = `<h2>Verbale della riunione di progetto</h2>
<p>Milano, 9 dicembre 2026 · presenti <strong>Giulia</strong>, <strong>Marco</strong> e <strong>Francesca</strong>.</p>
<h3>Decisioni prese</h3>
<ul>
  <li>Il lancio della nuova app è confermato per <strong>lunedì 19 gennaio</strong>.</li>
  <li>La campagna social partirà una settimana prima, con budget <em>da definire</em>.</li>
  <li>Il componente <code>CheckoutForm</code> va rivisto prima del rilascio.</li>
</ul>
<blockquote>«Meglio rilasciare una funzione in meno, ma farla bene.» — Giulia</blockquote>
<p>Tutti i materiali sono nella <a href="https://example.com/cartella-progetto">cartella condivisa del progetto</a>. Seleziona un testo per vedere il menu flottante.</p>`

export default function RichTextEditorDemo() {
  const [html, setHtml] = useState(iniziale)
  const [view, setView] = useState<"anteprima" | "html">("anteprima")

  return (
    <div className="grid w-full max-w-3xl gap-4">
      <RichTextEditor defaultValue={iniziale} onValueChange={setHtml} maxHeight={420} />

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium">Output</span>
          <div role="radiogroup" aria-label="Vista dell'output" className="inline-flex rounded-[9px] bg-muted/60 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
            {(
              [
                ["anteprima", "Anteprima", Eye],
                ["html", "HTML", Code2],
              ] as const
            ).map(([v, label, Icon]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-[11.5px] font-semibold outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25 [&_svg]:size-3.5",
                  view === v ? "bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/60" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon /> {label}
              </button>
            ))}
          </div>
        </div>
        {view === "html" ? (
          <pre className="max-h-56 overflow-auto rounded-xl bg-muted/60 p-4 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
            {html || "—"}
          </pre>
        ) : (
          <RichTextEditor value={html} readOnly toolbar={false} showCount={false} minHeight={0} className="bg-muted/30 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/10" />
        )}
      </div>
    </div>
  )
}
