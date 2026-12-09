import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Terminal, type TerminalLine } from "@/components/ui/terminal"

const script: (TerminalLine & { delay: number })[] = [
  { text: "> prompto-shop@1.4.0 test", stream: "info", delay: 300 },
  { text: "> vitest run --reporter=dot", stream: "info", delay: 120 },
  { text: "", delay: 200 },
  { text: " ✓ src/cart/totals.test.ts (12 test) 48 ms", delay: 500 },
  { text: " ✓ src/cart/shipping.test.ts (6 test) 21 ms", delay: 380 },
  { text: " ✓ src/checkout/address.test.ts (9 test) 63 ms", delay: 420 },
  { text: " ✗ src/checkout/vat.test.ts > applica l'IVA ridotta ai libri", stream: "stderr", delay: 600 },
  { text: "   AssertionError: expected 10.4 to be 10.04", stream: "stderr", delay: 150 },
  { text: "    ❯ src/checkout/vat.test.ts:27:31", stream: "stderr", delay: 100 },
  { text: "", delay: 200 },
  { text: " Test Files  1 failed | 3 passed (4)", delay: 300 },
  { text: "      Tests  1 failed | 27 passed (28)", delay: 80 },
]

export default function TerminalDemo() {
  const [lines, setLines] = useState<TerminalLine[]>([])
  const [exitCode, setExitCode] = useState<number | undefined>(undefined)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [duration, setDuration] = useState<number | undefined>(undefined)
  const [round, setRound] = useState(0)

  useEffect(() => {
    setLines([])
    setExitCode(undefined)
    setDuration(undefined)
    const start = Date.now()
    setStartedAt(start)
    const timers: number[] = []
    let t = 0
    script.forEach((line) => {
      t += line.delay
      timers.push(window.setTimeout(() => setLines((ls) => [...ls, { text: line.text, stream: line.stream }]), t))
    })
    timers.push(
      window.setTimeout(() => {
        setExitCode(1)
        setDuration(Date.now() - start)
      }, t + 400)
    )
    return () => timers.forEach(window.clearTimeout)
  }, [round])

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Terminal command="npm test" cwd="~/prompto-shop" title="zsh" lineNumbers lines={lines} exitCode={exitCode} startedAt={startedAt} duration={duration} />
      <Terminal
        command="git status --short"
        cwd="~/prompto-shop"
        exitCode={0}
        duration={84}
        defaultOpen={false}
        lines={[{ text: " M src/checkout/vat.ts" }, { text: " M src/checkout/vat.test.ts" }, { text: "?? src/checkout/rates.ts" }]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setRound((r) => r + 1)} disabled={exitCode === undefined}>
          <RotateCcw />
          Riesegui i test
        </Button>
        <span className="text-xs text-muted-foreground">Il secondo terminale è compresso: premi la freccia per vedere l'output.</span>
      </div>
    </div>
  )
}
