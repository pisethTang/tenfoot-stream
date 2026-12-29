// The library is one file, and parts of it need the browser, so any file that imports it
// says "use client". See Rows.tsx.
"use client";

import { SkipLink } from "@tenfoot-stream/ui";
import Link from "next/link";

export function Header() {
    return (
        <>
            <SkipLink href="#main" />
            <header className="site-header">
                <Link href="/" className="site-name">tenfoot-stream</Link>
            </header>
        </>
    );
}
