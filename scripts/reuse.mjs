// Measures how much the components of packages/ui are reused:
// how many times they are used, divided by how many there are.
//
//   pnpm reuse                      this repo, without packages/ui itself
//   pnpm reuse ../another-repo/src  another folder, or several
//
// One <Button> in the code is one use. Tests and stories don't count.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseSync } from "oxc-parser";

const LIBRARY = "@tenfoot-stream/ui";
const REPO = dirname(dirname(fileURLToPath(import.meta.url)));
const LIBRARY_FOLDER = join(REPO, "packages/ui");

const SKIPPED_FOLDER = /^(\..*|node_modules|dist|coverage|storybook-static|__tests__)$/;
const CODE = /\.[jt]sx?$/;
const TEST_OR_STORY = /\.(test|spec|stories)\.[jt]sx?$/;

function parse(code, filename) {
    // A .js file may contain JSX, and the parser expects that only in .jsx.
    const { program, errors } = parseSync(filename.replace(/\.js$/, ".jsx"), code);
    if (errors.length) throw new Error(`Can't read ${filename}: ${errors[0].message}`);
    return program;
}

/** The components that the library's index file exports. */
export function listComponents(code, filename = "index.ts") {
    return parse(code, filename)
        .body.filter((node) => node.type === "ExportNamedDeclaration" && node.exportKind !== "type")
        .flatMap((node) => node.specifiers)
        .filter((specifier) => specifier.exportKind !== "type")
        .map((specifier) => specifier.exported.name)
        .filter((name) => /^[A-Z]/.test(name))
        .sort();
}

/** The library's components used in one file, once for each time: ["Button", "Button", "Card"]. */
export function findUses(code, filename) {
    if (!code.includes(LIBRARY)) return [];
    const program = parse(code, filename);

    // The name each component has in this file. It can differ: import { Button as Action }.
    const names = new Map();
    for (const node of program.body) {
        if (node.type !== "ImportDeclaration" || node.source.value !== LIBRARY) continue;
        for (const specifier of node.specifiers) {
            const everything = specifier.type === "ImportNamespaceSpecifier"; // import * as UI
            names.set(specifier.local.name, everything ? "*" : specifier.imported?.name);
        }
    }

    const uses = [];
    visit(program, (node) => {
        if (node.type !== "JSXOpeningElement") return;
        const { name } = node;
        if (name.type === "JSXIdentifier" && names.has(name.name)) uses.push(names.get(name.name));
        if (name.type === "JSXMemberExpression" && names.get(name.object.name) === "*") uses.push(name.property.name);
    });
    return uses;
}

function visit(node, callback) {
    if (Array.isArray(node)) {
        for (const item of node) visit(item, callback);
    } else if (node && typeof node === "object") {
        if (node.type) callback(node);
        for (const value of Object.values(node)) visit(value, callback);
    }
}

/** The code files in a folder and the folders inside it, without tests, stories and the library itself. */
export function listFiles(folder) {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const path = join(folder, entry.name);
        if (entry.isDirectory()) return SKIPPED_FOLDER.test(entry.name) || path === LIBRARY_FOLDER ? [] : listFiles(path);
        return CODE.test(entry.name) && !TEST_OR_STORY.test(entry.name) ? [path] : [];
    });
}

function main(args) {
    // pnpm runs this from the top of the repo. INIT_CWD is the folder the command was typed in.
    const typedIn = process.env.INIT_CWD ?? process.cwd();
    const folders = args.length ? args.map((folder) => resolve(typedIn, folder)) : [REPO];
    const missing = folders.find((folder) => !existsSync(folder));
    if (missing) throw new Error(`There is no folder ${missing}`);

    const components = listComponents(readFileSync(join(LIBRARY_FOLDER, "src/index.ts"), "utf8"));
    const files = new Set(folders.flatMap(listFiles)); // a Set, in case one folder is inside another
    const uses = [...files].flatMap((file) => findUses(readFileSync(file, "utf8"), file));

    console.log(`${LIBRARY} in ${folders.map((folder) => relative(typedIn, folder) || ".").join(", ")}\n`);
    for (const name of components) {
        console.log(`  ${name.padEnd(12)}${uses.filter((use) => use === name).length}`);
    }
    console.log(`\n  ${uses.length} uses / ${components.length} components = ${(uses.length / components.length).toFixed(2)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    try {
        main(process.argv.slice(2));
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}
