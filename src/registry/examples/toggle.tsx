import { Bell, Bold, Bookmark, Code, Italic, Star, Strikethrough, Underline } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

export default function ToggleDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-7">
      <div
        role="toolbar"
        aria-label="Formattazione"
        className="flex items-center gap-1 rounded-xl bg-card p-1 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
      >
        <Toggle size="sm" aria-label="Grassetto" defaultPressed><Bold /></Toggle>
        <Toggle size="sm" aria-label="Corsivo"><Italic /></Toggle>
        <Toggle size="sm" aria-label="Sottolineato" defaultPressed><Underline /></Toggle>
        <Toggle size="sm" aria-label="Barrato"><Strikethrough /></Toggle>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <Toggle size="sm" aria-label="Codice" disabled><Code /></Toggle>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Toggle
          variant="outline"
          className="data-[state=on]:text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))] data-[state=on]:bg-warning/12 data-[state=on]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--warning)_40%,transparent)] data-[state=on]:[&_svg]:fill-warning data-[state=on]:[&_svg]:stroke-warning"
        >
          <Star /> Preferito
        </Toggle>
        <Toggle variant="outline" defaultPressed className="data-[state=on]:[&_svg]:fill-current">
          <Bookmark /> Salvato
        </Toggle>
        <Toggle variant="outline" defaultPressed className="data-[state=on]:[&_svg]:fill-current">
          <Bell /> Notifiche
        </Toggle>
      </div>
    </div>
  )
}
