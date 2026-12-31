// Connects the website on AWS to its database at Neon. Run it again after adding a file to tables/:
//   pnpm database:connect --profile <name of your AWS login>
// It reads DATABASE_URL and DATABASE_URL_UNPOOLED from the file .env at the top of the repo, which git ignores.
import { PutParameterCommand, SSMClient } from "@aws-sdk/client-ssm";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createTables } from "./create-tables.mjs";

const PLACE = "/tenfoot-web/database-url"; // made by infra/database.tf
const REGION = "ap-southeast-2";

const file = fileURLToPath(new URL("../../../.env", import.meta.url));

async function connect() {
    const { profile } = parseArgs({ options: { profile: { type: "string" } } }).values;
    if (existsSync(file)) process.loadEnvFile(file);

    const { DATABASE_URL, DATABASE_URL_UNPOOLED } = process.env;
    if (!DATABASE_URL?.startsWith("postgres")) {
        throw new Error(`DATABASE_URL has to start with "postgresql://". Put it into ${file}`);
    }
    // Every visit opens a connection, and only the pooled address can take many at once.
    if (!new URL(DATABASE_URL).hostname.includes("-pooler")) {
        throw new Error('DATABASE_URL has to be the pooled address, with "-pooler" in it.');
    }

    // Neon advises the direct address for changing tables.
    await createTables(DATABASE_URL_UNPOOLED || DATABASE_URL);
    console.log("All tables are there.");

    const { Version } = await new SSMClient({ region: REGION, profile }).send(
        new PutParameterCommand({ Name: PLACE, Type: "SecureString", Overwrite: true, Value: DATABASE_URL }),
    );
    console.log(`AWS has the address, as version ${Version}. Restart the website: gh workflow run website.yml`);
}

// Only the message: Node.js prints a whole error, and that can have the address with its password in it.
await connect().catch((error) => {
    console.error("It didn't work:", error.message);
    process.exitCode = 1;
});
