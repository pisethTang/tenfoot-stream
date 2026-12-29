import { useId, useState } from "react";
import type { ComponentPropsWithoutRef, KeyboardEvent, ReactNode } from "react";
import "./Tabs.css";

type Tab = {
    /** A name for this tab in your code. No two tabs in the list can share one. */
    id: string;
    /** The text on the tab. */
    title: string;
    /** What shows while the tab is selected. */
    content: ReactNode;
};

type TabsProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
    /** What the tabs are about, such as "Seasons". Only screen readers say it. */
    label: string;
    /** The tabs, in order. The first one is selected at the start. */
    tabs: Tab[];
};

/**
 * Shows one of a few parts of the same page at a time, such as the seasons of a show.
 * The left and right arrow keys move between the tabs. To go to another page, use links instead.
 */
export function Tabs({ label, tabs, className = "", ...rest }: TabsProps) {
    const baseId = useId();
    const [selectedId, setSelectedId] = useState(tabs[0]?.id);
    // If the selected tab is taken out of the list, go back to the first one.
    const selected = Math.max(0, tabs.findIndex((tab) => tab.id === selectedId));

    function moveWithKeys(event: KeyboardEvent<HTMLDivElement>) {
        // With one of these held down it is a browser shortcut, such as Alt + Left to go back.
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        const last = tabs.length - 1;
        let next: number;
        if (event.key === "ArrowRight") next = selected === last ? 0 : selected + 1;
        else if (event.key === "ArrowLeft") next = selected === 0 ? last : selected - 1;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = last;
        else return;

        event.preventDefault();
        setSelectedId(tabs[next].id);
        (event.currentTarget.children[next] as HTMLElement).focus();
    }

    return (
        <div className={`tenfoot-tabs ${className}`.trim()} {...rest}>
            <div role="tablist" aria-label={label} className="tenfoot-tabs-list" onKeyDown={moveWithKeys}>
                {tabs.map((tab, index) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`${baseId}-tab-${index}`}
                        aria-controls={`${baseId}-panel-${index}`}
                        aria-selected={index === selected}
                        // The Tab key stops once at the tabs, and the arrow keys do the rest.
                        tabIndex={index === selected ? 0 : -1}
                        className="tenfoot-tabs-tab"
                        onClick={() => setSelectedId(tab.id)}
                    >
                        {tab.title}
                    </button>
                ))}
            </div>
            {tabs.map((tab, index) => (
                <div
                    key={tab.id}
                    role="tabpanel"
                    id={`${baseId}-panel-${index}`}
                    aria-labelledby={`${baseId}-tab-${index}`}
                    tabIndex={0}
                    hidden={index !== selected}
                    className="tenfoot-tabs-panel"
                >
                    {tab.content}
                </div>
            ))}
        </div>
    );
}
