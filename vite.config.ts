import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { parseFeed, type Release } from "./src/changelog/feed";
import { renderChangelog } from "./src/changelog/render";

/** The home page and the other pages, each its own HTML file so GitHub Pages serves /terms/ and the rest. */
const PAGES = ["terms", "privacy", "refunds", "contact", "changelog"];

/** The update feed: every release's notes, as the app's update window shows them. */
const FEED = fileURLToPath(new URL("public/appcast.xml", import.meta.url));

/**
 * /changelog/ as static HTML: each build reads the feed and writes the timeline into changelog/index.html.
 * A release pushes a new feed, so the push that ships an update also rebuilds the changelog. It never fails
 * the build: that push has to deploy the feed whatever the notes look like.
 */
function changelog(): Plugin {
  return {
    name: "changelog",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        if (!html.includes("<!--changelog-->")) return html;
        let releases: Release[] = [];
        try {
          releases = parseFeed(readFileSync(FEED, "utf8"));
        } catch (error) {
          console.warn(`changelog: couldn't read ${FEED}, so the page lists no releases.`, error);
        }
        const page = renderChangelog(releases);
        return html.replace("<!--changelog-->", () => page);
      },
    },
    // While developing, a changed feed reloads the page.
    configureServer(server) {
      server.watcher.add(FEED);
      server.watcher.on("change", (file) => file === FEED && server.ws.send({ type: "full-reload" }));
    },
  };
}

/**
 * The newest version in the feed, for the Download button's link (src/lib/product.ts). "" when the feed can't be
 * read: the button then links the newest release's fixed-name DMG, and the build still succeeds.
 */
function latestVersion(): string {
  try {
    return parseFeed(readFileSync(FEED, "utf8"))[0]?.version ?? "";
  } catch (error) {
    console.warn(`download: couldn't read ${FEED}, so the button links the fixed-name DMG.`, error);
    return "";
  }
}

export default defineConfig({
  define: { __LATEST_VERSION__: JSON.stringify(latestVersion()) },
  plugins: [react(), tailwindcss(), changelog()],
  build: {
    rolldownOptions: {
      // Vite resolves these from the project root.
      input: { main: "index.html", ...Object.fromEntries(PAGES.map((p) => [p, `${p}/index.html`])) },
    },
  },
});
