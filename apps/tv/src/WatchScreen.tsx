import { Player } from "@tenfoot-stream/catalogue-ui";
import { track } from "@tenfoot-stream/events";
import { sampleVideo, type Show } from "@tenfoot-stream/sample-shows";

export function WatchScreen({ show }: { show: Show }) {
    return (
        <Player
            title={show.title}
            detail={sampleVideo.credit}
            src={sampleVideo.src}
            captions={sampleVideo.captions}
            descriptions={sampleVideo.descriptions}
            onBack={() => history.back()}
            onStart={() => track({ type: "play", titleId: show.slug })}
            onEnd={() => track({ type: "complete", titleId: show.slug })}
        />
    );
}
