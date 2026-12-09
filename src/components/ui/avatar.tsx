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
    <span data-slot="avatar" className={cn("relative flex size-8 shrink-0 overflow-hidden rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]", className)} {...props}>
      {src && !failed ? (
        <img src={src} alt={alt} onError={() => setFailed(true)} className="aspect-square size-full object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center rounded-[inherit] bg-gradient-to-br from-brand/20 to-brand/5 text-xs font-semibold text-brand">{fallback}</span>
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
