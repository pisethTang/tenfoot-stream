"use client";

import { Button } from "@tenfoot-stream/ui";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { formatTime } from "./formatTime";
import { loadVideo } from "./loadVideo";
import "./Player.css";
import { useCaptions } from "./useCaptions";
import { useCanSpeak, useDescriptions } from "./useDescriptions";
import { useIdle } from "./useIdle";
import { useReportProgress } from "./useReportProgress";

type PlayerProps = {
    /** The name of the film or show. */
    title: string;
    /** A few words under the title, such as who made the video. */
    detail?: string;
    /**
     * The address of the video: an HLS stream (.m3u8) or a video file. Leave it out while the app still finds out what
     * to play, or where to start. The player says "Loading…" until then.
     */
    src?: string;
    /** Where to start, in seconds. */
    startAt?: number;
    /** The address of the English captions, a .vtt file. Another site has to allow it, with a CORS header. */
    captions?: string;
    /**
     * The address of the audio description in English: a .vtt file that says what the picture shows. The browser's own
     * voice reads it out. A browser without an English voice shows no button for it.
     */
    descriptions?: string;
    /** Adds a button for the full screen. A TV app fills the screen already. */
    fullScreen?: boolean;
    /** Runs when the person presses Back. Leave the player here. */
    onBack: () => void;
    /** Runs once, when the video starts. Not again after a pause. */
    onStart?: () => void;
    /** Runs once, when the video reaches its end. */
    onEnd?: () => void;
    /** Runs every 10 seconds, on a pause and when the person leaves, with the place to start next time, in seconds. */
    onProgress?: (seconds: number) => void;
};

