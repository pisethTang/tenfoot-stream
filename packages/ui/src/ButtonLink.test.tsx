import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ButtonLink } from "./ButtonLink";

test("is a link to the page", () => {
    render(<ButtonLink href="/watch/the-long-reef">Watch</ButtonLink>);

    expect(screen.getByRole("link", { name: "Watch" }).getAttribute("href")).toBe("/watch/the-long-reef");
});

test("can use the link component of a framework", () => {
    render(
        <ButtonLink href="/watch/the-long-reef" linkAs={(props) => <a data-framework="yes" {...props} />}>
            Watch
        </ButtonLink>,
    );

    expect(screen.getByRole("link").dataset.framework).toBe("yes");
});

test("has no stray space in its class", () => {
    render(<ButtonLink href="/">Home</ButtonLink>);

    expect(screen.getByRole("link").className).toBe("tenfoot-button tenfoot-button-medium tenfoot-button-link");
});
