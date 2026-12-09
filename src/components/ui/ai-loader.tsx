import * as React from "react"
import { cn } from "@/lib/utils"

export type AiLoaderVariant = "orb" | "shimmer" | "dots" | "pulse-ring"
export type AiLoaderSize = "sm" | "md" | "lg"

export interface AiLoaderLabels {
  thinking: string
  searching: string
  writing: string
  /** Nome accessibile quando non c'è testo visibile */
  working: string
}

export const aiLoaderLabelsIt: AiLoaderLabels = {
  thinking: "Sto pensando…",
  searching: "Cerco sul web…",
  writing: "Scrivo…",
  working: "L'assistente sta elaborando",
}

const CSS = `
@keyframes prompto-ai-breathe{0%,100%{transform:scale(.92)}50%{transform:scale(1.04)}}
@keyframes prompto-ai-spin{to{transform:rotate(360deg)}}
@keyframes prompto-ai-blob{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(12%,-10%) scale(1.1)}66%{transform:translate(-10%,8%) scale(.9)}}
@keyframes prompto-ai-halo{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:.7;transform:scale(1.15)}}
@keyframes prompto-ai-shine{from{background-position:120% 0}to{background-position:-120% 0}}
@keyframes prompto-ai-msg{from{opacity:0;transform:translateY(55%);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes prompto-ai-dot{0%,80%,100%{transform:translateY(0) scale(.85);opacity:.45}40%{transform:translateY(-45%) scale(1);opacity:1}}
@keyframes prompto-ai-ring{0%{transform:scale(.45);opacity:.9}100%{transform:scale(1.6);opacity:0}}
@media (prefers-reduced-motion:reduce){[data-slot=ai-loader] *{animation:none!important}}
`

const SIZES: Record<AiLoaderSize, { orb: number; dot: number; ring: number; text: string }> = {
  sm: { orb: 20, dot: 5, ring: 18, text: "text-[13px]" },
  md: { orb: 32, dot: 7, ring: 26, text: "text-sm" },
  lg: { orb: 56, dot: 9, ring: 40, text: "text-base" },
}

export interface AiLoaderProps extends React.ComponentProps<"div"> {
  variant?: AiLoaderVariant
  size?: AiLoaderSize
  /** Messaggi che ruotano (shimmer) o testo accanto all'indicatore. Default: pensando → cerco → scrivo */
  messages?: string[]
  /** Intervallo di rotazione in ms. Default 2400 */
  interval?: number
  /** Mostra il messaggio accanto a orb, dots e pulse-ring */
  showLabel?: boolean
  labels?: Partial<AiLoaderLabels>
}

