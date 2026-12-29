import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Tabs } from "./Tabs";

const meta: Meta<typeof Tabs> = {
    title: "Navigation/Tabs (tab bar)",
    id: "tabs",
    component: Tabs,
    tags: ["autodocs"],
    args: {
        label: "Seasons",
        tabs: [
            { id: "one", title: "Season 1", content: "Six episodes about the reef in summer." },
            { id: "two", title: "Season 2", content: "Eight episodes about the reef in winter." },
            { id: "three", title: "Season 3", content: "Ten episodes about the people who look after it." },
        ],
    },
};
export default meta;

export const Seasons: StoryObj<typeof Tabs> = {};

/** Press Tab to reach the tabs, then the left and right arrow keys. Home and End go to the first and the last. */
export const ArrowKeys: StoryObj<typeof Tabs> = {
    play: async ({ canvas }) => {
        await userEvent.tab();
        await userEvent.keyboard("{ArrowRight}");

        await expect(canvas.getByRole("tab", { name: "Season 2" })).toHaveFocus();
        await expect(canvas.getByRole("tabpanel", { name: "Season 2" })).toBeVisible();
        await expect(canvas.getByText(/in summer/)).not.toBeVisible();
    },
};

/** Tabs that don't fit go onto the next line. */
export const ManyTabs: StoryObj<typeof Tabs> = {
    args: {
        tabs: Array.from({ length: 12 }, (_, i) => ({
            id: String(i + 1),
            title: `Season ${i + 1}`,
            content: `Everything in season ${i + 1}.`,
        })),
    },
    decorators: [(Story) => <div style={{ width: 320 }}><Story /></div>],
    play: async ({ canvas }) => {
        const list = canvas.getByRole("tablist");
        await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
    },
};
