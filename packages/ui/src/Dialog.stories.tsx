import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

const meta: Meta<typeof Dialog> = {
    title: "Pop-ups/Dialog (modal, popup, overlay)",
    id: "dialog",
    component: Dialog,
    tags: ["autodocs"],
    args: { title: "Carry on watching?" },
    render: (args) => {
        const [open, setOpen] = useState(false);
        const close = () => setOpen(false);

        return (
            <>
                <Button onClick={() => setOpen(true)}>Open</Button>
                <Dialog {...args} open={open} onClose={close}>
                    {args.children ?? (
                        <>
                            <p>You stopped The Long Reef with 24 minutes left.</p>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                                <Button onClick={close}>Carry on</Button>
                                <Button onClick={close}>Start again</Button>
                            </div>
                        </>
                    )}
                </Dialog>
            </>
        );
    },
};
export default meta;

export const Question: StoryObj<typeof Dialog> = {
    play: async ({ canvas }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Open" }));

        await expect(canvas.getByRole("dialog", { name: "Carry on watching?" })).toBeVisible();
        await expect(canvas.getByRole("button", { name: "Close" })).toHaveFocus();
    },
};

/** Text that doesn't fit scrolls inside the dialog. */
export const LongText: StoryObj<typeof Dialog> = {
    args: {
        title: "About The Long Reef",
        children: Array.from({ length: 20 }, (_, i) => (
            <p key={i}>Ten years under the water with the people who look after the reef, one season at a time.</p>
        )),
    },
    play: async ({ canvas }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Open" }));

        const dialog = canvas.getByRole("dialog");
        await expect(dialog.getBoundingClientRect().height).toBeLessThan(window.innerHeight);
        await expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight);
    },
};

/** Closing the dialog goes back to the button that opened it. */
export const Closing: StoryObj<typeof Dialog> = {
    play: async ({ canvas }) => {
        const opener = canvas.getByRole("button", { name: "Open" });

        await userEvent.click(opener);
        await userEvent.click(canvas.getByRole("button", { name: "Close" }));
        await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
        await expect(opener).toHaveFocus();

        // Escape makes the browser close the dialog by itself. The app has to notice, or it can't open it again.
        await userEvent.click(opener);
        (canvas.getByRole("dialog") as HTMLDialogElement).close();
        await waitFor(() => expect(opener).toHaveFocus());
        await userEvent.click(opener);
        await expect(canvas.getByRole("dialog")).toBeVisible();
    },
};
