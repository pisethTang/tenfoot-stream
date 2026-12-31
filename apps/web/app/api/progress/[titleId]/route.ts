import { progressSchema, type Progress } from "@tenfoot-stream/progress/schema";
import { allShows } from "@tenfoot-stream/sample-shows";
import { NextResponse, type NextRequest } from "next/server";
import { addPerson, fingerprintOf, keepToken, tokenOf } from "../../../../database/devices";
import { hasDatabase, query } from "../../../../database/query";

type Context = { params: Promise<{ titleId: string }> };

const FROM_THE_START: Progress = { positionSec: 0 };

const refuse = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Where this person stopped in a show. */
export async function GET(request: NextRequest, { params }: Context) {
    const { titleId } = await params;
    const token = tokenOf(request);
    if (!token) return NextResponse.json(FROM_THE_START);

    try {
        if (!(await hasDatabase())) return NextResponse.json(FROM_THE_START);

        const [progress] = await query<Progress>(
            `select position_sec as "positionSec" from progress join devices using (person_id)
            where token_hash = $1 and title_id = $2 and used_at > now() - interval '1 year'`,
            [fingerprintOf(token), titleId],
        );
        return NextResponse.json(progress ?? FROM_THE_START);
    } catch (problem) {
        console.error("The progress could not be read:", problem);
        return refuse(503, "Not available");
    }
}

/** Saves where this person is in a show. The first time, it also gives their browser a token. */
export async function PUT(request: NextRequest, { params }: Context) {
    const { titleId } = await params;
    if (!allShows.some(({ slug }) => slug === titleId)) return refuse(404, "No such show");

    const { success, data } = progressSchema.safeParse(await request.json().catch(() => null));
    if (!success) return refuse(400, 'Send { "positionSec": 24 }, in whole seconds');

    try {
        if (!(await hasDatabase())) return refuse(503, "Not saved");

        let token = tokenOf(request);
        if (!token || !(await save(token, titleId, data))) {
            token = await addPerson();
            await save(token, titleId, data);
        }

        const response = new NextResponse(null, { status: 204 });
        keepToken(request, response, token);
        return response;
    } catch (problem) {
        console.error("The progress could not be saved:", problem);
        return refuse(503, "Not saved");
    }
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
