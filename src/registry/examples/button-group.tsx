import * as React from "react"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  ArchiveIcon,
  BoldIcon,
  CalendarClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  ItalicIcon,
  MinusIcon,
  PlusIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
  UnderlineIcon,
} from "lucide-react"
import { ButtonGroup, ButtonGroupButton, ButtonGroupSeparator, ButtonGroupText, SplitButton } from "@/components/ui/button-group"
import { DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut } from "@/components/ui/dropdown-menu"

export default function ButtonGroupExample() {
  const [align, setAlign] = React.useState<"left" | "center" | "right">("left")
  const [marks, setMarks] = React.useState({ bold: true, italic: false, underline: false })
  const [qty, setQty] = React.useState(2)
  const [page, setPage] = React.useState(3)
  const [view, setView] = React.useState<"overview" | "activity" | "settings">("overview")

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-7">
      <div className="flex flex-wrap items-center gap-3">
        <SplitButton
          variant="brand"
          menu={
            <>
              <DropdownMenuLabel>Opzioni di invio</DropdownMenuLabel>
              <DropdownMenuItem>
                <CalendarClockIcon /> Programma invio
                <DropdownMenuShortcut>⌘⇧S</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CopyIcon /> Invia una copia a me
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <ArchiveIcon /> Salva come bozza
              </DropdownMenuItem>
            </>
          }
        >
          <SendIcon aria-hidden="true" />
          Invia preventivo
        </SplitButton>

        <SplitButton
          variant="outline"
          menu={
            <>
              <DropdownMenuItem>Unisci con squash</DropdownMenuItem>
              <DropdownMenuItem>Unisci con rebase</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2Icon /> Chiudi richiesta
              </DropdownMenuItem>
            </>
          }
        >
          Unisci richiesta
        </SplitButton>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ButtonGroup aria-label="Formattazione testo" size="sm">
          <ButtonGroupButton size="icon-sm" aria-label="Grassetto" active={marks.bold} onClick={() => setMarks((m) => ({ ...m, bold: !m.bold }))}>
            <BoldIcon />
          </ButtonGroupButton>
          <ButtonGroupButton size="icon-sm" aria-label="Corsivo" active={marks.italic} onClick={() => setMarks((m) => ({ ...m, italic: !m.italic }))}>
            <ItalicIcon />
          </ButtonGroupButton>
          <ButtonGroupButton size="icon-sm" aria-label="Sottolineato" active={marks.underline} onClick={() => setMarks((m) => ({ ...m, underline: !m.underline }))}>
            <UnderlineIcon />
          </ButtonGroupButton>
        </ButtonGroup>

        <ButtonGroup aria-label="Allineamento" size="sm">
          {(
            [
              ["left", "Allinea a sinistra", AlignLeftIcon],
              ["center", "Centra", AlignCenterIcon],
              ["right", "Allinea a destra", AlignRightIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <ButtonGroupButton key={value} size="icon-sm" aria-label={label} active={align === value} onClick={() => setAlign(value)}>
              <Icon />
            </ButtonGroupButton>
          ))}
        </ButtonGroup>

        <ButtonGroup aria-label="Quantità" size="sm">
          <ButtonGroupButton size="icon-sm" aria-label="Diminuisci" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}>
            <MinusIcon />
          </ButtonGroupButton>
          <ButtonGroupText className="min-w-12 justify-center text-foreground" aria-live="polite">
            {qty}
          </ButtonGroupText>
          <ButtonGroupButton size="icon-sm" aria-label="Aumenta" onClick={() => setQty((q) => q + 1)}>
            <PlusIcon />
          </ButtonGroupButton>
        </ButtonGroup>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ButtonGroup aria-label="Paginazione">
          <ButtonGroupButton aria-label="Pagina precedente" size="icon" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeftIcon />
          </ButtonGroupButton>
          <ButtonGroupText>
            Pagina <span className="text-foreground">{page}</span> di 12
          </ButtonGroupText>
          <ButtonGroupButton aria-label="Pagina successiva" size="icon" disabled={page >= 12} onClick={() => setPage((p) => p + 1)}>
            <ChevronRightIcon />
          </ButtonGroupButton>
        </ButtonGroup>

        <ButtonGroup variant="default" aria-label="Repository">
          <ButtonGroupButton>
            <StarIcon /> Segui
          </ButtonGroupButton>
          <ButtonGroupSeparator />
          <ButtonGroupButton className="tabular-nums">1,2k</ButtonGroupButton>
        </ButtonGroup>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <ButtonGroup orientation="vertical" aria-label="Vista del progetto" className="w-52">
          <ButtonGroupButton active={view === "overview"} onClick={() => setView("overview")}>
            Panoramica
          </ButtonGroupButton>
          <ButtonGroupButton active={view === "activity"} onClick={() => setView("activity")}>
            Attività recente
          </ButtonGroupButton>
          <ButtonGroupButton active={view === "settings"} onClick={() => setView("settings")}>
            Impostazioni
          </ButtonGroupButton>
        </ButtonGroup>
        <ButtonGroup orientation="vertical" variant="brand" size="lg" aria-label="Pagamento" className="w-52">
          <ButtonGroupButton className="justify-center">Paga ora · € 49</ButtonGroupButton>
          <ButtonGroupSeparator />
          <ButtonGroupButton className="justify-center">Paga in 3 rate</ButtonGroupButton>
        </ButtonGroup>
      </div>
    </div>
  )
}
