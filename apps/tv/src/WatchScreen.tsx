import { Player } from "@tenfoot-stream/catalogue-ui";
import { sampleVideo, type Show } from "@tenfoot-stream/sample-shows";

export function WatchScreen({ show }: { show: Show }) {
    return (
        <Player
            title={show.title}
            detail={sampleVideo.credit}
            src={sampleVideo.src}
            captions={sampleVideo.captions}
            onBack={() => history.back()}
        />
    );
}
