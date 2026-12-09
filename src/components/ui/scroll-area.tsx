import * as React from "react"
import { cn } from "@/lib/utils"

type Orientation = "vertical" | "horizontal" | "both"

export interface ScrollAreaProps extends React.ComponentProps<"div"> {
  /** Direzione di scorrimento. Default: "vertical". */
  orientation?: Orientation
  /** Classi per il viewport scorrevole interno. */
  viewportClassName?: string
  /** Ref al viewport (l'elemento che scorre davvero). */
  viewportRef?: React.Ref<HTMLDivElement>
}

const MIN_THUMB = 24

export function ScrollArea({
  className,
  children,
  orientation = "vertical",
  viewportClassName,
  viewportRef,
  ...props
}: ScrollAreaProps) {
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const content = React.useRef<HTMLDivElement | null>(null)
  const vThumb = React.useRef<HTMLDivElement | null>(null)
  const hThumb = React.useRef<HTMLDivElement | null>(null)
  const [overflow, setOverflow] = React.useState({ v: false, h: false })
  const [scrolling, setScrolling] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const showV = orientation !== "horizontal"
  const showH = orientation !== "vertical"

  const update = React.useCallback(() => {
    const el = viewport.current
    if (!el) return
    const { scrollTop, scrollLeft, scrollHeight, scrollWidth, clientHeight, clientWidth } = el
    const v = showV && scrollHeight > clientHeight + 1
    const h = showH && scrollWidth > clientWidth + 1
    setOverflow((prev) => (prev.v === v && prev.h === h ? prev : { v, h }))
    if (vThumb.current && v) {
      const track = vThumb.current.parentElement!.clientHeight
      const size = Math.max((clientHeight / scrollHeight) * track, MIN_THUMB)
      const pos = (scrollTop / (scrollHeight - clientHeight)) * (track - size)
      vThumb.current.style.height = `${size}px`
      vThumb.current.style.transform = `translate3d(0, ${pos}px, 0)`
    }
    if (hThumb.current && h) {
      const track = hThumb.current.parentElement!.clientWidth
      const size = Math.max((clientWidth / scrollWidth) * track, MIN_THUMB)
      const pos = (scrollLeft / (scrollWidth - clientWidth)) * (track - size)
      hThumb.current.style.width = `${size}px`
      hThumb.current.style.transform = `translate3d(${pos}px, 0, 0)`
    }
  }, [showV, showH])

  React.useLayoutEffect(() => {
    update()
    const ro = new ResizeObserver(update)
    if (viewport.current) ro.observe(viewport.current)
    if (content.current) ro.observe(content.current)
    return () => ro.disconnect()
  }, [update])

  // Aggiorna i thumb anche quando cambiano le dimensioni delle barre stesse
  React.useLayoutEffect(update, [overflow, update])

  React.useEffect(() => () => clearTimeout(timer.current), [])

  const onScroll = () => {
    update()
    setScrolling(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setScrolling(false), 700)
  }

  const setViewportRef = (node: HTMLDivElement | null) => {
    viewport.current = node
    if (typeof viewportRef === "function") viewportRef(node)
    else if (viewportRef) (viewportRef as React.RefObject<HTMLDivElement | null>).current = node
  }

  const startDrag = (axis: "v" | "h") => (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewport.current
    const thumb = axis === "v" ? vThumb.current : hThumb.current
    if (!el || !thumb || e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const track = thumb.parentElement!
    const startPointer = axis === "v" ? e.clientY : e.clientX
    const startScroll = axis === "v" ? el.scrollTop : el.scrollLeft
    const trackLen = axis === "v" ? track.clientHeight : track.clientWidth
    const thumbLen = axis === "v" ? thumb.offsetHeight : thumb.offsetWidth
    const scrollRange = axis === "v" ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth
    const ratio = scrollRange / Math.max(trackLen - thumbLen, 1)
    thumb.setPointerCapture(e.pointerId)
    thumb.dataset.dragging = ""
    const move = (ev: PointerEvent) => {
      const delta = (axis === "v" ? ev.clientY : ev.clientX) - startPointer
      if (axis === "v") el.scrollTop = startScroll + delta * ratio
      else el.scrollLeft = startScroll + delta * ratio
    }
    const up = (ev: PointerEvent) => {
      thumb.releasePointerCapture(ev.pointerId)
      delete thumb.dataset.dragging
      thumb.removeEventListener("pointermove", move)
      thumb.removeEventListener("pointerup", up)
      thumb.removeEventListener("pointercancel", up)
    }
    thumb.addEventListener("pointermove", move)
    thumb.addEventListener("pointerup", up)
    thumb.addEventListener("pointercancel", up)
  }

  // Click sulla traccia: salta alla posizione cliccata
  const jump = (axis: "v" | "h") => (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewport.current
    if (!el || e.target !== e.currentTarget) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = axis === "v" ? (e.clientY - rect.top) / rect.height : (e.clientX - rect.left) / rect.width
    el.scrollTo({
      [axis === "v" ? "top" : "left"]:
        ratio * (axis === "v" ? el.scrollHeight : el.scrollWidth) - (axis === "v" ? el.clientHeight : el.clientWidth) / 2,
      behavior: "smooth",
    })
  }

  const barBase =
    "absolute z-10 flex touch-none p-[2px] opacity-0 transition-opacity duration-200 motion-reduce:transition-none select-none group-hover/scroll-area:opacity-100 group-focus-within/scroll-area:opacity-100 data-[scrolling]:opacity-100"
  const thumbBase =
    "relative rounded-full bg-muted-foreground/25 transition-colors duration-150 hover:bg-muted-foreground/45 data-[dragging]:bg-brand/70 dark:bg-muted-foreground/30 dark:hover:bg-muted-foreground/50 before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-6 before:min-w-6 before:-translate-1/2"

  return (
    <div data-slot="scroll-area" className={cn("group/scroll-area relative overflow-hidden", className)} {...props}>
      <div
        ref={setViewportRef}
        data-slot="scroll-area-viewport"
        tabIndex={0}
        onScroll={onScroll}
        className={cn(
          "size-full rounded-[inherit] outline-none transition-[color,box-shadow] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "focus-visible:ring-4 focus-visible:ring-brand/25",
          showV ? "overflow-y-auto" : "overflow-y-hidden",
          showH ? "overflow-x-auto" : "overflow-x-hidden",
          viewportClassName
        )}
      >
        <div ref={content} className={cn("min-w-full", showH && "w-max")}>
          {children}
        </div>
      </div>

      {overflow.v && (
        <div
          data-slot="scroll-area-scrollbar"
          data-orientation="vertical"
          data-scrolling={scrolling || undefined}
          aria-hidden="true"
          onPointerDown={jump("v")}
          className={cn(barBase, "top-0 right-0 h-full w-2.5 border-l border-l-transparent", overflow.h && "h-[calc(100%-0.625rem)]")}
        >
          <div ref={vThumb} data-slot="scroll-area-thumb" onPointerDown={startDrag("v")} className={cn(thumbBase, "w-full")} />
        </div>
      )}
      {overflow.h && (
        <div
          data-slot="scroll-area-scrollbar"
          data-orientation="horizontal"
          data-scrolling={scrolling || undefined}
          aria-hidden="true"
          onPointerDown={jump("h")}
          className={cn(barBase, "bottom-0 left-0 h-2.5 w-full flex-col border-t border-t-transparent", overflow.v && "w-[calc(100%-0.625rem)]")}
        >
          <div ref={hThumb} data-slot="scroll-area-thumb" onPointerDown={startDrag("h")} className={cn(thumbBase, "h-full")} />
        </div>
      )}
    </div>
  )
}
