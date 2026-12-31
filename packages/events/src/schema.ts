// The one description of a data event. The type for both apps and the check in the API are made from it,
// so they can't differ. Only the API imports this file: the apps don't need the check, only the type.
import { z } from "zod";
import { MOST_AT_ONCE } from "./sendEvents";

export { MOST_AT_ONCE };

/** Small letters, digits and dashes, such as "red-desert". */
const id = z.string().regex(/^[a-z0-9-]{1,100}$/);

const everyEvent = {
    /** Which show it is about. The sample shows use their slug. */
    titleId: id,
    /** When it happened: "2026-12-30T07:00:00.000Z". */
    ts: z.iso.datetime(),
};

const placeOnScreen = {
    /** The row the show is in. It stays the same when the title above the row changes. */
    rowId: id,
    /** Its place in that row. The first one is 1. */
    position: z.int().min(1).max(1000),
};

// "strict": a field with a wrong name is a mistake too. Otherwise it would disappear without a word.
const dataEvent = z.discriminatedUnion("type", [
    /** A show was at least half in view for a second. */
    z.strictObject({ type: z.literal("impression"), ...everyEvent, ...placeOnScreen }),
    /** Someone opened a show from there. */
    z.strictObject({ type: z.literal("click"), ...everyEvent, ...placeOnScreen }),
    /** Its video started. */
    z.strictObject({ type: z.literal("play"), ...everyEvent }),
    /** Its video reached the end. */
    z.strictObject({ type: z.literal("complete"), ...everyEvent }),
]);

export type DataEvent = z.infer<typeof dataEvent>;

/** The apps save up events, and send them together. */
export const dataEvents = z.array(dataEvent).min(1).max(MOST_AT_ONCE);
