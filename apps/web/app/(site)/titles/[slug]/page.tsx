import { ButtonLink } from "@tenfoot-stream/ui";
import type { Metadata } from "next";
import { findShow, type ShowPageProps } from "../../../findShow";
import { Link } from "../../../Link";
import { MyListButton } from "../../../MyListButton";
import { watchPageOf } from "../../../pageOf";
import { ShowTabs } from "./ShowTabs";

// Any address that isn't in the list of shows is "not found".
export const dynamicParams = false;
export { listShowPages as generateStaticParams } from "../../../findShow";

export async function generateMetadata({ params }: ShowPageProps): Promise<Metadata> {
    const { title, description } = await findShow(params);
    return { title, description };
}

export default async function TitlePage({ params }: ShowPageProps) {
    const show = await findShow(params);

    return (
        <article className="title-page">
            <div className="title-top">
                <img alt="" src={show.image} className="title-picture" />
                <div className="title-text">
                    <h1>{show.title}</h1>
                    <p id="description">{show.description}</p>
                    <div className="title-actions">
                        {/* Tab only stops at links and buttons, so a screen reader says the description here too. */}
                        <ButtonLink href={watchPageOf(show)} linkAs={Link} aria-describedby="description">Watch</ButtonLink>
                        <MyListButton slug={show.slug} />
                    </div>
                </div>
            </div>
            <ShowTabs show={show} />
        </article>
    );
}
