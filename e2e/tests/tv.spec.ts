import type { APIRequestContext, Page } from "@playwright/test";
import { answerVideos, expect, expectNoAxeViolations, stopAt, test, videoTime } from "./test";

// These tests only press the keys that a remote has. The OK key is Enter.

/** The built app, opened from its files. A TV does the same. */
const APP = new URL("../../apps/tv/dist/index.html", import.meta.url).href;

test("every link can be reached with the arrow keys", async ({ page }) => {
    await page.goto(APP);
    const links = page.getByRole("link");
    await expect(links.first()).toBeFocused();

    const reached = new Set([await focusedLink(page)]);
    await page.keyboard.press("ArrowUp");
    reached.add(await focusedLink(page));
    await page.keyboard.press("ArrowDown");
    for (let row = 0; row < 3; row++) {
        await page.keyboard.press("ArrowDown");
        for (let press = 0; press < 10; press++) await page.keyboard.press("ArrowLeft");
        for (let press = 0; press < 10; press++) {
            reached.add(await focusedLink(page));
            await page.keyboard.press("ArrowRight");
        }
    }
    expect(reached.size).toBe(await links.count());
});

test("the focused item is never in the outer 5% of the screen, which some TVs cut off", async ({ page }) => {
    await page.goto(APP);
    await expect(page.getByRole("link").first()).toBeFocused();

    for (const key of ["ArrowDown", ...Array(9).fill("ArrowRight"), "ArrowDown", ...Array(9).fill("ArrowRight"), "ArrowDown"]) {
        await page.keyboard.press(key);
        await expect
            .poll(() => page.evaluate(() => {
                const { left, right, top, bottom } = document.activeElement!.getBoundingClientRect();
                return left >= 96 && right <= 1824 && top >= 54 && bottom <= 1026;
            }), { message: `after ${key}, on ${await focusedLink(page)}` })
            .toBe(true);
    }
});

test("a screen reader says what a show is about, because a remote can't stop at plain text", async ({ page }) => {
    await page.goto(APP);
    await expect(page.locator(":focus")).toHaveAccessibleDescription(/^Ten years under the water/);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await expect(page.locator(":focus")).toHaveAccessibleDescription(/^Ten years under the water/);
});

test("the top of the screen never cuts through the title of a row", async ({ page, request }) => {
    await linkWithTwoShows(page, request); // for a third row
    await page.goto(APP);
    await expect(page.getByRole("heading", { name: "Continue watching" })).toBeVisible();
    await expect(page.getByRole("link").first()).toBeFocused();

    for (let row = 1; row <= 3; row++) {
        await page.keyboard.press("ArrowDown");
        const cut = page.getByRole("heading", { level: 2 }).evaluateAll((titles) =>
            titles.filter((title) => title.getBoundingClientRect().top < 0 && title.getBoundingClientRect().bottom > 0).map((title) => title.textContent),
        );
        expect(await cut, `with row ${row} selected`).toEqual([]);
    }
});

test("Samsung's Back key returns to the same Card, and closes the app on the home screen", async ({ page }) => {
    await page.addInitScript(() => {
        // A stand-in for the function that only exists on a Samsung TV.
        const app = { exit: () => (document.title = "closed") };
        const tizen = { application: { getCurrentApplication: () => app }, tvinputdevice: { registerKey() {} } };
        Object.assign(window, { tizen });
    });
    await page.goto(APP);
    await expect(page.getByRole("link").first()).toBeFocused();
    for (const key of ["ArrowDown", "ArrowDown", "ArrowRight", "ArrowRight"]) await page.keyboard.press(key);
    const opened = await focusedLink(page);

    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await pressRemoteKey(page, 10009);
    await expect.poll(() => focusedLink(page)).toBe(opened);
    await expect(page).not.toHaveTitle("closed");

    await pressRemoteKey(page, 10009);
    await expect(page).toHaveTitle("closed");
});

