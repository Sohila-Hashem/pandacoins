import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context }) => {
    await context.clearCookies();
});

test("redirects an unprefixed URL to English when no locale has been saved", async ({ page }) => {
    await page.goto("/#features");

    await expect(page).toHaveURL(/\/en#features$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("uses the last visited locale for unprefixed URLs", async ({ page }) => {
    await page.goto("/ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await page.goto("/");

    await expect(page).toHaveURL(/\/ar\/?$/);
    await expect(page.getByText("إدارة النفقات")).toBeVisible();
});

test("does not render the app for an unsupported locale prefix", async ({ page }) => {
    await page.goto("/fr");

    await expect(page.getByRole("form", { name: "Add Expense" })).toHaveCount(0);
});

test("switches language without losing the current page fragment", async ({ page }) => {
    await page.goto("/en#features");
    await page.getByRole("button", { name: "Open customization" }).click();
    await page.getByRole("combobox", { name: "Language" }).click();
    await page.getByRole("option", { name: "Arabic" }).click();

    await expect(page).toHaveURL(/\/ar#features$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});
