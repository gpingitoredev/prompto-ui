import { Header } from "@/site/header"
import { Home } from "@/site/home"
import { DocsLayout } from "@/site/docs"
import { BlockFullView, BlocksPage } from "@/site/blocks"
import { useRoute } from "@/site/router"
import { Logo, useTheme } from "@/site/shared"
import { href } from "@/site/router"
import { SITE } from "@/site/config"
import { I18nProvider, useT } from "@/site/i18n"

export default function App() {
  return (
    <I18nProvider>
      <Site />
    </I18nProvider>
  )
}

function Site() {
  const t = useT()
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
      <footer className="border-t">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
          <div className="flex flex-col gap-3">
            <Logo showText />
            <p className="max-w-xs text-sm text-muted-foreground">
              {t.footer.tagline}
            </p>
          </div>
          {[
            [t.footer.product, [[t.nav.components, href("componenti")], [t.nav.explore, href("docs", "esplora")], [t.nav.blocks, href("blocchi")]]],
            [t.footer.resources, [[t.footer.intro, href("docs")], [t.footer.install, href("docs", "installazione")], [t.footer.prompts, href("docs", "prompt-ai")]]],
            [t.footer.community, [["GitHub", SITE.repo], [t.header.sponsor, SITE.sponsor]]],
          ].map(([title, links]) => (
            <div key={title as string} className="flex flex-col gap-2 text-sm">
              <p className="mb-1 font-medium">{title as string}</p>
              {(links as string[][]).map(([l, url]) => (
                <a key={l} href={url} className="text-muted-foreground transition-colors hover:text-foreground" {...(url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                  {l}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t">
          <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground md:flex-row md:px-6">
            <p>© {new Date().getFullYear()} {SITE.name} · {t.footer.license}</p>
            <p>{t.footer.inspired}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
