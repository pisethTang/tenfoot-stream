import type { Show } from "@tenfoot-stream/sample-shows";

// The part after # never goes to a server. The TV app has none: its files are on the TV.
export const pageOf = (show: Show) => `#/titles/${show.slug}`;
export const watchPageOf = (show: Show) => `#/watch/${show.slug}`;
export const LINK_SCREEN = "#/link";

/** Pictures have an address such as "/shows/red-desert.svg". On the TV, they are in the same folder as index.html. */
export const pictureOf = (show: Show) => `.${show.image}`;
