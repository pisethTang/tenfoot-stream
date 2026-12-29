import type { Page } from "@playwright/test";
import { expect, expectNoAxeViolations, test, videoTime } from "./test";

// These tests only press the keys that a remote has. The OK key is Enter.

test("every show can be reached with the arrow keys", async ({ page }) => {
    await page.goto("/");
    const links = page.getByRole("link");
    await expect(links.first()).toBeFocused();

    const reached = new Set([await focusedLink(page)]);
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
    await page.goto("/");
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

test("Samsung's Back key returns to the same Card, and closes the app on the home screen", async ({ page }) => {
    await page.addInitScript(() => {
        // A stand-in for the function that only exists on a Samsung TV.
        const app = { exit: () => (document.title = "closed") };
        Object.assign(window, { tizen: { application: { getCurrentApplication: () => app } } });
    });
    await page.goto("/");
    await expect(page.getByRole("link").first()).toBeFocused();
    for (const key of ["ArrowDown", "ArrowDown", "ArrowRight", "ArrowRight"]) await page.keyboard.press(key);
    const opened = await focusedLink(page);

    await page.keyboard.press("Enter");
    await expect(page.getByRole("link", { name: "Watch" })).toBeFocused();
    await pressSamsungKey(page, 10009);
    await expect.poll(() => focusedLink(page)).toBe(opened);
    await expect(page).not.toHaveTitle("closed");

    await pressSamsungKey(page, 10009);
    await expect(page).toHaveTitle("closed");
});

test("a video can be watched with only a remote", async ({ page }) => {
    await page.goto("/#/titles/night-harbour");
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

for (const path of ["/", "/#/titles/the-long-reef", "/#/watch/the-long-reef"]) {
    test(`${path} has no accessibility mistakes that axe can find`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator(":focus")).toBeVisible();
        await expectNoAxeViolations(page);
    });
}

/** A show can be in several rows, so its name alone doesn't say which Card it is. */
const focusedLink = (page: Page) =>
    page.evaluate(() => {
        const focused = document.activeElement!;
        return `${[...document.querySelectorAll("a")].indexOf(focused as HTMLAnchorElement)}: ${focused.textContent}`;
    });

/** Playwright has no name for the keys of a Samsung remote, so this sends their number. */
const pressSamsungKey = (page: Page, keyCode: number) =>
    page.evaluate((code) => {
        const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true });
        Object.defineProperty(event, "keyCode", { value: code });
        document.activeElement!.dispatchEvent(event);
    }, keyCode);
