import { allShows } from "@tenfoot-stream/sample-shows";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MyListButton } from "../../MyListButton";
import { ShowTabs } from "./ShowTabs";

type Props = { params: Promise<{ slug: string }> };

// Builds a page for each show ahead of time. Any other address is "not found".
export const dynamicParams = false;
export const generateStaticParams = () => allShows.map(({ slug }) => ({ slug }));

async function findShow(params: Props["params"]) {
    const { slug } = await params;
    return allShows.find((show) => show.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { title, description } = await findShow(params);
    return { title, description };
}

export default async function TitlePage({ params }: Props) {
    const show = await findShow(params);

    return (
        <article className="title-page">
            <img alt="" src={show.image} className="title-picture" />
            <h1>{show.title}</h1>
            <p>{show.description}</p>
            <MyListButton slug={show.slug} />
            <ShowTabs show={show} />
        </article>
    );
}
