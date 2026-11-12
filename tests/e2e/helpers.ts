import { expect, type Page } from "@playwright/test";

export const M01 = "m01-three-arches";
/** A complete route through the first mission that ends in its best ending. */
export const M01_RECORD_PATH = ["continue", "paving", "continue", "wait", "continue", "document", "continue"];

let counter = 0;
export const uniqueEmail = (label = "e2e") => `${label}-${Date.now()}-${++counter}@likya.test`;
export const PLAYER_PASSWORD = "e2e-player-passphrase";

/** Opens a page and waits until it is interactive, so clicks are never lost to hydration. */
export async function open(page: Page, path: string) {
  const res = await page.goto(path, { waitUntil: "networkidle" });
  return res;
}

export async function register(page: Page, name = "Deneme Gezgini") {
  const email = uniqueEmail();
  await open(page, "/register");
  await page.locator("#displayName").fill(name);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(PLAYER_PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === "/");
  return email;
}

export async function signIn(page: Page, email: string, password: string, next?: string) {
  await open(page, next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator('form button[type="submit"]').click();
}

export function adminCredentials() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL / ADMIN_PASSWORD are missing from .env.test");
  return { email, password };
}

/** Makes a story decision and waits for the next scene to arrive from the server. */
export async function pick(page: Page, key: string) {
  const player = page.getByTestId("story-player");
  const before = await player.getAttribute("data-scene");
  await page.locator(`[data-testid="choice"][data-choice="${key}"]`).click();
  await expect(player).not.toHaveAttribute("data-scene", before ?? "");
}

export async function startMission(page: Page, missionId: string) {
  await open(page, `/missions/${missionId}`);
  await page.getByTestId("mission-start").click();
  await page.waitForURL(`**/play/${missionId}`);
  await expect(page.getByTestId("story-player")).toBeVisible();
}
