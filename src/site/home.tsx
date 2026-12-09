import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { href } from "./router"
import { HomeExamples } from "./home-examples"
import { components, blockList } from "./registry"

export function Home() {
  return (
    <div>
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 pt-16 pb-12 text-center md:pt-24 md:pb-16">
        <a href={href("blocchi", "dashboard")} className="mb-2 inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm font-medium transition-colors hover:bg-muted/70">
          <span className="size-1.5 rounded-full bg-success" />
          Nuovi blocchi dashboard
          <ArrowRight className="size-3.5" />
        </a>
        <h1 className="text-4xl leading-[1.05] font-semibold tracking-tighter text-balance md:text-6xl lg:text-7xl">
          Le fondamenta del tuo design system
        </h1>
        <p className="max-w-2xl text-base text-balance text-foreground/80 md:text-lg">
          Componenti accessibili e componibili, con impostazioni curate. Copia il codice o copia il prompt AI:
          il tuo progetto, le tue regole. Gratis e open source.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <a href={href("docs", "installazione")}><Button className="rounded-full px-5">Inizia ora</Button></a>
          <a href={href("componenti")}><Button variant="ghost" className="rounded-full px-5">Vedi i componenti</Button></a>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {components.length} componenti · {blockList.length} blocchi · licenza MIT
        </p>
      </section>
      <section className="mx-auto max-w-[1400px] px-4 pb-24 md:px-6">
        <HomeExamples />
      </section>
    </div>
  )
}
