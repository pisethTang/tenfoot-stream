// Creates the tables that a database doesn't have yet, from the files in tables/. It remembers which files it has run,
// so a change to a table is a new file:
//   DATABASE_URL=postgresql://... pnpm --filter web database:tables
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const folder = new URL("tables/", import.meta.url);

export async function createTables(address) {
    const database = new pg.Client(address);
    await database.connect();
    try {
        await database.query("create table if not exists table_files (name text primary key, run_at timestamptz default now())");
        const { rows } = await database.query("select name from table_files");
        const done = rows.map(({ name }) => name);

        for (const name of (await readdir(folder)).sort()) {
            if (done.includes(name)) continue;
            // From "begin" to "commit" is one piece of work: if a line fails, none of the file stays.
            await database.query("begin");
            await database.query(await readFile(new URL(name, folder), "utf8"));
            await database.query("insert into table_files (name) values ($1)", [name]);
            await database.query("commit");
            console.log("Ran", name);
        }
    } finally {
        await database.end();
    }
}

if (import.meta.main) {
    if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL to the address of the database.");
    await createTables(process.env.DATABASE_URL);
    console.log("All tables are there.");
}
