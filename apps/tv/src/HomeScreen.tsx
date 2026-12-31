import { Hero, TrackedShow } from "@tenfoot-stream/catalogue-ui";
import { featured, rows } from "@tenfoot-stream/sample-shows";
import { ButtonLink, Card, Rail } from "@tenfoot-stream/ui";
import { useEffect, useRef } from "react";
import { API, readToken } from "./api";
import { LINK_SCREEN, pageOf, pictureOf } from "./pageOf";

export function HomeScreen({ hidden }: { hidden: boolean }) {
    const screen = useRef<HTMLDivElement>(null);
    const lastFocused = useRef<HTMLElement>(null);

    // A remote can only move on from something that has the focus, so something always needs it:
    // the first link at the start, and after Back the link that was opened.
    useEffect(() => {
        if (hidden) return;
        const link = lastFocused.current ?? screen.current?.querySelector("a");
        link?.focus();
    }, [hidden]);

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
                {rows.map((row) => (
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
