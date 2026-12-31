import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Player } from "./Player";
import captions from "./test-video/clip.vtt?url";
import video from "./test-video/clip.webm";
import descriptions from "./test-video/descriptions.vtt?url";

const meta: Meta<typeof Player> = {
    title: "Video/Player (film, captions)",
    id: "player",
    component: Player,
    tags: ["autodocs"],
    parameters: {
        layout: "fullscreen",
        // A player is as tall as its window. On the docs page, each one gets a small window of its own.
        docs: { story: { inline: false, height: "480px" } },
    },
    args: { title: "The Long Reef", detail: "Episode 1", src: video, captions, descriptions, onBack: () => {} },
};
export default meta;
type Story = StoryObj<typeof Player>;

/**
 * Press the arrow keys on the bar to jump 10 seconds. The buttons hide after 4 seconds without a touch.
 *
 * With "Audio description: on", the browser's own voice says at 0:10 what the picture shows. A browser without an English voice has no such button.
 */
export const Playing: Story = {
    args: { fullScreen: true },
    play: async ({ canvas, canvasElement }) => {
        const bar = canvas.getByRole("slider", { name: "Position" });
        await waitFor(() => expect(bar).toHaveAttribute("max", "40"), { timeout: 5000 });

        // The browser may start the video by itself or not. Stop it, so that the time stays the same.
        const pause = canvas.queryByRole("button", { name: "Pause" });
        if (pause) await userEvent.click(pause);
        await expect(await canvas.findByRole("button", { name: "Play" })).toBeVisible();

        await waitFor(() => expect(canvas.getByText("The first caption")).toBeVisible());

        bar.focus();
        await userEvent.keyboard("{ArrowRight}{ArrowRight}");
        await waitFor(() => expect(canvas.getByText(/The second caption,\s+in two lines/)).toBeVisible());
        await expect(bar.getAttribute("aria-valuetext")).toMatch(/^0:2\d of 0:40$/);

        await userEvent.click(canvas.getByRole("button", { name: "Captions: on" }));
        await expect(canvas.queryByText(/The second caption/)).toBeNull();

        await userEvent.click(canvas.getByRole("button", { name: "Rewind 10 s" }));
        await expect(bar.getAttribute("aria-valuetext")).toMatch(/^0:1\d of 0:40$/);
        await userEvent.click(canvas.getByRole("button", { name: "Captions: off" }));

        // The white line ends at the dot, also between two whole seconds.
        canvasElement.querySelector("video")!.currentTime = 30.7;
        await waitFor(() => expect(bar).toHaveValue("30"));
        await expect(bar.style.getPropertyValue("--played")).toBe("75%");
    },
};

export const CantPlay: Story = {
    args: { src: "data:video/webm;base64,AAAA" },
    play: async ({ canvas }) => {
        await expect(await canvas.findByRole("alert")).toHaveTextContent("This video can't play right now.");
        await expect(canvas.getByRole("button", { name: "Try again" })).toHaveFocus();
    },
};
