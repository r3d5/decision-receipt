import { expect, test } from "@playwright/test";

test("creates and locks a decision receipt", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Decisions waiting to teach/i })).toBeVisible();
  await page.screenshot({ path: "outputs/decision-receipt-home.png", fullPage: true });

  await page.getByRole("link", { name: "Record a decision" }).click();
  await page.getByRole("button", { name: "Use the demo example" }).click();
  await page.getByRole("button", { name: "Make receipt" }).click();

  await expect(page.getByText("Draft receipt")).toBeVisible();
  await expect(page.getByText("Local analysis")).toBeVisible();
  await page.getByRole("button", { name: "80%" }).click();
  await page.getByRole("button", { name: "Lock receipt" }).click();

  await expect(page).toHaveURL(/\/receipts\//);
  await expect(page.getByText("80% confidence")).toBeVisible();
  await expect(page.getByText("Disconfirming signal")).toBeVisible();
});

test("mobile layout keeps the primary actions usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/new");
  await expect(page.getByRole("heading", { name: /What are you deciding/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "Make receipt" })).toBeVisible();
  await page.screenshot({ path: "outputs/decision-receipt-mobile.png", fullPage: true });
});
