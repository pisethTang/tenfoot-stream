// Makes a folder for each kind of TV: the built app, and the files that tell the TV what it is.
import { cp, rm } from "node:fs/promises";

for (const tv of ["lg", "samsung"]) {
    const folder = new URL(`packages/${tv}/`, import.meta.url);
    await rm(folder, { recursive: true, force: true });
    await cp(new URL("dist/", import.meta.url), folder, { recursive: true });
    await cp(new URL(`${tv}/`, import.meta.url), folder, { recursive: true });
}
