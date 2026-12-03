import { Fact } from "../components/Fact";
import { Container } from "../components/layout";
import { Logo } from "../components/Logo";
import { LEGAL, LEGAL_PAGES, legalHref } from "../lib/legal";
import { AIRFLOW, BOW, PERSONAL_SITE } from "../lib/links";
import { BUY_URL, DOWNLOAD_URL, ISSUES_URL, PORTAL_URL } from "../lib/product";

type Link = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: Link[] }[] = [
  {
    title: "Clawd Island",
    links: [
      { label: "Download", href: DOWNLOAD_URL },
      { label: "What’s new", href: "/changelog/" },
      { label: "Buy a license", href: BUY_URL, external: true },
      { label: "Find your license key", href: PORTAL_URL, external: true },
      { label: "Report a problem", href: ISSUES_URL, external: true },
    ],
  },
  { title: "Legal", links: LEGAL_PAGES.map((p) => ({ label: p.label, href: legalHref(p.slug) })) },
  {
    title: "More",
    links: [
      { label: "Bow", href: BOW, external: true },
      { label: "Airflow", href: AIRFLOW, external: true },
      { label: "sebthe.dev", href: PERSONAL_SITE, external: true },
    ],
  },
];

/** `home` is where the logo goes: the top of the home page, or the home page from a legal page. */
export function Footer({ home = "#top" }: { home?: string }) {
  return (
    <footer>
      <Container className="py-12 md:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <Logo
            href={home}
            label={home === "#top" ? "Clawd Island, back to the top" : "Clawd Island home"}
            className="w-fit"
          />
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 md:gap-x-16">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-medium tracking-[0.04em] text-muted-foreground uppercase">{col.title}</h2>
                <ul className="mt-3.5 flex flex-col gap-2.5 text-sm font-medium">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        {...(l.external ? { target: "_blank", rel: "noopener" } : {})}
                        className="text-ink/90 transition-colors hover:text-ink/55"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-12 max-w-3xl space-y-2 text-xs leading-5 text-muted-foreground/80">
          <p>
            Clawd Island is an independent app. It isn't affiliated with or endorsed by Anthropic. Claude and Claude
            Code are trademarks of Anthropic, PBC.
          </p>
          <p>
            © {LEGAL.year} <Fact value={LEGAL.seller} />
          </p>
        </div>
      </Container>
    </footer>
  );
}
