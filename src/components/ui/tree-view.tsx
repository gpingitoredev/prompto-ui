import * as React from "react"
import { ChevronRight, File as FileIcon, FileCode, FileImage, FileJson, FileText, Folder, FolderOpen } from "lucide-react"
import { cn } from "@/lib/utils"

export interface TreeNode {
  id: string
  name: string
  children?: TreeNode[]
  /** Icona personalizzata (altrimenti cartella o icona in base all'estensione). */
  icon?: React.ReactNode
  /** Contenuto a destra della riga (badge, conteggio…). */
  meta?: React.ReactNode
  disabled?: boolean
}

export interface TreeViewProps extends Omit<React.ComponentProps<"ul">, "onSelect"> {
  data: TreeNode[]
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  selectedId?: string | null
  defaultSelectedId?: string | null
  onSelect?: (node: TreeNode) => void
  /** Etichetta accessibile dell'albero. */
  label?: string
  /** Mostra le linee guida di indentazione (default true). */
  guides?: boolean
}

type Flat = { node: TreeNode; level: number; parentId: string | null }

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? ""
  if (["ts", "tsx", "js", "jsx", "css", "html", "py", "go", "rs"].includes(ext)) return FileCode
  if (ext === "json") return FileJson
  if (["md", "mdx", "txt"].includes(ext)) return FileText
  if (["png", "jpg", "jpeg", "svg", "webp", "gif", "ico"].includes(ext)) return FileImage
  return FileIcon
}

const INDENT = 16

