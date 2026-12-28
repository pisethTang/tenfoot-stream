import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { SkipLink } from "./SkipLink";

const meta: Meta<typeof SkipLink> = {
    component: SkipLink,
    tags: ["autodocs"],
    args: { href: "#main" },
};
export default meta;

/** Click just above the menu, then press Tab to show the link and Enter to use it. The next Tab goes to "Play". */
export const PageWithMenu: StoryObj<typeof SkipLink> = {
    render: (args) => (
        <div style={{ paddingTop: 72 }}>
            <SkipLink {...args} />
            <nav aria-label="Menu" style={{ display: "flex", gap: 16 }}>
                <a href="#home">Home</a>
                <a href="#films">Films</a>
                <a href="#live">Live</a>
            </nav>
            <main id="main">
                <h1>The Long Reef</h1>
                <a href="#play">Play</a>
            </main>
        </div>
    ),
    play: async ({ canvas }) => {
        const link = canvas.getByRole("link", { name: "Skip to main content" });
        await expect(getComputedStyle(link).clipPath).toBe("inset(50%)");

        await userEvent.tab();

        await expect(link).toHaveFocus();
        await expect(getComputedStyle(link).clipPath).toBe("none");
    },
};
