import "dotenv/config";
import { closeDb, databaseUrl } from "../src/db/client";
import { runMigrations } from "../src/db/migrate";
import { seedDatabase } from "../src/db/seed";

const force = process.argv.includes("--force");

runMigrations()
  .then(() => seedDatabase({ force }))
  .then(() => {
    console.log(`Seeded ${databaseUrl()}${force ? " (forced overwrite of built-in content)" : ""}`);
    closeDb();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
