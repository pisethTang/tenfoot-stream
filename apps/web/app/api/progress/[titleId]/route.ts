import { progressSchema, type Progress } from "@tenfoot-stream/progress/schema";
import { allShows } from "@tenfoot-stream/sample-shows";
import { NextResponse, type NextRequest } from "next/server";
import { addPerson, fingerprintOf, keepToken, tokenOf, tvTokenOf } from "../../../../database/devices";
import { hasDatabase, query } from "../../../../database/query";
import { answer, done, letTvIn, orUnavailable } from "../../answers";

export { letTvIn as OPTIONS };

type Context = { params: Promise<{ titleId: string }> };

const FROM_THE_START: Progress = { positionSec: 0 };

/** The TV then forgets its token, and offers to link it again. */
const unknownTv = () => answer({ error: "This TV isn't linked" }, 401);

/** Where this person stopped in a show. */
export async function GET(request: NextRequest, { params }: Context) {
    const { titleId } = await params;
    const token = tokenOf(request);
    if (!token) return answer(FROM_THE_START);

    return orUnavailable(async () => {
        if (!(await hasDatabase())) return answer(FROM_THE_START);

        const [progress] = await query<Progress>(
            `select coalesce(position_sec, 0) as "positionSec"
            from devices left join progress on progress.person_id = devices.person_id and title_id = $2
            where token_hash = $1 and used_at > now() - interval '1 year'`,
            [fingerprintOf(token), titleId],
        );
        if (!progress && tvTokenOf(request)) return unknownTv();
        return answer(progress ?? FROM_THE_START);
    });
}

/** Saves where this person is in a show. The first time, it also gives their browser a token. */
export async function PUT(request: NextRequest, { params }: Context) {
    const { titleId } = await params;
    if (!allShows.some(({ slug }) => slug === titleId)) return answer({ error: "No such show" }, 404);

    const { success, data } = progressSchema.safeParse(await request.json().catch(() => null));
    if (!success) return answer({ error: 'Send { "positionSec": 24 }, in whole seconds' }, 400);

    return orUnavailable(async () => {
        if (!(await hasDatabase())) return answer({ error: "Not saved" }, 503);

        const tvToken = tvTokenOf(request);
        if (tvToken) return (await save(tvToken, titleId, data)) ? done() : unknownTv();

        let token = tokenOf(request);
        if (!token || !(await save(token, titleId, data))) {
            token = await addPerson();
            await save(token, titleId, data);
        }
        const response = new NextResponse(null, { status: 204 });
        keepToken(request, response, token);
        return response;
    });
}

/** Returns false if nobody knows this token. */
async function save(token: string, titleId: string, { positionSec }: Progress) {
    const saved = await query(
        `with device as (
            update devices set used_at = now()
            where token_hash = $1 and used_at > now() - interval '1 year'
            returning person_id
        )
        insert into progress (person_id, title_id, position_sec) select person_id, $2, $3 from device
        on conflict (person_id, title_id) do update set position_sec = excluded.position_sec, updated_at = now()
        returning title_id`,
        [fingerprintOf(token), titleId, positionSec],
    );
    return saved.length > 0;
}
