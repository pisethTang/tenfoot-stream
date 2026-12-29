import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Card } from "./Card";
import { Rail } from "./Rail";

const titles = ["The Long Reef", "Red Desert", "Tall Forest", "Night Harbour", "Snow Line", "River Mouth", "Salt Lake", "Last Island"];

const picture = (index: number) => `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
    <rect width="320" height="180" fill="hsl(${index * 45}, 60%, 25%)" />
    <circle cx="240" cy="52" r="24" fill="#fde68a" />
</svg>`)}`;

const meta: Meta<typeof Rail> = {
    title: "Layout/Rail (carousel, row)",
    id: "rail",
    component: Rail,
    tags: ["autodocs"],
    args: {
        title: "Because you watched The Long Reef",
        children: titles.map((title, index) => (
            // Without target, Storybook opens links in the outer window, which leaves Storybook.
            <Card key={title} href={`#${index}`} target="_self" title={title} image={picture(index)} />
        )),
    },
    decorators: [(Story) => <div style={{ maxWidth: 700 }}><Story /></div>],
};
export default meta;

/** Press Tab to reach the first card, then the left and right arrow keys. */
export const Row: StoryObj<typeof Rail> = {};

/** The row scrolls to show the whole card, with its focus ring. "Night Harbour" is cut in half until you reach it. */
export const ArrowKeys: StoryObj<typeof Rail> = {
    play: async ({ canvas }) => {
        const row = canvas.getByRole("list").getBoundingClientRect();
        const spaceAfter = (link: HTMLElement) => row.right - link.getBoundingClientRect().right;
        const cutInHalf = canvas.getByRole("link", { name: "Night Harbour" });
        await expect(spaceAfter(cutInHalf)).toBeLessThan(0);

        await userEvent.tab();
        await userEvent.keyboard("{ArrowRight>3/}");

        await expect(cutInHalf).toHaveFocus();
        await waitFor(() => expect(spaceAfter(cutInHalf)).toBeGreaterThanOrEqual(8));
    },
};

/** Set `--rail-item-width` on the row to change the size of every card in it. */
export const Posters: StoryObj<typeof Rail> = {
    args: { style: { "--rail-item-width": "140px", "--card-picture-shape": "2 / 3" } as CSSProperties },
};
