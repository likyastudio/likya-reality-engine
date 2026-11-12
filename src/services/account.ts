import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  activityDays,
  checkIns,
  dialogueMessages,
  playerAchievements,
  playerEvidence,
  playerMissions,
  savedLocations,
  users,
  type UserPrefs,
} from "@/db/schema";
import { createSession, destroyAllSessions, newId, type User } from "@/lib/auth";
import { HttpError } from "@/lib/http";
import { hashPassword, verifyPassword } from "@/lib/password";
import { touchActivity } from "./analytics";

const GUEST_NAMES = {
  tr: ["Gezgin", "Yolcu", "Kâşif", "Seyyah"],
  en: ["Wayfarer", "Traveller", "Explorer", "Wanderer"],
};

async function emailTaken(email: string, exceptUserId?: string): Promise<boolean> {
  const where = exceptUserId ? and(eq(users.email, email), ne(users.id, exceptUserId)) : eq(users.email, email);
  const [row] = await getDb().select({ id: users.id }).from(users).where(where).limit(1);
  return !!row;
}

export async function register(input: { displayName: string; email: string; password: string; locale?: "tr" | "en" }): Promise<{ user: User; token: string }> {
  if (await emailTaken(input.email)) throw new HttpError(409, "email_taken", "An account with this email already exists.");
  const now = Date.now();
  const user: User = {
    id: newId(),
    email: input.email,
    displayName: input.displayName,
    passwordHash: await hashPassword(input.password),
    role: "player",
    isGuest: false,
    locale: input.locale ?? "tr",
    prefs: {},
    createdAt: now,
    lastActiveAt: now,
    disabledAt: null,
  };
  await getDb().insert(users).values(user);
  await touchActivity(user);
  return { user, token: await createSession(user.id) };
}

export async function login(input: { email: string; password: string }): Promise<{ user: User; token: string }> {
  const [user] = await getDb().select().from(users).where(eq(users.email, input.email)).limit(1);
  // Verify against a dummy hash when the user is unknown so both paths take similar time.
  const ok = await verifyPassword(input.password, user?.passwordHash ?? "scrypt$16384$AAAAAAAAAAAAAAAAAAAAAA$AAAA");
  if (!user || !ok) throw new HttpError(401, "invalid_credentials", "Email or password is incorrect.");
  if (user.disabledAt) throw new HttpError(403, "account_disabled", "This account has been disabled.");
  await touchActivity(user);
  return { user, token: await createSession(user.id) };
}

/** A guest is a real account with no email, password or other personal data. */
export async function createGuest(locale: "tr" | "en" = "tr"): Promise<{ user: User; token: string }> {
  const now = Date.now();
  const names = GUEST_NAMES[locale];
  const user: User = {
    id: newId(),
    email: null,
    displayName: `${names[now % names.length]} ${String(now % 10000).padStart(4, "0")}`,
    passwordHash: null,
    role: "player",
    isGuest: true,
    locale,
    prefs: {},
    createdAt: now,
    lastActiveAt: now,
    disabledAt: null,
  };
  await getDb().insert(users).values(user);
  await touchActivity(user);
  return { user, token: await createSession(user.id) };
}

/** Turns a guest into a registered account, keeping all progress. */
export async function upgradeGuest(user: User, input: { displayName?: string; email: string; password: string }): Promise<User> {
  if (!user.isGuest) throw new HttpError(409, "already_registered", "This account is already registered.");
  if (await emailTaken(input.email)) throw new HttpError(409, "email_taken", "An account with this email already exists.");
  const patch = {
    email: input.email,
    passwordHash: await hashPassword(input.password),
    isGuest: false,
    displayName: input.displayName ?? user.displayName,
  };
  await getDb().update(users).set(patch).where(eq(users.id, user.id));
  return { ...user, ...patch };
}

export async function updateAccount(user: User, input: { displayName?: string; locale?: "tr" | "en"; prefs?: UserPrefs }): Promise<User> {
  const patch: Partial<User> = {};
  if (input.displayName !== undefined) patch.displayName = input.displayName;
  if (input.locale !== undefined) patch.locale = input.locale;
  if (input.prefs !== undefined) patch.prefs = { ...user.prefs, ...input.prefs };
  await getDb().update(users).set(patch).where(eq(users.id, user.id));
  // Opting out of analytics also removes the activity rows already held for this player.
  if (input.prefs?.analyticsOptOut) await getDb().delete(activityDays).where(eq(activityDays.userId, user.id));
  return { ...user, ...patch };
}

/** Permanently deletes the account; every player table cascades from users. */
export async function deleteAccount(user: User): Promise<void> {
  if (user.role === "admin") {
    const admins = await getDb().select({ id: users.id }).from(users).where(eq(users.role, "admin"));
    if (admins.length <= 1) throw new HttpError(409, "last_admin", "The last admin account cannot be deleted.");
  }
  await destroyAllSessions(user.id);
  await getDb().delete(users).where(eq(users.id, user.id));
}

/** Everything stored about the player, for the "download my data" button. */
export async function exportAccount(user: User) {
  const db = getDb();
  const [runs, ev, ci, sv, ach, dlg, days] = await Promise.all([
    db.select().from(playerMissions).where(eq(playerMissions.userId, user.id)),
    db.select().from(playerEvidence).where(eq(playerEvidence.userId, user.id)),
    db.select().from(checkIns).where(eq(checkIns.userId, user.id)),
    db.select().from(savedLocations).where(eq(savedLocations.userId, user.id)),
    db.select().from(playerAchievements).where(eq(playerAchievements.userId, user.id)),
    db.select().from(dialogueMessages).where(eq(dialogueMessages.userId, user.id)),
    db.select().from(activityDays).where(eq(activityDays.userId, user.id)),
  ]);
  const strip = <T extends { userId: string }>(rows: T[]) =>
    rows.map((row) => Object.fromEntries(Object.entries(row).filter(([key]) => key !== "userId")));
  return {
    exportedAt: new Date().toISOString(),
    account: {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      isGuest: user.isGuest,
      locale: user.locale,
      prefs: user.prefs,
      createdAt: new Date(user.createdAt).toISOString(),
    },
    missionRuns: strip(runs),
    evidence: strip(ev),
    checkIns: strip(ci),
    savedLocations: strip(sv),
    achievements: strip(ach),
    dialogue: strip(dlg),
    activeDays: days.map((d) => d.day),
    note: "Check-ins record only the place, time and method. Coordinates are never stored.",
  };
}
