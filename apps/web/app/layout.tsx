import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@tenfoot-stream/ui/style.css";
import "./globals.css";
import { KeepPlace } from "./KeepPlace";
import { SendEvents } from "./SendEvents";

export const metadata: Metadata = {
    title: { default: "tenfoot-stream", template: "%s | tenfoot-stream" },
    description: "A streaming catalogue for the web and smart TVs, built from one component library.",
};

/**
 * Every visitor gets the same finished page, so it can't know who has something to continue. This runs before the first
 * picture appears, and keeps the space free for that row. Otherwise the page would jump down when the row arrives.
 */
const KEEP_SPACE = 'if (document.cookie.includes("known-device=1")) document.documentElement.classList.add("known-device")';

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        // React would complain about the class that the script adds.
        <html lang="en" suppressHydrationWarning>
            <body>
                <script dangerouslySetInnerHTML={{ __html: KEEP_SPACE }} />
                <KeepPlace />
                <SendEvents />
                {children}
            </body>
        </html>
    );
}
