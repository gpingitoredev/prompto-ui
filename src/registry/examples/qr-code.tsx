import { useState } from "react"
import { Wifi } from "lucide-react"
import { Input } from "@/components/ui/input"
import { QrCode, type QrErrorLevel, type QrModuleStyle } from "@/components/ui/qr-code"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

// Logo come data URL: viene incluso anche nei file SVG e PNG scaricati
const logo =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#7B61FF"/><path d="M24 46V18h10.5a9 9 0 0 1 0 18H24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  )

const LEVELS: { value: QrErrorLevel; hint: string }[] = [
  { value: "L", hint: "7%" },
  { value: "M", hint: "15%" },
  { value: "Q", hint: "25%" },
  { value: "H", hint: "30%" },
]
const STYLES: { value: QrModuleStyle; label: string }[] = [
  { value: "rounded", label: "Morbido" },
  { value: "dots", label: "Puntini" },
  { value: "square", label: "Classico" },
]

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; hint?: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-[13px] font-medium">{label}</span>
      <div role="radiogroup" aria-label={label} className="inline-flex w-fit rounded-[10px] bg-muted/60 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] px-2.5 text-xs font-semibold outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25",
              value === o.value ? "bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/60" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.label}
            {o.hint && <span className="font-mono text-[10px] font-medium text-muted-foreground">{o.hint}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function QrCodeDemo() {
  const [value, setValue] = useState("https://www.trattoriadamario.it/menu")
  const [level, setLevel] = useState<QrErrorLevel>("H")
  const [style, setStyle] = useState<QrModuleStyle>("rounded")
  const [withLogo, setWithLogo] = useState(true)

  return (
    <div className="grid w-full max-w-4xl gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      <QrCode
        value={value || " "}
        level={level}
        moduleStyle={style}
        logo={withLogo ? logo : undefined}
        eyeColor="#6a4ff0"
        size={232}
        download
        filename="menu-trattoria"
        className="justify-self-center"
      />

      <div className="grid gap-5">
        <div className="grid gap-1">
          <h3 className="font-display text-[17px] leading-tight font-semibold tracking-[-0.02em]">Menu digitale al tavolo</h3>
          <p className="text-[13px] text-muted-foreground">Il codice si rigenera mentre scrivi: versione e maschera vengono scelte automaticamente.</p>
        </div>
        <label className="grid gap-1.5">
          <span className="text-[13px] font-medium">Contenuto</span>
          <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://…" />
        </label>
        <div className="flex flex-wrap gap-5">
          <Segmented label="Correzione d'errore" value={level} onChange={setLevel} options={LEVELS.map((l) => ({ ...l, label: l.value }))} />
          <Segmented label="Stile dei moduli" value={style} onChange={setStyle} options={STYLES} />
        </div>
        <label className="flex w-fit cursor-pointer items-center gap-3 text-[13px] font-medium">
          <Switch checked={withLogo} onCheckedChange={setWithLogo} />
          Logo al centro
          <span className="font-normal text-muted-foreground">(consigliato il livello H)</span>
        </label>

        <div className="flex items-center gap-4 rounded-2xl bg-muted/40 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
          <QrCode value="WIFI:T:WPA;S:Trattoria Da Mario;P:carbonara2026;;" size={84} quietZone={1} moduleStyle="dots" level="M" />
          <div className="grid gap-0.5 text-sm">
            <span className="flex items-center gap-1.5 font-semibold">
              <Wifi className="size-4 text-brand" /> Wi-Fi ospiti
            </span>
            <span className="text-[13px] text-muted-foreground">Inquadra per connetterti a «Trattoria Da Mario»</span>
          </div>
        </div>
      </div>
    </div>
  )
}
