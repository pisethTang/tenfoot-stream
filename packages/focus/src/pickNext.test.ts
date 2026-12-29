import { expect, test } from "vitest";
import { pickNext, type Box, type Direction } from "./pickNext";

const box = (left: number, top: number, width: number, height: number): Box => ({
    left,
    right: left + width,
    top,
    bottom: top + height,
});

// A TV home screen: a banner with one link, and two rows of cards. The second row is scrolled to the right.
const screen = {
    link: box(96, 420, 234, 66),
    a1: box(96, 725, 400, 300),
    a2: box(528, 725, 400, 300),
    a3: box(960, 725, 400, 300),
    b1: box(-62, 1120, 400, 270),
    b2: box(370, 1120, 400, 300), // a longer title makes this card taller
    b3: box(802, 1120, 400, 270),
    b4: box(1234, 1120, 400, 270),
    b5: box(1666, 1120, 400, 270),
};
type Name = keyof typeof screen;

function go(from: Name, direction: Direction) {
    const index = pickNext(screen[from], Object.values(screen), direction);
    return Object.keys(screen)[index];
}

test.each<[Name, Direction, Name]>([
    ["a1", "right", "a2"],
    ["a3", "left", "a2"],
    ["b2", "right", "b3"], // the cards next to it are shorter
    ["b4", "right", "b5"], // partly outside the screen
])("%s, %s: the next card in the row is %s", (from, direction, expected) => {
    expect(go(from, direction)).toBe(expected);
});

test.each<[Name, Direction, Name]>([
    ["a2", "down", "b2"],
    ["a3", "down", "b3"],
    ["b4", "up", "a3"],
    ["b1", "up", "a1"],
])("%s, %s: the closest card in the next row is %s", (from, direction, expected) => {
    expect(go(from, direction)).toBe(expected);
});

test("up from any card in the first row reaches the banner, even if it isn't straight above", () => {
    expect(go("a1", "up")).toBe("link");
    expect(go("a3", "up")).toBe("link");
});

test("down from the banner doesn't skip a row", () => {
    expect(go("link", "down")).toBe("a1");
});

test.each<[Name, Direction]>([
    ["link", "up"],
    ["link", "right"],
    ["a1", "left"],
    ["a3", "right"], // the other row has a card further right
    ["b5", "right"],
    ["b2", "down"],
])("%s, %s: stays at the edge", (from, direction) => {
    expect(go(from, direction)).toBeUndefined();
});

test("boxes that touch count as next to each other, even with a part of a pixel of overlap", () => {
    expect(pickNext(box(0, 0, 100.3, 50), [box(100, 0, 100, 50)], "right")).toBe(0);
});
