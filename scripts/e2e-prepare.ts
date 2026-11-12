import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";

/** Builds a fresh, migrated and seeded database for the end-to-end run (settings come from .env.test). */
config({ path: ".env.test", override: true, quiet: true });

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  if (!url.startsWith("file:./.tmp/")) throw new Error(`Refusing to reset a database outside .tmp: "${url}"`);
  const file = path.resolve(process.cwd(), url.slice("file:".length));
  mkdirSync(path.dirname(file), { recursive: true });
  for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });

  const { runMigrations } = await import("../src/db/migrate");
  const { seedDatabase } = await import("../src/db/seed");
  const { closeDb } = await import("../src/db/client");
  await runMigrations();
  await seedDatabase({ quiet: true });
  closeDb();
  console.log(`e2e database ready at ${url}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
