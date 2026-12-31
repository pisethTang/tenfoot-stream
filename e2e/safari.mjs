// Plays a video in the real Safari, on a Mac or in the iPhone simulator. The other tests use WebKit for Linux, which has
// the same engine but other video code. Playwright can't use the real Safari, so this uses the driver that Apple makes.
//
//   sudo safaridriver --enable      once
//   safaridriver -p 4444            in a second terminal
//   node safari.mjs mac             or iphone, with a simulator open. Needs the website on http://127.0.0.1:4310
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { Builder, By, until } from "selenium-webdriver";

const [device = "mac", site = "http://127.0.0.1:4310"] = process.argv.slice(2);
const iPhone = { browserName: "Safari", platformName: "iOS", "safari:useSimulator": true };

const driver = await connect();

/** Tries a few times, because Safari on a new simulator can need longer than Apple's driver waits. */
async function connect(attempt = 1) {
    try {
        return await new Builder()
            .usingServer("http://127.0.0.1:4444")
            .withCapabilities(device === "iphone" ? iPhone : { browserName: "Safari" })
            .build();
    } catch (error) {
        if (attempt === 4) throw error;
        console.log(`Safari didn't answer (${attempt}): ${error.message.slice(0, 200)}`);
        return connect(attempt + 1);
    }
}

const video = () =>
    driver.executeScript(`
        const { currentTime, paused, videoWidth, error, src } = document.querySelector("video");
        return { currentTime, paused, videoWidth, error: error && error.message, src: src.slice(0, 40) };
    `);
const button = (name) => driver.wait(until.elementLocated(By.xpath(`//button[normalize-space()="${name}"]`)), 20_000);

/** What is on the screen. On GitHub's Mac, Safari doesn't draw text or pictures on any website, only the video. */
function picture(name) {
    const file = `test-results/safari-${device}-${name}.png`;
    if (device === "iphone") execFileSync("xcrun", ["simctl", "io", "booted", "screenshot", file]);
    else execFileSync("screencapture", ["-x", file]);
}

/** Waits until the video says what it should, and shows what it said if it never does. */
async function expectVideo(what, isTrue, timeout = 20_000) {
    let last;
    await driver.wait(async () => isTrue((last = await video())), timeout, what).catch(() => assert.fail(`${what}: ${JSON.stringify(last)}`));
    console.log("ok:", what, JSON.stringify(last));
}

try {
    await mkdir("test-results", { recursive: true });
    const capabilities = await driver.getCapabilities();
    console.log(capabilities.get("browserName"), capabilities.get("browserVersion"), capabilities.get("platformName"));

    await driver.get(`${site}/titles/red-desert`);
    const watch = await driver.wait(until.elementLocated(By.linkText("Watch")), 10_000);
    // GitHub's iPhone is so slow that a tap becomes a long press, which opens a preview of the link.
    if (device === "iphone") await driver.executeScript("arguments[0].click()", watch);
    else await watch.click();
    await driver.wait(until.elementLocated(By.css("video")), 20_000);

    await expectVideo("the video is ready", ({ videoWidth }) => videoWidth > 0);
    // Safari may wait for the person to press Play before it plays a video with sound.
    await driver.sleep(1500);
    console.log("starts by itself:", !(await video()).paused);
    if ((await video()).paused) await (await button("Play")).click();
    await expectVideo("it plays", ({ currentTime }) => currentTime > 3);

    await (await button("Pause")).click();
    await expectVideo("it pauses", ({ paused }) => paused);

    const { currentTime } = await video();
    await (await button("Forward 10 s")).click();
    await (await button("Forward 10 s")).click();
    await expectVideo("it jumps forward", (now) => now.currentTime > currentTime + 15);

    await (await button("Play")).click();
    const caption = await driver.wait(until.elementLocated(By.css(".tenfoot-player-caption")), 20_000);
    console.log("ok: a caption:", await caption.getText());
    picture("playing");

    const names = await Promise.all((await driver.findElements(By.css("button"))).map((element) => element.getText()));
    console.log("buttons:", names.join(" | "));
} catch (error) {
    picture("failed");
    throw error;
} finally {
    await driver.quit();
}
