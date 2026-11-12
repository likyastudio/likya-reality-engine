import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test.describe("exploring without an account", () => {
  test("home page is Turkish by default and switches to English", async ({ page }) => {
    await open(page, "/");
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page.locator("h1").first()).toBeVisible();

    await page.locator("button.chip-gold.uppercase").first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("the map stays usable with no map provider configured", async ({ page }) => {
    await open(page, "/map");
    await expect(page.getByTestId("fallback-map")).toBeVisible();
    await expect(page.getByTestId("live-map")).toHaveCount(0);

    const links = page.locator('a[href^="/locations/"]');
    expect(await links.count()).toBeGreaterThanOrEqual(8);

    await page.locator('a[href="/locations/hadrian-gate"]').first().click();
    await page.waitForURL("**/locations/hadrian-gate");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("#facts-h")).toBeVisible();
    // Every historical statement shown carries a link to its recorded source.
    await expect(page.locator('a[href*="wikipedia.org/wiki/Hadrian"]').first()).toBeVisible();
  });

  test("lists all ten missions, with the finale locked", async ({ page }) => {
    await open(page, "/missions");
    await expect(page.getByTestId("mission-card")).toHaveCount(10);
    await open(page, "/missions/m10-pamphylian-compass");
    await expect(page.getByTestId("mission-start")).toHaveCount(0);
  });

  test("private pages send visitors to sign in and bring them back", async ({ page }) => {
    await open(page, "/journal");
    await expect(page).toHaveURL(/\/login\?next=%2Fjournal/);
    await open(page, "/profile");
    await expect(page).toHaveURL(/\/login\?next=%2Fprofile/);
  });

  test("unknown pages and bad API input fail cleanly", async ({ page, request }) => {
    // Pages stream, so an unknown mission is reported by the not-found screen (the API below returns a real 404).
    await open(page, "/missions/does-not-exist");
    await expect(page.getByText("Bu yol bir yere çıkmıyor")).toBeVisible();
    const unknown = await page.request.get("/this-page-does-not-exist");
    expect(unknown.status()).toBe(404);

    const missing = await request.get("/api/missions/does-not-exist");
    expect(missing.status()).toBe(404);
    expect((await missing.json()).error.code).toBeTruthy();

    const bad = await request.post("/api/auth/register", { data: { email: "not-an-email", password: "x" } });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).error.code).toBe("validation_error");

    const health = await request.get("/api/health");
    expect(health.ok()).toBe(true);
    expect(await health.json()).toMatchObject({ status: "ok", database: "ok", ai: "scripted" });
  });

  test("shows a notice when the connection drops, and an offline page exists", async ({ page, context }) => {
    await open(page, "/");
    await context.setOffline(true);
    await expect(page.locator('div[role="status"].bg-ember-400\\/15')).toBeVisible();
    await context.setOffline(false);
    await expect(page.locator('div[role="status"].bg-ember-400\\/15')).toHaveCount(0);

    await open(page, "/offline");
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
  });

  test("exposes an installable web app manifest", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.ok()).toBe(true);
    const manifest = await res.json();
    expect(manifest.name).toContain("LIKYA");
    expect(manifest.icons.length).toBeGreaterThan(0);
    expect((await request.get("/sw.js")).ok()).toBe(true);
  });
});
