import { pickNext, type Direction } from "./pickNext";

const DIRECTIONS: Record<string, Direction | undefined> = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
};

const CAN_FOCUS = ["a[href]", "button:not(:disabled)", "input:not(:disabled)", "[tabindex]"]
    .map((selector) => `${selector}:not([tabindex="-1"])`)
    .join(", ");

/**
 * Moves the focus to the nearest link, button or input when an arrow key is pressed. Call the function it returns to stop.
 *
 * Something needs to have the focus first, so focus the main link of a screen when it opens.
 */
export function startArrowKeys() {
    document.addEventListener("keydown", moveFocus);
    return () => document.removeEventListener("keydown", moveFocus);
}

function moveFocus(event: KeyboardEvent) {
    const direction = DIRECTIONS[event.key];
    // defaultPrevented: a component has already used this key, as Tabs does.
    // With one of the others held down it is a browser shortcut, such as Alt + Left to go back.
    if (!direction || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    // Without this, the browser also scrolls.
    event.preventDefault();

    const elements = listElements();
    const current = document.activeElement;
    if (!current || !elements.includes(current as HTMLElement)) {
        // Nothing has the focus, for example after a click next to a link.
        elements[0]?.focus();
        return;
    }

    const boxes = elements.map((element) => element.getBoundingClientRect());
    const next = pickNext(current.getBoundingClientRect(), boxes, direction);
    elements[next]?.focus();
}

/** What the focus can go to: everything on the screen, or only what is in the dialog if one is open. */
function listElements() {
    const dialogs = document.querySelectorAll("dialog[open]");
    const screen = dialogs[dialogs.length - 1] ?? document;
    // An element that isn't shown has no boxes.
    return Array.from(screen.querySelectorAll<HTMLElement>(CAN_FOCUS)).filter((element) => element.getClientRects().length);
}
