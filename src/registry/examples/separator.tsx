import { Separator } from "@/components/ui/separator"

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-sm">
      <div className="flex flex-col gap-1">
        <h4 className="text-sm leading-none font-medium">Kopia UI</h4>
        <p className="text-sm text-muted-foreground">Componenti open source per React e Tailwind CSS.</p>
      </div>
      <Separator className="my-4" />
      <nav aria-label="Collegamenti" className="flex h-5 items-center gap-4 text-sm">
        <a href="#" className="hover:underline hover:underline-offset-4">Documentazione</a>
        <Separator orientation="vertical" decorative />
        <a href="#" className="hover:underline hover:underline-offset-4">Componenti</a>
        <Separator orientation="vertical" decorative />
        <a href="#" className="hover:underline hover:underline-offset-4">Blocchi</a>
      </nav>
      <div className="mt-8 flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" decorative />
        <span className="uppercase tracking-wider">oppure</span>
        <Separator className="flex-1" decorative />
      </div>
    </div>
  )
}
