import { buttonSizes, downloadTone, pill } from "../components/buttonStyles";
import { downloadUrl, ISSUES_URL, MACOS_LINE, TRIAL_LINE } from "../lib/product";
import type { Block, Inline, Release } from "./feed";

/*
 * The changelog page's <main>, as static HTML: vite.config.ts puts it into changelog/index.html when the site
 * is built, so every release is in the page itself and /changelog/#1.0.1 lands on its entry. React isn't
 * involved, so everything that comes from the feed is escaped here. The timeline's rail and LEDs are in
 * changelog.css; Tailwind finds the classes below because they are written out whole.
 */

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Container in components/layout.tsx. */
const CONTAINER = "mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-12 xl:px-24";
/** InlineLink in components/typography.tsx. */
const LINK =
  "font-medium text-brand-content underline decoration-brand/40 decoration-dotted underline-offset-3 hover:decoration-brand";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function inline(content: Inline[]): string {
  return content
    .map((n) => {
      if (typeof n === "string") return esc(n);
      if (n.tag === "a")
        return `<a href="${esc(n.href)}" target="_blank" rel="noopener" class="${LINK}">${inline(n.children)}</a>`;
      if (n.tag === "b") return `<b class="font-medium text-ink">${inline(n.children)}</b>`;
      return `<i>${inline(n.children)}</i>`;
    })
    .join("");
}

/** The first paragraph is the release's intro; a paragraph after the list is a quieter footnote. */
function blocks(list: Block[]): string {
  let seenList = false;
  return list
    .map((b, i) => {
      if (b.tag === "ul") {
        seenList = true;
        const items = b.items.map((item) => `<li class="cl-item">${inline(item)}</li>`).join("");
        return `<ul class="mt-6 space-y-3 text-[15px] leading-7 text-muted-foreground md:text-base md:leading-7">${items}</ul>`;
      }
      const cls =
        i === 0
          ? "mt-3 text-[17px] leading-7 text-ink/80 md:text-lg md:leading-8"
          : seenList
            ? "mt-5 text-sm leading-6 text-muted-foreground"
            : "mt-4 text-[15px] leading-7 text-muted-foreground md:text-base";
      return `<p class="${cls}">${inline(b.children)}</p>`;
    })
    .join("");
}

/** A release's anchor: its version, kept to characters that need no escaping in a URL. */
export const anchor = (r: Release) => r.version.replace(/[^\w.-]/g, "-");

function entry(r: Release, latest: boolean): string {
  const id = anchor(r);
  const date = r.date
    ? `<time datetime="${r.date}" class="text-sm font-medium text-ink/85">${day.format(new Date(`${r.date}T00:00:00Z`))}</time>`
    : "";
  const badge = latest
    ? `<span class="inline-flex h-5 items-center gap-1.5 rounded-full bg-brand/12 px-2 text-[11px] font-medium tracking-[0.06em] text-brand-content uppercase ring-1 ring-brand/30 ring-inset"><span class="cl-badge-led" aria-hidden="true"></span>Latest</span>`
    : "";
  const download = latest
    ? `<div class="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">` +
      `<a href="${esc(downloadUrl(r.version))}" class="${pill} ${downloadTone} ${buttonSizes.md}">Download for Mac</a>` +
      `<div class="text-sm leading-6"><p class="text-ink/75">${esc(TRIAL_LINE)}</p><p class="text-muted-foreground">${esc(MACOS_LINE)}</p></div>` +
      `</div>`
    : "";
  const body = r.blocks.length
    ? blocks(r.blocks)
    : `<p class="mt-3 text-[15px] leading-7 text-muted-foreground md:text-base">No notes for this release.</p>`;
  return (
    `<li id="${esc(id)}" class="cl-entry${latest ? " is-latest" : ""}">` +
    `<span class="cl-node" aria-hidden="true"></span><span class="cl-rail" aria-hidden="true"></span>` +
    `<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 md:flex-col md:items-start md:pt-1.5">` +
    `${date}<span class="font-mono text-xs text-muted-foreground">v${esc(r.version)}</span>${badge}</div>` +
    `<div class="min-w-0">` +
    `<h2 class="mt-2.5 font-display text-2xl leading-8 font-[450] tracking-[-0.02em] text-ink md:mt-0 md:text-[28px] md:leading-9">` +
    `<a href="#${esc(id)}" class="group">${esc(r.title)}<span class="ml-2 text-brand-content opacity-0 transition-opacity group-hover:opacity-70 group-focus-visible:opacity-70" aria-hidden="true">#</span></a></h2>` +
    `${body}${download}</div></li>`
  );
}

export function renderChangelog(releases: Release[]): string {
  const list = releases.length
    ? `<ol class="cl-timeline mt-14 md:mt-20">${releases.map((r, i) => entry(r, i === 0)).join("")}</ol>`
    : `<p class="mt-14 text-muted-foreground">No releases yet.</p>`;
  return (
    `<main class="flex-1 overflow-x-clip border-b border-white/6"><div class="${CONTAINER}">` +
    `<div class="mx-auto max-w-4xl pt-14 pb-20 md:pt-20 md:pb-28">` +
    `<header class="max-w-2xl">` +
    `<p class="text-sm font-medium text-brand-content md:text-base">Changelog</p>` +
    `<h1 class="mt-3 font-display text-4xl leading-[1.08] font-[450] tracking-[-0.035em] text-ink md:text-5xl">What’s new</h1>` +
    `<p class="mt-4 text-base text-muted-foreground xl:text-lg">Every Clawd Island release, newest first. The app checks for updates once a day and installs them at a quiet moment.</p>` +
    `</header>${list}` +
    `<p class="cl-end text-sm leading-6 text-muted-foreground">Found a problem? Report it from the island’s menu, or ` +
    `<a href="${esc(ISSUES_URL)}" target="_blank" rel="noopener" class="${LINK}">open an issue on GitHub</a>.</p>` +
    `</div></div></main>`
  );
}
