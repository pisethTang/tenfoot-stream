import { useSyncExternalStore } from "react";

// The shows someone wants to watch later, kept in this browser until there is an API: "red-desert,snow-line".
const KEY = "my-list";

export function useMyList() {
    // On the server there is no list yet, so the page starts without it.
    const saved = useSyncExternalStore(listen, read, () => "");
    const slugs = saved ? saved.split(",") : [];

    return {
        slugs,
        add: (slug: string) => save([slug, ...slugs]),
        remove: (slug: string) => save(slugs.filter((other) => other !== slug)),
        clear: () => save([]),
    };
}

function read() {
    try {
        return localStorage.getItem(KEY) ?? "";
    } catch {
        return ""; // The person has switched storage off.
    }
}

function save(slugs: string[]) {
    try {
        localStorage.setItem(KEY, slugs.join(","));
    } catch {
        return;
    }
    window.dispatchEvent(new Event(KEY));
}

/** The browser sends "storage" only to the other tabs, so this tab has an event of its own. */
function listen(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(KEY, onChange);
    return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener(KEY, onChange);
    };
}
