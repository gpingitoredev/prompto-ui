import type { ChatMessageLabels } from "@/components/ui/chat-message"
import type { ModelSelectorLabels } from "@/components/ui/model-selector"
import type { PromptInputLabels } from "@/components/ui/prompt-input"
import type { ReasoningLabels } from "@/components/ui/reasoning"
import type { StatCardLabels } from "@/components/ui/stat-card"
import type { SuggestionsLabels } from "@/components/ui/suggestions"
import type { ToolCallLabels } from "@/components/ui/tool-call"
import type { Lang } from "./i18n"

/* Testi inglesi dei componenti usati dal sito. In italiano si usano i default dei componenti. */

const nf = new Intl.NumberFormat("en-US")

const toolCall: ToolCallLabels = {
  status: { pending: "Pending", running: "Running", completed: "Completed", error: "Error" },
  input: "Parameters",
  output: "Result",
  outputPlaceholder: "Waiting for result…",
  copy: (l) => `Copy ${l.toLowerCase()}`,
  copied: (l) => `${l} copied`,
  announce: (name, status) => `${name}: ${status}`,
  duration: (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)} s`),
}

const reasoning: ReasoningLabels = {
  thinking: "Thinking…",
  thinkingAnnounce: "Reasoning in progress",
  thought: "Thought it through",
  thoughtFor: (s) => `Thought for ${s} second${s === 1 ? "" : "s"}`,
  region: "Reasoning",
}

const chatMessage: ChatMessageLabels = {
  actions: "Message actions",
  copy: "Copy",
  copied: "Copied",
  copiedAnnounce: "Message copied",
  regenerate: "Regenerate response",
  helpful: "Helpful",
  notHelpful: "Not helpful",
  typing: "The assistant is typing",
  codeFallbackLanguage: "code",
  codeCopy: "Copy",
  codeCopied: "Copied",
  codeCopyAria: "Copy code",
  codeCopiedAria: "Code copied",
}

const promptInput: PromptInputLabels = {
  dropFiles: "Drop files here",
  placeholder: "Ask anything…",
  message: "Message",
  attachments: "Attachments",
  removeAttachment: (n) => `Remove ${n}`,
  attachFile: "Attach file",
  dictate: "Dictate message",
  stopDictation: "Stop dictation",
  model: "Model",
  send: "Send message",
  sendTitle: "Send (Enter)",
  stopGeneration: "Stop generating",
  stopTitle: "Stop",
  limitExceeded: "Character limit exceeded",
  formatNumber: (n) => nf.format(n),
  formatBytes: (n) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`),
}

const suggestions: SuggestionsLabels = { group: "Suggestions" }

const modelSelector: ModelSelectorLabels = {
  placeholder: "Choose a model",
  model: "Model",
  badges: { fast: "Fast", capable: "Capable", cheap: "Cheap" },
  speed: "Speed",
  cost: "Cost",
  meter: (l, v, m) => `${l}: ${v} of ${m}`,
}

const statCard: StatCardLabels = {
  comparison: "vs last month",
  increase: "Increase of",
  decrease: "Decrease of",
  noChange: "No change",
  formatDelta: (d) => `${d > 0 ? "+" : ""}${d.toFixed(1)}%`,
}

const EN = { toolCall, reasoning, chatMessage, promptInput, suggestions, modelSelector, statCard }

/** Etichette da passare ai componenti: inglesi in "en", undefined (default italiani) in "it". */
export function componentLabels(lang: Lang): Partial<typeof EN> {
  return lang === "en" ? EN : {}
}
