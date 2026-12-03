import { StrictMode, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "../index.css";
import "./changelog.css";
import { PageHeader } from "../components/PageHeader";
import { startLiveFavicon } from "../lib/liveFavicon";
import { Footer } from "../sections/Footer";

/** The timeline is already in the HTML (render.ts, at build time); React adds the header and the footer. */
const islands: [string, ReactNode][] = [
  ["header", <PageHeader />],
  ["footer", <Footer home="/" />],
];

/*
 * Rendered at once rather than on React's next tick. The browser scrolls a link to one release
 * (/changelog/#1.0.0) to its entry itself, and for the oldest ones that needs the footer's height to be
 * on the page already; without it the scroll stops short.
 */
for (const [id, node] of islands) {
  const root = createRoot(document.getElementById(id)!);
  flushSync(() => root.render(<StrictMode>{node}</StrictMode>));
}
startLiveFavicon();
