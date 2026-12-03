/**
 * The changelog's data, read from the update feed (public/appcast.xml) when the site is built. Each release's
 * notes are the app's own releases/<version>.html, the same HTML its update window shows. Still, only h2, p,
 * ul, li, b, i and a are kept, an http(s) `href` is the one attribute that survives, and anything else is
 * unwrapped to its text (script and style go with their content). Pure: no fs and no DOM, so vite.config.ts
 * runs it at build time.
 */

export type Inline = string | { tag: "b" | "i"; children: Inline[] } | { tag: "a"; href: string; children: Inline[] };
export type Block = { tag: "p"; children: Inline[] } | { tag: "ul"; items: Inline[][] };

export type Release = {
  version: string;
  build: string;
  /** The day it was published, yyyy-mm-dd in UTC (empty if the feed's date can't be read). */
  date: string;
  /** The notes' <h2> without the "Clawd Island " prefix ("1.0.1: Places"), or the version without notes. */
  title: string;
  /** The notes after the <h2>, in order, without the "Found a problem?" paragraph (the page has its own). */
  blocks: Block[];
};

type El = { tag: string; href?: string; children: Node[] };
type Node = string | El;

const KEEP = new Set(["h2", "p", "ul", "li", "b", "i", "a"]);
const INLINE = new Set(["b", "i"]);
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, e: string) => {
    if (e[0] !== "#") return ENTITIES[e.toLowerCase()] ?? whole;
    const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

/** An element's text, with CDATA sections taken as they are and everything else entity-decoded. */
function xmlText(s: string): string {
  return s
    .split(/(<!\[CDATA\[[\s\S]*?\]\]>)/)
    .map((part) => (part.startsWith("<![CDATA[") ? part.slice(9, -3) : decode(part)))
    .join("");
}

function field(item: string, name: string): string {
  const m = item.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? xmlText(m[1]).trim() : "";
}

/** Only links to web pages: no javascript:, data: or relative URLs. */
function hrefOf(attrs: string): string | undefined {
  const m = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i);
  const href = m ? decode(m[1] ?? m[2] ?? m[3]).trim() : "";
  return /^https?:\/\/[^\s]+$/i.test(href) ? href : undefined;
}

/** The notes HTML as a tree of the kept elements. */
function parseHtml(html: string): Node[] {
  const root: El = { tag: "", children: [] };
  const stack: El[] = [root];
  const top = () => stack[stack.length - 1];
  const src = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|template|iframe|object|svg|math|textarea|title)\b[\s\S]*?<\/\1\s*>/gi, "");
  for (const [, close, name, attrs, text] of src.matchAll(/<(\/?)([a-z][\w-]*)([^>]*)>|([^<]+|<)/gi)) {
    if (text !== undefined) {
      top().children.push(decode(text));
      continue;
    }
    const tag = name.toLowerCase();
    if (!KEEP.has(tag)) continue;
    if (close) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const el: El = { tag, children: [] };
    if (tag === "a") el.href = hrefOf(attrs);
    top().children.push(el);
    if (!/\/\s*$/.test(attrs)) stack.push(el);
  }
  return root.children;
}

function textOf(nodes: Node[]): string {
  return nodes.map((n) => (typeof n === "string" ? n : textOf(n.children))).join("");
}

/** Inline content: b, i and linked a stay; any other element gives up its children. */
function inline(nodes: Node[]): Inline[] {
  return nodes.flatMap((n): Inline[] => {
    if (typeof n === "string") return n ? [n.replace(/\s+/g, " ")] : [];
    if (INLINE.has(n.tag)) return [{ tag: n.tag as "b" | "i", children: inline(n.children) }];
    if (n.tag === "a" && n.href) return [{ tag: "a", href: n.href, children: inline(n.children) }];
    return inline(n.children);
  });
}

/** Without the spaces the source's line breaks leave at either end. */
function trim(content: Inline[]): Inline[] {
  const out = [...content];
  while (typeof out[0] === "string" && !out[0].trim()) out.shift();
  while (typeof out[out.length - 1] === "string" && !(out[out.length - 1] as string).trim()) out.pop();
  if (typeof out[0] === "string") out[0] = out[0].trimStart();
  const last = out.length - 1;
  if (typeof out[last] === "string") out[last] = (out[last] as string).trimEnd();
  return out;
}

function notes(html: string): { title: string; blocks: Block[] } {
  let title = "";
  const blocks: Block[] = [];
  for (const n of parseHtml(html)) {
    if (typeof n !== "string" && n.tag === "h2") {
      title ||= textOf(n.children).replace(/\s+/g, " ").trim();
      continue;
    }
    if (typeof n !== "string" && n.tag === "ul") {
      const items = n.children
        .filter((c): c is El => typeof c !== "string" && c.tag === "li")
        .map((li) => trim(inline(li.children)))
        .filter((c) => c.length);
      if (items.length) blocks.push({ tag: "ul", items });
      continue;
    }
    // A paragraph, or anything loose at the top level, as a paragraph.
    const children = trim(inline([n]));
    if (!children.length || /^found a problem\?/i.test(textOf([n]).trim())) continue;
    blocks.push({ tag: "p", children });
  }
  return { title, blocks };
}

/** Every release in the feed, newest (highest build) first. */
export function parseFeed(xml: string): Release[] {
  const releases = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map(([, item]): Release => {
    const version = field(item, "sparkle:shortVersionString") || field(item, "title");
    const published = new Date(field(item, "pubDate"));
    const { title, blocks } = notes(field(item, "description"));
    return {
      version,
      build: field(item, "sparkle:version"),
      date: Number.isNaN(published.getTime()) ? "" : published.toISOString().slice(0, 10),
      title: title.replace(/^Clawd Island\s+/i, "") || version,
      blocks,
    };
  });
  return releases.sort((a, b) => (Number(b.build) || 0) - (Number(a.build) || 0));
}
