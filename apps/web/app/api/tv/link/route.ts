import { NextResponse, type NextRequest } from "next/server";
import { addPerson, keepToken, tokenOf } from "../../../../database/devices";
import { acceptCode, isWaiting } from "../../../../database/linkCodes";
import { orUnavailable } from "../../answers";

const refuse = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Someone typed in the code of their TV on the website. From now on, the TV belongs to the same person. */
export async function POST(request: NextRequest) {
    // Another site can send a form here, but not JSON. Otherwise it could quietly link a stranger's TV to this browser.
    if (!request.headers.get("content-type")?.startsWith("application/json")) return refuse(415, "Send JSON");

    const { code: typed } = (await request.json().catch(() => null)) ?? {};
    if (typeof typed !== "string") return refuse(400, 'Send { "code": "BCD FGH" }');
    // As people type it: small letters, spaces, dashes.
    const code = typed.toUpperCase().replace(/[^A-Z]/g, "");

    return orUnavailable(async () => {
        let token = tokenOf(request);
        if (!token || !(await acceptCode(code, token))) {
            if (!(await isWaiting(code))) return refuse(404, "No TV has this code right now");
            // The code is right, so this browser is new here.
            token = await addPerson();
            await acceptCode(code, token);
        }

        const response = new NextResponse(null, { status: 204 });
        keepToken(request, response, token);
        return response;
    });
}
