import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function TabsDemo() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-sm">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>Modifica il tuo account. Clicca salva quando hai finito.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-2"><Label htmlFor="t-name">Nome</Label><Input id="t-name" defaultValue="Giulia Bianchi" /></div>
            <div className="grid gap-2"><Label htmlFor="t-user">Username</Label><Input id="t-user" defaultValue="@giuliab" /></div>
          </CardContent>
          <CardFooter><Button>Salva modifiche</Button></CardFooter>
        </Card>
      </TabsContent>
      <TabsContent value="password">
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Cambia la password. Dopo il salvataggio verrai disconnesso.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-2"><Label htmlFor="t-cur">Password attuale</Label><Input id="t-cur" type="password" /></div>
            <div className="grid gap-2"><Label htmlFor="t-new">Nuova password</Label><Input id="t-new" type="password" /></div>
          </CardContent>
          <CardFooter><Button>Salva password</Button></CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
