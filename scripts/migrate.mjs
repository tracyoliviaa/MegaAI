import fs from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const { DATABASE_URL } = process.env;

if (!DATABASE_URL) {
  console.error("DATABASE_URL is required.");
  process.exit(1);
}

const client = new pg.Client({
  connectionString: DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined
});

const schemaPath = path.join(process.cwd(), "src", "server", "db", "schema.sql");
const schema = await fs.readFile(schemaPath, "utf8");

await client.connect();
try {
  await client.query(schema);
  console.log("Database migration completed.");
} finally {
  await client.end();
}
