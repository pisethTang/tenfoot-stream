import type { Progress } from "./schema";

/**
 * Makes a function that saves a place, one at a time. Two at once could arrive in the wrong order, and then the older
 * place would win. While one is on its way, only the newest of the others waits.
 */
export function makeSaver(send: (progress: Progress) => Promise<unknown>) {
    let sending = false;
    let next: Progress | undefined;

    return async function save(seconds: number) {
        next = { positionSec: Math.floor(seconds) };
        if (sending) return;

        sending = true;
        while (next) {
            const progress: Progress = next;
            next = undefined;
            // A place that can't be saved is lost. The next one comes a few seconds later.
            await send(progress).catch(() => {});
        }
        sending = false;
    };
}
