# Prompto UI

Componenti React + Tailwind CSS v4 **gratis e open source** (licenza MIT).
Copia il codice, copia il prompt AI o installa con la CLI.

**Sito:** https://gpingitoredev.github.io/prompto-ui/

```bash
npx shadcn@latest add https://gpingitoredev.github.io/prompto-ui/r/button.json
```

## Perché Prompto UI

- **Il codice è tuo**: nessun pacchetto da installare, copi il componente e lo modifichi.
- **Prompt AI per ogni componente**: incollalo in Claude, Cursor o v0 per ricrearlo in qualsiasi framework.
- **Compatibile con la CLI di shadcn**: il registry in `public/r/` segue lo stesso formato.
- **Blocchi e dashboard**: schermate complete pronte da copiare.
- **Tutto in italiano**, tema chiaro e scuro.

## Sviluppo

```bash
npm install
npm run dev      # rigenera il registry e avvia il sito
npm run build    # build di produzione in dist/
```

## Struttura

```
src/components/ui/<nome>.tsx      il componente (il file che l'utente copia)
src/registry/examples/<nome>.tsx  la demo mostrata nella documentazione
src/registry/meta/<nome>.json     titolo, categoria, descrizione, requisiti per il prompt AI
src/registry/blocks/<nome>.tsx    blocchi/schermate complete (dashboard, login…)
src/site/                         il sito di documentazione
scripts/build-registry.mjs        genera public/r/*.json e public/llms.txt
```

## Aggiungere un componente

1. Crea `src/components/ui/<nome>.tsx`
2. Crea `src/registry/meta/<nome>.json` (`"type": "ui"`)
3. Crea la demo in `src/registry/examples/<nome>.tsx` (export default)

Per un blocco: `src/registry/blocks/<nome>.tsx` + meta con `"type": "block"`.

Strategia e modello di business: [STRATEGIA.md](STRATEGIA.md).

Ispirato da [shadcn/ui](https://ui.shadcn.com) (MIT). Progetto indipendente, non affiliato.
