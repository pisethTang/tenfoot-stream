import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Button } from "./Button";
import { ButtonLink } from "./ButtonLink";

const meta: Meta<typeof ButtonLink> = {
    title: "Actions/ButtonLink (CTA, link button)",
    id: "button-link",
    component: ButtonLink,
    tags: ["autodocs"],
    args: { children: "Watch", href: "#watch" },
};
export default meta;
type Story = StoryObj<typeof ButtonLink>;

export const Medium: Story = {};

export const Large: Story = { args: { size: "large" } };

/** Side by side, both have the same height, also on a page with a larger line height. */
export const NextToAButton: Story = {
    render: (args) => (
        <div style={{ display: "flex", alignItems: "center", gap: 16, lineHeight: 1.8 }}>
            <ButtonLink {...args} />
            <Button>Add to My list</Button>
        </div>
    ),
    play: async ({ canvas }) => {
        const link = canvas.getByRole("link", { name: "Watch" }).getBoundingClientRect();
        const button = canvas.getByRole("button").getBoundingClientRect();
        await expect(Math.abs(link.height - button.height)).toBeLessThan(1);
    },
};
