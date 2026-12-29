import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { SkipLink } from "./SkipLink";

const meta: Meta<typeof SkipLink> = {
    title: "Navigation/SkipLink (skip to content)",
    id: "skiplink",
    component: SkipLink,
    tags: ["autodocs"],
    // Without target, Storybook opens links in the outer window, which leaves Storybook.
    args: { href: "#main", target: "_self" },
    render: (args) => (
        <div style={{ paddingTop: 72 }}>
            <SkipLink {...args} />
            <nav aria-label="Menu" style={{ display: "flex", gap: 16 }}>
                <a href="#home" target="_self">Home</a>
                <a href="#films" target="_self">Films</a>
                <a href="#live" target="_self">Live</a>
            </nav>
            <main id={args.href.slice(1)} tabIndex={-1}>
                <h1>The Long Reef</h1>
                <a href="#play" target="_self">Play</a>
            </main>
        </div>
    ),
};
export default meta;

/** Click just above the menu, then press Tab to show the link and Enter to use it. The next Tab goes to "Play". */
export const PageWithMenu: StoryObj<typeof SkipLink> = {
    play: async ({ canvas }) => {
        const link = canvas.getByRole("link", { name: "Skip to main content" });
        await expect(getComputedStyle(link).clipPath).toBe("inset(50%)");

        await userEvent.tab();

        await expect(link).toHaveFocus();
        await expect(getComputedStyle(link).clipPath).toBe("none");
    },
};

/** The text can name the part it jumps to. After the jump, that part has the focus. */
export const OwnText: StoryObj<typeof SkipLink> = {
    args: { href: "#results", children: "Skip to results" },
    play: async ({ canvas }) => {
        await userEvent.tab();
        await userEvent.keyboard("{Enter}");

        await waitFor(() => expect(canvas.getByRole("main")).toHaveFocus());
    },
};
