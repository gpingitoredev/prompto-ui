import { useState } from "react"
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis } from "recharts"
import { ArrowRight, ArrowUpRight, BellRing, CreditCard, Minus, MoreHorizontal, Plus, Search, Send, TrendingUp } from "lucide-react"
import { Accordion, AccordionItem } from "@/components/ui/accordion"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

const months = [
  { m: "Dic", v: 186 }, { m: "Gen", v: 305 }, { m: "Feb", v: 237 }, { m: "Mar", v: 342 }, { m: "Apr", v: 209 }, { m: "Mag", v: 264 },
]
const revenue = [
  { d: 1, v: 400 }, { d: 2, v: 300 }, { d: 3, v: 520 }, { d: 4, v: 470 }, { d: 5, v: 610 }, { d: 6, v: 560 }, { d: 7, v: 740 }, { d: 8, v: 690 }, { d: 9, v: 880 },
]

function KitCard() {
  return (
    <Card className="gap-4">
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm">Pulsante <ArrowRight /></Button>
          <Button size="sm" variant="secondary">Secondario</Button>
          <Button size="sm" variant="outline">Contorno</Button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Nome" className="pl-9" aria-label="Nome" />
        </div>
        <Textarea placeholder="Messaggio" aria-label="Messaggio" />
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <Badge>Badge</Badge>
            <Badge variant="secondary">Secondario</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox defaultChecked aria-label="Seleziona" />
            <Switch defaultChecked aria-label="Attiva" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ContributionsCard() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Andamento contributi</CardTitle>
        <CardDescription>Attività degli ultimi 6 mesi</CardDescription>
      </CardHeader>
      <CardContent className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={months} margin={{ top: 4, left: 0, right: 0, bottom: 0 }}>
            <XAxis dataKey="m" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} className="[&_text]:fill-muted-foreground" />
            <Bar dataKey="v" radius={8} className="fill-foreground/80" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">Prossimo</p>
          <p className="mt-1 font-semibold">Giugno 2026</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">Piano</p>
          <p className="mt-1 font-semibold">Accelerato</p>
        </div>
      </CardFooter>
    </Card>
  )
}

function GoalCard() {
  const [goal, setGoal] = useState(350)
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Imposta un obiettivo</CardTitle>
        <CardDescription>Definisci il tuo traguardo e ti aiutiamo a risparmiare con costanza.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-2">
          <Label htmlFor="h-goal">Nome obiettivo</Label>
          <Input id="h-goal" placeholder="es. Auto nuova, anticipo casa" />
        </div>
        <div className="flex items-center justify-center gap-4 py-2">
          <Button variant="outline" size="icon" className="rounded-full" aria-label="Diminuisci" onClick={() => setGoal((g) => Math.max(50, g - 50))}><Minus /></Button>
          <div className="text-center">
            <div className="text-5xl font-bold tracking-tighter tabular-nums">€{goal}</div>
            <div className="text-xs text-muted-foreground uppercase">al mese</div>
          </div>
          <Button variant="outline" size="icon" className="rounded-full" aria-label="Aumenta" onClick={() => setGoal((g) => g + 50)}><Plus /></Button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-2"><Label htmlFor="h-amount">Importo</Label><Input id="h-amount" defaultValue="€15.000" /></div>
          <div className="grid gap-2"><Label htmlFor="h-date">Scadenza</Label><Input id="h-date" defaultValue="Dic 2027" /></div>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button className="w-full">Crea obiettivo</Button>
        <Button variant="ghost" className="w-full">Annulla</Button>
      </CardFooter>
    </Card>
  )
}

