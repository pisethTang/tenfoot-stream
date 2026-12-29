import { Children, isValidElement, useId } from "react";
import type { ComponentPropsWithoutRef, FocusEvent, KeyboardEvent, ReactNode } from "react";
import "./Rail.css";

type RailProps = Omit<ComponentPropsWithoutRef<"div">, "title"> & {
    /** The heading above the row, such as "Because you watched". */
    title: string;
    /** The items in the row, usually Cards. */
    children: ReactNode;
    /** Set to false when the app moves the focus itself, as a TV app does. Otherwise one press moves twice. */
    arrowKeys?: boolean;
};

/**
 * A row of films or shows that scrolls sideways. The left and right arrow keys move between them.
 * Use it to offer a few of many. To show all of them, such as search results, use a grid instead.
 */
export function Rail({ title, children, arrowKeys = true, className = "", ...rest }: RailProps) {
    const titleId = useId();

    return (
        <div className={`tenfoot-rail ${className}`.trim()} {...rest}>
            <h2 id={titleId} className="tenfoot-rail-title">{title}</h2>
            {/* Safari stops calling it a list once its bullets are hidden, so role says it again. */}
            <ul
                role="list"
                aria-labelledby={titleId}
                // Firefox stops the Tab key at anything that scrolls. This makes it go straight to the first item.
                tabIndex={-1}
                className="tenfoot-rail-list"
                onFocus={showWholeItem}
                onKeyDown={arrowKeys ? moveWithArrowKeys : undefined}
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
