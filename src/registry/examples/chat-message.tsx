import { ChatMessage, ChatMessageActions, ChatMessageContent, ChatTypingIndicator } from "@/components/ui/chat-message"

const answer = `Ecco una funzione per **formattare un importo in euro** secondo le convenzioni italiane:

\`\`\`ts
export function formatEuro(valore: number) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
  }).format(valore)
}
\`\`\`

Alcune note:
- \`Intl.NumberFormat\` gestisce già il separatore delle migliaia (\`.\`) e dei decimali (\`,\`)
- Il simbolo **€** viene posizionato dopo l'importo, come previsto in Italia
- Per importi interi puoi aggiungere \`minimumFractionDigits: 0\``

const short = `Aggiungi \`maximumFractionDigits: 0\` alle opzioni di **Intl.NumberFormat**:

> \`formatEuro(1250)\` diventa *1.250 €* invece di *1.250,00 €*.`

export default function ChatMessageDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <ChatMessage from="user" name="Giulia" time="14:32" avatar={<span>GR</span>}>
        <ChatMessageContent>Come formatto un importo in euro in TypeScript?</ChatMessageContent>
      </ChatMessage>

      <ChatMessage from="assistant" name="Prompto" time="14:32" avatar={<PromptoMark />}>
        <ChatMessageContent markdown={answer} />
        <ChatMessageActions content={answer} onRegenerate={() => {}} />
      </ChatMessage>

      <ChatMessage from="user" name="Giulia" time="14:34" avatar={<span>GR</span>}>
        <ChatMessageContent>Perfetto, e se volessi mostrarlo senza decimali?</ChatMessageContent>
      </ChatMessage>

      <ChatMessage from="assistant" name="Prompto" time="14:34" avatar={<PromptoMark />}>
        <ChatMessageContent markdown={short} />
        <ChatMessageActions content={short} onRegenerate={() => {}} feedback="up" alwaysVisible />
      </ChatMessage>

      <ChatMessage from="assistant" name="Prompto" avatar={<PromptoMark />}>
        <ChatTypingIndicator />
      </ChatMessage>
    </div>
  )
}

function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}
