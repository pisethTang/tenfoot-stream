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

test("/api/events says that nothing was saved", async ({ request }) => {
    const event = { type: "play", titleId: "red-desert", ts: "2026-12-30T07:00:00.000Z" };
    expect((await request.post("/api/events", { data: [event] })).status()).toBe(503);
});
