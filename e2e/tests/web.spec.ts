import { expect, expectNoAxeViolations, setVoices, stopAt, test, videoTime } from "./test";

test("after Back, the focus is on the Card that was opened", async ({ page }) => {
    await page.goto("/");
    // Last Island is in several rows, and the focus has to return to this link of it.
    const card = page.locator("main").getByRole("link", { name: "Last Island" }).nth(1);
    await card.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1, name: "Last Island" })).toBeVisible();

    await page.goBack();
    await expect(card).toBeFocused();
    await expect(card).toBeInViewport();
});

test("after Back, the focus is also right for someone who clicks as soon as the page appears", async ({ page }) => {
    await page.addInitScript(() => {
        if (sessionStorage.getItem("clicked")) return;
        // Looks all the time, because a timer is too slow. React adds __reactProps to a link once it handles its clicks.
        const { port1, port2 } = new MessageChannel();
        port1.onmessage = () => {
            const link = document.querySelectorAll<HTMLAnchorElement>("main a[href='/titles/last-island']")[1];
            if (!link || !Object.keys(link).some((key) => key.startsWith("__reactProps"))) return port2.postMessage("");
            sessionStorage.setItem("clicked", "yes");
            link.click();
        };
        port2.postMessage("");
    });
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.getByRole("heading", { level: 1, name: "Last Island" })).toBeVisible();

    await page.goBack();
    await expect(page.locator("main").getByRole("link", { name: "Last Island" }).nth(1)).toBeFocused();
});

test("a show can be added to My list, and the list can be cleared", async ({ page }) => {
    await page.goto("/titles/snow-line");
    await page.getByRole("button", { name: "Add to My list" }).click();
    await expect(page.getByRole("button", { name: "Remove from My list" })).toBeFocused();

    await page.goto("/");
    const myList = page.getByRole("list", { name: "My list" });
    await expect(myList.getByRole("link", { name: "Snow Line" })).toBeVisible();

    const clear = page.getByRole("button", { name: "Clear My list" });
    await clear.click();
    await page.getByRole("dialog").getByRole("button", { name: "Keep it" }).click();
    await expect(clear).toBeFocused();

    await clear.click();
    await page.getByRole("dialog").getByRole("button", { name: "Clear it" }).click();
    await expect(myList).toBeHidden();

    await page.reload();
    await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
    await expect(myList).toBeHidden();
});

test("a video plays with captions", async ({ page }) => {
    await page.goto("/titles/red-desert");
    await page.getByRole("link", { name: "Watch" }).click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeFocused();
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    await page.getByRole("button", { name: "Pause" }).click();
    const position = page.getByRole("slider", { name: "Position" });
    await position.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(position).toHaveAttribute("aria-valuetext", /^0:2\d of 1:00$/);

    // The first caption is there from 0:23 to 0:24.5.
    await page.locator("video").evaluate((video: HTMLVideoElement) => (video.currentTime = 24));
    const caption = page.getByText("You're a jerk, Thom.");
    await expect(caption).toBeVisible();
    await page.getByRole("button", { name: "Captions: on" }).click();
    await expect(caption).toBeHidden();
});

