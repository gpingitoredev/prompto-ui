import { Header } from "@/site/header"
import { Home } from "@/site/home"
import { DocsLayout } from "@/site/docs"
import { BlockFullView, BlocksPage } from "@/site/blocks"
import { useRoute } from "@/site/router"
import { useTheme } from "@/site/shared"
import { SITE } from "@/site/config"

export default function App() {
  const route = useRoute()
  const [dark, setDark] = useTheme()
  const [section, a, b] = route

  if (section === "blocchi" && a === "vista" && b) return <BlockFullView name={b} />

  let page
  if (!section) page = <Home />
  else if (section === "docs" || section === "componenti") page = <DocsLayout route={route} />
  else if (section === "blocchi") page = <BlocksPage category={a} />
  else page = <Home />

  return (
    <div className="relative flex min-h-svh flex-col">
      <Header route={route} dark={dark} setDark={setDark} />
      <div className="flex-1">{page}</div>
      <footer className="border-t py-6">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 text-sm text-muted-foreground md:flex-row md:px-6">
          <p>
            Creato con cura e rilasciato con licenza MIT. Codice su{" "}
            <a href={SITE.repo} className="font-medium underline underline-offset-4" target="_blank" rel="noreferrer">GitHub</a>.
          </p>
          <p>Ispirato da shadcn/ui · non affiliato</p>
        </div>
      </footer>
    </div>
  )
}
