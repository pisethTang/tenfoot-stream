import { Button } from "@tenfoot-stream/ui";
import { useEffect, useRef } from "react";
import { LINK_PAGE } from "./api";
import { useLink } from "./useLink";

/** Links this TV to the browser of a phone or a laptop, so that a video goes on where it stopped on the other one. */
export function LinkScreen() {
    const { link, startAgain, unlink } = useLink();
    const actions = useRef<HTMLDivElement>(null);

    // Something always needs the focus (see HomeScreen), and each step has other buttons.
    useEffect(() => actions.current?.querySelector("button")?.focus(), [link.step]);

    return (
        <article className="link-screen">
            <h1>{link.step === "linked" ? "This TV is linked" : "Link this TV"}</h1>

            {/* A screen reader reads out what changes in here. */}
            <div role="status">
                {link.step === "starting" && <p>Getting a code…</p>}
                {link.step === "waiting" && (
                    <>
                        <p>On your phone or computer, open</p>
                        <p className="link-large">{LINK_PAGE}</p>
                        <p>and type in this code:</p>
                        <p className="link-large link-code">{link.code.slice(0, 3)} {link.code.slice(3)}</p>
                    </>
                )}
                {link.step === "linked" && <p>Stop a video on this TV, and go on watching in your browser, or the other way round.</p>}
                {link.step === "expired" && <p>The code only worked for 10 minutes.</p>}
                {link.step === "failed" && <p>The website can&rsquo;t be reached right now.</p>}
            </div>

            <div ref={actions} className="show-actions">
                {link.step === "expired" && <Button onClick={startAgain}>New code</Button>}
                {link.step === "failed" && <Button onClick={startAgain}>Try again</Button>}
                <Button className="quiet-button" onClick={() => history.back()}>Back</Button>
                {link.step === "linked" && <Button className="quiet-button" onClick={unlink}>Unlink this TV</Button>}
            </div>
        </article>
    );
}
