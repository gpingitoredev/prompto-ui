import { Aperture, Boxes, Cloud, Hexagon, Infinity as InfinityIcon, Layers, Orbit, Triangle, Star } from "lucide-react"
import { Marquee } from "@/components/ui/marquee"

const logos = [
  { icon: Hexagon, name: "Lumina" },
  { icon: Orbit, name: "Orbita" },
  { icon: Triangle, name: "Vertice" },
  { icon: Layers, name: "Stratus" },
  { icon: Aperture, name: "Iride" },
  { icon: Boxes, name: "Modulo" },
  { icon: Cloud, name: "Nimbo" },
  { icon: InfinityIcon, name: "Eterna" },
]

const reviews = [
  { name: "Giulia Bianchi", role: "Product designer, Milano", text: "Finalmente componenti belli già in italiano. Abbiamo rifatto la dashboard in un pomeriggio." },
  { name: "Marco Rossi", role: "Frontend lead, Torino", text: "Copio il file, lo adatto, fine. Nessuna dipendenza nascosta da inseguire." },
  { name: "Sara Conti", role: "Fondatrice, Bologna", text: "I prompt AI sono precisi: il risultato esce coerente al primo colpo." },
  { name: "Luca Ferri", role: "Sviluppatore freelance", text: "Le animazioni sono sobrie e rispettano la riduzione del movimento. Raro." },
  { name: "Elena Greco", role: "UX writer, Roma", text: "Testi curati, stati di errore chiari. Si vede la mano di un designer." },
  { name: "Paolo Marino", role: "CTO, Napoli", text: "Abbiamo sostituito tre librerie con una manciata di file. Bundle più leggero." },
]

function Review({ name, role, text }: (typeof reviews)[number]) {
  return (
    <figure className="w-72 rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="flex gap-0.5 text-brand" aria-label="5 stelle su 5">
        {Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-3.5 fill-current" aria-hidden="true" />)}
      </div>
      <blockquote className="mt-3 text-sm leading-relaxed text-foreground/90">“{text}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-2.5 border-t pt-3.5">
        <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-brand/10 text-[11px] font-semibold text-brand ring-1 ring-inset ring-brand/20">
          {name.split(" ").map((p) => p[0]).join("")}
        </span>
        <span className="flex flex-col">
          <span className="text-xs font-semibold">{name}</span>
          <span className="text-xs text-muted-foreground">{role}</span>
        </span>
      </figcaption>
    </figure>
  )
}

export default function MarqueeDemo() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-12">
      <section className="flex flex-col gap-5">
        <p className="text-center text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Scelto da oltre <span className="text-foreground tabular-nums">2.000</span> team in Italia
        </p>
        <Marquee duration={28} gap="3.5rem">
          {logos.map(({ icon: Icon, name }) => (
            <span key={name} className="flex items-center gap-2 text-muted-foreground/80 transition-colors duration-200 hover:text-foreground">
              <Icon className="size-5" strokeWidth={2.25} />
              <span className="font-display text-lg font-semibold tracking-[-0.02em]">{name}</span>
            </span>
          ))}
        </Marquee>
      </section>

      <section className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="flex min-w-0 flex-col gap-4">
          <Marquee duration={45} gap="1rem" className="py-4">
            {reviews.slice(0, 3).map((r) => <Review key={r.name} {...r} />)}
          </Marquee>
          <Marquee duration={45} gap="1rem" reverse className="-mt-8 py-4">
            {reviews.slice(3).map((r) => <Review key={r.name} {...r} />)}
          </Marquee>
        </div>
        <Marquee vertical duration={35} gap="1rem" className="hidden h-[26rem] px-4 md:flex">
          {reviews.slice(1, 4).map((r) => <Review key={r.name} {...r} />)}
        </Marquee>
      </section>
    </div>
  )
}
