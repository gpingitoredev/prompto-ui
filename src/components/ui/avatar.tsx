import * as React from "react"
import { cn } from "@/lib/utils"

export interface AvatarProps extends React.ComponentProps<"span"> {
  src?: string
  alt?: string
  fallback: React.ReactNode
}

export function Avatar({ src, alt = "", fallback, className, ...props }: AvatarProps) {
  const [failed, setFailed] = React.useState(false)
  React.useEffect(() => setFailed(false), [src])
  return (
    <span data-slot="avatar" className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-full", className)} {...props}>
      {src && !failed ? (
        <img src={src} alt={alt} onError={() => setFailed(true)} className="aspect-square size-full object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center rounded-full bg-muted text-xs font-medium">{fallback}</span>
      )}
    </span>
  )
}

export function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background", className)}
      {...props}
    />
  )
}
