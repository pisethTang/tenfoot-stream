// What the apps send and get about the place in a video. Only the API imports this file, because the apps don't need
// the check, only the type.
import { z } from "zod";

export const progressSchema = z.strictObject({
    /** In whole seconds. 0 means from the start. No video is longer than a day. */
    positionSec: z.int().min(0).max(86_400),
});

export type Progress = z.infer<typeof progressSchema>;

/** Where someone stopped in a show that they haven't finished. */
export type Place = Progress & { titleId: string };
