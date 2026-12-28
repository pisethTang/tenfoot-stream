import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SkipLink } from "./SkipLink";

test("is a link to the main part of the page", () => {
    render(<SkipLink href="#main" />);

    const link = screen.getByRole("link", { name: "Skip to main content" });

    expect(link.getAttribute("href")).toBe("#main");
});

test("can say something else", () => {
    render(<SkipLink href="#results">Skip to results</SkipLink>);

    expect(screen.getByRole("link").textContent).toBe("Skip to results");
});

test("adds your class to its own", () => {
    render(<SkipLink href="#main" className="wide" />);

    expect(screen.getByRole("link").className).toBe("tenfoot-skip-link wide");
});