test("a video can be watched with only a remote", async ({ page }) => {
    await page.goto(`${APP}#/titles/night-harbour`);
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await page.keyboard.press("Enter");

    const pause = page.getByRole("button", { name: "Pause" });
    await expect(pause).toBeFocused();
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    // Up to the position bar, and 20 seconds on.
    await page.keyboard.press("ArrowUp");
    const position = page.getByRole("slider", { name: "Position" });
    await expect(position).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(20);
    await expect(page.getByText("You're a jerk, Thom.")).toBeVisible();

    // The buttons hide after 4 seconds, and then the first press only brings them back.
    const controls = page.locator(".tenfoot-player-controls");
    await expect(controls).toHaveCSS("opacity", "0", { timeout: 8000 });
    await page.keyboard.press("ArrowUp");
    await expect(controls).toHaveCSS("opacity", "1");
    await expect(position).toBeFocused();

    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("button", { name: "Back" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
});

test("a video goes on where it stopped on the other device, once the TV is linked", async ({ page: tv, browser }) => {
    test.slow();
    const website = await browser.newPage({ baseURL: "http://127.0.0.1:4310", viewport: { width: 1280, height: 720 } });
    await answerVideos(website);

    // Watch a bit on the website, and stop.
    await website.goto("/titles/red-desert");
    await website.getByRole("link", { name: "Watch" }).click();
    await expect.poll(() => videoTime(website)).toBeGreaterThan(0.2);
    await stopAt(website, 24.5);
    await website.goto("/");

    // Link the TV, with only a remote.
    await tv.goto(APP);
    await expect(tv.getByRole("link").first()).toBeFocused();
    await tv.keyboard.press("ArrowUp");
    await expect(tv.getByRole("link", { name: "Link this TV" })).toBeFocused();
    await tv.keyboard.press("Enter");
    const code = tv.getByText(/^[A-Z]{3} [A-Z]{3}$/);
    await expect(code).toBeVisible();
    await expect(tv.getByText("127.0.0.1:4310/tv")).toBeVisible();
    await expect(tv.getByRole("button", { name: "Back" })).toBeFocused();

    await website.getByRole("link", { name: "Link your TV" }).click();
    await website.getByLabel("Code").fill((await code.innerText()).toLowerCase());
    await website.keyboard.press("Enter");
    await expect(website.getByText("Your TV is linked")).toBeFocused();
    await expect(tv.getByRole("heading", { name: "This TV is linked" })).toBeVisible();
    await expect(tv.getByRole("button", { name: "Back" })).toBeFocused();
    await tv.keyboard.press("Enter");
    await expect(tv.getByRole("link", { name: "Linked TV" })).toBeFocused();

    // The TV goes on where the website stopped.
    await tv.goto(`${APP}#/titles/red-desert`);
    await tv.keyboard.press("Enter");
    await expect.poll(() => videoTime(tv)).toBeGreaterThan(24.2);
    expect(await videoTime(tv)).toBeLessThan(35);
    await stopAt(tv, 40.5);

    // And the website goes on where the TV stopped.
    await website.goto("/titles/red-desert");
    await website.getByRole("link", { name: "Watch" }).click();
    await expect.poll(() => videoTime(website)).toBeGreaterThan(40.2);
    await website.close();

    // Unlinking asks for a new code right away.
    await tv.goto(`${APP}#/link`);
    await tv.keyboard.press("ArrowRight");
    await expect(tv.getByRole("button", { name: "Unlink this TV" })).toBeFocused();
    await tv.keyboard.press("Enter");
    await expect(code).toBeVisible();
    await expect(tv.getByRole("button", { name: "Back" })).toBeFocused();
});

test("Continue watching on a linked TV, where something always has the focus", async ({ page, request }) => {
    test.slow();
    await linkWithTwoShows(page, request);
    await page.goto(APP);
    const shows = page.getByRole("list", { name: "Continue watching" }).getByRole("listitem");
    await expect(shows).toHaveText([/Red Desert.*Stopped at 0:24/, /Snow Line.*Stopped at 0:10/]);

    // Watch the first one to its end. An LG TV goes back in the browser's history.
    await page.keyboard.press("ArrowDown");
    await expect(shows.first().getByRole("link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(24.2);
    await stopAt(page, 59, 0);
    await page.goBack();
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await page.goBack();

    // Its Card, which had the focus, is gone now.
    await expect(shows).toHaveText([/Snow Line/]);
    await expect(page.getByRole("link", { name: "See details" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(shows.first().getByRole("link")).toBeFocused();
});

test("a TV that the website doesn't know any more can be linked again", async ({ page }) => {
    await page.goto(APP);
    await page.evaluate(() => localStorage.setItem("token", "from-long-ago"));
    const [answer] = await Promise.all([page.waitForResponse("**/api/progress"), page.reload()]);
    expect(answer.status()).toBe(401);
    await expect(page.getByRole("link", { name: "Link this TV" })).toBeVisible();

    // A video plays all the same.
    await page.goto(`${APP}#/titles/red-desert`);
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.2);
});

test("the play, pause, rewind and forward keys of the remote work", async ({ page }) => {
    await page.addInitScript(() => {
        // A stand-in for a Samsung TV whose remote has no forward key.
        const names: string[] = [];
        const registerKey = (name: string) => {
            if (name === "MediaFastForward") throw new Error("InvalidValuesError");
            names.push(name);
        };
        Object.assign(window, { names, tizen: { tvinputdevice: { registerKey } } });
    });
    await page.goto(`${APP}#/watch/tall-forest`);
    expect(await page.evaluate(() => (window as unknown as { names: string[] }).names)).toEqual([
        "MediaPlay",
        "MediaPause",
        "MediaPlayPause",
        "MediaRewind",
    ]);

    const [play, pause] = [page.getByRole("button", { name: "Play" }), page.getByRole("button", { name: "Pause" })];
    await pressRemoteKey(page, 415);
    await expect(pause).toBeVisible();
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    await pressRemoteKey(page, 19);
    await expect(play).toBeVisible();

    await pressRemoteKey(page, 417);
    await pressRemoteKey(page, 417);
    await expect.poll(() => videoTime(page)).toBeGreaterThan(20);
    await pressRemoteKey(page, 412);
    await expect.poll(() => videoTime(page)).toBeLessThan(15);

    await pressRemoteKey(page, 10252);
    await expect(pause).toBeVisible();
    await pressRemoteKey(page, 10252);
    await expect(play).toBeVisible();
});

test("the API hears the same events as from the website", async ({ page, sentEvents }) => {
    test.slow(); // Events are sent every 5 seconds, and the video has to play to its end.
    await page.goto(APP);
    await expect.poll(() => sentEvents, { timeout: 10_000 }).toContainEqual({
        type: "impression",
        titleId: "tall-forest",
        rowId: "because-you-watched",
        position: 2,
    });

    // To the second show of the row "Because you watched", then to its video.
    for (const key of ["ArrowDown", "ArrowRight"]) await page.keyboard.press(key);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    // A pause doesn't start the video again.
    await pressRemoteKey(page, 19);
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    await pressRemoteKey(page, 415);
    await page.locator("video").evaluate((video: HTMLVideoElement) => (video.currentTime = 58));

    await expect.poll(() => sentEvents.filter((event) => event.type !== "impression"), { timeout: 20_000 }).toEqual([
        { type: "click", titleId: "tall-forest", rowId: "because-you-watched", position: 2 },
        { type: "play", titleId: "tall-forest" },
        { type: "complete", titleId: "tall-forest" },
    ]);
});

for (const screen of ["#", "#/titles/the-long-reef", "#/watch/the-long-reef", "#/link"]) {
    test(`${screen} has no accessibility mistakes that axe can find`, async ({ page }) => {
        await page.goto(APP + screen);
        await expect(page.locator(":focus")).toBeVisible();
        await expectNoAxeViolations(page);
    });
}

/** The app then belongs to someone who stopped Snow Line at 0:10, and after that Red Desert at 0:24. */
async function linkWithTwoShows(page: Page, request: APIRequestContext) {
    const api = "http://127.0.0.1:4310/api";
    await request.put(`${api}/progress/snow-line`, { data: { positionSec: 10 } });
    await request.put(`${api}/progress/red-desert`, { data: { positionSec: 24 } });

    const { code, secret } = await (await request.post(`${api}/tv/code`)).json();
    await request.post(`${api}/tv/link`, { data: { code } });
    const { token } = await (await request.post(`${api}/tv/token`, { data: { secret } })).json();
    await page.addInitScript((token) => localStorage.setItem("token", token), token);
}

/** A show can be in several rows, so its name alone doesn't say which Card it is. */
const focusedLink = (page: Page) =>
    page.evaluate(() => {
        const focused = document.activeElement!;
        return `${[...document.querySelectorAll("a")].indexOf(focused as HTMLAnchorElement)}: ${focused.textContent}`;
    });

/** Playwright has no name for the extra keys of a remote, so this sends their number. */
const pressRemoteKey = (page: Page, keyCode: number) =>
    page.evaluate((code) => {
        const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true });
        Object.defineProperty(event, "keyCode", { value: code });
        document.activeElement!.dispatchEvent(event);
    }, keyCode);
