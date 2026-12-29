import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { test } from "node:test";
import { findUses, listComponents, listFiles } from "./reuse.mjs";

test("lists the components, and leaves out types and helpers", () => {
    const code = `
        import "./tokens.css";
        export { Card } from "./Card";
        export { Button, type ButtonProps } from "./Button";
        export type { CardProps } from "./Card";
        export { formatTime } from "./formatTime";
    `;

    assert.deepEqual(listComponents(code), ["Button", "Card"]);
});

const cases = [
    ["counts every time a component is used", `import { Button, Card } from "@tenfoot-stream/ui"; <><Button /><Card /><Button>Play</Button></>;`, ["Button", "Card", "Button"]],
    ["counts nothing for an import that isn't used", `import { Button } from "@tenfoot-stream/ui"; <p />;`, []],
    ["leaves out a component of the same name from elsewhere", `import { Card } from "@tenfoot-stream/ui"; import { Button } from "./Button"; <><Button /><Card /></>;`, ["Card"]],
    ["leaves out code in comments", `import { Button } from "@tenfoot-stream/ui"; <>{/* <Button /> */}</>; // <Button />`, []],
    ["follows a component that gets another name", `import { Button as Action } from "@tenfoot-stream/ui"; <Action />;`, ["Button"]],
    ["follows import *", `import * as UI from "@tenfoot-stream/ui"; <UI.Button />;`, ["Button"]],
    ["finds a component inside another one's props", `import { Button, Card } from "@tenfoot-stream/ui"; const f = () => <Card action={<Button />} />;`, ["Card", "Button"]],
];

for (const [name, code, expected] of cases) {
    test(name, () => assert.deepEqual(findUses(code, "Page.jsx"), expected));
}

test("reads JSX in a .js file, and types in a .tsx file", () => {
    assert.deepEqual(findUses(`import { Button } from "@tenfoot-stream/ui"; <Button />;`, "Page.js"), ["Button"]);
    assert.deepEqual(findUses(`import { Button } from "@tenfoot-stream/ui"; const a: string = "b"; <Button />;`, "Page.tsx"), ["Button"]);
});

test("names the file that it can't read", () => {
    assert.throws(() => findUses(`import { Button } from "@tenfoot-stream/ui"; <Button`, "Broken.jsx"), /Broken\.jsx/);
});

test("lists code files, and leaves out tests, stories and installed packages", () => {
    const folder = mkdtempSync(join(tmpdir(), "reuse-"));
    try {
        for (const path of ["App.jsx", "pages/Home.tsx", "App.test.jsx", "Home.stories.tsx", "style.css", "node_modules/a/index.js", ".next/page.js"]) {
            mkdirSync(join(folder, path, ".."), { recursive: true });
            writeFileSync(join(folder, path), "");
        }

        assert.deepEqual(listFiles(folder).map((file) => relative(folder, file)).sort(), ["App.jsx", join("pages", "Home.tsx")]);
    } finally {
        rmSync(folder, { recursive: true });
    }
});
