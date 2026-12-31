import type { ProgressApi } from "@tenfoot-stream/progress";

export const progressApi: ProgressApi = {
    ask: (path, options) => fetch(path, options),
    // A page can't read the cookie with the token, so the API sets this one along with it.
    isKnown: () => document.cookie.includes("known-device=1"),
};
