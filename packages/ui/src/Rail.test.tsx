import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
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

test("a hidden title still names the list, and the description shows", () => {
    render(<Rail title="Nature" hideTitle description="Picked for a rainy day.">{cards}</Rail>);

    expect(screen.getByRole("heading", { name: "Nature" }).className).toBe("tenfoot-visually-hidden");
    expect(screen.getByRole("list", { name: "Nature" })).toBeTruthy();
    expect(screen.getByText("Picked for a rainy day.")).toBeTruthy();
});

/** jsdom gives everything a size of 0 and can't scroll, so this stands in for a row that is wider than the screen. */
function pretendTheRowScrolls({ reducedMotion = false } = {}) {
    vi.stubGlobal("ResizeObserver", class {
        constructor(private report: () => void) {}
        observe() { this.report(); }
        disconnect() {}
    });
    vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(2000);
    const scrollBy = vi.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    return scrollBy;
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

test("has no buttons unless you ask for them", () => {
    pretendTheRowScrolls();
    const { rerender } = render(<Rail title="Nature">{cards}</Rail>);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<Rail title="Nature" scrollButtons>{cards}</Rail>);
    expect(screen.getAllByRole("button")).toHaveLength(2);
});

test.each([
    ["smoothly", false, "smooth"],
    ["at once for someone who prefers reduced motion", true, "instant"],
])("the forward button scrolls 80%% of the visible width, %s", async (_, reducedMotion, behavior) => {
    const scrollBy = pretendTheRowScrolls({ reducedMotion });
    render(<Rail title="Nature" scrollButtons>{cards}</Rail>);

    await userEvent.click(screen.getByRole("button", { name: "Nature: scroll forward" }));

    expect(scrollBy).toHaveBeenCalledWith({ left: 400, behavior });
});
