import { Hero, TrackedShow } from "@tenfoot-stream/catalogue-ui";
import { featured, rows } from "@tenfoot-stream/sample-shows";
import { Link } from "../Link";
import { MyListRow } from "../MyListRow";
import { pageOf } from "../pageOf";
import { Rows } from "../Rows";

export default function HomePage() {
    return (
        <>
            <h1 className="visually-hidden">Home</h1>
            <TrackedShow titleId={featured.slug} rowId="featured" position={1}>
                <Hero
                    title={featured.title}
                    description={featured.description}
                    image={featured.image}
                    href={pageOf(featured)}
                    linkAs={Link}
                />
            </TrackedShow>
            <Rows rows={rows} />
            <MyListRow />
        </>
    );
}
