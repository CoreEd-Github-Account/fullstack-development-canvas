import { expect, test } from "@playwright/test";

test("completes Backend Authentication with a wrong answer and mid-level refresh", async ({
  page,
}) => {
  await page.goto("/");

  // Pick Backend -> Node.js with Express
  await page.getByRole("button", { name: /Backend/i }).click();
  await page.getByRole("link", { name: /Node\.js with Express/i }).click();
  await expect(page).toHaveURL(/\/play\/backend\/auth/);

  // Skip the first-time tutorial if visible
  const skipBtn = page.locator('[data-tutorial-skip="true"]');
  if (await skipBtn.isVisible()) {
    await skipBtn.click();
  }

  // Step 1: Place Backend
  await page.locator('[data-palette-block="backend"]').click();
  await page.getByRole("button", { name: /Place Backend on canvas/i }).click();
  await expect(page.getByText(/Step 2 of 10/i)).toBeVisible();

  // Step 2: Place Client
  await page.locator('[data-palette-block="client"]').click();
  await page.getByRole("button", { name: /Place Client on canvas/i }).click();
  await expect(page.getByText(/Step 3 of 10/i)).toBeVisible();

  // Step 3: Connect Client -> Backend by tapping two blocks in order
  await page.locator('[data-block-kind="client"]').click();
  await page.keyboard.press("Escape");
  await page.locator('[data-block-kind="backend"]').click();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/Step 4 of 10/i)).toBeVisible();

  // Refresh mid-level and verify canvas & step restore
  await page.reload();
  await expect(page.getByText(/Step 4 of 10/i)).toBeVisible();
  await expect(page.locator('[data-block-kind="backend"]')).toBeVisible();
  await expect(page.locator('[data-block-kind="client"]')).toBeVisible();

  // Step 4: Place Database
  await page.locator('[data-palette-block="database"]').click();
  await page.getByRole("button", { name: /Place Database on canvas/i }).click();
  await expect(page.getByText(/Step 5 of 10/i)).toBeVisible();

  // Step 5: Connect Backend -> Database
  await page.locator('[data-block-kind="backend"]').click();
  await page.keyboard.press("Escape");
  await page.locator('[data-block-kind="database"]').click();
  await page.keyboard.press("Escape");
  await expect(page.getByText(/Step 6 of 10/i)).toBeVisible();

  // Step 6: Try a wrong answer first, verify consequence, then pick POST /signup
  await page.locator('[data-choice-option="get-signup"]').click();
  await expect(page.getByText(/password can end up in URLs/i)).toBeVisible();
  await expect(page.getByText(/Step 6 of 10/i)).toBeVisible();

  await page.locator('[data-choice-option="post-signup"]').click();
  await expect(page.getByText(/Step 7 of 10/i)).toBeVisible();

  // Step 7: Password hashing
  await page.locator('[data-choice-option="bcrypt-hash"]').click();
  await expect(page.getByText(/Step 8 of 10/i)).toBeVisible();

  // Step 8: Login session cookie
  await page.locator('[data-choice-option="httponly-cookie"]').click();
  await expect(page.getByText(/Step 9 of 10/i)).toBeVisible();

  // Step 9: Auth middleware
  await page.locator('[data-choice-option="auth-middleware"]').click();
  await expect(page.getByText(/Step 10 of 10/i)).toBeVisible();

  // Step 10: Finish level
  await page.locator('[data-run-request="true"]').click();
  await expect(page.getByText(/Level complete!/i)).toBeVisible();

  // Confirm progress page records completion
  await page.goto("/progress");
  await expect(page.getByText(/Backend: Authentication/i)).toBeVisible();
  await expect(page.getByText(/^done$/i)).toBeVisible();
});
