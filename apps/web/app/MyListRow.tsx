"use client";

import { TrackedShow } from "@tenfoot-stream/catalogue-ui";
import { allShows } from "@tenfoot-stream/sample-shows";
import { Button, Card, Dialog, Rail } from "@tenfoot-stream/ui";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import { pageOf } from "./pageOf";
import { useMyList } from "./useMyList";

export function MyListRow() {
    const { slugs, clear } = useMyList();
    const [asking, setAsking] = useState(false);
    const shows = slugs.flatMap((slug) => allShows.find((show) => show.slug === slug) ?? []);

    function clearList() {
        // flushSync takes the row and the dialog away right now. The button that had the focus goes with them,
        // so the focus moves to the main part of the page. Otherwise it would be lost.
        flushSync(() => {
            setAsking(false);
            clear();
        });
        document.getElementById("main")?.focus({ preventScroll: true });
    }

    if (shows.length === 0) return null;

    return (
        <div className="my-list">
            <Rail title="My list">
                {shows.map((show, index) => (
                    <TrackedShow key={show.slug} titleId={show.slug} rowId="my-list" position={index + 1}>
                        <Card href={pageOf(show)} linkAs={Link} title={show.title} image={show.image} />
                    </TrackedShow>
                ))}
            </Rail>
            <Button className="quiet-button" onClick={() => setAsking(true)}>Clear My list</Button>
            <Dialog open={asking} onClose={() => setAsking(false)} title="Clear My list?" closeText="Keep it">
                <p>This takes {shows.length === 1 ? "1 show" : `all ${shows.length} shows`} off your list.</p>
                <Button onClick={clearList}>Clear it</Button>
            </Dialog>
        </div>
    );
}
