import { Hero, makeContinueRow, TrackedShow } from "@tenfoot-stream/catalogue-ui";
import { usePlaces } from "@tenfoot-stream/progress";
import { allShows, featured, rows } from "@tenfoot-stream/sample-shows";
import { ButtonLink, Card, Rail } from "@tenfoot-stream/ui";
import { useEffect, useRef } from "react";
import { API, progressApi, readToken } from "./api";
import { LINK_SCREEN, pageOf, pictureOf } from "./pageOf";

export function HomeScreen({ hidden }: { hidden: boolean }) {
    const screen = useRef<HTMLDivElement>(null);
    const lastFocused = useRef<HTMLElement>(null);
    const places = usePlaces(progressApi, !hidden);
    const continueRow = makeContinueRow(places ?? [], allShows);

    // A remote can only move on from something that has the focus, so something always needs it: the first link at the
    // start, and after Back the link that was opened. That one is gone if it was in "Continue watching" and the video is
    // over, and a list that arrives later can also take away the link that has the focus.
    useEffect(() => {
        if (hidden || screen.current!.contains(document.activeElement)) return;
        const last = lastFocused.current;
        (last?.isConnected ? last : screen.current!.querySelector("a"))?.focus();
    }, [hidden, places]);

    return (
        <div ref={screen} hidden={hidden} onFocus={(event) => (lastFocused.current = event.target)}>
            <h1 className="visually-hidden">Home</h1>
            <TrackedShow titleId={featured.slug} rowId="featured" position={1}>
                <Hero
                    title={featured.title}
                    description={featured.description}
                    image={pictureOf(featured)}
                    href={pageOf(featured)}
                />
            </TrackedShow>
            <div className="rows">
                {/* Keeps the space free, so that the rows below don't jump down when this one arrives. */}
                {!places && progressApi.isKnown() && <div className="continue-space" />}
                {(continueRow.items.length > 0 ? [continueRow, ...rows] : rows).map((row) => (
                    // The app moves the focus itself. With the Rail's own arrow keys on, one press would move twice.
                    <Rail key={row.id} title={row.title} arrowKeys={false}>
                        {row.items.map(({ show, detail }, index) => (
                            <TrackedShow key={show.slug} titleId={show.slug} rowId={row.id} position={index + 1}>
                                <Card
                                    href={pageOf(show)}
                                    title={show.title}
                                    image={pictureOf(show)}
                                    detail={detail}
                                />
                            </TrackedShow>
                        ))}
                    </Rail>
                ))}
            </div>
            {/* At the top right of the screen. It comes last here, so that the app starts on the first show. */}
            {API && (
                <ButtonLink href={LINK_SCREEN} className="quiet-button link-button">
                    {readToken() ? "Linked TV" : "Link this TV"}
                </ButtonLink>
            )}
        </div>
    );
}
