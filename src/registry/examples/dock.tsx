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

export default function DockDemo() {
  return (
    <div className="relative flex h-64 w-full max-w-2xl items-end justify-center overflow-hidden rounded-2xl bg-muted/40 pb-6 shadow-[inset_0_0_0_1px_var(--border)]">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 70% at 70% 0%, color-mix(in oklch, var(--brand) 22%, transparent), transparent 70%), radial-gradient(40% 50% at 10% 100%, color-mix(in oklch, var(--brand) 10%, transparent), transparent 70%)",
        }}
      />
      <Dock aria-label="Applicazioni" className="relative">
        {apps.map(({ icon: Icon, label, active }) => (
          <DockItem key={label} label={label} active={active}>
            <Icon />
          </DockItem>
        ))}
        <DockSeparator />
        <DockItem label="Documenti" href="#">
          <Folder />
        </DockItem>
        <DockItem label="Impostazioni">
          <Settings />
        </DockItem>
        <DockItem label="Cestino">
          <Trash2 />
        </DockItem>
      </Dock>
    </div>
  )
}
