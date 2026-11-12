import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";

/** Builds a fresh, migrated and seeded scratch database for the integration tests. */
export default async function setup() {
  const dir = path.resolve(process.cwd(), ".tmp");
  mkdirSync(dir, { recursive: true });
  for (const f of ["test.db", "test.db-wal", "test.db-shm"]) rmSync(path.join(dir, f), { force: true });

  process.env.DATABASE_URL = "file:./.tmp/test.db";
  const { runMigrations } = await import("../src/db/migrate");
  const { seedDatabase } = await import("../src/db/seed");
  const { closeDb } = await import("../src/db/client");
  await runMigrations();
  await seedDatabase({ quiet: true });
  closeDb();
}
