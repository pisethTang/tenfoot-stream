import type { NextConfig } from "next";

const config: NextConfig = {
    // These have no build of their own, so Next.js compiles their TypeScript.
    transpilePackages: ["@tenfoot-stream/catalogue-ui", "@tenfoot-stream/events", "@tenfoot-stream/sample-shows"],
    // These two stop `next dev` from writing an AGENTS.md file into this folder.
    agentRules: false,
    experimental: { agentUpgrade: false },
};

export default config;
