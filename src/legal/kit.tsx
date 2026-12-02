import type { ReactNode } from "react";

/** "Changes and law" → "changes-and-law". */
const anchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

/** A heading and its text; its id is the heading, so a part can be linked to. */
export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section id={anchor(title)} className="scroll-mt-20">
      <h2 className="font-display text-xl leading-7 font-medium tracking-[-0.015em] text-ink md:text-[22px]">
        {title}
      </h2>
      <div className="mt-3 space-y-3.5">{children}</div>
    </section>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2.5 pl-5 marker:text-white/25">{children}</ul>;
}

/** The lead-in of a list item or paragraph. */
export function B({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-ink">{children}</strong>;
}

/** A path, command or setting as it's written on your Mac. Long paths may break anywhere on a phone. */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-[5px] bg-white/[0.06] px-1.5 py-px font-mono text-[0.86em] [overflow-wrap:anywhere] text-ink/85">
      {children}
    </code>
  );
}

/** A link out of the site, in the site's dotted style. */
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="font-medium text-brand-content underline decoration-brand/40 decoration-dotted underline-offset-3 hover:decoration-brand"
    >
      {children}
    </a>
  );
}
