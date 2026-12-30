import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Card } from "./Card";
import { Rail } from "./Rail";
import { Tabs } from "./Tabs";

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

/**
 * Many mice can't scroll sideways, so `scrollButtons` adds two buttons. Each click scrolls most of the visible width.
 * At the end, the button stays in place, so that someone who uses it with the keyboard keeps their place on the page.
 */
export const ScrollButtons: StoryObj<typeof Rail> = {
    args: { title: "Similar movies", scrollButtons: true },
    play: async ({ canvas }) => {
        const list = canvas.getByRole("list");
        const back = await canvas.findByRole("button", { name: "Similar movies: scroll back" });
        const forward = canvas.getByRole("button", { name: "Similar movies: scroll forward" });
        await expect(back).toHaveAttribute("aria-disabled", "true");
        await expect(forward).toHaveAttribute("aria-disabled", "false");
        await expect([forward.offsetWidth, forward.offsetHeight]).toEqual([44, 44]);

        forward.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(Math.abs(list.scrollLeft - list.clientWidth * 0.8)).toBeLessThan(2));
        await waitFor(() => expect(back).toHaveAttribute("aria-disabled", "false"));

        list.scrollLeft = list.scrollWidth;
        await waitFor(() => expect(forward).toHaveAttribute("aria-disabled", "true"));
        await expect(forward).toHaveFocus();

        // The arrow keys still move between the cards.
        await userEvent.tab();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("link", { name: "Red Desert" })).toHaveFocus();
    },
};

/** When everything fits, there are no buttons. Their space stays free, so the row never moves down when they appear. */
export const ScrollButtonsNotNeeded: StoryObj<typeof Rail> = {
    args: {
        scrollButtons: true,
        style: { "--rail-item-width": "120px" } as CSSProperties,
        children: titles.slice(0, 2).map((title, index) => (
            <Card key={title} href={`#${index}`} target="_self" title={title} image={picture(index)} />
        )),
    },
    play: async ({ canvas, canvasElement }) => {
        // Long enough for the buttons to appear, if they were going to.
        await new Promise((resolve) => setTimeout(resolve, 200));
        await expect(canvas.queryByRole("button")).toBeNull();

        const space = canvasElement.querySelector<HTMLElement>(".tenfoot-rail-buttons")!;
        await expect([space.offsetWidth, space.offsetHeight]).toEqual([96, 44]);
    },
};

/** The tab already says the title, so `hideTitle` leaves it out, and `description` takes its place next to the buttons. */
export const InsideTabs: StoryObj<typeof Rail> = {
    args: {
        title: "Similar movies",
        hideTitle: true,
        description: "Picked by story, place and mood.",
        scrollButtons: true,
    },
    render: (args) => (
        <Tabs
            label="About The Long Reef"
            tabs={[
                { id: "details", title: "Details", content: "Six episodes about the reef in summer." },
                { id: "similar", title: "Similar movies", content: <Rail {...args} /> },
            ]}
        />
    ),
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole("button")).toBeNull();

        await userEvent.click(canvas.getByRole("tab", { name: "Similar movies" }));

        const forward = await canvas.findByRole("button", { name: "Similar movies: scroll forward" });
        await expect(forward).toBeVisible();
        await expect(canvas.getByRole("list", { name: "Similar movies" })).toBeVisible();
        await expect(canvas.getByRole("heading", { name: "Similar movies" }).offsetWidth).toBe(1);

        const description = canvas.getByText(/Picked by/).getBoundingClientRect();
        const button = forward.getBoundingClientRect();
        await expect(description.top).toBeLessThan(button.bottom);
        await expect(description.bottom).toBeGreaterThan(button.top);
    },
};

/** For an app that moves the focus itself, such as a TV app. */
export const ArrowKeysOff: StoryObj<typeof Rail> = {
    args: { arrowKeys: false },
    play: async ({ canvas }) => {
        await userEvent.tab();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByRole("link", { name: "The Long Reef" })).toHaveFocus();
    },
};

/**
 * `--rail-start-space` and `--rail-end-space` are the space at the two ends of the row. With the same size as the
 * space around the page's text, the row starts in line with the text and still scrolls to the edge of the screen.
 */
export const InLineWithThePage: StoryObj<typeof Rail> = {
    args: {
        scrollButtons: true,
        style: { "--rail-start-space": "48px", "--rail-end-space": "48px" } as CSSProperties,
    },
    decorators: [
        (Story) => (
            <>
                <p style={{ margin: "0 48px 24px" }}>Ten years under the water with the people who look after it.</p>
                <Story />
            </>
        ),
    ],
    play: async ({ canvas }) => {
        const list = canvas.getByRole("list");
        const startOf = (element: HTMLElement) => element.getBoundingClientRect().left - list.getBoundingClientRect().left;
        await expect(startOf(canvas.getByRole("heading"))).toBe(48);
        await expect(startOf(canvas.getByRole("link", { name: "The Long Reef" }))).toBe(48);
        const forward = await canvas.findByRole("button", { name: /forward/ });
        await expect(list.getBoundingClientRect().right - forward.getBoundingClientRect().right).toBe(48);

        // Going back with the keyboard, the row stops with the card in line with the text again.
        canvas.getByRole("link", { name: "The Long Reef" }).focus();
        await userEvent.keyboard("{ArrowRight>6/}{ArrowLeft>4/}");
        const card = canvas.getByRole("link", { name: "Tall Forest" });
        await expect(card).toHaveFocus();
        await waitFor(() => expect(Math.abs(startOf(card) - 48)).toBeLessThan(2));
    },
};
