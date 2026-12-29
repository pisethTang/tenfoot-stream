import type { ComponentPropsWithoutRef, ComponentType } from "react";
import "./Card.css";

type LinkProps = ComponentPropsWithoutRef<"a"> & { href: string };

type CardProps = Omit<ComponentPropsWithoutRef<"a">, "children" | "href" | "title"> & {
    /** The page this card opens. */
    href: string;
    /** The name of the film or show. */
    title: string;
    /** The address of the picture. */
    image: string;
    /** A few words under the title, such as "Live now" or "24 min left". */
    detail?: string;
    /**
     * The link component of your framework, such as `Link` from `next/link`. It opens the page without
     * loading the whole site again. Leave it out for a plain link.
     */
    linkAs?: "a" | ComponentType<LinkProps>;
};

/**
 * Opens the page of one film or show. Use it in a row or a grid.
 * To do something on the current page, such as playing a video, use Button instead.
 */
export function Card({ title, image, detail, linkAs: Link = "a", className = "", ...rest }: CardProps) {
    return (
        <Link className={`tenfoot-card ${className}`.trim()} {...rest}>
            {/* alt is empty because the title is right below: a screen reader would say it twice. */}
            <span className="tenfoot-card-picture">
                <img alt="" loading="lazy" src={image} />
            </span>
            <span className="tenfoot-card-title">{title}</span>
            {detail && <span className="tenfoot-card-detail">{detail}</span>}
        </Link>
    );
}
