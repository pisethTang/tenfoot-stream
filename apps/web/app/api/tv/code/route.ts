import { addCode, MINUTES } from "../../../../database/linkCodes";
import { hasDatabase } from "../../../../database/query";
import { answer, orUnavailable } from "../../answers";

/** Gives a TV a code to show, and a secret to ask with whether someone has typed it in. */
export async function POST() {
    return orUnavailable(async () => {
        if (!(await hasDatabase())) return answer({ error: "Not available" }, 503);
        return answer({ ...(await addCode()), expiresInSec: MINUTES * 60 }, 201);
    });
}