export function AiLoader({
  variant = "orb",
  size = "md",
  messages: messagesProp,
  interval = 2400,
  showLabel,
  labels: labelsProp,
  className,
  ...props
}: AiLoaderProps) {
  const labels = { ...aiLoaderLabelsIt, ...labelsProp }
  const messages = messagesProp ?? [labels.thinking, labels.searching, labels.writing]
  const [index, setIndex] = React.useState(0)
  const s = SIZES[size]
  const rotating = (variant === "shimmer" || showLabel) && messages.length > 1

  React.useEffect(() => {
    if (!rotating) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const t = window.setInterval(() => setIndex((i) => (i + 1) % messages.length), reduce ? interval * 1.5 : interval)
    return () => window.clearInterval(t)
  }, [rotating, interval, messages.length])

  const message = messages[index % messages.length] ?? labels.working
  const text = variant === "shimmer" || showLabel

  return (
    <div
      data-slot="ai-loader"
      data-variant={variant}
      role="status"
      aria-live="polite"
      aria-label={text ? undefined : labels.working}
      className={cn("inline-flex items-center gap-2.5 text-muted-foreground", s.text, className)}
      {...props}
    >
      <style href="prompto-ai-loader" precedence="prompto">
        {CSS}
      </style>

      {variant === "orb" && <Orb size={s.orb} />}

      {variant === "dots" && (
        <span aria-hidden className="flex items-center" style={{ gap: s.dot * 0.6, height: s.dot * 2.4 }}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.85_0.1_290),var(--brand)_70%)] shadow-[0_2px_6px_-1px_color-mix(in_oklch,var(--brand)_60%,transparent)]"
              style={{ width: s.dot, height: s.dot, animation: `prompto-ai-dot 1.2s ${i * 0.16}s infinite cubic-bezier(.45,0,.55,1)` }}
            />
          ))}
        </span>
      )}

      {variant === "pulse-ring" && (
        <span aria-hidden className="relative flex items-center justify-center" style={{ width: s.ring, height: s.ring }}>
          {[0, 1].map((i) => (
            <span
              key={i}
              className="absolute inset-0 rounded-full border-[1.5px] border-brand/70 bg-brand/[0.06]"
              style={{ animation: `prompto-ai-ring 1.8s ${i * 0.9}s infinite cubic-bezier(.2,.6,.3,1)` }}
            />
          ))}
          <span className="relative size-[40%] rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.85_0.1_290),var(--brand)_65%)] shadow-[inset_0_1px_1px_rgb(255_255_255/0.5),0_0_12px_var(--brand)]" style={{ animation: "prompto-ai-breathe 1.8s ease-in-out infinite" }} />
        </span>
      )}

      {text && (
        <span className="relative inline-grid overflow-hidden">
          <span
            key={index}
            className={cn(
              "font-medium tracking-[-0.005em] whitespace-nowrap [grid-area:1/1] motion-safe:[animation:prompto-ai-msg_.45s_cubic-bezier(.2,.8,.2,1)]",
              variant === "shimmer" &&
                "bg-[linear-gradient(100deg,var(--muted-foreground)_35%,var(--foreground)_48%,var(--brand)_52%,var(--muted-foreground)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent motion-safe:[animation:prompto-ai-msg_.45s_cubic-bezier(.2,.8,.2,1),prompto-ai-shine_2.2s_linear_infinite]"
            )}
          >
            {message}
          </span>
        </span>
      )}
    </div>
  )
}

/** Sfera violet morbida che "respira": tre blob sfocati che ruotano dentro un guscio luminoso. */
function Orb({ size }: { size: number }) {
  return (
    <span aria-hidden className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        className="absolute -inset-[35%] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand)_45%,transparent),transparent_65%)] blur-md"
        style={{ animation: "prompto-ai-halo 3.2s ease-in-out infinite" }}
      />
      <span
        className="relative size-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,oklch(0.85_0.1_290),var(--brand)_55%,oklch(0.38_0.2_285))] shadow-[inset_0_-2px_6px_rgb(0_0_0/0.25),inset_0_2px_4px_rgb(255_255_255/0.45),0_4px_14px_-4px_var(--brand)]"
        style={{ animation: "prompto-ai-breathe 3.2s ease-in-out infinite" }}
      >
        <span className="absolute inset-0" style={{ animation: "prompto-ai-spin 6s linear infinite" }}>
          <span className="absolute top-[8%] left-[10%] size-[60%] rounded-full bg-[oklch(0.78_0.16_320)] opacity-70 mix-blend-screen blur-[3px]" style={{ animation: "prompto-ai-blob 4s ease-in-out infinite" }} />
          <span className="absolute right-[6%] bottom-[8%] size-[55%] rounded-full bg-[oklch(0.7_0.17_250)] opacity-70 mix-blend-screen blur-[3px]" style={{ animation: "prompto-ai-blob 5s ease-in-out -1.5s infinite reverse" }} />
        </span>
        <span className="absolute top-[14%] left-[22%] h-[22%] w-[34%] rotate-[-20deg] rounded-full bg-white/55 blur-[2px]" />
      </span>
    </span>
  )
}