function RevenueCard() {
  return (
    <Card className="gap-2 pb-0">
      <CardHeader>
        <CardDescription>Ricavi totali</CardDescription>
        <CardTitle className="text-3xl font-semibold tabular-nums">€15.231,89</CardTitle>
        <CardAction><Badge variant="outline"><TrendingUp /> +20,1%</Badge></CardAction>
      </CardHeader>
      <div className="h-24">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenue} margin={{ top: 8, left: 0, right: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="home-rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke="var(--chart-2)" strokeWidth={2} fill="url(#home-rev)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

function TeamCard() {
  const people = [
    { n: "Sofia Davis", e: "sofia@esempio.it", r: "Proprietaria", img: 47 },
    { n: "Luca Moretti", e: "luca@esempio.it", r: "Sviluppatore", img: 12 },
    { n: "Chiara Romano", e: "chiara@esempio.it", r: "Fatturazione", img: 32 },
  ]
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Membri del team</CardTitle>
        <CardDescription>Invita i colleghi a collaborare.</CardDescription>
        <CardAction><Button size="icon-sm" variant="ghost" aria-label="Altro"><MoreHorizontal /></Button></CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        {people.map((p) => (
          <div key={p.n} className="flex items-center gap-3">
            <Avatar src={`https://i.pravatar.cc/96?img=${p.img}`} fallback={p.n[0]} className="size-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-none">{p.n}</p>
              <p className="truncate text-sm text-muted-foreground">{p.e}</p>
            </div>
            <Badge variant="secondary">{p.r}</Badge>
          </div>
        ))}
      </CardContent>
      <CardFooter className="justify-between border-t pt-4 [.border-t]:pt-4">
        <AvatarGroup>
          {[5, 8, 15, 20].map((i) => <Avatar key={i} src={`https://i.pravatar.cc/64?img=${i}`} fallback="·" className="size-7" />)}
        </AvatarGroup>
        <Button size="sm" variant="outline">Invita</Button>
      </CardFooter>
    </Card>
  )
}

function NotificationsCard() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Notifiche</CardTitle>
        <CardDescription>Hai 3 messaggi non letti.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center gap-4 rounded-lg border p-4">
          <BellRing className="size-5" />
          <div className="flex-1">
            <p className="text-sm font-medium">Notifiche push</p>
            <p className="text-sm text-muted-foreground">Invia al dispositivo.</p>
          </div>
          <Switch defaultChecked aria-label="Notifiche push" />
        </div>
        {[
          ["La tua chiamata è confermata.", "1 ora fa"],
          ["Hai un nuovo messaggio!", "2 ore fa"],
        ].map(([t, d]) => (
          <div key={t} className="grid grid-cols-[10px_1fr] items-start">
            <span className="flex size-2 translate-y-1.5 rounded-full bg-sky-500" />
            <div className="grid gap-1">
              <p className="text-sm leading-none font-medium">{t}</p>
              <p className="text-sm text-muted-foreground">{d}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function ChatCard() {
  return (
    <Card className="gap-4">
      <CardHeader className="flex items-center gap-3">
        <Avatar src="https://i.pravatar.cc/96?img=36" fallback="EM" className="size-9" />
        <div>
          <CardTitle className="text-sm">Elena Marchetti</CardTitle>
          <CardDescription>elena@esempio.it</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        <div className="w-max max-w-[80%] rounded-2xl bg-muted px-3 py-2">Ciao, come posso aiutarti?</div>
        <div className="ml-auto w-max max-w-[80%] rounded-2xl bg-primary px-3 py-2 text-primary-foreground">Ho un problema con il mio account.</div>
        <div className="w-max max-w-[80%] rounded-2xl bg-muted px-3 py-2">Certo! Qual è il problema?</div>
      </CardContent>
      <CardFooter className="gap-2">
        <Input placeholder="Scrivi un messaggio…" aria-label="Messaggio" />
        <Button size="icon" aria-label="Invia"><Send /></Button>
      </CardFooter>
    </Card>
  )
}

function PaymentCard() {
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Metodo di pagamento</CardTitle>
        <CardDescription>Aggiungi un nuovo metodo al tuo account.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Tabs defaultValue="carta">
          <TabsList className="w-full">
            <TabsTrigger value="carta"><CreditCard /> Carta</TabsTrigger>
            <TabsTrigger value="paypal">PayPal</TabsTrigger>
            <TabsTrigger value="bonifico">Bonifico</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="grid gap-2"><Label htmlFor="h-holder">Intestatario</Label><Input id="h-holder" placeholder="Mario Rossi" /></div>
        <div className="grid gap-2"><Label htmlFor="h-card">Numero carta</Label><Input id="h-card" placeholder="1234 1234 1234 1234" /></div>
        <div className="flex items-center gap-2">
          <Checkbox id="h-save" defaultChecked />
          <Label htmlFor="h-save" className="font-normal">Salva per i prossimi acquisti</Label>
        </div>
      </CardContent>
      <CardFooter><Button className="w-full">Continua</Button></CardFooter>
    </Card>
  )
}

function FaqCard() {
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardTitle>Domande frequenti</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion>
          <AccordionItem title="È gratis anche per uso commerciale?" defaultOpen>
            <p className="text-muted-foreground">Sì, licenza MIT: usalo dove vuoi.</p>
          </AccordionItem>
          <AccordionItem title="Funziona con Next.js?">
            <p className="text-muted-foreground">Sì, e con Vite, Remix, Astro e qualsiasi progetto React.</p>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}

function UpgradeCard() {
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">Spazio di archiviazione <ArrowUpRight className="size-4 text-muted-foreground" /></CardTitle>
        <CardDescription>Hai usato 7,8 GB su 10 GB.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex h-2 overflow-hidden rounded-full bg-muted">
          <div className="w-[45%] bg-chart-1" />
          <div className="w-[22%] bg-chart-2" />
          <div className="w-[11%] bg-chart-4" />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-1" /> Foto</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-2" /> Documenti</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-4" /> Video</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function HomeExamples() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="flex flex-col gap-4"><KitCard /><TeamCard /><UpgradeCard /></div>
      <div className="flex flex-col gap-4"><ContributionsCard /><NotificationsCard /></div>
      <div className="flex flex-col gap-4"><GoalCard /><FaqCard /></div>
      <div className="flex flex-col gap-4"><RevenueCard /><ChatCard /><PaymentCard /></div>
    </div>
  )
}
