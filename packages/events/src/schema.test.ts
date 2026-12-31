import { expect, test } from "vitest";
import { dataEvents, MOST_AT_ONCE, type DataEvent } from "./schema";

const ts = "2026-12-30T07:00:00.000Z";
const click: DataEvent = { type: "click", titleId: "red-desert", rowId: "new-this-week", position: 2, ts };
const play: DataEvent = { type: "play", titleId: "red-desert", ts };

const accepts = (body: unknown) => dataEvents.safeParse(body).success;

test("the four events are accepted", () => {
    expect(accepts([{ ...click, type: "impression" }, click, play, { ...play, type: "complete" }])).toBe(true);
});

test.each<[string, unknown]>([
    ["a wrong name", { ...play, type: "played" }],
    ["no name", { titleId: "red-desert", ts }],
    ["no show", { type: "play", ts }],
    ["a show that can't exist", { ...play, titleId: "<script>" }],
    ["no time", { type: "play", titleId: "red-desert" }],
    ["a time that isn't one", { ...play, ts: "yesterday" }],
    ["a click without its row", { type: "click", titleId: "red-desert", position: 2, ts }],
    ["a position that counts from 0", { ...click, position: 0 }],
    ["a position that no row has", { ...click, position: 5_000_000_000 }],
    ["a position as text", { ...click, position: "2" }],
    ["a field with a wrong name", { ...play, titleID: "red-desert" }],
    ["a play with a row", { ...play, rowId: "new-this-week" }],
    ["nothing", null],
])("%s is refused, with everything sent along with it", (_, event) => {
    expect(accepts([play, event])).toBe(false);
});

test("an empty list, too many events or a single event outside a list are refused", () => {
    expect(accepts([])).toBe(false);
    expect(accepts(Array(MOST_AT_ONCE).fill(play))).toBe(true);
    expect(accepts(Array(MOST_AT_ONCE + 1).fill(play))).toBe(false);
    expect(accepts(play)).toBe(false);
});

// `pnpm typecheck` checks this part. @ts-expect-error means "the next line has to be an error":
// if TypeScript ever allows one of these, the typecheck fails.
export const mistakes: DataEvent[] = [
    // @ts-expect-error
    { type: "played", titleId: "red-desert", ts },
    // @ts-expect-error
    { type: "play", titleID: "red-desert", ts },
    // @ts-expect-error
    { type: "click", titleId: "red-desert", ts },
    // @ts-expect-error
    { type: "play", titleId: "red-desert", rowId: "new-this-week", position: 2, ts },
];
