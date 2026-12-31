import type { Show } from "@tenfoot-stream/sample-shows";
import { Button, ButtonLink } from "@tenfoot-stream/ui";
import { useEffect, useRef } from "react";
import { pictureOf, watchPageOf } from "./pageOf";

export function ShowScreen({ show }: { show: Show }) {
    const screen = useRef<HTMLElement>(null);

    // Something always needs the focus. See HomeScreen.
    useEffect(() => screen.current?.querySelector("a")?.focus(), []);

    return (
        <article ref={screen} className="show-screen">
            <div className="show-text">
                <h1>{show.title}</h1>
                <p id="description">{show.description}</p>
                <div className="show-actions">
                    {/* A remote only stops at links and buttons, so a screen reader says the description here too. */}
                    <ButtonLink href={watchPageOf(show)} aria-describedby="description">Watch</ButtonLink>
                    <Button className="quiet-button" onClick={() => history.back()}>Back</Button>
                </div>
            </div>
            <img alt="" src={pictureOf(show)} className="show-picture" />
        </article>
    );
}
