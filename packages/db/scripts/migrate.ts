import { migrate } from "drizzle-orm/bun-sqlite/migrator"
import { db } from "../utils"

console.log("🚀 Running database migrations...")
migrate(db, { migrationsFolder: "./packages/db/migrations" })
console.log("✅ Done")
