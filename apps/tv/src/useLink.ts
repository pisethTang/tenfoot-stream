import { useEffect, useState } from "react";
import { API, askAsTv, readToken, saveToken } from "./api";

/** In milliseconds. */
const ASK_EVERY = 3000;

export type Link =
    | { step: "starting" | "linked" | "expired" | "failed" }
    /** Waits for someone to type in this code on the website. */
    | { step: "waiting"; code: string };

/** Links this TV to a person: gets a code, and then asks until someone has typed it in. */
export function useLink() {
    const [link, setLink] = useState<Link>({ step: readToken() ? "linked" : "starting" });
    /** Goes up each time the person asks for a new code. */
    const [attempt, setAttempt] = useState(1);

    useEffect(() => {
        if (readToken()) return;
        let stopped = false;
        const show = (next: Link) => stopped || setLink(next);

        getCode()
            .then(({ code, secret, expiresInSec }) => {
                show({ step: "waiting", code });
                return waitForToken(secret, Date.now() + expiresInSec * 1000, () => stopped);
            })
            .then((token) => {
                if (token) saveToken(token);
                show({ step: token ? "linked" : "expired" });
            })
            .catch(() => show({ step: "failed" }));

        return () => {
            stopped = true;
        };
    }, [attempt]);

    function startAgain() {
        setLink({ step: "starting" });
        setAttempt(attempt + 1);
    }

    return {
        link,
        startAgain,
        unlink: () => {
            // If the website can't be reached, it keeps a token that no TV has any more. It forgets that after a year.
            askAsTv("/api/tv/token", { method: "DELETE" }).catch(() => {});
            saveToken(undefined);
            startAgain();
        },
    };
}

async function getCode(): Promise<{ code: string; secret: string; expiresInSec: number }> {
    const response = await fetch(`${API}/api/tv/code`, { method: "POST" });
    if (!response.ok) throw new Error(`No code: ${response.status}`);
    return response.json();
}

/** Returns nothing if the code expires, or if the person leaves the screen. */
async function waitForToken(secret: string, end: number, isStopped: () => boolean): Promise<string | undefined> {
    while (Date.now() < end) {
        await new Promise((resolve) => setTimeout(resolve, ASK_EVERY));
        if (isStopped()) return;

        try {
            const response = await fetch(`${API}/api/tv/token`, { method: "POST", body: JSON.stringify({ secret }) });
            if (response.status === 200) return (await response.json()).token;
            if (response.status === 410) return;
        } catch {
            // The connection is gone for a moment. The next try is soon.
        }
    }
}
