import { useSyncExternalStore } from "react"
import { Calendar, Folder, Home, Image, Mail, Music, Search, Settings, Trash2 } from "lucide-react"
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock"

const apps = [
  { icon: Home, label: "Home", active: true },
  { icon: Search, label: "Cerca" },
  { icon: Mail, label: "Posta", active: true },
  { icon: Calendar, label: "Calendario" },
  { icon: Image, label: "Foto" },
  { icon: Music, label: "Musica" },
]

// Sugli schermi stretti la dock mostra meno icone, così resta tutta visibile
const narrowQuery = "(max-width: 639px)"
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(narrowQuery)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}
const useNarrow = () => useSyncExternalStore(subscribe, () => window.matchMedia(narrowQuery).matches, () => false)

export default function DockDemo() {
  const narrow = useNarrow()
  const visibleApps = narrow ? apps.filter((a) => ["Home", "Cerca", "Posta", "Foto"].includes(a.label)) : apps
  return (
    <div className="relative isolate flex h-80 w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-muted/40 shadow-[inset_0_0_0_1px_var(--border)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 70% at 70% 0%, color-mix(in oklch, var(--brand) 22%, transparent), transparent 70%), radial-gradient(40% 50% at 10% 100%, color-mix(in oklch, var(--brand) 10%, transparent), transparent 70%)",
        }}
      />
      {/* Barra dei menu finta, solo decorativa */}
      <div aria-hidden="true" className="flex h-7 items-center gap-4 bg-card/50 px-4 text-[11px] font-medium text-foreground/70 backdrop-blur-md">
        <span className="font-display font-semibold text-foreground">Prompto</span>
        <span>File</span>
        <span className="max-sm:hidden">Modifica</span>
        <span className="max-sm:hidden">Vista</span>
        <span className="ml-auto whitespace-nowrap tabular-nums">mer 9 dic · 09:41</span>
      </div>

      {/* Finestra decorativa */}
      <div
        aria-hidden="true"
        className="mx-auto mt-6 w-[70%] rounded-xl bg-card/90 p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_-16px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
      >
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground/12" />
          <span className="size-2.5 rounded-full bg-foreground/12" />
          <span className="size-2.5 rounded-full bg-foreground/12" />
        </div>
        <p className="mt-3 font-display text-sm font-semibold tracking-[-0.02em]">Posta in arrivo</p>
        <div className="mt-2 space-y-1.5">
          <div className="h-2 w-3/4 rounded-full bg-muted" />
          <div className="h-2 w-1/2 rounded-full bg-muted" />
        </div>
      </div>

      <div className="mt-auto flex justify-center pb-5">
        <Dock aria-label="Applicazioni">
          {visibleApps.map(({ icon: Icon, label, active }) => (
            <DockItem key={label} label={label} active={active}>
              <Icon />
            </DockItem>
          ))}
          <DockSeparator />
          {!narrow && (
            <>
              <DockItem label="Documenti" href="#">
                <Folder />
              </DockItem>
              <DockItem label="Impostazioni">
                <Settings />
              </DockItem>
            </>
          )}
          <DockItem label="Cestino">
            <Trash2 />
          </DockItem>
        </Dock>
      </div>
    </div>
  )
}
