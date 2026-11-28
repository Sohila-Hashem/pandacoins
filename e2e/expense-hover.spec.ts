import { expect, test, type Locator } from "@playwright/test";

test("expense management and insights cards and controls do not change on hover", async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem("expenses", JSON.stringify([
            { id: "1", description: "Coffee", amount: 10, date: "2026-01-15", category: "Food" },
        ]));
        localStorage.setItem("custom_categories", JSON.stringify(["Hobbies"]));
    });
    await page.goto("/en");
    const area = page.locator("#manage-expenses");
    await expect(area.getByText("Coffee")).toBeVisible();
    const category = area.locator("span").getByText("Hobbies");
    await expect(category).toBeVisible();
    await page.waitForTimeout(1000);

    async function expectNoHoverChange(target: Locator, observed = target) {
        await page.mouse.move(0, 0);
        const styles = () => observed.evaluate((element) => {
            const style = getComputedStyle(element);
            return [style.transform, style.backgroundColor, style.color, style.borderColor];
        });
        const before = await styles();
        await target.hover();
        await page.waitForTimeout(400);
        expect(await styles()).toEqual(before);
    }

    const cards = area.locator('[data-slot="card"]');
    for (let i = 0; i < 3; i++) {
        const card = cards.nth(i);
        await expectNoHoverChange(card, card.locator(".."));
    }
    await expectNoHoverChange(area.getByRole("row").filter({ hasText: "Coffee" }));
    await expectNoHoverChange(category.locator(".."));
    await expectNoHoverChange(area.getByRole("button", { name: "Add Expense" }));
    await expectNoHoverChange(area.getByRole("button", { name: "Edit expense" }));
    await expectNoHoverChange(area.getByRole("button", { name: "Import CSV" }));

    const insights = page.locator("#insights");
    const insightCards = insights.locator('[data-slot="card"]');
    for (let i = 0; i < 2; i++) {
        const card = insightCards.nth(i);
        await expectNoHoverChange(card, card.locator(".."));
        await card.getByRole("combobox").click();
        await page.getByRole("option").first().click();
        await expectNoHoverChange(card.getByRole("button"));
    }
});