const JUMP = 10;
const KEYS_FOR_CONTROLS = ["Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

/** Plays a video on the whole screen, with a mouse, a keyboard or a remote. */
export function Player(props: PlayerProps) {
    const [{ attempt, startAt }, setAttempt] = useState<{ attempt: number; startAt?: number }>({ attempt: 1 });
    // Here and not in Screen, because "Try again" makes a new Screen.
    const onStart = useOnce(props.onStart);
    const onEnd = useOnce(props.onEnd);

    // A new key makes React start the screen again: a new <video>, no error message, loading.
    return (
        <Screen
            key={attempt}
            {...props}
            onStart={onStart}
            onEnd={onEnd}
            startAt={startAt ?? props.startAt ?? 0}
            onTryAgain={(time) => setAttempt({ attempt: attempt + 1, startAt: time })}
        />
    );
}

/** Makes a function that only runs the first time. */
function useOnce(run?: () => void) {
    const done = useRef(false);

    return () => {
        if (done.current) return;
        done.current = true;
        run?.();
    };
}

type ScreenProps = PlayerProps & {
    startAt: number;
    onTryAgain: (time: number) => void;
};

function Screen({ title, detail, src, captions, descriptions, fullScreen = false, startAt, onBack, onStart, onEnd, onProgress, onTryAgain }: ScreenProps) {
    const playerRef = useRef<HTMLElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const [failed, setFailed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [paused, setPaused] = useState(true);
    const [time, setTime] = useState(startAt);
    const [length, setLength] = useState(0);
    /** Width divided by height. Unknown until the video loads. */
    const [shape, setShape] = useState<number>();
    const [captionsOn, setCaptionsOn] = useState(true);
    const [descriptionsOn, setDescriptionsOn] = useState(false);

    // The dot of the position bar moves once a second, so its white line has to do the same.
    const second = Math.floor(time);
    const lastSecond = Math.floor(length);

    const caption = useCaptions(videoRef, captionsOn);
    useDescriptions(videoRef, descriptionsOn);
    useReportProgress(videoRef, onProgress);
    const canSpeak = useCanSpeak();
    const { idle, wake } = useIdle(!paused && !failed);
    const canFillScreen = useSyncExternalStore(listenToFullScreen, () => document.fullscreenEnabled, () => false);
    const fillsScreen = useSyncExternalStore(listenToFullScreen, () => Boolean(document.fullscreenElement), () => false);

    useEffect(() => (src ? loadVideo(videoRef.current!, src, startAt, () => setFailed(true)) : undefined), [src, startAt]);

    function playOrPause() {
        const video = videoRef.current!;
        // play() fails if the video isn't ready. The buttons follow the video's events, so there is nothing to undo.
        if (video.paused) video.play().catch(() => {});
        else video.pause();
    }

    function goTo(seconds: number) {
        const next = Math.min(Math.max(seconds, 0), length);
        videoRef.current!.currentTime = next;
        setTime(next);
    }

    /** While the buttons are hidden, nobody can see which one has the focus, so the first press only shows them. */
    function showButtonsFirst(event: KeyboardEvent) {
        if (idle && KEYS_FOR_CONTROLS.includes(event.key)) {
            event.preventDefault();
            event.stopPropagation();
        }
        wake();
    }

    function jumpWithArrowKeys(event: KeyboardEvent) {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

        event.preventDefault();
        goTo(time + (event.key === "ArrowRight" ? JUMP : -JUMP));
    }

    function playWithMouse(event: PointerEvent) {
        // On a touch screen, a tap only shows the buttons.
        if (event.pointerType === "mouse" && event.button === 0) playOrPause();
    }

    function changeFullScreen() {
        if (document.fullscreenElement) document.exitFullscreen();
        else playerRef.current!.requestFullscreen();
    }

    return (
        <section
            ref={playerRef}
            aria-label="Video player"
            className={`tenfoot-player ${idle ? "tenfoot-player-idle" : ""}`.trim()}
            style={{ "--video-shape": shape } as CSSProperties}
            onKeyDownCapture={showButtonsFirst}
            onPointerMove={wake}
            onPointerDown={wake}
            onFocus={wake}
        >
            <video
                ref={videoRef}
                autoPlay
                playsInline
                // Without this, the browser refuses captions from another site, even if that site allows it.
                crossOrigin="anonymous"
                className="tenfoot-player-video"
                onPointerUp={playWithMouse}
                onPlay={() => setPaused(false)}
                onPause={() => setPaused(true)}
                onLoadedMetadata={({ currentTarget: { videoWidth, videoHeight } }) => videoHeight && setShape(videoWidth / videoHeight)}
                onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
                onDurationChange={(event) => setLength(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
                onWaiting={() => setLoading(true)}
                onCanPlay={() => setLoading(false)}
                onPlaying={() => {
                    setLoading(false);
                    onStart?.();
                }}
                onEnded={onEnd}
                onError={() => setFailed(true)}
            >
                {captions && <track kind="captions" src={captions} srcLang="en" label="English" />}
                {descriptions && <track kind="descriptions" src={descriptions} srcLang="en" label="English" />}
            </video>

            <div className="tenfoot-player-top">
                <Button className="tenfoot-player-quiet" onClick={onBack}>Back</Button>
                <div>
                    <h1 className="tenfoot-player-title">{title}</h1>
                    {detail && <p className="tenfoot-player-detail">{detail}</p>}
                </div>
            </div>

            <p role="status" className="tenfoot-player-status">{loading && !failed ? "Loading…" : ""}</p>

            {failed ? (
                <div className="tenfoot-player-failed">
                    <p role="alert">This video can't play right now.</p>
                    <Button autoFocus onClick={() => onTryAgain(time)}>Try again</Button>
                </div>
            ) : (
                <div className="tenfoot-player-bottom">
                    {caption && <p className="tenfoot-player-caption"><span>{caption}</span></p>}
                    <div className="tenfoot-player-controls">
                        <div className="tenfoot-player-position">
                            <span>{formatTime(time)}</span>
                            <input
                                type="range"
                                aria-label="Position"
                                aria-valuetext={`${formatTime(time)} of ${formatTime(length)}`}
                                min={0}
                                max={lastSecond}
                                value={second}
                                style={{ "--played": `${lastSecond ? (second / lastSecond) * 100 : 0}%` } as CSSProperties}
                                onChange={(event) => goTo(event.currentTarget.valueAsNumber)}
                                onKeyDown={jumpWithArrowKeys}
                            />
                            <span>{formatTime(length)}</span>
                        </div>
                        <div className="tenfoot-player-buttons">
                            <Button autoFocus onClick={playOrPause}>{paused ? "Play" : "Pause"}</Button>
                            <Button className="tenfoot-player-quiet" onClick={() => goTo(time - JUMP)}>Rewind 10 s</Button>
                            <Button className="tenfoot-player-quiet" onClick={() => goTo(time + JUMP)}>Forward 10 s</Button>
                            {captions && (
                                <Button className="tenfoot-player-quiet" onClick={() => setCaptionsOn(!captionsOn)}>
                                    {captionsOn ? "Captions: on" : "Captions: off"}
                                </Button>
                            )}
                            {descriptions && canSpeak && (
                                <Button className="tenfoot-player-quiet" onClick={() => setDescriptionsOn(!descriptionsOn)}>
                                    {descriptionsOn ? "Audio description: on" : "Audio description: off"}
                                </Button>
                            )}
                            {fullScreen && canFillScreen && (
                                <Button className="tenfoot-player-quiet" onClick={changeFullScreen}>
                                    {fillsScreen ? "Exit full screen" : "Full screen"}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

function listenToFullScreen(onChange: () => void) {
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
}
