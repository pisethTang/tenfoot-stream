import { Children, isValidElement, useEffect, useId, useRef, useState } from "react";
import type { ComponentPropsWithoutRef, FocusEvent, KeyboardEvent, ReactNode } from "react";
import "./Rail.css";
import "./visuallyHidden.css";

type RailProps = Omit<ComponentPropsWithoutRef<"div">, "title"> & {
    /** The heading above the row, such as "Because you watched". */
    title: string;
    /** Hides the title when something right above the row already says it, such as a tab. Screen readers still say it. */
    hideTitle?: boolean;
    /** A short sentence under the title, or in its place when the title is hidden. */
    description?: string;
    /** The items in the row, usually Cards. */
    children: ReactNode;
    /** Set to false when the app moves the focus itself, as a TV app does. Otherwise one press moves twice. */
    arrowKeys?: boolean;
    /**
     * Adds a back and a forward button above the row, for people with a mouse. They only show when the row scrolls.
     * Leave it off in a TV app, because the remote would stop at the buttons.
     */
    scrollButtons?: boolean;
};

/**
 * A row of films or shows that scrolls sideways. The left and right arrow keys move between them.
 * Use it to offer a few of many. To show all of them, such as search results, use a grid instead.
 * On a website, add `scrollButtons`: many mice can't scroll sideways.
 */
export function Rail({
    title,
    hideTitle = false,
    description,
    children,
    arrowKeys = true,
    scrollButtons = false,
    className = "",
    ...rest
}: RailProps) {
    const titleId = useId();
    const listRef = useRef<HTMLUListElement>(null);
    const [position, setPosition] = useState<Position>("fits");

    function updatePosition() {
        const list = listRef.current;
        // A row in a hidden tab has no size, so there is nothing to work out yet.
        if (list && list.clientWidth > 0) setPosition(positionOf(list));
    }

    // Runs again when the items change, so that a new item is watched too.
    useEffect(() => {
        const list = listRef.current;
        // jsdom, which many unit tests use, has no ResizeObserver.
        if (!scrollButtons || !list || typeof ResizeObserver === "undefined") return;

        // It also reports the first size, and the size that a row gets when its hidden tab is shown.
        const observer = new ResizeObserver(updatePosition);
        for (const element of [list, ...list.children]) observer.observe(element);
        return () => observer.disconnect();
    }, [scrollButtons, children]);

    return (
        <div className={`tenfoot-rail ${className}`.trim()} {...rest}>
            <div className={`tenfoot-rail-top ${scrollButtons ? "tenfoot-rail-top-with-buttons" : ""}`.trim()}>
                <div className="tenfoot-rail-text">
                    <h2 id={titleId} className={hideTitle ? "tenfoot-visually-hidden" : "tenfoot-rail-title"}>{title}</h2>
                    {description && <p className="tenfoot-rail-description">{description}</p>}
                </div>
                {/* Always there, so it keeps the space free for the buttons. */}
                {scrollButtons && (
                    <div className="tenfoot-rail-buttons">
                        {position !== "fits" && (
                            <>
                                <ScrollButton
                                    name={`${title}: scroll back`}
                                    arrow="M15 5 8 12l7 7"
                                    nothingLeft={position === "start"}
                                    onClick={() => scroll(listRef.current!, -1)}
                                />
                                <ScrollButton
                                    name={`${title}: scroll forward`}
                                    arrow="m9 5 7 7-7 7"
                                    nothingLeft={position === "end"}
                                    onClick={() => scroll(listRef.current!, 1)}
                                />
                            </>
                        )}
                    </div>
                )}
            </div>
            {/* Safari stops calling it a list once its bullets are hidden, so role says it again. */}
            <ul
                ref={listRef}
                role="list"
                aria-labelledby={titleId}
                // Firefox stops the Tab key at anything that scrolls. This makes it go straight to the first item.
                tabIndex={-1}
                className="tenfoot-rail-list"
                onFocus={showWholeItem}
                onKeyDown={arrowKeys ? moveWithArrowKeys : undefined}
                onScroll={scrollButtons ? updatePosition : undefined}
            >
                {Children.toArray(children).map((child, index) => (
                    <li key={isValidElement(child) ? child.key : index} className="tenfoot-rail-item">
                        {child}
                    </li>
                ))}
            </ul>
        </div>
    );
}

type ScrollButtonProps = {
    /** What a screen reader says. */
    name: string;
    /** The lines of the arrow, on a square of 24 by 24. */
    arrow: string;
    /** Whether the row can't scroll further this way. */
    nothingLeft: boolean;
    onClick: () => void;
};

function ScrollButton({ name, arrow, nothingLeft, onClick }: ScrollButtonProps) {
    return (
        <button
            type="button"
            aria-label={name}
            // With disabled, someone who reaches the end with the keyboard would lose their place on the page.
            // A click at the end does nothing by itself, because there is nothing left to scroll.
            aria-disabled={nothingLeft}
            className="tenfoot-rail-button"
            onClick={onClick}
        >
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
                <path d={arrow} />
            </svg>
        </button>
    );
}

/** Where the row is scrolled to. "fits" means that there is nothing to scroll. */
type Position = "fits" | "start" | "middle" | "end";

function positionOf(list: HTMLElement): Position {
    // The browser rounds these, so a row at its end can seem to have a pixel left.
    const longest = list.scrollWidth - list.clientWidth - 1;
    if (longest <= 0) return "fits";
    if (list.scrollLeft <= 1) return "start";
    return list.scrollLeft >= longest ? "end" : "middle";
}

/** Less than the whole width, so that the last item stays in view and people keep their place. */
function scroll(list: HTMLElement, direction: 1 | -1) {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: reducedMotion ? "instant" : "smooth" });
}

/** The browser doesn't scroll to an item that is already partly in view, so half of it would stay cut off. */
function showWholeItem(event: FocusEvent<HTMLUListElement>) {
    // Not for a mouse: if the row moved between the press and the release, the click would miss.
    if (!event.target.matches(":focus-visible")) return;

    const item = event.target.closest(".tenfoot-rail-item");
    // The ?. is for jsdom, which has no scrollIntoView.
    item?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
}

function moveWithArrowKeys(event: KeyboardEvent<HTMLUListElement>) {
    // With one of these held down it is a browser shortcut, such as Alt + Left to go back.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    const items = Array.from(event.currentTarget.children);
    const current = items.findIndex((item) => item.contains(event.target as Node));
    const next = items[event.key === "ArrowRight" ? current + 1 : current - 1];
    const link = next?.querySelector<HTMLElement>("a[href], button:not(:disabled)");
    if (!link) return;

    event.preventDefault();
    link.focus();
}
