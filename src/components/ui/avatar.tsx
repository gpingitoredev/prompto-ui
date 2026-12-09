import * as React from "react"
import { cn } from "@/lib/utils"

const statusColor = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "bg-muted-foreground/60",
} as const

const statusLabel = {
  online: "online",
  away: "assente",
  busy: "occupato",
  offline: "offline",
} as const

export type AvatarStatus = keyof typeof statusColor

export interface AvatarProps extends React.ComponentProps<"span"> {
  src?: string
  alt?: string
  fallback: React.ReactNode
  /** Pallino di presenza in basso a destra. */
  status?: AvatarStatus
}

export function Avatar({ src, alt = "", fallback, status, className, ...props }: AvatarProps) {
  const [failed, setFailed] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  React.useEffect(() => {
    setFailed(false)
    setLoaded(false)
  }, [src])
  const showImg = src && !failed

  return (
    <span
      data-slot="avatar"
      data-status={status}
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full bg-muted",
        "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/40 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
        status && "overflow-visible",
        className
      )}
      {...props}
    >
      {showImg ? (
        <img
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "aspect-square size-full rounded-[inherit] object-cover transition-opacity duration-300 ease-out motion-reduce:transition-none",
            loaded ? "opacity-100" : "opacity-0"
          )}
        />
      ) : (
        <span
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          className="flex size-full items-center justify-center rounded-[inherit] bg-[radial-gradient(120%_120%_at_20%_0%,color-mix(in_oklch,var(--brand)_26%,transparent),color-mix(in_oklch,var(--brand)_6%,transparent))] font-display text-xs font-semibold tracking-[-0.01em] text-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] select-none dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
        >
          {fallback}
        </span>
      )}
      {status && (
        <span
          role="img"
          aria-label={statusLabel[status]}
          className={cn(
            "absolute right-0 bottom-0 size-[28%] min-h-2 min-w-2 rounded-full ring-2 ring-background",
            statusColor[status]
          )}
        />
      )}
    </span>
  )
}

export function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        "*:data-[slot=avatar]:transition-transform *:data-[slot=avatar]:duration-200 motion-safe:*:data-[slot=avatar]:hover:-translate-y-0.5 motion-safe:*:data-[slot=avatar]:hover:z-10",
        className
      )}
      {...props}
    />
  )
}
