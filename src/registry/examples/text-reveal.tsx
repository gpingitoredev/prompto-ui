import { TextReveal } from "@/components/ui/text-reveal"

export default function TextRevealDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-10">
      <div className="flex flex-col gap-4">
        <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-brand uppercase">
          <span aria-hidden="true" className="h-px w-6 bg-brand/50" />
          Manifesto
        </p>
        <TextReveal
          as="h2"
          text="Progettiamo componenti che si fanno notare per come funzionano, non per quanto si muovono."
          highlight={["funzionano"]}
          className="font-display text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-balance md:text-4xl"
        />
        <TextReveal
          delay={500}
          stagger={18}
          text="Ogni animazione ha un motivo: guidare lo sguardo, confermare un'azione, dare continuità. Il resto è rumore."
          className="max-w-xl text-base leading-relaxed text-muted-foreground"
        />
      </div>

      <figure className="relative rounded-2xl bg-card p-7 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <span aria-hidden="true" className="absolute top-3 right-6 font-display text-7xl leading-none font-bold text-brand/12 select-none">”</span>
        <TextReveal
          as="blockquote"
          stagger={35}
          highlight={["fluida."]}
          text="“Abbiamo tolto tre librerie dal bundle e l'interfaccia è diventata più fluida. I clienti se ne sono accorti subito.”"
          className="relative pr-10 font-display text-lg leading-relaxed font-semibold tracking-[-0.015em] sm:pr-12"
        />
        <figcaption className="mt-5 flex items-center gap-3 border-t pt-4 text-sm">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-brand/10 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20">SC</span>
          <span className="flex flex-col">
            <span className="font-semibold">Sara Conti</span>
            <span className="text-muted-foreground">Fondatrice di Aurora Studio</span>
          </span>
        </figcaption>
      </figure>
    </div>
  )
}
