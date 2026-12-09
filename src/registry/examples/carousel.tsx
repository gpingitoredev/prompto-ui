import { MapPinIcon, StarIcon } from "lucide-react"
import {
  Carousel,
  CarouselAutoplayToggle,
  CarouselContent,
  CarouselCounter,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselThumbnails,
} from "@/components/ui/carousel"

const luoghi = [
  { seed: "amalfi", titolo: "Costiera Amalfitana", luogo: "Campania", testo: "Limoneti a terrazza e borghi sospesi sul mare." },
  { seed: "dolomiti", titolo: "Tre Cime di Lavaredo", luogo: "Veneto", testo: "Il giro ad anello più fotografato delle Alpi." },
  { seed: "matera", titolo: "Sassi di Matera", luogo: "Basilicata", testo: "Case scavate nella roccia, abitate da novemila anni." },
  { seed: "langhe", titolo: "Langhe", luogo: "Piemonte", testo: "Colline di vigneti tra Barolo e Barbaresco." },
  { seed: "sardegna", titolo: "Cala Goloritzé", luogo: "Sardegna", testo: "Una guglia calcarea su acqua turchese." },
]

const esperienze = [
  { titolo: "Corso di pasta fresca", citta: "Bologna", prezzo: "€ 65", voto: 4.9 },
  { titolo: "Tour in barca al tramonto", citta: "Positano", prezzo: "€ 120", voto: 4.8 },
  { titolo: "Degustazione in cantina", citta: "Montalcino", prezzo: "€ 45", voto: 4.9 },
  { titolo: "Laboratorio di vetro", citta: "Murano", prezzo: "€ 80", voto: 4.7 },
  { titolo: "Trekking sul vulcano", citta: "Stromboli", prezzo: "€ 55", voto: 4.8 },
  { titolo: "Mercato e cucina", citta: "Palermo", prezzo: "€ 70", voto: 4.9 },
]

export default function CarouselExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-10">
      <Carousel aria-label="Luoghi in evidenza" autoplay={5000} loop className="grid min-w-0 grid-cols-1 gap-3">
        <div className="relative">
          <CarouselContent>
            {luoghi.map((l) => (
              <CarouselItem key={l.seed}>
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted shadow-[0_0_0_1px_var(--border)]">
                  <img src={`https://picsum.photos/seed/${l.seed}/1200/675`} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
                  <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.65),transparent_55%)]" />
                  <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-5 sm:bottom-5">
                    <p className="flex items-center gap-1 text-xs font-medium text-white/75">
                      <MapPinIcon className="size-3" aria-hidden="true" /> {l.luogo}
                    </p>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl">{l.titolo}</h3>
                    <p className="mt-0.5 hidden text-sm text-white/80 sm:block">{l.testo}</p>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:flex-nowrap">
          <CarouselThumbnails className="min-w-0 flex-1 basis-full sm:basis-0 [&>button]:h-10 [&>button]:w-[3.25rem] sm:[&>button]:h-14 sm:[&>button]:w-20">
            {luoghi.map((l) => (
              <img key={l.seed} src={`https://picsum.photos/seed/${l.seed}/160/112`} alt="" draggable={false} />
            ))}
          </CarouselThumbnails>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <CarouselCounter />
            <CarouselAutoplayToggle />
          </div>
        </div>
      </Carousel>

      <Carousel aria-label="Esperienze consigliate" className="grid min-w-0 grid-cols-1 gap-4">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">Esperienze consigliate</h3>
            <p className="text-sm text-muted-foreground">Trascina, scorri o usa le frecce della tastiera.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <CarouselPrevious className="static translate-y-0 disabled:scale-100 disabled:opacity-40" />
            <CarouselNext className="static translate-y-0 disabled:scale-100 disabled:opacity-40" />
          </div>
        </div>
        <CarouselContent className="-mx-1 -my-1 scroll-px-1 gap-3 px-1 py-1">
          {esperienze.map((e, i) => (
            <CarouselItem key={e.titolo} className="basis-[calc((100%-0.75rem)/2)] sm:basis-[calc((100%-1.5rem)/3)]">
              <article className="overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
                <img src={`https://picsum.photos/seed/esperienza-${i}/480/320`} alt="" draggable={false} className="aspect-[3/2] w-full bg-muted object-cover" />
                <div className="grid gap-1 p-3">
                  <p className="truncate text-sm font-semibold">{e.titolo}</p>
                  <p className="text-xs text-muted-foreground">{e.citta}</p>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="font-semibold tabular-nums">{e.prezzo}</span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                      <StarIcon className="size-3 fill-brand text-brand" aria-hidden="true" />
                      {e.voto.toLocaleString("it-IT")}
                    </span>
                  </div>
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots />
      </Carousel>
    </div>
  )
}
