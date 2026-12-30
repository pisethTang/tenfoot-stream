import type { ComponentPropsWithoutRef, ReactNode } from "react";
import "./Card.css";
import "./visuallyHidden.css";
import type { WithLinkAs } from "./linkAs";

type ImageOrCover =
    | {
          /** The address of the picture. A card takes either this or `cover`. */
          image: string;
          cover?: never;
      }
    | {
          image?: never;
          /** One element drawn in code, such as an SVG, in place of `image`. It fills the frame, and screen readers skip it. */
          cover: ReactNode;
      };

type CardProps = Omit<ComponentPropsWithoutRef<"a">, "children" | "href" | "title"> & WithLinkAs & ImageOrCover & {
    /** The page this card opens. */
    href: string;
    /** The name of the film or show. */
    title: string;
    /** Hides the title when the picture or cover already shows it, as many posters do. Screen readers still say it. */
    hideTitle?: boolean;
    /** A few words under the title, such as "Live now" or "24 min left". */
    detail?: string;
};

/**
 * Opens the page of one film or show. Use it in a row or a grid.
 * Give it a picture file with `image`, or something drawn in code with `cover`.
 * To do something on the current page, such as playing a video, use Button instead.
 */
export function Card({ title, image, cover, hideTitle = false, detail, linkAs: Link = "a", className = "", ...rest }: CardProps) {
    return (
        <Link className={`tenfoot-card ${className}`.trim()} {...rest}>
            <span className="tenfoot-card-picture">
                {/* A screen reader skips the picture, because the title is right below. It would say it twice. */}
                {cover === undefined ? (
                    <img alt="" loading="lazy" src={image} />
                ) : (
                    <span aria-hidden="true" className="tenfoot-card-cover">{cover}</span>
                )}
                {hideTitle && <span className="tenfoot-visually-hidden">{title}</span>}
            </span>
            {!hideTitle && <span className="tenfoot-card-title">{title}</span>}
            {detail && <span className="tenfoot-card-detail">{detail}</span>}
        </Link>
    );
}
