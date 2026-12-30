import { dataEvents } from "@tenfoot-stream/events/schema";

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

    // There is no place to store them yet (item 14 in docs/TODO.md), so the server prints them.
    for (const event of data) console.log("event", JSON.stringify(event));

    return new Response(null, { status: 204, headers });
}
