// Asks the API directly, without a browser page. The rules for an event have their own tests, in packages/events.
import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import pg from "pg";

const ts = "2026-12-30T07:00:00.000Z";
const play = { type: "play", titleId: "red-desert", ts };

async function askDatabase(sql: string, values: unknown[] = []) {
    const database = new pg.Client("postgresql://postgres@127.0.0.1:5433/postgres");
    await database.connect();
    const { rows } = await database.query(sql, values);
    await database.end();
    return rows;
}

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

    const rows = await askDatabase(
        "select type, row_id, position, happened_at from events where title_id = 'only-in-this-test' order by id",
    );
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

test("/api/progress lists what someone hasn't finished, with the newest first", async ({ request, playwright, baseURL }) => {
    const save = (show: string, positionSec: number) => request.put(`/api/progress/${show}`, { data: { positionSec } });
    const list = async (from = request) => (await from.get("/api/progress")).json();
    expect(await list()).toEqual([]);

    await save("red-desert", 24);
    await save("snow-line", 10);
    await save("salt-lake", 5);
    await save("red-desert", 30);
    await save("salt-lake", 0); // to its end
    expect(await list()).toEqual([{ titleId: "red-desert", positionSec: 30 }, { titleId: "snow-line", positionSec: 10 }]);

    await save("red-desert", 0);
    await save("snow-line", 0);
    expect(await list()).toEqual([]);

    const someoneElse = await playwright.request.newContext({ baseURL });
    expect(await list(someoneElse)).toEqual([]);
    const unknownTv = await request.get("/api/progress", { headers: { authorization: "Bearer made-up" } });
    expect(unknownTv.status()).toBe(401);
});

test("/api/tv links a TV with a code that works once", async ({ request, playwright, baseURL }) => {
    const tv = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { origin: "null" } });
    const place = (token: string) => tv.get("/api/progress/red-desert", { headers: { authorization: `Bearer ${token}` } });
    const link = (code: string) => request.post("/api/tv/link", { data: { code } });
    await request.put("/api/progress/red-desert", { data: { positionSec: 24 } });

    const { code, secret, expiresInSec } = await (await tv.post("/api/tv/code")).json();
    expect(code).toMatch(/^[BCDFGHJKLMNPQRSTVWXZ]{6}$/);
    expect(expiresInSec).toBe(600);
    const ask = () => tv.post("/api/tv/token", { data: { secret } });
    expect((await ask()).status()).toBe(202);

    expect((await link("AAAAAA")).status()).toBe(404);
    // A form on another site can send text, and then the browser wouldn't ask us first.
    const form = await request.post("/api/tv/link", { data: JSON.stringify({ code }), headers: { "content-type": "text/plain" } });
    expect(form.status()).toBe(415);
    expect((await ask()).status()).toBe(202);

    expect((await link(` ${code.slice(0, 3).toLowerCase()}-${code.slice(3)}`)).status()).toBe(204);
    expect((await link(code)).status()).toBe(404);
    const { token } = await (await ask()).json();
    expect((await ask()).status()).toBe(410);

    expect(await (await place(token)).json()).toEqual({ positionSec: 24 });
    expect((await tv.delete("/api/tv/token", { headers: { authorization: `Bearer ${token}` } })).status()).toBe(204);
    expect((await place(token)).status()).toBe(401);
    // The browser on the website is still the same person.
    expect(await (await request.get("/api/progress/red-desert")).json()).toEqual({ positionSec: 24 });
});

test("an old code and an unused TV are forgotten", async ({ request, playwright, baseURL }) => {
    const tv = await playwright.request.newContext({ baseURL });
    const newCode = async () => (await tv.post("/api/tv/code")).json();
    const ask = (secret: string) => tv.post("/api/tv/token", { data: { secret } });
    const link = (code: string) => request.post("/api/tv/link", { data: { code } });

    const old = await newCode();
    await askDatabase("update link_codes set expires_at = now() - interval '1 second' where code = $1", [old.code]);
    expect((await link(old.code)).status()).toBe(404);
    expect((await ask(old.secret)).status()).toBe(410);

    const { code, secret } = await newCode();
    await link(code);
    const { token } = await (await ask(secret)).json();
    const save = () =>
        tv.put("/api/progress/red-desert", { data: { positionSec: 5 }, headers: { authorization: `Bearer ${token}` } });
    expect((await save()).status()).toBe(204);

    const fingerprint = createHash("sha256").update(token).digest("hex");
    await askDatabase("update devices set used_at = now() - interval '366 days' where token_hash = $1", [fingerprint]);
    expect((await save()).status()).toBe(401);
});

test("/api/progress lets the TV app send its token from another site", async ({ request }) => {
    const answer = await request.fetch("/api/progress/red-desert", { method: "OPTIONS", headers: { origin: "null" } });
    expect(answer.status()).toBe(204);
    expect(answer.headers()).toMatchObject({
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "authorization",
        "access-control-allow-methods": expect.stringContaining("PUT"),
    });
});

test("/api/events refuses text that isn't JSON, and text that is far too long", async ({ request }) => {
    expect((await request.post("/api/events", { data: Buffer.from("[{") })).status()).toBe(400);
    expect((await request.post("/api/events", { data: Buffer.alloc(60_000, "a") })).status()).toBe(413);
});
