import { useState } from "react"
import { MessageSquareText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, REGEXP_ONLY_DIGITS_AND_CHARS } from "@/components/ui/input-otp"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function InputOTPDemo() {
  const [codice, setCodice] = useState("")
  const [verificato, setVerificato] = useState<boolean | null>(null)
  const [inviato, setInviato] = useState(false)

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className={`grid w-full max-w-sm justify-items-center gap-5 px-4 py-7 text-center sm:px-6 ${card}`}>
        <span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-brand ring-1 ring-inset ring-brand/20 shadow-[0_8px_20px_-10px_var(--brand)]">
          <MessageSquareText className="size-5" aria-hidden="true" />
        </span>
        <div className="grid gap-1.5">
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">Verifica il tuo numero</p>
          <p className="text-[13px] text-muted-foreground">
            Abbiamo inviato un codice a 6 cifre al <span className="font-medium whitespace-nowrap tabular-nums text-foreground">+39 ••• ••• 4821</span>
          </p>
        </div>
        <InputOTP
          maxLength={6}
          value={codice}
          onChange={(v) => {
            setCodice(v)
            setVerificato(null)
          }}
          onComplete={(v) => setVerificato(v === "123456")}
          aria-invalid={verificato === false}
          label="Codice di verifica"
        >
          <InputOTPGroup className="max-sm:*:data-[slot=input-otp-slot]:w-[2.125rem]">
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup className="max-sm:*:data-[slot=input-otp-slot]:w-[2.125rem]">
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <p
          aria-live="polite"
          className={
            verificato === false
              ? "text-[13px] font-medium text-destructive"
              : verificato
                ? "text-[13px] font-medium text-success"
                : "text-[13px] text-muted-foreground"
          }
        >
          {verificato === null ? "Suggerimento: prova 123456." : verificato ? "Numero verificato, benvenuto!" : "Codice non valido. Controlla e riprova."}
        </p>
        <div className="flex w-full items-center justify-between gap-3 border-t border-border/70 pt-4">
          <Button variant="ghost" size="sm" onClick={() => setInviato(true)} disabled={inviato}>
            {inviato ? "Codice inviato di nuovo" : "Invia di nuovo"}
          </Button>
          <Button variant="brand" size="sm" disabled={codice.length < 6}>
            Verifica
          </Button>
        </div>
      </div>

      <div className="grid w-full max-w-sm gap-6 sm:grid-cols-2">
        <div className="grid justify-items-center gap-2.5">
          <InputOTP maxLength={4} label="PIN" defaultValue="27">
            <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:rounded-xl *:data-[slot=input-otp-slot]:text-lg">
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-xs font-medium text-muted-foreground">PIN a 4 cifre</p>
        </div>
        <div className="grid justify-items-center gap-2.5">
          <InputOTP maxLength={4} label="PIN bloccato" defaultValue="0000" disabled>
            <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:rounded-xl *:data-[slot=input-otp-slot]:text-lg">
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-xs font-medium text-muted-foreground">Disattivato</p>
        </div>
      </div>

      <div className="grid justify-items-center gap-2.5">
        <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} label="Codice invito">
          <InputOTPGroup>
            {Array.from({ length: 6 }, (_, i) => (
              <InputOTPSlot key={i} index={i} className="uppercase" />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <p className="text-xs font-medium text-muted-foreground">Codice invito alfanumerico</p>
      </div>
    </div>
  )
}
