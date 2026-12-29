import type { Show } from "@tenfoot-stream/sample-shows";

export const pageOf = (show: Show) => `/titles/${show.slug}`;
export const watchPageOf = (show: Show) => `/watch/${show.slug}`;
