import * as React from "react"
import { cn } from "@/lib/utils"
import { buttonVariants, type ButtonVariant } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogProps,
  type DialogTriggerProps,
  type DialogContentProps,
} from "@/components/ui/dialog"

/**
 * Finestra di conferma per azioni importanti o distruttive.
 * A differenza di Dialog non si chiude cliccando fuori e non mostra la "X":
 * l'utente deve scegliere esplicitamente fra Azione e Annulla (Escape equivale ad Annulla).
 */
export function AlertDialog(props: DialogProps) {
  return <Dialog {...props} />
}

export function AlertDialogTrigger(props: DialogTriggerProps) {
  return <DialogTrigger data-slot="alert-dialog-trigger" {...props} />
}

export function AlertDialogContent({ className, ...props }: Omit<DialogContentProps, "showCloseButton" | "closeOnOutsideClick">) {
  return (
    <DialogContent
      role="alertdialog"
      data-slot="alert-dialog-content"
      showCloseButton={false}
      closeOnOutsideClick={false}
      className={cn("sm:max-w-md", className)}
      {...props}
    />
  )
}

export function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <DialogHeader data-slot="alert-dialog-header" className={cn("pr-0", className)} {...props} />
}

export function AlertDialogFooter(props: React.ComponentProps<"div">) {
  return <DialogFooter data-slot="alert-dialog-footer" {...props} />
}

export function AlertDialogTitle(props: React.ComponentProps<"h2">) {
  return <DialogTitle data-slot="alert-dialog-title" {...props} />
}

export function AlertDialogDescription(props: React.ComponentProps<"p">) {
  return <DialogDescription data-slot="alert-dialog-description" {...props} />
}

/** Icona/medaglione opzionale sopra il titolo. Con `variant="destructive"` usa i toni di errore. */
export function AlertDialogMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "destructive" }) {
  return (
    <div
      data-slot="alert-dialog-media"
      data-variant={variant}
      className={cn(
        "mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset sm:mx-0 dark:bg-brand/15 [&_svg:not([class*='size-'])]:size-5",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_0_0_6px_color-mix(in_oklch,var(--brand)_6%,transparent),0_10px_24px_-10px_var(--brand)]",
        "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_6px_color-mix(in_oklch,var(--brand)_10%,transparent)]",
        "data-[variant=destructive]:bg-destructive/10 data-[variant=destructive]:text-destructive data-[variant=destructive]:ring-destructive/20 dark:data-[variant=destructive]:bg-destructive/15",
        "data-[variant=destructive]:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_0_0_6px_color-mix(in_oklch,var(--destructive)_6%,transparent),0_10px_24px_-10px_var(--destructive)]",
        "dark:data-[variant=destructive]:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_6px_color-mix(in_oklch,var(--destructive)_10%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

export interface AlertDialogActionProps extends React.ComponentProps<"button"> {
  /** Variante del bottone di conferma. Default: "default". Usa "destructive" per eliminazioni. */
  variant?: ButtonVariant
}

/** Conferma l'azione e chiude. Esegui la logica in `onClick`; `event.preventDefault()` mantiene aperta la finestra (es. durante un caricamento). */
export function AlertDialogAction({ className, variant = "default", ...props }: AlertDialogActionProps) {
  return <DialogClose data-slot="alert-dialog-action" className={buttonVariants({ variant, className })} {...props} />
}

/** Annulla e chiude. Riceve il focus all'apertura, così Invio non conferma per errore. */
export function AlertDialogCancel({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <DialogClose
      data-slot="alert-dialog-cancel"
      data-autofocus=""
      className={buttonVariants({ variant: "outline", className })}
      {...props}
    />
  )
}
