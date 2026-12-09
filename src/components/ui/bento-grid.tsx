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
        "group/bento relative isolate flex flex-col justify-end overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "transition-shadow duration-300 hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,var(--border)),0_2px_4px_rgb(0_0_0/0.04),0_20px_44px_-18px_rgb(0_0_0/0.2)] dark:hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.07)]",
        "has-[a:focus-visible]:ring-4 has-[a:focus-visible]:ring-brand/25",
        // filo di luce sul bordo superiore
        "before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:z-20 before:h-px before:bg-[linear-gradient(to_right,transparent,rgb(255_255_255/0.9),transparent)] dark:before:bg-[linear-gradient(to_right,transparent,rgb(255_255_255/0.14),transparent)]",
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
          <Icon className="mb-3 size-10 origin-left rounded-xl bg-card bg-[linear-gradient(to_bottom,rgb(255_255_255/0.7),transparent)] p-2.5 text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.06),0_6px_14px_-8px_rgb(0_0_0/0.18)] transition-[transform,color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/bento:bg-brand/10 group-hover/bento:text-brand group-hover/bento:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent),0_6px_16px_-8px_var(--brand)] motion-safe:group-hover/bento:scale-90 dark:bg-input/30 dark:bg-none dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.06)] dark:group-hover/bento:bg-brand/15" />
        )}
        <h3 id={`${id}-title`} className="font-display text-lg font-semibold tracking-[-0.02em]">{name}</h3>
        <p id={`${id}-desc`} className="max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>

      {href && (
        <div
          className={cn(
            "absolute bottom-0 flex w-full translate-y-full items-center px-6 pb-5 opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover/bento:translate-y-0 group-hover/bento:opacity-100 group-has-[a:focus-visible]/bento:translate-y-0 group-has-[a:focus-visible]/bento:opacity-100",
            "[@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
          )}
        >
          <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
            {cta}
            <ArrowRight className="size-4 transition-transform motion-safe:group-hover/bento:translate-x-0.5" />
          </span>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100 group-has-[a:focus-visible]/bento:opacity-100 bg-[radial-gradient(120%_70%_at_50%_0%,color-mix(in_oklch,var(--brand)_9%,transparent),transparent_70%)]"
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
