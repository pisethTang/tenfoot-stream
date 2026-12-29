// Next.js can't hand its Link from a page to a component that runs in the browser, such as ButtonLink.
// It can if the Link comes from a file with "use client".
"use client";

export { default as Link } from "next/link";
