# Lo stile Prompto

Prompto UI non vuole sembrare shadcn con un altro nome. Questo documento descrive i tratti che rendono
un componente riconoscibile come "Prompto". Ogni nuovo componente deve rispettarli.

## I cinque tratti

1. **Inchiostro e luce** — superfici neutre e fredde, un solo colore (violet `--brand`) usato come *luce*:
   selezione, focus, stato attivo. Mai come riempimento decorativo di grandi aree.
2. **Campi morbidi** — i campi di input non hanno il classico bordo grigio: sono superfici leggermente
   incassate (`bg-muted/50` + anello interno sottile). Al focus diventano chiari con un alone violet.
3. **Rilievo fisico** — pulsanti e card hanno un filo di luce sul bordo superiore (`inset 0 1px 0`)
   e ombre stratificate e morbide. In dark mode il filo di luce resta, l'ombra sparisce.
4. **Curve generose** — controlli `rounded-[10px]`, card `rounded-2xl`, pillole `rounded-full` per badge
   e chip. Niente angoli vivi.
5. **Movimento tattile** — pressione `active:scale-[0.98]`, transizioni 150–200 ms con easing morbido,
   sempre disattivate con `prefers-reduced-motion`.

## Ricette Tailwind

| Elemento | Classi chiave |
|---|---|
| Focus | `focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:border-brand` |
| Campo | `bg-muted/50 border border-transparent shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted/70 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]` |
| Pulsante primario | `bg-primary text-primary-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.12),transparent)] shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_1px_2px_rgb(0_0_0/0.2),0_4px_12px_-4px_rgb(0_0_0/0.25)]` |
| Pulsante brand | `bg-brand text-brand-foreground` + stessa luce + `shadow-[…,0_8px_24px_-8px_var(--brand)]` |
| Card | `rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]` |
| Popover / menu | come la card, `rounded-xl`, `p-1.5`, voci `rounded-lg`, voce attiva `bg-accent` |
| Selezionato | `bg-brand text-brand-foreground` o `text-brand` + `bg-brand/10` |
| Badge | pillola `rounded-full`, tinta tenue (`bg-brand/10 text-brand ring-1 ring-inset ring-brand/20`) |
| Titoli | `font-display font-semibold tracking-[-0.02em]` |

## Tipografia

- **Plus Jakarta Sans** per l'interfaccia (geometrica, calda, leggibile).
- **Montserrat** per titoli e numeri grandi (`font-display`).
- **Geist Mono** per codice e valori tabellari tecnici.
