import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
    title: "Actions/Button (CTA)",
    id: "button",
    component: Button,
    tags: ["autodocs"],
};
export default meta;

export const Medium: StoryObj<typeof Button> = {
    args: { children: "Play", size: "medium" },
};

export const Large: StoryObj<typeof Button> = {
    args: { children: "Play", size: "large" },
};