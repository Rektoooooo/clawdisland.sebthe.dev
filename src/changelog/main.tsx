import { StrictMode, type ReactNode } from "react";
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
for (const [id, node] of islands) createRoot(document.getElementById(id)!).render(<StrictMode>{node}</StrictMode>);
startLiveFavicon();
