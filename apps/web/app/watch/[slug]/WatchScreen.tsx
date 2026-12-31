"use client";

import { Player } from "@tenfoot-stream/catalogue-ui";
import { track } from "@tenfoot-stream/events";
import { useProgress } from "@tenfoot-stream/progress";
import { sampleVideo, type Show } from "@tenfoot-stream/sample-shows";
import { useRouter } from "next/navigation";
import { pageOf } from "../../pageOf";
import { progressApi } from "../../progressApi";

export function WatchScreen({ show }: { show: Show }) {
    const router = useRouter();
    const { startAt, save } = useProgress(show.slug, progressApi);

    function goBack() {
        // Someone who opened this address directly has no page to go back to. Older browsers can't tell.
        if (window.navigation?.canGoBack) router.back();
        else router.replace(pageOf(show));
    }

    return (
        <Player
            title={show.title}
            detail={sampleVideo.credit}
            src={startAt === undefined ? undefined : sampleVideo.src}
            startAt={startAt}
            captions={sampleVideo.captions}
            descriptions={sampleVideo.descriptions}
            fullScreen
            onBack={goBack}
            onStart={() => track({ type: "play", titleId: show.slug })}
            onEnd={() => track({ type: "complete", titleId: show.slug })}
            onProgress={save}
        />
    );
}
