import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Card } from "./Card";
import { Rail } from "./Rail";

const cards = ["Reef", "Desert", "Forest"].map((title) => (
    <Card key={title} href={`#${title}`} title={title} image="/picture.jpg" />
));

const focused = () => document.activeElement?.textContent;

test("is a list named by its heading", () => {
    render(<Rail title="Nature">{cards}</Rail>);

    expect(screen.getByRole("heading", { name: "Nature" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Nature" }).children).toHaveLength(3);
});

test.each([
    ["{ArrowRight}", "Desert"],
    ["{ArrowRight}{ArrowRight}{ArrowLeft}", "Desert"],
    ["{ArrowLeft}", "Reef"],
    ["{ArrowRight}{ArrowRight}{ArrowRight}", "Forest"],
    ["{Alt>}{ArrowRight}{/Alt}", "Reef"],
])("pressing %s from the first card ends on %s", async (keys, title) => {
    render(<Rail title="Nature">{cards}</Rail>);

    await userEvent.tab();
    await userEvent.keyboard(keys);

    expect(focused()).toBe(title);
});

test("its arrow keys can be switched off", async () => {
    render(<Rail title="Nature" arrowKeys={false}>{cards}</Rail>);

    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    expect(focused()).toBe("Reef");
});

test("leaves no gap for an item that isn't there", () => {
    render(<Rail title="Nature">{cards[0]}{null}{false}{cards[1]}</Rail>);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
});
