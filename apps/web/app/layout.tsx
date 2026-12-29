import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@tenfoot-stream/ui/style.css";
import "./globals.css";
import { Header } from "./Header";
import { KeepPlace } from "./KeepPlace";

export const metadata: Metadata = {
    title: { default: "tenfoot-stream", template: "%s | tenfoot-stream" },
    description: "A streaming catalogue for the web and smart TVs, built from one component library.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body>
                <KeepPlace />
                <Header />
                <main id="main" tabIndex={-1}>{children}</main>
                <footer className="site-footer">The shows on this site and their pictures are made up.</footer>
            </body>
        </html>
    );
}
