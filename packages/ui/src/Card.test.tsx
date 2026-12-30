import { render, screen } from "@testing-library/react";
import type { ComponentPropsWithoutRef } from "react";
import { expect, test } from "vitest";
import { Card } from "./Card";

test("is a link to the title's page", () => {
    render(<Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" />);

    const link = screen.getByRole("link", { name: "The Long Reef" });

    expect(link.getAttribute("href")).toBe("/titles/the-long-reef");
});

test("a screen reader skips the picture, because the title already names the card", () => {
    render(<Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" />);

    expect(screen.queryByRole("img")).toBeNull();
});

test("shows the detail under the title", () => {
    render(<Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" detail="24 min left" />);

    expect(screen.getByRole("link").textContent).toContain("24 min left");
});

test("adds your class to its own", () => {
    render(<Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" className="wide" />);

    expect(screen.getByRole("link").className).toBe("tenfoot-card wide");
});

test("uses the link component you give it", () => {
    const FrameworkLink = (props: ComponentPropsWithoutRef<"a">) => <a data-framework {...props} />;

    render(<Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" linkAs={FrameworkLink} />);

    const link = screen.getByRole("link", { name: "The Long Reef" });

    expect(link.hasAttribute("data-framework")).toBe(true);
    expect(link.getAttribute("href")).toBe("/titles/the-long-reef");
    expect(link.className).toBe("tenfoot-card");
});

test("shows a cover in place of the picture, and a screen reader skips it", () => {
    render(<Card href="/titles/the-long-reef" title="The Long Reef" cover={<svg><text>REEF 2026</text></svg>} detail="24 min left" />);

    const link = screen.getByRole("link", { name: /^The Long Reef ?24 min left$/ });

    expect(link.textContent).toContain("REEF 2026");
    expect(link.querySelector("img")).toBeNull();
});

test("a hidden title is still in the link's name", () => {
    render(<Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" hideTitle detail="24 min left" />);

    const link = screen.getByRole("link", { name: /^The Long Reef ?24 min left$/ });

    expect(link.querySelector(".tenfoot-card-title")).toBeNull();
    expect(screen.getByText("The Long Reef").className).toBe("tenfoot-visually-hidden");
});

test("TypeScript asks for either a picture or a cover", () => {
    // `pnpm typecheck` fails if one of these stops being a mistake.
    // @ts-expect-error: neither of them
    <Card href="/titles/the-long-reef" title="The Long Reef" />;
    // @ts-expect-error: both of them
    <Card href="/titles/the-long-reef" title="The Long Reef" image="/reef.jpg" cover={<svg />} />;
});
