import type { Show } from "@tenfoot-stream/sample-shows";

export const pageOf = (show: Show) => `/titles/${show.slug}`;
