"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Opened = { href: string; row?: string };

/** Runs before Next.js opens the page. The browser gives this note back when it returns to this page. */
function remember(event: MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>("#main a");
    if (!link) return;

    const opened: Opened = { href: link.href, row: rowOf(link) };
    history.replaceState({ ...history.state, opened }, "");
}

// As soon as this file loads. In a useEffect, it started too late for someone who clicks right after the page appears.
if (typeof document !== "undefined") document.addEventListener("click", remember, true);

/** After Back, puts the focus on the link that was opened, so people keep their place in the row. */
export function KeepPlace() {
    const path = usePathname();
    const lastPath = useRef(path);

    useEffect(() => {
        // Not when the page first loads, only after moving from another page.
        if (lastPath.current === path) return;
        lastPath.current = path;

        const opened: Opened | undefined = history.state?.opened;
        if (!opened) return;

        const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("#main a")).filter(({ href }) => href === opened.href);
        // The row can be gone, such as "Continue watching" once the video is over. Then any link to the show will do.
        (links.find((link) => rowOf(link) === opened.row) ?? links[0])?.focus();
    }, [path]);

    return null;
}

/** The title of the row. A show can be in several, and watching it can add one more above them. */
function rowOf(link: Element) {
    return link.closest(".tenfoot-rail")?.querySelector("h2")?.textContent;
}
