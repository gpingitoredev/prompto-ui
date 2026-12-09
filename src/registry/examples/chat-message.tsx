import { Sparkles } from "lucide-react"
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

export default function ChatMessageDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <ChatMessage from="user" name="Giulia" time="14:32" avatar={<span>GR</span>}>
        <ChatMessageContent>Come formatto un importo in euro in TypeScript?</ChatMessageContent>
      </ChatMessage>

      <ChatMessage from="assistant" name="Prompto" time="14:32" avatar={<Sparkles />}>
        <ChatMessageContent markdown={answer} />
        <ChatMessageActions content={answer} onRegenerate={() => {}} />
      </ChatMessage>

      <ChatMessage from="assistant" name="Prompto" avatar={<Sparkles />}>
        <ChatTypingIndicator />
      </ChatMessage>
    </div>
  )
}
