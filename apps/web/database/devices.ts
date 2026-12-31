import { createHash, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { query } from "./query";

const COOKIE = "device";
/** Tells the code of a page that the other cookie is there. */
const KNOWN_COOKIE = "known-device";
/** A device that saves nothing for a year is forgotten. In seconds. */
const A_YEAR = 365 * 24 * 60 * 60;

export const makeToken = () => randomBytes(32).toString("base64url");
export const fingerprintOf = (token: string) => createHash("sha256").update(token).digest("hex");

/** The token that a TV sends along itself. */
export const tvTokenOf = (request: NextRequest) => /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "")?.[1];

/** The token that came with a request, from a TV or from a browser on this website, which keeps it in a cookie. */
export const tokenOf = (request: NextRequest) => tvTokenOf(request) ?? request.cookies.get(COOKIE)?.value;

/** Makes a person with one device: the browser that asks. Returns its token. */
export async function addPerson() {
    const token = makeToken();
    await query(
        `with person as (insert into people default values returning id)
        insert into devices (token_hash, person_id) select $1, id from person`,
        [fingerprintOf(token)],
    );
    return token;
}

export async function removeDevice(token: string) {
    await query("delete from devices where token_hash = $1", [fingerprintOf(token)]);
}

/** Puts the token in a cookie that the code of a page can't read, so a mistake there can't give it away. */
export function keepToken(request: NextRequest, response: NextResponse, token: string) {
    const options = {
        sameSite: "lax" as const, // other sites can't send it along
        secure: request.headers.get("x-forwarded-proto") === "https", // on a laptop there is only http
        maxAge: A_YEAR,
    };
    response.cookies.set(COOKIE, token, { ...options, httpOnly: true, path: "/api" });
    response.cookies.set(KNOWN_COOKIE, "1", { ...options, path: "/" });
}
