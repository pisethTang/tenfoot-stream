import { dataEvents, type DataEvent } from "@tenfoot-stream/events/schema";
import { hasDatabase, query } from "../../../database/query";

// The TV app runs from files on the TV, so for its browser this address is another site. This lets it in.
// It is safe to let every site in: nothing here is secret, and no cookies are used.
const headers = { "access-control-allow-origin": "*" };

/** In characters. 100 events take about 15,000. */
const LONGEST_BODY = 50_000;

const refuse = (status: number, error: unknown) => Response.json({ error }, { status, headers });

/** Takes a list of data events from the website and the TV app. One mistake refuses the whole list. */
export async function POST(request: Request) {
    // Says no before reading a body that is far too long.
    if (Number(request.headers.get("content-length")) > LONGEST_BODY) return refuse(413, "Too long");

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return refuse(400, "Not JSON");
    }

    const { success, data, error } = dataEvents.safeParse(body);
    if (!success) return refuse(400, error.issues);

    try {
        await save(data);
    } catch (problem) {
        console.error("The events could not be saved:", problem);
        return refuse(503, "Not saved");
    }
    return new Response(null, { status: 204, headers });
}

async function save(events: DataEvent[]) {
    if (!(await hasDatabase())) {
        for (const event of events) console.log("event", JSON.stringify(event));
        return;
    }

    // Sends the whole list as one value, and Postgres makes a row of each event.
    await query(
        `insert into events (type, title_id, row_id, position, happened_at)
        select type, "titleId", "rowId", position, ts
        from jsonb_to_recordset($1) as event (type text, "titleId" text, "rowId" text, position int, ts timestamptz)`,
        [JSON.stringify(events)],
    );
}
