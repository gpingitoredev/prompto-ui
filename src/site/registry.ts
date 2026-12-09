import type { ComponentType } from "react"

export type Meta = {
  name: string
  title: string
  type: "ui" | "block"
  category: string
  description: string
  spec: string[]
  dependencies?: string[]
  registryDependencies?: string[]
  new?: boolean
  /** Sottogruppo (es. per la categoria AI: Input, Conversazione, Ragionamento, Agenti, Voce, Output) */
  group?: string
}

const metaFiles = import.meta.glob<Meta>("../registry/meta/*.json", { eager: true, import: "default" })
const uiSources = import.meta.glob<string>("../components/ui/*.tsx", { eager: true, query: "?raw", import: "default" })
const blockSources = import.meta.glob<string>("../registry/blocks/*.tsx", { eager: true, query: "?raw", import: "default" })
const exampleSources = import.meta.glob<string>("../registry/examples/*.tsx", { eager: true, query: "?raw", import: "default" })
const examples = import.meta.glob<ComponentType>("../registry/examples/*.tsx", { eager: true, import: "default" })
const blocks = import.meta.glob<ComponentType>("../registry/blocks/*.tsx", { eager: true, import: "default" })
export const utilsSource = Object.values(import.meta.glob<string>("../lib/utils.ts", { eager: true, query: "?raw", import: "default" }))[0]

export const all = Object.values(metaFiles).sort((a, b) => a.title.localeCompare(b.title, "it"))
export const components = all.filter((m) => m.type === "ui")
export const blockList = all.filter((m) => m.type === "block")

export const UI_CATEGORIES = ["AI", "Italia", "Effetti", "Azioni", "Form", "Visualizzazione", "Feedback", "Overlay", "Navigazione", "Layout", "Dati"]
export const BLOCK_CATEGORIES = ["Dashboard", "Autenticazione", "Marketing", "Applicazione"]

export function byCategory(list: Meta[], order: string[]) {
  const groups = new Map<string, Meta[]>()
  for (const c of order) groups.set(c, [])
  for (const m of list) {
    if (!groups.has(m.category)) groups.set(m.category, [])
    groups.get(m.category)!.push(m)
  }
  return [...groups].filter(([, l]) => l.length)
}

export const sourceOf = (m: Meta) =>
  (m.type === "ui" ? uiSources[`../components/ui/${m.name}.tsx`] : blockSources[`../registry/blocks/${m.name}.tsx`]) ?? ""
export const exampleSourceOf = (name: string) => exampleSources[`../registry/examples/${name}.tsx`] ?? ""
export const ExampleOf = (name: string) => examples[`../registry/examples/${name}.tsx`]
export const BlockOf = (name: string) => blocks[`../registry/blocks/${name}.tsx`]
