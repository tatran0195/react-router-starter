import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite"
import { createContext } from "react-router"
import * as schema from "./schema"
import { db } from "./utils"

export const dbContext = createContext<BunSQLiteDatabase<typeof schema>>(db)
