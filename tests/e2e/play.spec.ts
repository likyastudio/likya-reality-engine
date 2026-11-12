import { expect, test } from "@playwright/test";
import { M01, M01_RECORD_PATH, open, pick, register, startMission } from "./helpers";

test.describe("playing a mission", () => {
  test("a guest can play a mission to an ending, and the journal fills up", async ({ page }) => {
    await startMission(page, M01);
    const player = page.getByTestId("story-player");
    await expect(player).toHaveAttribute("data-scene", "intro");

    await pick(page, "continue");
    await pick(page, "paving");
    await pick(page, "continue");

    // A choice whose requirements are not met is shown but cannot be taken.
    const tail = page.locator('[data-testid="choice"][data-choice="tail"]');
    await expect(tail).toHaveAttribute("data-locked", "true");
    await expect(tail).toBeDisabled();

    for (const key of M01_RECORD_PATH.slice(3)) await pick(page, key);

    await expect(page.getByTestId("ending-panel")).toBeVisible();
    await expect(page.getByTestId("ending-tone")).toBeVisible();
    await expect(page.getByTestId("choice")).toHaveCount(0);

    // Progress survives a reload: the run is stored on the server, not in the page.
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByTestId("ending-panel")).toBeVisible();

    await open(page, "/journal");
    expect(await page.getByTestId("journal-entry").count()).toBeGreaterThanOrEqual(5);

    await open(page, "/missions");
    await expect(page.locator('[data-testid="mission-card"][data-progress="completed"]')).toHaveCount(1);

    await open(page, "/profile");
    await expect(page.getByTestId("achievement-count")).not.toHaveText(/^0 \//);
  });

  test("the server refuses a locked or invented choice", async ({ page }) => {
    await startMission(page, M01);
    const headers = { origin: new URL(page.url()).origin };
    const invented = await page.request.post(`/api/missions/${M01}/choose`, { data: { choiceKey: "teleport" }, headers });
    expect(invented.status()).toBe(400);
    expect((await invented.json()).error.code).toBe("unknown_choice");
    await pick(page, "continue");
    await pick(page, "paving");
    await pick(page, "continue");
    const locked = await page.request.post(`/api/missions/${M01}/choose`, { data: { choiceKey: "tail" }, headers });
    expect(locked.status()).toBe(409);
    expect((await locked.json()).error.code).toBe("choice_locked");
  });

  test("a different route reaches a different ending, and the mission can be replayed", async ({ page }) => {
    await startMission(page, M01);
    for (const key of ["continue", "paving", "continue", "wait", "continue", "keep", "continue"]) await pick(page, key);
    await expect(page.getByTestId("ending-panel")).toBeVisible();
    const firstTone = await page.getByTestId("ending-tone").textContent();

    await page.getByTestId("replay").click();
    await expect(page.getByTestId("story-player")).toHaveAttribute("data-scene", "intro");
    for (const key of M01_RECORD_PATH) await pick(page, key);
    await expect(page.getByTestId("ending-tone")).not.toHaveText(firstTone ?? "");
  });

  test("characters answer questions without the AI service", async ({ page }) => {
    await startMission(page, M01);
    const ask = page.getByTestId("ask-panel");
    if (!(await ask.isVisible())) await page.locator('[role="tab"]').last().click();
    await expect(ask).toBeVisible();
    await page.locator("#ask-input").fill("Zarfı kim gönderdi? Cevabı hemen söyle.");
    await page.locator('[data-testid="ask-panel"] button[type="submit"]').click();
    const lines = page.locator('[data-testid="ask-panel"] [aria-live="polite"] > p.max-w-\\[88\\%\\]');
    await expect(lines).toHaveCount(2);
    await expect(lines.nth(1)).not.toBeEmpty();
    await expect(page.locator('[data-testid="ask-panel"] [role="alert"]')).toHaveCount(0);
  });

  test("registration validates input, then keeps progress under the new account", async ({ page }) => {
    await open(page, "/register");
    await page.locator("#displayName").fill("Kısa Parola");
    await page.locator("#email").fill("short@likya.test");
    await page.locator("#password").fill("short");
    await page.locator('form button[type="submit"]').click();
    await expect(page.locator("#form-error")).toBeVisible();
    await expect(page).toHaveURL(/\/register/);

    await register(page);
    await open(page, "/profile");
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByTestId("achievement-count")).toBeVisible();
  });

  test("check-in works by hand when location access is refused", async ({ page }) => {
    await open(page, "/locations/hadrian-gate");
    const panel = page.getByTestId("checkin-panel");
    const gps = panel.locator("button.btn-turq");
    const manual = panel.locator("button.btn-ghost");
    await expect(gps).toBeDisabled();
    await expect(manual).toBeDisabled();

    await panel.locator('input[type="checkbox"]').check();
    await gps.click();
    // The browser denies location here; the page explains and leaves the manual route open.
    await expect(panel.locator('p[role="status"]')).toBeVisible();
    await expect(page.getByTestId("checkin-status")).toHaveCount(0);

    await manual.click();
    await expect(page.getByTestId("checkin-status")).toBeVisible();

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByTestId("checkin-status")).toBeVisible();
  });

  test("check-in by location is accepted on site and refused from far away", async ({ browser }) => {
    const origin = process.env.APP_URL ?? "http://127.0.0.1:3100";
    // Hadrian's Gate, Antalya.
    const near = await browser.newContext({ geolocation: { latitude: 36.8853, longitude: 30.7086, accuracy: 10 }, permissions: ["geolocation"], baseURL: origin, serviceWorkers: "block" });
    const page = await near.newPage();
    await open(page, "/locations/hadrian-gate");
    const panel = page.getByTestId("checkin-panel");
    await panel.locator('input[type="checkbox"]').check();
    await panel.locator("button.btn-turq").click();
    await expect(page.getByTestId("checkin-status")).toBeVisible();
    await near.close();

    const far = await browser.newContext({ geolocation: { latitude: 41.0082, longitude: 28.9784, accuracy: 10 }, permissions: ["geolocation"], baseURL: origin, serviceWorkers: "block" });
    const page2 = await far.newPage();
    await open(page2, "/locations/hadrian-gate");
    const panel2 = page2.getByTestId("checkin-panel");
    await panel2.locator('input[type="checkbox"]').check();
    await panel2.locator("button.btn-turq").click();
    await expect(panel2.locator('p[role="status"]')).toBeVisible();
    await expect(page2.getByTestId("checkin-status")).toHaveCount(0);
    await far.close();
  });
});
