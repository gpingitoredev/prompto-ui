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
      <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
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
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current motion-safe:animate-pulse" />
          Sincronizzazione attiva
        </span>
        <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">Tutti i tuoi strumenti, collegati</h3>
        <p className="max-w-sm text-sm text-muted-foreground">I dati passano da Prompto e arrivano dove servono, in tempo reale.</p>
      </div>
      <div
        ref={container}
        className="relative isolate flex items-center justify-between gap-6 overflow-hidden rounded-2xl bg-card bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] bg-size-[16px_16px] px-6 py-8 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] sm:px-12"
      >
        <div className="flex flex-col gap-6">
          {sources.map(({ ref, icon: Icon, label }) => (
            <Node key={label} ref={ref} label={label}>
              <Icon className="size-5" />
            </Node>
          ))}
        </div>

        <div className="relative">
          <span aria-hidden="true" className="absolute top-8 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/15 blur-2xl" />
          <Node
            ref={hub}
            label="Prompto"
            className="size-16 bg-brand text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.22),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_0_0_6px_color-mix(in_oklch,var(--brand)_12%,transparent),0_12px_30px_-10px_var(--brand)] dark:bg-brand dark:bg-[linear-gradient(to_bottom,rgb(255_255_255/0.18),transparent_60%)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_0_0_6px_color-mix(in_oklch,var(--brand)_18%,transparent),0_12px_30px_-10px_var(--brand)]"
          >
            <Sparkles className="size-6" />
          </Node>
        </div>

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
