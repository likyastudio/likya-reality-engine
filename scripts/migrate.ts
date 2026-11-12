import "dotenv/config";
import { closeDb, databaseUrl } from "../src/db/client";
import { runMigrations } from "../src/db/migrate";

runMigrations()
  .then(() => {
    console.log(`Migrations applied to ${databaseUrl()}`);
    closeDb();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
