import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

export default defineConfig({
    plugins: [react(), plainScript()],
    // On a TV, the app's files are in a folder of the TV, so every address starts from index.html.
    base: "./",
    build: {
        // The browser in Samsung and LG TVs from 2023. See docs/adr.md.
        target: "chrome94",
        // Writes one style file. Otherwise the styles of a plain script end up inside the script.
        cssCodeSplit: false,
        rolldownOptions: { output: { format: "iife", codeSplitting: false } },
    },
    // The pictures of the sample shows, until they come from an API.
    publicDir: "../web/public",
});

/**
 * Vite writes <script type="module" crossorigin>. A browser refuses to load such a script from a local file,
 * and on a TV every file is local. A plain script works. "defer" makes it wait for the page, as a module does.
 */
function plainScript(): Plugin {
    return {
        name: "plain-script",
        apply: "build",
        enforce: "post",
        transformIndexHtml: (html) => html.replace('type="module" crossorigin', "defer").replaceAll(" crossorigin", ""),
    };
}
