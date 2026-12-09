import { Header } from "@/site/header"
import { Home } from "@/site/home"
import { DocsLayout } from "@/site/docs"
import { BlockFullView, BlocksPage } from "@/site/blocks"
import { AiPage } from "@/site/ai"
import { useRoute } from "@/site/router"
import { GithubIcon, Logo, useTheme } from "@/site/shared"
import { href } from "@/site/router"
import { SITE } from "@/site/config"
import { I18nProvider, useI18n, useT } from "@/site/i18n"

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
  else if (section === "ai") page = <AiPage />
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
            <MadeBy />
            <p>{t.footer.inspired}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

const AUTHOR = "gpingitoredev"

/** Firma dell'autore: "Made with ♥ by" + avatar GitHub + icona GitHub */
function MadeBy() {
  const { lang } = useI18n()
  return (
    <a
      href={`https://github.com/${AUTHOR}`}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 rounded-full bg-card py-1 pr-3 pl-1 text-[13px] text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-[box-shadow,transform] duration-200 hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,transparent),0_6px_20px_-8px_var(--brand)] motion-safe:hover:-translate-y-px"
    >
      <img
        src={`https://github.com/${AUTHOR}.png?size=64`}
        alt=""
        width={24}
        height={24}
        loading="lazy"
        className="size-6 rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.08)]"
      />
      <span className="text-muted-foreground">
        {lang === "it" ? "Fatto con" : "Made with"}{" "}
        <span aria-label={lang === "it" ? "amore" : "love"} className="inline-block text-brand motion-safe:group-hover:animate-pulse">♥</span>{" "}
        {lang === "it" ? "da" : "by"}
      </span>
      <span className="font-semibold">@{AUTHOR}</span>
      <GithubIcon className="size-4 opacity-70 transition-opacity group-hover:opacity-100" />
    </a>
  )
}
