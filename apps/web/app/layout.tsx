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

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body>
                <KeepPlace />
                <SendEvents />
                {children}
            </body>
        </html>
    );
}
