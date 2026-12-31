import type { Place } from "@tenfoot-stream/progress/schema";
import type { NextRequest } from "next/server";
import { fingerprintOf, tokenOf, tvTokenOf } from "../../../database/devices";
import { hasDatabase, query } from "../../../database/query";
import { answer, letTvIn, orUnavailable, unknownTv } from "../answers";

export { letTvIn as OPTIONS };

/** The shows that this person hasn't finished, for "Continue watching". The newest is first. */
export async function GET(request: NextRequest) {
    const token = tokenOf(request);
    if (!token) return answer([]);

    return orUnavailable(async () => {
        if (!(await hasDatabase())) return answer([]);

        // A device without any place still gives one row, with nothing in it. No row means that nobody knows the token.
        const rows = await query<Place>(
            `select title_id as "titleId", position_sec as "positionSec"
            from devices left join progress on progress.person_id = devices.person_id and position_sec > 0
            where token_hash = $1 and used_at > now() - interval '1 year'
            order by updated_at desc limit 20`,
            [fingerprintOf(token)],
        );
        if (rows.length === 0 && tvTokenOf(request)) return unknownTv();
        return answer(rows.filter(({ titleId }) => titleId));
    });
}
