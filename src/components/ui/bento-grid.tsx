import * as React from "react"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

/** Griglia a mattonelle: 1 colonna su mobile, 3 da md in su, righe di altezza fissa. */
export function BentoGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bento-grid"
      className={cn("grid w-full auto-rows-[20rem] grid-cols-1 gap-4 md:grid-cols-3", className)}
      {...props}
    />
  )
}

export interface BentoCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Titolo della mattonella. */
  name: React.ReactNode
  description: React.ReactNode
  /** Icona (es. un'icona lucide-react). */
  icon?: React.ComponentType<{ className?: string }>
  /** Contenuto decorativo che riempie la parte alta (illustrazione, pattern, mini-UI). */
  background?: React.ReactNode
  /** Link della CTA: se presente, l'intera card diventa cliccabile. */
  href?: string
  /** Testo della CTA (default "Scopri di più"). */
  cta?: string
}

export function BentoCard({
  name,
  description,
  icon: Icon,
  background,
  href,
  cta = "Scopri di più",
  className,
  ...props
}: BentoCardProps) {
  const id = React.useId()
  return (
    <div
      data-slot="bento-card"
      className={cn(
        "group/bento relative isolate flex flex-col justify-end overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm",
        "transition-[box-shadow,border-color] duration-300 hover:border-foreground/15 hover:shadow-md",
        "has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50",
        className
      )}
      {...props}
    >
      {background && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/bento:scale-[1.03]"
          style={{ maskImage: "linear-gradient(to bottom, #000 40%, transparent 85%)" }}
        >
          {background}
        </div>
      )}

      <div
        className={cn(
          "flex flex-col gap-1 p-6 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          href && "group-hover/bento:-translate-y-9 group-has-[a:focus-visible]/bento:-translate-y-9 [@media(hover:none)]:-translate-y-9"
        )}
      >
        {Icon && (
          <Icon className="mb-3 size-10 origin-left rounded-lg border bg-background p-2 text-foreground shadow-xs transition-[transform,color] duration-300 group-hover/bento:text-brand motion-safe:group-hover/bento:scale-90" />
        )}
        <h3 id={`${id}-title`} className="text-lg font-semibold tracking-tight">{name}</h3>
        <p id={`${id}-desc`} className="max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>

      {href && (
        <div
          className={cn(
            "absolute bottom-0 flex w-full translate-y-full items-center px-6 pb-5 opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover/bento:translate-y-0 group-hover/bento:opacity-100 group-has-[a:focus-visible]/bento:translate-y-0 group-has-[a:focus-visible]/bento:opacity-100",
            "[@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
          )}
        >
          <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-sm font-medium group-hover/bento:text-brand">
            {cta}
            <ArrowRight className="size-4 transition-transform motion-safe:group-hover/bento:translate-x-0.5" />
          </span>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-colors duration-300 group-hover/bento:bg-foreground/[0.015]"
      />
      {href && (
        <a
          href={href}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-desc`}
          className="absolute inset-0 z-10 rounded-[inherit] outline-none"
        />
      )}
    </div>
  )
}
