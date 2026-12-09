import { useState } from "react"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, REGEXP_ONLY_DIGITS_AND_CHARS } from "@/components/ui/input-otp"

export default function InputOTPDemo() {
  const [codice, setCodice] = useState("")
  const [verificato, setVerificato] = useState<boolean | null>(null)

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="grid justify-items-center gap-3">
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
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
        <p
          aria-live="polite"
          className={
            verificato === false ? "text-sm text-destructive" : verificato ? "text-sm text-success" : "text-sm text-muted-foreground"
          }
        >
          {verificato === null
            ? "Inserisci il codice ricevuto via SMS (prova 123456)."
            : verificato
              ? "Codice verificato correttamente."
              : "Codice non valido. Riprova."}
        </p>
      </div>

      <div className="grid justify-items-center gap-3">
        <InputOTP maxLength={4} label="PIN">
          <InputOTPGroup className="gap-2 *:data-[slot=input-otp-slot]:size-11 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border *:data-[slot=input-otp-slot]:text-lg">
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <p className="text-sm text-muted-foreground">PIN a 4 cifre con caselle separate</p>
      </div>

      <div className="grid justify-items-center gap-3">
        <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} label="Codice invito">
          <InputOTPGroup>
            {Array.from({ length: 6 }, (_, i) => (
              <InputOTPSlot key={i} index={i} className="uppercase" />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <p className="text-sm text-muted-foreground">Codice invito alfanumerico</p>
      </div>
    </div>
  )
}
