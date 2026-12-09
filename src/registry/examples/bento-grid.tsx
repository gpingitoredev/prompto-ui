import { BellRing, CalendarDays, FileText, Globe, Share2 } from "lucide-react"
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid"
import { DotPattern } from "@/components/ui/dot-pattern"
import { GridPattern } from "@/components/ui/grid-pattern"
import { Marquee } from "@/components/ui/marquee"

const files = [
  { name: "preventivo-aurora.pdf", body: "Preventivo per il restyling del sito e della linea grafica." },
  { name: "brief-campagna.docx", body: "Obiettivi, pubblico e tono di voce della campagna di primavera." },
  { name: "report-q3.xlsx", body: "Ricavi, costi e margini del terzo trimestre per area." },
  { name: "contratto-studio.pdf", body: "Accordo quadro con lo studio legale per il 2027." },
]

const notifications = [
  { title: "Pagamento ricevuto", meta: "Caffè Aurora · 1.240 €", time: "ora" },
  { title: "Nuovo commento", meta: "Giulia su Homepage v3", time: "2 min" },
  { title: "Rilascio completato", meta: "prompto.it · produzione", time: "8 min" },
]

const days = Array.from({ length: 35 }, (_, i) => i - 2)

export default function BentoGridDemo() {
  return (
    <BentoGrid className="max-w-5xl">
      <BentoCard
        className="md:col-span-2"
        icon={FileText}
        name="Archivio documenti"
        description="Tutti i file del team, cercabili e versionati automaticamente."
        href="#"
        cta="Apri l'archivio"
        background={
          <Marquee duration={40} gap="1rem" fade className="absolute top-8 w-full">
            {files.map((f) => (
              <figure key={f.name} className="w-48 rounded-lg bg-card p-3 shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)] dark:bg-input/30">
                <figcaption className="truncate text-xs font-medium">{f.name}</figcaption>
                <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{f.body}</p>
              </figure>
            ))}
          </Marquee>
        }
      />
      <BentoCard
        icon={BellRing}
        name="Notifiche"
        description="Ricevi solo quello che conta, quando conta."
        href="#"
        cta="Gestisci avvisi"
        background={
          <div className="absolute inset-x-5 top-5 flex flex-col gap-2">
            {notifications.map((n, i) => (
              <div
                key={n.title}
                className="flex items-center gap-3 rounded-lg bg-card px-3 py-2 shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)] dark:bg-input/30"
                style={{ opacity: 1 - i * 0.22, transform: `scale(${1 - i * 0.03})` }}
              >
                <span className="size-2 shrink-0 rounded-full bg-brand" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{n.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{n.meta}</p>
                </div>
                <span className="text-[10px] text-muted-foreground">{n.time}</span>
              </div>
            ))}
          </div>
        }
      />
      <BentoCard
        icon={Share2}
        name="Integrazioni"
        description="Collega più di 100 strumenti con un clic."
        href="#"
        cta="Vedi tutte"
        background={<GridPattern fade="top" width={32} height={32} squares={[[1, 1], [3, 2], [5, 0], [6, 3], [2, 4]]} className="[&_svg_rect]:fill-brand/10" />}
      />
      <BentoCard
        icon={CalendarDays}
        name="Calendario condiviso"
        description="Pianifica scadenze e riunioni senza sovrapposizioni."
        href="#"
        cta="Apri il calendario"
        background={
          <div className="absolute top-5 right-5 grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground">
            {["L", "M", "M", "G", "V", "S", "D"].map((d, i) => <span key={i} className="font-medium">{d}</span>)}
            {days.map((d) => (
              <span
                key={d}
                className={
                  d === 12
                    ? "grid size-6 place-items-center rounded-md bg-brand font-medium text-brand-foreground"
                    : d === 18 || d === 23
                      ? "grid size-6 place-items-center rounded-md bg-brand/12 text-brand"
                      : "grid size-6 place-items-center rounded-md"
                }
              >
                {d > 0 && d <= 31 ? d : ""}
              </span>
            ))}
          </div>
        }
      />
      <BentoCard
        icon={Globe}
        name="Ovunque in Europa"
        description="Server a Milano e Francoforte, dati conformi al GDPR."
        href="#"
        background={<DotPattern fade="edges" glow={[[4, 3], [9, 5], [14, 2], [19, 6], [7, 8]]} />}
      />
    </BentoGrid>
  )
}
