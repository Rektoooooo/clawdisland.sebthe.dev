import { useEffect, useState } from "react";
import { ArrowUpRight, Menu as MenuIcon, X } from "lucide-react";
import { Logo } from "./Logo";
import { Actions, DownloadButton } from "./Buttons";
import { Container, cx } from "./layout";
import { LedClock } from "./led";

type NavEntry = { label: string; href: string };

export const NAV: NavEntry[] = [
  { label: "Features", href: "#story" },
  { label: "Clawd", href: "#clawd" },
  { label: "Shortcuts", href: "#shortcuts" },
  { label: "Privacy", href: "#privacy" },
  { label: "What’s new", href: "/changelog/" },
];

const isExternal = (href: string) => href.startsWith("http");
const linkClass = "flex h-9 items-center px-0.5 text-sm font-medium text-ink/90 transition-colors hover:text-ink/55";

function NavLinks() {
  return (
    <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 whitespace-nowrap lg:flex xl:gap-10">
      {NAV.map((entry) => (
        <li key={entry.label}>
          <a
            href={entry.href}
            {...(isExternal(entry.href) ? { target: "_blank", rel: "noreferrer" } : {})}
            className={linkClass}
          >
            {entry.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-[60] flex animate-fade-up flex-col bg-background [animation-duration:0.25s] lg:hidden"
    >
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Logo />
        <button type="button" onClick={onClose} aria-label="Close menu" className="-mr-2 p-2">
          <X className="size-5" />
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-4 pt-4 pb-10 sm:px-6">
        {NAV.map((entry) => (
          <div key={entry.label} className="border-b border-white/6 py-4">
            <a
              href={entry.href}
              onClick={onClose}
              {...(isExternal(entry.href) ? { target: "_blank", rel: "noreferrer" } : {})}
              className="flex items-center gap-1 font-display text-xl font-medium"
            >
              {entry.label}
              {isExternal(entry.href) && <ArrowUpRight className="size-4 text-ink/50" />}
            </a>
          </div>
        ))}
        <Actions className="mt-8" />
      </nav>
    </div>
  );
}

function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <>
      <Logo />
      <NavLinks />
      <div className="flex items-center gap-2">
        <DownloadButton size="sm" label="Download" className="hidden sm:inline-flex" />
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
          className="-mr-2 p-2 lg:hidden"
        >
          <MenuIcon className="size-5.5" strokeWidth={1.75} />
        </button>
      </div>
      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} />}
    </>
  );
}

/** The nav that lives at the top of the hero, on the page background. */
export function HeroNav() {
  return (
    <nav aria-label="Main" className="relative z-30 font-display">
      <Container className="relative flex h-14 items-center justify-between gap-4">
        <NavBar />
      </Container>
    </nav>
  );
}

/**
 * The dark glass nav that takes over once the hero nav has scrolled away. It overlaps the last 56px
 * of the hero (so it adds no gap) and stays invisible until it is actually stuck to the top.
 */
export function StickyNav({ heroId = "top" }: { heroId?: string }) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), {
      rootMargin: "-56px 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, [heroId]);

  return (
    <nav
      aria-label="Main"
      aria-hidden={!stuck}
      inert={!stuck}
      className={cx(
        "sticky top-0 z-50 -mt-14 w-full border-b border-white/6 bg-background/80 font-display backdrop-blur-xl transition-[opacity,transform] duration-200",
        stuck ? "opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
      )}
    >
      {/* Hidden until stuck: its Clawd rests meanwhile. */}
      <LedClock.Provider value={{ paused: !stuck }}>
        <Container className="relative flex h-14 items-center justify-between gap-4">
          <NavBar />
        </Container>
      </LedClock.Provider>
    </nav>
  );
}
