import { useState } from "react"
import { CheckCircle2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { VoiceFill, type VoiceFillValues } from "@/components/ui/voice-fill"

export default function VoiceFillDemo() {
  const [sent, setSent] = useState<VoiceFillValues | null>(null)
  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <VoiceFill onSubmit={setSent} onValuesChange={() => setSent(null)} />
        {sent && (
          <p role="status" className="flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2 text-sm text-[color-mix(in_oklch,var(--success)_80%,var(--foreground))] dark:text-success">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            Inviato: {[sent.firstName, sent.lastName].filter(Boolean).join(" ") || "senza nome"}
            {sent.email ? ` · ${sent.email}` : ""}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
