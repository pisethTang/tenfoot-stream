import { SkipLink } from "@tenfoot-stream/ui";
import Link from "next/link";

export function Header() {
    return (
        <>
            <SkipLink href="#main" />
            <header className="site-header">
                <Link href="/" className="site-name">tenfoot-stream</Link>
                <Link href="/tv" className="site-link">Link your TV</Link>
            </header>
        </>
    );
}