test("the audio description says what the picture shows, and never over the actors", async ({ page }) => {
    await setVoices(page, ["en-AU"]);
    await page.goto("/titles/red-desert");
    await page.getByRole("link", { name: "Watch" }).click();
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    const video = page.locator("video");
    const goTo = (time: number) => video.evaluate((element: HTMLVideoElement, time) => (element.currentTime = time), time);
    const volume = () => video.evaluate((element: HTMLVideoElement) => element.volume);
    const said = () => page.evaluate(() => window.voice.said);
    const engines = "Huge rocket engines glow red, then blast out white flames.";

    // Off at first.
    await goTo(9);
    await expect.poll(() => videoTime(page)).toBeGreaterThan(9.3);
    expect(await said()).toEqual([]);

    // The video gets quieter while the voice speaks.
    await page.getByRole("button", { name: "Audio description: off" }).click();
    await expect(page.getByRole("button", { name: "Audio description: on" })).toBeFocused();
    await expect.poll(said).toEqual([engines]);
    expect(await volume()).toBe(0.25);

    // A pause also stops the voice. After that, it starts its text again, because it didn't get to the end.
    await page.getByRole("button", { name: "Pause" }).click();
    await expect.poll(() => page.evaluate(() => window.voice.queue.length)).toBe(0);
    expect(await volume()).toBe(1);
    await page.getByRole("button", { name: "Play" }).click();
    await expect.poll(said).toEqual([engines, engines]);
    await page.evaluate(() => window.voice.finish());
    expect(await volume()).toBe(1);

    // Nothing while the actors speak.
    await goTo(30);
    await expect.poll(() => videoTime(page)).toBeGreaterThan(30.5);
    expect(await said()).toHaveLength(2);

    await goTo(45.2);
    await expect.poll(said).toHaveLength(3);
    await page.getByRole("button", { name: "Audio description: on" }).click();
    await expect.poll(() => page.evaluate(() => window.voice.queue.length)).toBe(0);
    expect(await volume()).toBe(1);
});

test("a browser without an English voice has no button for the audio description", async ({ page }) => {
    await setVoices(page, ["nl-NL"]);
    await page.goto("/watch/red-desert");
    await expect(page.getByRole("button", { name: "Captions: on" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Audio description/ })).toBeHidden();
});

test("a video goes on where it stopped, and starts again once it is over", async ({ page }) => {
    /** Presses Watch, because a browser only plays sound after a click. */
    async function watch(show: string) {
        await page.goto(`/titles/${show}`);
        await page.getByRole("link", { name: "Watch" }).click();
    }

    await watch("red-desert");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.2);
    await stopAt(page, 24.5);

    await watch("red-desert");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(24.2);
    expect(await videoTime(page)).toBeLessThan(35);

    // Another show has its own place.
    await watch("snow-line");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.2);
    expect(await videoTime(page)).toBeLessThan(10);

    await watch("red-desert");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(24.2);
    await stopAt(page, 59, 0);

    await watch("red-desert");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.2);
    expect(await videoTime(page)).toBeLessThan(10);
});

test("Continue watching has the shows that someone hasn't finished", async ({ page, browserName }) => {
    test.slow(); // plays three videos
    const row = page.getByRole("list", { name: "Continue watching" });
    const newRow = page.getByRole("list", { name: "New this week" });
    async function watch(time: number, savedAs?: number) {
        await page.getByRole("link", { name: "Watch" }).click();
        await expect.poll(() => videoTime(page)).toBeGreaterThan(0.2);
        await stopAt(page, time, savedAs);
        await page.getByRole("button", { name: "Back", exact: true }).click();
        await page.getByRole("link", { name: "tenfoot-stream" }).waitFor();
    }

    await page.goto("/");
    await expect(newRow).toBeVisible();
    await expect(row).toBeHidden();

    await newRow.getByRole("link", { name: "River Mouth" }).click();
    await watch(12.5);
    await page.goBack();
    // The video goes on until the player closes, and on a slow computer that takes a second or more.
    const riverMouth = /River Mouth.*Stopped at 0:1\d/;
    await expect(row.getByRole("listitem")).toHaveText([riverMouth]);

    // The new row has the same show, but the focus goes back to where it was opened.
    await expect(newRow.getByRole("link", { name: "River Mouth" })).toBeFocused();

    await newRow.getByRole("link", { name: "Red Desert" }).click();
    await watch(24.5);
    await page.goBack();
    const both = [/Red Desert.*Stopped at 0:2\d/, riverMouth];
    await expect(row.getByRole("listitem")).toHaveText(both);

    // The same after a reload, and nothing on the page jumps. Only Chromium measures that.
    await page.addInitScript(() => {
        window.jumps = 0;
        const add = (list: PerformanceObserverEntryList) => list.getEntries().forEach((jump) => (window.jumps += (jump as unknown as { value: number }).value));
        if (PerformanceObserver.supportedEntryTypes.includes("layout-shift")) new PerformanceObserver(add).observe({ type: "layout-shift", buffered: true });
    });
    for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/");
        await expect(row.getByRole("listitem")).toHaveText(both);
        if (browserName === "chromium") expect(await page.evaluate(() => window.jumps), `${width} px wide`).toBeLessThan(0.01);
    }

    // A video that is over leaves the row, and the focus goes to another link to the show.
    await row.getByRole("link", { name: "Red Desert" }).click();
    await watch(59, 0);
    await page.goBack();
    await expect(row.getByRole("listitem")).toHaveText([/River Mouth/]);
    await expect(page.locator("main").getByRole("link", { name: "Red Desert" }).first()).toBeFocused();
});

