import type { Metadata } from "next";
import { LinkTvForm } from "./LinkTvForm";

export const metadata: Metadata = { title: "Link your TV" };

export default function LinkTvPage() {
    return (
        <div className="link-tv">
            <h1>Link your TV</h1>
            <p>Stop a video here, and go on watching on your TV, or the other way round.</p>
            <LinkTvForm />
        </div>
    );
}
