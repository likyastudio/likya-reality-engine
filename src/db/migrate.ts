import { mkdirSync } from "node:fs";
import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { databaseUrl, getDb } from "./client";

/** Applies all pending SQL migrations from ./drizzle. Safe to run repeatedly. */
export async function runMigrations(): Promise<void> {
  const url = databaseUrl();
  if (url.startsWith("file:")) {
    mkdirSync(path.dirname(path.resolve(url.slice("file:".length))), { recursive: true });
  }
  await migrate(getDb(), { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
}
