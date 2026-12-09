import { useEffect, useState } from "react"
import { Play, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"

const hook = `import { useEffect, useState } from "react"

// Ritarda l'aggiornamento di un valore finché l'utente smette di digitare
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debounced
}

/* Esempio d'uso */
export function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {
  const [query, setQuery] = useState("")
  const debounced = useDebounce(query, 400)

  useEffect(() => {
    if (debounced.length > 2) onSearch(debounced)
  }, [debounced, onSearch])

  return <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cerca…" />
}`

const python = `from dataclasses import dataclass

@dataclass
class Fattura:
    numero: str
    imponibile: float
    aliquota: float = 0.22

    def totale(self) -> float:
        """Calcola il totale IVA inclusa."""
        return round(self.imponibile * (1 + self.aliquota), 2)

print(Fattura("2026/014", 1250.0).totale())  # 1525.0`

const bash = `# Installa le dipendenze e avvia il server di sviluppo
npm install --save-dev vite @vitejs/plugin-react
export PORT=5173
npm run dev -- --host "$HOST" && echo "Pronto su :$PORT"`

export default function CodeBlockDemo() {
  const [streamed, setStreamed] = useState("")
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running) return
    setStreamed("")
    let i = 0
    const id = window.setInterval(() => {
      i += 3 + Math.floor(Math.random() * 6)
      setStreamed(python.slice(0, i))
      if (i >= python.length) {
        window.clearInterval(id)
        setRunning(false)
      }
    }, 40)
    return () => window.clearInterval(id)
  }, [running])

  return (
    <div className="flex w-full max-w-4xl flex-col gap-5">
      <CodeBlock filename="use-debounce.tsx" code={hook} highlightLines="4,8-9" collapseAfter={12} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="grid gap-2.5">
          <CodeBlock filename="fattura.py" code={streamed} streaming={running} className="min-h-[296px]" />
          <Button variant="outline" size="sm" className="w-fit" onClick={() => setRunning(true)} disabled={running}>
            {running ? <Play /> : <RotateCcw />}
            Riproduci lo streaming
          </Button>
        </div>
        <CodeBlock language="bash" code={bash} defaultWrap showLineNumbers={false} />
      </div>
    </div>
  )
}
