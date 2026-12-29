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
};

/**
 * Shows one film or show large, at the top of the home screen. Use one on a page.
 * For several side by side, use Cards in a Rail instead.
 */
export function Hero({ title, description, image, href, linkText = "See details", className = "", ...rest }: HeroProps) {
    const id = useId();

    return (
        <section aria-labelledby={`${id}-title`} className={`tenfoot-hero ${className}`.trim()} {...rest}>
            {/* alt is empty because the title and the description already say what it is. */}
            <div className="tenfoot-hero-picture">
                <img alt="" fetchPriority="high" src={image} />
            </div>
            <div className="tenfoot-hero-text">
                <h2 id={`${id}-title`} className="tenfoot-hero-title">{title}</h2>
                <p className="tenfoot-hero-description">{description}</p>
                {/* A screen reader says "See details The Long Reef", since the page has other links like it. */}
                <a
                    id={`${id}-link`}
                    href={href}
                    aria-labelledby={`${id}-link ${id}-title`}
                    className="tenfoot-hero-link"
                >
                    {linkText}
                </a>
            </div>
        </section>
    );
}
