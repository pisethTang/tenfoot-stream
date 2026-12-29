import { allShows } from "@tenfoot-stream/sample-shows";
import { notFound } from "next/navigation";

/** What Next.js gives to a page with [slug] in its address. */
export type ShowPageProps = { params: Promise<{ slug: string }> };

/** For generateStaticParams, so that Next.js builds a page for each show ahead of time. */
export const listShowPages = () => allShows.map(({ slug }) => ({ slug }));

export async function findShow(params: ShowPageProps["params"]) {
    const { slug } = await params;
    return allShows.find((show) => show.slug === slug) ?? notFound();
}
