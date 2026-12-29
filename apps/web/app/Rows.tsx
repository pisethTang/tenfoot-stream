// Card gets Next.js's Link here, and Next.js can't send a component from the server to the browser.
// "use client" makes this whole file run in the browser too, so nothing has to be sent.
"use client";

import type { Row } from "@tenfoot-stream/sample-shows";
import { Card, Rail } from "@tenfoot-stream/ui";
import Link from "next/link";
import { pageOf } from "./pageOf";

export function Rows({ rows }: { rows: Row[] }) {
    return (
        <div className="rows">
            {rows.map((row) => (
                <Rail key={row.title} title={row.title}>
                    {row.items.map(({ show, detail }) => (
                        <Card
                            key={show.slug}
                            href={pageOf(show)}
                            linkAs={Link}
                            title={show.title}
                            image={show.image}
                            detail={detail}
                        />
                    ))}
                </Rail>
            ))}
        </div>
    );
}
