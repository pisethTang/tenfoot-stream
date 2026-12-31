// A database on this computer. PGlite is Postgres that runs inside Node.js, so there is nothing else to install.
//   pnpm dev:database                              keeps its data in apps/web/database/.local
//   pnpm --filter web database:local --empty       starts empty and keeps nothing, for the tests
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { fileURLToPath } from "node:url";
import { createTables } from "./create-tables.mjs";

const PORT = 5433; // 5432 is taken on a computer that has Postgres installed
const address = `postgresql://postgres@127.0.0.1:${PORT}/postgres`;
const folder = process.argv.includes("--empty") ? undefined : fileURLToPath(new URL(".local", import.meta.url));

const db = await PGlite.create(folder);
const server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: PORT, maxConnections: 50 });
await server.start();
await createTables(address);
console.log(`The database is on. To use it, put this line into apps/web/.env.local, and start the website with "pnpm dev:web":
  DATABASE_URL=${address}`);

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, async () => {
        await server.stop();
        await db.close();
        process.exit();
    });
}
