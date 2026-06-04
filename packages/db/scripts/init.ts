import { Database } from "bun:sqlite"

console.log(`🚀 Initializing local database...`)
const db = new Database("./local.db")
db.query("SELECT 1").get()
console.log("✅ Done")
