import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const features = ["Progetti illimitati", "Fino a 10 collaboratori", "Fatturazione elettronica SDI", "Supporto prioritario"]

export default function CardDemo() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Accedi al tuo account</CardTitle>
          <CardDescription>Bentornato! Inserisci le tue credenziali.</CardDescription>
          <CardAction>
            <Button variant="link" size="sm" className="px-0">Registrati</Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-2">
            <Label htmlFor="card-email">Email</Label>
            <Input id="card-email" type="email" placeholder="mario@esempio.it" autoComplete="email" />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center">
              <Label htmlFor="card-password">Password</Label>
              <a href="#" className="ml-auto rounded text-[13px] font-medium text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-4 focus-visible:ring-brand/25">
                Password dimenticata?
              </a>
            </div>
            <Input id="card-password" type="password" autoComplete="current-password" />
          </div>
        </CardContent>
        <CardFooter className="flex-col">
          <Button className="w-full">Accedi</Button>
          <Button variant="outline" className="w-full">Accedi con Google</Button>
        </CardFooter>
      </Card>

      <Card className="overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(80%_100%_at_50%_0%,color-mix(in_oklch,var(--brand)_14%,transparent),transparent)]" />
        <CardHeader className="relative">
          <CardTitle>Piano Studio</CardTitle>
          <CardDescription>Per team che crescono in fretta.</CardDescription>
          <CardAction>
            <Badge variant="brand">Consigliato</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="relative grid gap-5">
          <p className="flex items-baseline gap-1">
            <span className="font-display text-4xl font-semibold tracking-[-0.03em] tabular-nums">€ 29</span>
            <span className="text-sm text-muted-foreground">/ mese, IVA esclusa</span>
          </p>
          <ul className="grid gap-2.5 text-sm">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2.5">
                <span className="flex size-5 items-center justify-center rounded-full bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter className="border-t">
          <Button variant="brand" className="w-full">Prova gratis per 14 giorni</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
