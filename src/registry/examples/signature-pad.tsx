import { useRef, useState } from "react"
import { Check, Download, FileSignature } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { SignaturePad, type SignaturePadHandle } from "@/components/ui/signature-pad"

export default function SignaturePadDemo() {
  const pad = useRef<SignaturePadHandle>(null)
  const [empty, setEmpty] = useState(true)
  const [preview, setPreview] = useState<{ src: string; format: "PNG" | "SVG" } | null>(null)

  const exportAs = (format: "PNG" | "SVG") => {
    if (!pad.current || pad.current.isEmpty()) return
    setPreview({ src: format === "PNG" ? pad.current.toDataURL() : pad.current.toSVG(), format })
  }

  return (
    <Card className="w-full max-w-xl gap-5">
      <CardHeader>
        <div className="mb-1 flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset">
          <FileSignature className="size-[18px]" />
        </div>
        <CardTitle>Firma il contratto di fornitura</CardTitle>
        <CardDescription>Ferretti Arredamenti Srl · Contratto n. 2026/0412 · Milano, 9 dicembre 2026</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <SignaturePad
          ref={pad}
          allowTyped
          onChange={({ isEmpty }) => {
            setEmpty(isEmpty)
            setPreview(null)
          }}
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Firmando dichiari di aver letto e accettato le condizioni generali di fornitura e l'informativa sul trattamento dei dati personali.
        </p>
        {preview && (
          <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-3 shadow-[inset_0_0_0_1px_var(--border)] motion-safe:animate-in dark:bg-input/20">
            <div className="flex h-16 w-32 shrink-0 items-center justify-center rounded-lg bg-white p-2 shadow-[0_0_0_1px_var(--border)]">
              <img src={preview.src} alt="Anteprima della firma esportata" className="max-h-full max-w-full" />
            </div>
            <div className="grid min-w-0 gap-0.5 text-sm">
              <span className="flex items-center gap-1.5 font-semibold">
                <Check className="size-4 text-success" /> Esportata in {preview.format}
              </span>
              <a href={preview.src} download={`firma.${preview.format.toLowerCase()}`} className="w-fit rounded text-[13px] font-medium text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-brand/25">
                Scarica il file
              </a>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-5">
        <Button variant="outline" size="sm" disabled={empty} onClick={() => exportAs("SVG")}>
          <Download /> SVG
        </Button>
        <Button variant="outline" size="sm" disabled={empty} onClick={() => exportAs("PNG")}>
          <Download /> PNG
        </Button>
        <Button variant="brand" size="sm" disabled={empty}>
          Conferma firma
        </Button>
      </CardFooter>
    </Card>
  )
}
