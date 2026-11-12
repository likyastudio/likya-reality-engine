import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

export type DB = LibSQLDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __likyaDb?: { url: string; client: Client; db: DB } };

export function databaseUrl(): string {
  return process.env.DATABASE_URL || "file:./data/likya.db";
}

/** Lazily creates one client per process (and per URL, so tests can point at a scratch file). */
export function getDb(): DB {
  const url = databaseUrl();
  const cached = globalForDb.__likyaDb;
  if (cached && cached.url === url) return cached.db;
  cached?.client.close();
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  const db = drizzle(client, { schema });
  globalForDb.__likyaDb = { url, client, db };
  return db;
}

export function closeDb(): void {
  globalForDb.__likyaDb?.client.close();
  globalForDb.__likyaDb = undefined;
}

export { schema };
