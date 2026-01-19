const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

const DB_CONFIG = {
  user: "postgres",
  host: "localhost",
  password: "postgres",
  port: 5432,
};

const DB_NAME = "school_mgmt";

async function main() {
  // 1. Create DB if not exists
  const client = new Client({ ...DB_CONFIG, database: "postgres" });
  try {
    await client.connect();
    const res = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'`,
    );
    if (res.rowCount === 0) {
      console.log(`Creating database ${DB_NAME}...`);
      await client.query(`CREATE DATABASE ${DB_NAME}`);
    } else {
      console.log(`Database ${DB_NAME} already exists.`);
    }
  } catch (e) {
    console.error("Error checking/creating database:", e);
    process.exit(1);
  } finally {
    await client.end();
  }

  // 2. Run Seed Scripts
  const dbClient = new Client({ ...DB_CONFIG, database: DB_NAME });
  try {
    await dbClient.connect();

    const tablesSqlPath = path.join(__dirname, "../seed_db/tables.sql");
    const seedSqlPath = path.join(__dirname, "../seed_db/seed-db.sql");

    console.log("Running tables.sql...");
    const tablesSql = fs.readFileSync(tablesSqlPath, "utf8");
    await dbClient.query(tablesSql);

    console.log("Running seed-db.sql...");
    const seedSql = fs.readFileSync(seedSqlPath, "utf8");
    await dbClient.query(seedSql);

    console.log("Database setup complete!");
  } catch (e) {
    console.error("Error seeding database:", e);
    process.exit(1);
  } finally {
    await dbClient.end();
  }
}

main();
