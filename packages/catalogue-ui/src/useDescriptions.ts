import { useEffect, useSyncExternalStore, type RefObject } from "react";

/** How loud the video is while the voice speaks, compared to before. */
const QUIET = 0.25;

/**
 * An audio description: a voice says what the picture shows, for people who can't see it.
 *
 * The texts come from the <track kind="descriptions"> of the video. Browsers know that kind, but none of them reads it
 * out, so this does it with the browser's own voice.
 */
export function useDescriptions(videoRef: RefObject<HTMLVideoElement | null>, on: boolean) {
    useEffect(() => {
        const video = videoRef.current;
        const track = video?.querySelector<HTMLTrackElement>('track[kind="descriptions"]');
        if (!video || !track || !on) return;
        const descriptions = track.track;

        /** The one that was read out last. */
        let last: TextTrackCue | undefined;
        /** What the voice is saying or is about to say. Chrome forgets to say "end" for a text that nothing points to. */
        const speaking = new Set<SpeechSynthesisUtterance>();
        let volume = 1;

        function read() {
            if (video!.paused) return;
            const cues = Array.from(descriptions.cues ?? []) as VTTCue[];
            const cue = cues.find(({ startTime, endTime }) => startTime <= video!.currentTime && video!.currentTime < endTime);
            if (!cue || cue === last) return;
            last = cue;

            const speech = new SpeechSynthesisUtterance(cue.text);
            speech.lang = navigator.language.startsWith("en") ? navigator.language : "en-US";
            speech.onend = speech.onerror = () => finish(speech);
            if (speaking.size === 0) {
                volume = video!.volume;
                video!.volume = volume * QUIET;
            }
            speaking.add(speech);
            speechSynthesis.speak(speech);
        }

        function finish(speech: SpeechSynthesisUtterance) {
            if (speaking.delete(speech) && speaking.size === 0) video!.volume = volume;
        }

        function stop() {
            if (speaking.size === 0) return;
            speaking.clear();
            video!.volume = volume;
            speechSynthesis.cancel();
            last = undefined; // It didn't get to its end, so it starts again when the video goes on.
        }

        function stopUnlessOver() {
            // A video also pauses when it reaches its end. The voice may finish then.
            if (!video!.ended) stop();
        }

        function jump() {
            stop();
            last = undefined;
        }

        descriptions.mode = "hidden"; // The browser loads the texts, and doesn't draw them.
        descriptions.addEventListener("cuechange", read);
        track.addEventListener("load", read);
        video.addEventListener("playing", read);
        video.addEventListener("seeking", jump);
        video.addEventListener("seeked", read);
        video.addEventListener("pause", stopUnlessOver);
        read();

        return () => {
            descriptions.removeEventListener("cuechange", read);
            track.removeEventListener("load", read);
            video.removeEventListener("playing", read);
            video.removeEventListener("seeking", jump);
            video.removeEventListener("seeked", read);
            video.removeEventListener("pause", stopUnlessOver);
            descriptions.mode = "disabled";
            stop();
        };
    }, [videoRef, on]);
}

/** Whether this browser has a voice that speaks English. Some TVs have none. */
export function useCanSpeak() {
    return useSyncExternalStore(listenToVoices, canSpeak, () => false);
}

function canSpeak() {
    // Android writes "en_US" where others write "en-US".
    return "speechSynthesis" in window && speechSynthesis.getVoices().some(({ lang }) => /^en([-_]|$)/i.test(lang));
}

/** Some browsers load their voices after the page. */
function listenToVoices(onChange: () => void) {
    // Older versions of Safari have voices, but can't tell when the list changes.
    if (!("speechSynthesis" in window) || !speechSynthesis.addEventListener) return () => {};
    speechSynthesis.addEventListener("voiceschanged", onChange);
    return () => speechSynthesis.removeEventListener("voiceschanged", onChange);
}
