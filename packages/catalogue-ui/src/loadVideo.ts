/// <reference path="./hls-light.d.ts" />
import type Hls from "hls.js/light";

/**
 * Puts a video in the player, from `startAt` (in seconds): an HLS stream (.m3u8) or a video file. Call the function it returns to take it out.
 *
 * HLS is a video cut into short pieces, each in several qualities, so that a slow connection gets smaller pieces.
 * hls.js picks and joins the pieces. It is a large file, so it only loads when there is something to play.
 */
export function loadVideo(video: HTMLVideoElement, src: string, startAt: number, onFail: () => void) {
    let hls: Hls | undefined;
    let stopped = false;

    // Older iPhones don't let a page join the pieces, but they can play HLS by themselves.
    const canJoinPieces = "MediaSource" in window || "ManagedMediaSource" in window;

    if (!src.includes(".m3u8") || !canJoinPieces) {
        video.src = src;
        video.currentTime = startAt;
    } else {
        import("hls.js/light")
            .then(({ default: Hls }) => {
                if (stopped) return;
                // Without this setting, a small player would download a picture that is larger than it can show.
                hls = new Hls({ capLevelToPlayerSize: true, startPosition: startAt });
                // hls.js tries again by itself first. "fatal" means that it has given up.
                hls.on(Hls.Events.ERROR, (_, error) => {
                    if (error.fatal) onFail();
                });
                // Connects the <video> only once the list of qualities is here, so a try that got nothing leaves
                // nothing to clean up. Without this, WebKit on Linux crashed on "Try again".
                hls.on(Hls.Events.MANIFEST_PARSED, () => hls?.attachMedia(video));
                hls.loadSource(src);
            })
            .catch(onFail);
    }

    return () => {
        stopped = true;
        if (hls) {
            hls.destroy(); // Also empties the <video>.
        } else {
            video.removeAttribute("src");
            video.load();
        }
    };
}
