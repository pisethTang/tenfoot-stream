import type { DataEvent } from "./schema";

/** The API refuses longer lists. */
export const MOST_AT_ONCE = 100;
const SEND_EVERY = 5000;

type WithoutTime<Event> = Event extends DataEvent ? Omit<Event, "ts"> : never;

/** What happened since the last time it was sent. Undefined until startSending. */
let waiting: DataEvent[] | undefined;

/** Reports that something happened to a show just now. Does nothing if the app hasn't called startSending. */
export function track(event: WithoutTime<DataEvent>) {
    waiting?.push({ ...event, ts: new Date().toISOString() });
}

/**
 * Sends the tracked events to this address every few seconds, and when the person leaves. Call the function it returns to stop.
 *
 * An event that can't be sent is lost. That makes a count a little too low, and the person never notices.
 */
export function startSending(url: string) {
    waiting = [];

    function send() {
        while (waiting?.length) {
            const body = JSON.stringify(waiting.splice(0, MOST_AT_ONCE));
            // keepalive: the browser finishes sending even if the page closes.
            // As plain text, because a browser asks another site for permission first before it sends JSON there.
            fetch(url, { method: "POST", body, keepalive: true, credentials: "omit" }).catch(() => {});
        }
    }

    function sendWhenHidden() {
        if (document.visibilityState === "hidden") send();
    }

    const timer = setInterval(send, SEND_EVERY);
    // The last moment that every browser reports, also when someone closes the tab or switches to another app.
    document.addEventListener("visibilitychange", sendWhenHidden);
    window.addEventListener("pagehide", send);

    return () => {
        send();
        waiting = undefined;
        clearInterval(timer);
        document.removeEventListener("visibilitychange", sendWhenHidden);
        window.removeEventListener("pagehide", send);
    };
}
