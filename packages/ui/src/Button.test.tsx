import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Button } from "./Button";

test("pressing Enter clicks the button", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Play</Button>);

    await userEvent.tab();
    await userEvent.keyboard("{Enter}");

    expect(onClick).toHaveBeenCalledTimes(1);
});

test("a disabled button can't be clicked", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} disabled>Play</Button>);

    await userEvent.click(screen.getByRole("button", { name: "Play" }));

    expect(onClick).not.toHaveBeenCalled();
});



test("has no stray space in its class", () => {
    render(<Button>Play</Button>);

    expect(screen.getByRole("button").className).toBe("tenfoot-button tenfoot-button-medium");
});