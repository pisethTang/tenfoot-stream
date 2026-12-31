import { ButtonLink } from "@tenfoot-stream/ui";
import { useId } from "react";
import type { ComponentPropsWithoutRef } from "react";
import "./Hero.css";

type HeroProps = Omit<ComponentPropsWithoutRef<"section">, "children" | "title"> & {
    /** The name of the film or show. */
    title: string;
    /** One or two sentences about it. */
    description: string;
    /** The address of the picture. Its left side is covered by the text on wide screens. */
    image: string;
    /** The page of this film or show. */
    href: string;
    /** The text on the link. */
    linkText?: string;
    /**
     * The link component of your framework, such as `Link` from `next/link`. It opens the page without
     * loading the whole site again. Leave it out for a plain link.
     */
    linkAs?: ComponentPropsWithoutRef<typeof ButtonLink>["linkAs"];
};

/**
 * Shows one film or show large, at the top of the home screen. Use one on a page.
 * For several side by side, use Cards in a Rail instead.
 */
export function Hero({
    title,
    description,
    image,
    href,
    linkText = "See details",
    linkAs,
    className = "",
    ...rest
}: HeroProps) {
    const id = useId();

    return (
        <section aria-labelledby={`${id}-title`} className={`tenfoot-hero ${className}`.trim()} {...rest}>
            {/* alt is empty because the title and the description already say what it is. */}
            <div className="tenfoot-hero-picture">
                <img alt="" fetchPriority="high" src={image} />
            </div>
            <div className="tenfoot-hero-text">
                <h2 id={`${id}-title`} className="tenfoot-hero-title">{title}</h2>
                <p id={`${id}-description`} className="tenfoot-hero-description">{description}</p>
                {/* A screen reader says "See details The Long Reef", since the page has other links like it. The
                    description follows, because Tab and a remote only stop at links and buttons. */}
                <ButtonLink
                    id={`${id}-link`}
                    href={href}
                    linkAs={linkAs}
                    aria-labelledby={`${id}-link ${id}-title`}
                    aria-describedby={`${id}-description`}
                    className="tenfoot-hero-link"
                >
                    {linkText}
                </ButtonLink>
            </div>
        </section>
    );
}
