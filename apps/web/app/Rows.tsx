// Card gets Next.js's Link here, and Next.js can't send a component from the server to the browser.
// "use client" makes this whole file run in the browser too, so nothing has to be sent.
"use client";

import { makeContinueRow, TrackedShow } from "@tenfoot-stream/catalogue-ui";
import { usePlaces } from "@tenfoot-stream/progress";
import { allShows, type Row } from "@tenfoot-stream/sample-shows";
import { Card, Rail } from "@tenfoot-stream/ui";
import Link from "next/link";
import { pageOf } from "./pageOf";
import { progressApi } from "./progressApi";

/** The rows of the home screen, with "Continue watching" on top for someone who hasn't finished a video. */
export function Rows({ rows }: { rows: Row[] }) {
    const places = usePlaces(progressApi);
    const continueRow = makeContinueRow(places ?? [], allShows);

    return (
        <div className="rows">
            {!places && <div className="continue-space" />}
            {(continueRow.items.length > 0 ? [continueRow, ...rows] : rows).map((row) => (
                <Rail key={row.id} title={row.title}>
                    {row.items.map(({ show, detail }, index) => (
                        <TrackedShow key={show.slug} titleId={show.slug} rowId={row.id} position={index + 1}>
                            <Card
                                href={pageOf(show)}
                                linkAs={Link}
                                title={show.title}
                                image={show.image}
                                detail={detail}
                            />
                        </TrackedShow>
                    ))}
                </Rail>
            ))}
        </div>
    );
}
