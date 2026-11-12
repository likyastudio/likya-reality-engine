import { createHash, randomBytes, randomUUID } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { getDb } from "@/db/client";
import { sessions, users, type Role } from "@/db/schema";
import { HttpError, parseCookies } from "./http";

export const SESSION_COOKIE = "likya_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type User = typeof users.$inferSelect;

/** The shape that is safe to send to the browser. */
export interface PublicUser {
  id: string;
  displayName: string;
  email: string | null;
  role: Role;
  isGuest: boolean;
  locale: "tr" | "en";
}

export function toPublicUser(u: User): PublicUser {
  return { id: u.id, displayName: u.displayName, email: u.email, role: u.role, isGuest: u.isGuest, locale: u.locale };
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const db = getDb();
  await db.insert(sessions).values({ id: hashToken(token), userId, createdAt: now, expiresAt: now + SESSION_TTL_MS });
  // Opportunistic cleanup of expired sessions.
  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  return token;
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await getDb().delete(sessions).where(eq(sessions.id, hashToken(token)));
}

export async function destroyAllSessions(userId: string): Promise<void> {
  await getDb().delete(sessions).where(eq(sessions.userId, userId));
}

export async function getUserByToken(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const rows = await getDb()
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, Date.now())))
    .limit(1);
  const user = rows[0]?.user;
  if (!user || user.disabledAt) return null;
  return user;
}

export function sessionToken(req: Request): string | undefined {
  return parseCookies(req.headers.get("cookie"))[SESSION_COOKIE];
}

export function getRequestUser(req: Request): Promise<User | null> {
  return getUserByToken(sessionToken(req));
}

export async function requireUser(req: Request): Promise<User> {
  const user = await getRequestUser(req);
  if (!user) throw new HttpError(401, "unauthenticated", "Sign in or continue as a guest first.");
  return user;
}

export async function requireRole(req: Request, roles: Role[]): Promise<User> {
  const user = await requireUser(req);
  if (!roles.includes(user.role)) throw new HttpError(403, "forbidden", "You do not have permission to do that.");
  return user;
}

const secureCookies = () => process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1";

export function sessionCookieHeader(token: string): string {
  const parts = [`${SESSION_COOKIE}=${token}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`];
  if (secureCookies()) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookieHeader(): string {
  const parts = [`${SESSION_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secureCookies()) parts.push("Secure");
  return parts.join("; ");
}

export function newId(): string {
  return randomUUID();
}
