import type { Metadata } from "next";
import { findShow, type ShowPageProps } from "../../findShow";
import { WatchScreen } from "./WatchScreen";

export const dynamicParams = false;
export { listShowPages as generateStaticParams } from "../../findShow";

export async function generateMetadata({ params }: ShowPageProps): Promise<Metadata> {
    const { title } = await findShow(params);
    return { title: `Watch ${title}` };
}

export default async function WatchPage({ params }: ShowPageProps) {
    return (
        <main id="main" tabIndex={-1}>
            <WatchScreen show={await findShow(params)} />
        </main>
    );
}
