import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import type { ButtonProps, ButtonSize, ButtonVariant } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { FloatingAlign } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/* ───────────────────────── Testi ───────────────────────── */

export interface ButtonGroupLabels {
  /** aria-label del pulsante freccia dello split button. */
  moreOptions: string
}

export const buttonGroupLabelsIt: ButtonGroupLabels = {
  moreOptions: "Altre opzioni",
}

/* ───────────────────────── Contesto ───────────────────────── */

export type ButtonGroupOrientation = "horizontal" | "vertical"
type GroupSize = "sm" | "default" | "lg"

type ButtonGroupContextValue = {
  orientation: ButtonGroupOrientation
  variant: ButtonVariant
  size: GroupSize
}

const ButtonGroupContext = React.createContext<ButtonGroupContextValue>({
  orientation: "horizontal",
  variant: "outline",
  size: "default",
})

const SOLID: ButtonVariant[] = ["default", "brand", "destructive"]

/* ───────────────────────── ButtonGroup ───────────────────────── */

export interface ButtonGroupProps extends React.ComponentProps<"div"> {
  /** Direzione del gruppo. Default "horizontal". */
  orientation?: ButtonGroupOrientation
  /** Variante predefinita per ButtonGroupButton e i separatori. Default "outline". */
  variant?: ButtonVariant
  /** Dimensione predefinita degli elementi. Default "default". */
  size?: GroupSize
}

/**
 * Pulsanti uniti con bordi condivisi: gli angoli interni si azzerano, i bordi adiacenti si sovrappongono
 * di 1px e l'elemento a fuoco sale in primo piano perché l'alone resti visibile.
 */
export function ButtonGroup({
  orientation = "horizontal",
  variant = "outline",
  size = "default",
  className,
  children,
  ...props
}: ButtonGroupProps) {
  const vertical = orientation === "vertical"
  return (
    <ButtonGroupContext.Provider value={{ orientation, variant, size }}>
      <div
        role="group"
        data-slot="button-group"
        data-orientation={orientation}
        aria-orientation={orientation}
        className={cn(
          "isolate inline-flex w-fit items-stretch",
          "[&>*]:relative [&>*:focus-visible]:z-20 [&>*:hover]:z-10 [&>[aria-pressed=true]]:z-10",
          vertical
            ? "flex-col [&>*]:w-full [&>*]:justify-start [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>:not([data-slot=button-group-separator])+:not([data-slot=button-group-separator])]:-mt-px"
            : "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>:not([data-slot=button-group-separator])+:not([data-slot=button-group-separator])]:-ml-px",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  )
}

/* ───────────────────────── ButtonGroupButton ───────────────────────── */

export interface ButtonGroupButtonProps extends Omit<ButtonProps, "size"> {
  size?: ButtonSize
  /** Stato attivo (toggle): aria-pressed e luce brand. */
  active?: boolean
}

/** Button che eredita variante e dimensione dal gruppo; con `active` diventa un toggle. */
export function ButtonGroupButton({ variant, size, active, className, ...props }: ButtonGroupButtonProps) {
  const ctx = React.useContext(ButtonGroupContext)
  const v = variant ?? ctx.variant
  const pressed = active === undefined ? undefined : active
  return (
    <Button
      variant={v}
      size={size ?? ctx.size}
      aria-pressed={pressed}
      data-active={active ? "" : undefined}
      className={cn(
        active &&
          !SOLID.includes(v) &&
          "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,transparent)] hover:bg-brand/15 dark:bg-brand/15 dark:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_50%,transparent)] dark:hover:bg-brand/20",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── ButtonGroupText ───────────────────────── */

const textSizes: Record<GroupSize, string> = {
  sm: "h-8 rounded-[9px] px-3 text-[13px]",
  default: "h-9 rounded-[10px] px-3.5 text-sm",
  lg: "h-11 rounded-xl px-5 text-[15px]",
}

export interface ButtonGroupTextProps extends React.ComponentProps<"div"> {
  size?: GroupSize
}

/** Segmento non interattivo (etichetta, contatore, unità) con aspetto da campo incassato. */
export function ButtonGroupText({ size, className, ...props }: ButtonGroupTextProps) {
  const ctx = React.useContext(ButtonGroupContext)
  return (
    <div
      data-slot="button-group-text"
      className={cn(
        "inline-flex items-center gap-2 bg-muted/60 font-medium whitespace-nowrap text-muted-foreground tabular-nums",
        "shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        textSizes[size ?? ctx.size],
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── ButtonGroupSeparator ───────────────────────── */

export interface ButtonGroupSeparatorProps extends React.ComponentProps<"div"> {
  /** Variante dei pulsanti adiacenti. Default: quella del gruppo. */
  variant?: ButtonVariant
}

/**
 * Divisore tra pulsanti pieni (default, brand, destructive): un filo di luce sulla stessa superficie,
 * così il gruppo resta un blocco unico. Tra pulsanti outline/ghost diventa un filo neutro.
 */
export function ButtonGroupSeparator({ variant, className, ...props }: ButtonGroupSeparatorProps) {
  const ctx = React.useContext(ButtonGroupContext)
  const v = variant ?? ctx.variant
  const vertical = ctx.orientation === "vertical"
  const surface =
    v === "default" ? "bg-primary after:bg-primary-foreground/25" : v === "brand" ? "bg-brand after:bg-brand-foreground/30" : v === "destructive" ? "bg-destructive after:bg-white/30" : "bg-transparent after:bg-border"
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "horizontal" : "vertical"}
      data-slot="button-group-separator"
      className={cn(
        "relative z-10 shrink-0 after:absolute after:rounded-full",
        vertical ? "h-px w-full after:inset-y-0 after:inset-x-2.5" : "w-px self-stretch after:inset-x-0 after:inset-y-2",
        !SOLID.includes(v) && (vertical ? "-my-px" : "-mx-px"),
        surface,
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── SplitButton ───────────────────────── */

export interface SplitButtonProps extends Omit<ButtonProps, "size"> {
  size?: GroupSize
  /** Voci del menu (DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator…). */
  menu: React.ReactNode
  /** Allineamento del menu rispetto alla freccia. Default "end". */
  menuAlign?: FloatingAlign
  /** Classi aggiuntive per il pannello del menu. */
  menuClassName?: string
  labels?: Partial<ButtonGroupLabels>
}

/**
 * Split button: azione principale + freccia che apre un menu di alternative.
 * La freccia ruota quando il menu è aperto e mantiene la stessa luce del pulsante.
 */
export function SplitButton({
  variant = "default",
  size = "default",
  menu,
  menuAlign = "end",
  menuClassName,
  labels,
  disabled,
  className,
  children,
  ...props
}: SplitButtonProps) {
  const l = { ...buttonGroupLabelsIt, ...labels }
  const solid = SOLID.includes(variant)
  const iconSize: ButtonSize = size === "sm" ? "icon-sm" : "icon"
  return (
    <ButtonGroup variant={variant} size={size} data-slot="split-button" className={className}>
      <Button variant={variant} size={size} disabled={disabled} {...props}>
        {children}
      </Button>
      {solid && <ButtonGroupSeparator />}
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={disabled}
          aria-label={l.moreOptions}
          className={buttonVariants({
            variant,
            size: iconSize,
            className: cn("w-8 data-[state=open]:[&>svg]:rotate-180", size === "lg" && "h-11 w-10 rounded-xl", !solid && "data-[state=open]:bg-accent"),
          })}
        >
          <ChevronDownIcon className="transition-transform duration-200 ease-out motion-reduce:transition-none" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={menuAlign} className={cn("min-w-52", menuClassName)}>
          {menu}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
