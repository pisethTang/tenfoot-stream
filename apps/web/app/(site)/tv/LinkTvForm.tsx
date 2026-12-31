"use client";

import { Button } from "@tenfoot-stream/ui";
import { useState, type FormEvent } from "react";

type Result = "linked" | "wrong" | "unavailable";

const MISTAKES = {
    wrong: "No TV has this code right now. Codes work for 10 minutes, so check the one on your TV.",
    unavailable: "This doesn't work right now. Try again in a minute.",
};

export function LinkTvForm() {
    const [result, setResult] = useState<Result>();
    const [sending, setSending] = useState(false);

    async function link(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (sending) return;
        const code = new FormData(event.currentTarget).get("code");
        setSending(true);
        setResult(undefined); // so that a screen reader also reads out the same mistake a second time
        setResult(await sendCode(code));
        setSending(false);
    }

    if (result === "linked") {
        return (
            // The button that was pressed is gone, so the focus moves here. Otherwise it would be lost.
            <p ref={(text) => text?.focus()} tabIndex={-1} className="link-tv-done">
                Your TV is linked. It shows that in a few seconds.
            </p>
        );
    }

    return (
        <form onSubmit={link}>
            <label htmlFor="code">Code</label>
            <p id="code-help">Open the app on your TV and choose &ldquo;Link this TV&rdquo;. It shows six letters.</p>
            <input
                id="code"
                name="code"
                required
                maxLength={12}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-describedby="code-help code-mistake"
                aria-invalid={result === "wrong"}
            />
            <p id="code-mistake" role="alert">{result && MISTAKES[result]}</p>
            <Button type="submit" size="large">Link TV</Button>
        </form>
    );
}

async function sendCode(code: unknown): Promise<Result> {
    try {
        const { status } = await fetch("/api/tv/link", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ code }),
        });
        if (status === 204) return "linked";
        return status === 404 ? "wrong" : "unavailable";
    } catch {
        return "unavailable";
    }
}
