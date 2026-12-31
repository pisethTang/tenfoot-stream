import type { NextConfig } from "next";

const config: NextConfig = {
    // For the image that runs on Lambda (see the Dockerfile). `next start` and the tests use a normal build.
    output: process.env.STANDALONE ? "standalone" : undefined,
    // These have no build of their own, so Next.js compiles their TypeScript.
    transpilePackages: ["@tenfoot-stream/catalogue-ui", "@tenfoot-stream/events", "@tenfoot-stream/progress", "@tenfoot-stream/sample-shows"],
    // Next.js doesn't let anyone keep the icons, so every visit would ask the Lambda for one. A day, like the pictures.
    headers: async () =>
        ["/icon.svg", "/favicon.ico"].map((source) => ({
            source,
            headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
        })),
    // These two stop `next dev` from writing an AGENTS.md file into this folder.
    agentRules: false,
    experimental: { agentUpgrade: false },
};

export default config;
