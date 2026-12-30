"use client";

import { track } from "@tenfoot-stream/events";
import { useEffect, useRef } from "react";
import type { MouseEvent, ReactNode } from "react";

type TrackedShowProps = {
    titleId: string;
    /** The row it is in. This stays the same when the title above the row changes. */
    rowId: string;
    /** Its place in that row. The first one is 1. */
    position: number;
    /** What shows it, such as a Card. The link in it opens the show. */
    children: ReactNode;
};

const TIME_IN_VIEW = 1000;

/**
 * What was seen since the app started. The TV app keeps its home screen when a show opens, and the website makes a
 * new one after Back. Without this, the website would count every show again, and the two couldn't be compared.
 */
const seen = new Set<string>();

/** Reports when a show has been in view, and when someone opens it from here. */
export function TrackedShow({ titleId, rowId, position, children }: TrackedShowProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const place = `${rowId} ${position} ${titleId}`;
        if (seen.has(place)) return;

        let timer: ReturnType<typeof setTimeout> | undefined;
        const observer = new IntersectionObserver(
            (changes) => {
                clearTimeout(timer);
                const inView = changes[changes.length - 1]!.intersectionRatio >= 0.5;
                if (!inView) return;

                timer = setTimeout(() => {
                    observer.disconnect();
                    seen.add(place);
                    track({ type: "impression", titleId, rowId, position });
                }, TIME_IN_VIEW);
            },
            { threshold: 0.5 },
        );
        observer.observe(ref.current!);

        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [titleId, rowId, position]);

    function trackClick(event: MouseEvent) {
        // The banner also has parts that aren't a link.
        if ((event.target as Element).closest("a")) track({ type: "click", titleId, rowId, position });
    }

    return <div ref={ref} onClick={trackClick}>{children}</div>;
}
