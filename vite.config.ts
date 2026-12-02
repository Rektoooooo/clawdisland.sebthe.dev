import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** The home page and the legal pages, each its own HTML file so GitHub Pages serves /terms/ and the rest. */
const LEGAL = ["terms", "privacy", "refunds", "contact"];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      // Vite resolves these from the project root.
      input: { main: "index.html", ...Object.fromEntries(LEGAL.map((p) => [p, `${p}/index.html`])) },
    },
  },
});
