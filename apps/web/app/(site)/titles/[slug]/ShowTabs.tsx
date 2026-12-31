// "use client" for the same reason as in Rows.tsx: Card gets Next.js's Link here.
"use client";

import { TrackedShow } from "@tenfoot-stream/catalogue-ui";
import { moreLike, type Show } from "@tenfoot-stream/sample-shows";
import { Card, Tabs } from "@tenfoot-stream/ui";
import Link from "next/link";
import { pageOf } from "../../../pageOf";

export function ShowTabs({ show }: { show: Show }) {
    const similar = (
        // A list, so that a screen reader says how many there are. Safari needs the role, because the bullets are hidden.
        <ul role="list" className="card-grid">
            {moreLike(show).map((other, index) => (
                <li key={other.slug}>
                    <TrackedShow titleId={other.slug} rowId="more-like-this" position={index + 1}>
                        <Card href={pageOf(other)} linkAs={Link} title={other.title} image={other.image} />
                    </TrackedShow>
                </li>
            ))}
        </ul>
    );
    const details = (
        <dl className="details">
            <dt>Genre</dt>
            <dd>{show.genres.join(", ")}</dd>
            <dt>Length</dt>
            <dd>{lengthOf(show)}</dd>
        </dl>
    );

    return (
        <Tabs
            className="show-tabs"
            label={`More about ${show.title}`}
            tabs={[
                { id: "similar", title: "More like this", content: similar },
                { id: "details", title: "Details", content: details },
            ]}
        />
    );
}

function lengthOf({ minutes }: Show) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}
