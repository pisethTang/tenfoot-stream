import type { NextConfig } from "next";

const config: NextConfig = {
    // catalogue-ui has no build of its own, so Next.js compiles its TypeScript.
    transpilePackages: ["@tenfoot-stream/catalogue-ui"],
    // These two stop `next dev` from writing an AGENTS.md file into this folder.
    agentRules: false,
    experimental: { agentUpgrade: false },
};

export default config;
