import { Database } from "bun:sqlite";
import { config } from "@dotenvx/dotenvx";
import { drizzle } from "drizzle-orm/bun-sqlite";

import * as schema from "./schema";

config({ path: ".env", quiet: true });

import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

const sqlite = new Database("./local.db");
export const db = drizzle(sqlite, {
    schema,
    logger: true,
}) as BunSQLiteDatabase<typeof schema>;

export function getLocalOrRemoteDb() {
    return db;
}

export function getDbCredentials() {
    config({ path: ".env", quiet: true, ignore: ["MISSING_ENV_FILE"] });

    return {
        dbCredentials: {
            url: "./local.db",
        },
    };
}
