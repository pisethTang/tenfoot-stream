import { useEffect, useMemo, useState } from "react";
import { rememberPlace, waitForSaving } from "./places";
import { makeSaver } from "./saver";
import type { Progress } from "./schema";

/**
 * How long someone waits at most before the video starts, in milliseconds. After a quiet hour, the website and its
 * database both have to wake up first.
 */
const LONGEST_WAIT = 5000;

export type ProgressApi = {
    /** Asks the API, and gives back its answer: fetch, with whatever this app has to add to it. */
    ask: (path: string, options?: RequestInit) => Promise<Response>;
    /** Whether the API has seen this device before. If not, a video starts right away, without asking where. */
    isKnown: () => boolean;
};

/**
 * Remembers where someone is in a video.
 *
 * `startAt` is where they stopped, in seconds. It is undefined while the app finds out. `api` has to be the same object
 * each time.
 */
export function useProgress(titleId: string, api: ProgressApi) {
    const [startAt, setStartAt] = useState<number>();

    useEffect(() => {
        let stopped = false;
        const start = (seconds: number) => {
            // Only the first answer counts: a late one would make the video jump.
            if (!stopped) setStartAt((current) => current ?? seconds);
        };

        const timer = setTimeout(start, LONGEST_WAIT, 0);
        load(api, titleId).then(start);

        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [api, titleId]);

    const save = useMemo(() => {
        const saver = makeSaver(async (progress) => {
            const response = await api.ask(pathOf(titleId), {
                method: "PUT",
                body: JSON.stringify(progress),
                keepalive: true, // the browser finishes sending even if the page closes
            });
            if (response.ok) rememberPlace({ titleId, ...progress });
        });
        return (seconds: number) => waitForSaving(saver(seconds));
    }, [api, titleId]);

    return { startAt, save };
}

const pathOf = (titleId: string) => `/api/progress/${titleId}`;

async function load({ ask, isKnown }: ProgressApi, titleId: string) {
    if (!isKnown()) return 0;
    try {
        const response = await ask(pathOf(titleId));
        return response.ok ? ((await response.json()) as Progress).positionSec : 0;
    } catch {
        return 0;
    }
}
