import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { dataEvents, MOST_AT_ONCE, type DataEvent } from "./schema";
import { startSending, track } from "./sendEvents";

const fetch = vi.fn((_url: string, _options: { body: string }) => Promise.resolve());
const sent = (): DataEvent[][] => fetch.mock.calls.map(([, { body }]) => JSON.parse(body));

beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-30T07:00:00.000Z") });
    vi.stubGlobal("fetch", fetch.mockClear());
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible" }));
    vi.stubGlobal("window", new EventTarget());
});
afterEach(() => vi.useRealTimers());

test("events are saved up and sent together, in a list that the API accepts", () => {
    const stop = startSending("/api/events");
    track({ type: "click", titleId: "red-desert", rowId: "new-this-week", position: 2 });
    track({ type: "play", titleId: "red-desert" });
    expect(fetch).not.toHaveBeenCalled();

    vi.advanceTimersByTime(60_000);
    expect(sent()).toEqual([
        [
            { type: "click", titleId: "red-desert", rowId: "new-this-week", position: 2, ts: "2026-12-30T07:00:00.000Z" },
            { type: "play", titleId: "red-desert", ts: "2026-12-30T07:00:00.000Z" },
        ],
    ]);
    expect(dataEvents.safeParse(sent()[0]).success).toBe(true);
    stop();
});

test("a longer list is sent in parts, because the API would refuse it", () => {
    const stop = startSending("/api/events");
    for (let i = 0; i < MOST_AT_ONCE + 1; i++) track({ type: "play", titleId: "red-desert" });
    stop();
    expect(sent().map((list) => list.length)).toEqual([MOST_AT_ONCE, 1]);
});

test("what is waiting is sent when the person leaves", () => {
    const stop = startSending("/api/events");
    track({ type: "play", titleId: "red-desert" });
    Object.assign(document, { visibilityState: "hidden" }).dispatchEvent(new Event("visibilitychange"));
    expect(sent()).toHaveLength(1);

    track({ type: "complete", titleId: "red-desert" });
    window.dispatchEvent(new Event("pagehide"));
    expect(sent()).toHaveLength(2);
    stop();
});

test("nothing is kept or sent in an app that doesn't send events", () => {
    track({ type: "play", titleId: "red-desert" });
    startSending("/api/events")();
    expect(fetch).not.toHaveBeenCalled();
});
