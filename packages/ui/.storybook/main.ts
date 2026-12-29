import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.tsx", "../../catalogue-ui/src/**/*.stories.tsx"],
  // The groups in the sidebar. A story's title says which one it is in, as in "Pop-ups/Dialog (modal, popup)".
  // The words in brackets are for the search box: it looks at titles, and not at tags.
  storySorts: [{ order: ["Actions", "Layout", "Navigation", "Pop-ups", "Video"] }],
  // catalogue-ui imports the built library. This gives it the source, so Storybook works without a build.
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        alias: [{ find: /^@tenfoot-stream\/ui$/, replacement: fileURLToPath(new URL("../src/index.ts", import.meta.url)) }],
      },
    }),
};

export default config;
