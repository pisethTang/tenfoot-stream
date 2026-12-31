import { useEffect, useState, type RefObject } from "react";

/**
 * The caption to show at this moment, or "" if there is none.
 *
 * The browser can draw captions itself, but then they end up behind the player's buttons, and look different on each TV.
 */
export function useCaptions(videoRef: RefObject<HTMLVideoElement | null>, on: boolean) {
    const [caption, setCaption] = useState("");

    useEffect(() => {
        const video = videoRef.current;
        const track = video?.querySelector<HTMLTrackElement>('track[kind="captions"]');
        if (!video || !track || !on) return;
        const captions = track.track;

        function read() {
            // The browser has a list of its own, activeCues, but Chromium doesn't update it while the video is paused.
            const cues = Array.from(captions.cues ?? []) as VTTCue[];
            const current = cues.filter((cue) => cue.startTime <= video!.currentTime && video!.currentTime < cue.endTime);
            setCaption(current.map((cue) => cue.getCueAsHTML().textContent).join("\n"));
        }

        captions.mode = "hidden"; // The browser keeps track of the captions, and doesn't draw them.
        captions.addEventListener("cuechange", read);
        track.addEventListener("load", read);
        video.addEventListener("seeked", read);
        read();

        return () => {
            captions.removeEventListener("cuechange", read);
            track.removeEventListener("load", read);
            video.removeEventListener("seeked", read);
            captions.mode = "disabled";
            setCaption("");
        };
    }, [videoRef, on]);

    return caption;
}
