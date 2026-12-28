import type { ComponentPropsWithoutRef } from "react";
import "./Card.css";

type CardProps = Omit<ComponentPropsWithoutRef<"a">, "children" | "href" | "title"> & {
    /** The page this card opens. */
    href: string;
    /** The name of the film or show. */
    title: string;
    /** The address of the picture. */
    image: string;
    /** A few words under the title, such as "Live now" or "24 min left". */
    detail?: string;
};

/**
 * Opens the page of one film or show. Use it in a row or a grid.
 * To do something on the current page, such as playing a video, use Button instead.
 */
export function Card({ title, image, detail, className = "", ...rest }: CardProps) {
    return (
        <a className={`tenfoot-card ${className}`.trim()} {...rest}>
            {/* alt is empty because the title is right below: a screen reader would say it twice. */}
            <span className="tenfoot-card-picture">
                <img alt="" loading="lazy" src={image} />
            </span>
            <span className="tenfoot-card-title">{title}</span>
            {detail && <span className="tenfoot-card-detail">{detail}</span>}
        </a>
    );
}
