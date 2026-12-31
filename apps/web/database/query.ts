import pg from "pg";

/** A sleeping database at Neon needs up to a second to wake up. */
const LONGEST_WAIT = 4000;

let address: Promise<string | undefined> | undefined;

/** Whether this website has a database. It also has to work without one, such as in a quick look with `pnpm dev:web`. */
export const hasDatabase = async () => Boolean(await getAddress());

/**
 * Asks the database one question, and returns the rows of the answer. `$1` in the SQL stands for the first of the values.
 *
 * Each question gets a new connection. Lambda stops the clock of the website between two visits, so a connection that
 * was kept is often dead by the next one.
 */
export async function query<Row extends pg.QueryResultRow>(sql: string, values: unknown[] = []): Promise<Row[]> {
    const database = new pg.Client({
        connectionString: await getAddress(),
        connectionTimeoutMillis: LONGEST_WAIT,
        query_timeout: LONGEST_WAIT,
    });
    // A connection can also break while nothing is being asked. Without a listener, Node.js would stop the website.
    database.on("error", () => {});

    try {
        await database.connect();
        return (await database.query<Row>(sql, values)).rows;
    } finally {
        await database.end().catch(() => {});
    }
}

function getAddress() {
    address ??= findAddress().catch((error) => {
        address = undefined; // so that the next visit tries again
        throw error;
    });
    return address;
}

/** The address has the password in it, so on AWS it is in a locked store, and only its name is in the settings. */
async function findAddress() {
    const { DATABASE_URL, DATABASE_URL_PARAMETER } = process.env;
    if (DATABASE_URL || !DATABASE_URL_PARAMETER) return DATABASE_URL;

    const { GetParameterCommand, SSMClient } = await import("@aws-sdk/client-ssm");
    const command = new GetParameterCommand({ Name: DATABASE_URL_PARAMETER, WithDecryption: true });
    const value = (await new SSMClient().send(command)).Parameter?.Value;
    // Until someone puts the address in, there is only the word that Terraform put there.
    return value?.startsWith("postgres") ? value : undefined;
}
