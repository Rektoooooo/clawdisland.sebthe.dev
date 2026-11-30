import icon from "../assets/icon.png";
import { Container } from "../components/layout";
import { BOW, GITHUB, STAYAWAKE } from "../lib/links";

const LINKS = [
  { label: "GitHub", href: GITHUB },
  { label: "Bow", href: BOW },
  { label: "StayAwake", href: STAYAWAKE },
];

export function Footer() {
  return (
    <footer>
      <Container className="py-12 md:py-16">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <a href="#top" className="inline-flex items-center gap-2.5" aria-label="Clawd Island, back to the top">
              <img src={icon} alt="" width={28} height={28} className="size-7 rounded-[7px]" />
              <span className="font-display text-lg font-[550] tracking-[-0.02em]">Clawd Island</span>
            </a>
            <p className="mt-3 text-sm text-muted-foreground">Free and open source (MIT)</p>
          </div>
          <ul className="flex gap-6 text-sm font-medium">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink/90 transition-colors hover:text-ink/55"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-10 max-w-3xl text-xs leading-5 text-muted-foreground/80">
          Inspired by Vibe Island. Not affiliated with Anthropic or Vibe Island. Claude and Claude Code are trademarks
          of Anthropic.
        </p>
      </Container>
    </footer>
  );
}
