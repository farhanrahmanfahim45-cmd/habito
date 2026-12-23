import { test, expect } from "@playwright/test";
import { bypassOnboarding } from "./helpers";

/**
 * Free launch (decision 2026-12-23): payments default OFF, so the listing
 * flow must never show a fee, an allowance, a yearly-plan upsell, or a
 * "Pay and publish" button. Copy says "free during launch", never forever.
 * Runs against the default dev build (VITE_PAYMENTS_ENABLED unset).
 */
test.describe("Section Q — Free launch, no payments", { tag: "@section-Q" }, () => {
  test.beforeEach(async ({ page }) => {
    await bypassOnboarding(page);
  });

  test("[Q.1] Review step shows free-during-launch, no fee/plan/pay surfaces", async ({
    page,
  }) => {
    await page.goto("/list");
    await expect(page.getByRole("heading", { name: "List a space" })).toBeVisible();

    await page.getByRole("button", { name: "Shop", exact: true }).click();
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel("A new property").check();
    await page.getByLabel("Property name").fill("Free Launch Plaza");
    await page.getByLabel("Neighbourhood").fill("Badda");
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel("Name it").fill("Free Launch Room 1");
    await page.getByLabel("Size (sqft)").fill("300");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel("Monthly rent").fill("10000");
    await page.getByRole("button", { name: "Continue" }).click();

    // Review step: free-launch card, and nothing that asks for money.
    await expect(page.getByText("Free during launch", { exact: true })).toBeVisible();
    await expect(page.getByText(/no listing fee, no plan, no commission/i)).toBeVisible();
    await expect(page.getByText(/never asks you for advance or token money/i)).toBeVisible();
    await expect(page.getByText(/free forever/i)).toHaveCount(0);
    await expect(page.getByText("Publishing this listing")).toHaveCount(0);
    await expect(page.getByText(/free listing \d of 3/i)).toHaveCount(0);
    await expect(page.getByText(/yearly plan/i)).toHaveCount(0);
    await expect(page.getByText(/5,000/)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /pay and publish/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Publish space" })).toBeVisible();
  });
});
