// Card gets Next.js's Link here, and Next.js can't send a component from the server to the browser.
// "use client" makes this whole file run in the browser too, so nothing has to be sent.
"use client";

import { TrackedShow } from "@tenfoot-stream/catalogue-ui";
import type { Row } from "@tenfoot-stream/sample-shows";
import { Card, Rail } from "@tenfoot-stream/ui";
import Link from "next/link";
import { pageOf } from "./pageOf";

export function Rows({ rows }: { rows: Row[] }) {
    return (
        <div className="rows">
            {rows.map((row) => (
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
