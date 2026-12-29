export type Direction = "left" | "right" | "up" | "down";

/** Where something is on the screen, in pixels. An element's getBoundingClientRect() fits. */
export type Box = { left: number; right: number; top: number; bottom: number };

/**
 * The index of the box to go to from this one, or -1 if there is none in that direction.
 *
 * Left and right stay in the same row. Up and down go to the nearest row,
 * and in it to the box that is closest to straight above or below.
 */
export function pickNext(from: Box, boxes: Box[], direction: Direction): number {
    const vertical = direction === "up" || direction === "down";
    const ahead = boxes.filter((box) => distance(from, box, direction) >= 0 && (vertical || sameRow(from, box)));
    if (ahead.length === 0) return -1;

    const nearest = closest(ahead, (box) => distance(from, box, direction));
    if (!vertical) return boxes.indexOf(nearest);

    const row = ahead.filter((box) => sameRow(nearest, box));
    return boxes.indexOf(closest(row, (box) => Math.abs(middle(box) - middle(from))));
}

/** The gap between the two in that direction. Below 0 if the box isn't in that direction. */
function distance(from: Box, to: Box, direction: Direction) {
    const gap = {
        left: from.left - to.right,
        right: to.left - from.right,
        up: from.top - to.bottom,
        down: to.top - from.bottom,
    }[direction];
    // Boxes that touch can overlap by a part of a pixel.
    return Math.round(gap);
}

/** Whether they are next to each other, at least in part. */
const sameRow = (a: Box, b: Box) => a.top < b.bottom && b.top < a.bottom;

const middle = (box: Box) => (box.left + box.right) / 2;

function closest(boxes: Box[], measure: (box: Box) => number) {
    return boxes.reduce((best, box) => (measure(box) < measure(best) ? box : best));
}
