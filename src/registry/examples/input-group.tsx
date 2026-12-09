import * as React from "react"
import { ArrowUpIcon, AtSignIcon, EyeIcon, EyeOffIcon, LinkIcon, PaperclipIcon, SearchIcon } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupClearButton,
  InputGroupCopyButton,
  InputGroupInput,
  InputGroupSelect,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"

export default function InputGroupExample() {
  const [query, setQuery] = React.useState("fatture marzo")
  const [showKey, setShowKey] = React.useState(false)
  const [username, setUsername] = React.useState("giulia.r")
  const taken = username.trim().toLowerCase() === "admin"

  return (
    <div className="grid w-full max-w-md gap-5">
      <InputGroup>
        <InputGroupInput
          type="search"
          aria-label="Cerca nei documenti"
          placeholder="Cerca nei documenti…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          {query ? (
            <InputGroupClearButton />
          ) : (
            <KbdGroup className="mr-2">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          )}
        </InputGroupAddon>
      </InputGroup>

      <div className="grid gap-2">
        <Label htmlFor="ig-sito">Sito web</Label>
        <InputGroup>
          <InputGroupAddon variant="segment">
            <InputGroupSelect aria-label="Protocollo" defaultValue="https://">
              <option>https://</option>
              <option>http://</option>
            </InputGroupSelect>
          </InputGroupAddon>
          <InputGroupInput id="ig-sito" placeholder="studio-rossi.it" defaultValue="studio-rossi.it" />
          <InputGroupAddon align="inline-end">
            <LinkIcon aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-3">
        <div className="grid gap-2">
          <Label htmlFor="ig-prezzo">Prezzo</Label>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>€</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput id="ig-prezzo" inputMode="decimal" defaultValue="1.250,00" className="tabular-nums" />
            <InputGroupAddon align="inline-end">
              <InputGroupText className="text-xs">IVA incl.</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="ig-peso">Peso</Label>
          <InputGroup>
            <InputGroupInput id="ig-peso" inputMode="decimal" defaultValue="2,4" className="tabular-nums" />
            <InputGroupAddon align="inline-end" variant="segment">
              <InputGroupText>kg</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ig-user">Nome utente</Label>
        <InputGroup>
          <InputGroupAddon>
            <AtSignIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            id="ig-user"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            aria-invalid={taken}
            aria-describedby="ig-user-hint"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText className="text-xs">.prompto.dev</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <p id="ig-user-hint" aria-live="polite" className={taken ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
          {taken ? "Questo nome è già in uso. Provane un altro." : "Prova a scrivere “admin” per vedere lo stato di errore."}
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ig-key">Chiave API</Label>
        <InputGroup>
          <InputGroupInput
            id="ig-key"
            readOnly
            type={showKey ? "text" : "password"}
            value="pk_live_7f3a9c21e8b44d0f"
            className="font-mono text-[13px]"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label={showKey ? "Nascondi chiave" : "Mostra chiave"} aria-pressed={showKey} onClick={() => setShowKey((v) => !v)}>
              {showKey ? <EyeOffIcon /> : <EyeIcon />}
            </InputGroupButton>
            <InputGroupCopyButton />
          </InputGroupAddon>
        </InputGroup>
      </div>

      <InputGroup>
        <InputGroupTextarea aria-label="Messaggio" placeholder="Scrivi un messaggio al team…" />
        <InputGroupAddon align="block-end" className="justify-between">
          <InputGroupButton size="icon-xs" aria-label="Allega file">
            <PaperclipIcon />
          </InputGroupButton>
          <InputGroupButton variant="brand" size="sm">
            Invia <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
