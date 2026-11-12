import { expect, test } from "@playwright/test";
import { adminCredentials, M01, open, register, signIn } from "./helpers";

test.describe("content studio", () => {
  test("is closed to visitors and to ordinary players", async ({ page, request }) => {
    expect((await request.get("/api/admin/missions")).status()).toBe(401);

    await open(page, "/admin");
    await expect(page).toHaveURL(/\/login\?next=%2Fadmin/);

    await register(page);
    await open(page, "/admin");
    await expect(page).toHaveURL(/\/\?denied=1$/);
    await expect(page.locator('[role="alert"]').first()).toBeVisible();

    expect((await page.request.get("/api/admin/missions")).status()).toBe(403);
    expect((await page.request.get("/api/admin/users")).status()).toBe(403);
    expect((await page.request.get("/api/admin/analytics")).status()).toBe(403);
  });

  test("rejects a wrong password", async ({ page }) => {
    await signIn(page, adminCredentials().email, "definitely-not-the-password");
    await expect(page.locator("#form-error")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("an admin can review content, validate a story and control publication", async ({ page }) => {
    const { email, password } = adminCredentials();
    await signIn(page, email, password, "/admin");
    await page.waitForURL("**/admin");
    await expect(page.locator("h1").first()).toBeVisible();

    await open(page, "/admin/missions");
    await expect(page.getByTestId("admin-row")).toHaveCount(10);
    await open(page, "/admin/locations");
    expect(await page.getByTestId("admin-row").count()).toBeGreaterThanOrEqual(8);
    await open(page, "/admin/sources");
    expect(await page.getByTestId("admin-row").count()).toBeGreaterThanOrEqual(10);
    await open(page, "/admin/users");
    expect(await page.getByTestId("user-row").count()).toBeGreaterThanOrEqual(1);

    // The branching validator explores every reachable state of the story.
    await open(page, `/admin/missions/${M01}`);
    await page.getByTestId("admin-validate").click();
    await expect(page.getByTestId("graph-report")).toHaveAttribute("data-ok", "true");

    // Unpublishing hides a mission from players at once; republishing brings it back.
    await open(page, "/admin/missions/m02-silent-ledger");
    await page.getByTestId("admin-status").click();
    await expect(page.locator('main [role="alert"]')).toHaveCount(0);
    await expect.poll(async () => (await page.request.get("/api/missions/m02-silent-ledger")).status()).toBe(404);
    await open(page, "/missions");
    await expect(page.getByTestId("mission-card")).toHaveCount(9);

    await open(page, "/admin/missions/m02-silent-ledger");
    await page.getByTestId("admin-status").click();
    await expect.poll(async () => (await page.request.get("/api/missions/m02-silent-ledger")).status()).toBe(200);
    await open(page, "/missions");
    await expect(page.getByTestId("mission-card")).toHaveCount(10);
  });
});
