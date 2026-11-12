import { expect, test } from "@playwright/test";
import { M01, open, pick, startMission } from "./helpers";

test.describe("on a phone", () => {
  test("pages fit the screen with no sideways scrolling", async ({ page }) => {
    for (const path of ["/", "/map", "/missions", `/missions/${M01}`, "/locations/aspendos", "/privacy", "/login"]) {
      await open(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(1);
    }
  });

  test("the bottom navigation reaches the main sections", async ({ page }) => {
    await open(page, "/");
    const nav = page.locator("nav.fixed, nav[class*='fixed']").last();
    await expect(nav).toBeVisible();
    await nav.locator('a[href="/missions"]').click();
    await page.waitForURL("**/missions");
    await expect(page.getByTestId("mission-card").first()).toBeVisible();
  });

  test("a mission is playable by touch-sized controls", async ({ page }) => {
    await startMission(page, M01);
    const first = page.getByTestId("choice").first();
    const box = await first.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await pick(page, "continue");
    await expect(page.getByTestId("story-player")).not.toHaveAttribute("data-scene", "intro");
  });
});
