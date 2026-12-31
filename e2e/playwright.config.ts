import { defineConfig, devices } from "@playwright/test";

const WEB = "http://127.0.0.1:4310";
const WITHOUT_DATABASE = "http://127.0.0.1:4311";
const DATABASE_URL = "postgresql://postgres@127.0.0.1:5433/postgres";

export default defineConfig({
    testDir: "tests",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    // Playing video is a lot of work for a computer. With more browsers at once, tests fail only because it is busy.
    workers: 2,
    reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
    // For a failed test, keeps a recording of every step to look at.
    use: { trace: "retain-on-failure" },
    projects: [
        { name: "api", testMatch: "api.spec.ts", use: { baseURL: WEB } },
        { name: "no-database", testMatch: "no-database.spec.ts", use: { ...devices["Desktop Chrome"], baseURL: WITHOUT_DATABASE } },
        { name: "web-chromium", testMatch: "web.spec.ts", use: { ...devices["Desktop Chrome"], baseURL: WEB } },
        { name: "web-firefox", testMatch: "web.spec.ts", use: { ...devices["Desktop Firefox"], baseURL: WEB } },
        { name: "web-webkit", testMatch: "web.spec.ts", use: { ...devices["Desktop Safari"], baseURL: WEB } },
        {
            name: "tv",
            testMatch: "tv.spec.ts",
            use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } },
        },
    ],
    webServer: [
        { command: "pnpm --filter web database:local --empty", port: 5433 },
        // The built website, so build it first. The TV app needs no server.
        { command: "pnpm --filter web exec next start -H 127.0.0.1 -p 4310", url: WEB, env: { DATABASE_URL } },
        // The same website, with the address of a database that isn't there.
        {
            command: "pnpm --filter web exec next start -H 127.0.0.1 -p 4311",
            url: WITHOUT_DATABASE,
            env: { DATABASE_URL: "postgresql://postgres@127.0.0.1:1/postgres" },
        },
    ],
});
