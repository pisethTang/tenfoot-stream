import { beforeEach, expect, test, vi } from "vitest";
import type { Place } from "./schema";
import type { ProgressApi } from "./useProgress";

const desert = { titleId: "red-desert", positionSec: 24 };
const snow = { titleId: "snow-line", positionSec: 10 };

// The list belongs to the whole app, so each test loads the file again. usePlaces only gives the list to React.
let app: typeof import("./places");
beforeEach(async () => {
    vi.resetModules();
    vi.doMock("react", () => ({ useEffect: () => {}, useSyncExternalStore: (_: unknown, get: () => unknown) => get() }));
    app = await import("./places");
});

const apiWith = (ask: () => Promise<Response>, isKnown = true): ProgressApi => ({ ask, isKnown: () => isKnown });
const answering = (places: Place[]) => apiWith(async () => Response.json(places));
const list = () => app.usePlaces(answering([]));

test("nobody knows the list until the API has answered", async () => {
    expect(list()).toBeUndefined();
    await app.loadPlaces(answering([desert, snow]));
    expect(list()).toEqual([desert, snow]);
});

test("a new device has an empty list, and the API isn't asked", async () => {
    const ask = vi.fn();
    await app.loadPlaces(apiWith(ask, false));
    expect(list()).toEqual([]);
    expect(ask).not.toHaveBeenCalled();
});

test("what was just watched moves to the front, and leaves the list once it is over", async () => {
    await app.loadPlaces(answering([desert, snow]));
    app.rememberPlace({ ...snow, positionSec: 40 });
    expect(list()).toEqual([{ ...snow, positionSec: 40 }, desert]);
    app.rememberPlace({ ...snow, positionSec: 0 });
    expect(list()).toEqual([desert]);
});

test("it waits for a place that is still being saved, and an older answer doesn't replace a newer place", async () => {
    let arrive = () => {};
    app.waitForSaving(new Promise<void>((resolve) => (arrive = resolve)));
    const ask = vi.fn(async () => {
        app.rememberPlace(desert); // someone presses pause while the answer is on its way
        return Response.json([snow]);
    });
    const loading = app.loadPlaces(apiWith(ask));
    await new Promise((done) => setTimeout(done));
    expect(ask).not.toHaveBeenCalled();

    arrive();
    await loading;
    expect(list()).toEqual([desert]);
});

test("without an answer, the list stays as it is", async () => {
    await app.loadPlaces(answering([desert]));
    await app.loadPlaces(apiWith(() => Promise.reject(new Error("No connection"))));
    await app.loadPlaces(apiWith(async () => new Response(null, { status: 503 })));
    expect(list()).toEqual([desert]);
});

test("a TV that was unlinked has nothing to continue", async () => {
    await app.loadPlaces(answering([desert]));
    let known = true;
    await app.loadPlaces({
        isKnown: () => known,
        ask: async () => {
            known = false; // the app forgets its token
            return new Response(null, { status: 401 });
        },
    });
    expect(list()).toEqual([]);
});
