import type { NextRequest } from "next/server";
import { removeDevice, tokenOf } from "../../../../database/devices";
import { askForToken } from "../../../../database/linkCodes";
import { answer, done, letTvIn, orUnavailable } from "../../answers";

export { letTvIn as OPTIONS };

/** A TV asks this every few seconds with its secret, until someone has typed in its code. */
export async function POST(request: NextRequest) {
    const { secret } = (await request.json().catch(() => null)) ?? {};
    if (typeof secret !== "string") return answer({ error: 'Send { "secret": "..." }' }, 400);

    return orUnavailable(async () => {
        const result = await askForToken(secret);
        if (result === "expired") return answer({ error: "This code has expired" }, 410);
        if (result === "waiting") return answer({}, 202);
        return answer(result);
    });
}

/** Unlinks the TV that sends its token. */
export async function DELETE(request: NextRequest) {
    const token = tokenOf(request);
    return orUnavailable(async () => {
        if (token) await removeDevice(token);
        return done();
    });
}
