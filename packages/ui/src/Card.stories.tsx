import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { expect } from "storybook/test";
import { Card } from "./Card";

const picture = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
    <rect width="320" height="180" fill="#0c4a6e" />
    <circle cx="240" cy="52" r="24" fill="#fde68a" />
    <path d="M0 120 Q80 90 160 120 T320 120 V180 H0 Z" fill="#0e7490" />
    <path d="M0 145 Q80 120 160 145 T320 145 V180 H0 Z" fill="#155e75" />
</svg>`)}`;

const meta: Meta<typeof Card> = {
    title: "Layout/Card (tile, thumbnail)",
    id: "card",
    component: Card,
    tags: ["autodocs"],
    // Without target, Storybook opens links in the outer window, which leaves Storybook.
    args: { href: "#the-long-reef", target: "_self", title: "The Long Reef", image: picture },
    // A card is as wide as the space it is given, so the page gives it some.
    decorators: [(Story) => <div style={{ width: 280 }}><Story /></div>],
};
export default meta;

export const TitleOnly: StoryObj<typeof Card> = {};

export const WithDetail: StoryObj<typeof Card> = {
    args: { detail: "24 min left" },
    play: async ({ canvas }) => {
        await expect(canvas.getByRole("link", { name: "The Long Reef 24 min left" })).toBeVisible();
    },
};

export const LongTitle: StoryObj<typeof Card> = {
    args: { title: "The Long Reef: Ten Years Under the Water with the People Who Look After It" },
};

/** Set `--card-picture-shape` on the row or grid around the cards to change every picture in it. */
export const Poster: StoryObj<typeof Card> = {
    decorators: [(Story) => <div style={{ "--card-picture-shape": "2 / 3" } as CSSProperties}><Story /></div>],
    play: async ({ canvasElement }) => {
        const frame = canvasElement.querySelector(".tenfoot-card-picture")!;
        const image = canvasElement.querySelector("img")!;
        await expect(frame.clientHeight).toBe(420);
        await expect([image.clientWidth, image.clientHeight]).toEqual([280, 420]);
    },
};

/** `cover` takes something drawn in code. This one shows the title itself, so `hideTitle` leaves it out below. */
export const DrawnCover: StoryObj<typeof Card> = {
    args: {
        image: undefined,
        cover: (
            <svg viewBox="0 0 200 300" fontSize="34" fontWeight="800" fill="#fef3c7">
                <rect width="200" height="300" fill="#0c4a6e" />
                <circle cx="142" cy="72" r="30" fill="#fb923c" />
                <path d="M0 150 Q50 125 100 150 T200 150 V300 H0 Z" fill="#0e7490" />
                <path d="M0 185 Q50 160 100 185 T200 185 V300 H0 Z" fill="#164e63" />
                <text x="16" y="240">The Long</text>
                <text x="16" y="276">Reef</text>
            </svg>
        ),
        hideTitle: true,
        detail: "24 min left",
    },
    decorators: Poster.decorators,
    play: async ({ canvas, canvasElement }) => {
        const frame = canvasElement.querySelector(".tenfoot-card-picture")!.getBoundingClientRect();
        const cover = canvasElement.querySelector("svg")!.getBoundingClientRect();
        await expect([frame.width, frame.height]).toEqual([280, 420]);
        await expect([cover.left, cover.top, cover.width, cover.height]).toEqual([frame.left, frame.top, 280, 420]);

        // The title takes no space, and is still in the link's name.
        await expect(canvas.getByRole("link", { name: "The Long Reef 24 min left" })).toBeVisible();
        await expect(canvas.getByText("The Long Reef").offsetWidth).toBe(1);
        const detail = canvas.getByText("24 min left").getBoundingClientRect();
        await expect(detail.top - frame.bottom).toBeLessThan(10);
    },
};

/** The frame keeps its size, so the cards around it don't move. */
export const PictureMissing: StoryObj<typeof Card> = {
    args: { image: "data:image/png;base64,", detail: "Live now" },
    play: async ({ canvasElement }) => {
        const picture = canvasElement.querySelector(".tenfoot-card-picture")!;
        await expect(picture.clientHeight).toBeGreaterThan(150);
    },
};
