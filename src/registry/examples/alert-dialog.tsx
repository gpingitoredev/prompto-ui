import { useState } from "react"
import { CloudUpload, LogOut, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const NOME = "sito-vetrina-2026"

export default function AlertDialogDemo() {
  const [conferma, setConferma] = useState("")
  const [pubblica, setPubblica] = useState(false)
  const [inCorso, setInCorso] = useState(false)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <AlertDialog onOpenChange={() => setConferma("")}>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">
            <Trash2 /> Elimina progetto
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia variant="destructive">
              <Trash2 />
            </AlertDialogMedia>
            <AlertDialogTitle>Eliminare il progetto?</AlertDialogTitle>
            <AlertDialogDescription>
              Il progetto <span className="font-semibold text-foreground">«Sito vetrina 2026»</span>, i suoi 48 file e la cronologia
              verranno eliminati definitivamente. Questa azione non può essere annullata.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="ad-conferma" className="text-muted-foreground">
              Digita <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground">{NOME}</code> per confermare
            </Label>
            <Input id="ad-conferma" value={conferma} onChange={(e) => setConferma(e.target.value)} autoComplete="off" spellCheck={false} />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={conferma !== NOME}>Sì, elimina</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={pubblica} onOpenChange={setPubblica}>
        <AlertDialogTrigger asChild>
          <Button variant="brand">
            <CloudUpload /> Pubblica
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <CloudUpload />
            </AlertDialogMedia>
            <AlertDialogTitle>Pubblicare le modifiche?</AlertDialogTitle>
            <AlertDialogDescription>
              Le 12 modifiche saranno online su <span className="font-semibold text-foreground">aurora.studio</span> entro pochi secondi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={inCorso}>Non ora</AlertDialogCancel>
            <AlertDialogAction
              variant="brand"
              disabled={inCorso}
              aria-busy={inCorso || undefined}
              onClick={(e) => {
                e.preventDefault()
                setInCorso(true)
                window.setTimeout(() => {
                  setInCorso(false)
                  setPubblica(false)
                }, 1200)
              }}
            >
              {inCorso && <span aria-hidden="true" className="size-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />}
              {inCorso ? "Pubblicazione…" : "Pubblica ora"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline">
            <LogOut /> Esci
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Uscire senza salvare?</AlertDialogTitle>
            <AlertDialogDescription>Hai 3 modifiche non salvate. Se esci adesso andranno perse.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Resta</AlertDialogCancel>
            <AlertDialogAction>Esci comunque</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
