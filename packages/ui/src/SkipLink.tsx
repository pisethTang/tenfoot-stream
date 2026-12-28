import type { ComponentPropsWithoutRef } from "react";
import "./SkipLink.css";

type SkipLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
    /**
     * "#" and the id of the part to jump to. For `<main id="main" tabIndex={-1}>`, it is "#main".
     * Without `tabIndex={-1}`, Firefox can pass over the first button or link in that part.
     */
    href: `#${string}`;
};

/**
 * Jumps past the menu to the main part of the page. It shows only when the Tab key reaches it.
 * Put it first on every web page that starts with a menu. The TV app doesn't need it: a remote has no Tab key.
 */
export function SkipLink({ className = "", children = "Skip to main content", ...rest }: SkipLinkProps) {
    return (
        <a className={`tenfoot-skip-link ${className}`.trim()} {...rest}>
            {children}
        </a>
    );
}
