import { useState } from "react"
import { ThemeCustomizer, defaultThemeConfig, type ThemeConfig } from "@/components/ui/theme-customizer"

export default function ThemeCustomizerDemo() {
  const [theme, setTheme] = useState<ThemeConfig>({ ...defaultThemeConfig })
  return (
    <div className="grid w-full max-w-4xl gap-3">
      <ThemeCustomizer value={theme} onValueChange={setTheme} />
      <p className="text-center font-mono text-xs text-muted-foreground">
        hue {Math.round(theme.hue)} · chroma {theme.chroma.toFixed(2)} · radius {theme.radius}rem · {theme.mode === "dark" ? "scuro" : "chiaro"}
      </p>
    </div>
  )
}
