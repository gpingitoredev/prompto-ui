import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

/* Insieme di campi correlati (es. "Indirizzo di spedizione") */
export function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex min-w-0 flex-col gap-6 border-0 p-0",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

export function FieldLegend({ className, variant = "legend", ...props }: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn("mb-3 font-semibold data-[variant=legend]:font-display data-[variant=legend]:text-base data-[variant=legend]:tracking-[-0.02em] data-[variant=label]:text-sm", className)}
      {...props}
    />
  )
}

/* Contenitore verticale di più Field con spaziatura coerente */
export function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const orientations = {
  vertical: "flex-col [&>*]:w-full [&>.sr-only]:w-auto",
  horizontal:
    "flex-row items-center [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[data-slot=checkbox]]:mt-0.5 has-[>[data-slot=field-content]]:[&>[role=radio]]:mt-0.5 has-[>[data-slot=field-content]]:[&>[role=switch]]:mt-0.5",
  responsive:
    "flex-col [&>*]:w-full [&>.sr-only]:w-auto @md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>*]:w-auto @md/field-group:[&>[data-slot=field-label]]:flex-auto @md/field-group:has-[>[data-slot=field-content]]:items-start",
} as const

export type FieldOrientation = keyof typeof orientations

export interface FieldProps extends React.ComponentProps<"div"> {
  /** vertical: etichetta sopra; horizontal: controllo accanto (checkbox, switch); responsive: orizzontale da @md del FieldGroup */
  orientation?: FieldOrientation
  /** Mostra lo stato di errore su etichetta e descrizione */
  invalid?: boolean
  disabled?: boolean
}

/* Singolo campo: etichetta + controllo + descrizione/errore */
export function Field({ className, orientation = "vertical", invalid, disabled, ...props }: FieldProps) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      data-invalid={invalid ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        "group/field flex w-full gap-3",
        // In errore si colorano solo etichetta e titolo: il testo digitato resta leggibile
        "data-[invalid=true]:[&>[data-slot=field-label]]:text-destructive data-[invalid=true]:[&_[data-slot=field-title]]:text-destructive data-[invalid=true]:[&>[data-slot=field-content]>[data-slot=field-label]]:text-destructive",
        orientations[orientation],
        className
      )}
      {...props}
    />
  )
}

/* Raggruppa etichetta e descrizione accanto a un controllo orizzontale */
export function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-content" className={cn("group/field-content flex flex-1 flex-col gap-1.5 leading-snug", className)} {...props} />
}

export function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50",
        // Variante "card": un FieldLabel che contiene un Field diventa una scheda selezionabile
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:cursor-pointer has-[>[data-slot=field]]:rounded-2xl has-[>[data-slot=field]]:bg-card [&>*]:data-[slot=field]:p-4",
        "has-[>[data-slot=field]]:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:has-[>[data-slot=field]]:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        "has-[>[data-slot=field]]:transition-[background-color,box-shadow,transform] has-[>[data-slot=field]]:duration-200 has-[>[data-slot=field]]:ease-out has-[>[data-slot=field]]:hover:bg-muted/40 motion-safe:has-[>[data-slot=field]]:active:scale-[0.99]",
        "has-[>[data-slot=field]]:has-focus-visible:shadow-[0_0_0_1px_var(--border),0_0_0_4px_color-mix(in_oklch,var(--brand)_20%,transparent)]",
        "has-data-[state=checked]:bg-brand/5 has-data-[state=checked]:shadow-[0_0_0_1.5px_var(--brand),0_6px_18px_-8px_var(--brand)] dark:has-data-[state=checked]:bg-brand/10 dark:has-data-[state=checked]:shadow-[0_0_0_1.5px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "has-checked:bg-brand/5 has-checked:shadow-[0_0_0_1.5px_var(--brand),0_6px_18px_-8px_var(--brand)] dark:has-checked:bg-brand/10 dark:has-checked:shadow-[0_0_0_1.5px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    />
  )
}

/* Titolo non associato a un controllo (es. dentro FieldContent) */
export function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn("flex w-fit items-center gap-2 text-sm font-semibold leading-snug tracking-[-0.005em] group-data-[disabled=true]/field:opacity-50", className)}
      {...props}
    />
  )
}

export function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-sm font-normal leading-normal text-muted-foreground group-has-[[data-orientation=horizontal]]/field:text-balance",
        "nth-last-2:-mt-1 last:mt-0 [[data-variant=legend]+&]:-mt-1.5",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-brand",
        className
      )}
      {...props}
    />
  )
}

/* Separatore orizzontale, con testo opzionale al centro (es. "oppure") */
export function FieldSeparator({ children, className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-separator"
      data-content={children ? "true" : undefined}
      className={cn("-my-1 flex h-5 items-center gap-3 text-xs font-medium text-muted-foreground", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className={cn("h-px flex-1", children ? "bg-[linear-gradient(to_right,transparent,var(--border)_24%)]" : "bg-border")}
      />
      {children && (
        <>
          <span data-slot="field-separator-content" className="shrink-0">
            {children}
          </span>
          <div aria-hidden="true" className="h-px flex-1 bg-[linear-gradient(to_left,transparent,var(--border)_24%)]" />
        </>
      )}
    </div>
  )
}

export interface FieldErrorProps extends React.ComponentProps<"div"> {
  /** Elenco di errori: se più di uno vengono mostrati come lista puntata */
  errors?: Array<{ message?: string } | undefined | null | false>
}

export function FieldError({ className, children, errors, ...props }: FieldErrorProps) {
  const content = React.useMemo(() => {
    if (children) return children
    const messages = [...new Set((errors ?? []).map((e) => (e ? e.message : undefined)).filter(Boolean))] as string[]
    if (messages.length === 0) return null
    if (messages.length === 1) return messages[0]
    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {messages.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("text-[13px] font-medium leading-snug text-destructive motion-safe:animate-[prompto-field-error_180ms_ease-out]", className)}
      {...props}
    >
      <style href="prompto-field" precedence="prompto">{`@keyframes prompto-field-error{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}`}</style>
      {content}
    </div>
  )
}
