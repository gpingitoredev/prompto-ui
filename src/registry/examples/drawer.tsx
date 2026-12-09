import * as React from "react"
import { BikeIcon, CarIcon, CheckIcon, MapPinIcon, SlidersHorizontalIcon, TrainFrontIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Switch } from "@/components/ui/switch"

const fermate = [
  { nome: "Duomo", linea: "M1 · M3", min: 2 },
  { nome: "Cordusio", linea: "M1", min: 4 },
  { nome: "Cairoli Castello", linea: "M1", min: 6 },
  { nome: "Cadorna FN", linea: "M1 · M2", min: 8 },
  { nome: "Conciliazione", linea: "M1", min: 10 },
  { nome: "Pagano", linea: "M1", min: 12 },
  { nome: "Buonarroti", linea: "M1", min: 13 },
  { nome: "Amendola", linea: "M1", min: 15 },
  { nome: "Lotto", linea: "M1 · M5", min: 17 },
]

const mezzi = [
  { id: "metro", label: "Metro", icon: TrainFrontIcon },
  { id: "bici", label: "Bici", icon: BikeIcon },
  { id: "auto", label: "Auto", icon: CarIcon },
] as const

export default function DrawerExample() {
  const [mezzo, setMezzo] = React.useState<(typeof mezzi)[number]["id"]>("metro")
  const [evita, setEvita] = React.useState(true)
  const [snap, setSnap] = React.useState(0)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline">
            <SlidersHorizontalIcon /> Filtri percorso
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Filtri del percorso</DrawerTitle>
            <DrawerDescription>Su mobile è un pannello che chiudi con uno swipe; su desktop diventa una finestra.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="grid gap-4 pb-2">
            <div role="radiogroup" aria-label="Mezzo di trasporto" className="grid grid-cols-3 gap-2">
              {mezzi.map((m) => {
                const selected = mezzo === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMezzo(m.id)}
                    className={
                      "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl py-3 text-[13px] font-medium outline-none transition-[background-color,box-shadow,color] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.98] " +
                      (selected
                        ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,transparent)]"
                        : "bg-muted/55 text-foreground/80 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted/80 dark:bg-input/25")
                    }
                  >
                    <m.icon className="size-5" aria-hidden="true" />
                    {m.label}
                  </button>
                )
              })}
            </div>
            <label className="flex items-center justify-between gap-4 rounded-xl bg-muted/40 px-4 py-3 text-sm dark:bg-input/20">
              <span>
                <span className="block font-medium">Evita le ZTL</span>
                <span className="text-xs text-muted-foreground">Area C attiva fino alle 19:30</span>
              </span>
              <Switch checked={evita} onCheckedChange={setEvita} />
            </label>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="brand" size="lg">
                <CheckIcon /> Applica filtri
              </Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="ghost">Annulla</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Drawer snapPoints={[0.42, 0.88]} activeSnapPoint={snap} onSnapPointChange={setSnap} desktop="drawer">
        <DrawerTrigger asChild>
          <Button variant="brand">
            <MapPinIcon /> Fermate vicine
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <div className="flex items-center justify-between gap-3">
              <DrawerTitle>Linea M1 · direzione Rho</DrawerTitle>
              <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand ring-1 ring-brand/20 ring-inset">
                {snap === 0 ? "Anteprima" : "Espanso"}
              </span>
            </div>
            <DrawerDescription>Trascina la maniglia: due altezze di aggancio, chiusura con uno swipe veloce.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <ol className="relative grid gap-1 pb-4 before:absolute before:top-3 before:bottom-7 before:left-[15px] before:w-0.5 before:rounded-full before:bg-brand/25">
              {fermate.map((f, i) => (
                <li key={f.nome} className="relative flex items-center gap-3 rounded-xl px-1 py-2">
                  <span
                    aria-hidden="true"
                    className={
                      "relative z-10 grid size-[22px] shrink-0 place-items-center rounded-full ml-[5px] " +
                      (i === 0 ? "bg-brand shadow-[0_0_0_4px_color-mix(in_oklch,var(--brand)_20%,transparent)]" : "bg-card shadow-[inset_0_0_0_2px_var(--brand)]")
                    }
                  >
                    {i === 0 && <span className="size-2 rounded-full bg-brand-foreground" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{f.nome}</span>
                    <span className="text-xs text-muted-foreground">{f.linea}</span>
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">{f.min} min</span>
                </li>
              ))}
            </ol>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
