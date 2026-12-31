import { useEffect, useSyncExternalStore } from "react";
import type { Place } from "./schema";
import type { ProgressApi } from "./useProgress";

/** The shows that someone hasn't finished, with the newest first. Undefined until the app knows. */
let places: Place[] | undefined;
const listeners = new Set<() => void>();
/** Done once every place that this app is saving has arrived. */
let saving: Promise<unknown> = Promise.resolve();

/** The shows for "Continue watching". It asks the API again each time that `inView` becomes true. */
export function usePlaces(api: ProgressApi, inView = true) {
    useEffect(() => {
        if (inView) loadPlaces(api);
    }, [api, inView]);

    return useSyncExternalStore(listen, () => places, () => undefined);
}

export async function loadPlaces(api: ProgressApi) {
    await saving; // otherwise the answer could be older than what was just watched
    const before = places;
    const list = api.isKnown() ? await ask(api) : [];

    // A place that was saved in the meantime is newer than this answer.
    if (places === before) change(list ?? before ?? []);
}

/** Without an answer, the app keeps showing what it has. */
async function ask(api: ProgressApi) {
    try {
        const response = await api.ask("/api/progress");
        if (response.ok) return (await response.json()) as Place[];
        // The API doesn't know this TV any more, so the app has just forgotten its token.
        return api.isKnown() ? undefined : [];
    } catch {
        return undefined;
    }
}

export function waitForSaving(saved: Promise<unknown>) {
    saving = Promise.all([saving, saved]);
}

/** Changes the list without asking the API. A video that is over has the place 0, and leaves the list. */
export function rememberPlace(place: Place) {
    const others = (places ?? []).filter(({ titleId }) => titleId !== place.titleId);
    change(place.positionSec > 0 ? [place, ...others] : others);
}

function change(next: Place[]) {
    places = next;
    listeners.forEach((tell) => tell());
}

function listen(onChange: () => void) {
    listeners.add(onChange);
    return () => listeners.delete(onChange);
}
