import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function CardDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Accedi al tuo account</CardTitle>
        <CardDescription>Inserisci la tua email per accedere</CardDescription>
        <CardAction>
          <Button variant="link" className="px-0">Registrati</Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="grid gap-2">
          <Label htmlFor="card-email">Email</Label>
          <Input id="card-email" type="email" placeholder="mario@esempio.it" />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center">
            <Label htmlFor="card-password">Password</Label>
            <a href="#" className="ml-auto text-sm underline-offset-4 hover:underline">Password dimenticata?</a>
          </div>
          <Input id="card-password" type="password" />
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button className="w-full">Accedi</Button>
        <Button variant="outline" className="w-full">Accedi con Google</Button>
      </CardFooter>
    </Card>
  )
}
