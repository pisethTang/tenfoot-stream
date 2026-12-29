// Card gets Next.js's Link here, and Next.js can't send a component from the server to the browser.
// "use client" makes this whole file run in the browser too, so nothing has to be sent.
"use client";

import { Card, Rail } from "@tenfoot-stream/ui";
import Link from "next/link";
import { pageOf, pictureOf, type Row } from "./shows";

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
                            image={pictureOf(show)}
                            detail={detail}
                        />
                    ))}
                </Rail>
            ))}
        </div>
    );
}
