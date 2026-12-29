import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "./Header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFoundPage() {
    return (
        <>
            <Header />
            <main id="main" tabIndex={-1} className="title-page">
                <h1>This page doesn't exist</h1>
                <p><Link href="/" className="text-link">Go to the home screen</Link></p>
            </main>
        </>
    );
}
