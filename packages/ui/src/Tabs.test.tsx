import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Tabs } from "./Tabs";

const seasons = [
    { id: "one", title: "Season 1", content: "Six episodes" },
    { id: "two", title: "Season 2", content: "Eight episodes" },
    { id: "three", title: "Season 3", content: "Ten episodes" },
];

const selectedTab = () => screen.getByRole("tab", { selected: true }).textContent;
const shownPanel = () => screen.getByRole("tabpanel").textContent;

test("starts on the first tab", () => {
    render(<Tabs label="Seasons" tabs={seasons} />);

    expect(selectedTab()).toBe("Season 1");
    expect(shownPanel()).toBe("Six episodes");
});

test("a click selects a tab", async () => {
    render(<Tabs label="Seasons" tabs={seasons} />);

    await userEvent.click(screen.getByRole("tab", { name: "Season 2" }));

    expect(selectedTab()).toBe("Season 2");
    expect(shownPanel()).toBe("Eight episodes");
});

test.each([
    ["{ArrowRight}", "Season 2"],
    ["{ArrowRight}{ArrowRight}{ArrowRight}", "Season 1"],
    ["{ArrowLeft}", "Season 3"],
    ["{End}", "Season 3"],
    ["{End}{Home}", "Season 1"],
])("pressing %s goes to %s", async (keys, title) => {
    render(<Tabs label="Seasons" tabs={seasons} />);

    await userEvent.tab();
    await userEvent.keyboard(keys);

    expect(selectedTab()).toBe(title);
    expect(document.activeElement?.textContent).toBe(title);
});

test("leaves browser shortcuts alone", async () => {
    render(<Tabs label="Seasons" tabs={seasons} />);

    await userEvent.tab();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");

    expect(selectedTab()).toBe("Season 1");
});

test("the Tab key goes from the selected tab to its content", async () => {
    render(<Tabs label="Seasons" tabs={seasons} />);

    await userEvent.tab();
    await userEvent.tab();

    expect(document.activeElement).toBe(screen.getByRole("tabpanel", { name: "Season 1" }));
});

test("goes back to the first tab if the selected one is taken away", async () => {
    const { rerender } = render(<Tabs label="Seasons" tabs={seasons} />);
    await userEvent.click(screen.getByRole("tab", { name: "Season 3" }));

    rerender(<Tabs label="Seasons" tabs={seasons.slice(0, 2)} />);

    expect(selectedTab()).toBe("Season 1");
});
