import { Fragment, type ReactNode } from "react";
import { cx } from "./layout";

/**
 * Geist and Geist Mono have no glyph for the modifier symbols (⌃ ⌘ ⌥ ⇧ ↩), so the browser would pick
 * an arbitrary fallback (or show ^). They are always set in the system font, which has them.
 */
const SYMBOLS = /([⌃⌘⌥⇧↩⎋⌫⇥↑↓←→])/g;
const SYMBOL_ONLY = /^[⌃⌘⌥⇧↩⎋⌫⇥↑↓←→]+$/;

export function Sym({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("font-system", className)}>{children}</span>;
}

/** Wraps the modifier symbols in a string in `Sym`; anything else passes through. */
export function symbolize(content: ReactNode): ReactNode {
  if (typeof content !== "string") return content;
  return content
    .split(SYMBOLS)
    .map((part, i) => (SYMBOL_ONLY.test(part) ? <Sym key={i}>{part}</Sym> : <Fragment key={i}>{part}</Fragment>));
}

export function ChevronRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cx("size-4", className)}>
      <path d="m9.5 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Small coral label that introduces a section. With `href` it is a link with a chevron. */
export function Eyebrow({ href, children, className }: { href?: string; children: ReactNode; className?: string }) {
  const base = "inline-flex items-center gap-1.5 text-sm font-medium text-brand-content md:text-base";
  if (!href) return <p className={cx(base, className)}>{children}</p>;
  const external = href.startsWith("http");
  return (
    <p className={className}>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        className={cx(
          base,
          "group gap-0.5 decoration-brand/50 decoration-dotted decoration-2 underline-offset-4 hover:underline",
        )}
      >
        {children}
        <ChevronRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </a>
    </p>
  );
}

/** Inline link with a dotted underline. */
export function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="inline-block font-medium text-brand-content underline decoration-brand/40 decoration-dotted underline-offset-3 hover:decoration-brand"
    >
      {children}
    </a>
  );
}

export function H2({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <h2
      className={cx(
        "font-display text-3xl leading-9 font-[450] tracking-display text-ink sm:text-4xl sm:leading-11 xl:text-display-md xl:leading-12",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export function H3({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <h3
      className={cx(
        "font-display text-2xl leading-8 font-medium tracking-display text-ink xl:text-3xl xl:leading-10",
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function Lead({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cx("text-base text-muted-foreground xl:text-lg", className)}>{symbolize(children)}</p>;
}

/** Eyebrow, H2 and Lead as one block. */
export function SectionHeader({
  eyebrow,
  title,
  lead,
  center,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <header className={cx("max-w-2xl", center && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className={cx("mb-3", center && "justify-center")}>{eyebrow}</Eyebrow>}
      <H2>{title}</H2>
      {lead && <Lead className="mt-4">{lead}</Lead>}
    </header>
  );
}

/** Card caption: a light lead-in followed by muted text. */
export function Caption({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="px-5 py-5">
      <p className="text-sm text-muted-foreground xl:text-base">
        <span className="font-medium text-ink">{title}</span> {children}
      </p>
    </div>
  );
}

/** A dark keycap. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cx(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-white/10 bg-surface-2 px-1.5 font-mono text-xs font-medium text-ink/85 shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_1px_0_rgba(0,0,0,0.6)]",
        typeof children === "string" && SYMBOL_ONLY.test(children) && "font-system",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