test("Back in the player returns to the show", async ({ page, videoSite, browserName }) => {
    // WebKit on Linux sometimes crashes when a page closes a video, even on a page with only hls.js.
    // So in WebKit, this test runs without the video.
    videoSite.down = browserName === "webkit";
    await page.goto("/titles/salt-lake");
    const watch = page.getByRole("link", { name: "Watch" });
    await watch.click();
    if (!videoSite.down) await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Salt Lake" })).toBeVisible();
    await expect(watch).toBeFocused();
});

test("when the video can't be reached, Try again plays it later", async ({ page, videoSite }) => {
    videoSite.down = true;
    await page.goto("/titles/river-mouth");
    await page.getByRole("link", { name: "Watch" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "This video can't play right now." })).toBeVisible();

    videoSite.down = false;
    await expect(page.getByRole("button", { name: "Try again" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);
});

test("Back in the player works for someone who opened its address directly", async ({ page, videoSite }) => {
    videoSite.down = true;
    await page.goto("/watch/tall-forest");
    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Tall Forest" })).toBeVisible();
});

test("the API hears which shows were seen, opened, started and finished", async ({ page, sentEvents }) => {
    test.slow(); // Events are sent every 5 seconds, and the video has to play to its end.
    const soon = { timeout: 10_000 };
    await page.goto("/");
    await expect.poll(() => sentEvents, soon).toContainEqual({
        type: "impression",
        titleId: "tall-forest",
        rowId: "because-you-watched",
        position: 2,
    });
    // This row is still below the screen.
    expect(sentEvents.filter((event) => event.rowId === "new-this-week")).toEqual([]);

    const row = page.getByRole("list", { name: "New this week" });
    await row.getByRole("link", { name: "Red Desert" }).click();
    await page.getByRole("link", { name: "Watch" }).click();
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.5);

    // A pause doesn't start the video again.
    await page.getByRole("button", { name: "Pause" }).click();
    await page.getByRole("button", { name: "Play" }).click();
    await page.locator("video").evaluate((video: HTMLVideoElement) => (video.currentTime = 58));

    await expect.poll(() => sentEvents.filter((event) => event.type !== "impression"), { timeout: 20_000 }).toEqual([
        { type: "click", titleId: "red-desert", rowId: "new-this-week", position: 2 },
        { type: "play", titleId: "red-desert" },
        { type: "complete", titleId: "red-desert" },
    ]);
});

for (const path of ["/", "/titles/the-long-reef", "/watch/the-long-reef", "/tv", "/not-a-page"]) {
    test(`${path} has no accessibility mistakes that axe can find`, async ({ page }) => {
        await page.goto(path);
        await expectNoAxeViolations(page);
    });
}

test("a screen reader says what a show is about when Tab reaches its button", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "See details The Long Reef" })).toHaveAccessibleDescription(/^Ten years under the water/);
    await page.goto("/titles/tall-forest");
    await expect(page.getByRole("link", { name: "Watch" })).toHaveAccessibleDescription("A year in the life of one tree, and of everything that lives on it.");
});

test("a screen reader can say how many shows are like this one", async ({ page }) => {
    await page.goto("/titles/red-desert");
    await expect(page.getByRole("tabpanel", { name: "More like this" }).getByRole("list").getByRole("listitem")).toHaveCount(5);
});

test("the browser tab has an icon", async ({ page, request }) => {
    await page.goto("/");
    const icons = await page
        .locator('link[rel="icon"]')
        .evaluateAll((links: HTMLLinkElement[]) => links.map((link) => link.href));
    // An SVG, and a favicon.ico for browsers that can't read one.
    expect(icons).toHaveLength(2);
    for (const icon of icons) {
        const answer = await request.get(icon);
        expect(answer.status()).toBe(200);
        expect(answer.headers()["content-type"]).toContain("image/");
        expect(answer.headers()["cache-control"]).toBe("public, max-age=86400");
    }
});

