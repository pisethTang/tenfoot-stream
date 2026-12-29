import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";
import "./ButtonLink.css";
import type { WithLinkAs } from "./linkAs";

type ButtonLinkProps = ComponentPropsWithoutRef<"a"> & WithLinkAs & {
    /** The page this link opens. */
    href: string;
    /** Use "large" for the main action on a screen, such as Watch. */
    size?: "medium" | "large";
};

/**
 * Opens another page, and looks like a Button. Use it for the main link on a screen, such as "Watch".
 * To do something on the current page, such as pausing a video, use Button instead.
 */
export function ButtonLink({ size = "medium", linkAs: Link = "a", className = "", ...rest }: ButtonLinkProps) {
    return (
        <Link
            className={`tenfoot-button tenfoot-button-${size} tenfoot-button-link ${className}`.trim()}
            {...rest}
        />
    );
}
