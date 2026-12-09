import { TextReveal } from "@/components/ui/text-reveal"

export default function TextRevealDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-10">
      <div className="flex flex-col gap-4">
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Manifesto</p>
        <TextReveal
          as="h2"
          text="Progettiamo componenti che si fanno notare per come funzionano, non per quanto si muovono."
          highlight={["funzionano"]}
          className="font-display text-3xl leading-tight font-medium tracking-[-0.03em] text-balance md:text-4xl"
        />
        <TextReveal
          delay={500}
          stagger={18}
          text="Ogni animazione ha un motivo: guidare lo sguardo, confermare un'azione, dare continuità. Il resto è rumore."
          className="max-w-xl text-base text-muted-foreground"
        />
      </div>

      <figure className="rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <TextReveal
          as="blockquote"
          stagger={35}
          text="“Abbiamo tolto tre librerie dal bundle e l'interfaccia è diventata più fluida. I clienti se ne sono accorti subito.”"
          className="font-display text-lg leading-relaxed font-medium tracking-[-0.015em]"
        />
        <figcaption className="mt-4 text-sm text-muted-foreground">Sara Conti — Fondatrice di Aurora Studio</figcaption>
      </figure>
    </div>
  )
}
