import type { Show } from "@tenfoot-stream/sample-shows";
import { Button } from "@tenfoot-stream/ui";
import { useEffect, useRef } from "react";
import { watchPageOf } from "./pageOf";

export function ShowScreen({ show }: { show: Show }) {
    const watchLink = useRef<HTMLAnchorElement>(null);

    // Something always needs the focus. See HomeScreen.
    useEffect(() => watchLink.current?.focus(), []);

    return (
        <article className="show-screen">
            <div className="show-text">
                <h1>{show.title}</h1>
                <p>{show.description}</p>
                <div className="show-actions">
                    <a ref={watchLink} href={watchPageOf(show)} className="watch-link">Watch</a>
                    <Button className="quiet-button" onClick={() => history.back()}>Back</Button>
                </div>
            </div>
            <img alt="" src={show.image} className="show-picture" />
        </article>
    );
}
