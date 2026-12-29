import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
    /** Use "large" for the main action on a screen, such as Play. */
    size?: "medium" | "large";
};



/**
 * Does something on the current page, such as playing a video.
 * To go to another page, use ButtonLink instead.
 */
export function Button({ size = "medium", className = "", ...rest }: ButtonProps) {
    return (
        <button
            type="button"
            className={`tenfoot-button tenfoot-button-${size} ${className}`.trim()}
            {...rest}
        />
    );
}