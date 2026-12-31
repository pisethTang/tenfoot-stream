import { formatTime } from "./formatTime";

/** The row "Continue watching", from the places where someone stopped. */
export function makeContinueRow<Show extends { slug: string }>(places: { titleId: string; positionSec: number }[], shows: Show[]) {
    return {
        id: "continue-watching",
        title: "Continue watching",
        items: places.flatMap(({ titleId, positionSec }) => {
            // A show can be gone from the catalogue by now.
            const show = shows.find(({ slug }) => slug === titleId);
            return show ? [{ show, detail: `Stopped at ${formatTime(positionSec)}` }] : [];
        }),
    };
}
