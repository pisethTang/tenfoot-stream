import type { Show } from "@tenfoot-stream/sample-shows";

// The part after # never goes to a server. The TV app has none: its files are on the TV.
export const pageOf = (show: Show) => `#/titles/${show.slug}`;
export const watchPageOf = (show: Show) => `#/watch/${show.slug}`;
