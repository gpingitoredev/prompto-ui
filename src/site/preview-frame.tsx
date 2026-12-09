import { useLayoutEffect, useRef, useState } from "react"

/**
 * Anteprima di una demo dentro una card (Esplora, pagina AI).
 * - La demo è disegnata alla sua larghezza naturale (`designWidth`), non schiacciata.
 * - Si rimpicciolisce per stare nella card, ma mai sotto `minScale` (resta leggibile).
 * - Se è ancora troppo alta, si allinea in alto e sfuma in basso invece di diventare minuscola.
 * Il genitore deve essere `relative` con un'altezza definita.
 */
export function PreviewFrame({ children, designWidth = 560, minScale = 0.6 }: { children: React.ReactNode; designWidth?: number; minScale?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 1, overflow: false })

  useLayoutEffect(() => {
    const b = box.current
    const i = inner.current
    if (!b || !i) return
    const measure = () => {
      const pad = 32 // respiro attorno alla demo
      const bw = b.clientWidth - pad
      const bh = b.clientHeight - pad
      const w = Math.max(i.scrollWidth, 1)
      const h = Math.max(i.scrollHeight, 1)
      const byWidth = Math.min(1, bw / w)
      // in altezza non scendiamo sotto minScale (a meno che la larghezza non lo imponga)
      const scale = Math.min(byWidth, Math.max(bh / h, Math.min(minScale, byWidth)))
      setFit({ scale, overflow: h * scale > bh + 1 })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(b)
    ro.observe(i)
    return () => ro.disconnect()
  }, [minScale])

  const { scale, overflow } = fit
  return (
    <div
      ref={box}
      className="absolute inset-0 overflow-hidden"
      style={overflow ? { maskImage: "linear-gradient(to bottom, black 76%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, black 76%, transparent)" } : undefined}
    >
      <div
        ref={inner}
        className="absolute left-1/2 flex justify-center"
        style={{
          width: designWidth,
          top: overflow ? 16 : "50%",
          transform: overflow ? `translateX(-50%) scale(${scale})` : `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: overflow ? "top center" : "center",
        }}
      >
        {children}
      </div>
    </div>
  )
}
