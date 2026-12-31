// The TV app runs from files on the TV, so for its browser this API is another site. These lines let it in.
// It is safe to let every site in: a TV sends its token itself, and with "*" a browser never adds or keeps our cookie.
const OPEN = {
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "authorization",
    "access-control-allow-methods": "GET, POST, PUT, DELETE",
    "access-control-max-age": "86400",
};

/** A browser first asks whether another site may send a request with a token. Each route for the TV exports this. */
export const letTvIn = () => new Response(null, { status: 204, headers: OPEN });

export const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: OPEN });
/** The TV then forgets its token, and offers to link it again. */
export const unknownTv = () => answer({ error: "This TV isn't linked" }, 401);
export const done = () => new Response(null, { status: 204, headers: OPEN });

/** Runs the part of a route that needs the database, and answers 503 if that fails. */
export async function orUnavailable(run: () => Promise<Response>) {
    try {
        return await run();
    } catch (problem) {
        console.error("The database didn't answer:", problem);
        return answer({ error: "Not available" }, 503);
    }
}
