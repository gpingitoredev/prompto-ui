import { Bell, KeyRound, UserRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function TabsDemo() {
  return (
    <div className="grid w-full max-w-md gap-10">
      <Tabs defaultValue="account">
        <TabsList aria-label="Impostazioni profilo" className="w-full">
          <TabsTrigger value="account"><UserRound />Account</TabsTrigger>
          <TabsTrigger value="password"><KeyRound />Password</TabsTrigger>
          <TabsTrigger value="avvisi"><Bell />Avvisi</TabsTrigger>
        </TabsList>
        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle>Il tuo account</CardTitle>
              <CardDescription>Nome e username sono visibili ai membri del team.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2"><Label htmlFor="t-name">Nome</Label><Input id="t-name" defaultValue="Giulia Bianchi" /></div>
              <div className="grid gap-2"><Label htmlFor="t-user">Username</Label><Input id="t-user" defaultValue="@giuliab" /></div>
            </CardContent>
            <CardFooter className="justify-end gap-2"><Button variant="ghost">Annulla</Button><Button>Salva modifiche</Button></CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>Cambia password</CardTitle>
              <CardDescription>Dopo il salvataggio verrai disconnesso dagli altri dispositivi.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2"><Label htmlFor="t-cur">Password attuale</Label><Input id="t-cur" type="password" autoComplete="current-password" /></div>
              <div className="grid gap-2"><Label htmlFor="t-new">Nuova password</Label><Input id="t-new" type="password" autoComplete="new-password" /></div>
            </CardContent>
            <CardFooter className="justify-end"><Button variant="brand">Aggiorna password</Button></CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="avvisi">
          <Card>
            <CardHeader>
              <CardTitle>Notifiche</CardTitle>
              <CardDescription>Scegli cosa vuoi ricevere via email.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {[
                ["Menzioni e risposte", true],
                ["Riepilogo settimanale", true],
                ["Novità del prodotto", false],
              ].map(([label, on]) => (
                <label key={String(label)} className="flex items-center justify-between gap-4 text-sm font-medium">
                  {label}
                  <Switch defaultChecked={Boolean(on)} aria-label={String(label)} />
                </label>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Tabs defaultValue="tutti">
        <TabsList variant="underline" aria-label="Filtra progetti">
          <TabsTrigger value="tutti">Tutti <Badge variant="secondary" className="h-5 px-1.5 tabular-nums">24</Badge></TabsTrigger>
          <TabsTrigger value="attivi">Attivi <Badge className="h-5 px-1.5 tabular-nums">8</Badge></TabsTrigger>
          <TabsTrigger value="archiviati">Archiviati</TabsTrigger>
          <TabsTrigger value="bozze" disabled>Bozze</TabsTrigger>
        </TabsList>
        <TabsContent value="tutti" className="text-sm text-muted-foreground">24 progetti nell’area di lavoro “Studio Aurora”.</TabsContent>
        <TabsContent value="attivi" className="text-sm text-muted-foreground">8 progetti con attività negli ultimi 7 giorni.</TabsContent>
        <TabsContent value="archiviati" className="text-sm text-muted-foreground">Nessun progetto archiviato di recente.</TabsContent>
      </Tabs>
    </div>
  )
}
