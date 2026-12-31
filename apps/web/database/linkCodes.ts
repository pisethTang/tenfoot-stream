import { randomInt } from "node:crypto";
import { fingerprintOf, makeToken } from "./devices";
import { query } from "./query";

export const MINUTES = 10;

/** No vowels, so that a code is never a word. No digits, so that nobody wonders whether something is an O or a 0. */
const LETTERS = "BCDFGHJKLMNPQRSTVWXZ";
/** 64 million codes. Someone who guesses gets the website switched off (infra/limit.tf) long before one is right. */
const LENGTH = 6;

/** A new code for a TV, and the secret that only this TV knows. */
export async function addCode() {
    await query("delete from link_codes where expires_at < now()");
    const secret = makeToken();

    for (;;) {
        const code = Array.from({ length: LENGTH }, () => LETTERS[randomInt(LETTERS.length)]).join("");
        const added = await query(
            `insert into link_codes (code, secret_hash, expires_at) values ($1, $2, now() + make_interval(mins => $3))
            on conflict (code) do nothing returning code`,
            [code, fingerprintOf(secret), MINUTES],
        );
        // Another TV can have the same code right now. Then this one gets a different one.
        if (added.length > 0) return { code, secret };
    }
}

export async function isWaiting(code: string) {
    const found = await query("select 1 from link_codes where code = $1 and person_id is null and expires_at > now()", [code]);
    return found.length > 0;
}

/** Gives the TV with this code to the person whose browser has this token. Returns false if either is unknown. */
export async function acceptCode(code: string, token: string) {
    const used = await query(
        `with device as (
            update devices set used_at = now()
            where token_hash = $2 and used_at > now() - interval '1 year'
            returning person_id
        )
        update link_codes set person_id = device.person_id from device
        where code = $1 and link_codes.person_id is null and expires_at > now()
        returning code`,
        [code, fingerprintOf(token)],
    );
    return used.length > 0;
}

/** What the TV with this secret gets: a token once its code was typed in, "waiting" until then, or "expired". */
export async function askForToken(secret: string): Promise<{ token: string } | "waiting" | "expired"> {
    const token = makeToken();
    const added = await query(
        `with used as (
            delete from link_codes where secret_hash = $1 and person_id is not null and expires_at > now()
            returning person_id
        )
        insert into devices (token_hash, person_id) select $2, person_id from used
        returning token_hash`,
        [fingerprintOf(secret), fingerprintOf(token)],
    );
    if (added.length > 0) return { token };

    const waiting = await query("select 1 from link_codes where secret_hash = $1 and expires_at > now()", [fingerprintOf(secret)]);
    return waiting.length > 0 ? "waiting" : "expired";
}
