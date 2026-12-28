import { useEffect, useId, useRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { Button } from "./Button";
import "./Dialog.css";

type DialogProps = Omit<ComponentPropsWithoutRef<"dialog">, "onClose" | "open" | "title"> & {
    /** Whether the dialog is showing. */
    open: boolean;
    /** Runs when the person presses Close or Escape. Set `open` to false here. */
    onClose: () => void;
    /** The heading. A screen reader says it when the dialog opens. */
    title: string;
    /** The text on the button that closes the dialog. */
    closeText?: string;
};

/**
 * Asks a question or shows a few details on top of the page. The page can't be used until the dialog closes.
 * Use it for something short that needs an answer now. For anything longer, use a page.
 */
export function Dialog({ open, onClose, title, closeText = "Close", className = "", children, ...rest }: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!open || !dialog) return;

        const openedFrom = document.activeElement;
        dialog.showModal();

        return () => {
            dialog.close();
            if (openedFrom instanceof HTMLElement) openedFrom.focus();
        };
    }, [open]);

    return (
        <dialog
            aria-labelledby={titleId}
            className={`tenfoot-dialog ${className}`.trim()}
            {...rest}
            ref={dialogRef}
            // The browser closes the dialog by itself on Escape, so tell the app.
            // The second check skips a dialog that is still showing, such as the one behind this one.
            onClose={(event) => {
                if (open && !event.currentTarget.open) onClose();
            }}
        >
            <div className="tenfoot-dialog-header">
                <h2 id={titleId} className="tenfoot-dialog-title">{title}</h2>
                <Button className="tenfoot-dialog-close" onClick={onClose}>{closeText}</Button>
            </div>
            {children}
        </dialog>
    );
}
