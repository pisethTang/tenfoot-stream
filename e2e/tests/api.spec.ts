// Asks the API directly, without a browser page. The rules for an event have their own tests, in packages/events.
import { expect, test } from "@playwright/test";
import pg from "pg";

const ts = "2026-12-30T07:00:00.000Z";
const play = { type: "play", titleId: "red-desert", ts };

test("/api/events takes events that match the type, also from the TV app", async ({ request }) => {
    // The TV app runs from a file, and then the browser says that it comes from "null".
    const answer = await request.post("/api/events", { data: [play], headers: { origin: "null" } });
    expect(answer.status()).toBe(204);
    expect(answer.headers()["access-control-allow-origin"]).toBe("*");
});

test("/api/events saves each event as a row in the database", async ({ request }) => {
    // Not a real show, so that the tests that run at the same time don't add to it.
    const seen = { type: "impression", titleId: "only-in-this-test", rowId: "new-this-week", position: 2, ts };
    const ended = { type: "complete", titleId: "only-in-this-test", ts };
    expect((await request.post("/api/events", { data: [seen, ended] })).status()).toBe(204);

    const database = new pg.Client("postgresql://postgres@127.0.0.1:5433/postgres");
    await database.connect();
    const { rows } = await database.query(
        "select type, row_id, position, happened_at from events where title_id = 'only-in-this-test' order by id",
    );
    await database.end();
    expect(rows).toEqual([
        { type: "impression", row_id: "new-this-week", position: 2, happened_at: new Date(ts) },
        { type: "complete", row_id: null, position: null, happened_at: new Date(ts) },
    ]);
});

test("/api/events refuses a wrong name, and says which event it is", async ({ request }) => {
    const answer = await request.post("/api/events", { data: [play, { ...play, type: "played" }] });
    expect(answer.status()).toBe(400);
    expect((await answer.json()).error[0].path).toEqual([1, "type"]);
});

test("/api/progress gives each browser its own place", async ({ request, playwright, baseURL }) => {
    const save = (positionSec: unknown, show = "red-desert") => request.put(`/api/progress/${show}`, { data: { positionSec } });
    const place = async (from = request) => (await from.get("/api/progress/red-desert")).json();
    expect(await place()).toEqual({ positionSec: 0 });

    const first = await save(24);
    expect(first.status()).toBe(204);
    // The code of a page can't read the token, and it is only sent to the API.
    const cookies = first.headersArray().filter(({ name }) => name.toLowerCase() === "set-cookie");
    expect(cookies[0]!.value).toMatch(/^device=[\w-]{43}; Path=\/api; .*HttpOnly; SameSite=lax/i);

    expect(await place()).toEqual({ positionSec: 24 });
    await save(30);
    expect(await place()).toEqual({ positionSec: 30 });

    const someoneElse = await playwright.request.newContext({ baseURL });
    expect(await place(someoneElse)).toEqual({ positionSec: 0 });
    // A token that nobody knows gets a new person. It doesn't get anyone's place.
    const madeUp = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { cookie: "device=made-up" } });
    expect(await place(madeUp)).toEqual({ positionSec: 0 });

    expect((await save(5, "no-such-show")).status()).toBe(404);
    for (const wrong of [-1, 1.5, "24", null, 100_000]) expect((await save(wrong)).status()).toBe(400);
    expect(await place()).toEqual({ positionSec: 30 });
});

test("/api/events refuses text that isn't JSON, and text that is far too long", async ({ request }) => {
    expect((await request.post("/api/events", { data: Buffer.from("[{") })).status()).toBe(400);
    expect((await request.post("/api/events", { data: Buffer.alloc(60_000, "a") })).status()).toBe(413);
});
