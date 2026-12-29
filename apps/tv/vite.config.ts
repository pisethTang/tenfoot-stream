import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react()],
    // The browser in Samsung and LG TVs from 2023. See docs/adr.md.
    build: { target: "chrome94" },
    // The pictures of the sample shows, until they come from an API.
    publicDir: "../web/public",
});
