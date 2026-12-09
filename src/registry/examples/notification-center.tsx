import { useState } from "react"
import { Rocket, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NotificationCenter } from "@/components/ui/notification-center"
import type { NotificationItem } from "@/components/ui/notification-center"

const min = 60 * 1000

function initialNotifications(): NotificationItem[] {
  const now = Date.now()
  return [
    {
      id: "1",
      initials: "GR",
      title: <><strong className="font-medium">Giulia Rossi</strong> ha commentato “Nuova landing page”</>,
      description: "Ottimo lavoro! Riduciamo un po' lo spazio sopra il titolo?",
      time: now - 3 * min,
    },
    {
      id: "2",
      initials: "MC",
      title: <><strong className="font-medium">Marco Conti</strong> ti ha invitato nel progetto <strong className="font-medium">Aurora</strong></>,
      time: now - 47 * min,
      action: (
        <>
          <Button size="sm" className="h-7 px-2.5 text-xs">Accetta</Button>
          <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs">Rifiuta</Button>
        </>
      ),
    },
    {
      id: "3",
      icon: <Rocket />,
      title: <>Il deploy di <strong className="font-medium">prompto-web</strong> è online</>,
      description: "Produzione · commit a3f9c21",
      time: now - 5 * 60 * min,
      read: true,
    },
    {
      id: "4",
      icon: <ShieldCheck />,
      title: "Nuovo accesso da Chrome su macOS",
      description: "Milano, Italia. Se non sei stato tu, cambia la password.",
      time: now - 26 * 60 * min,
      read: true,
    },
    {
      id: "5",
      initials: "LB",
      title: <><strong className="font-medium">Luca Bianchi</strong> ha completato “Revisione testi”</>,
      time: now - 4 * 24 * 60 * min,
      read: true,
    },
  ]
}

export default function NotificationCenterDemo() {
  const [items, setItems] = useState(initialNotifications)

  const addOne = () =>
    setItems((list) => [
      {
        id: crypto.randomUUID(),
        initials: "SF",
        title: <><strong className="font-medium">Sara Ferri</strong> ti ha menzionato in “Roadmap 2027”</>,
        description: "@tu puoi dare un'occhiata alle stime del Q1?",
        time: Date.now(),
      },
      ...list,
    ])

  return (
    <div className="flex w-full max-w-lg items-center justify-between rounded-2xl bg-card px-4 py-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="flex items-center gap-2.5">
        <div className="flex size-8 items-center justify-center rounded-[10px] bg-brand font-display text-sm font-bold text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_4px_12px_-4px_var(--brand)]">P</div>
        <span className="text-sm font-medium">Prompto</span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={addOne}>Simula notifica</Button>
        <NotificationCenter
          notifications={items}
          onMarkRead={(id) => setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))}
          onMarkAllRead={() => setItems((list) => list.map((n) => ({ ...n, read: true })))}
          onItemClick={() => {}}
          footer={<Button variant="ghost" size="sm" className="w-full">Vedi tutte le notifiche</Button>}
        />
      </div>
    </div>
  )
}
