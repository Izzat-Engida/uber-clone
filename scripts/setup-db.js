// Creates any missing tables: npm run db:setup
const { readFileSync } = require("fs");
const { join } = require("path");
const { neon } = require("@neondatabase/serverless");

const sql = neon(process.env.NEON);
const schema = readFileSync(join(__dirname, "../db/schema.sql"), "utf8").replace(/--.*$/gm, "");

(async () => {
  for (const statement of schema.split(";").map((s) => s.trim()).filter(Boolean)) {
    await sql.query(statement);
  }
  console.log("Database is up to date.");
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
