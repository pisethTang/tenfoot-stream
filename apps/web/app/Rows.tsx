// Next.js runs components on the server unless their file says "use client".
// Rail and Card react to key presses and failed pictures, which only happen in the browser.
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
