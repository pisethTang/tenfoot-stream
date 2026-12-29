// The numbers are the same on Samsung and LG remotes. Only Samsung has a single key for play and pause.
const PLAY = 415;
const PAUSE = 19;
const PLAY_OR_PAUSE = 10252;
const REWIND = 412;
const FORWARD = 417;

const SAMSUNG_NAMES = ["MediaPlay", "MediaPause", "MediaPlayPause", "MediaRewind", "MediaFastForward"];
const JUMP = 10;

/** Makes the play, pause, rewind and forward keys of the remote work. The player's buttons follow the video by themselves. */
export function startMediaKeys() {
    askSamsungForKeys();

    function useKey(event: KeyboardEvent) {
        const video = document.querySelector("video");
        if (!video) return;

        // play() fails if the video isn't ready. Then there is nothing to do.
        const play = () => void video.play().catch(() => {});

        if (event.keyCode === PLAY) play();
        else if (event.keyCode === PAUSE) video.pause();
        else if (event.keyCode === PLAY_OR_PAUSE) video.paused ? play() : video.pause();
        else if (event.keyCode === REWIND) video.currentTime -= JUMP;
        else if (event.keyCode === FORWARD) video.currentTime += JUMP;
    }

    document.addEventListener("keydown", useKey);
    return () => document.removeEventListener("keydown", useKey);
}

/** A Samsung TV only sends these keys to an app that asks for them. */
function askSamsungForKeys() {
    for (const name of SAMSUNG_NAMES) {
        try {
            window.tizen?.tvinputdevice.registerKey(name);
        } catch {
            // The remote of this TV doesn't have the key.
        }
    }
}
