import { AxeBuilder } from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const VIDEO_FILES = new URL("../../packages/sample-shows/video/", import.meta.url);
const VIDEO_SITE = /^https:\/\/pisethtang\.github\.io\/tenfoot-stream\/video\/(.+)$/;

const CONTENT_TYPES: Record<string, string> = {
    ".m3u8": "application/vnd.apple.mpegurl",
    ".m4s": "video/iso.segment",
    ".mp4": "video/mp4",
    ".vtt": "text/vtt",
};

type VideoSite = {
    /** While true, the video can't be reached, as with a broken connection. */
    down: boolean;
};

/** A data event, without the time. */
type SentEvent = { type: string; titleId: string; rowId?: string; position?: number };

export const test = base.extend<{ videoSite: VideoSite; sentEvents: SentEvent[]; noErrors: void }>({
    /** Answers with the files of this repo, so a test sees the video of its own branch and needs no internet. */
    videoSite: [
        async ({ page }, use) => {
            const site: VideoSite = { down: false };
            await answerVideos(page, site);
            await use(site);
        },
        { auto: true },
    ],

    /** The data events that the API has accepted from the page so far. */
    sentEvents: async ({ page }, use) => {
        const sent: SentEvent[] = [];
        page.on("response", (response) => {
            if (!response.url().endsWith("/api/events")) return;
            expect(response.status()).toBe(204);
            for (const { ts, ...event } of JSON.parse(response.request().postData()!)) sent.push(event);
        });
        await use(sent);
    },

    /** Every test also fails if the page throws an error. */
    noErrors: [
        async ({ page }, use) => {
            const errors: string[] = [];
            page.on("pageerror", (error) => errors.push(error.message));
            await use();
            expect(errors).toEqual([]);
        },
        { auto: true },
    ],
});

export { expect };

/** Only needed for a second page. The first one of a test already has this, through `videoSite`. */
export async function answerVideos(page: Page, site: VideoSite = { down: false }) {
    await page.route(VIDEO_SITE, async (route) => {
        if (site.down) return route.abort();
        const [, file] = VIDEO_SITE.exec(route.request().url())!;
        await route.fulfill({
            body: await readFile(new URL(file!, VIDEO_FILES)),
            contentType: CONTENT_TYPES[extname(file!)],
            headers: { "access-control-allow-origin": "*" },
        });
    });
}

/** axe finds common accessibility mistakes, such as text that is hard to read or a button without a name. */
export async function expectNoAxeViolations(page: Page) {
    // The switched-off rule is about sound that starts by itself. Here, it starts because the person pressed Watch.
    const { violations } = await new AxeBuilder({ page }).disableRules("no-autoplay-audio").analyze();
    expect(violations.map(({ id, nodes }) => ({ id, html: nodes.map((node) => node.html) }))).toEqual([]);
}

/**
 * Gives the browser one English voice, or none. The browsers of the tests have no voices of their own.
 *
 * The voice makes no sound. It writes down what it is told to say in `window.voice.said`, and says it until the test
 * calls `window.voice.finish()`.
 */
export async function setVoices(page: Page, languages: string[]) {
    await page.addInitScript((languages) => {
        const voice = {
            said: [] as string[],
            queue: [] as SpeechSynthesisUtterance[],
            finish: () => voice.queue.shift()?.onend?.(new Event("end") as SpeechSynthesisEvent),
        };
        class Utterance {
            constructor(public text: string) {}
        }
        const synthesis = Object.assign(new EventTarget(), {
            getVoices: () => languages.map((lang) => ({ lang })),
            speak: (speech: SpeechSynthesisUtterance) => {
                voice.said.push(speech.text);
                voice.queue.push(speech);
            },
            cancel: () => (voice.queue.length = 0),
        });
        Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance });
        Object.defineProperty(window, "speechSynthesis", { value: synthesis });
        Object.defineProperty(window, "voice", { value: voice });
    }, languages);
}

declare global {
    interface Window {
        voice: { said: string[]; queue: SpeechSynthesisUtterance[]; finish: () => void };
    }
}

/** Where the video is, in seconds. */
export const videoTime = (page: Page) => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime);

/** Jumps to a place in the video, and waits until the API has saved it. */
export async function stopAt(page: Page, time: number, savedAs = Math.floor(time)) {
    const [response] = await Promise.all([
        page.waitForResponse((response) => {
            const request = response.request();
            return request.method() === "PUT" && request.postDataJSON().positionSec === savedAs;
        }),
        page.locator("video").evaluate((video: HTMLVideoElement, time) => (video.currentTime = time), time),
    ]);
    expect(response.status()).toBe(204);
}
