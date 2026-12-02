import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "../index.css";
import { LEGAL_PAGES, type LegalSlug } from "../lib/legal";
import { startLiveFavicon } from "../lib/liveFavicon";
import { LegalPage } from "./LegalPage";

/** Each legal page's HTML names its page on the root: `<div id="root" data-page="terms">`. */
const root = document.getElementById("root")!;
const slug = root.dataset.page as LegalSlug;
if (!LEGAL_PAGES.some((p) => p.slug === slug)) throw new Error(`No legal page "${slug}"`);

createRoot(root).render(
  <StrictMode>
    <LegalPage slug={slug} />
  </StrictMode>,
);
startLiveFavicon();
