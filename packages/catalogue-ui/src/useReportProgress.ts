import { useEffect, useEffectEvent, type RefObject } from "react";

/** In seconds of video. */
const REPORT_EVERY = 10;

/**
 * Reports the place in the video, so that an app can save it: every 10 seconds, after a longer jump, and when the video
 * pauses or the person leaves. Once the video is over, the place is 0, so that it starts again next time.
 */
export function useReportProgress(videoRef: RefObject<HTMLVideoElement | null>, onProgress?: (seconds: number) => void) {
    const tell = useEffectEvent((seconds: number) => onProgress?.(seconds));

    useEffect(() => {
        const video = videoRef.current!;
        /** What was reported last. Undefined until the video plays: someone who leaves before that hasn't moved. */
        let last: number | undefined;
        let place = 0;

        function report() {
            if (last === undefined || Math.floor(place) === Math.floor(last)) return;
            last = place;
            tell(place);
        }

        function start() {
            last ??= video.currentTime;
        }
        function move() {
            place = video.currentTime;
            if (last !== undefined && Math.abs(place - last) >= REPORT_EVERY) report();
        }
        function pause() {
            // A video also pauses when it reaches its end.
            if (!video.ended) report();
        }
        function end() {
            place = 0;
            report();
        }
        function hide() {
            // The last moment that every browser reports, also when someone closes the tab or switches to another app.
            if (document.visibilityState === "hidden") report();
        }

        video.addEventListener("playing", start);
        video.addEventListener("timeupdate", move);
        video.addEventListener("pause", pause);
        video.addEventListener("ended", end);
        document.addEventListener("visibilitychange", hide);

        return () => {
            report();
            video.removeEventListener("playing", start);
            video.removeEventListener("timeupdate", move);
            video.removeEventListener("pause", pause);
            video.removeEventListener("ended", end);
            document.removeEventListener("visibilitychange", hide);
        };
    }, [videoRef]);
}
