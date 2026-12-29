"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Opened = { href: string; nth: number };

/** After Back, puts the focus on the link that was opened, so people keep their place in the row. */
export function KeepPlace() {
    const path = usePathname();
    const lastPath = useRef(path);

    useEffect(() => {
        // Runs before Next.js opens the page. The browser gives this note back when it returns to this page.
        function remember(event: MouseEvent) {
            const link = (event.target as Element).closest<HTMLAnchorElement>("#main a");
            if (!link) return;

            const opened: Opened = { href: link.href, nth: linksTo(link.href).indexOf(link) };
            history.replaceState({ ...history.state, opened }, "");
        }

        document.addEventListener("click", remember, true);
        return () => document.removeEventListener("click", remember, true);
    }, []);

    useEffect(() => {
        // Not when the page first loads, only after moving from another page.
        if (lastPath.current === path) return;
        lastPath.current = path;

        const opened: Opened | undefined = history.state?.opened;
        if (opened) linksTo(opened.href)[opened.nth]?.focus();
    }, [path]);

    return null;
}

/** A show can be in several rows, so there can be more than one link to it. */
function linksTo(href: string) {
    return Array.from(document.querySelectorAll<HTMLAnchorElement>("#main a")).filter((link) => link.href === href);
}
