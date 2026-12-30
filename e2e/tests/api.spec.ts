// Asks the API directly, without a browser page. The rules for an event have their own tests, in packages/events.
import { expect, test } from "@playwright/test";

const ts = "2026-12-30T07:00:00.000Z";
const play = { type: "play", titleId: "red-desert", ts };

test("/api/events takes events that match the type, also from the TV app", async ({ request }) => {
    // The TV app runs from a file, and then the browser says that it comes from "null".
    const answer = await request.post("/api/events", { data: [play], headers: { origin: "null" } });
    expect(answer.status()).toBe(204);
    expect(answer.headers()["access-control-allow-origin"]).toBe("*");
});

test("/api/events refuses a wrong name, and says which event it is", async ({ request }) => {
    const answer = await request.post("/api/events", { data: [play, { ...play, type: "played" }] });
    expect(answer.status()).toBe(400);
    expect((await answer.json()).error[0].path).toEqual([1, "type"]);
});

test("/api/events refuses text that isn't JSON, and text that is far too long", async ({ request }) => {
    expect((await request.post("/api/events", { data: Buffer.from("[{") })).status()).toBe(400);
    expect((await request.post("/api/events", { data: Buffer.alloc(60_000, "a") })).status()).toBe(413);
});
