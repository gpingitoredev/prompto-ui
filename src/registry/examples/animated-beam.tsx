import * as React from "react"
import { Calendar, CreditCard, Database, FileText, Mail, MessageSquare, Sparkles } from "lucide-react"
import { AnimatedBeam } from "@/components/ui/animated-beam"
import { cn } from "@/lib/utils"

function Node({ className, label, children, ref }: React.ComponentProps<"div"> & { label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={ref}
        className={cn(
          "relative z-10 grid size-12 place-items-center rounded-full bg-card text-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.6),transparent_60%)] shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.8),0_1px_2px_rgb(0_0_0/0.06),0_8px_20px_-12px_rgb(0_0_0/0.25)] dark:bg-input/40 dark:bg-none dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.08)]",
          className
        )}
      >
        {children}
      </div>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  )
}

export default function AnimatedBeamDemo() {
  const container = React.useRef<HTMLDivElement>(null)
  const hub = React.useRef<HTMLDivElement>(null)
  const sources = [
    { ref: React.useRef<HTMLDivElement>(null), icon: Mail, label: "Email" },
    { ref: React.useRef<HTMLDivElement>(null), icon: Calendar, label: "Calendario" },
    { ref: React.useRef<HTMLDivElement>(null), icon: Database, label: "Database" },
  ]
  const targets = [
    { ref: React.useRef<HTMLDivElement>(null), icon: MessageSquare, label: "Chat" },
    { ref: React.useRef<HTMLDivElement>(null), icon: FileText, label: "Documenti" },
    { ref: React.useRef<HTMLDivElement>(null), icon: CreditCard, label: "Pagamenti" },
  ]

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <div className="text-center">
        <h3 className="font-display font-semibold tracking-[-0.02em]">Tutti i tuoi strumenti, collegati</h3>
        <p className="text-sm text-muted-foreground">I dati passano da Prompto e arrivano dove servono, in tempo reale.</p>
      </div>
      <div
        ref={container}
        className="relative flex items-center justify-between gap-6 overflow-hidden rounded-2xl bg-card px-6 py-8 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] sm:px-12"
      >
        <div className="flex flex-col gap-6">
          {sources.map(({ ref, icon: Icon, label }) => (
            <Node key={label} ref={ref} label={label}>
              <Icon className="size-5" />
            </Node>
          ))}
        </div>

        <Node ref={hub} label="Prompto" className="size-16 border-brand/30 bg-brand text-brand-foreground shadow-[0_10px_30px_-10px_var(--brand)]">
          <Sparkles className="size-6" />
        </Node>

        <div className="flex flex-col gap-6">
          {targets.map(({ ref, icon: Icon, label }) => (
            <Node key={label} ref={ref} label={label}>
              <Icon className="size-5" />
            </Node>
          ))}
        </div>

        {sources.map(({ ref, label }, i) => (
          <AnimatedBeam
            key={label}
            containerRef={container}
            fromRef={ref}
            toRef={hub}
            curvature={(1 - i) * -40}
            delay={i * 0.6}
          />
        ))}
        {targets.map(({ ref, label }, i) => (
          <AnimatedBeam
            key={label}
            containerRef={container}
            fromRef={hub}
            toRef={ref}
            curvature={(1 - i) * -40}
            delay={1.6 + i * 0.6}
          />
        ))}
      </div>
    </div>
  )
}
