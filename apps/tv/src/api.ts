import type { ProgressApi } from "@tenfoot-stream/progress";

/**
 * The address of the website, which has the API. The app's own files are on the TV, so it needs the full address.
 * Without one, it sends no events, remembers nothing, and can't be linked. See the README.
 */
export const API = import.meta.env.VITE_API_URL;

/** Where people type in the code of their TV, such as "tenfoot.seth-tang.me/tv". */
export const LINK_PAGE = API ? `${new URL(API).host}/tv` : "";

// The token says whose TV this is. The TV gets it once someone has typed in its code, and keeps it.
const KEY = "token";

export function readToken() {
    try {
        return localStorage.getItem(KEY) ?? undefined;
    } catch {
        return undefined; // storage is switched off
    }
}

export function saveToken(token: string | undefined) {
    try {
        if (token) localStorage.setItem(KEY, token);
        else localStorage.removeItem(KEY);
    } catch {
        // The TV has to be linked again next time.
    }
}

/** Asks the API as this TV. */
export async function askAsTv(path: string, options?: RequestInit) {
    const response = await fetch(API + path, { ...options, headers: { authorization: `Bearer ${readToken()}` } });
    // The API doesn't know this TV any more, such as after a year without use.
    if (response.status === 401) saveToken(undefined);
    return response;
}

export const progressApi: ProgressApi = { ask: askAsTv, isKnown: () => Boolean(API && readToken()) };
