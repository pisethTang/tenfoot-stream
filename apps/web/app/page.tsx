import { Hero } from "@tenfoot-stream/catalogue-ui";
import Link from "next/link";
import { Rows } from "./Rows";
import { featured, pageOf, pictureOf, rows } from "./shows";

export default function HomePage() {
    return (
        <>
            <h1 className="visually-hidden">Home</h1>
            <Hero
                title={featured.title}
                description={featured.description}
                image={pictureOf(featured)}
                href={pageOf(featured)}
                linkAs={Link}
            />
            <Rows rows={rows} />
        </>
    );
}
