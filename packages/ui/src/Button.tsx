import type { ComponentPropsWithoutRef } from "react";
import "./Button.css";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {
    size?: "medium" | "large";
};

export function Button({ size = "medium", className = "", ...rest }: ButtonProps) {
    return (
        <button
            type="button"
            className={`tenfoot-button tenfoot-button-${size} ${className}`}
            {...rest}
        />
    );
}