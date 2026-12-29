import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Hero } from "./Hero";

const picture = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
    <rect width="320" height="180" fill="#0c4a6e" />
    <circle cx="240" cy="52" r="24" fill="#fde68a" />
    <path d="M0 120 Q80 90 160 120 T320 120 V180 H0 Z" fill="#0e7490" />
    <path d="M0 145 Q80 120 160 145 T320 145 V180 H0 Z" fill="#155e75" />
</svg>`)}`;

const meta: Meta<typeof Hero> = {
    title: "Layout/Hero (banner, featured)",
    id: "hero",
    component: Hero,
    tags: ["autodocs"],
    args: {
        title: "The Long Reef",
        description: "Ten years under the water with the people who look after it, one season at a time.",
        image: picture,
        href: "#the-long-reef",
    },
    // Storybook opens links in the outer window, which leaves Storybook. This stops that.
    decorators: [(Story) => <div onClickCapture={(event) => event.preventDefault()}><Story /></div>],
};
export default meta;

export const Featured: StoryObj<typeof Hero> = {
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("link", { name: "See details The Long Reef" })).toBeVisible();
    },
};

export const LongText: StoryObj<typeof Hero> = {
    args: {
        title: "The Long Reef: Ten Years Under the Water with the People Who Look After It",
        description:
            "Every summer a small team goes back to the same stretch of reef. They count the fish, repair what the storms broke, and argue about what to do next. This is what they saw over ten years, told in their own words.",
    },
};

/** The text stays readable on the plain background. */
export const PictureMissing: StoryObj<typeof Hero> = {
    args: { image: "data:image/png;base64," },
};
