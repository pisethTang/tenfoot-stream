import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.stories.tsx", "../../catalogue-ui/src/**/*.stories.tsx"],
  // The groups in the sidebar. A story's title says which one it is in, as in "Pop-ups/Dialog (modal, popup)".
  // The words in brackets are for the search box: it looks at titles, and not at tags.
  storySorts: [{ order: ["Actions", "Layout", "Navigation", "Pop-ups"] }],
};

export default config;
