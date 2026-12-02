import { DownloadButton } from "../components/Buttons";
import { Container } from "../components/layout";
import { Logo } from "../components/Logo";
import { Footer } from "../sections/Footer";
import { LEGAL, type LegalSlug } from "../lib/legal";
import { PAGES } from "./pages";

/** A legal page: the logo home and the download, one reading column, and the site's footer. */
export function LegalPage({ slug }: { slug: LegalSlug }) {
  const { title, body: Body } = PAGES[slug];
  return (
    // A short page still puts the footer at the bottom of the window.
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-white/6 font-display">
        <Container className="flex h-14 items-center justify-between gap-4">
          <Logo href="/" />
          <DownloadButton size="sm" label="Download" />
        </Container>
      </header>
      <main className="flex-1 border-b border-white/6">
        <Container>
          <article className="mx-auto max-w-2xl pt-14 pb-20 md:pt-20 md:pb-28">
            <h1 className="font-display text-4xl leading-[1.08] font-[450] tracking-[-0.035em] text-ink md:text-5xl">
              {title}
            </h1>
            <p className="mt-4 text-sm text-muted-foreground">Last updated {LEGAL.updated}</p>
            <div className="mt-10 space-y-10 text-[15px] leading-7 text-muted-foreground md:text-base md:leading-7">
              <Body />
            </div>
          </article>
        </Container>
      </main>
      <Footer home="/" />
    </div>
  );
}
