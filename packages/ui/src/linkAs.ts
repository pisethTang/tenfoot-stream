import type { ComponentPropsWithoutRef, ComponentType } from "react";

type LinkProps = ComponentPropsWithoutRef<"a"> & { href: string };

export type WithLinkAs = {
    /**
     * The link component of your framework, such as `Link` from `next/link`. It opens the page without
     * loading the whole site again. Leave it out for a plain link.
     */
    linkAs?: "a" | ComponentType<LinkProps>;
};
