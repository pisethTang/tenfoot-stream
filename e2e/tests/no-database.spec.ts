// The website when its database can't be reached, such as when the free hours of the month are used up.
import { expect, test } from "@playwright/test";

test("every page opens and a video plays", async ({ page }) => {
    for (const path of ["/", "/titles/red-desert"]) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
    }

    await page.getByRole("link", { name: "Watch" }).click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
    await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(1);
});

test("a video starts from the beginning when nobody can say where it stopped", async ({ page, context }) => {
    const url = "http://127.0.0.1:4311";
    await context.addCookies([{ name: "known-device", value: "1", url }, { name: "device", value: "a-token", url: `${url}/api/` }]);
    await page.goto("/titles/red-desert");
    const [answer] = await Promise.all([
        page.waitForResponse("**/api/progress/red-desert"),
        page.getByRole("link", { name: "Watch" }).click(),
    ]);
    expect(answer.status()).toBe(503);
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("the home page has no Continue watching when nobody can say what it would show", async ({ page, context }) => {
    const url = "http://127.0.0.1:4311";
    await context.addCookies([{ name: "known-device", value: "1", url }, { name: "device", value: "a-token", url: `${url}/api/` }]);
    const [answer] = await Promise.all([page.waitForResponse("**/api/progress"), page.goto("/")]);
    expect(answer.status()).toBe(503);
    await expect(page.locator(".continue-space")).toBeHidden(); // the space for it is gone again
    await expect(page.getByRole("list", { name: "New this week" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Continue watching" })).toBeHidden();
});

test("a TV hears that it can't be linked right now", async ({ request }) => {
    expect((await request.post("/api/tv/code")).status()).toBe(503);
});

test("/api/events says that nothing was saved", async ({ request }) => {
    const event = { type: "play", titleId: "red-desert", ts: "2026-12-30T07:00:00.000Z" };
    expect((await request.post("/api/events", { data: [event] })).status()).toBe(503);
});
