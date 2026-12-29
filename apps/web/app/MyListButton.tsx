"use client";

import { Button } from "@tenfoot-stream/ui";
import { useMyList } from "./useMyList";

export function MyListButton({ slug }: { slug: string }) {
    const { slugs, add, remove } = useMyList();
    const isInList = slugs.includes(slug);

    return (
        <Button className="quiet-button" onClick={() => (isInList ? remove(slug) : add(slug))}>
            {isInList ? "Remove from My list" : "Add to My list"}
        </Button>
    );
}
