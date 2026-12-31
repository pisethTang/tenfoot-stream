import { Player } from "@tenfoot-stream/catalogue-ui";
import { track } from "@tenfoot-stream/events";
import { useProgress } from "@tenfoot-stream/progress";
import { sampleVideo, type Show } from "@tenfoot-stream/sample-shows";
import { progressApi } from "./api";

export function WatchScreen({ show }: { show: Show }) {
    const { startAt, save } = useProgress(show.slug, progressApi);

    return (
        <Player
            title={show.title}
            detail={sampleVideo.credit}
            src={startAt === undefined ? undefined : sampleVideo.src}
            startAt={startAt}
            captions={sampleVideo.captions}
            descriptions={sampleVideo.descriptions}
            onBack={() => history.back()}
            onStart={() => track({ type: "play", titleId: show.slug })}
            onEnd={() => track({ type: "complete", titleId: show.slug })}
            // Without a link, nobody knows whose place it is.
            onProgress={progressApi.isKnown() ? save : undefined}
        />
    );
}
