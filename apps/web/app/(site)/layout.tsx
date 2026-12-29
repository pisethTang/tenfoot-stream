import type { ReactNode } from "react";
import { Header } from "../Header";

/** Every page except the player, which fills the screen. The name in brackets, (site), isn't part of the address. */
export default function SiteLayout({ children }: { children: ReactNode }) {
    return (
        <>
            <Header />
            <main id="main" tabIndex={-1}>{children}</main>
            <footer className="site-footer">The shows on this site and their pictures are made up.</footer>
        </>
    );
}
