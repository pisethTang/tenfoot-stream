// The light edition leaves out things this app doesn't use, such as copy protection. It has no types of its own.
declare module "hls.js/light" {
    export * from "hls.js";
    export { default } from "hls.js";
}