test("a wrong code for a TV gets an answer that a screen reader reads out", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Link your TV" }).click();
    await page.getByLabel("Code").fill("aaa aaa"); // no code has an A
    await page.getByRole("button", { name: "Link TV" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "No TV has this code right now" })).toBeVisible();
    await expect(page.getByLabel("Code")).toHaveAttribute("aria-invalid", "true");
    await expectNoAxeViolations(page);
});

test("nothing in the player lies over a button at 400% zoom", async ({ page }) => {
    await setVoices(page, ["en-AU"]);
    // What is left of a window of 1280 x 1024 at 400%.
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto("/watch/red-desert");
    await expect(page.getByRole("button", { name: "Audio description: off" })).toBeAttached();

    // "trial" does everything for a click except the click: it scrolls there, and checks that nothing is in the way.
    for (const button of await page.getByRole("button").all()) await button.click({ trial: true, timeout: 5000 });
    await page.getByRole("slider", { name: "Position" }).click({ trial: true, timeout: 5000 });
});

test("nothing is wider than a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    for (const path of ["/", "/titles/city-after-rain", "/watch/city-after-rain", "/tv"]) {
        await page.goto(path);
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(width, path).toBeLessThanOrEqual(375);
    }
});

for (const width of [1440, 390]) {
    test(`every page starts in line with the site's name, ${width} px wide`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const left = (name: string) => page.locator(name).evaluate((element) => element.getBoundingClientRect().left);

        for (const path of ["/titles/red-desert", "/tv", "/not-a-page"]) {
            await page.goto(path);
            expect(await left("h1"), path).toBe(await left(".site-name"));
        }
    });
}

test("on a phone, the edge of the screen cuts through a Card, so people see that the row goes on", async ({ page }) => {
    await page.goto("/");
    for (const width of [320, 360, 375, 390, 412, 430]) {
        await page.setViewportSize({ width, height: 800 });
        // How much of the last Card in view shows.
        const inView = await page.locator(".tenfoot-rail-list").nth(1).locator("li").evaluateAll((cards) => {
            const last = cards.map((card) => card.getBoundingClientRect()).findLast((card) => card.left < innerWidth)!;
            return (innerWidth - last.left) / last.width;
        });
        expect(inView, `${width} px wide`).toBeGreaterThan(0.1);
        expect(inView, `${width} px wide`).toBeLessThan(0.9);
    }
});

test("captions never lie across the edge of the picture", async ({ page }) => {
    await page.goto("/watch/red-desert");
    const video = page.locator("video");
    await expect.poll(() => videoTime(page)).toBeGreaterThan(0.2);
    await video.evaluate((element: HTMLVideoElement) => {
        element.pause();
        element.currentTime = 24;
    });
    const caption = page.getByText("You're a jerk, Thom.");
    await expect(caption).toBeVisible();

    // 600 leaves a black bar that is lower than a caption.
    for (const [width, height] of [[1440, 900], [1920, 1080], [1280, 720], [1280, 600], [390, 844]] as const) {
        await page.setViewportSize({ width, height });
        for (const buttons of ["shown", "hidden"]) {
            // The player does this itself after a few seconds, but only while the video plays.
            await page.locator(".tenfoot-player").evaluate((player, hide) => player.classList.toggle("tenfoot-player-idle", hide), buttons === "hidden");
            const { top, bottom } = await caption.evaluate((element) => element.getBoundingClientRect());
            const edge = await video.evaluate((element: HTMLVideoElement) => (innerHeight + (innerWidth * element.videoHeight) / element.videoWidth) / 2);
            expect(top < edge && bottom > edge, `${width} x ${height}, buttons ${buttons}`).toBe(false);
        }
    }
});

declare global {
    interface Window {
        /** How far things on the page moved by themselves. 0.1 is what Google still calls good. */
        jumps: number;
    }
}