export function TreeView({
  data,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  selectedId: selectedProp,
  defaultSelectedId = null,
  onSelect,
  label = "Esplora file",
  guides = true,
  className,
  ...props
}: TreeViewProps) {
  const [expandedInternal, setExpandedInternal] = React.useState(defaultExpanded)
  const [selectedInternal, setSelectedInternal] = React.useState(defaultSelectedId)
  const expanded = React.useMemo(() => new Set(expandedProp ?? expandedInternal), [expandedProp, expandedInternal])
  const selectedId = selectedProp !== undefined ? selectedProp : selectedInternal
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const treeRef = React.useRef<HTMLUListElement>(null)
  const typeahead = React.useRef({ text: "", time: 0 })

  const visible = React.useMemo(() => {
    const out: Flat[] = []
    const walk = (nodes: TreeNode[], level: number, parentId: string | null) => {
      for (const node of nodes) {
        out.push({ node, level, parentId })
        if (node.children && expanded.has(node.id)) walk(node.children, level + 1, node.id)
      }
    }
    walk(data, 1, null)
    return out
  }, [data, expanded])

  const tabId = (focusedId && visible.some((v) => v.node.id === focusedId) ? focusedId : null) ?? selectedId ?? visible[0]?.node.id

  const setExpanded = (ids: Set<string>) => {
    const arr = Array.from(ids)
    if (expandedProp === undefined) setExpandedInternal(arr)
    onExpandedChange?.(arr)
  }
  const toggle = (id: string, open?: boolean) => {
    const next = new Set(expanded)
    const shouldOpen = open ?? !next.has(id)
    if (shouldOpen) next.add(id)
    else next.delete(id)
    setExpanded(next)
  }
  const select = (node: TreeNode) => {
    if (node.disabled) return
    if (selectedProp === undefined) setSelectedInternal(node.id)
    onSelect?.(node)
  }
  const focus = (id: string) => {
    setFocusedId(id)
    treeRef.current?.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"]`)?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const index = visible.findIndex((v) => v.node.id === tabId)
    const current = visible[index]
    if (!current) return
    const { node } = current
    const hasChildren = !!node.children?.length
    let handled = true

    switch (e.key) {
      case "ArrowDown":
        if (visible[index + 1]) focus(visible[index + 1].node.id)
        break
      case "ArrowUp":
        if (visible[index - 1]) focus(visible[index - 1].node.id)
        break
      case "ArrowRight":
        if (hasChildren && !expanded.has(node.id)) toggle(node.id, true)
        else if (hasChildren) focus(node.children![0].id)
        break
      case "ArrowLeft":
        if (hasChildren && expanded.has(node.id)) toggle(node.id, false)
        else if (current.parentId) focus(current.parentId)
        break
      case "Home":
        focus(visible[0].node.id)
        break
      case "End":
        focus(visible[visible.length - 1].node.id)
        break
      case "Enter":
      case " ":
        select(node)
        if (hasChildren && e.key === "Enter") toggle(node.id)
        break
      case "*": {
        const siblings = visible.filter((v) => v.parentId === current.parentId && v.node.children?.length)
        const next = new Set(expanded)
        siblings.forEach((s) => next.add(s.node.id))
        setExpanded(next)
        break
      }
      default:
        handled = false
        if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const now = Date.now()
          const t = typeahead.current
          t.text = now - t.time > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase()
          t.time = now
          const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)]
          const match = order.find((v) => v.node.name.toLowerCase().startsWith(t.text))
          if (match) {
            focus(match.node.id)
            handled = true
          }
        }
    }
    if (handled) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const renderNodes = (nodes: TreeNode[], level: number): React.ReactNode =>
    nodes.map((node, i) => {
      const hasChildren = !!node.children?.length
      const isOpen = hasChildren && expanded.has(node.id)
      const isSelected = selectedId === node.id
      const Icon = hasChildren ? (isOpen ? FolderOpen : Folder) : fileIcon(node.name)

      return (
        <li
          key={node.id}
          role="treeitem"
          data-tree-id={node.id}
          aria-level={level}
          aria-setsize={nodes.length}
          aria-posinset={i + 1}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-selected={isSelected}
          aria-disabled={node.disabled || undefined}
          tabIndex={tabId === node.id ? 0 : -1}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusedId(node.id)
          }}
          className="rounded-lg outline-none [&:focus-visible>div]:ring-4 [&:focus-visible>div]:ring-brand/25"
        >
          <div
            data-selected={isSelected || undefined}
            onClick={(e) => {
              e.stopPropagation()
              focus(node.id)
              select(node)
              if (hasChildren) toggle(node.id)
            }}
            style={{ paddingLeft: (level - 1) * INDENT + 6 }}
            className={cn(
              "group/row relative flex h-8 cursor-pointer items-center gap-1.5 rounded-lg pr-2 text-sm text-foreground/85 transition-[background-color,color,box-shadow] duration-150 ease-out select-none",
              "hover:bg-accent hover:text-foreground dark:hover:bg-accent/60",
              "data-selected:bg-brand/[0.08] data-selected:text-foreground data-selected:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent)] data-selected:hover:bg-brand/[0.12]",
              "dark:data-selected:bg-brand/15 dark:data-selected:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_32%,transparent)]",
              node.disabled && "pointer-events-none opacity-45"
            )}
          >
            {isSelected && (
              <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-brand shadow-[0_0_8px_var(--brand)]" />
            )}
            <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground/70 transition-colors group-hover/row:text-foreground" aria-hidden>
              {hasChildren && (
                <ChevronRight
                  className={cn(
                    "size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                    isOpen && "rotate-90"
                  )}
                  strokeWidth={2.5}
                />
              )}
            </span>
            <span
              aria-hidden
              className={cn(
                "flex size-4 shrink-0 items-center justify-center text-muted-foreground transition-colors [&_svg]:size-4",
                hasChildren && !node.icon && "[&_svg]:fill-current/12",
                isOpen && "text-foreground/70",
                isSelected && "text-brand"
              )}
            >
              {node.icon ?? <Icon />}
            </span>
            <span className={cn("truncate", (isSelected || hasChildren) && "font-medium", isSelected && "font-semibold")}>{node.name}</span>
            {node.meta && <span className="ml-auto shrink-0 pl-2 text-xs text-muted-foreground tabular-nums">{node.meta}</span>}
          </div>
          {isOpen && (
            <ul
              role="group"
              style={{ "--guide": `${(level - 1) * INDENT + 13}px` } as React.CSSProperties}
              className={cn(
                "relative motion-safe:animate-in",
                guides && "before:absolute before:inset-y-1 before:left-(--guide) before:w-px before:rounded-full before:transition-colors before:duration-200",
                guides && (node.children!.some((c) => c.id === selectedId) ? "before:bg-brand/45" : "before:bg-border/80")
              )}
            >
              {renderNodes(node.children!, level + 1)}
            </ul>
          )}
        </li>
      )
    })

  return (
    <ul
      ref={treeRef}
      role="tree"
      aria-label={label}
      data-slot="tree-view"
      onKeyDown={onKeyDown}
      className={cn("flex flex-col text-sm", className)}
      {...props}
    >
      {renderNodes(data, 1)}
    </ul>
  )
}
