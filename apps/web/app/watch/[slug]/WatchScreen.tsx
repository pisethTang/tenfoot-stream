"use client";

import { Player } from "@tenfoot-stream/catalogue-ui";
import { track } from "@tenfoot-stream/events";
import { sampleVideo, type Show } from "@tenfoot-stream/sample-shows";
import { useRouter } from "next/navigation";
import { pageOf } from "../../pageOf";

export function WatchScreen({ show }: { show: Show }) {
    const router = useRouter();

    function goBack() {
        // Someone who opened this address directly has no page to go back to. Older browsers can't tell.
        if (window.navigation?.canGoBack) router.back();
        else router.replace(pageOf(show));
    }

    return (
        <Player
            title={show.title}
            detail={sampleVideo.credit}
            src={sampleVideo.src}
            captions={sampleVideo.captions}
            descriptions={sampleVideo.descriptions}
            fullScreen
            onBack={goBack}
            onStart={() => track({ type: "play", titleId: show.slug })}
            onEnd={() => track({ type: "complete", titleId: show.slug })}
        />
    );
}
